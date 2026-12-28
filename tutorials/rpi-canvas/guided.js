// cspell:ignore scrollers
// Guided tutorial: never scrolls or clicks in the canvas. An arrow says what to do until the target is visible, then a pop-up explains it.
const glow = $('#glow'), lines = $('#lines'), hint = $('#hint'), pop = $('#pop'), back = $('#back');
let open = true, more = false, loading = true, queue = Promise.resolve(), drawn = '';

const stageOf = (num) => (num >= 50 || num < 10 ? 'research' : ['plan', 'implement', 'review', 'followup'][Math.floor(num / 10) - 1]);
const q = (d, s) => d.querySelector(s);
const shown = (el) => el.checkVisibility() && el.getClientRects().length > 0;
const folded = (d, task) => q(d, `li[data-item=${task}] .task-toggle[aria-expanded=false]`);

// Clicks a step depends on: each returns the control to click while it is still needed.
const needs = {
  '09': (d, i) => i > 1 && q(d, '#row-record details:not([open]) > summary'),
  12: (d, i) => i > 2 && i < 7 && folded(d, 'P01-T01'),
  21: (d, i) => (i === 2 || i === 3 ? folded(d, 'P02-T02') : i > 3 && i < 6 && folded(d, 'P03-T01')),
  52: (d) => q(d, '#workflowPrefs:not([open]) > summary') || q(d, '#workflowPrefs .pref-phase-tab[data-pref-phase=implement][aria-pressed=false]'),
  53: (d) => !q(d, 'dialog[open]') && q(d, '#sendBtn'),
};

// The control that uncovers an element that is in the page but hidden.
function opener(d, el) {
  for (let a = el; a && a !== d.body; a = a.parentElement) {
    if (a.tagName === 'DETAILS' && !a.open && !q(a, ':scope > summary').contains(el)) return q(a, ':scope > summary');
    const toggle = a.id && q(d, `[aria-controls~="${a.id}"][aria-expanded=false]`);
    if (toggle && !toggle.contains(el)) return toggle;
  }
  return null;
}

const union = (els) => {
  const boxes = els.map((el) => el.getBoundingClientRect());
  const left = Math.min(...boxes.map((b) => b.left)), top = Math.min(...boxes.map((b) => b.top));
  const right = Math.max(...boxes.map((b) => b.right)), bottom = Math.max(...boxes.map((b) => b.bottom));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
};
const cross = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });

// The scroll the user still has to do, outermost container first; null when the box is reachable.
function scrollNeeded(w, el, box) {
  const d = w.document, root = d.scrollingElement, chain = [];
  for (let a = el.parentElement; a && a !== d.body && a !== root; a = a.parentElement) {
    const s = w.getComputedStyle(a);
    if ((/auto|scroll/.test(s.overflowY) && a.scrollHeight > a.clientHeight + 1) || (/auto|scroll/.test(s.overflowX) && a.scrollWidth > a.clientWidth + 1)) chain.unshift(a);
    if (s.position === 'fixed') break;
  }
  let clip = { left: 0, top: 0, right: w.innerWidth, bottom: w.innerHeight };
  for (const c of [root, ...chain]) {
    const r = c === root ? clip : cross(c.getBoundingClientRect(), clip);
    const h = r.bottom - r.top, s = w.getComputedStyle(c), can = (v) => c === root || /auto|scroll/.test(v);
    const fits = box.height <= h * 0.8, side = Math.min(box.width, 40);
    let dir = null;
    if (can(s.overflowY) && c.scrollTop + c.clientHeight < c.scrollHeight - 2 && (fits ? box.bottom > r.bottom + 2 : box.top > r.top + h * 0.5)) dir = 'down';
    else if (can(s.overflowY) && c.scrollTop > 1 && box.top < r.top - (fits ? 2 : h * 0.3)) dir = 'up';
    else if (can(s.overflowX) && c.scrollLeft + c.clientWidth < c.scrollWidth - 2 && box.left > r.right - side) dir = 'right';
    else if (can(s.overflowX) && c.scrollLeft > 1 && box.right < r.left + side) dir = 'left';
    if (dir) {
      const far = { down: box.top - r.bottom, up: r.top - box.bottom }[dir];
      return { type: 'scroll', dir, area: r, screens: Math.round(far / h) };
    }
    clip = r;
  }
  return null;
}

