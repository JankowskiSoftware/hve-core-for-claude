// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { createOutbox, outboxFolder } from '../canvas/outbox.mjs';
import { createSessionMirror } from '../canvas/sessions.mjs';
import { nameHost } from '../canvas/wording.mjs';
import { convertAgent, generate } from '../generate.mjs';
import { contextOf, guide, loadRules, rulesFor, run as runHook } from '../hooks/context.mjs';
import { createStore } from '../../base/extensions/rpi-workflow/lib/store.mjs';
import { SessionCatalog } from '../../base/extensions/session-log/lib/sessions.mjs';

/** "Copilot" as a word, unless it names a product a recorded session came from. */
const HOST_NAMED_COPILOT = /(?<!GitHub )\bCopilot\b(?! (?:CLI|harness))/;
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const SESSION = '11111111-2222-4333-8444-555555555555';
const temp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'hve-claude-test-')));
after(() => fs.rmSync(temp, { recursive: true, force: true }));

const at = (second) => `2026-01-01T00:00:${String(second).padStart(2, '0')}.000Z`;
const lines = (records) => records.map((record) => `${JSON.stringify(record)}\n`).join('');
const assistant = (second, id, block, stop = 'tool_use') => ({
    type: 'assistant', uuid: `a${second}`, timestamp: at(second),
    message: { id, model: 'claude-test', stop_reason: stop, content: [block], usage: { input_tokens: 1, cache_read_input_tokens: 10, output_tokens: 5 } },
});

function writeTranscript(cwd) {
    const project = path.join(temp, 'config', 'projects', 'p');
    const file = path.join(project, `${SESSION}.jsonl`);
    fs.mkdirSync(path.join(project, SESSION, 'subagents'), { recursive: true });
    fs.writeFileSync(file, lines([
        { type: 'user', uuid: 'u1', timestamp: at(1), cwd, gitBranch: 'main', message: { content: 'Fix the bug' } },
        assistant(2, 'm1', { type: 'text', text: 'Looking.' }),
        assistant(3, 'm1', { type: 'tool_use', id: 't1', name: 'Agent', input: { prompt: 'x' } }),
        { type: 'user', uuid: 'u2', timestamp: at(4), message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'done' }] } },
        assistant(5, 'm2', { type: 'text', text: 'Fixed.' }, 'end_turn'),
        { type: 'ai-title', aiTitle: 'Fix the bug: "quoted"' },
    ]));
    fs.writeFileSync(path.join(project, SESSION, 'subagents', 'agent-abc.jsonl'), lines([{ type: 'user', uuid: 's1', timestamp: at(3), message: { content: 'x' } }]));
    fs.writeFileSync(path.join(project, SESSION, 'subagents', 'agent-abc.meta.json'), JSON.stringify({ agentType: 'Explore', toolUseId: 't1', finished: true }));
    return file;
}

