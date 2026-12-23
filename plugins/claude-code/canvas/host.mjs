// SPDX-License-Identifier: MIT

/**
 * MCP server that hosts the HVE Core canvas extensions in Claude Code. It offers the canvas tools the
 * skills already name (`list_canvas_capabilities`, `open_canvas`, `invoke_canvas_action`), and each
 * canvas is a local page that Claude shows in the desktop app's Browser pane. With HVE_CANVAS_BROWSER=1
 * a page opens in the user's browser instead, which also serves any other agent that takes MCP servers.
 */

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

import { requireKey, withKey } from './access.mjs';
import { createOutbox, outboxFolder } from './outbox.mjs';
import { canvases, joining, session } from './sdk.mjs';
import { createSessionMirror } from './sessions.mjs';
import { nameHost, nameHostInScripts } from './wording.mjs';

const CURRENT_REFRESH_MS = 1000;
const RECENT_REFRESH_MS = 30_000;
const EXTENSIONS = new URL('../../base/extensions/', import.meta.url);
const SDK_URL = new URL('./sdk.mjs', import.meta.url).href;
const data = process.env.CLAUDE_PLUGIN_DATA || path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local/share'), 'hve-canvas');
const startSession = process.env.CLAUDE_CODE_SESSION_ID || randomUUID();
const usesBrowser = process.env.HVE_CANVAS_BROWSER === '1';
const workingDirectory = process.env.CLAUDE_PROJECT_DIR || process.cwd();

// Standard output carries the MCP protocol only.
console.log = console.info = console.error;
const log = (message) => process.stderr.write(`${message}\n`);

// The canvases read sessions and keep their own data under COPILOT_HOME. The session mirror is private
// to this process and goes when it exits; the canvases' data is shared by every session and stays.
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'hve-canvas-'));
process.env.COPILOT_HOME = home;
const sessionState = path.join(home, 'session-state');
fs.mkdirSync(sessionState);
fs.mkdirSync(path.join(data, 'extension-data'), { recursive: true });
fs.symlinkSync(path.join(data, 'extension-data'), path.join(home, 'extension-data'), 'junction');
process.on('exit', () => fs.rmSync(home, { recursive: true, force: true }));
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(0));

const outbox = createOutbox(outboxFolder(data));
const mirror = createSessionMirror({ root: sessionState, log });
const events = new EventEmitter();
const currentSession = () => outbox.sessionId() ?? startSession;
/** @type {Map<string, { canvasId: string, instanceId: string, extensionId: string, title: string, url: string, status?: string }>} */
const open = new Map();

const failure = (code, message) => Object.assign(new Error(message), { code });
const canvasOf = (canvasId) => canvases.get(canvasId) ?? (() => { throw failure('canvas_not_found', `Unknown canvas ${canvasId}. Offered: ${[...canvases.keys()].join(', ')}.`); })();
const contextOf = (canvasId, instanceId, input) => ({
    canvasId, instanceId, input: input ?? {}, extensionId: `plugin:hve-core:${canvasId}`,
    sessionId: currentSession(), workingDirectory, session: { workingDirectory },
});

let mirroring = false;
/** Mirrors sessions from the first canvas on, so a session that opens none pays nothing. */
async function startMirror() {
    await mirror.refresh(currentSession());
    if (mirroring) return;
    mirroring = true;
    void mirror.refresh();
    setInterval(() => void mirror.refresh(currentSession()), CURRENT_REFRESH_MS).unref();
    setInterval(() => void mirror.refresh(), RECENT_REFRESH_MS).unref();
}

function showInBrowser(url) {
    const child = spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore', detached: true });
    child.on('error', (error) => log(`Could not open a browser: ${error.message}`));
    child.unref();
}

async function openCanvas({ canvasId, instanceId = canvasId, input }) {
    const canvas = canvasOf(canvasId);
    await startMirror();
    const context = contextOf(canvasId, instanceId, input);
    const { url, title, status } = await canvas.open(context);
    const instance = { canvasId, instanceId, extensionId: context.extensionId, title, url: withKey(url), status };
    if (usesBrowser && !open.has(instanceId)) showInBrowser(instance.url);
    open.set(instanceId, instance);
    return instance;
}

