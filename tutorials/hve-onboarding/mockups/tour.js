// cspell:ignore ptext pmore
// Shared by the three mockups: scripted data, left panel, pop-up, highlight and arrow. All content is made up.
const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
const CHANGES = '.copilot-tracking/changes/2027-01-11/orders-csv-export-changes.md';
const you = (t) => ({ who: 'You', t }), bot = (t) => ({ who: 'Copilot', t });

const STEPS = [
  { view: 'ticket', stage: 'Ticket', target: 'ac', title: 'Start from the ticket',
    text: 'Work starts in a GitLab ticket. Check the <b>acceptance criteria</b>: they say when the work is done.',
    more: 'HVE Core cannot read GitLab tickets yet, so you copy the ticket text into the chat yourself.',
    biz: { title: 'Write the request', text: 'Say what you need and how you will know it works.' }, chat: [] },
  { view: 'ticket', stage: 'Open chat', target: 'cmd', title: 'Ask for a plan',
    text: 'Open Copilot Chat, type <code>/rpi phase=plan</code> and paste the ticket. Nothing in the code changes yet.',
    more: '<code>phase=plan</code> is a hard stop: it plans and never starts implementing.', biz: false,
    chat: [you('<code data-hl="cmd">/rpi phase=plan</code> Ticket #128: “Export monthly orders as CSV”. Finance needs a Download button on the Orders page. Criteria: chosen month only; columns date, customer, total; opens in Excel.')] },
  { view: 'plan', stage: 'Plan', target: 'scope', title: 'Read the plan',
    text: 'The plan is a file. Read it to the end, above all <b>Out of scope</b>.',
    more: 'It lives under <code>.copilot-tracking/plans/</code>, so it survives a closed chat.',
    biz: { title: 'Read the plan', text: 'Is this what you asked for? Check what is <b>left out</b>.' },
    chat: [bot('Reading the Orders module…'), bot(`The plan adds a CSV endpoint and a button. One question: should cancelled orders be in the file?`), you('No, leave them out.'), bot(`Plan ready: <u>${PLAN}</u><br>Next: <code>/rpi phase=implement</code>`)] },
  { view: 'plan', stage: 'Approve', target: 'approve', title: 'Approve in your own words',
    text: 'Only what <b>you type</b> approves the plan. Want a change? Say it instead.',
    more: 'A forwarded or quoted “approved” does not count.',
    biz: { title: 'Say yes, or ask for a change', text: 'Nothing is built until a person approves. Your words decide.' },
    chat: [you('<span data-hl="approve">Approved. Implement the full plan.</span>')] },
  { view: 'code', stage: 'Implement', target: 'diff', title: 'Check what changed',
    text: 'Copilot edits code within the plan and logs each change. Read the diff like a colleague’s.',
    more: 'Next come <code>/rpi phase=review</code>, then <code>/git-workflow mode=commit</code>.', biz: false,
    chat: [you('<code>/rpi phase=implement</code>'), bot(`Implemented P01 and P02. Tests pass. Changes log: <u>${CHANGES}</u>`)] },
  { view: 'mr', stage: 'Merge request', target: 'mr', title: 'Open the merge request',
    text: 'Copilot drafts it and <b>asks before creating</b>. A teammate reviews and merges in GitLab.',
    more: 'You push the branch first. HVE Core can create, update and comment on merge requests; it cannot approve or merge them.',
    biz: { title: 'Read the result', text: 'The description says in plain words what you got. Compare it with your request.' },
    chat: [you('<code>/git-workflow mode=gitlab</code> Open a merge request for this branch.'), bot('Title: <b>feat(orders): export monthly orders as CSV</b>. Create it?'), you('Yes.'), bot('Created <u>!42</u>.')] },
];

