// Builds tutorial.html and guided.html: the real canvas UI plus responses recorded from the real server code.
// cspell:ignore importmap
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ext = path.resolve(here, '../../plugins/base/extensions/rpi-workflow');
const load = (file) => import(path.join(ext, file));
const { createCanvasServer, renderShell } = await load('lib/server.mjs');
const { createStore } = await load('lib/store.mjs');
const { createSourceController } = await load('lib/sources.mjs');
const { createInstanceRegistry } = await load('lib/lifecycle.mjs');
const { openCanvas } = await load('lib/open.mjs');
const { listRpiSessions } = await load('lib/source/session-list.mjs');
const { STAGES } = await load('lib/scenario.mjs');

const prefs = { theme: 'light', contrast: 'standard' };
const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'rpi-replica-'));
const makeError = (code, message) => Object.assign(new Error(message), { code });

async function record(stage) {
    const store = createStore({ root: path.join(tmp, stage), log: () => {} });
    await store.savePreferences(prefs);
    const sessionRoot = () => path.join(tmp, 'sessions');
    const sources = createSourceController({ store, log: () => {}, sessionRoot, ownSessionId: () => null });
    const registry = createInstanceRegistry({
        makeError,
        createServer: (rec) => createCanvasServer({
            store,
            getSessionId: () => rec.sessionId,
            getCanvas: () => ({ handle: rec.handle, instanceId: rec.instanceId }),
            getSource: () => rec.source,
            listSessions: () => sources.sessions(rec),
            listCopilotSessions: () => listRpiSessions({ root: sessionRoot(), mine: [], own: null, loadPresence: (id) => store.loadPresence(id), now: () => Date.now() }),
            deliver: async () => { throw new Error('recording only'); },
            canDeliver: () => true,
        }),
    });
    await openCanvas(
        { instanceId: 'replica', input: { stage }, sessionId: 'replica', session: { workingDirectory: tmp } },
        { registry, store, sources, makeError, asCanvasError: (error) => error },
    );
    const url = new URL(await registry.get('replica').server.start());
    const call = async (route, body) => {
        const res = await fetch(new URL(route, url.origin), {
            method: body ? 'POST' : 'GET',
            headers: { 'x-rw-key': url.searchParams.get('k'), 'content-type': 'application/json' },
            body: body && JSON.stringify(body),
        });
        return { status: res.status, body: await res.json() };
    };
    const responses = {};
    for (const route of ['/api/state', '/api/sessions', '/api/copilot-sessions']) responses[route] = await call(route);
    const state = responses['/api/state'].body;
    const items = [
        ...state.session.feedback.filter((item) => item.state === 'queued').map((item) => ({ taskId: state.session.task.id, id: item.id })),
        ...state.otherTasks.flatMap((task) => task.pending.map((item) => ({ taskId: task.taskId, id: item.id }))),
    ];
    if (items.length) responses['/api/delivery/preview'] = await call('/api/delivery/preview', { items });
    const source = {};
    for (const [, file] of JSON.stringify(state.session).matchAll(/"path":"([^"]+)"/g)) source[file] ??= await call('/api/source', { path: file });
    await registry.close('replica');
    return { responses, source };
}

const stages = {};
for (const stage of STAGES) stages[stage] = await record(stage);
await fs.rm(tmp, { recursive: true, force: true });
const data = { recordedAt: Date.now(), stages };

// Runs inside the canvas frame, before the UI modules.
function shim(data) {
    const offset = Date.now() - data.recordedAt;
    const stages = JSON.parse(JSON.stringify(data.stages).replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z/g, (iso) => new Date(Date.parse(iso) + offset).toISOString()));
    const names = Object.keys(stages);
    names.forEach((name, i) => { stages[name].responses['/api/state'].body.revision += i * 1000; });
    let stage = window.frameElement?.dataset.stage || 'followup';
    // Kept on the frame element so appearance choices survive the tutorial reloading the canvas.
    const storageKey = 'rpi-tour-preferences';
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch { /* storage blocked */ }
    let preferences = window.frameElement?.preferences || saved || stages[stage].responses['/api/state'].body.preferences;
    let stream = null;
    const reply = ({ status, body }) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

    window.fetch = async (url, init = {}) => {
        const body = init.body ? JSON.parse(init.body) : null;
        const { responses, source } = stages[stage];
        if (url === '/api/state') return reply({ status: 200, body: { ...responses[url].body, preferences } });
        if (url === '/api/preferences') {
            preferences = { ...preferences, ...body };
            if (window.frameElement) window.frameElement.preferences = preferences;
            try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch { /* storage blocked */ }
            return reply({ status: 200, body: { preferences } });
        }
        if (url === '/api/source' && source[body.path]) return reply(source[body.path]);
        if (responses[url]) return reply(responses[url]);
        // Everything that would change the session (Send, Queue, Answer, Save) stays unanswered: nothing happens.
        return new Promise(() => {});
    };
    window.EventSource = class extends EventTarget {
        constructor() {
            super();
            stream = this;
            setTimeout(() => this.dispatchEvent(new Event('open')));
        }
        close() {}
    };
    // about:srcdoc has no address of its own: no hash updates, and fragment links must not navigate.
    history.replaceState = () => {};
    document.addEventListener('click', (event) => {
        const link = event.target.closest?.('a[href^="#"]');
        if (!link) return;
        event.preventDefault();
        document.getElementById(link.getAttribute('href').slice(1))?.focus();
    });

    const emit = (type, payload) => stream.dispatchEvent(new MessageEvent(type, { data: JSON.stringify(payload) }));
    const settle = () => new Promise((resolve) => setTimeout(resolve, 150));
    window.replica = {
        stages: names,
        get stage() { return stage; },
        get connected() { return !!stream; },
        async setStage(next) {
            if (!stages[next]) throw new Error(`Unknown stage: ${next}`);
            stage = next;
            emit('reload', {});
            await settle();
        },
        async show(phase, itemId) {
            emit('focus', { phase, itemId });
            await settle();
        },
    };
}

