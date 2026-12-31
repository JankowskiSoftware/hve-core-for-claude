// SPDX-License-Identifier: MIT

/**
 * Writes the Claude Code manifests and subagents from their Copilot sources: the root `plugin.json`,
 * the marketplace catalog, and `plugins/<package>/agents/*.agent.md`. Run it after merging upstream.
 * With `--check`, it writes nothing and fails when a generated file is out of date.
 * With `--list`, it writes nothing and prints the path of each generated file.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('../../', import.meta.url));
const TOOLS = { read: ['Read'], search: ['Grep', 'Glob'], skill: ['Skill'] };
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(REPO, file), 'utf8'));
const listOf = (frontmatter, key) => (new RegExp(`^${key}:\\n((?:  - .+\\n?)+)`, 'm').exec(frontmatter)?.[1] ?? '')
    .split('\n').map((line) => line.replace(/^  - /, '').trim()).filter(Boolean);

/** `id` is the source file's stem: the skills name agents that way, as `<plugin>:<id>`. */
export function convertAgent(source, id) {
    const [, frontmatter, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, '\n'));
    const field = (key) => new RegExp(`^${key}: (.+)$`, 'm').exec(frontmatter)[1];
    const tools = listOf(frontmatter, 'tools').flatMap((tool) => {
        if (TOOLS[tool]) return TOOLS[tool];
        const [server, name] = tool.split('/');
        // An unmapped tool must fail here: Claude Code would drop it, or grant every tool if none were left.
        if (!name) throw new Error(`No Claude Code tool for ${tool}`);
        return [`mcp__${server}__${name}`];
    });
    if (!tools.length) throw new Error(`${field('name')} lists no tools, so it would get all of them`);
    const skills = listOf(frontmatter, 'skills');
    return `---\nname: ${id}\ndescription: ${field('description')}\ntools: ${tools.join(', ')}\n${skills.length ? `skills:\n${skills.map((skill) => `  - ${skill}\n`).join('')}` : ''}---\n${body}`;
}

export function generate() {
    const all = readJson('plugin.json');
    const experimentation = readJson('plugins/experimentation/plugin.json');
    const { name, description, author, homepage, license, keywords } = all;
    const files = {};
    const agents = all.agents.map((file) => {
        const id = path.basename(file, '.agent.md');
        files[`plugins/claude-code/agents/${id}.md`] = convertAgent(fs.readFileSync(path.join(REPO, file), 'utf8'), id);
        return `./claude-code/agents/${id}.md`;
    });
    // No version: a set one would hold updates back until upstream releases.
    // cspell:ignore jankowski
    const repository = 'https://github.com/JankowskiSoftware/hve-core-for-claude';
    files['plugins/.claude-plugin/plugin.json'] = json({
        name, description, author, homepage, repository, license, keywords,
        skills: all.skills.map((skill) => `./${path.posix.relative('plugins', skill)}`),
        agents,
        hooks: './claude-code/hooks/hooks.json',
        mcpServers: { canvas: { command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/claude-code/canvas/host.mjs'] } },
    });
    files['plugins/experimentation/.claude-plugin/plugin.json'] = json({
        name: experimentation.name, description: experimentation.description,
        author: experimentation.author, homepage, repository, license: experimentation.license, keywords: experimentation.keywords,
    });
    files['.claude-plugin/marketplace.json'] = json({
        name: 'hve-core',
        description: 'HVE Core for Claude Code',
        owner: { name: 'JankowskiSoftware' },
        plugins: [
            { name, source: './plugins', description },
            { name: experimentation.name, source: './plugins/experimentation', description: experimentation.description },
        ],
    });
    return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const files = generate();
    const list = process.argv.includes('--list');
    const stale = list ? [] : Object.entries(files).filter(([file, text]) => {
        const target = path.join(REPO, file);
        return !fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== text;
    });
    if (list) {
        for (const file of Object.keys(files)) console.log(file);
    } else if (process.argv.includes('--check')) {
        for (const [file] of stale) console.error(`Out of date: ${file}. Run node plugins/claude-code/generate.mjs`);
        process.exitCode = stale.length ? 1 : 0;
    } else {
        for (const [file, text] of stale) {
            fs.mkdirSync(path.dirname(path.join(REPO, file)), { recursive: true });
            fs.writeFileSync(path.join(REPO, file), text);
            console.log(`Wrote ${file}`);
        }
    }
}
