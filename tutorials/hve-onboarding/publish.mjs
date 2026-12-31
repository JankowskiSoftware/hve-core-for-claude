#!/usr/bin/env node
// Writes dist/index.html: the tutorial and a replay of the real canvas in one file that opens from disk.
// `node publish.mjs`, then `node check.mjs --dist`. Needs Node.js 22.15 or later and Chrome.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from '../rpi-canvas/chrome.mjs';
import { canvasDocument } from '../rpi-canvas/replica.mjs';
import { startServer } from './server-process.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (name) => fs.readFile(path.join(here, name), 'utf8');

// Runs in the served tutorial. Drives the canvas chapter and records the server after every write.
// `answer` is the D1 option to record, or 'own' for a typed answer.
async function record(answer) {
    const pause = () => new Promise((done) => setTimeout(done, 100));
    const open = (step) => window.tutorial.open(`#engineer/full/canvas/${step}`);
    await open(2);
    const w = document.getElementById('canvas').contentWindow;
    const real = w.fetch.bind(w);
    const headers = { 'x-rw-key': new URLSearchParams(w.location.search).get('k'), 'content-type': 'application/json' };
    const call = async (route, body) => {
        const res = await real(route, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body) });
        return { status: res.status, body: await res.json() };
    };
    const source = {};
    const snapshot = async () => {
        const state = await call('/api/state');
        const { session, otherTasks } = state.body;
        const items = [
            ...session.feedback.filter((item) => item.state === 'queued').map((item) => ({ taskId: session.task.id, id: item.id })),
            ...otherTasks.flatMap((task) => task.pending.map((item) => ({ taskId: task.taskId, id: item.id }))),
        ];
        for (const [, file] of JSON.stringify(session).matchAll(/"path":"([^"]+)"/g)) source[file] ??= await call('/api/source', { path: file });
        return { state, preview: items.length ? await call('/api/delivery/preview', { items }) : null };
    };
    const states = [await snapshot()];
    const writes = [];
    let comment;
    w.fetch = async (url, init = {}) => {
        if (url !== '/api/feedback' && url !== '/api/delivery') return real(url, init);
        const body = JSON.parse(init.body);
        if (body.kind === 'answer') {
            body.optionId = answer === 'own' ? undefined : answer;
            body.text = answer === 'own' ? 'OWN-ANSWER-TEXT' : undefined;
        }
        if (body.kind === 'comment') comment = body.text;
        const reply = await call(url, body);
        if (reply.status >= 300) throw new Error(`${url}: ${JSON.stringify(reply.body)}`);
        writes.push(reply);
        states.push(await snapshot());
        return new w.Response(JSON.stringify(reply.body), { status: reply.status });
    };
    await open(6); // answers, then types the comment
    await open(7); // adds the comment
    await open(8); // opens Review and send
    const find = () => w.document.querySelector('[data-key="send-confirm"]:not(:disabled)');
    for (let i = 0; i < 50 && !find(); i++) await pause();
    find()?.click();
    for (let i = 0; i < 50 && writes.length < 3; i++) await pause();
    if (writes.length !== 3) throw new Error(`recorded ${writes.length} of 3 writes`);
    await pause();
    return {
        states, writes, source, comment,
        options: states[0].state.body.session.decisions.find((decision) => decision.id === 'plan.D1').options.map((option) => option.id),
        sessions: await call('/api/sessions'),
        copilotSessions: await call('/api/copilot-sessions'),
    };
}

