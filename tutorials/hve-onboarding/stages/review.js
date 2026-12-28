// cspell:ignore chatbox
// All content is made up.
(window.STAGES ||= []).push(() => {
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const CHANGES = '.copilot-tracking/changes/2027-01-11/orders-csv-export-changes.md';
  const REVIEW = '.copilot-tracking/reviews/logs/2027-01-11/orders-csv-export-review.md';
  const CODE = 'src/Orders/OrderExport.cs';
  const prompt = '/hve-core:rpi phase=review Check the #128 diff and changes log against the plan and FR-001. Verify CSV escaping tests.';
  const decision = 'Use the suggested action. Fix RV-001 in a later Implement run so Excel keeps customer names as text.';

  return {
    id: 'review', label: 'Review against the plan', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Check the work against what was agreed',
      text: [
        'A fresh reviewer compares the diff and test evidence with the plan and the requirement it serves. Passing tests tell you which cases were checked. The review looks for gaps between those checks and what people need.',
        'Review writes a log with findings and suggested next actions. You decide what to do with each finding.',
      ],
      flow: [['Plan', 'Changes', 'Code'], 'Reviewer', 'Findings', 'You decide'],
    },
    links: [['rpi skill', 'docs/reference/skills/rpi.md'], ['Engineer guide', 'docs/hve-guide/roles/engineer.md'],
      ['Tech Lead guide', 'docs/hve-guide/roles/tech-lead.md']],
    files: [PLAN, CHANGES, CODE],
    docs: {
      [PLAN]: `# RPI Plan: Orders CSV export
## Requirements
- FR-001: Finance can download one chosen month of orders as CSV.
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
## Tasks
- P01-T01 Reuse \`ForMonth(month)\` in \`OrderRepository.cs\` and exclude cancelled orders.
- P01-T02 Add \`OrderExport.cs\`. Stream UTF-8 with BOM, using columns \`date,customer,total\` and quoting values with commas or quotes.
- P01-T03 Test cancelled orders, a header-only empty month, accents, and quoting commas and quotes in \`tests/Orders.Tests/OrderExportTests.cs\`.
- P02-T01 Add Download next to the month picker in \`OrdersPage.razor\` and connect it to the CSV endpoint in \`OrderEndpoints.cs\`.
## Out of scope
- PDF export
- Scheduled e-mail to Finance`,
      [CHANGES]: `# Changes: Orders CSV export
## Completed work
- P01-T01 Reused \`ForMonth(month)\` and filtered cancelled orders in \`OrderExport.cs\`.
- P01-T02 Streamed CSV rows with a UTF-8 BOM for Excel.
- P01-T03 Passed \`dotnet test tests/Orders.Tests\`.
- P02-T01 Wired Download to the CSV endpoint. A March download contained only non-cancelled March orders.
## Follow-Up Items
- AC-002 adds an empty-month message and replaces the download for that case. Update the plan and validate the page behavior in a later run.`,
      [CODE]: { code: [
        ['add', 'public async Task WriteCsv(Month month, Stream output)'], ['add', '{'],
        ['add', '    var orders = (await repo.ForMonth(month)).Where(o => !o.Cancelled);  // FR-001, AC-001'],
        ['add', '    await using var w = new StreamWriter(output, Utf8WithBom, leaveOpen: true);'],
        ['add', '    await w.WriteLineAsync("date,customer,total");'],
        ['add', '    foreach (var o in orders)'], ['add', '        await w.WriteLineAsync(Row(o));'], ['add', '}'],
      ] },
      [REVIEW]: `# Review: Orders CSV export
{verdict}
## Executive Summary
- **Review execution:** Complete
- **Assessed outcome:** Defects found in CSV escaping.
- **Acceptance evidence:** The March download supports FR-001 and AC-001. The cancellation, header-only, accent and quoting tests passed.
- **Coverage limit:** The empty-month test checks the CSV header. The AC-002 page message is already tracked in the changes log.
{/}
{finding}
## Findings and Proposed Routes
### RV-001 [Low]: Excel can read a customer name as a formula
- **Scope:** P01-T02 and the Excel export constraint.
- **Expected:** Excel displays customer names as text.
- **Observed:** The row formatter used by \`OrderExport.cs\` leaves a leading \`=\` unescaped. The passing quoting test checks commas and quotes.
- **Proposed route:** Implement. Preserve the name as text in Excel and add a regression test for the leading character.
{/}
{decision}
## Parent Decision Record
### Current Disposition
- **Final outcome:** Defects found. RV-001 remains open until the fix and regression test pass.
- **Next action:** Later Implement run for RV-001 (RD-001).
### Decision History
| Event | Finding | Source | Status | Destination |
| RD-001 | RV-001 | User | Accepted | Implement |
- **Reason:** Keep customer names as text when Finance opens the CSV in Excel.
{/}`,
    },
    steps: [
      { title: 'Ask for a review', target: 'chatbox', open: PLAN, input: prompt,
        text: 'Start a review in Copilot Chat and point it to the plan, diff and changes log. Name FR-001 so the reviewer can check what Finance needs.',
        more: '<code>phase=review</code> bounds the work to review. A fresh reviewer compares behavior and validation with the plan and checks cited business sources when available.' },
      { title: 'Read the verdict', target: 'verdict', open: REVIEW, add: [REVIEW],
        chat: [['you', prompt], ['tool', 'A fresh reviewer compared the plan, changes log and diff.'],
          ['tool', 'Created <b>orders-csv-export-review.md</b>.']],
        text: 'The comparison is complete, and the log reports a CSV escaping defect. Check which parts of FR-001 and AC-001 the evidence covers.',
        more: 'Execution tells you whether the review ran. The assessed outcome tells you what the reviewer found.' },
      { title: 'Read the finding', target: 'finding', open: REVIEW,
        text: 'RV-001 is low severity. Excel can treat a customer name that starts with <code>=</code> as a formula.',
        more: 'The existing quoting test covers commas and quotes. The reviewer proposes a separate test for the leading character so the fix has a checkable result.' },
      { title: 'Decide', target: 'chatbox', open: REVIEW, input: decision,
        chat: [['bot', 'For RV-001, use the suggested action, gather more information, skip this item, or finish review decisions. You can also give a different route.']],
        text: 'Accept the suggested route to put the fix in a later Implement run. Ask for more evidence if you need it to decide.',
        more: 'Skipping preserves the finding as unresolved. Use your own words if you want to send the work somewhere else.' },
      { title: 'The decision is recorded', target: 'decision', open: REVIEW,
        chat: [['you', decision], ['tool', 'Recorded RD-001 in <b>orders-csv-export-review.md</b>.'],
          ['bot', 'Next step: <code>/hve-core:rpi phase=implement</code> Fix RV-001 from the review log and add the regression test.']],
        text: 'RD-001 records your acceptance and the next action. Review stops after saving the decision.',
        more: 'Use the log to scope the later Implement run. Check the fix and its regression test before closing RV-001.' },
    ],
  };
});
