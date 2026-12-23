#!/usr/bin/env node
// Copyright (c) 2026 Microsoft Corporation. All rights reserved.
// SPDX-License-Identifier: MIT

/**
 * Opens a canvas for the current folder in the browser, without a Copilot session:
 * `node open-canvas.mjs [rpi-workflow|code-review|session-log]`. The page lives until Ctrl+C.
 * Needs Node.js 22.15 or later.
 */

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { registerHooks } from 'node:module';

const NAMES = ['rpi-workflow', 'code-review', 'session-log'];
const name = process.argv[2] ?? NAMES[0];
if (!NAMES.includes(name)) {
    console.error(`Usage: open-canvas.mjs [${NAMES.join('|')}]`);
    process.exit(2);
}

// The Copilot host supplies the SDK. This stand-in has no `send`, so the canvases know that no agent takes messages.
const SDK = `data:text/javascript,${encodeURIComponent(`
    export class CanvasError extends Error { constructor(code, message) { super(message); this.code = code; } }
    export const createCanvas = (definition) => definition;
    export async function joinSession({ canvases }) {
        globalThis.joinedCanvas = canvases[0];
        return { log: async (message) => console.error(message) };
    }
`)}`;
registerHooks({
    resolve: (specifier, context, next) => (specifier === '@github/copilot-sdk/extension' ? { url: SDK, shortCircuit: true } : next(specifier, context)),
});
await import(new URL(`../../plugins/base/extensions/${name}/extension.mjs`, import.meta.url).href);

const workingDirectory = process.cwd();
const { url, status } = await globalThis.joinedCanvas.open({
    instanceId: randomUUID(), // A new ID, so the canvas opens on the current task and not where an earlier page was.
    input: name === 'rpi-workflow' ? { task: 'current' } : {},
    workingDirectory,
    session: { workingDirectory },
});
console.log(`${status}\n${url}\nPress Ctrl+C to stop.`);
// In a VS Code terminal the user opens the link, inside VS Code when workbench.browser.openLocalhostLinks is on.
if (process.env.TERM_PROGRAM !== 'vscode') {
    spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' })
        .on('error', () => console.error('No browser found; open the link yourself.'));
}
