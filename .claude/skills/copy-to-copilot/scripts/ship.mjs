#!/usr/bin/env node
// Lists, exports, and records the files to copy from main-copilot into an upstream clone.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// cspell:ignore objectname noeol
const SOURCE = 'main-copilot';
const EXCLUDED = [/(^|\/)\.claude[^/]*\//, /^plugins\/claude-code\//, /^CLAUDE\.md$/];
const PORT = /plugins\/claude-code|CLAUDE\.md|\.claude\//g;
const SNAPSHOT = 'copy-to-copilot snapshot';
const MARKER = '.copy-to-copilot-export';

const ships = (p) => !EXCLUDED.some((re) => re.test(p));
const die = (message) => { console.error(message); process.exit(1); };

let cwd = process.cwd();
const run = (args, options = {}) =>
  execFileSync('git', args, { cwd, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'pipe'], ...options });
const git = (...args) => run(args).toString().replace(/\n$/, '');
const fields = (...args) => run(args).toString().split('\0').filter(Boolean);
const exists = (ref) => { try { git('rev-parse', '--verify', '-q', `${ref}^{commit}`); return true; } catch { return false; } };
cwd = git('rev-parse', '--show-toplevel');

const tree = (ref) => new Map(fields('ls-tree', '-r', '-z', '--full-tree', ref).map((entry) => {
  const tab = entry.indexOf('\t');
  const [mode, , sha] = entry.slice(0, tab).split(' ');
  return [entry.slice(tab + 1), { mode, sha }];
}));
const key = (entry) => entry && `${entry.mode} ${entry.sha}`;
const sourceOf = (commit) => git('log', '-1', '--format=%B', commit).match(/^source: (\w+)$/m)?.[1];
const upstreams = () => ['main', 'upstream/main'].filter(exists);

function latestSnapshot() {
  const tags = git('for-each-ref', '--format=%(*objectname) %(refname:short)', 'refs/tags/shipped/')
    .split('\n').filter(Boolean).map((line) => line.split(' '));
  if (!tags.length) return null;
  const tips = git('merge-base', '--independent', ...tags.map(([sha]) => sha)).split('\n');
  if (tips.length > 1) die(`shipped/* tags have diverged: ${tags.filter(([sha]) => tips.includes(sha)).map(([, n]) => n).join(', ')}. Delete the wrong one.`);
  return { sha: tips[0], name: tags.find(([sha]) => sha === tips[0])[1] };
}

function state(ref = SOURCE) {
  const source = git('rev-parse', '--verify', `${ref}^{commit}`);
  const upstream = upstreams();
  const base = git('merge-base', source, ...upstream);
  const snapshot = latestSnapshot();
  const previous = snapshot?.sha ?? base;
  const S = tree(previous), C = tree(source), B = tree(base);

  const shipped = new Map(); // path -> source commit it was last copied from
  for (let c = previous; git('log', '-1', '--format=%s', c) === SNAPSHOT; c = git('rev-parse', `${c}^`)) {
    for (const p of fields('diff-tree', '-r', '-z', '--no-renames', '--name-only', `${c}^`, c)) {
      if (!shipped.has(p)) shipped.set(p, sourceOf(c));
    }
  }

  const pending = new Map(); // path -> A | M | D
  for (const p of [...new Set([...S.keys(), ...C.keys()])].sort()) {
    if (!ships(p) || key(S.get(p)) === key(C.get(p))) continue;
    if (key(C.get(p)) === key(B.get(p)) && !shipped.has(p)) continue; // upstream's change, not ours
    pending.set(p, !C.has(p) ? 'D' : S.has(p) ? 'M' : 'A');
  }

  const renames = new Map();
  const moved = fields('diff', '-M', '-z', '--name-status', '--diff-filter=R', previous, source);
  for (let i = 0; i < moved.length; i += 3) renames.set(moved[i + 1], moved[i + 2]);

  // A feature is a first-parent commit of ours; upstream merges are not features.
  const features = [];
  const included = new Map();
  const has = (commit, id) => {
    if (!commit || !exists(commit)) return false;
    if (!included.has(commit)) included.set(commit, new Set(git('rev-list', commit).split('\n')));
    return included.get(commit).has(id);
  };
  const log = git('log', '--first-parent', '--reverse', '--format=%H%x09%P%x09%s', source, ...upstream.map((u) => `^${u}`));
  for (const line of log.split('\n').filter(Boolean)) {
    const [sha, parents, subject] = line.split('\t');
    const second = parents.split(' ')[1];
    if (second && upstream.some((u) => git('merge-base', second, u) === second)) continue;
    const files = fields('diff', '-z', '--no-renames', '--name-only', `${sha}^`, sha)
      .filter((p) => pending.has(p) && !has(shipped.get(p), sha));
    if (files.length) features.push({ id: sha.slice(0, 8), sha, subject, files });
  }
  const claimed = new Set(features.flatMap((f) => f.files));
  const rest = [...pending.keys()].filter((p) => !claimed.has(p));
  if (rest.length) features.push({ id: 'other', subject: 'from no single commit (upstream merge or conflict resolution)', files: rest });

  return { source, base, snapshot, upstream, pending, renames, features, S, C };
}

