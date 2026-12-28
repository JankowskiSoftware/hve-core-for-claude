// cspell:ignore contenteditable valuenow
// Tutorial layer: moves the replica to each step and keeps a glow on its target. D = { sections, steps } comes from build.mjs.
const $ = (s, r = document) => r.querySelector(s), all = (r, s) => [...r.querySelectorAll(s)];
const frame = $('#canvas'), aside = $('#tutorial'), handle = $('#resize');
const srcdoc = frame.srcdoc;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (test) => { for (let i = 0; i < 200 && !test(); i += 1) await sleep(25); };

// What to highlight: a selector (all matches, as one box) or a function returning elements.
const nth = (s, i, inner) => (d) => { const el = all(d, s).at(i); return el ? (inner ? all(el, inner) : [el]) : []; };
const cell = (s) => (d) => all(d, `#row-requirements tbody td:${s}`);
const evidence = (letter) => (d) => all(d, '#row-record tbody tr').filter((r) => r.textContent.trim().startsWith(letter));
const finding = (id) => Object.fromEntries(['.row-badges', '.compare .compare-col:first-child', '.compare-col.is-observed', 'dl.facts', '.trace ol', '.row-margin article']
  .map((s, i) => [i + 1, `#row-${id} ${s}`]));
const groups = {
  '01': ['#phaseRail button', '#sendBtn', '#liveBtn', '.research-request-bar', '#row-research-summary .prose', '#row-research-summary .readiness-line'],
  '02': ['#row-research-unknowns .callout', '#row-research-unknowns .row-actions'],
  '03': ['#row-questions .row-badges', nth('#row-questions .question', 0), nth('#row-questions .question', 1, '.badge'), nth('#row-questions .question', 0, '.question-links button')],
  '04': ['#row-F1 .row-badges', '#row-F1 .prose', '#row-F1 .row-text .evidence-chips', '#row-F1 .trace ol', '#card-D1', '#row-F1 .lanes-card'],
  '05': ['#row-F3 .row-badges', '#card-D2 .card-question', '#card-D2 .options', '#card-D2 .card-impact', '#card-D2 .btn-row'],
  '06': ['#row-F4', '#row-F6 .row-badges'],
  '07': ['#row-research-recommendation .prose', nth('#row-research-recommendation tbody tr', 0), (d) => all(d, '#row-research-recommendation tbody tr').slice(1),
    (d) => [...all(d, '#row-research-recommendation th').slice(-1), ...all(d, '#row-research-recommendation tbody tr > :last-child')]],
  '08': ['#row-risks thead tr', nth('#row-risks tbody tr', 0)],
  '09': ['#row-record summary', evidence('C'), evidence('W')],
  10: ['.row-badges', '.row-text > .prose', '.callout', '.critique-card', '.skill-inline-card'].map((s) => `#row-plan-summary ${s}`),
  11: ['.map-controls > *', '.diagram-scroll', '.meta.legend', '.map-walkthrough'].map((s) => `#row-change-map ${s}`),
  12: ['#row-P01 .row-heading', '#row-P01 .phase-goal', '#row-P01 .task-panel .task-goal', nth('#row-P01 .task-panel .chip-row', 0), '#row-P01 .task-panel .task-details', '#row-P01 .task-panel .btn-row', '#row-P01 li.task:nth-child(2) .task-head'],
  13: ['#row-P02 li.task', '#card-D5 .card-question', '#card-D5 .options', '#card-D5 .btn-row', '#card-D7'],
  14: [cell('first-child'), cell('last-child')],
  15: ['#row-critique .row-badges', '#row-critique .critique-now', nth('#row-critique li.mini-finding', 0)],
  20: ['.board-progress', '.lane-backlog .board-lane-card', '.lane-active .board-lane-card', '.lane-done .board-lane-card'],
  21: ['#row-implement-phases .task-filter', 'li[data-item=P02-T02] .task-head', 'li[data-item=P02-T02] .btn-row', 'li[data-item=P03-T01] .task-head', 'li[data-item=P03-T01] .trace', 'li[data-item=P04-T02] .task-head'],
  22: [nth('#row-implement-map .map-controls > *', 0), '#row-implement-map .diagram-scroll', '#row-implement-map .meta.legend'],
  23: ['#row-changes .row-text > .prose', '#changes-P01-T01', nth('#row-changes .change-list > li', 0), '#row-changes .note-card'],
  24: ['#discoveries-plan-change', nth('#row-discoveries .discovery-list > li', 0), '#card-D6 .card-question', '#card-D6 .options', '#card-D6 .btn-row'],
  25: ['#row-alignment .alignment', '#row-validation .table-well', '#row-validation .blockers'],
  30: ['#row-review-summary .row-badges', '#row-review-summary .prose', '#row-review-summary .row-margin article:nth-child(1)', '#row-review-summary .skill-inline-card'],
  31: ['#row-refinement-summary .row-badges', '#row-refinement-summary .prose'],
  32: Object.values(finding('RV-001')),
  33: Object.values(finding('RF-001')),
  34: ['#row-RV-005 .row-badges', '#row-RV-005 .row-margin article'],
  35: ['#row-history .row-text > .meta', nth('#row-history li.timeline-item', 3), nth('#row-history li.timeline-item', -1)],
  36: ['#row-review-validation .table-well'],
  40: ['#row-followup-summary .prose', '#row-followups .row-text > .meta', 'li.followup.is-required', nth('li.followup', 1)],
  41: ['#row-session-loops .row-text > .meta', 'li.tree-task.is-shown'],
  50: ['#navToggle', '#sessionBtn', '#canvasBadge', '#appearanceBtn', '#legendBtn', '#steerToggle', '#contextBar .presentation-control', '#sourceFileBtn'],
  51: ['#workflowPrefs > summary', ...[0, 1, 2, 3].map((i) => nth('#steerBody > section', i))],
  52: ['#workflowPrefs .pref-phase-group', '#workflowPrefs .pref-grid', (d) => [d.querySelector('#pref-model')?.closest('.pref-field')].filter(Boolean),
    (d) => [all(d, '#workflowPrefs button').find((b) => /AGENTS/.test(b.textContent))?.parentElement].filter(Boolean)],
  53: ['#sendSheet .send-intro', '#sendSheet .send-howto'],
};

