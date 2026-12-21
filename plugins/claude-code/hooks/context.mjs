// SPDX-License-Identifier: MIT

/**
 * Gives Claude the context Copilot loads by itself: when a session or subagent starts, how Copilot's
 * tool names map to Claude Code's and which rules exist; when a file is read or changed, the rules
 * whose `applyTo` matches it, once for each agent and again after a clear or compaction.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Claude Code cuts a hook's context at 10,000 characters. */
const MAX_CONTEXT = 9_800;
const PLUGIN_ROOT = fileURLToPath(new URL('../../', import.meta.url));

export function loadRules(root = PLUGIN_ROOT) {
    return fs.globSync('*/instructions/*.instructions.md', { cwd: root }).sort().map((file) => {
        const [, frontmatter, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n'));
        const applyTo = /^applyTo:\s*['"](.+)['"]\s*$/m.exec(frontmatter)[1].split(',').map((glob) => glob.trim());
        return { file: path.join(root, file), applyTo, body: body.trim() };
    });
}

/** `matchesGlob` never lets a wildcard cross a dot folder, and `.copilot-tracking` is one. */
const withoutDots = (value) => value.split('/').map((part) => part.replace(/^\./, '_dot_')).join('/');

export const rulesFor = (rules, relativePath) => rules.filter(({ applyTo }) => applyTo.some((glob) => path.posix.matchesGlob(withoutDots(relativePath), withoutDots(glob))));

/** Rules that do not fit are named by path, so Claude reads them. */
export function contextOf(rules) {
    let used = 0;
    return rules.map(({ file, body }) => {
        const whole = `<rule source="${path.basename(file)}">\n${body}\n</rule>`;
        const pointer = `Read ${file} before you continue: its rules apply to this file.`;
        const reserve = rules.length * 300;
        const part = used + whole.length + reserve <= MAX_CONTEXT ? whole : pointer;
        used += part.length;
        return part;
    }).join('\n\n');
}

/** The hook's text for a new file arrives with the first write, so the guide names the rules up front. */
export function guide(rules) {
    const list = rules.map(({ file, applyTo }) => `* \`${applyTo.join(', ')}\`: ${file}`).join('\n');
    return `${fs.readFileSync(new URL('../host-guide.md', import.meta.url), 'utf8').trim()}\n\n${list}`;
}

/** Creating the marker is atomic, so hooks that run in parallel do not lose each other's record. */
function isFirst(folder, name) {
    try {
        fs.writeFileSync(path.join(folder, name), '', { flag: 'wx' });
        return true;
    } catch (error) {
        if (error.code === 'EEXIST') return false;
        throw error;
    }
}

/** The repository or worktree that holds `file`, or null. */
function repositoryOf(file) {
    for (let folder = path.dirname(file); folder !== path.dirname(folder); folder = path.dirname(folder)) {
        if (fs.existsSync(path.join(folder, '.git'))) return folder;
    }
    return null;
}

export function run(event, { data = process.env.CLAUDE_PLUGIN_DATA, project = process.env.CLAUDE_PROJECT_DIR } = {}) {
    const seen = path.join(data, 'rules', event.session_id);
    if (event.hook_event_name === 'SessionStart') fs.rmSync(seen, { recursive: true, force: true });
    if (event.hook_event_name !== 'PreToolUse') return guide(loadRules());
    const target = event.tool_input?.file_path;
    if (!target) return '';
    // A worktree inside the project has its own root, and the globs count from there too.
    const roots = [project ?? event.cwd, repositoryOf(target)].filter(Boolean);
    const relatives = roots.map((root) => path.relative(root, target).split(path.sep).join('/'));
    const folder = path.join(seen, event.agent_id ?? 'main');
    fs.mkdirSync(folder, { recursive: true });
    const rules = loadRules();
    const matching = new Set(relatives.flatMap((relative) => rulesFor(rules, relative)));
    return contextOf([...matching].filter(({ file }) => isFirst(folder, path.basename(file))));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const event = JSON.parse(fs.readFileSync(0, 'utf8'));
    const additionalContext = run(event);
    if (additionalContext) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event.hook_event_name, additionalContext } }));
}
