#!/usr/bin/env node
// Copyright (c) 2026 Microsoft Corporation. All rights reserved.
// SPDX-License-Identifier: MIT

/**
 * Serves the tutorial and the real RPI Workflow canvas from one address, so the tutorial can
 * draw highlights over the unchanged canvas: `node serve.mjs [port]`, then open the printed link.
 * The canvas reads a throwaway copy of sample/. `--check` starts, verifies and exits.
 * Needs Node.js 22.15 or later.
 */

import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import fs from 'node:fs/promises';
import http from 'node:http';
import { registerHooks } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const check = process.argv.includes('--check');
const port = check ? 0 : Number(process.argv[2] ?? 8765);

const tmp = mkdtempSync(path.join(os.tmpdir(), 'hve-onboarding-'));
process.once('exit', () => rmSync(tmp, { recursive: true, force: true }));
process.once('SIGINT', () => process.exit(130));
process.once('SIGTERM', () => process.exit(143));
await fs.cp(path.join(here, 'sample'), path.join(tmp, '.copilot-tracking'), { recursive: true });
process.env.COPILOT_HOME = path.join(tmp, 'home'); // answers and comments stay out of the real ~/.copilot

// The Copilot host supplies the SDK. This stand-in accepts sent items and does nothing with them.
const SDK = `data:text/javascript,${encodeURIComponent(`
    export class CanvasError extends Error { constructor(code, message) { super(message); this.code = code; } }
    export const createCanvas = (definition) => definition;
    export async function joinSession({ canvases }) {
        globalThis.joinedCanvas = canvases[0];
        return { log: async (message) => console.error(message), send: async () => {} };
    }
`)}`;
registerHooks({
    resolve: (specifier, context, next) => (specifier === '@github/copilot-sdk/extension' ? { url: SDK, shortCircuit: true } : next(specifier, context)),
});
await import('../../plugins/base/extensions/rpi-workflow/extension.mjs');

const { url } = await globalThis.joinedCanvas.open({
    sessionId: randomUUID(),
    instanceId: randomUUID(),
    input: { state: '.copilot-tracking/rpi-sessions/2027-01-11/orders-csv-export/orders-csv-export-state.json' },
    workingDirectory: tmp,
    session: { workingDirectory: tmp },
});
const canvas = new URL(url);
// The tutorial is light, so its canvas is too.
await fetch(new URL('/api/preferences', canvas), { method: 'POST', headers: { 'content-type': 'application/json', 'x-rw-key': canvas.searchParams.get('k') }, body: '{"theme":"light"}' });

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer(async (req, res) => {
    // The key redirect below must not answer a page that reached this port under another name.
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.host ?? '')) return res.writeHead(421).end();
    const { pathname, search, searchParams } = new URL(req.url, 'http://localhost');
    if (pathname === '/canvas' && !searchParams.has('k')) return res.writeHead(302, { Location: `/canvas${canvas.search}` }).end();
    if (pathname === '/canvas' || pathname.startsWith('/ui/') || pathname.startsWith('/api/')) {
        const upstream = http.request({
            host: '127.0.0.1', port: canvas.port, method: req.method,
            path: (pathname === '/canvas' ? '/' : pathname) + search,
            headers: { ...req.headers, host: canvas.host },
        }, (reply) => { res.writeHead(reply.statusCode, reply.headers); reply.pipe(res); });
        upstream.on('error', () => res.destroy());
        res.on('close', () => upstream.destroy());
        return req.pipe(upstream);
    }
    const file = path.join(here, path.normalize(pathname === '/' ? '/index.html' : pathname));
    const type = TYPES[path.extname(file)];
    const body = type && await fs.readFile(file).catch(() => null);
    if (!body) return res.writeHead(404).end('Not found');
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-cache' }).end(body);
});

await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve)).catch((error) => {
    if (error.code !== 'EADDRINUSE') throw error;
    console.error(`Port ${port} is in use. If the tutorial already runs, open http://localhost:${port}/\nOtherwise pick another port: node serve.mjs ${port + 1}`);
    process.exit(1);
});
const base = `http://localhost:${server.address().port}`;

if (check) {
    const { default: assert } = await import('node:assert/strict');
    const redirect = await fetch(`${base}/canvas`, { redirect: 'manual' });
    assert.equal(redirect.status, 302);
    const location = redirect.headers.get('location');
    assert.match(await (await fetch(base + location)).text(), /id="phaseRail"/);
    const key = new URL(location, base).searchParams.get('k');
    const state = await (await fetch(`${base}/api/state`, { headers: { 'x-rw-key': key } })).text();
    for (const expected of ['P01-T01', 'Which date decides the month', 'AC-001']) assert.ok(state.includes(expected), `canvas state lacks ${expected}: ${state.slice(0, 600)}`);
    assert.equal((await fetch(`${base}/index.html`)).status, 200);
    console.log('serve.mjs check passed');
    process.exit(0);
}
console.log(`Tutorial: ${base}/\nPress Ctrl+C to stop.`);
