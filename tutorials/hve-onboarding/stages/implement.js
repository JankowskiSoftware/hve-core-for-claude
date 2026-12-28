// cspell:ignore chatbox
// All content is made up.
// The one OrderExport.cs that implement, review, mr, code-review and doc-drift show; `fixed` adds the RV-001 fix.
window.orderExport = (fixed) => String.raw`public async Task WriteCsv(Month month, Stream output)
{
    var orders = (await repo.ForMonth(month, default)).Where(o => !o.Cancelled);  // FR-001, AC-001
    await using var w = new StreamWriter(output, Utf8WithBom, leaveOpen: true);
    await w.WriteLineAsync("date,customer,total");
    foreach (var o in orders)
        await w.WriteLineAsync(Row(o));
}

private static string Row(Order o) =>
    $"{o.Date:yyyy-MM-dd},{Quote(${fixed ? 'KeepAsText(o.Customer)' : 'o.Customer'})},{o.Total}";

private static string Quote(string value) =>
    value.Contains(',') || value.Contains('"') ? $"\"{value.Replace("\"", "\"\"")}\"" : value;${fixed ? `

private static string KeepAsText(string value) =>
    value is ['=' or '+' or '-' or '@', ..] ? "'" + value : value;` : ''}`.split('\n').map((line) => ['add', line]);
