#!/usr/bin/env node
// Self-check: opens every step of every path at both levels and reports problems.
// `node check.mjs [chapter ...]` limits it to the named chapters. Needs Node.js 22.15 or later.
import { fork, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { launch, sleep } from '../rpi-canvas/chrome.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const docs = path.resolve(here, '../../docs');
const ids = new Set(process.argv.slice(2));
let failed = false;

function problem(where, message) {
    failed = true;
    console.error(`${where}: ${String(message).replace(/\s*\r?\n\s*/g, ' ')}`);
}

async function deadline(promise, message) {
    let timer;
    try {
        return await Promise.race([
            promise,
            new Promise((_, reject) => {
                timer = setTimeout(() => reject(new Error(message)), 30_000);
            }),
        ]);
    } finally {
        clearTimeout(timer);
    }
}

async function fileExists(file) {
    return (await stat(file).catch(() => null))?.isFile();
}

async function checkLink(where, [, link]) {
    const file = path.resolve(docs, '..', String(link).split(/[?#]/, 1)[0]);
    if (!file.startsWith(docs + path.sep) || !await fileExists(file)) {
        problem(where, `missing documentation file ${link}`);
    }
}

async function check(serve, { send, errors }) {
    const evaluate = async (expression) => {
        const { result, error } = await deadline(
            send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }),
            'browser evaluation timed out',
        );
        if (error) throw new Error(error.message);
        if (result.exceptionDetails) {
            const details = result.exceptionDetails;
            throw new Error(details.exception?.description ?? details.text);
        }
        return result.result.value;
    };
    const reportErrors = (where) => {
        for (const error of errors.splice(0)) problem(where, error);
    };

    // Each level gets its own server: answers sent to the live canvas at one level would hide targets at the other.
    let address;
    async function load() {
        await deadline(send('Page.navigate', { url: 'about:blank' }), 'navigation timed out'); // lets go of the old server
        address = await serve();
        const { result } = await deadline(send('Page.navigate', { url: address }), 'navigation timed out');
        if (result.errorText) throw new Error(result.errorText);
        try {
            for (let i = 0; i < 100; i += 1) {
                if (await evaluate("document.readyState === 'complete' && typeof window.tutorial?.open === 'function'")) break;
                if (i === 99) throw new Error('tutorial did not load');
                await sleep(100);
            }
        } finally {
            reportErrors('-/-/-/0');
        }
    }

    await load();
    const { paths, stages } = await evaluate('({ paths: window.PATHS, stages: window.tutorial.stages })');
    const page = await readFile(path.join(here, 'index.html'), 'utf8');
    const known = new Set();
    const placeholders = new Set();

    async function visit(where, step) {
        try {
            const hash = JSON.stringify('#' + where);
            // Navigating sets the hash first: Chrome drops history.replaceState calls from a page that makes many.
            await deadline(send('Page.navigate', { url: `${address}#${where}` }), 'navigation timed out');
            const visible = await evaluate(`(async () => {
                await window.tutorial.open(${hash});
                if (location.hash !== ${hash}) return false;
                const visible = (el) => el?.checkVisibility({ visibilityProperty: true, opacityProperty: true });
                if (${Boolean(step)}) {
                    const pop = document.querySelector('#pop');
                    if (!visible(pop)) {
                        [...document.querySelectorAll('button')]
                            .find((button) => button.textContent.trim() === 'Show current step')?.click();
                    }
                    return !!visible(pop) && pop.textContent.includes(${JSON.stringify(step?.title ?? '')});
                }
                return [...document.querySelectorAll('button')].some((button) =>
                    visible(button) && button.textContent.trim() === 'Start walkthrough');
            })()`);
            if (!visible) problem(where, step ? 'pop-up did not open' : 'theory page did not open');
        } catch (error) {
            problem(where, `${step ? 'pop-up' : 'theory page'} did not open: ${error.message}`);
        } finally {
            reportErrors(where);
        }
    }

    for (const level of ['simple', 'full']) {
        if (level === 'full') await load();
        for (const [role, { chapters }] of Object.entries(paths.roles)) {
            for (const entry of [...paths.shared, ...chapters]) {
                const id = entry.replace(/^\+/, '');
                known.add(id);
                if ((ids.size && !ids.has(id)) || (level === 'simple' && entry.startsWith('+'))) continue;
                const where = `${role}/${level}/${id}`;
                const stage = Object.hasOwn(stages, id) ? stages[id] : undefined;
                if (!page.includes(`src="stages/${id}.js"`)) problem(`${where}/0`, 'missing stage script tag');
                if (!stage) {
                    problem(`${where}/0`, 'missing stage script');
                    continue;
                }
                if (stage.placeholder) {
                    if (!placeholders.has(id)) {
                        console.log(`placeholder: ${id}`);
                        if (ids.has(id)) problem(`${where}/0`, 'requested chapter is a placeholder');
                        placeholders.add(id);
                    }
                    continue;
                }
                if (!stage.theory) problem(`${where}/0`, 'missing theory');
                if (!stage.links?.length) problem(`${where}/0`, 'missing chapter links');
                for (const link of stage.links ?? []) await checkLink(`${where}/0`, link);
                const steps = (stage.steps ?? []).filter((step) => level === 'full' || !step.full);
                if (level === 'simple' && !steps.length) problem(`${where}/0`, 'no Simple steps');
                await visit(`${where}/0`);
                for (const [i, step] of steps.entries()) {
                    const at = `${where}/${i + 1}`;
                    if (!step.open) problem(at, 'missing step open');
                    if (step.link) await checkLink(at, step.link);
                    await visit(at, step);
                }
            }
        }
    }
    for (const id of ids) {
        if (!known.has(id)) problem(`-/-/${id}/0`, 'unknown chapter');
    }
}

function checkSyntax() {
    for (const name of readdirSync(path.join(here, 'stages'))) {
        if (!name.endsWith('.js')) continue;
        try {
            new Script(readFileSync(path.join(here, 'stages', name), 'utf8'), { filename: name });
        } catch (error) {
            const line = error.stack.split('\n', 1)[0].split(':').pop();
            problem(`stages/${name}`, `line ${line}: ${error.message}`);
        }
    }
}

async function run() {
    checkSyntax();
    let server;
    let stopped;
    let browser;
    const stopServer = async () => {
        server?.kill();
        await deadline(stopped, 'server shutdown timed out');
    };
    const serve = async () => {
        await stopServer();
        server = spawn(process.execPath, [path.join(here, 'serve.mjs'), '0'], { stdio: ['ignore', 'pipe', 'inherit'] });
        stopped = new Promise((resolve) => server.once('close', resolve));
        return deadline(new Promise((resolve, reject) => {
            let output = '';
            server.stdout.setEncoding('utf8').on('data', (data) => {
                output += data;
                const address = output.match(/Tutorial: (http:\/\/localhost:\d+\/)/)?.[1];
                if (address) resolve(address);
            });
            server.once('error', reject);
            server.once('exit', (code, signal) => reject(new Error(`server exited (${signal ?? code})`)));
        }), 'server startup timed out');
    };
    try {
        browser = await deadline(launch(), 'Chrome startup timed out');
        await check(serve, browser);
    } finally {
        await stopServer();
        await browser?.close();
    }
}

if (process.send) {
    process.once('uncaughtException', (error) => {
        problem('-/-/-/0', error.message);
        process.exit(1);
    });
    try {
        await run();
    } catch (error) {
        problem('-/-/-/0', error.message);
    }
    process.exit(Number(failed));
} else {
    const tmp = mkdtempSync(path.join(os.tmpdir(), 'hve-check-'));
    let worker;
    const stop = () => {
        if (!worker?.pid) return;
        try {
            process.kill(-worker.pid, 'SIGKILL');
        } catch (error) {
            if (!['ESRCH', 'EPERM'].includes(error.code)) throw error; // macOS: EPERM once only zombies are left
        }
    };
    process.once('exit', () => {
        try {
            stop();
        } finally {
            rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
        }
    });
    let interrupted = 0;
    for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]]) {
        process.on(signal, () => {
            interrupted = code;
            stop();
        });
    }
    try {
        worker = fork(fileURLToPath(import.meta.url), [...ids], {
            detached: true,
            env: { ...process.env, TMPDIR: tmp },
        });
        const [code, signal] = await once(worker, 'exit');
        if (signal && !interrupted) problem('-/-/-/0', `check process exited on ${signal}`);
        failed ||= code !== 0;
    } catch (error) {
        problem('-/-/-/0', error.message);
    }
    console.log(failed ? 'check failed' : 'check passed');
    process.exitCode = interrupted || Number(failed);
}
