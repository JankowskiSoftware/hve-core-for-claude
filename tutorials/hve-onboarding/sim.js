// cspell:ignore ptext pmore emsp ensp sidehead chatpane chathead inputbox chatbox webbar glside glmain
// Draws Visual Studio Code with Copilot Chat from the stage scripts in stages/, and runs the tour over it.
const stages = window.STAGES.map((make) => make());
const $ = (s) => document.querySelector(s);
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  explorer: svg('M8 3h8l4 4v10H8zM8 7H4v14h11v-4'),
  search: svg('M10 4a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM14.5 14.5 21 21'),
  scm: svg('M7 8a2 2 0 1 0 0-4a2 2 0 0 0 0 4zm0 0v8m0 4a2 2 0 1 0 0-4a2 2 0 0 0 0 4zM17 10a2 2 0 1 0 0-4a2 2 0 0 0 0 4zm0 0c0 4-6 3-10 6'),
  run: svg('M9 5l11 7-11 7V5zM3 15h4m-4 4h4'),
  ext: svg('M4 9h6v6H4zM4 15h6v6H4zM10 15h6v6h-6zM14 3h6v6h-6z'),
};

document.body.innerHTML = `<nav id="nav" aria-label="Steps"><div id="stages"></div><div id="steps"></div><button id="show">Show current step</button></nav>
<main id="win">
  <header class="title"><span class="menus">File&emsp;Edit&emsp;Selection&emsp;View&emsp;Go&emsp;Run&emsp;Terminal&emsp;Help</span><span class="search">orders [Dev Container]</span></header>
  <div class="activity">${Object.entries(ICONS).map(([k, v]) => `<span data-view="${k}">${v}</span>`).join('')}</div>
  <aside class="side"><div class="head" id="sidehead"></div><div class="scroll" id="side"></div></aside>
  <section class="editor"><div class="tabs"><span id="tab"></span></div><div class="crumbs" id="crumbs"></div><div class="scroll" id="view"></div></section>
  <aside class="chatpane"><div class="head chathead"><b>CHAT</b><span aria-hidden="true">＋ ⚙ ⋯</span></div><div class="scroll" id="chat"></div>
    <div class="inputbox" data-hl="chatbox"><div id="input"></div><div class="tools"><span>＋</span><span>Agent ⌄</span><span>Auto ⌄</span><span class="send">➤</span></div></div></aside>
  <section class="web" id="web"><div class="webbar"><span>←&ensp;→&ensp;⟳</span><span class="url" id="url"></span></div><div class="gl"><div class="glside"></div><div class="scroll glmain" id="glmain"></div></div><iframe id="canvas" title="RPI Workflow canvas"></iframe></section>
  <footer class="status"><span class="remote">⧉ Dev Container</span><span id="branch"></span><span>⊗ 0 ⚠ 0</span><span class="right">UTF-8&emsp;LF&emsp;Copilot</span></footer>
</main>
<div id="glow" hidden></div><svg id="lines" hidden><path/></svg><div id="hint" role="status" hidden></div>
<div id="pop" role="dialog" aria-labelledby="pt"><button id="close" aria-label="Close">×</button><p class="count" id="count"></p><h1 id="pt"></h1><p id="ptext"></p><p id="pmore" hidden></p>
<div class="move"><button id="prev">Back</button><button id="next">Next</button><button id="more">More</button></div></div>`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