Object.defineProperties(session, {
    sessionId: { get: currentSession, enumerable: true },
    workspacePath: { get: () => path.join(sessionState, currentSession()), enumerable: true },
});
Object.assign(session, {
    log: async (message) => log(message),
    on: (type, handler) => events.on(type, handler),
    send: async (message) => outbox.send(message, ({ messageId, error, delivery }) => {
        if (error) log(`Claude Code did not take a canvas message: ${error}`);
        else events.emit('user.message', { type: 'user.message', timestamp: new Date().toISOString(), data: { messageId, delivery } });
    }),
    rpc: {
        canvas: {
            listOpen: async () => ({ openCanvases: [...open.values()] }),
            // Only Claude can show a page in the Browser pane, so there a panel opened from a canvas asks it to.
            open: async (request) => {
                const instance = await openCanvas(request);
                if (!usesBrowser) await session.send({ prompt: `Show the ${instance.title} canvas the user just opened (instance ${instance.instanceId}) in a new Browser pane tab: ${instance.url}`, mode: 'immediate' });
                return instance;
            },
        },
    },
});

registerHooks({
    resolve: (specifier, context, next) => (specifier === '@github/copilot-sdk/extension'
        ? { url: SDK_URL, shortCircuit: true }
        : next(specifier, context)),
    load: (url, context, next) => {
        const loaded = next(url, context);
        return url.startsWith(EXTENSIONS.href) && loaded.source ? { ...loaded, source: nameHost(loaded.source.toString()) } : loaded;
    },
});
nameHostInScripts();
requireKey();
async function loadExtensions(joinedSession, query = '') {
    joining.session = joinedSession;
    for (const folder of fs.readdirSync(fileURLToPath(EXTENSIONS))) {
        const entry = new URL(`${folder}/extension.mjs${query}`, EXTENSIONS);
        if (!fs.existsSync(fileURLToPath(entry))) continue;
        await import(entry.href).catch((error) => log(`Canvas extension ${folder} did not load: ${error.stack}`));
    }
}

// The first load owns the canvases, which follow the current session. An extension that knows no
// session while it loads starts no inbox; the RPI inbox serves one session for good, so each
// session gets a load of its own, which can send only while that session is the current one.
let isLoaded = false;
await loadExtensions(Object.create(session, { sessionId: { get: () => (isLoaded ? currentSession() : undefined) } }));
isLoaded = true;
const served = new Set();
let current;
let isFollowing = false;
async function followSession() {
    const id = currentSession();
    if (isFollowing || id === current) return;
    isFollowing = true;
    try {
        if (!served.has(id)) {
            served.add(id);
            await loadExtensions(Object.create(session, {
                sessionId: { value: id },
                send: { get: () => (currentSession() === id ? session.send : undefined) },
            }), `?session=${id}`);
        }
        // An open Session Log learns the current session only when it is opened.
        for (const { canvasId, instanceId } of [...open.values()]) {
            if (canvasId === 'hve-core-session-log') await openCanvas({ canvasId, instanceId });
        }
        current = id;
    } catch (error) {
        log(`Could not follow the session: ${error.message}`);
    } finally {
        isFollowing = false;
    }
}
await followSession();
setInterval(() => void followSession(), CURRENT_REFRESH_MS).unref();

