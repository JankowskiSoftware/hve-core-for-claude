// cspell:ignore ptext pmore emsp ensp sidehead chatpane chathead inputbox chatbox webbar glside glmain noopener contenteditable
// Draws Visual Studio Code with Copilot Chat from the stage scripts in stages/, and runs the tour over it.
const stages = Object.fromEntries(window.STAGES.map((make) => {
  const stage = make();
  return [stage.id, stage];
}));
const { shared, roles } = window.PATHS;
const $ = (s) => document.querySelector(s);
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  explorer: svg('M8 3h8l4 4v10H8zM8 7H4v14h11v-4'),
  search: svg('M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM14.5 14.5 21 21'),
  scm: svg('M7 8a2 2 0 1 0 0-4a2 2 0 0 0 0 4zm0 0v8m0 4a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM17 10a2 2 0 1 0 0-4a2 2 0 0 0 0 4zm0 0c0 4-6 3-10 6'),
  run: svg('M9 5l11 7-11 7V5zM3 15h4m-4 4h4'),
  ext: svg('M4 9h6v6H4zM4 15h6v6H4zM10 15h6v6h-6zM14 3h6v6h-6z'),
};

const levels = (name) => `<fieldset><legend>Level</legend><label><input type="radio" name="${name}" value="simple" checked> Simple</label>
<label><input type="radio" name="${name}" value="full"> Full</label></fieldset>`;
const panes = { explorer: 'Explorer', editor: 'Editor', chat: 'Chat' };

document.body.innerHTML = `<main id="picker" class="scroll" aria-labelledby="pick-title" hidden>
  <h1 id="pick-title">Choose your role</h1>${levels('pick-level')}
  ${Object.entries(roles).map(([id, { label, about }]) => `<button data-role="${id}"><b>${label}</b><br>${about}</button>`).join('')}
</main>
<nav id="nav" aria-label="Tutorial">
  <button id="menu" aria-expanded="false" aria-controls="menu-body">Menu</button>
  <div id="menu-body"><label>Role <select id="role">${Object.entries(roles).map(([id, { label }]) => `<option value="${id}">${label}</option>`).join('')}</select></label>
  ${levels('level')}<div id="stages" class="scroll"></div><button id="show">Show current step</button></div>
</nav>
<main id="win">
  <header class="title"><span class="menus">File&emsp;Edit&emsp;Selection&emsp;View&emsp;Go&emsp;Run&emsp;Terminal&emsp;Help</span><span class="search">orders [Dev Container]</span>
  <div id="panes" role="group" aria-label="Workbench pane">${Object.entries(panes).map(([id, label]) => `<button data-pane="${id}">${label}</button>`).join('')}</div></header>
  <div class="activity">${Object.entries(ICONS).map(([k, v]) => `<span data-view="${k}">${v}</span>`).join('')}</div>
  <aside class="side"><div class="head" id="sidehead"></div><div class="scroll" id="side"></div></aside>
  <section class="editor"><div class="tabs"><span id="tab"></span></div><div class="crumbs" id="crumbs"></div><div class="scroll" id="view"></div></section>
  <aside class="chatpane"><div class="head chathead"><b>CHAT</b><span aria-hidden="true">＋ ⚙ ⋯</span></div><div class="scroll" id="chat"></div>
    <div class="inputbox" data-hl="chatbox"><div id="input"></div><div class="tools"><span>＋</span><span>Agent ⌄</span><span>Auto ⌄</span><span class="send">➤</span></div></div></aside>
  <section class="web" id="web"><div class="webbar"><span>←&ensp;→&ensp;⟳</span><span class="url" id="url"></span></div><div class="gl"><div class="glside"></div><div class="scroll glmain" id="glmain"></div></div><iframe id="canvas" title="RPI Workflow canvas"></iframe></section>
  <section id="theory" class="scroll" hidden></section>
  <footer class="status"><span class="remote">⧉ Dev Container</span><span id="branch"></span><span>⊗ 0 ⚠ 0</span><span class="right">UTF-8&emsp;LF&emsp;Copilot</span></footer>
</main>
<div id="glow" hidden></div><svg id="lines" hidden><path/></svg><div id="hint" role="status" hidden></div>
<div id="pop" role="dialog" aria-labelledby="pt" aria-live="polite" hidden><button id="close" aria-label="Close">×</button><p class="count" id="count"></p><h1 id="pt"></h1><p id="ptext"></p><p id="pmore" hidden></p><p id="step-docs" hidden></p>
<div class="move"><button id="prev">Back</button><button id="next">Next</button><button id="more">More</button></div></div>`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(https?:[^)]*\)/g, '<u>$1</u>');