// Markdown preview, only what the stage files use. {name} ... {/} marks a highlight target.
function markdown(text) {
  let front = false;
  return text.split('\n').map((line, i) => {
    if (line === '---') { front = i === 0; return front ? '<pre class="front">' : '</pre>'; }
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

// Tour
let si = Math.max(0, stages.findIndex((s) => `#${s.id}` === location.hash.split('/')[0])), n = (+location.hash.split('/')[1] || 1) - 1, open = true;
const pop = $('#pop'), glow = $('#glow'), hint = $('#hint'), lines = $('#lines');

function show() {
  const stage = stages[si], steps = stage.steps, step = steps[n], past = steps.slice(0, n + 1);
  const files = [...new Set([...stage.files, ...past.flatMap((s) => s.add || [])])];
  const fresh = [...(stage.newFiles || []), ...past.flatMap((s) => [...(s.add || []).filter((p) => p.startsWith('.copilot') || p.startsWith('docs/')), ...(s.newFiles || [])])];
  const path = past.findLast((s) => s.open).open; // a step without `open` keeps the previous file
  const web = /^(gitlab|canvas):/.test(path), doc = stage.docs[path] || '', side = step.side || 'explorer';

  const changed = $('#view').dataset.v !== `${stage.id}:${path}`;
  $('#view').dataset.v = `${stage.id}:${path}`;
  $('#web').hidden = !web;
  const live = path === 'canvas:';
  $('#web').classList.toggle('canvas', live);
  if (live) {
    $('#url').textContent = 'localhost  ·  RPI Workflow canvas';
    openCanvas();
  } else if (web) {
    $('#url').textContent = `gitlab.example.com/shop/orders/-/${path === 'gitlab:mr' ? 'merge_requests/42' : 'issues/128'}`;
    $('#glmain').innerHTML = doc;
    document.querySelector('.glside').innerHTML = `orders<br><br>${['Code', 'Issues', 'Merge requests', 'Pipelines'].map((t) => (t === (path === 'gitlab:mr' ? 'Merge requests' : 'Issues') ? `<b>${t}</b>` : t)).join('<br>')}`;
  }
  if (!web) {
    $('#tab').innerHTML = `${icon(base(path))}${base(path)} <span aria-hidden="true">×</span>`;
    $('#crumbs').textContent = path.split('/').join('  ›  ');
    $('#view').innerHTML = typeof doc === 'string' && path.endsWith('.md') ? `<div class="doc">${markdown(doc)}</div>` : codeHtml(doc);
    if (changed) $('#view').scrollTop = 0;
  }
  $('#sidehead').textContent = side === 'scm' ? 'SOURCE CONTROL' : 'EXPLORER';
  $('#side').innerHTML = side === 'scm' ? scmHtml(step.scm) : tree(files, path, fresh);
  document.querySelectorAll('[data-view]').forEach((el) => el.classList.toggle('on', el.dataset.view === side));
  const msgs = past.flatMap((s) => s.chat || []);
  $('#chat').innerHTML = chatHtml(msgs, msgs.length - (step.chat?.length || 0));
  $('#input').textContent = step.input || 'Describe what to build';
  $('#input').className = step.input ? '' : 'placeholder';
  $('#branch').textContent = `⎇ ${stage.branch}`;

  $('#stages').innerHTML = stages.map((s, i) => `<button data-i="${i}" ${i === si ? 'aria-current="page"' : ''}><small>${s.role}</small>${s.label}</button>`).join('');
  $('#steps').innerHTML = steps.map((s, k) => `<button data-k="${k}" ${k === n ? 'aria-current="step"' : ''}>${k + 1}. ${s.title}</button>`).join('');
  $('#count').textContent = `${stage.role} · ${n + 1} of ${steps.length}`;
  $('#pt').textContent = step.title; $('#ptext').innerHTML = step.text;
  $('#pmore').innerHTML = step.more; $('#pmore').hidden = true; $('#more').textContent = 'More';
  $('#prev').disabled = n === 0 && si === 0;
  $('#next').disabled = n === steps.length - 1 && si === stages.length - 1;
  $('#next').textContent = n === steps.length - 1 && si < stages.length - 1 ? 'Next stage' : 'Next';
  history.replaceState(null, '', `#${stage.id}/${n + 1}`);

  // The chat follows the newest message; everything else is the learner's to scroll.
  const chat = $('#chat'), first = chat.querySelector('.fresh');
  if (first) chat.scrollTop += first.getBoundingClientRect().top - chat.getBoundingClientRect().top - 8;
  if (live) return void prepare(stage, n);
  turn++; // drops a canvas step still being prepared
  if (!target()) console.error(`Missing target "${step.target}" in ${stage.id} step ${n + 1}`);
  place();
}

// The live canvas: serve.mjs puts it on the tutorial's own address, so the tour can point into it from outside.
const frame = () => $('#canvas');
const inCanvas = () => stages[si].steps[n].canvas;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
// A selector, or { sel, text, hidden } for the first visible (unless hidden) match that contains the text.
const find = (q) => {
  const doc = frame().contentDocument;
  if (!doc) return null;
  const { sel, text = '', hidden } = typeof q === 'string' ? { sel: q } : q;
  return [...doc.querySelectorAll(sel)].find((el) => (hidden || el.checkVisibility()) && el.textContent.includes(text)) || null;
};
const target = () => (inCanvas() ? find(stages[si].steps[n].target) : document.querySelector(`[data-hl="${stages[si].steps[n].target}"]`));

function openCanvas() {
  const f = frame();
  if (f.src || f.srcdoc) return;
  const help = 'This stage shows the real canvas. In <code>tutorials/hve-onboarding</code> run <code>node serve.mjs</code> and open the link it prints.';
  if (location.protocol === 'file:') { f.srcdoc = `<p>${help}</p>`; return; }
  f.onload = () => {
    const doc = f.contentDocument;
    if (!doc.querySelector('#phaseRail')) { f.onload = null; f.srcdoc = `<p>${help}</p>`; return; }
    f.contentWindow.addEventListener('scroll', place, true);
    new MutationObserver(() => requestAnimationFrame(place)).observe(doc.body, { subtree: true, childList: true, attributes: true });
  };
  f.src = 'canvas';
}

// Brings the canvas to the state a step talks about, so any step can be opened on its own.
let turn = 0;
async function prepare(stage, k) {
  const mine = ++turn, step = stage.steps[k], current = () => mine === turn;
  const wait = async (q, tries = 50) => { for (let i = 0; i < tries && current(); i++, await sleep(100)) if (find(q)) return find(q); return null; };
  place();
  if (!(await wait('#phaseRail .rail-tab'))) {
    if (current() && location.protocol !== 'file:') console.error(`The canvas did not load in ${stage.id} step ${k + 1}`);
    return;
  }
  for (const act of step.do || []) {
    if (!current()) return;
    if (act.unless && find(act.unless)) continue;
    // Briefly: a missing button usually means the step before already happened. `ifShown` does not wait at all.
    const el = act.ifShown ? find(act.click) : await wait(act.click || act.fill, 8);
    if (!el) continue; // already done: the button is gone
    if (act.click) el.click();
    else { el.value = act.value; el.dispatchEvent(new Event('input', { bubbles: true })); }
    await sleep(500);
  }
  const el = await wait(step.target);
  if (!current()) return;
  if (!el) console.error(`Missing target "${JSON.stringify(step.target)}" in ${stage.id} step ${k + 1}`);
  el?.scrollIntoView({ block: el.offsetHeight > frame().clientHeight / 2 ? 'start' : 'center' });
  place();
}

function go(k, stage = si) {
  if (k >= stages[stage].steps.length && stage < stages.length - 1) { stage += 1; k = 0; }
  if (k < 0 && stage > 0) { stage -= 1; k = stages[stage].steps.length - 1; }
  si = stage; n = Math.max(0, Math.min(stages[si].steps.length - 1, k)); open = true; show();
}

function place() {
  const el = target();
  glow.hidden = hint.hidden = true; lines.setAttribute('hidden', ''); pop.hidden = !open;
  if (!el) return;
  // Inside the canvas frame, positions are moved by where the frame sits.
  const o = inCanvas() ? frame().getBoundingClientRect() : { x: 0, y: 0 };
  const moved = (e) => { const b = e.getBoundingClientRect(); return new DOMRect(b.x + o.x, b.y + o.y, b.width, b.height); };
  const r = moved(el), box = el.closest(inCanvas() ? '.doc-body, .steer-body' : '.scroll');
  const a = box ? moved(box) : inCanvas() ? o : document.documentElement.getBoundingClientRect(), top = Math.max(a.top, 0), bottom = Math.min(a.bottom, innerHeight);
  const down = r.bottom > bottom + 4 && r.top > top + (bottom - top) / 3, up = r.top < top - 4 && r.bottom < bottom - (bottom - top) / 3;
  if (down || up) {
    pop.hidden = true;
    if (!open) return;
    const x = a.left + a.width / 2, tip = down ? bottom - 10 : top + 10, from = down ? tip - 90 : tip + 90;
    hint.hidden = false; lines.removeAttribute('hidden');
    hint.textContent = down ? 'Scroll down ↓' : 'Scroll up ↑';
    hint.style.left = `${x - hint.offsetWidth / 2}px`; hint.style.top = `${down ? from - 30 : from}px`;
    lines.firstElementChild.setAttribute('d', `M${x} ${from} L${x} ${tip} M${x - 12} ${tip + (down ? -14 : 14)} L${x} ${tip} L${x + 12} ${tip + (down ? -14 : 14)}`);
    return;
  }
  if (!open) return;
  glow.hidden = false;
  Object.assign(glow.style, { left: `${r.left - 4}px`, top: `${Math.max(r.top, top) - 4}px`, width: `${r.width + 8}px`, height: `${Math.min(r.bottom, bottom) - Math.max(r.top, top) + 8}px` });
  // Beside the target, never over it when there is room.
  const w = pop.offsetWidth, h = pop.offsetHeight, fit = (v, size, max) => Math.max(8, Math.min(v, max - size - 8));
  const spots = [[r.right + 18, r.top], [r.left - w - 18, r.top], [r.left, r.bottom + 16], [r.left, r.top - h - 16]];
  const spot = spots.find(([x, y], k) => (k < 2 ? x >= 8 && x + w <= innerWidth - 8 : y >= 8 && y + h <= innerHeight - 8)) || [innerWidth, innerHeight];
  pop.style.left = `${fit(spot[0], w, innerWidth)}px`; pop.style.top = `${fit(spot[1], h, innerHeight)}px`;
}

$('#next').onclick = () => go(n + 1);
$('#prev').onclick = () => go(n - 1);
$('#close').onclick = () => { open = false; place(); };
$('#show').onclick = () => { open = true; target()?.scrollIntoView({ block: 'nearest' }); place(); };
$('#more').onclick = () => { const m = $('#pmore'); m.hidden = !m.hidden; $('#more').textContent = m.hidden ? 'More' : 'Less'; place(); };
$('#steps').onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) go(+b.dataset.k); };
$('#stages').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) go(0, +b.dataset.i); };
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(n + 1); if (e.key === 'ArrowLeft') go(n - 1); if (e.key === 'Escape') { open = false; place(); } });
addEventListener('scroll', place, true); addEventListener('resize', place);
go(n);