// What stands between the user and these elements: a scroll, something on top, or nothing.
function reach(w, els) {
  const d = w.document, el = els[0], box = union(els), scroll = scrollNeeded(w, el, box);
  if (scroll) return scroll;
  let seen = cross(el.getBoundingClientRect(), { left: 0, top: 0, right: w.innerWidth, bottom: w.innerHeight });
  for (let a = el.parentElement; a && a !== d.body; a = a.parentElement) {
    if (w.getComputedStyle(a).overflow !== 'visible') seen = cross(seen, a.getBoundingClientRect());
  }
  const hits = [[0.5, 0.5], [0.15, 0.25], [0.85, 0.75]].map(([x, y]) => d.elementFromPoint(seen.left + (seen.right - seen.left) * x, seen.top + (seen.bottom - seen.top) * y));
  const mine = (hit) => hit && els.some((e) => e.contains(hit) || hit.contains(e));
  if (hits.some(mine)) return { type: 'here', box: cross(box, { left: 0, top: 0, right: w.innerWidth, bottom: w.innerHeight }) };
  const close = q(d, 'dialog[open] [data-close], dialog[open] [aria-label^=Close]') || [...d.querySelectorAll('dialog[open] button, .drawer-close')].find((b) => shown(b) && /close|cancel/i.test(b.textContent));
  if (close && !close.contains(el) && !el.matches('.drawer-close, [data-close]')) return click(w, close);
  return { type: 'key', text: 'Press Esc to close what is in the way' };
}

const name = (el) => (el.getAttribute('aria-label') || el.querySelector('.task-title')?.textContent || el.innerText).split(/[\n,]/)[0].replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim().slice(0, 32);

// Point at a control, or first at whatever keeps the user from clicking it.
function click(w, el) {
  const way = reach(w, [el]);
  return way.type === 'here' ? { type: 'click', box: el.getBoundingClientRect(), text: `Click ${name(el)}` } : way;
}

// The one thing to do next.
function next() {
  const w = frame.contentWindow, d = frame.contentDocument, step = D.steps[n];
  const g = step.id.slice(0, 2), num = Number(g), i = Number(step.id.slice(3));
  const spec = groups[g][i - 1];
  const found = typeof spec === 'function' ? spec(d) : all(d, spec);
  const dialog = q(d, 'dialog[open]');
  if (dialog && !found.some((el) => dialog.contains(el))) {
    const close = q(dialog, '[data-close], [aria-label^=Close]') || all(dialog, 'button').find((b) => /close|cancel/i.test(b.textContent));
    return close ? click(w, close) : { type: 'key', text: 'Press Esc to close the window' };
  }
  const tab = num < 50 && q(d, `.rail-tab[data-phase=${stageOf(num)}][aria-selected=false]`);
  if (tab) return click(w, tab);
  if ((num === 51 || num === 52) && q(d, '#workspace.steer-hidden')) return click(w, q(d, '#steerToggle'));
  const need = needs[g]?.(d, i);
  // A needed control can itself sit inside something closed.
  if (need) return click(w, shown(need) ? need : opener(d, need) ?? need);
  const els = found.filter(shown);
  if (els.length) return reach(w, els);
  const via = found[0] && opener(d, found[0]);
  if (via) return click(w, shown(via) ? via : opener(d, via) ?? via);
  return { type: 'lost', text: 'This part changed. Press "Reset the sample" below.' };
}

