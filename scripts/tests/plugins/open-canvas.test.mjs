// Copyright (c) 2026 Microsoft Corporation. All rights reserved.
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../../plugins/open-canvas.mjs', import.meta.url));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'hve-open-canvas-'));
after(() => fs.rmSync(temp, { recursive: true, force: true }));
const run = (name) => spawn(process.execPath, [SCRIPT, name], {
    cwd: temp, stdio: ['ignore', 'pipe', 'ignore'],
    env: { ...process.env, COPILOT_HOME: path.join(temp, 'copilot'), TERM_PROGRAM: 'vscode' },
});

for (const name of ['rpi-workflow', 'code-review', 'session-log']) {
    test(`serves the ${name} canvas`, { timeout: 10_000 }, async (t) => {
        const child = run(name);
        t.after(() => new Promise((resolve) => { child.on('exit', resolve); child.kill(); }));
        const url = await new Promise((resolve, reject) => {
            createInterface({ input: child.stdout }).on('line', (line) => line.startsWith('http') && resolve(line)).on('close', () => reject(new Error('The script printed no link.')));
        });
        assert.equal((await fetch(url)).status, 200);
    });
}

test('refuses an unknown canvas', async () => {
    assert.equal(await new Promise((resolve) => run('nope').on('exit', resolve)), 2);
});