const uiDir = path.join(ext, 'ui');
const script = (text) => text.replace(/<\/script/gi, '<\\/script');
const imports = {};
for (const name of (await fs.readdir(uiDir)).filter((file) => file.endsWith('.mjs'))) {
    const code = (await fs.readFile(path.join(uiDir, name), 'utf8')).replace(/(\bfrom\s+|^import\s+)'\.\/([\w-]+\.mjs)'/gm, "$1'ui/$2'");
    imports[`ui/${name}`] = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
}
const css = await fs.readFile(path.join(uiDir, 'styles.css'), 'utf8');
const canvas = renderShell(await fs.readFile(path.join(uiDir, 'index.html'), 'utf8'), prefs)
    .replace('<link rel="stylesheet" href="/ui/styles.css">', () => `<style>\n${css}</style>`)
    .replace('<script type="module" src="/ui/app.mjs"></script>', () => [
        `<script>(${script(shim.toString())})(${script(JSON.stringify(data).replace(/</g, '\\u003c'))});</script>`,
        `<script type="importmap">${JSON.stringify({ imports })}</script>`,
        `<script type="module">import 'ui/app.mjs';</script>`,
    ].join('\n'));

// Step texts come from steps/*.md; common.js holds what each step highlights.
const md = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const blocks = (s) => s.trim().split(/\n\n+/).filter(Boolean).map((b) => (/^[*-] /.test(b)
    ? `<ul>${b.split('\n').map((l) => `<li>${md(l.slice(2))}</li>`).join('')}</ul>`
    : `<p>${md(b)}</p>`)).join('');
