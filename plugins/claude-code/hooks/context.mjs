// SPDX-License-Identifier: MIT

/**
 * Gives Claude the context Copilot loads by itself: at session start, how Copilot's tool names map to
 * Claude Code's; before a file is read or changed, the plugin rules whose `applyTo` matches it, once
 * for each agent and again after the conversation is cleared or compacted.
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

function run(event) {
    const seenFile = path.join(process.env.CLAUDE_PLUGIN_DATA, 'rules', `${event.session_id}.json`);
    if (event.hook_event_name === 'SessionStart') {
        fs.rmSync(seenFile, { force: true });
        return fs.readFileSync(new URL('../host-guide.md', import.meta.url), 'utf8').trim();
    }
    const target = event.tool_input?.file_path;
    if (!target) return '';
    const relative = path.relative(event.cwd, target).split(path.sep).join('/');
    const agent = event.agent_id ?? 'main';
    const seen = fs.existsSync(seenFile) ? JSON.parse(fs.readFileSync(seenFile, 'utf8')) : {};
    const fresh = rulesFor(loadRules(), relative).filter(({ file }) => !seen[agent]?.includes(path.basename(file)));
    if (!fresh.length) return '';
    seen[agent] = [...(seen[agent] ?? []), ...fresh.map(({ file }) => path.basename(file))];
    fs.mkdirSync(path.dirname(seenFile), { recursive: true });
    fs.writeFileSync(seenFile, JSON.stringify(seen));
    return contextOf(fresh);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const event = JSON.parse(fs.readFileSync(0, 'utf8'));
    const additionalContext = run(event);
    if (additionalContext) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event.hook_event_name, additionalContext } }));
}
