// Headless Chrome over the DevTools protocol, for check.mjs and check-guided.mjs.
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function launch() {
    const errors = [];
    const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'rpi-check-'));
    const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1440,900', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
    const close = async () => {
        const gone = new Promise((resolve) => chrome.once('exit', resolve));
        chrome.kill();
        await gone;
        await fs.rm(profile, { recursive: true, force: true });
    };
let port;
for (let i = 0; !port && i < 100; i += 1) {
    await sleep(100);
    port = (await fs.readFile(path.join(profile, 'DevToolsActivePort'), 'utf8').catch(() => '')).split('\n')[0];
}
const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve) => { socket.onopen = resolve; });
const pending = new Map();
let seq = 0;
socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) return pending.get(message.id)(message);
    const p = message.params;
    if (message.method === 'Runtime.exceptionThrown') errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push(p.args.map((a) => a.value ?? a.description).join(' '));
    if (message.method === 'Log.entryAdded' && p.entry.level === 'error') errors.push(p.entry.text);
};
const send = (method, params = {}) => new Promise((resolve) => { const id = ++seq; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); });
const run = async (code) => {
    const { result } = await send('Runtime.evaluate', { expression: `(async () => { const w = document.getElementById('canvas').contentWindow, d = w.document; const tick = () => new Promise((r) => setTimeout(r, 30)); ${code} })()`, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
    return result.result.value;
};
for (const method of ['Runtime.enable', 'Log.enable', 'Page.enable']) await send(method);
    return { send, errors, close };
}