const L = (n, s, cls = '') => `<div class="ln ${cls}"><i>${n}</i>${s || ' '}</div>`;
const VIEWS = {
  ticket: { file: 'GitLab · #128', html: () => `<div class="doc"><p class="meta">shop / orders · Issue #128 · Open</p><h2>Export monthly orders as CSV</h2>
<p>Finance copies orders into a spreadsheet by hand every month. They need a <b>Download</b> button on the Orders page.</p>
<div data-hl="ac"><h3>Acceptance criteria</h3><ul><li>Only the chosen month</li><li>Columns: date, customer, total</li><li>Opens correctly in Excel</li></ul></div>
<p class="meta">Assignee: you · Label: finance</p></div>` },
  plan: { file: 'orders-csv-export-plan.md', html: (n) => `<div class="doc"><p class="meta">${PLAN}</p><h2>RPI Plan: Orders CSV export</h2>
<h3>Executive Summary</h3><p><b>Bottom line:</b> a Download button on the Orders page saves the chosen month as a CSV file.</p><p><b>Why it matters:</b> Finance stops copying rows by hand.</p>
<h3>What You May Not Know</h3><ul><li>Excel needs a UTF-8 marker, or names with accents break.</li><li>Cells starting with <code>=</code> are escaped so Excel does not run them.</li></ul>
<h3>Phase Checklist</h3><p><b>P01 · Export endpoint</b></p><ul><li>P01-T01 Query orders for one month, without cancelled ones</li><li>P01-T02 Write CSV with date, customer, total</li><li>P01-T03 Tests for an empty month and accents</li></ul>
<p><b>P02 · Button</b></p><ul><li>P02-T01 Add Download next to the month picker</li><li>P02-T02 Disable it while the file is made</li></ul>
<h3>Decisions</h3><ul><li>D1 Cancelled orders are left out (your answer).</li><li>D2 Totals use a dot as the decimal mark.</li></ul>
<h3>Risks</h3><ul><li>A very large month could be slow; the file is streamed.</li></ul>
<div data-hl="scope"><h3>Out of scope</h3><ul><li>PDF export</li><li>Scheduled e-mail to Finance</li></ul></div></div>` },
  code: { file: 'OrderExport.cs', html: () => `<div class="code"><p class="meta">src/Orders/OrderExport.cs</p><div data-hl="diff">
${L(12, 'public async Task WriteCsv(Month month, Stream output)')}${L(13, '{')}
${L(14, '-   var orders = await repo.All();', 'del')}
${L(14, '+   var orders = await repo.ForMonth(month);', 'add')}
${L(15, '+   orders = orders.Where(o => !o.Cancelled);', 'add')}
${L(16, '+   await using var w = new StreamWriter(output, Utf8WithBom);', 'add')}
${L(17, '+   await w.WriteLineAsync("date,customer,total");', 'add')}
${L(18, '    foreach (var o in orders)')}${L(19, '        await w.WriteLineAsync(Row(o));')}${L(20, '}')}</div></div>` },
  mr: { file: 'GitLab · !42', html: () => `<div class="doc"><p class="meta">shop / orders · Merge request !42 · Open</p><h2>feat(orders): export monthly orders as CSV</h2>
<div data-hl="mr"><p>Finance can now download one month of orders from the Orders page. Cancelled orders are not included.</p><p class="meta">Closes #128</p></div>
<p><code>feature/128-orders-csv</code> → <code>main</code></p><p>✔ Pipeline passed &nbsp; · &nbsp; Waiting for a reviewer</p></div>` },
};
const FILES = ['src/Orders/OrderExport.cs', 'src/Orders/OrdersPage.razor', PLAN, CHANGES];
const fileVisible = (path, i) => path === PLAN ? i >= 2 : path === CHANGES ? i >= 4 : true;

const chatHtml = (msgs, fresh) => msgs.length ? msgs.map((m) => `<div class="msg ${m.who === 'You' ? 'me' : ''} ${fresh.includes(m) ? 'fresh' : ''}"><b>${m.who}</b>${m.t}</div>`).join('') : '<p class="meta">Chat is empty. Press Next.</p>';