// Runs inside the canvas frame, before the UI modules. Advances on the chapter's clicks: answer D1, comment, send.
function shim(data) {
    const offset = Date.now() - data.recordedAt;
    const rec = JSON.parse(JSON.stringify(data).replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z/g, (iso) => new Date(Date.parse(iso) + offset).toISOString()));
    let answer = Object.keys(rec.variants)[0];
    let done = 0; // writes made so far
    const typed = {}; // recorded text -> what the reader typed
    let preferences = rec.variants[answer].states[0].state.body.preferences;
    const esc = (text) => JSON.stringify(text).slice(1, -1);
    const reply = ({ status, body }) => {
        let json = JSON.stringify(body);
        for (const [from, to] of Object.entries(typed)) json = json.replaceAll(esc(from), () => esc(to));
        return new Response(json, { status, headers: { 'content-type': 'application/json' } });
    };
    const refuse = () => reply({ status: 409, body: { error: { message: 'This offline copy records only the tutorial steps: answer, comment, Send now.' } } });

    window.fetch = async (url, init = {}) => {
        const body = init.body ? JSON.parse(init.body) : null;
        const run = () => rec.variants[answer];
        if (url === '/api/state') return reply({ status: 200, body: { ...run().states[done].state.body, preferences } });
        if (url === '/api/preferences') {
            preferences = { ...preferences, ...body };
            return reply({ status: 200, body: { preferences } });
        }
        if (url === '/api/source' && rec.source[body.path]) return reply(rec.source[body.path]);
        if (url === '/api/sessions') return reply(rec.sessions);
        if (url === '/api/copilot-sessions') return reply(rec.copilotSessions);
        if (url === '/api/delivery/preview') return run().states[done].preview ? reply(run().states[done].preview) : refuse();
        if (url === '/api/feedback' && body.kind === 'answer' && body.target?.id === 'plan.D1' && done < 3) {
            answer = body.optionId ?? 'own';
            if (!body.optionId) typed['OWN-ANSWER-TEXT'] = body.text;
            done ||= 1;
            return reply(run().writes[0]);
        }
        if (url === '/api/feedback' && body.kind === 'comment' && body.target?.id === 'P02' && done === 1) {
            typed[rec.comment] = body.text;
            done = 2;
            return reply(run().writes[1]);
        }
        if (url === '/api/delivery' && body.mode !== 'queue' && done === 2) {
            done = 3;
            return reply(run().writes[2]);
        }
        if (url.startsWith('/api/feedback') || url === '/api/delivery') return refuse();
        return new Promise(() => {});
    };
    window.EventSource = class extends EventTarget {
        constructor() {
            super();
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
}

const browser = await launch();
const variants = {};
let shared;
try {
    let answers = ['A']; // replaced by the plan's own options after the first run
    for (let i = 0; i < answers.length; i++) {
        const server = startServer();
        try {
            await browser.send('Page.navigate', { url: 'about:blank' });
            await browser.send('Page.navigate', { url: await server.address });
            for (let tries = 0; ; tries++) {
                const { result } = await browser.send('Runtime.evaluate', { expression: "document.readyState === 'complete' && !!window.tutorial" });
                if (result.result.value) break;
                if (tries === 100) throw new Error('tutorial did not load');
                await sleep(100);
            }
            const { result } = await browser.send('Runtime.evaluate', { expression: `(${record})(${JSON.stringify(answers[i])})`, awaitPromise: true, returnByValue: true });
            if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
            const { states, writes, options, ...rest } = result.result.value;
            variants[answers[i]] = { states, writes };
            shared ??= rest;
            Object.assign(shared.source, rest.source);
            if (i === 0) {
                answers = [...options, 'own'];
                if (answers[0] !== 'A') throw new Error(`plan.D1 options changed: ${options}`);
            }
        } finally {
            await browser.send('Page.navigate', { url: 'about:blank' }); // closes the event stream before the server goes
            await server.stop();
        }
    }
    if (browser.errors.length) throw new Error(browser.errors.join('\n'));
} finally {
    await browser.close();
}

// The recording names the server's throwaway folder; keep this machine's paths out of the file.
const tmp = os.tmpdir().replace(/\/$/, '');
const data = JSON.parse(JSON.stringify({ recordedAt: Date.now(), variants, ...shared })
    .replace(new RegExp(`(/private)?${tmp}/hve-onboarding-\\w+`, 'g'), '/demo'));
const canvas = await canvasDocument(shim, data, data.variants.A.states[0].state.body.preferences);

const inline = (text) => text.replace(/<\/script/gi, '<\\/script');
let page = await read('index.html');
page = page.replace('<link rel="stylesheet" href="sim.css">', `<style>\n${await read('sim.css')}</style>`.replace(/\$/g, '$$$$'));
for (const [tag, name] of page.matchAll(/<script src="([^"]+)"><\/script>/g)) {
    const before = name === 'sim.js' ? `<script>window.CANVAS = ${JSON.stringify(canvas).replace(/</g, '\\u003c')};</script>\n` : '';
    const code = inline(await read(name));
    page = page.replace(tag, () => `${before}<script>\n${code}</script>`);
}
if (page.includes(os.homedir()) || page.includes(tmp)) throw new Error('a local path leaked into the page');
await fs.mkdir(path.join(here, 'dist'), { recursive: true });
await fs.writeFile(path.join(here, 'dist/index.html'), page);
console.log(`dist/index.html ${Buffer.byteLength(page)} bytes`);
