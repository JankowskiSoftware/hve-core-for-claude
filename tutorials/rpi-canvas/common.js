// cspell:ignore contenteditable valuenow
// Shared by tour.js and guided.js: step targets, canvas loading, chapter list, arrow keys, sidebar width. D = { sections, steps } comes from build.mjs.
const $ = (s, r = document) => r.querySelector(s), all = (r, s) => [...r.querySelectorAll(s)];
const frame = $('#canvas'), aside = $('#tutorial'), handle = $('#resize');
const srcdoc = frame.srcdoc;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (test) => { for (let i = 0; i < 200 && !test(); i += 1) await sleep(25); };

let n = 0;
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

const style = (d, css) => { const s = d.createElement('style'); s.textContent = css; d.head.append(s); };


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