const put = (el, x, y, w, h) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, ...(w === undefined ? {} : { width: `${w}px`, height: `${h}px` }) });
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Beside the target, never over it; the side panel's space on the left is the last resort.
function place(t) {
  const gap = 14, W = innerWidth, H = innerHeight;
  pop.style.maxHeight = '';
  pop.style.width = `${Math.min(more ? 420 : 340, W - 16)}px`;
  const pw = pop.offsetWidth, ph = pop.offsetHeight;
  const x = clamp(t.left, 8, W - pw - 8), y = clamp(t.top, 8, H - ph - 8);
  const sides = [
    { x: t.right + gap, y, w: W - t.right - gap - 8, h: H - 16 },
    { x, y: t.bottom + gap, w: W - 16, h: H - t.bottom - gap - 8 },
    { x, y: null, w: W - 16, h: t.top - gap - 8 },
    { x: Math.max(8, t.left - gap - pw), y, w: t.left - gap - 8, h: H - 16 },
  ];
  const s = sides.find((c) => c.w >= pw && c.h >= ph) ?? sides.filter((c) => c.w >= 240).sort((a, b) => b.h - a.h)[0] ?? sides[3];
  if (s.w < pw) pop.style.width = `${s.w}px`;
  pop.style.maxHeight = `${Math.max(120, s.h)}px`;
  const height = pop.offsetHeight;
  put(pop, s === sides[3] ? Math.max(8, t.left - gap - pop.offsetWidth) : s.x, s.y === null ? t.top - gap - height : clamp(s.y, 8, H - height - 8));
}

// A dashed curve from the label to the thing to act on.
function draw(todo, f, title) {
  const vertical = todo.dir === 'up' || todo.dir === 'down';
  let tx, ty, lx, ly;
  if (todo.type === 'scroll') {
    const a = todo.area, cx = f.left + (a.left + a.right) / 2, cy = f.top + (a.top + a.bottom) / 2;
    tx = vertical ? cx : f.left + (todo.dir === 'right' ? a.right - 12 : a.left + 12);
    ty = vertical ? f.top + (todo.dir === 'down' ? a.bottom - 12 : a.top + 12) : cy;
    lx = vertical ? cx - 90 : tx + (todo.dir === 'right' ? -200 : 200);
    ly = vertical ? ty + (todo.dir === 'down' ? -130 : 130) : cy - 70;
    hint.dataset.x = tx; hint.dataset.y = ty;
  } else {
    const b = todo.box, cx = f.left + (b.left + b.right) / 2, below = f.top + b.bottom + 150 < innerHeight;
    tx = cx; ty = f.top + (below ? b.bottom + 6 : b.top - 6);
    lx = cx + (cx > f.left + f.width / 2 ? -150 : 150); ly = ty + (below ? 100 : -100);
    hint.dataset.x = cx; hint.dataset.y = f.top + (b.top + b.bottom) / 2;
  }
  const text = todo.text ?? `Scroll ${todo.dir}${todo.screens > 1 ? `, about ${todo.screens} screens` : ''}`;
  hint.innerHTML = `${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}<small>to: ${title}</small>`;
  hint.hidden = false;
  const hw = hint.offsetWidth, hh = hint.offsetHeight;
  lx = clamp(lx, hw / 2 + 8, innerWidth - hw / 2 - 8);
  ly = clamp(ly, hh / 2 + 8, innerHeight - hh / 2 - 8);
  put(hint, lx - hw / 2, ly - hh / 2);
  const sy = ly + (ty > ly ? hh / 2 : -hh / 2), mx = vertical ? lx : tx, my = vertical ? (sy + ty) / 2 : sy;
  const angle = Math.atan2(ty - my, tx - mx), wing = (turn) => `${tx - 18 * Math.cos(angle + turn)} ${ty - 18 * Math.sin(angle + turn)}`;
  $('#line').setAttribute('d', `M${lx} ${sy} Q${mx} ${my} ${tx} ${ty}`);
  $('#tip').setAttribute('d', `M${wing(0.55)} L${tx} ${ty} L${wing(-0.55)}`);
  lines.removeAttribute('hidden');
}

