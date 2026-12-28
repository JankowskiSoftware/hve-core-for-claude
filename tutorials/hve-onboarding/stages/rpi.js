// cspell:ignore chatbox
// All content is made up. File locations follow plugins/base/skills/rpi.
(window.STAGES ||= []).push(() => {
  const BRD = 'docs/project-planning/orders-export-brd.md';
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const CHANGES = '.copilot-tracking/changes/2027-01-11/orders-csv-export-changes.md';
  const REVIEW = '.copilot-tracking/reviews/logs/2027-01-11/orders-csv-export-review.md';
  const CODE = 'src/Orders/OrderExport.cs';

  return {
    id: 'rpi', label: 'Build from the ticket', role: 'Developer', branch: 'feature/128-orders-csv',
    files: [BRD, 'docs/project-planning/orders-export.md', 'src/Orders/OrdersPage.razor', 'src/Orders/OrderRepository.cs', 'README.md'],
    docs: {
      'gitlab:issue': `<p class="muted">shop / orders › Issues › #128</p><h1>Export monthly orders as CSV</h1><p><span class="badge ok">Open</span> <span class="muted">Created from orders-export.md</span></p>
<p>Finance can download one chosen month of orders from the Orders page.</p>
<div data-hl="crit"><h3>Acceptance criteria</h3><ul><li>Only the chosen month, without cancelled orders (AC-001)</li><li>Columns: date, customer, total</li><li>Opens in Excel</li></ul></div>
<p class="muted">Requirement: FR-001 · Label: finance</p>`,
      [PLAN]: `# RPI Plan: Orders CSV export
## Executive Summary
**Bottom line:** a Download button on the Orders page saves the chosen month as CSV (FR-001).
## Phase Checklist
**P01 · Export endpoint**
- P01-T01 Query one month, without cancelled orders
- P01-T02 Write CSV with date, customer, total
- P01-T03 Tests for an empty month and accents
**P02 · Button**
- P02-T01 Add Download next to the month picker
## Risks
- A very large month could be slow; the file is streamed.
{scope}
## Out of scope
- PDF export
- Scheduled e-mail to Finance
{/}`,
      [CHANGES]: `# Changes: Orders CSV export
## P01 · Export endpoint
- Added \`src/Orders/OrderExport.cs\`
- Added tests for an empty month and accents
## P02 · Button
- Edited \`src/Orders/OrdersPage.razor\``,
      [REVIEW]: `# Review: Orders CSV export
{verdict}
**Verdict:** passed with one follow-up.
{/}
## Findings
| Severity | Finding |
| Low | A customer name starting with = is not escaped. |
## Checked
- AC-001: covered by a test
- 4 tests passed`,
      [CODE]: { code: [['', 'public async Task WriteCsv(Month month, Stream output)'], ['', '{'],
        ['del', '    var orders = await repo.All();'], ['add', '    var orders = await repo.ForMonth(month);'],
        ['add', '    orders = orders.Where(o => !o.Cancelled);  // FR-001, AC-001'],
        ['add', '    await using var w = new StreamWriter(output, Utf8WithBom);'],
        ['add', '    await w.WriteLineAsync("date,customer,total");'],
        ['', '    foreach (var o in orders)'], ['', '        await w.WriteLineAsync(Row(o));'], ['', '}']] },
    },
    steps: [
      { title: 'Start from the ticket', target: 'crit', open: 'gitlab:issue',
        text: 'The business request arrives as a GitLab issue. Its <b>acceptance criteria</b> say when you are done.',
        more: 'It was created from the PRD, so it carries the requirement number FR-001.' },
      { title: 'Ask for a plan', target: 'chatbox', open: 'README.md', input: '/rpi phase=plan issue #128',
        text: 'In the pod, type <code>/rpi phase=plan</code> and name the issue. No code changes yet.',
        more: 'RPI means Research, Plan, Implement (and Review). <code>phase=plan</code> stops after the plan.' },
      { title: 'Read the plan', target: 'scope', add: [PLAN], open: PLAN,
        chat: [['you', '<code>/rpi phase=plan</code> issue #128'], ['tool', 'Ran <code>glab issue view 128</code>'],
          ['tool', 'Read <b>OrderRepository.cs</b>, <b>OrdersPage.razor</b>'], ['tool', `Created <b>orders-csv-export-plan.md</b>`],
          ['bot', 'The plan adds a CSV export and a button. Please read <b>Out of scope</b>.']],
        text: 'The plan is a file. Read it to the end, above all <b>Out of scope</b>.',
        more: 'It lives under <code>.copilot-tracking/plans/</code>, so a new chat can pick it up.' },
      { title: 'Approve the plan', target: 'approve', open: PLAN,
        chat: [['you', '<span data-hl="approve">Approved. Implement the full plan.</span>']],
        text: 'Only what <b>you type</b> approves the plan. Want a change? Say it instead.',
        more: 'A quoted or forwarded “approved” does not count.' },
      { title: 'Check what changed', target: 'diff', add: [CODE, CHANGES], open: CODE, newFiles: [CODE],
        chat: [['tool', 'Created <b>OrderExport.cs</b>'], ['tool', 'Ran <code>dotnet test</code>: 4 passed'],
          ['bot', 'Implemented P01 and P02. Changes are logged in <b>orders-csv-export-changes.md</b>.']],
        text: 'Copilot edits code within the plan. Read the diff like a colleague’s.',
        more: 'The changes log lists what was done for each plan task.' },
      { title: 'Ask for a review', target: 'verdict', add: [REVIEW], open: REVIEW,
        chat: [['you', '<code>/rpi phase=review</code>'], ['tool', 'Ran a review subagent'], ['tool', `Created <b>orders-csv-export-review.md</b>`],
          ['bot', 'Passed with one low finding. Fix it now or later?'], ['you', 'Fix it now.'], ['tool', 'Edited <b>OrderExport.cs</b>']],
        text: 'A fresh reviewer checks the work against the plan. You decide about each finding.',
        more: 'Next stage: commit, push and open the merge request.' },
    ],
  };
});