// Tour engine. render({steps, i, step, chat, at}) is the page's layout; at is the step's index in STEPS.
function start(render) {
  const $ = (s) => document.querySelector(s);
  document.body.insertAdjacentHTML('afterbegin', `<nav id="nav" aria-label="Steps"><a href="index.html">← All looks</a>
<div id="role" role="group" aria-label="Audience"><button data-r="dev">Developer</button><button data-r="biz">Business</button></div><div id="steps"></div><button id="show">Show current step</button></nav>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="glow" hidden></div><svg id="lines" hidden><path/></svg><div id="hint" role="status" hidden></div>
<div id="pop" role="dialog" aria-labelledby="pt"><button id="close" aria-label="Close">×</button><h1 id="pt"></h1><p id="ptext"></p><p id="pmore" hidden></p>
<div class="move"><button id="prev">Back</button><button id="next">Next</button><button id="more">More</button></div></div>`);
  let role = 'dev', n = 0, open = true, steps;
  const pop = $('#pop'), glow = $('#glow'), hint = $('#hint'), lines = $('#lines');

  function show() {
    steps = STEPS.filter((s) => role === 'dev' || s.biz !== false);
    const step = steps[n], at = STEPS.indexOf(step), words = role === 'biz' ? step.biz : step;
    const fresh = step.chat, chat = STEPS.slice(0, at + 1).flatMap((s) => s.chat);
    render({ steps, i: n, step, at, role, chat: chatHtml(chat, fresh), go });
    $('#steps').innerHTML = steps.map((s, k) => `<button data-k="${k}" ${k === n ? 'aria-current="step"' : ''}>${k + 1}. ${(role === 'biz' ? s.biz : s).title}</button>`).join('');
    document.querySelectorAll('#role button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.r === role));
    $('#pt').textContent = words.title; $('#ptext').innerHTML = words.text;
    $('#pmore').innerHTML = step.more; $('#pmore').hidden = true;
    $('#more').hidden = role === 'biz'; $('#more').textContent = 'More';
    $('#prev').disabled = n === 0; $('#next').disabled = n === steps.length - 1;
    // Only the chat follows the newest message; everything else is the learner's to scroll.
    const c = $('.chat'), first = c?.querySelector('.fresh');
    if (first) c.scrollTop += first.getBoundingClientRect().top - c.getBoundingClientRect().top - 8;
    place();
  }
  const go = (k) => { n = Math.max(0, Math.min(steps.length - 1, k)); open = true; show(); };

  function place() {
    const el = document.querySelector(`[data-hl="${steps[n].target}"]`);
    glow.hidden = hint.hidden = true; lines.setAttribute("hidden", ""); pop.hidden = !open;
    if (!el) return;
    const r = el.getBoundingClientRect(), box = el.closest('.scroll') || document.documentElement;
    const a = box.getBoundingClientRect(), top = Math.max(a.top, 0), bottom = Math.min(a.bottom, innerHeight);
    const down = r.bottom > bottom + 4 && r.top > top + (bottom - top) / 3, up = r.top < top - 4 && r.bottom < bottom - (bottom - top) / 3;
    if (down || up) {
      pop.hidden = true;
      if (!open) return;
      const x = a.left + a.width / 2, tip = down ? bottom - 10 : top + 10, from = down ? tip - 90 : tip + 90;
      hint.hidden = false; lines.removeAttribute("hidden");
      hint.textContent = down ? 'Scroll down ↓' : 'Scroll up ↑';
      hint.style.left = `${x - hint.offsetWidth / 2}px`; hint.style.top = `${down ? from - 30 : from}px`;
      lines.firstElementChild.setAttribute('d', `M${x} ${from} L${x} ${tip} M${x - 12} ${tip + (down ? -14 : 14)} L${x} ${tip} L${x + 12} ${tip + (down ? -14 : 14)}`);
      return;
    }
    if (!open) return;
    glow.hidden = false;
    Object.assign(glow.style, { left: `${r.left - 6}px`, top: `${Math.max(r.top, top) - 4}px`, width: `${r.width + 12}px`, height: `${Math.min(r.bottom, bottom) - Math.max(r.top, top) + 8}px` });
    // Beside the target, never over it when there is room.
    const w = pop.offsetWidth, h = pop.offsetHeight, fit = (v, size, max) => Math.max(8, Math.min(v, max - size - 8));
    const spots = [[r.right + 18, r.top], [r.left - w - 18, r.top], [r.left, r.bottom + 16], [r.left, r.top - h - 16]];
    const spot = spots.find(([x, y], k) => k < 2 ? x >= 8 && x + w <= innerWidth - 8 : y >= 8 && y + h <= innerHeight - 8) || [innerWidth, innerHeight];
    pop.style.left = `${fit(spot[0], w, innerWidth)}px`; pop.style.top = `${fit(spot[1], h, innerHeight)}px`;
  }

  $('#next').onclick = () => go(n + 1);
  $('#prev').onclick = () => go(n - 1);
  $('#close').onclick = () => { open = false; place(); };
  $('#show').onclick = () => { open = true; place(); };
  $('#more').onclick = () => { const m = $('#pmore'); m.hidden = !m.hidden; $('#more').textContent = m.hidden ? 'More' : 'Less'; place(); };
  $('#steps').onclick = (e) => { if (e.target.dataset.k) go(+e.target.dataset.k); };
  $('#role').onclick = (e) => {
    if (!e.target.dataset.r) return;
    const title = steps[n]; role = e.target.dataset.r;
    const list = STEPS.filter((s) => role === 'dev' || s.biz !== false);
    go(Math.max(0, list.findLastIndex((s) => STEPS.indexOf(s) <= STEPS.indexOf(title))));
  };
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(n + 1); if (e.key === 'ArrowLeft') go(n - 1); if (e.key === 'Escape') { open = false; place(); } });
  addEventListener('scroll', place, true); addEventListener('resize', place);
  show();
}