(window.STAGES ||= []).push(() => {
  const PRD = 'docs/project-planning/orders-export.md';
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const CHANGES = '.copilot-tracking/changes/2027-01-11/orders-csv-export-changes.md';
  const REFINE = '.copilot-tracking/reviews/logs/2027-01-11/orders-csv-export-refinement.md';
  const CODE = 'src/Orders/OrderExport.cs';
  const TESTS = 'tests/Orders.Tests/OrderExportTests.cs';
  const skill = ['rpi skill', 'docs/reference/skills/rpi.md'];
  const prompt = '/hve-core:rpi phase=implement Implement the attached approved #128 plan including FR-001 tests.';

  return {
    id: 'implement', label: 'Implement the plan', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Build from the approved plan',
      text: ['Work through the approved tasks in dependency order. The plan shows what is complete, and the changes log records what changed and how it was checked.'],
      flow: ['Approved plan', 'Edit', 'Test', 'Changes log'],
    },
    links: [['RPI', 'docs/rpi/README.md'], skill],
    files: [PLAN, PRD, 'src/Orders/OrderRepository.cs', 'src/Orders/OrdersPage.razor', 'src/Orders/OrderEndpoints.cs'],
    docs: {
      [PRD]: `# Monthly orders export
## Requirements
- FR-001: Finance can download one chosen month of orders as CSV.
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
- AC-002: Given a month with no orders, When Finance presses Download, Then the page says 'No orders in this month' and no file downloads.
- CON-001: The CSV opens in Excel without extra steps (UTF-8 with BOM).
- NFR-001: Stream the CSV for large months.`,
      [PLAN]: `# RPI Plan: Orders CSV export
## Executive Summary
**Bottom line:** a Download button on the Orders page saves the chosen month as CSV (FR-001).
## Phase Checklist
**[x] P01 · CSV export**
- [x] P01-T01 Reuse \`ForMonth(month)\` in \`OrderRepository.cs\` and exclude cancelled orders (AC-001).
- [x] P01-T02 Add \`OrderExport.cs\` with \`public async Task WriteCsv(Month month, Stream output)\`. Stream UTF-8 with BOM, using columns \`date,customer,total\` and quoting values with commas or quotes.
- [x] P01-T03 Add tests in \`tests/Orders.Tests/OrderExportTests.cs\` for cancelled orders, a header-only empty month, accents, and quoting commas and quotes.
**[x] P02 · Download button**
- [x] P02-T01 Add Download next to the month picker in \`OrdersPage.razor\` and connect it to the CSV endpoint in \`OrderEndpoints.cs\`. Check that selecting March downloads only non-cancelled March orders.
## Requirements
- FR-001: Finance can download one chosen month of orders as CSV.
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
## Risks
- A large month could be slow. Write each CSV row to the output stream.
## Out of scope
- PDF export
- Scheduled e-mail to Finance`,
      [CODE]: { code: window.orderExport(false) },
      [TESTS]: { code: [
        ['', '// Test names from OrderExportTests.cs'],
        ['add', '[Fact] public async Task WriteCsv_CancelledOrder_IsLeftOut()'],
        ['add', '[Fact] public async Task WriteCsv_EmptyMonth_WritesHeaderOnly()'],
        ['add', '[Fact] public async Task WriteCsv_AccentedName_KeepsAccents()'],
        ['add', '[Fact] public async Task WriteCsv_CommaAndQuote_AreQuoted()'],
      ] },
      [CHANGES]: `# Changes: Orders CSV export
{completion}
## Completed work
### P01-T01 · Month query
- Reused \`OrderRepository.cs\` and filtered cancelled orders in \`OrderExport.cs\`. The cancellation test passed.
### P01-T02 · CSV writer
- Added \`OrderExport.cs\` to stream rows with a UTF-8 BOM for Excel. The header, accent and quoting tests passed.
### P01-T03 · Export tests
- Added \`OrderExportTests.cs\`. \`dotnet test tests/Orders.Tests\` passed.
### P02-T01 · Download button
- Wired the month picker and Download in \`OrdersPage.razor\` to \`OrderEndpoints.cs\`. A March download contained only non-cancelled March orders.
{/}
## Follow-Up Items
- AC-002 adds an empty-month message and replaces the download for that case. Update the plan and validate the page behavior in a later run.`,
      [REFINE]: `# Refinement: Orders CSV export
{refinement}
## Outcome
**Clean** for the inspected scope. The export has a shared row formatter, and the CSV tests cover distinct behavior.
{/}`,
    },
    steps: [
      { title: 'Ask to implement', target: 'chatbox', open: PRD, input: prompt,
        text: 'Attach the approved plan in Copilot Chat so the edits follow the scope you agreed on. Ask Copilot to implement it.',
        more: 'A direct request is enough for a ready plan. If new information calls for a significant change, Copilot pauses the affected work for your decision.' },
      { title: 'Check the diff', target: 'diff', open: CODE, add: [CODE], newFiles: [CODE],
        chat: [['you', prompt], ['tool', 'Reused the month query, added <b>OrderExport.cs</b>, and connected the Download button.']],
        text: 'Read the diff like a colleague’s. Check that the selected month drives the query and cancelled orders stay out.',
        more: 'The writer sends rows to the output stream as it formats them. The UTF-8 BOM helps Excel preserve accented names.' },
      { title: 'Check the tests', target: 'diff', open: TESTS, add: [TESTS], newFiles: [TESTS],
        chat: [['tool', 'Ran <code>dotnet test tests/Orders.Tests</code>. All CSV tests passed.']],
        text: 'Check what the passing tests prove. The empty-month test expects a CSV with just the header.',
        more: 'AC-002 calls for a page message and no download. That behavior still needs its own check.' },
      { title: 'Read the changes log', target: 'completion', open: CHANGES, add: [CHANGES],
        chat: [['tool', 'Checked the completed task markers in the plan and saved <b>orders-csv-export-changes.md</b>.'],
          ['bot', 'The approved plan is complete. AC-002 is recorded for follow-up.']],
        text: 'Match the work and validation in the changes log to the checked tasks in the plan.',
        more: 'Task markers record completed work. The log gives a fresh reviewer the evidence and keeps AC-002 visible for a later plan update.' },
      { title: 'Refine for leftovers', full: true, target: 'refinement', open: REFINE, add: [REFINE], link: skill,
        chat: [['you', '/hve-core:rpi phase=refine Look for redundant CSV formatting and duplicated tests in #128.'],
          ['tool', 'Saved <b>orders-csv-export-refinement.md</b>.']],
        text: 'Use Refine to look for code you can remove or simplify. Read its findings before deciding what to change.',
        more: 'Refine writes the refinement log and leaves source files alone. Route any accepted fix to Implement or any broader redesign to Plan.' },
    ],
  };
});