// Markdown preview, only what the stage files use. {name} ... {/} marks a highlight target.
function markdown(text) {
  let front = false;
  return text.split('\n').map((line, i) => {
    if (line === '---') { const end = front; front = i === 0; return end ? '</pre>' : front ? '<pre class="front">' : '<hr>'; }
    if (front) return `${esc(line)}\n`;
    let m;
    if (line === '{/}') return '</div>';
    if ((m = line.match(/^\{(\w+)\}$/))) return `<div data-hl="${m[1]}">`;
    if ((m = line.match(/^(#{1,3}) (.*)/))) return `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
    if ((m = line.match(/^> (.*)/))) return `<blockquote>${inline(m[1])}</blockquote>`;
    if ((m = line.match(/^- \[ \] (.*)/))) return `<div class="li check">☐ ${inline(m[1])}</div>`;
    if ((m = line.match(/^- (.*)/))) return `<div class="li">• ${inline(m[1])}</div>`;
    if (line.startsWith('|')) return `<div class="tr">${line.slice(1, -1).split('|').map((c) => `<span>${inline(c.trim())}</span>`).join('')}</div>`;
    return line ? `<p>${inline(line)}</p>` : '';
  }).join('');
}

const codeHtml = (doc) => {
  const lines = doc.code || doc.split('\n').map((t) => ['', t]);
  let n = 0;
  return `<div class="code" data-hl="diff">${lines.map(([cls, t]) => t === '{/}' ? '</div>' : /^\{\w+\}$/.test(t) ? `<div data-hl="${t.slice(1, -1)}">` : `<div class="ln ${cls}"><i>${cls === 'del' ? '' : ++n}</i><s>${cls === 'add' ? '+' : cls === 'del' ? '-' : ' '}</s>${esc(t) || ' '}</div>`).join('')}</div>`;
};

const base = (path) => path.split('/').pop();
const icon = (name) => {
  const [mark, color] = { md: ['M↓', '#0f6cbd'], cs: ['C#', '#388a34'], razor: ['@', '#8250df'], json: ['{}', '#b08800'] }[name.split('.').pop()] || ['≡', '#666'];
  return `<span class="fi" style="color:${color}">${mark}</span>`;
};

function tree(paths, on, fresh) {
  const root = {};
  for (const p of paths) p.split('/').reduce((dir, part, i, all) => (dir[part] ||= i === all.length - 1 ? p : {}), root);
  const walk = (dir, depth) => Object.entries(dir)
    .sort(([a, x], [b, y]) => (typeof x === 'string') - (typeof y === 'string') || a.localeCompare(b))
    .map(([name, v]) => {
      const pad = `style="padding-left:${8 + depth * 10}px"`;
      if (typeof v !== 'string') return `<div class="f" ${pad}><span class="fi">⌄</span>${name}</div>${walk(v, depth + 1)}`;
      return `<div class="f ${v === on ? 'on' : ''} ${fresh.includes(v) ? 'new' : ''}" ${pad} data-hl="file:${v}" title="${v}">${icon(name)}<span>${name}</span>${fresh.includes(v) ? '<em>U</em>' : ''}</div>`;
    }).join('');
  return `<div class="f root"><span class="fi">⌄</span>ORDERS</div>${walk(root, 1)}`;
}

const scmHtml = (changes) => `<div data-hl="scm"><div class="commit">Message (⌘Enter to commit)</div><div class="btn">✓ Commit</div><div class="f root">⌄ Changes <span class="count-badge">${changes.length}</span></div>${
  changes.map(([mark, p]) => `<div class="f">${icon(base(p))}<span>${base(p)}</span><small>${p.slice(0, p.lastIndexOf('/'))}</small><em class="${mark}">${mark}</em></div>`).join('')}</div>`;

const chatHtml = (msgs, fresh) => msgs.length ? msgs.map(([who, html], i) => {
  const cls = `${who} ${i >= fresh ? 'fresh' : ''}`;
  if (who === 'tool') return `<div class="msg ${cls}">✓ ${html}</div>`;
  const label = who === 'bot' && msgs[i - 1]?.[0] !== 'bot' && msgs[i - 1]?.[0] !== 'tool' ? '<div class="who">✦ GitHub Copilot</div>' : '';
  return `<div class="msg ${cls}">${label}<div class="body">${html}</div></div>`;
}).join('') : '<div class="empty">✦<br><b>Build with Agent</b><br>AI responses may be inaccurate.</div>';

let role, level, chapters, chapter, stage, steps, step, n, tourOpen, turn = 0;
const pop = $('#pop'), glow = $('#glow'), hint = $('#hint'), lines = $('#lines'), win = $('#win');
const chapterId = (id) => id.replace(/^\+/, '');
const visible = (list) => list.filter((id) => level === 'full' || !id.startsWith('+'));
const rolePath = () => [...shared, ...roles[role].chapters];
const visibleSteps = (chapter) => (chapter.placeholder ? [] : chapter.steps || []).filter((s) => level === 'full' || !s.full);
const hashFor = (id, number = 0) => `#${role}/${level}/${id}/${number}`;
const fullBadge = (full) => full ? ' <small class="badge">Full</small>' : '';
const docLink = ([title, path], arrow = '') => {
  const url = path.replace(/(^|\/)README\.md$/, '$1').replace(/\.md$/, '');
  return `<a href="${new URL(url, window.DOCS_BASE)}" target="_blank" rel="noopener">${esc(title)}${arrow}</a>`;
};

function trace(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), matches = [];
  while (walker.nextNode()) {
    if (/\bFR-001\b/.test(walker.currentNode.data)) matches.push(walker.currentNode);
  }
  for (const node of matches) {
    const [first, ...rest] = node.data.split(/\bFR-001\b/);
    node.replaceWith(first, ...rest.flatMap((text) => {
      const mark = document.createElement('mark');
      mark.className = 'trace';
      mark.textContent = 'FR-001';
      return [mark, text];
    }));
  }
}

function diagram(flow, back) {
  const box = (node) => {
    const [label, ...notes] = node.split('\n');
    return `<span>${inline(label)}${notes.length ? `<small>${inline(notes.join(' '))}</small>` : ''}</span>`;
  };
  return `<div class="diagram"><ol class="flow">${flow.map((node) => `<li>${(Array.isArray(node) ? node : [node]).map(box).join('')}</li>`).join('')}</ol>
    ${back ? `<p class="flow-back">↰ ${esc(back)}</p>` : ''}</div>`;
}

function showTheory() {
  const theory = $('#theory'), { title = stage.label, text = [], flow, back } = stage.theory || {};
  const links = stage.links || [];
  theory.innerHTML = `<div class="tabs"><span>${icon('theory.md')}${esc(stage.label)}</span></div>
    <div class="doc"><p class="where">${esc(roles[role].label)} · ${esc(stage.label)}</p>
    <h1 tabindex="-1">${esc(title)}</h1>
    ${stage.placeholder ? '<p>Content not written yet</p>' : text.map((p) => `<p>${inline(p)}</p>`).join('')}
    ${flow?.length ? diagram(flow, back) : ''}
    ${stage.fork ? `<p class="fork">${inline(stage.fork)}</p>` : ''}
    ${links.length ? `<h2>Read more</h2><ul>${links.map((link) => `<li>${docLink(link)}</li>`).join('')}</ul>` : ''}
    <div class="move"><button id="theory-back" ${chapter === 0 ? 'disabled' : ''}>Back</button>
    <button id="start" ${!steps.length && chapter === chapters.length - 1 ? 'disabled' : ''}>${steps.length ? 'Start walkthrough' : 'Next chapter'}</button></div></div>`;
  trace(theory);
  theory.scrollTop = 0;
  theory.querySelector('h1').focus({ preventScroll: true });
}

function showMenu() {
  $('#role').value = role;
  $(`[name="level"][value="${level}"]`).checked = true;
  const section = (label, list) => `<h2>${esc(label)}</h2>${visible(list).map((id) => {
    const key = chapterId(id), current = key === stage.id;
    return `<button data-chapter="${key}" ${current ? 'aria-current="page"' : ''}>${esc(stages[key].label)}${fullBadge(id.startsWith('+'))}</button>
      ${current ? `<div id="steps">
        <button data-k="0" ${n === 0 ? 'aria-current="step"' : ''}>Theory</button>
        ${steps.map((s, k) => `<button data-k="${k + 1}" ${k + 1 === n ? 'aria-current="step"' : ''}>${k + 1}. ${esc(s.title)}${fullBadge(level === 'full' && s.full)}</button>`).join('')}</div>` : ''}`;
  }).join('')}`;
  $('#stages').innerHTML = section('Shared start', shared) + section(roles[role].label, roles[role].chapters);
  $('#show').disabled = !step;
}

function selectPane(pane) {
  win.dataset.pane = pane;
  $('#panes').querySelectorAll('button').forEach((el) => el.setAttribute('aria-pressed', el.dataset.pane === pane));
}

function targetPane() {
  const el = target();
  return el?.closest('.chatpane') ? 'chat' : el?.closest('.side') ? 'explorer' : 'editor';
}

function show() {
  const past = steps.slice(0, n);
  const files = [...new Set([...(stage.files || []), ...past.flatMap((s) => s.add || [])])];
  const fresh = [...(stage.newFiles || []), ...past.flatMap((s) => [...(s.add || []).filter((p) => p.startsWith('.copilot') || p.startsWith('docs/')), ...(s.newFiles || [])])];
  const path = past.findLast((s) => s.open)?.open || files[0] || '';
  const web = /^(gitlab|canvas):/.test(path), doc = stage.docs?.[path] || '', side = step.side || 'explorer';

  const changed = $('#view').dataset.v !== `${stage.id}:${path}`;
  $('#view').dataset.v = `${stage.id}:${path}`;
  $('#web').hidden = !web;
  win.classList.toggle('web-open', web);
  const live = path === 'canvas:';
  $('#web').classList.toggle('canvas', live);
  if (live) {
    $('#url').textContent = 'localhost  ·  RPI Workflow canvas';
  } else if (web) {
    $('#url').textContent = `gitlab.example.com/shop/orders/-/${({ 'gitlab:mr': 'merge_requests/42', 'gitlab:issue': 'issues/128', 'gitlab:issues': 'issues' })[path]}`;
    $('#glmain').innerHTML = doc;
    trace($('#glmain'));
    document.querySelector('.glside').innerHTML = `orders<br><br>${['Code', 'Issues', 'Merge requests', 'Pipelines'].map((t) => (t === (path === 'gitlab:mr' ? 'Merge requests' : 'Issues') ? `<b>${t}</b>` : t)).join('<br>')}`;
  }
  if (!web) {
    $('#tab').innerHTML = `${icon(base(path))}${base(path)} <span aria-hidden="true">×</span>`;
    $('#crumbs').textContent = path.split('/').join('  ›  ');
    $('#view').innerHTML = typeof doc === 'string' && path.endsWith('.md') ? `<div class="doc">${markdown(doc)}</div>` : codeHtml(doc);
    trace($('#view'));
    if (changed) $('#view').scrollTop = 0;
  }
  $('#sidehead').textContent = side === 'scm' ? 'SOURCE CONTROL' : 'EXPLORER';
  $('#side').innerHTML = side === 'scm' ? scmHtml(step.scm || []) : tree(files, path, fresh);
  document.querySelectorAll('[data-view]').forEach((el) => el.classList.toggle('on', el.dataset.view === side));
  const msgs = past.flatMap((s) => s.chat || []);
  $('#chat').innerHTML = chatHtml(msgs, msgs.length - (step.chat?.length || 0));
  $('#input').textContent = step.input || 'Describe what to build';
  $('#input').className = step.input ? '' : 'placeholder';
  trace($('#chat'));
  trace($('#input'));
  $('#count').textContent = `${stage.role} · ${n} of ${steps.length}`;
  $('#pt').textContent = step.title; $('#ptext').innerHTML = step.text;
  $('#pmore').innerHTML = step.more || ''; $('#pmore').hidden = true; $('#more').textContent = 'More';
  $('#more').hidden = !step.more;
  const link = step.link || stage.links?.[0];
  $('#step-docs').hidden = !link;
  $('#step-docs').innerHTML = link ? `Docs: ${docLink(link, ' ↗')}` : '';
  $('#next').disabled = n === steps.length && chapter === chapters.length - 1;
  $('#next').textContent = n === steps.length ? 'Next chapter' : 'Next';
  selectPane(targetPane());

  // The chat follows the newest message, then every pane brings the step's target into view.
  const chat = $('#chat'), first = chat.querySelector('.fresh');
  if (first) chat.scrollTop += first.getBoundingClientRect().top - chat.getBoundingClientRect().top - 8;
  if (live) return prepare(step, stage.id, n, turn);
  if (!target()) console.error(`Missing target "${step.target}" in ${stage.id} step ${n}`);
  place(); // sizes the docked pop-up before scrolling
  target()?.scrollIntoView({ block: 'nearest' });
  place();
}

const frame = () => $('#canvas');
const inCanvas = () => step?.canvas;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
// A selector, or { sel, text, hidden } for the first visible (unless hidden) match that contains the text.
const find = (q) => {
  const doc = frame().contentDocument;
  if (!doc) return null;
  const { sel, text = '', hidden } = typeof q === 'string' ? { sel: q } : q;
  return [...doc.querySelectorAll(sel)].find((el) => (hidden || el.checkVisibility()) && el.textContent.includes(text)) || null;
};
function target() {
  if (!step) return null;
  if (inCanvas()) return find(step.target);
  const selector = `[data-hl="${CSS.escape(step.target)}"]`;
  if (!$('#web').hidden) return $('#glmain').querySelector(selector);
  return win.querySelector(`.side ${selector}, .editor ${selector}, .chatpane ${selector}`);
}

let canvasReady;
function openCanvas() {
  if (canvasReady) return canvasReady;
  const f = frame();
  const help = `This stage shows the real canvas. In <code>tutorials/hve-onboarding</code> run <code>node serve.mjs</code>, then <a target="_top" href="http://localhost:8765/${location.hash}">open this step on the server</a>.`;
  canvasReady = new Promise((resolve) => {
    const fallback = () => {
      f.onload = () => resolve(false);
      f.srcdoc = `<p>${help}</p>`;
    };
    if (!window.CANVAS && location.protocol === 'file:') { fallback(); return; }
    f.onload = () => {
      const doc = f.contentDocument;
      if (!doc?.querySelector('#phaseRail')) { fallback(); return; }
      f.contentWindow.addEventListener('scroll', place, true);
      new MutationObserver(() => requestAnimationFrame(place)).observe(doc.body, { subtree: true, childList: true, attributes: true });
      resolve(true);
    };
    // publish.mjs embeds a replay of the canvas; otherwise serve.mjs serves the real one.
    if (window.CANVAS) f.srcdoc = window.CANVAS;
    else f.src = 'canvas';
  });
  return canvasReady;
}

async function prepare(step, id, number, mine) {
  const current = () => mine === turn;
  const wait = async (q, tries = 50) => {
    for (let i = 0; i < tries && current(); i++, await sleep(100)) {
      const el = find(q);
      if (el) return el;
    }
  };
  place();
  const ready = await openCanvas();
  if (!current()) return;
  if (!ready || !(await wait('#phaseRail .rail-tab'))) {
    if (!current()) return;
    if (location.protocol !== 'file:') console.error(`The canvas did not load in ${id} step ${number}`);
    place();
    return;
  }
  for (const act of step.do || []) {
    if (!current()) return;
    if (act.unless && find(act.unless)) continue;
    const el = act.ifShown ? find(act.click) : await wait(act.click || act.fill, 8);
    if (!current()) return;
    if (!el) continue;
    if (act.click) el.click();
    else { el.value = act.value; el.dispatchEvent(new Event('input', { bubbles: true })); }
    await sleep(500);
  }
  const el = await wait(step.target);
  if (!current()) return;
  if (!el) console.error(`Missing target "${JSON.stringify(step.target)}" in ${id} step ${number}`);
  el?.scrollIntoView({ block: el.offsetHeight > frame().clientHeight / 2 ? 'start' : 'center' });
  place();
}

async function open(hash) {
  const route = hash.replace(/^#/, ''), [key, mode, id, number] = route.split('/');
  turn++;
  role = Object.hasOwn(roles, key) ? key : '';
  level = mode === 'full' ? 'full' : 'simple';
  $('#picker').hidden = !!role;
  $('#nav').hidden = win.hidden = !role;
  step = null;
  tourOpen = false;
  if (!role) {
    $('#picker [value="simple"]').checked = true;
    const url = route ? `#${route}` : '';
    if (location.hash !== url) history.replaceState(null, '', url || location.href.split('#')[0]);
    place();
    return;
  }
  chapters = visible(rolePath()).map(chapterId);
  chapter = Math.max(0, chapters.indexOf(id));
  stage = stages[chapters[chapter]];
  steps = visibleSteps(stage);
  n = Math.max(0, Math.min(steps.length, Math.trunc(Number(number)) || 0));
  step = steps[n - 1];
  tourOpen = !!step;
  const url = hashFor(stage.id, n);
  if (location.hash !== url) history.replaceState(null, '', url);
  showMenu();
  $('#theory').hidden = !!step;
  win.classList.toggle('theory-open', !step);
  $('#branch').textContent = stage.branch ? `⎇ ${stage.branch}` : '';
  if (step) return show();
  $('#web').hidden = true;
  win.classList.remove('web-open');
  $('#view').replaceChildren();
  delete $('#view').dataset.v;
  $('#chat').replaceChildren();
  $('#input').replaceChildren();
  place();
  showTheory();
}

function go(direction) {
  if (!role) return;
  const k = n + direction, other = chapters[chapter + direction];
  if (k >= 0 && k <= steps.length) return open(hashFor(stage.id, k));
  if (other) return open(hashFor(other, direction < 0 ? visibleSteps(stages[other]).length : 0));
}

function switchLevel(next) {
  const all = rolePath(), index = all.findIndex((id) => chapterId(id) === stage.id), old = step;
  level = next;
  const id = visible(all.slice(index))[0] || visible(all.slice(0, index)).at(-1);
  if (chapterId(id) !== stage.id || !old) return open(hashFor(chapterId(id)));
  const kept = visibleSteps(stage);
  const earlier = stage.steps.slice(0, stage.steps.indexOf(old) + 1).filter((s) => kept.includes(s));
  return open(hashFor(stage.id, earlier.length));
}

function place() {
  glow.hidden = hint.hidden = true; lines.setAttribute('hidden', ''); pop.hidden = !tourOpen;
  win.style.setProperty('--dock-height', `${tourOpen ? pop.offsetHeight : 0}px`);
  if (!tourOpen) return;
  const el = target();
  if (!el) { pop.style.left = pop.style.top = '8px'; return; }
  if (!el.getClientRects().length || (inCanvas() && !frame().getClientRects().length)) return;
  // Inside the canvas frame, positions are moved by where the frame sits.
  const o = inCanvas() ? frame().getBoundingClientRect() : { x: 0, y: 0 };
  const moved = (e) => { const b = e.getBoundingClientRect(); return new DOMRect(b.x + o.x, b.y + o.y, b.width, b.height); };
  const r = moved(el), box = el.closest(inCanvas() ? '.document, .navigator, .steer' : '.scroll');
  const a = box ? moved(box) : inCanvas() ? o : document.documentElement.getBoundingClientRect(), top = Math.max(a.top, 0), bottom = Math.min(a.bottom, innerHeight);
  const down = r.bottom > bottom + 4 && r.top > top + (bottom - top) / 3, up = r.top < top - 4 && r.bottom < bottom - (bottom - top) / 3;
  if (down || up) {
    pop.hidden = !matchMedia('(max-width: 800px)').matches; // a docked pop-up covers nothing, so it stays
    const x = a.left + a.width / 2, tip = down ? bottom - 10 : top + 10, from = down ? tip - 90 : tip + 90;
    hint.hidden = false; lines.removeAttribute('hidden');
    hint.textContent = down ? 'Scroll down ↓' : 'Scroll up ↑';
    hint.style.left = `${x - hint.offsetWidth / 2}px`; hint.style.top = `${down ? from - 30 : from}px`;
    lines.firstElementChild.setAttribute('d', `M${x} ${from} L${x} ${tip} M${x - 12} ${tip + (down ? -14 : 14)} L${x} ${tip} L${x + 12} ${tip + (down ? -14 : 14)}`);
    return;
  }
  glow.hidden = false;
  Object.assign(glow.style, { left: `${r.left - 4}px`, top: `${Math.max(r.top, top) - 4}px`, width: `${r.width + 8}px`, height: `${Math.min(r.bottom, bottom) - Math.max(r.top, top) + 8}px` });
  // Beside the target, never over it when there is room.
  const w = pop.offsetWidth, h = pop.offsetHeight, fit = (v, size, max) => Math.max(8, Math.min(v, max - size - 8));
  // Left of a chat target the pop-up stays out of the chat, and moves under a short file when it fits there.
  const chat = el.closest('.chatpane'), under = chat && $('#view > *')?.getBoundingClientRect().bottom + 16;
  const spots = [[r.right + 18, r.top], [(chat ? chat.getBoundingClientRect().left : r.left) - w - 18, under > r.top && under + h + 8 <= innerHeight ? under : r.top], [r.left, r.bottom + 16], [r.left, r.top - h - 16]];
  const spot = spots.find(([x, y], k) => (k < 2 ? x >= 8 && x + w <= innerWidth - 8 : y >= 8 && y + h <= innerHeight - 8)) || [innerWidth, innerHeight];
  pop.style.left = `${fit(spot[0], w, innerWidth)}px`; pop.style.top = `${fit(spot[1], h, innerHeight)}px`;
}

const close = () => { tourOpen = false; place(); };
const menu = $('#menu');
const toggleMenu = (expanded) => menu.setAttribute('aria-expanded', expanded);
menu.onclick = () => { toggleMenu(menu.getAttribute('aria-expanded') === 'false'); place(); };
$('#picker').onclick = (e) => {
  const button = e.target.closest('[data-role]');
  if (button) open(`#${button.dataset.role}/${$('#picker input:checked').value}`);
};
$('#role').onchange = (e) => {
  role = e.target.value;
  const keep = visible(rolePath()).map(chapterId).includes(stage.id);
  open(hashFor(keep ? stage.id : chapterId(visible(shared)[0]), keep ? n : 0));
};
$('#menu-body').onchange = (e) => { if (e.target.name === 'level') switchLevel(e.target.value); };
$('#stages').onclick = (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  toggleMenu(false);
  open(hashFor(button.dataset.chapter || stage.id, button.dataset.k));
  if (step) (menu.getClientRects().length ? menu : $('#stages [aria-current="step"]')).focus({ preventScroll: true });
};
$('#theory').onclick = (e) => {
  if (e.target.id === 'start') go(1);
  if (e.target.id === 'theory-back') go(-1);
};
$('#panes').onclick = (e) => {
  if (e.target.dataset.pane) { selectPane(e.target.dataset.pane); place(); }
};
$('#next').onclick = () => go(1);
$('#prev').onclick = () => go(-1);
$('#close').onclick = close;
$('#show').onclick = () => {
  toggleMenu(false);
  tourOpen = true;
  selectPane(targetPane());
  target()?.scrollIntoView({ block: 'nearest' });
  place();
};
$('#more').onclick = () => { const m = $('#pmore'); m.hidden = !m.hidden; $('#more').textContent = m.hidden ? 'More' : 'Less'; place(); };
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') close();
  if (!role || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('button, input, select, textarea, [contenteditable]')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    go(e.key === 'ArrowRight' ? 1 : -1);
  }
});
addEventListener('scroll', place, true); addEventListener('resize', place);
addEventListener('hashchange', () => open(location.hash));
window.tutorial = { open, stages };
open(location.hash);
