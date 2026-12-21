// SPDX-License-Identifier: MIT

import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { agentUuid, createConverter } from './transcript.mjs';

const SESSION_FILE_RE = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.jsonl$/i;
const CHUNK_BYTES = 4 * 1024 * 1024;
const NEWLINE = 10;

export const claudeProjects = () => path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');

/** Calls `onLine` for each complete line added to `file` since `state.offset`. */
async function readAdded(file, state, onLine) {
    const handle = await fs.open(file, 'r');
    try {
        let rest = Buffer.alloc(0);
        const chunk = Buffer.alloc(CHUNK_BYTES);
        for (;;) {
            const { bytesRead } = await handle.read(chunk, 0, CHUNK_BYTES, state.offset + rest.length);
            if (!bytesRead) return;
            const data = Buffer.concat([rest, chunk.subarray(0, bytesRead)]);
            let start = 0;
            for (let end; (end = data.indexOf(NEWLINE, start)) !== -1; start = end + 1) {
                await onLine(data.subarray(start, end).toString('utf8'));
                state.offset += end + 1 - start;
            }
            rest = data.subarray(start);
        }
    } finally {
        await handle.close();
    }
}

/**
 * Mirrors Claude Code transcripts into the `session-state/<id>/{workspace.yaml,events.jsonl}` layout
 * the canvases read. The mirror is append-only, so the Session Log can follow a running session.
 *
 * @param {{ root: string, projects?: string, limit?: number, log?: (message: string) => void }} options
 *   `limit` is how many recent sessions, besides the current one, are mirrored.
 */
export function createSessionMirror({ root, projects = claudeProjects(), limit = 30, log = () => {} }) {
    /** @type {Map<string, any>} */
    const mirrored = new Map();

    async function transcripts() {
        const found = [];
        for (const project of await fs.readdir(projects).catch(() => [])) {
            for (const name of await fs.readdir(path.join(projects, project)).catch(() => [])) {
                const id = SESSION_FILE_RE.exec(name)?.[1].toLowerCase();
                const file = path.join(projects, project, name);
                const stat = id && await fs.stat(file).catch(() => null);
                if (stat) found.push({ id, file, mtimeMs: stat.mtimeMs, size: stat.size });
            }
        }
        return found.sort((a, b) => b.mtimeMs - a.mtimeMs);
    }

    const sourceOf = (file, agent, sessionId) => ({ file, offset: 0, convert: createConverter({ sessionId, agent }) });

    async function addSubagents(entry) {
        const folder = path.join(entry.file.slice(0, -'.jsonl'.length), 'subagents');
        for (const name of await fs.readdir(folder).catch(() => [])) {
            const id = /^agent-(.+)\.jsonl$/.exec(name)?.[1];
            if (!id) continue;
            const meta = await fs.readFile(path.join(folder, `agent-${id}.meta.json`), 'utf8').then(JSON.parse).catch(() => ({}));
            let source = entry.agents.get(id);
            if (!source) {
                source = sourceOf(path.join(folder, name), { id, type: meta.agentType, description: meta.description, toolUseId: meta.toolUseId, model: meta.model }, entry.id);
                entry.agents.set(id, source);
            }
            source.file = path.join(folder, name);
            source.finished = meta.finished === true;
        }
    }

    async function sync({ id, file, mtimeMs }) {
        let entry = mirrored.get(id);
        if (!entry) {
            entry = { id, file, main: sourceOf(file, null, id), agents: new Map(), meta: {}, yaml: null };
            mirrored.set(id, entry);
        } else if (entry.file !== file && !await fs.stat(entry.file).catch(() => null)) {
            entry.file = entry.main.file = file; // Claude Code moved the transcript.
        }
        const folder = path.join(root, id);
        await fs.mkdir(folder, { recursive: true });
        await addSubagents(entry);
        const events = path.join(folder, 'events.jsonl');
        const read = async (source, agentId) => {
            let last = null;
            await readAdded(source.file, source, async (line) => {
                let record;
                let added;
                try {
                    record = JSON.parse(line);
                    added = source.convert(record);
                } catch {
                    return; // One unreadable record must not hold back the rest.
                }
                if (!agentId) {
                    entry.meta.cwd ??= record.cwd;
                    entry.meta.branch = record.gitBranch ?? entry.meta.branch;
                    entry.meta.created_at ??= record.timestamp;
                    entry.meta.name = record.customTitle ?? record.aiTitle ?? entry.meta.name;
                }
                last = record.timestamp ?? last;
                // The canvases title a session by its summary until it has a name.
                if (!agentId) entry.meta.summary ??= added.find((event) => event.type === 'user.message')?.data.content.trim().split('\n')[0].slice(0, 200);
                if (added.length) await fs.appendFile(events, added.map((event) => `${JSON.stringify(event)}\n`).join(''));
            });
            if (agentId && source.finished && !source.closed) {
                source.closed = true;
                await fs.appendFile(events, `${JSON.stringify({ id: `${agentId}-end`, type: 'subagent.completed', timestamp: last ?? new Date(mtimeMs).toISOString(), agentId, data: {} })}\n`);
            }
        };
        await read(entry.main, null);
        for (const [agent, source] of entry.agents) await read(source, agentUuid(id, agent));

        const fields = { id, client_name: 'Claude Code', ...entry.meta, git_root: entry.meta.cwd, updated_at: new Date(mtimeMs).toISOString() };
        const yaml = Object.entries(fields).filter(([, value]) => value).map(([key, value]) => `${key}: ${JSON.stringify(value)}\n`).join('');
        if (yaml !== entry.yaml) {
            entry.yaml = yaml;
            const target = path.join(folder, 'workspace.yaml');
            await fs.writeFile(target, yaml);
            await fs.utimes(target, new Date(mtimeMs), new Date(mtimeMs));
        }
    }

    let running = null;
    return {
        /**
         * Brings the mirror up to date. With `sessionId`, only that session; otherwise the most recent
         * sessions too. Calls that overlap share one run, so no transcript is read twice at once.
         *
         * @param {string} [sessionId]
         */
        async refresh(sessionId) {
            while (running) await running;
            running = (async () => {
                const known = sessionId && mirrored.get(sessionId);
                const stat = known && await fs.stat(known.file).catch(() => null);
                const targets = stat
                    ? [{ id: known.id, file: known.file, mtimeMs: stat.mtimeMs }]
                    : (await transcripts()).filter((item, index) => (sessionId ? item.id === sessionId : index < limit));
                for (const target of targets) {
                    await sync(target).catch((error) => log(`Could not mirror session ${target.id}: ${error.message}`));
                }
            })().catch((error) => log(`Could not read sessions: ${error.message}`)).finally(() => { running = null; });
            await running;
        },
    };
}