test('mirrors a transcript as Copilot events, and appends only what is new', async () => {
    const file = writeTranscript(temp);
    const root = path.join(temp, 'mirror');
    const mirror = createSessionMirror({ root, projects: path.join(temp, 'config', 'projects') });
    await mirror.refresh(SESSION);
    const read = () => fs.readFileSync(path.join(root, SESSION, 'events.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line));
    const events = read();
    assert.deepEqual(events.filter((event) => !event.agentId).map((event) => event.type), [
        'session.start', 'user.message',
        'session.model_change', 'assistant.turn_start', 'assistant.message', 'tool.execution_start', 'tool.execution_complete',
        'session.usage_record', 'assistant.turn_end', 'assistant.turn_start', 'assistant.message', 'session.usage_record', 'assistant.turn_end',
    ]);
    assert.equal(events.find((event) => event.type === 'session.usage_record').data.usage.inputTokens, 11);
    assert.deepEqual(events.filter((event) => event.agentId).map((event) => event.type), ['subagent.started', 'user.message', 'subagent.completed']);
    const record = await new SessionCatalog(root).get(SESSION);
    assert.equal(record.title, 'Fix the bug: "quoted"');
    assert.equal(record.summary, 'Fix the bug');

    await mirror.refresh(SESSION);
    assert.equal(read().length, events.length);
    // A half-written line waits for its end.
    const next = JSON.stringify({ type: 'user', uuid: 'u3', timestamp: at(6), message: { content: 'Thanks ż' } });
    fs.appendFileSync(file, next.slice(0, 40));
    await mirror.refresh(SESSION);
    assert.equal(read().length, events.length);
    fs.appendFileSync(file, `${next.slice(40)}\n`);
    await mirror.refresh(SESSION);
    assert.equal(read().at(-1).data.content, 'Thanks ż');

    // Neither an unreadable record nor a result repeated in an API request record adds anything.
    const before = read().length;
    const repeated = { type: 'api-request-blob', message: { content: [{ type: 'tool_result', tool_use_id: 't1', content: 'done' }] } };
    fs.appendFileSync(file, `null\n${lines([repeated])}`);
    await mirror.refresh(SESSION);
    await mirror.refresh(SESSION);
    assert.equal(read().length, before);

    // Claude Code moves a transcript when the session changes its project folder.
    const moved = path.join(temp, 'config', 'projects', 'moved');
    fs.mkdirSync(moved);
    fs.renameSync(file, path.join(moved, path.basename(file)));
    fs.appendFileSync(path.join(moved, path.basename(file)), lines([{ type: 'user', uuid: 'u4', timestamp: at(7), message: { content: 'After the move' } }]));
    await mirror.refresh(SESSION);
    assert.equal(read().at(-1).data.content, 'After the move');
    assert.equal(read().filter((event) => event.data.content === 'Fix the bug').length, 1);
    fs.rmSync(moved, { recursive: true });
});

test('rules apply by applyTo, also inside dot folders, and stay under the context limit', () => {
    const rules = loadRules();
    const names = (file) => rulesFor(rules, file).map((rule) => path.basename(rule.file, '.instructions.md'));
    assert.deepEqual(names('src/app.ts'), []);
    assert.deepEqual(names('docs/a.md'), ['markdown', 'writing-style']);
    assert.deepEqual(names('.copilot-tracking/plans/2026-01-01/x-plan.md'), ['copilot-tracking-location', 'copilot-tracking', 'markdown', 'writing-style']);
    const context = contextOf(rulesFor(rules, '.copilot-tracking/plans/2026-01-01/x-plan.md'));
    assert.ok(context.length < 10_000);
    assert.match(context, /Read .+copilot-tracking\.instructions\.md/);
});

test('a rule arrives once for each agent, from any working directory, and again after a restart', () => {
    const options = { data: path.join(temp, 'hook-data'), project: temp };
    const event = (name, more) => ({ hook_event_name: name, session_id: 's', cwd: path.join(temp, 'sub'), ...more });
    const read = event('PreToolUse', { tool_input: { file_path: path.join(temp, '.copilot-tracking/plans/a.md') } });
    assert.match(runHook(read, options), /copilot-tracking\.instructions\.md/);
    assert.equal(runHook(read, options), '');
    assert.notEqual(runHook({ ...read, agent_id: 'x' }, options), '');
    const worktree = path.join(temp, '.claude/w');
    fs.mkdirSync(worktree, { recursive: true });
    fs.writeFileSync(path.join(worktree, '.git'), '');
    assert.match(runHook({ ...read, agent_id: 'w', tool_input: { file_path: path.join(worktree, '.copilot-tracking/plans/a.md') } }, options), /copilot-tracking\.instructions\.md/);
    runHook(event('SessionStart'), options);
    assert.notEqual(runHook(read, options), '');
    assert.ok(guide(loadRules()).length < 10_000);
});

test('--list prints the path of each generated file', () => {
    const out = execFileSync(process.execPath, [path.join(REPO, 'plugins/claude-code/generate.mjs'), '--list'], { encoding: 'utf8' });
    assert.deepEqual(out.trimEnd().split('\n'), Object.keys(generate()));
});

test('generated files are up to date, and an unknown agent tool is refused', () => {
    for (const [file, text] of Object.entries(generate())) assert.equal(fs.readFileSync(path.join(REPO, file), 'utf8'), text, file);
    const agent = (tools) => `---\nname: Some Agent\ndescription: "d"\n${tools}---\nbody`;
    assert.match(convertAgent(agent('tools:\n  - read\n  - Srv/Do\n'), 'a'), /^tools: Read, mcp__Srv__Do$/m);
    assert.throws(() => convertAgent(agent('tools:\n  - execute\n')), /No Claude Code tool/);
    assert.throws(() => convertAgent(agent('')), /lists no tools/);
});

test('only the running host is renamed', () => {
    assert.equal(nameHost('No Copilot session ${id}; Copilot is busy'), 'No Claude Code session ${id}; Claude Code is busy');
    for (const kept of ['GitHub Copilot app', 'Copilot CLI', 'VS Code (Copilot harness)', 'isCopilotSessionId(id)']) assert.equal(nameHost(kept), kept);
});

test('the host offers the canvases and opens them', async (t) => {
    writeTranscript(temp);
    const data = path.join(temp, 'data');
    const host = spawn('node', [fileURLToPath(new URL('../canvas/host.mjs', import.meta.url))], {
        env: { ...process.env, CLAUDE_PLUGIN_DATA: data, CLAUDE_PROJECT_DIR: temp, CLAUDE_CONFIG_DIR: path.join(temp, 'config'), CLAUDE_CODE_SESSION_ID: SESSION },
        stdio: ['pipe', 'pipe', 'inherit'],
    });
    t.after(() => host.kill());
    const waiting = new Map();
    createInterface({ input: host.stdout }).on('line', (line) => {
        const { id, result } = JSON.parse(line);
        waiting.get(id)(result);
    });
    let ids = 0;
    const request = (method, params) => new Promise((resolve) => {
        waiting.set(++ids, resolve);
        host.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: ids, method, params })}\n`);
    });
    const call = async (name, input) => {
        const result = await request('tools/call', { name, arguments: input });
        assert.ok(!result.isError, result.content[0].text);
        return JSON.parse(result.content[0].text);
    };
    host.stdin.write('not JSON\n\nnull\n');
    await request('ping', null);
    await request('initialize', { protocolVersion: '2025-06-18' });
    const { canvases } = await call('list_canvas_capabilities', {});
    assert.deepEqual(canvases.map((canvas) => canvas.canvasId).sort(), ['hve-core-code-review', 'hve-core-rpi-workflow', 'hve-core-session-log']);

    for (const { canvasId } of canvases) {
        const { url } = await call('open_canvas', { canvasId, input: {} });
        const page = await fetch(url);
        assert.equal(page.status, 200, canvasId);
        const cookie = page.headers.get('set-cookie').split(';')[0];
        for (const route of ['/', '/api/state', '/api/sessions', '//', '/?access=%C3%A9']) {
            assert.equal((await fetch(new URL(url).origin + route)).status, 403, `${canvasId} refuses ${route} without the key`);
        }
        const keyless = new URL(url);
        keyless.searchParams.delete('access');
        assert.equal((await fetch(keyless, { headers: { cookie } })).status, 200, `${canvasId} takes the cookie`);
        const ui = path.join(REPO, 'plugins/base/extensions', canvasId.replace('hve-core-', ''), 'ui');
        for (const file of fs.readdirSync(ui).filter((name) => name.endsWith('.mjs'))) {
            const served = (await Promise.all([`/${file}`, `/ui/${file}`].map(async (route) => {
                const response = await fetch(new URL(route + new URL(url).search, url));
                return response.ok ? response.text() : '';
            }))).join('');
            assert.ok(served, `${canvasId} serves ${file}`);
            assert.doesNotMatch(served, HOST_NAMED_COPILOT, file);
        }
        assert.doesNotMatch(JSON.stringify(await call('list_canvas_capabilities', { canvasId })), HOST_NAMED_COPILOT, canvasId);
        const actionName = canvasId === 'hve-core-session-log' ? 'get_session_summary' : 'get_state';
        const state = await call('invoke_canvas_action', { instanceId: canvasId, actionName, input: {} });
        if (canvasId === 'hve-core-session-log') assert.match(JSON.stringify(state), /Fix the bug/);
    }
    const missing = await request('tools/call', { name: 'invoke_canvas_action', arguments: { instanceId: 'none', actionName: 'get_state' } });
    assert.match(missing.content[0].text, /^canvas_not_open/);

    // After /clear, the host takes the items sent to the new session only, and the canvases stay open.
    const cleared = SESSION.replace('1111', '9999');
    const folder = outboxFolder(data, process.pid);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'session'), cleared);
    const [presence] = fs.globSync('extension-data/**/presence', { cwd: data });
    const store = createStore({ root: path.join(data, presence, '..') });
    t.after(() => store.close());
    const entriesOf = async (id) => (await store.loadInbox(id)).entries.length;
    // An entry whose task is gone is dropped when a process takes it.
    for (const id of [SESSION, cleared]) {
        await store.updateInbox(id, () => ({
            entries: [{ id: 'entry-1', taskDoc: 'rpi-gone-0123456789', itemIds: ['FB-001'], from: { sessionId: id, handle: 'ABCD' }, createdAt: new Date().toISOString(), state: 'waiting', owner: null }],
            result: null,
        }));
    }
    for (let tries = 0; await entriesOf(cleared) && tries < 100; tries += 1) await new Promise((resolve) => setTimeout(resolve, 100));
    assert.equal(await entriesOf(cleared), 0, 'takes items for the new session');
    await new Promise((resolve) => setTimeout(resolve, 2500));
    assert.equal(await entriesOf(SESSION), 1, 'leaves items for the old session');
    const { sessions } = await call('invoke_canvas_action', { instanceId: 'hve-core-session-log', actionName: 'list_sessions', input: {} });
    assert.equal(sessions.find((item) => item.sessionId === SESSION).isCurrent, false, 'the open Session Log follows the new session');
    await call('invoke_canvas_action', { instanceId: 'hve-core-rpi-workflow', actionName: 'get_state', input: {} });
});

test('the launcher opens a canvas in the browser without a session, and refuses an unknown name', async (t) => {
    const script = fileURLToPath(new URL('../canvas/open.mjs', import.meta.url));
    const bin = path.join(temp, 'bin');
    const opened = path.join(temp, 'opened');
    fs.mkdirSync(bin);
    for (const name of ['open', 'xdg-open']) fs.writeFileSync(path.join(bin, name), `#!/bin/sh\necho "$1" >> '${opened}'\n`, { mode: 0o755 });
    const run = (name) => spawn('node', [script, name], {
        cwd: temp, stdio: ['ignore', 'pipe', 'ignore'],
        env: { ...process.env, XDG_DATA_HOME: path.join(temp, 'launcher'), CLAUDE_CONFIG_DIR: path.join(temp, 'config'), TERM_PROGRAM: '', PATH: `${bin}${path.delimiter}${process.env.PATH}` },
    });
    const launcher = run('rpi-workflow');
    t.after(() => launcher.kill());
    const url = await new Promise((resolve) => createInterface({ input: launcher.stdout }).on('line', (line) => line.startsWith('http') && resolve(line)));
    assert.equal((await fetch(url)).status, 200);
    for (let tries = 0; !fs.existsSync(opened) && tries < 100; tries += 1) await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(fs.readFileSync(opened, 'utf8').trim(), url);
    assert.equal(await new Promise((resolve) => run('nope').on('exit', resolve)), 2);
});

test('a canvas message reaches the watcher once and reports its delivery; with no watcher it is refused', async (t) => {
    const data = path.join(temp, 'outbox-data');
    const script = fileURLToPath(new URL('../canvas/outbox.mjs', import.meta.url));
    const run = (...args) => spawn('node', [script, ...args], { env: { ...process.env, CLAUDE_PLUGIN_DATA: data, CLAUDE_CODE_SESSION_ID: SESSION } });
    const exit = (child) => new Promise((resolve) => child.on('exit', resolve));
    await exit(run('session', SESSION));
    const outbox = createOutbox(outboxFolder(data, process.pid));
    assert.equal(outbox.sessionId(), SESSION);
    assert.throws(() => outbox.send({ prompt: 'x' }, () => {}), /not taking messages/);

    const watcher = run('watch');
    t.after(() => watcher.kill());
    const taken = new Promise((resolve) => createInterface({ input: watcher.stdout }).once('line', (line) => resolve(JSON.parse(line))));
    while (!fs.existsSync(path.join(outboxFolder(data, process.pid), 'watcher'))) await new Promise((resolve) => setTimeout(resolve, 20));
    const keepAlive = setInterval(() => {}, 1000);
    t.after(() => clearInterval(keepAlive));
    let sent;
    const done = new Promise((resolve) => { sent = outbox.send({ prompt: 'two\nlines', mode: 'immediate' }, resolve); });
    const message = await taken;
    assert.deepEqual(message, { id: sent, prompt: 'two\nlines', mode: 'immediate' });
    await exit(run('done', sent, JSON.stringify({ delivery: 'steering' })));
    assert.deepEqual(await done, { messageId: sent, delivery: 'steering' });
});