// Extra view setup per group, run on a freshly loaded canvas.
const openTask = (d, id) => { const b = all(d, '.task-toggle').find((x) => x.textContent.includes(id)); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); };
const setup = {
  '02': (d) => style(d, '#row-research-unknowns .row-actions, #row-research-unknowns .row-actions * { opacity: 1 !important; visibility: visible !important; }'),
  '09': (d) => { for (const x of all(d, '#row-record details')) x.open = true; },
  12: (d) => d.querySelector('#row-P01 .task-toggle').click(),
  21: (d) => { openTask(d, 'P02-T02'); openTask(d, 'P03-T01'); },
  52: async (d) => { d.querySelector('#workflowPrefs').open = true; await sleep(300); d.querySelector('[data-pref-phase=implement]').click(); },
  53: (d) => d.querySelector('#sendBtn').click(),
};
const style = (d, css) => { const s = d.createElement('style'); s.textContent = css; d.head.append(s); };

let n = 0, shown = null, touched = false, queue = Promise.resolve();
const groupOf = (step) => step.id.slice(0, 2);
const targets = () => {
  const d = frame.contentDocument, step = D.steps[n], t = groups[groupOf(step)]?.[step.id.slice(3) - 1];
  if (!t || !d) return [];
  return (typeof t === 'function' ? t(d) : all(d, t)).filter((el) => el.getClientRects().length);
};

async function load() {
  const loaded = new Promise((r) => frame.addEventListener('load', r, { once: true }));
  frame.srcdoc = srcdoc;
  await loaded;
  await until(() => frame.contentWindow.replica?.connected && frame.contentDocument.querySelector('#phaseRail button'));
}

async function view(step) {
  const g = groupOf(step), num = Number(g);
  if (shown !== g || touched) {
    const phase = num >= 50 || num < 10 ? 'research' : ['plan', 'implement', 'review', 'followup'][Math.floor(num / 10) - 1];
    frame.dataset.stage = phase; // the fresh canvas opens on this sample stage
    await load();
    const w = frame.contentWindow, d = frame.contentDocument;
    await w.replica.show(phase);
    const select = all(d, 'select').find((s) => [...s.options].some((o) => /full/i.test(o.text)));
    const wanted = ['01', '05', '06'].includes(g) || num >= 50 ? /focus/i : /full/i;
    select.value = [...select.options].find((o) => wanted.test(o.text)).value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await sleep(100);
    steerFor(d, num);
    if (num === 51) d.querySelector('#workflowPrefs').open = false;
    // The sticky task board would cover the targets below it.
    if (num > 20 && num < 30) style(d, '.board-dock { position: static !important; }');
    await sleep(150);
    await setup[g]?.(d);
    await sleep(250);
    listen(w, d);
    shown = g;
    touched = false;
  }
}

// Clicks and keys inside the canvas mark it as changed, so the next step starts from a fresh load.
function listen(w, d) {
  const touch = (e) => { if (e.isTrusted && !/^(Arrow|Shift|Tab)/.test(e.key ?? '')) touched = true; };
  d.addEventListener('pointerdown', touch, true);
  d.addEventListener('keydown', touch, true);
  w.addEventListener('keydown', onArrow);
  const glow = d.createElement('div');
  glow.id = 'tour-glow';
  glow.popover = 'manual';
  glow.setAttribute('aria-hidden', 'true');
  glow.style.cssText = 'position:fixed;box-sizing:border-box;inset:auto;margin:0;padding:0;background:none;overflow:visible;pointer-events:none;border:3px solid #e8590c;border-radius:6px;box-shadow:0 0 6px 3px #ff922b,0 0 22px 8px #ff922b99';
  d.body.append(glow);
  glow.showPopover(); // top layer: stays above a sheet opened by the step
  const track = () => {
    if (!glow.isConnected) return;
    const boxes = targets().map((el) => el.getBoundingClientRect());
    glow.style.visibility = boxes.length ? 'visible' : 'hidden';
    if (boxes.length) {
      const x = Math.min(...boxes.map((b) => b.left)) - 4, y = Math.min(...boxes.map((b) => b.top)) - 4;
      Object.assign(glow.style, { left: `${x}px`, top: `${y}px`, width: `${Math.max(...boxes.map((b) => b.right)) - x + 4}px`, height: `${Math.max(...boxes.map((b) => b.bottom)) - y + 4}px` });
    }
    w.requestAnimationFrame(track);
  };
  track();
}

