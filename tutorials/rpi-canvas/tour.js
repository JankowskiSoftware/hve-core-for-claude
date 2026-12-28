// cspell:ignore contenteditable valuenow
// Sidebar tutorial: moves the replica to each step and keeps a glow on its target. D = { sections, steps } comes from build.mjs.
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
let shown = null, touched = false, queue = Promise.resolve();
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
  $('#step').innerHTML = `<p class="meta">${section.name} · step ${step.id}</p><h1>${step.title}</h1>${step.text}${step.more}<p class="meta">Highlighted: ${step.target}</p>${n === section.first ? `<hr>${section.intro}` : ''}`;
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

addEventListener('keydown', onArrow);
$('#prev').onclick = () => go(n - 1);
$('#next').onclick = () => go(n + 1);
go(0);
