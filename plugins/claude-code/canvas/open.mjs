#!/usr/bin/env node
// SPDX-License-Identifier: MIT

/**
 * Opens a canvas for the current folder without an agent session:
 * `node open.mjs [rpi-workflow|code-review|session-log]`. The page lives until Ctrl+C.
 */

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const NAMES = ['rpi-workflow', 'code-review', 'session-log'];
const name = process.argv[2] ?? NAMES[0];
if (!NAMES.includes(name)) {
    console.error(`Usage: open.mjs [${NAMES.join('|')}]`);
    process.exit(2);
}

const data = path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share'), 'hve-canvas');
const host = spawn(process.execPath, [fileURLToPath(new URL('./host.mjs', import.meta.url))], {
    // A session ID of its own, so the host never takes messages meant for a real session.
    env: { ...process.env, CLAUDE_PLUGIN_DATA: data, CLAUDE_PROJECT_DIR: process.cwd(), CLAUDE_CODE_SESSION_ID: randomUUID() },
    stdio: ['pipe', 'pipe', 'inherit'],
});
host.on('exit', (code) => process.exit(code ?? 0));

createInterface({ input: host.stdout }).once('line', (line) => {
    const { isError, content: [{ text }] } = JSON.parse(line).result;
    if (isError) {
        console.error(text);
        process.exit(1);
    }
    const { url, status } = JSON.parse(text);
    console.log(`${status}\n${url}\nPress Ctrl+C to stop.`);
    // VS Code opens the printed link itself, in its own browser when workbench.browser.openLocalhostLinks is on.
    if (process.env.TERM_PROGRAM === 'vscode') return;
    spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' }).on('error', () => console.error('No browser found; open the link yourself.'));
});
host.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'open_canvas', arguments: { canvasId: `hve-core-${name}`, input: name === 'rpi-workflow' ? { task: 'current' } : {} } } })}\n`);