const steerFor = (d, num) => {
  if (d.querySelector('#workspace').classList.contains('steer-hidden') === (num === 51 || num === 52)) d.querySelector('#steerToggle').click();
};

// A width change can cross the canvas's narrow layout, which closes the steering panel: restore it, then scroll again.
let settling;
function refit() {
  clearTimeout(settling);
  settling = setTimeout(async () => {
    const d = frame.contentDocument;
    if (!d.querySelector('#workspace') || shown !== groupOf(D.steps[n])) return;
    steerFor(d, Number(shown));
    await sleep(150);
    reveal();
  }, 200);
}

function reveal() {
  const els = targets(), [first] = els;
  if (!first) return;
  const tall = els.at(-1).getBoundingClientRect().bottom - first.getBoundingClientRect().top > frame.clientHeight * 0.6;
  first.scrollIntoView({ block: tall ? 'start' : 'center', inline: 'nearest', behavior: 'instant' });
}

function go(to) {
  n = Math.max(0, Math.min(D.steps.length - 1, to));
  const step = D.steps[n], section = D.sections[step.section];
  $('#step').innerHTML = `<p class="meta">${section.name} · step ${step.id}</p><h1>${step.title}</h1>${step.text}<p class="meta">Highlighted: ${step.target}</p>${n === section.first ? `<hr>${section.intro}` : ''}`;
  $('#step').scrollTop = 0;
  $('#count').textContent = `${n + 1} of ${D.steps.length}`;
  $('#prev').disabled = !n;
  $('#next').disabled = n === D.steps.length - 1;
  all(document, '#chapters details').forEach((el, i) => { el.open = i === step.section; });
  all(document, '#chapters button').forEach((b, i) => b.toggleAttribute('aria-current', i === n));
  $('#chapters [aria-current]').scrollIntoView({ block: 'nearest' });
  aside.dataset.ready = '';
  const wanted = n;
  queue = queue.then(async () => {
    if (wanted !== n) return;
    await view(step);
    reveal();
    await sleep(150);
    reveal();
    if (wanted === n) aside.dataset.ready = step.id;
  }).catch((error) => console.error(error));
}

D.sections.forEach((section, i) => {
  const box = document.createElement('details');
  box.innerHTML = `<summary>${section.name}</summary>`;
  D.steps.forEach((step, k) => {
    if (step.section !== i) return;
    const b = document.createElement('button');
    b.innerHTML = step.title;
    b.onclick = () => go(k);
    box.append(b);
  });
  $('#chapters').append(box);
});

function onArrow(e) {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable], [role=tablist], [role=separator]')) return;
  e.preventDefault();
  go(n + d);
}
addEventListener('keydown', onArrow);
$('#prev').onclick = () => go(n - 1);
$('#next').onclick = () => go(n + 1);

// Sidebar width: drag the handle or focus it and use arrows, Home, End.
const MIN = 260, max = () => Math.max(MIN, Math.min(720, innerWidth - 480));
let width = 360;
try { width = Number(localStorage.getItem('rpi-tour-width')) || width; } catch { /* storage blocked */ }
function resize(to, save) {
  const w = Math.round(Math.max(MIN, Math.min(max(), to)));
  aside.style.width = `${w}px`;
  handle.setAttribute('aria-valuemin', MIN);
  handle.setAttribute('aria-valuemax', max());
  handle.setAttribute('aria-valuenow', w);
  if (!save) return;
  width = w;
  try { localStorage.setItem('rpi-tour-width', w); } catch { /* storage blocked */ }
  refit();
}
handle.onpointerdown = (e) => {
  e.preventDefault();
  handle.setPointerCapture(e.pointerId);
  frame.style.pointerEvents = 'none';
  handle.onpointermove = (m) => resize(m.clientX, true);
  handle.onlostpointercapture = () => { handle.onpointermove = null; frame.style.pointerEvents = ''; };
};
handle.onkeydown = (e) => {
  const to = { ArrowLeft: width - 16, ArrowRight: width + 16, Home: MIN, End: max() }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  resize(to, true);
};
addEventListener('resize', () => { resize(width); refit(); });
resize(width);
go(0);
