// SPDX-License-Identifier: MIT

/**
 * The folder through which the canvas host hands chat messages to the plugin's hooks module, which
 * can submit prompts to the session. Both run under the same Claude Code process, so its process ID
 * names the folder; a session ID would change on /clear.
 *
 * Files: `<id>.json` waits to be sent, `<id>.taken` is being sent, `<id>.done` holds the outcome,
 * `session` holds the current session ID, and `watcher` the process ID that takes messages.
 */

import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const POLL_MS = 250;
const read = (file) => {
    try {
        return fs.readFileSync(file, 'utf8');
    } catch {
        return null;
    }
};

function write(file, text) {
    fs.writeFileSync(`${file}.tmp`, text, { mode: 0o600 });
    fs.renameSync(`${file}.tmp`, file);
}

function alive(pid) {
    try {
        process.kill(pid, 0);
        return true;
    } catch {
        return false;
    }
}

export const outboxFolder = (data, claudePid = process.ppid) => path.join(data, 'outbox', String(claudePid));

/** The host's side. */
export function createOutbox(folder) {
    return {
        /** The session's current ID, or null before the hooks module has reported it. */
        sessionId: () => read(path.join(folder, 'session')),

        /**
         * Queues one message. Throws when nothing is there to take it, so the canvas keeps the items.
         *
         * @param {{ prompt: string, displayPrompt?: string, mode?: 'enqueue' | 'immediate' }} message
         * @param {(outcome: { delivery?: string, turnId?: string, error?: string }) => void} onDone
         */
        send(message, onDone) {
            const watcher = Number(read(path.join(folder, 'watcher')));
            if (!watcher || !alive(watcher)) {
                throw new Error('Claude Code is not taking messages from the canvas. Your items stay here; ask Claude to collect them with take_feedback.');
            }
            const id = randomUUID();
            write(path.join(folder, `${id}.json`), JSON.stringify({ id, ...message }));
            const done = path.join(folder, `${id}.done`);
            const timer = setInterval(() => {
                const outcome = read(done);
                if (outcome === null) return;
                clearInterval(timer);
                fs.rmSync(done, { force: true });
                onDone({ messageId: id, ...JSON.parse(outcome) });
            }, POLL_MS);
            timer.unref();
            return id;
        },
    };
}

/** Removes the folders of Claude Code processes that ended. */
function prune(data) {
    const root = path.join(data, 'outbox');
    for (const name of fs.readdirSync(root)) {
        if (/^\d+$/.test(name) && !alive(Number(name))) fs.rmSync(path.join(root, name), { recursive: true, force: true });
    }
}

/** The hooks module's side: prints one JSON line for each message to submit. */
async function watch(folder) {
    write(path.join(folder, 'watcher'), String(process.pid));
    while (process.ppid !== 1) {
        for (const name of fs.readdirSync(folder).filter((item) => item.endsWith('.json')).sort()) {
            const taken = path.join(folder, name.replace(/json$/, 'taken'));
            try {
                fs.renameSync(path.join(folder, name), taken);
            } catch {
                continue; // Another watcher took it.
            }
            process.stdout.write(`${read(taken).trim()}\n`);
            fs.rmSync(taken, { force: true });
        }
        await sleep(POLL_MS);
    }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const [, , command, id, outcome] = process.argv;
    const data = process.env.CLAUDE_PLUGIN_DATA;
    const folder = outboxFolder(data);
    fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
    if (command === 'session') {
        prune(data);
        write(path.join(folder, 'session'), process.env.CLAUDE_CODE_SESSION_ID);
    } else if (command === 'done') {
        write(path.join(folder, `${id}.done`), outcome);
    } else if (command === 'watch') {
        await watch(folder);
    }
}