const owners = (features, p) => features.filter((f) => f.files.includes(p)).map((f) => f.id);

function warnings({ source, upstream }) {
  const dirty = fields('status', '--porcelain', '-z', '--no-renames', '--untracked-files=all')
    .map((entry) => entry.slice(3)).filter(ships);
  if (dirty.length) console.log(`WARNING: uncommitted changes are not exported: ${dirty.join(', ')}`);
  for (const u of upstream) {
    const count = git('rev-list', '--count', `${source}..${u}`);
    if (count !== '0') console.log(`WARNING: ${u} has ${count} commits not merged into ${SOURCE}.`);
  }
}

// Shipped files must not come to depend on the Claude port; mentions already shipped stay quiet.
function portWarning({ S, C }, paths) {
  const count = (entry) => (entry ? (run(['cat-file', 'blob', entry.sha]).toString().match(PORT)?.length ?? 0) : 0);
  const gained = paths.filter((p) => count(C.get(p)) > count(S.get(p)));
  if (gained.length) console.log(`WARNING: new references to the Claude port, which does not ship: ${gained.join(', ')}`);
}

function list() {
  const s = state();
  console.log(`Compared with ${s.snapshot?.name ?? `merge-base ${s.base.slice(0, 8)} (plain upstream clone)`}`);
  warnings(s);
  portWarning(s, [...s.pending.keys()]);
  for (const f of s.features) {
    const files = f.files.filter((p) => s.pending.get(p) !== 'D');
    if (!files.length) continue;
    console.log(`\n${f.id}  ${f.subject}`);
    for (const p of files) {
      const also = owners(s.features, p).filter((id) => id !== f.id);
      const shared = also.length ? `  [shared with ${also.slice(0, 3).join(' ')}${also.length > 3 ? ` +${also.length - 3}` : ''}]` : '';
      console.log(`  ${s.pending.get(p)} ${p}${shared}`);
    }
  }
  const deleted = [...s.pending].filter(([, status]) => status === 'D').map(([p]) => p);
  if (deleted.length) {
    console.log('\nDelete by hand (deleted or renamed):');
    for (const p of deleted) console.log(`  ${p}${s.renames.has(p) ? ` -> ${s.renames.get(p)}` : ''}  (${owners(s.features, p).join(' ')})`);
  }
  const added = [...s.pending.values()].filter((v) => v === 'A').length;
  const modified = [...s.pending.values()].filter((v) => v === 'M').length;
  console.log(`\nPending: ${added + modified} files (${added} new, ${modified} modified), ${deleted.length} to delete.`);
}

function select(wanted, candidates, features = []) {
  const chosen = new Set();
  for (const item of wanted) {
    const feature = features.find((f) => item === f.id || (f.sha && item.length >= 7 && f.sha.startsWith(item)));
    const matches = item === 'all' ? candidates
      : feature ? feature.files
      : candidates.filter((p) => p === item || p.startsWith(`${item.replace(/\/$/, '')}/`));
    if (!matches.length) die(`Nothing pending matches: ${item}`);
    matches.forEach((p) => chosen.add(p));
  }
  if (!chosen.size) die('Name what to take: all, feature ids, or paths.');
  return [...chosen].sort();
}

function freshOutput() {
  const out = path.join(os.tmpdir(), 'copy-to-copilot');
  const stat = fs.lstatSync(out, { throwIfNoEntry: false });
  if (stat) {
    const ours = stat.isDirectory() && stat.uid === process.getuid?.() && fs.existsSync(path.join(out, MARKER));
    if (!ours) die(`Refusing to clear ${out}: it has no ${MARKER} of ours. Move it away first.`);
    fs.rmSync(out, { recursive: true });
  }
  fs.mkdirSync(out, { mode: 0o700 });
  fs.writeFileSync(path.join(out, MARKER), 'Cleared on the next export.\n');
  return out;
}

function bundle(files) {
  const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  const refused = [];
  const parts = files.map(({ p, mode, sha, data }) => {
    let text = '\0';
    try { text = utf8.decode(data); } catch { /* not UTF-8: refused below */ }
    if (/[\0\r]/.test(text)) refused.push(p);
    const final = text.endsWith('\n');
    const lines = text === '' ? [] : (final ? text.slice(0, -1) : text).split('\n');
    return `=== FILE ${mode} ${sha} ${lines.length} ${final ? 'eol' : 'noeol'} ${p}\n${lines.map((l) => `${l}\n`).join('')}`;
  });
  if (refused.length) die(`Text mode cannot carry binary files or files with CR characters; use folder mode for: ${refused.join(', ')}`);
  return `To restore these files, save this whole text as bundle.txt and run:\n  bash restore.sh bundle.txt <destination-dir>\n\n=== BUNDLE v1\n${parts.join('')}=== END ${files.length}\n`;
}