const tour = { sections: [], steps: [] };
for (const file of (await fs.readdir(path.join(here, 'steps'))).sort()) {
    const [head, ...parts] = (await fs.readFile(path.join(here, 'steps', file), 'utf8')).split(/^## /m);
    const [, name, intro] = /^# (.+)\n([\s\S]*)$/.exec(head);
    tour.sections.push({ name, first: tour.steps.length, intro: blocks(intro) });
    for (const part of parts) {
        const m = /^(\d\d-\d) (.+)\n+Highlight: (.+)\n\n([\s\S]+)$/.exec(part.trimEnd());
        if (!m) throw new Error(`${file}: bad step "${part.split('\n')[0]}"`);
        const [, id, title, target, text] = m;
        const [short, more = ''] = text.split(/^More:[ \t]*$/m);
        tour.steps.push({ id, section: tour.sections.length - 1, title: md(title), target: md(target), text: blocks(short), more: blocks(more) });
    }
}
const read = (name) => fs.readFile(path.join(here, name), 'utf8');
const common = await read('common.js');

const baseCss = `* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; }
body { display: flex; font: 15px/1.5 system-ui, sans-serif; color: #1f2328; background: #fff; }
#tutorial { flex: none; display: flex; flex-direction: column; min-height: 0; height: 100%; }
#resize { flex: none; width: 8px; cursor: col-resize; touch-action: none; background: #d0d7de; }
#resize:hover, #resize:focus-visible { background: #0969da; outline: none; }
#canvas { flex: 1; min-width: 0; height: 100%; border: 0; }
button { font: inherit; font-size: 14px; padding: 4px 10px; border: 1px solid #8c959f; border-radius: 6px; background: #f6f8fa; color: inherit; cursor: pointer; }
button:disabled { opacity: .45; cursor: default; }
button:focus-visible, summary:focus-visible { outline: 3px solid #0969da; outline-offset: 1px; }
#chapters summary { cursor: pointer; font-weight: 600; }
#chapters button { display: block; width: 100%; text-align: left; border: 0; background: none; padding: 2px 8px 2px 18px; }
#chapters button[aria-current] { background: #0550ae; color: #fff; }
h1 { font-size: 20px; margin: 4px 0 8px; }
.meta { font-size: 13px; color: #57606a; }
code { font-size: .9em; background: #eff1f3; border-radius: 4px; padding: 0 3px; overflow-wrap: anywhere; }
ul { padding-left: 20px; }
`;

async function write(name, title, css, panel, overlay, script_) {
    const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${baseCss}${css}</style>
</head>
<body>
<aside id="tutorial" aria-label="Tutorial">
<nav id="chapters" aria-label="Chapters"></nav>
${panel}
</aside>
<div id="resize" role="separator" aria-orientation="vertical" aria-label="Tutorial width" tabindex="0"></div>
<iframe id="canvas" title="RPI Workflow canvas" srcdoc="${canvas.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe>
${overlay}<script>const D = ${script(JSON.stringify(tour).replace(/</g, '\\u003c'))};
${script(common)}
${script(await read(script_))}</script>
</body>
</html>
`;
    await fs.writeFile(path.join(here, name), page);
    console.log(`${name} ${page.length} bytes`);
}

await write('tutorial.html', 'RPI Workflow tutorial', `#chapters { flex: none; max-height: 40%; overflow: auto; padding: 8px 14px; border-bottom: 1px solid #d0d7de; }
#step { flex: 1; overflow: auto; padding: 10px 16px; }
.move { display: flex; gap: 8px; align-items: center; padding: 10px 16px; border-top: 1px solid #d0d7de; }
.move span { margin-left: auto; font-size: 13px; }
`,
    `<article id="step" aria-live="polite"></article>
<div class="move"><button id="prev">Previous</button><button id="next">Next</button><span id="count"></span></div>`, '', 'tour.js');

await write('guided.html', 'RPI Workflow guided tutorial', `#chapters { flex: 1; min-height: 0; overflow: auto; padding: 8px 14px; }
.move { padding: 10px 16px; border-top: 1px solid #d0d7de; }
.move button { width: 100%; }
#chapters button[aria-current] { background: #bc4c00; }
#glow, #lines, #hint, #pop, #back { position: fixed; }
#glow { z-index: 1; pointer-events: none; border: 3px solid #e8590c; border-radius: 6px; box-shadow: 0 0 6px 3px #ff922b, 0 0 22px 8px #ff922b99; }
#lines { z-index: 2; inset: 0; width: 100%; height: 100%; pointer-events: none; fill: none; stroke: #e8590c; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 4px #fff); }
#line { stroke-dasharray: 10 9; animation: march .5s linear infinite; }
#tip { animation: pulse .8s ease-in-out infinite alternate; }
#hint { z-index: 3; pointer-events: none; max-width: 280px; padding: 6px 14px; border-radius: 999px; background: #e8590c; color: #fff; text-align: center; font-weight: 700; box-shadow: 0 4px 14px #0005; }
#hint small { display: block; font-weight: 400; }
#pop, #back { z-index: 4; box-shadow: 0 8px 30px #0004; }
#pop { display: flex; flex-direction: column; background: #fff; border: 2px solid #e8590c; border-radius: 10px; }
#pop-body { overflow: auto; min-height: 0; padding: 10px 16px 0; }
#pop h1 { font-size: 18px; margin-right: 28px; }
#pop .move { display: flex; gap: 8px; align-items: center; border: 0; }
#pop .move button { width: auto; }
#pop .move span { margin-left: auto; font-size: 13px; }
#close { position: absolute; top: 6px; right: 6px; border: 0; background: none; font-size: 20px; line-height: 1; }
#back { right: 16px; bottom: 16px; background: #e8590c; border-color: #e8590c; color: #fff; font-weight: 700; }
[hidden] { display: none !important; }
@keyframes march { to { stroke-dashoffset: -19; } }
@keyframes pulse { to { stroke-width: 9; } }
@media (prefers-reduced-motion: reduce) { #line, #tip { animation: none; } }
`,
    '<div class="move"><button id="show">Show current step</button></div>',
    `<div id="glow" aria-hidden="true" hidden></div>
<svg id="lines" aria-hidden="true" hidden><path id="line"/><path id="tip"/></svg>
<div id="hint" role="status" hidden></div>
<div id="pop" role="dialog" aria-labelledby="pop-title" hidden><button id="close" aria-label="Close">×</button><div id="pop-body" aria-live="polite"></div>
<div class="move"><button id="prev">Back</button><button id="next">Next</button><span id="count"></span></div></div>
<button id="back" hidden></button>
`, 'guided.js');
