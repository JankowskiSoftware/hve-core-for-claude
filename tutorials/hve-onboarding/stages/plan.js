// cspell:ignore chatbox
// All content is made up.
(window.STAGES ||= []).push(() => {
  const PRD = 'docs/project-planning/orders-export.md';
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const RESEARCH = '.copilot-tracking/research/2027-01-11/orders-csv-export-research.md';
  const CHALLENGE = '.copilot-tracking/challenges/2027-01-11/orders-csv-export-challenge.md';
  const CRITIQUE = '.copilot-tracking/reviews/plans/2027-01-11/orders-csv-export-plan-critique.md';
  const skill = ['RPI skill reference', 'docs/reference/skills/rpi.md'];
  const planPrompt = '/hve-core:rpi phase=plan Plan orders CSV export for #128 against attached FR-001. Include tests for commas and quotes.';

  return {
    id: 'plan', label: 'Plan the ticket', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Plan before code',
      text: ['A plan turns the ticket into tasks you can check against the requirement. Read it while changes are still cheap, then give Copilot a direct implementation request when you approve it.'],
      flow: ['Ticket #128', 'Plan file', 'You approve', 'Implement', 'Review'],
      back: 'Findings go back to the plan',
    },
    links: [['RPI', 'docs/rpi/README.md'], ['Engineer guide', 'docs/hve-guide/roles/engineer.md'], skill],
    files: [PRD, 'src/Orders/OrdersPage.razor', 'src/Orders/OrderRepository.cs', 'src/Orders/OrderEndpoints.cs'],
    docs: {
      'gitlab:issue': `<p class="muted">shop / orders › Issues › #128</p><h1>Export monthly orders as CSV</h1><p><span class="badge ok">Open</span> <span class="muted">Opened by Finance · updated from orders-export.md</span></p>
<p>Finance can download one chosen month of orders from the Orders page.</p>
<div data-hl="crit"><h3>Acceptance criteria</h3><ul><li>Only the chosen month, without cancelled orders (AC-001)</li><li>Columns: date, customer, total</li><li>Opens in Excel</li></ul></div>
<p class="muted">Requirement: FR-001 · Label: finance</p>`,
      [PRD]: `# Monthly orders export
## Requirements
- FR-001: Finance can download one chosen month of orders as CSV.
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
- CON-001: The CSV opens in Excel without extra steps (UTF-8 with BOM).
- NFR-001: Stream the CSV for large months.`,
      [PLAN]: `# RPI Plan: Orders CSV export
## Executive Summary
**Bottom line:** a Download button on the Orders page saves the chosen month as CSV (FR-001).
## Phase Checklist
**P01 · CSV export**
- P01-T01 Reuse \`ForMonth(month)\` in \`OrderRepository.cs\` and exclude cancelled orders (AC-001).
- P01-T02 Add \`OrderExport.cs\` with \`public async Task WriteCsv(Month month, Stream output)\`. Stream UTF-8 with BOM, using columns \`date,customer,total\` and quoting values with commas or quotes.
- P01-T03 Add tests in \`tests/Orders.Tests/OrderExportTests.cs\` for cancelled orders, a header-only empty month, accents, and quoting commas and quotes.
**P02 · Download button**
- P02-T01 Add Download next to the month picker in \`OrdersPage.razor\` and connect it to the CSV endpoint in \`OrderEndpoints.cs\`. Check that selecting March downloads only non-cancelled March orders.
{requirements}
## Requirements
- FR-001: Finance can download one chosen month of orders as CSV.
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
{/}
## Risks
- A large month could be slow. Write each CSV row to the output stream.
## Out of scope
- PDF export
- Scheduled e-mail to Finance`,
      [RESEARCH]: `# Research: Orders CSV export
{reuse}
## What to reuse
- \`OrderRepository.cs\` has \`ForMonth(month)\`, which uses the order date. The export still needs to exclude cancelled orders for AC-001.
- No shared CSV writer surfaced in the Orders code. Put writing and quoting in \`OrderExport.cs\` and cover them with tests.
{/}`,
      [CHALLENGE]: `# Challenge: Orders CSV export
{boundary}
## Which orders belong in the download?
- Scope: which rows match #128 and FR-001.
- Answer: an order's date puts it in the chosen month. A cancelled order in that month is still excluded.
- Evidence: AC-001 in the ticket and PRD. Carry the exclusion into the query and its validation.
{/}`,
      [CRITIQUE]: `# Plan critique: Orders CSV export
{verdict}
**Verdict:** Pass

P01-T01 and P02-T01 cover the month and cancellation rule in AC-001. P01-T03 gives observable CSV checks for the header, accents and quoting. The endpoint depends on the export tasks in P01.
{/}`,
    },
    steps: [
      { title: 'Start from the ticket', target: 'crit', open: 'gitlab:issue',
        text: 'Start at GitLab issue #128. Its acceptance criteria say what Finance should get when they press Download.',
        more: 'The issue carries FR-001 from the PRD. Bring the issue and the requirement into Copilot Chat so the plan can trace back to both.' },
      { title: 'Research first', full: true, target: 'reuse', add: [RESEARCH], open: RESEARCH, link: skill,
        chat: [['you', '<code>/hve-core:rpi phase=research</code> Investigate how #128 can reuse existing order filters and CSV writers for FR-001.'],
          ['bot', 'Reuse the month query. The export needs a cancellation filter and a CSV writer.']],
        text: 'Research settles what you can reuse before you commit to an approach.',
        more: 'Attach these notes when you ask for the plan. You can start with Plan when local inspection answers the questions.' },
      { title: 'Challenge an assumption', full: true, target: 'boundary', add: [CHALLENGE], open: CHALLENGE, link: skill,
        chat: [['you', '<code>/hve-core:rpi phase=challenge</code> Challenge the assumption that #128 exports every matching order.'],
          ['bot', 'Focus on which rows belong in the download?'], ['you', 'Yes.'],
          ['bot', 'A March order was cancelled. Does it belong in the March file?'],
          ['you', 'Leave it out. AC-001 excludes cancelled orders.']],
        text: 'Challenge turns “matching” into a rule you can test. Confirm the scope, then answer with the ticket or PRD where you can.',
        more: 'Copilot records your answers and any evidence gaps. You can end the questions at any point and attach the notes to the plan request.' },
      { title: 'Ask for a plan', target: 'chatbox', open: PRD, input: planPrompt,
        text: 'Attach #128 and FR-001 in Copilot Chat. Ask for the plan and name the tests that are easy to miss.',
        more: '<code>phase=plan</code> stops after planning. If a material choice is still open, check the evidence and options before answering.' },
      { title: 'Read the plan', target: 'requirements', add: [PLAN], open: PLAN,
        chat: [['you', planPrompt], ['tool', 'Read <b>OrderRepository.cs</b> and <b>OrdersPage.razor</b>'],
          ['tool', 'Created <b>orders-csv-export-plan.md</b>'], ['bot', 'The plan maps FR-001 and AC-001 to the export, button and tests.']],
        text: 'Check FR-001 against the tasks and their validation. Read through <b>Out of scope</b> before you approve.',
        more: 'The plan lives under <code>.copilot-tracking/plans/</code>, so you can attach it in a fresh chat. PDF export and scheduled e-mail stay outside this ticket.' },
      { title: 'Critique the plan', full: true, target: 'verdict', add: [CRITIQUE], open: CRITIQUE, link: skill,
        chat: [['you', '<code>/hve-core:rpi phase=critique</code> Stress-test the attached #128 plan for missing FR-001 cases and unverifiable tests.'],
          ['bot', 'Pass. The tasks cover AC-001 and give observable CSV checks.']],
        text: 'A separate critique checks whether the plan can be implemented and verified. It writes its verdict to a review file.',
        more: 'Critique leaves the plan as written. If it finds a blocker, revise the plan and resolve the finding before approving.' },
      { title: 'Approve the plan', target: 'chatbox', open: PLAN,
        input: '/hve-core:rpi phase=implement Implement the attached approved #128 plan including FR-001 tests.',
        text: 'When you approve the plan, attach it and ask Copilot to implement it. If you want a change, ask for that first.',
        more: 'Your direct request starts implementation for a ready plan. This chapter ends with the request typed in chat.' },
    ],
  };
});
