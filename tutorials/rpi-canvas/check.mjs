// Self-check: headless Chrome opens tutorial.html from disk, walks every tutorial step (plus jumps and resizes), then every stage, phase and control.
// node check.mjs [screenshot-dir]
import assert from 'node:assert';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const file = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'tutorial.html')).href;
const shots = process.argv[2];
const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'rpi-check-'));
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1440,900', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errors = [];
try {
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
    await send('Page.navigate', { url: file });
    await sleep(1500);
    const shot = async (name) => {
        if (!shots) return;
        const { result } = await send('Page.captureScreenshot', {});
        await fs.writeFile(path.join(shots, `${name}.png`), Buffer.from(result.data, 'base64'));
    };
    // Tutorial layer: every step, then jumps in any order must give the same view, at any sidebar width.
    const evaluate = async (expression) => {
        const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
        return result.result.value;
    };
    const ready = async (id) => {
        for (let i = 0; i < 200; i += 1) {
            if (await evaluate(`document.getElementById('tutorial').dataset.ready === '${id}'`)) return sleep(100);
            await sleep(50);
        }
        throw new Error(`step ${id} never became ready`);
    };
    const look = () => evaluate(`(() => {
        const d = frame.contentDocument, w = frame.contentWindow, els = targets(), glow = d.getElementById('tour-glow');
        const boxes = els.map((el) => el.getBoundingClientRect());
        const union = boxes.length ? [Math.min(...boxes.map((b) => b.left)), Math.min(...boxes.map((b) => b.top)), Math.max(...boxes.map((b) => b.right)), Math.max(...boxes.map((b) => b.bottom))].map(Math.round) : null;
        const g = glow.getBoundingClientRect(), b = boxes[0];
        const hit = b && d.elementFromPoint(Math.min(Math.max(b.left + Math.min(b.width / 2, 40), 0), w.innerWidth - 1), Math.min(Math.max(b.top + Math.min(b.height / 2, 12), 0), w.innerHeight - 1));
        return {
            union,
            sized: boxes.every((r) => r.width > 0 && r.height > 0),
            inView: !!b && b.top >= -1 && b.top < w.innerHeight - 8 && b.left >= -1 && b.left < w.innerWidth - 8,
            covered: hit && !els.some((el) => el.contains(hit) || hit.contains(el)) ? hit.tagName + '.' + hit.className : null,
            glow: !!union && getComputedStyle(glow).visibility === 'visible' && Math.abs(g.left - (union[0] - 4)) < 3 && Math.abs(g.top - (union[1] - 4)) < 3,
            state: [d.querySelectorAll('details[open]').length, [...d.querySelectorAll('dialog[open]')].map((x) => x.id), d.getElementById('workspace').classList.contains('steer-hidden'), d.documentElement.dataset.presentation].join(' '),
        };
    })()`);
    const ids = await evaluate('D.steps.map((s) => s.id)');
    const failures = [], first = {};
    const visit = async (i, how) => {
        await evaluate(`document.querySelectorAll('#chapters button')[${i}].click()`);
        await ready(ids[i]);
        const seen = await look();
        const bad = [!seen.union && 'missing', !seen.sized && 'zero size', !seen.inView && 'out of view', seen.covered && `covered by ${seen.covered}`, !seen.glow && 'no glow'].filter(Boolean);
        if (bad.length) failures.push(`${how} ${ids[i]}: ${bad.join(', ')}`);
        const key = `${i} ${await evaluate(`document.getElementById('tutorial').offsetWidth + ' ' + innerWidth`)}`;
        if (first[key] && (first[key].state !== seen.state || String(first[key].union) !== String(seen.union))) failures.push(`${how} ${ids[i]}: differs ${JSON.stringify([first[key].state, first[key].union, seen.state, seen.union])}`);
        first[key] ??= seen;
    };
    await ready(ids[0]);
    for (let i = 0; i < ids.length; i += 1) {
        await visit(i, 'walk');
        await shot(`step-${ids[i]}`);
    }
    const at = (id) => ids.indexOf(id);
    for (const id of ['53-2', '52-1', '32-6', '12-7', '09-1', '05-5', '53-1', '01-1', '41-2', '24-3', '02-2', '51-4', '50-7']) await visit(at(id), 'jump');
    const key = async (k) => { for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, code: k }); };
    const width = () => evaluate(`document.getElementById('tutorial').offsetWidth`);
    // The canvas is clickable; the next step undoes what a click changed, and arrow keys work inside the frame.
    await visit(at('53-1'), 'before click');
    const spot = await evaluate(`(() => { const f = frame.getBoundingClientRect(), b = frame.contentDocument.querySelector('#sendSheet button').getBoundingClientRect(); return [f.left + b.left + b.width / 2, f.top + b.top + b.height / 2]; })()`);
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: spot[0], y: spot[1], button: 'left', clickCount: 1 });
    await sleep(200);
    assert.strictEqual(await evaluate(`frame.contentDocument.querySelectorAll('dialog[open]').length`), 0, 'canvas click');
    await evaluate(`frame.focus()`);
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'ArrowRight', code: 'ArrowRight' });
    await ready('53-2');
    assert.strictEqual(await evaluate(`frame.contentDocument.querySelectorAll('dialog[open]').length`), 1, 'view not restored after a click');
    // Dragging the handle, then a narrower window.
    const mouse = (type, x) => send('Input.dispatchMouseEvent', { type, x, y: 450, button: 'left', buttons: 1, clickCount: 1 });
    await mouse('mousePressed', 364); await mouse('mouseMoved', 500); await mouse('mouseReleased', 500);
    assert.strictEqual(await width(), 500, 'drag');
    await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });
    for (const id of ['11-2', '51-3']) await visit(at(id), 'small window');
    await send('Emulation.clearDeviceMetricsOverride');
    for (const id of ['11-2', '21-5', '51-3', '53-2']) {
        await visit(at(id), 'resize');
        for (const k of ['Home', 'End']) {
            await evaluate(`document.getElementById('resize').focus()`);
            await key(k);
            await sleep(500);
            const seen = await look();
            if (!seen.glow || !seen.inView) failures.push(`${id} after ${k}: ${JSON.stringify(seen)}`);
            await shot(`resize-${id}-${k}`);
        }
    }
    assert.strictEqual(await width(), 720);
    await evaluate(`document.getElementById('prev').focus()`);
    await key('ArrowRight');
    await ready('53-2' === ids.at(-1) ? '53-2' : ids[at('53-2') + 1]);
    await send('Page.reload');
    await sleep(1500);
    await ready(ids[0]);
    assert.strictEqual(await width(), 720, 'width not remembered');
    await evaluate(`localStorage.clear()`);
    console.log(failures.join('\n') || `steps OK: ${ids.length}`);
    assert.deepStrictEqual(failures, []);

    const stages = await run('return w.replica.stages;');
    for (const [stage, phase, item] of [['research', 'research', 'D2'], ['plan', 'plan', 'D5'], ['implement', 'implement', 'D6'], ['followup', 'research', 'F1'], ['followup', 'review', 'RV-001']]) {
        assert(await run(`await w.replica.setStage('${stage}'); await w.replica.show('${phase}', '${item}');
            return d.getElementById('document').innerText.includes('${item}');`), `${stage}: ${item} not shown`);
    }
    const seen = {};
    for (const stage of stages) {
        for (const phase of ['research', 'plan', 'implement', 'review', 'followup']) {
            seen[`${stage}/${phase}`] = await run(`await w.replica.setStage('${stage}'); await w.replica.show('${phase}');
                d.getElementById('document').scrollTop = 0;
                return { chars: d.getElementById('document').innerText.length, title: d.querySelector('#document h1, #document h2')?.innerText, buttons: d.querySelectorAll('#document button').length };`);
            await shot(`${stage}-${phase}`);
            assert(seen[`${stage}/${phase}`].chars > 0, `${stage}/${phase} is empty`);
            // Open every disclosure, then press every control on the page once, closing what it opened.
            await run(`for (const el of d.querySelectorAll('#document details')) el.open = true;
                const count = d.querySelectorAll('button').length;
                for (let i = 0; i < count; i += 1) {
                    const el = d.querySelectorAll('button')[i];
                    if (!el || !el.getClientRects().length || el.disabled) continue;
                    el.click(); await tick();
                    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
                    for (const dialog of d.querySelectorAll('dialog[open]')) dialog.close();
                }`);
        }
    }
    // Header, Review and send, and the Steer column.
    for (const stage of stages) {
        await run(`await w.replica.setStage('${stage}'); d.getElementById('sendBtn').click(); await tick();`);
        await shot(`${stage}-send`);
        await run(`for (const dialog of d.querySelectorAll('dialog[open]')) dialog.close();
            const outside = () => [...d.querySelectorAll('button')].filter((el) => !el.closest('#document'));
            for (let i = 0; i < outside().length; i += 1) {
                const el = outside()[i];
                if (!el.getClientRects().length || el.disabled) continue;
                el.click(); await tick();
                d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
                for (const dialog of d.querySelectorAll('dialog[open]')) dialog.close();
            }`);
    }
    console.log(JSON.stringify(seen));
} finally {
    const gone = new Promise((resolve) => chrome.once('exit', resolve));
    chrome.kill();
    await gone;
    await fs.rm(profile, { recursive: true, force: true });
}
assert.deepStrictEqual(errors, []);
console.log('OK: every step, every stage and phase rendered, no console errors');