function option(args, name) {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  if (!args[i + 1]) die(`${name} needs a value.`);
  return args.splice(i, 2)[1];
}

const recordPath = () => path.resolve(cwd, git('rev-parse', '--git-common-dir'), 'copy-to-copilot', 'last-export.json');

function exportFiles(args) {
  const [mode, ...rest] = args;
  if (mode !== 'folder' && mode !== 'text') die('Usage: export folder|text [--ref <commit>] all|<feature>|<path>...');
  const s = state(option(rest, '--ref'));
  warnings(s);
  const chosen = select(rest, [...s.pending.keys()], s.features);
  portWarning(s, chosen);
  const deleted = chosen.filter((p) => s.pending.get(p) === 'D');
  const entries = chosen.filter((p) => s.pending.get(p) !== 'D').map((p) => ({ p, ...s.C.get(p) }));
  const odd = entries.filter((e) => !/^100(644|755)$/.test(e.mode) || e.p.includes('\n'));
  if (odd.length) die(`Cannot export symlinks, submodules, or newlines in names: ${odd.map((e) => e.p).join(', ')}`);
  const files = entries.map((e) => ({ ...e, data: run(['cat-file', 'blob', e.sha]) }));
  const text = mode === 'text' ? bundle(files) : null;

  const out = freshOutput();
  if (text !== null) {
    const file = path.join(out, 'bundle.txt');
    fs.writeFileSync(file, text);
    fs.copyFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'restore.sh'), path.join(out, 'restore.sh'));
    console.log(`Text: ${file} (${files.length} files, ${Buffer.byteLength(text)} bytes); restore.sh is next to it.`);
  } else {
    const root = path.join(out, 'files');
    fs.mkdirSync(root);
    for (const { p, mode: fileMode, data } of files) {
      const target = path.join(root, p);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, data);
      fs.chmodSync(target, fileMode === '100755' ? 0o755 : 0o644);
    }
    console.log(`Folder: ${root} (${files.length} files)`);
  }

  const record = recordPath();
  fs.mkdirSync(path.dirname(record), { recursive: true });
  fs.writeFileSync(record, JSON.stringify({ commit: s.source, paths: chosen }, null, 2));

  for (const p of deleted) console.log(`Delete by hand: ${p}${s.renames.has(p) ? ` (now ${s.renames.get(p)})` : ''}`);
  const partial = s.features.filter((f) => !f.files.every((p) => chosen.includes(p)));
  for (const p of chosen) {
    const left = owners(partial, p);
    if (left.length) console.log(`NOTE: ${p} is copied whole, including changes from partly selected ${left.join(' ')}.`);
  }
}

function confirm(args) {
  const name = (option(args, '--name') ?? 'copy').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'copy';
  if (!fs.existsSync(recordPath())) die('Nothing exported yet.');
  const { commit, paths } = JSON.parse(fs.readFileSync(recordPath(), 'utf8'));
  const chosen = select(args, paths);
  const previous = latestSnapshot()?.sha ?? git('merge-base', commit, ...upstreams());
  const exported = tree(commit);
  const info = chosen.map((p) => {
    const e = exported.get(p);
    return e ? `${e.mode} ${e.sha}\t${p}\0` : `0 ${'0'.repeat(commit.length)}\t${p}\0`;
  }).join('');

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'copy-to-copilot-index-'));
  let written;
  try {
    const env = { ...process.env, GIT_INDEX_FILE: path.join(temp, 'index') };
    run(['read-tree', previous], { env });
    run(['update-index', '-z', '--index-info'], { env, input: info });
    written = run(['write-tree'], { env }).toString().trim();
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
  if (written === git('rev-parse', `${previous}^{tree}`)) die('Nothing new to record: the latest snapshot already has these.');

  const message = `${SNAPSHOT}\n\nsource: ${commit}`;
  const snapshot = git('commit-tree', written, '-p', previous, '-m', message);
  const now = new Date();
  const date = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  let tag = `shipped/${date}-${name}`;
  for (let i = 2; exists(`refs/tags/${tag}`); i++) tag = `shipped/${date}-${name}-${i}`;
  git('tag', '-a', tag, snapshot, '-m', message);
  console.log(`Recorded ${chosen.length} of ${paths.length} exported paths as ${tag}.`);
}

const [command, ...args] = process.argv.slice(2);
const commands = { list, export: exportFiles, confirm };
if (!commands[command]) die('Usage: ship.mjs list | export folder|text [--ref <commit>] <selection>... | confirm [--name <name>] all|<path>...');
commands[command](args);