function render() {
  requestAnimationFrame(render);
  const step = D.steps[n];
  back.hidden = open;
  if (loading || !open || !frame.contentDocument?.querySelector('#workspace')) return hide();
  const todo = next(), f = frame.getBoundingClientRect();
  // An open canvas menu is what the user is reading: the pop-up stays off it too.
  const menus = all(frame.contentDocument, '.menu:not([hidden])').map((el) => el.getBoundingClientRect());
  const key = JSON.stringify([n, more, todo, menus, innerWidth, innerHeight, f.left]);
  hint.dataset.act = todo.type;
  hint.dataset.dir = todo.dir ?? '';
  $('#show').textContent = todo.type === 'lost' ? 'Reset the sample' : 'Show current step';
  if (key === drawn) return;
  drawn = key;
  if (todo.type === 'here' || todo.type === 'click') {
    const b = todo.box;
    put(glow, f.left + b.left - 4, f.top + b.top - 4, b.right - b.left + 8, b.bottom - b.top + 8);
  }
  glow.hidden = !(todo.type === 'here' || todo.type === 'click');
  if (todo.type === 'here') {
    lines.setAttribute('hidden', '');
    hint.hidden = true;
    pop.hidden = false;
    const onPage = menus.map((m) => new DOMRect(f.left + m.left, f.top + m.top, m.width, m.height));
    place(union([glow, ...onPage.map((m) => ({ getBoundingClientRect: () => m }))]));
    return;
  }
  pop.hidden = true;
  if (todo.box || todo.area) return draw(todo, f, step.title);
  lines.setAttribute('hidden', '');
  hint.innerHTML = `${todo.text}<small>to: ${step.title}</small>`;
  hint.hidden = false;
  put(hint, f.left + f.width / 2 - hint.offsetWidth / 2, 80);
}

function hide() {
  drawn = '';
  glow.hidden = pop.hidden = hint.hidden = true;
  lines.setAttribute('hidden', '');
}

// Only a change of sample stage (nothing to click for that) or a reset reloads the canvas.
async function view(stage, force) {
  if (!force && frame.dataset.stage === stage && frame.contentWindow.replica) return;
  loading = true;
  frame.dataset.stage = stage;
  await load();
  const w = frame.contentWindow, d = frame.contentDocument;
  const select = all(d, 'select').find((s) => [...s.options].some((o) => /full/i.test(o.text)));
  select.value = [...select.options].find((o) => /full/i.test(o.text)).value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  // Hover-only buttons stay visible for their step, and the sticky task board does not cover targets.
  style(d, '#row-research-unknowns .row-actions, #row-research-unknowns .row-actions * { opacity: 1 !important; visibility: visible !important; } .board-dock { position: static !important; }');
  w.addEventListener('keydown', onKey);
  await sleep(300);
}

function fill() {
  const step = D.steps[n], section = D.sections[step.section];
  const extra = step.more + (n === section.first ? section.intro : '');
  $('#pop-body').innerHTML = `<p class="meta">${section.name} · step ${step.id}</p><h1 id="pop-title">${step.title}</h1>${step.text}`
    + (extra ? `<p><button id="more" aria-expanded="${more}">${more ? 'Less' : 'More'}</button></p>${more ? extra : ''}` : '');
  if (extra) $('#more').onclick = () => { more = !more; fill(); $('#more').focus(); };
  drawn = '';
}

function go(to, reset) {
  n = Math.max(0, Math.min(D.steps.length - 1, to));
  const step = D.steps[n];
  open = true;
  more = false;
  loading = true;
  fill();
  $('#count').textContent = `${n + 1} of ${D.steps.length}`;
  $('#prev').disabled = !n;
  $('#next').disabled = n === D.steps.length - 1;
  back.textContent = `Show step ${step.id}`;
  all(document, '#chapters details').forEach((el, i) => { el.open = i === step.section; });
  all(document, '#chapters button').forEach((b, i) => b.toggleAttribute('aria-current', i === n));
  $('#chapters [aria-current]').scrollIntoView({ block: 'nearest' });
  aside.dataset.ready = '';
  const wanted = n;
  queue = queue.then(async () => {
    if (wanted !== n) return;
    await view(stageOf(Number(step.id.slice(0, 2))), reset);
    if (wanted !== n) return;
    loading = false;
    aside.dataset.ready = step.id;
  }).catch((error) => console.error(error));
}

function refit() { drawn = ''; }

function onKey(e) {
  if (e.key === 'Escape' && !e.defaultPrevented && !frame.contentDocument.querySelector('dialog[open]')) open = false;
  else onArrow(e);
}
addEventListener('keydown', onKey);
$('#prev').onclick = () => go(n - 1);
$('#next').onclick = () => go(n + 1);
$('#close').onclick = () => { open = false; };
back.onclick = () => { open = true; };
$('#show').onclick = () => go(n, $('#show').textContent === 'Reset the sample');
go(0);
render();