const text = (description) => ({ type: 'string', description });
const tools = {
    list_canvas_capabilities: {
        description: 'Lists the HVE Core canvases with their open input, actions, and open instances.',
        inputSchema: { type: 'object', properties: { canvasId: text('Only this canvas. Omit for all, without schemas.') } },
        annotations: { readOnlyHint: true },
        run: ({ canvasId }) => ({
            canvases: (canvasId ? [canvasOf(canvasId)] : [...canvases.values()]).map(({ id, displayName, description, inputSchema, actions }) => ({
                canvasId: id, extensionId: `plugin:hve-core:${id}`, displayName, description,
                ...(canvasId ? { inputSchema, actions: actions.map(({ handler, ...action }) => action) } : { actions: actions.map(({ name }) => name) }),
            })),
            openCanvases: [...open.values()],
        }),
    },
    open_canvas: {
        description: 'Opens an HVE Core canvas, or updates it when the instance is already open, and returns its URL. Then do what `next` in the result says.',
        inputSchema: {
            type: 'object',
            properties: { canvasId: text('Canvas ID.'), instanceId: text('Stable ID of this panel. Defaults to the canvas ID.'), input: { type: 'object', description: 'Input for the canvas; list_canvas_capabilities gives its schema.' } },
            required: ['canvasId'],
        },
        run: async (input) => {
            const isOpen = open.has(input.instanceId ?? input.canvasId);
            const instance = await openCanvas(input);
            if (usesBrowser) return { ...instance, next: `${isOpen ? 'It was already open' : 'It is opening'} in the user's browser. Give the user the link too.` };
            return { ...instance, next: `${isOpen ? 'If the Browser pane no longer shows it, show' : 'Show'} this URL with the Browser pane's preview_start tool (mcp__Claude_Browser__preview_start). Without that tool, give the user the link.` };
        },
    },
    invoke_canvas_action: {
        description: 'Runs an action, such as get_state or take_feedback, on an open HVE Core canvas.',
        inputSchema: {
            type: 'object',
            properties: { instanceId: text('Instance ID the canvas was opened with.'), actionName: text('Action name.'), input: { type: 'object', description: 'Input for the action.' } },
            required: ['instanceId', 'actionName'],
        },
        run: ({ instanceId, actionName, input }) => {
            const instance = open.get(instanceId) ?? (() => { throw failure('canvas_not_open', `No open canvas ${instanceId}. Call open_canvas first.`); })();
            const action = canvasOf(instance.canvasId).actions.find(({ name }) => name === actionName);
            if (!action) throw failure('unknown_action', `${instance.canvasId} has no action ${actionName}.`);
            return action.handler({ ...contextOf(instance.canvasId, instanceId, input), actionName });
        },
    },
    close_canvas: {
        description: 'Closes an open HVE Core canvas and stops its page.',
        inputSchema: { type: 'object', properties: { instanceId: text('Instance ID the canvas was opened with.') }, required: ['instanceId'] },
        run: async ({ instanceId }) => {
            const instance = open.get(instanceId);
            if (instance) await canvasOf(instance.canvasId).onClose?.(contextOf(instance.canvasId, instanceId));
            return { closed: open.delete(instanceId) };
        },
    },
};

const methods = {
    initialize: ({ protocolVersion }) => ({
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: 'hve-core-canvas', version: '1.0.0' },
        instructions: `This host offers the HVE Core canvases ${[...canvases.keys()].join(', ')}. When an HVE Core skill opens a canvas or runs a canvas action, use these tools.`,
    }),
    ping: () => ({}),
    'tools/list': () => ({ tools: Object.entries(tools).map(([name, { run, ...tool }]) => ({ name, ...tool })) }),
    'tools/call': async ({ name, arguments: input = {} }) => {
        try {
            return { content: [{ type: 'text', text: JSON.stringify(await tools[name].run(input) ?? null) }] };
        } catch (error) {
            return { isError: true, content: [{ type: 'text', text: `${error.code ?? 'operation_failed'}: ${error.message}` }] };
        }
    },
};

const input = createInterface({ input: process.stdin });
input.on('line', async (line) => {
    let message;
    try {
        message = JSON.parse(line);
    } catch {
        return log('Skipped a line that is not JSON.');
    }
    const { id, method, params } = message ?? {};
    if (id === undefined) return;
    const handler = Object.hasOwn(methods, method) ? methods[method] : null;
    const reply = handler ? { result: await handler(params ?? {}) } : { error: { code: -32601, message: `Unknown method ${method}` } };
    process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', id, ...reply })}\n`);
});
input.on('close', () => process.exit(0));
