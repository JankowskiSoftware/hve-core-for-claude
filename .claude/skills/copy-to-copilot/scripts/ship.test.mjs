import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// cspell:ignore noeol zażółć
const here = path.dirname(fileURLToPath(import.meta.url));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ship-test-'));
const repo = path.join(root, 'repo');
const out = path.join(root, 'tmp', 'copy-to-copilot');
fs.mkdirSync(repo);
fs.mkdirSync(path.join(root, 'tmp'));
const env = {
  ...process.env, TMPDIR: path.join(root, 'tmp'), GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@example.com',
};

const git = (...args) => execFileSync('git', args, { cwd: repo, env }).toString().trim();
const ship = (...args) => spawnSync('node', [path.join(here, 'ship.mjs'), ...args], { cwd: repo, env, encoding: 'utf8' });
const ok = (...args) => { const r = ship(...args); assert.equal(r.status, 0, r.stderr); return r.stdout; };
const restore = (bundle, dest) => spawnSync('bash', [path.join(here, 'restore.sh'), bundle, dest], { encoding: 'utf8' });
function commit(files, message, mode) {
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(repo, name);
    if (content === null) { fs.rmSync(file); continue; }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
    if (mode) fs.chmodSync(file, mode);
  }
  git('add', '-A');
  git('commit', '-qm', message);
  return git('rev-parse', '--short=8', 'HEAD');
}
const pending = () => [...new Set([...ok('list').matchAll(/^ {2}(?:[AM] )?(\S.*?)(?: {2}[[(].*| -> .*)?$/gm)].map((m) => m[1]))].sort();
const upstreamChange = (files) => {
  git('checkout', '-q', 'main'); commit(files, 'upstream');
  git('checkout', '-q', 'main-copilot'); git('merge', '-q', '--no-ff', '-m', 'merge main', 'main');
};
const dir = (name) => { const d = path.join(root, name); fs.mkdirSync(d); return d; };

test('ship, record, and restore', () => {
  git('init', '-qb', 'main');
  commit({ 'up.txt': 'one\n', 'both.txt': 'base\n' }, 'upstream base');
  git('checkout', '-qb', 'main-copilot');
  git('checkout', '-qb', 'feat/a');
  commit({ 'a.txt': 'a\n', 'shared.txt': 'from a\n' }, 'a');
  git('checkout', '-q', 'main-copilot');
  git('merge', '-q', '--no-ff', '-m', 'feature a', 'feat/a');
  const a = git('rev-parse', '--short=8', 'HEAD');
  const b = commit({ 'shared.txt': 'from a and b\n', 'both.txt': 'ours\n' }, 'b');
  commit({
    'CLAUDE.md': 'x', '.claude/s': 'x', 'p/.claude-plugin/s': 'x', 'plugins/claude-code/s': 'x', 'docs/README.md': 'd\n',
  }, 'excluded');

  assert.deepEqual(pending(), ['a.txt', 'both.txt', 'docs/README.md', 'shared.txt']);
  assert.match(ok('list'), new RegExp(`shared.txt  \\[shared with ${b}\\]`));
  assert.doesNotMatch(ok('list'), /Claude port/);

  // Feature selection, then the branch moves before the confirm.
  ok('export', 'folder', a);
  assert.deepEqual(fs.readdirSync(path.join(out, 'files')).sort(), ['a.txt', 'shared.txt']);
  assert.equal(fs.readFileSync(path.join(out, 'files/shared.txt'), 'utf8'), 'from a and b\n');
  commit({ 'a.txt': 'a2\n' }, 'a again');
  const head = git('rev-parse', 'HEAD');
  const status = git('status', '--porcelain');
  ok('confirm', '--name', 'First!', 'all');
  assert.deepEqual([git('rev-parse', 'HEAD'), git('status', '--porcelain')], [head, status]);
  assert.match(git('tag'), /^shipped\/\d{4}-\d\d-\d\d-first$/);
  assert.equal(git('show', `${git('tag')}:a.txt`), 'a', 'tags what was exported');
  assert.deepEqual(pending(), ['a.txt', 'both.txt', 'docs/README.md'], 're-change reappears');

  // Partial confirm; same tag name gets a suffix.
  ok('export', 'folder', 'all');
  ok('confirm', '--name', 'first', 'a.txt', 'both.txt');
  assert.match(git('tag'), /-first-2$/m);
  assert.deepEqual(pending(), ['docs/README.md']);
  ok('export', 'folder', 'all'); ok('confirm', 'all');
  assert.deepEqual(pending(), []);

  upstreamChange({ 'up.txt': 'two\n' });
  assert.deepEqual(pending(), [], 'upstream-only change');
  commit({ 'both.txt': 'base\n', 'shared.txt': null }, 'revert and delete');
  assert.deepEqual(pending(), ['both.txt', 'shared.txt']);
  assert.match(ok('list'), /Delete by hand[^]*shared\.txt/);
  assert.match(ok('export', 'folder', 'all'), /Delete by hand: shared\.txt/);
  ok('confirm', 'all');
  assert.deepEqual(pending(), []);

  // The output directory is cleared only when it is ours.
  fs.rmSync(path.join(out, '.copy-to-copilot-export'));
  commit({ 'n.txt': 'n\n' }, 'n');
  assert.match(ship('export', 'folder', 'all').stderr, /Refusing to clear/);
  assert.ok(fs.existsSync(path.join(out, 'files')));
  fs.rmSync(out, { recursive: true });

  commit({ 'docs/README.md': 'see plugins/claude-code\n' }, 'port reference');
  assert.match(ok('list'), /Claude port.*docs\/README\.md/);
  assert.match(ok('export', 'folder', 'docs'), /Claude port/);
  ok('confirm', 'all');
  commit({ 'docs/README.md': 'see plugins/claude-code\nmore\n' }, 'same reference');
  assert.doesNotMatch(ok('list'), /Claude port/);

  // Text round trip.
  const samples = {
    'no final.txt': 'x\ny', 'zażółć/ü ok.txt': 'é\n', 'empty.txt': '', 'blank.txt': '\n\n',
    'marks.txt': '=== END 1\n=== FILE 100644 abc 1 eol ../x\n=== BUNDLE v1\n  trailing  \n',
  };
  commit(samples, 'samples');
  commit({ 'run.sh': '#!/bin/sh\n' }, 'exec', 0o755);
  ok('export', 'text', 'all');
  const text = fs.readFileSync(path.join(out, 'bundle.txt'), 'utf8');
  const crlf = path.join(root, 'crlf.txt');
  fs.writeFileSync(crlf, `Hello,\r\n${text.replaceAll('\n', '\r\n')}-- \r\nsignature`);
  for (const [i, file] of [path.join(out, 'bundle.txt'), crlf].entries()) {
    const dest = dir(`restored${i}`);
    const r = restore(file, dest);
    assert.equal(r.status, 0, r.stderr);
    for (const [name, content] of Object.entries(samples)) assert.equal(fs.readFileSync(path.join(dest, name), 'utf8'), content, name);
    assert.equal(fs.statSync(path.join(dest, 'run.sh')).mode & 0o777, 0o755);
  }

  // Damage, truncation, traversal, and symlinks write nothing.
  let attempt = 0;
  const rejects = (content, message, prepare) => {
    const file = path.join(root, 'bad.txt');
    fs.writeFileSync(file, content);
    const dest = dir(`bad${attempt++}`);
    prepare?.(dest);
    const before = fs.readdirSync(dest);
    const r = restore(file, dest);
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stderr, message);
    assert.deepEqual(fs.readdirSync(dest), before);
  };
  rejects(text.replace('\né\n', '\ne\n'), /Damaged: zażółć/);
  rejects(text.replace('=== FILE', 'wrapped\n=== FILE'), /damaged/);
  rejects(text.slice(0, text.lastIndexOf('=== END')), /truncated/);
  for (const bad of ['../up', '/abs', 'a/../../up', '.git/config', 'x/.GIT/y']) {
    rejects(text.replace('noeol no final.txt', `noeol ${bad}`), /Rejected path/);
  }
  const outside = dir('outside');
  rejects(text, /symlink/, (dest) => fs.symlinkSync(outside, path.join(dest, 'zażółć')));
  assert.deepEqual(fs.readdirSync(outside), []);

  commit({ 'bin.dat': Buffer.from([0, 1, 255]) }, 'binary');
  assert.match(ship('export', 'text', 'all').stderr, /bin\.dat/);
  fs.rmSync(root, { recursive: true, force: true });
});
