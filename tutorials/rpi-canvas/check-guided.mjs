// Self-check: headless Chrome opens guided.html and reaches every step by doing only what the arrow says.
// node check-guided.mjs [screenshot-dir]
import assert from 'node:assert';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, sleep } from './chrome.mjs';

const file = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'guided.html')).href;
const shots = process.argv[2];
const { send, errors, close } = await launch();
const failures = [], used = { click: 0, scroll: 0 };
let ids;
try {
    const evaluate = async (expression) => {
        const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
        return result.result.value;
    };
    const shot = async (name) => {
        if (!shots) return;
        const { result } = await send('Page.captureScreenshot', {});
        await fs.writeFile(path.join(shots, `${name}.png`), Buffer.from(result.data, 'base64'));
    };
    const mouse = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    const press = (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
    const look = () => evaluate(`(() => {
        const box = (id) => { const el = document.getElementById(id); return el.hidden ? null : el.getBoundingClientRect().toJSON(); };
        const h = document.getElementById('hint');
        return { pop: box('pop'), glow: box('glow'), hint: h.hidden ? null : { ...h.dataset, text: h.innerText.replace(/\\n/g, ' ') }, width: innerWidth, height: innerHeight };
    })()`);
    // Do what the arrow says until the pop-up is there.
    const follow = async (id) => {
        const trail = [];
        for (let i = 0; i < 100; i += 1) {
            if (await evaluate(`document.getElementById('tutorial').dataset.ready`) !== id) { await sleep(50); continue; }
            await sleep(120);
            const { hint, pop } = await look();
            if (pop) return trail;
            if (!hint) continue;
            trail.push(`${hint.act} ${hint.dir} ${hint.text}`);
            const x = Number(hint.x), y = Number(hint.y);
            if (hint.act === 'click') { used.click += 1; await mouse(x, y); }
            else if (hint.act === 'scroll') {
                used.scroll += 1;
                const [deltaX, deltaY] = { down: [0, 120], up: [0, -120], right: [120, 0], left: [-120, 0] }[hint.dir];
                await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX, deltaY });
            } else break;
            await sleep(150);
        }
        return [...trail.slice(-4), 'gave up'];
    };
    const verify = async (id, how) => {
        const trail = await follow(id);
        const { pop, glow, width, height } = await look();
        const bad = [];
        if (trail.at(-1) === 'gave up') bad.push(`never visible: ${trail.join(' | ')}`);
        else {
            if (pop.left < 0 || pop.top < 0 || pop.right > width + 1 || pop.bottom > height + 1) bad.push('pop-up outside the window');
            if (pop.left < glow.right - 4 && pop.right > glow.left + 4 && pop.top < glow.bottom - 4 && pop.bottom > glow.top + 4) bad.push('pop-up covers the target');
            if (!await evaluate(`(() => { const t = next(); return t.type === 'here' && t.box.right > t.box.left && t.box.bottom > t.box.top; })()`)) bad.push('target not visible');
        }
        if (bad.length) failures.push(`${how} ${id}: ${bad.join(', ')}`);
    };
    const open = async (i, how) => {
        await evaluate(`document.querySelectorAll('#chapters button')[${i}].click()`);
        await verify(ids[i], how);
    };
    for (const method of ['Runtime.enable', 'Log.enable', 'Page.enable']) await send(method);
    await send('Page.navigate', { url: file });
    await sleep(1500);
    ids = await evaluate('D.steps.map((s) => s.id)');
    const at = (id) => ids.indexOf(id);
    for (let i = 0; i < ids.length; i += 1) {
        await open(i, 'walk');
        await shot(`guided-${ids[i]}`);
    }
    for (const id of ['53-2', '01-1', '52-3', '32-6', '12-7', '09-2', '05-5', '53-1', '41-2', '24-3', '02-2', '50-7']) await open(at(id), 'jump');
    // Longer text, closing and coming back.
    await open(at('04-2'), 'more');
    if (await evaluate(`!!document.getElementById('more')`)) {
        await press('#more');
        await sleep(200);
        await verify('04-2', 'expanded');
        await shot('guided-more');
    }
    await press('#close');
    await sleep(200);
    assert.strictEqual((await look()).pop, null, 'close');
    await press('#back');
    await verify('04-2', 'back');
    // Wandering off brings the arrow back, live.
    await open(at('05-5'), 'wander');
    await evaluate(`frame.contentDocument.querySelector('#document').scrollTo(0, 0)`);
    await sleep(300);
    assert((await look()).hint, 'no arrow after scrolling away');
    await verify('05-5', 'wander');
    // Rows folded by the Focused view and another phase tab are reached by clicking.
    await open(at('04-1'), 'focused');
    await evaluate(`(() => { const s = [...frame.contentDocument.querySelectorAll('select')].find((x) => [...x.options].some((o) => /full/i.test(o.text))); s.value = 'focused'; s.dispatchEvent(new Event('change', { bubbles: true })); frame.contentDocument.querySelector('.rail-tab[data-phase=plan]').click(); })()`);
    await sleep(300);
    await shot('guided-arrow-click');
    for (const id of ['06-2', '07-1', '08-1', '09-1']) await open(at(id), 'focused');
    await send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 700, deviceScaleFactor: 1, mobile: false });
    for (const id of ['01-1', '05-3', '11-2', '14-1', '21-5', '33-4', '51-3', '53-2']) {
        await open(at(id), 'small window');
        await shot(`small-${id}`);
    }
} finally {
    await close();
}
console.log(failures.join('\n') || `guided steps OK: ${ids.length}`, JSON.stringify(used));
assert.deepStrictEqual(failures, []);
assert.deepStrictEqual(errors, []);
console.log('OK: every step reached by following the arrows, no console errors');
