// All content is made up.
// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const PRD = 'docs/project-planning/orders-export.md';
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const EXPORT_TESTS = 'tests/Orders.Tests/OrderExportTests.cs';
  const ENDPOINT_TESTS = 'tests/Orders.Tests/OrderEndpointsTests.cs';
  const PROMPT = '/hve-core:rpi phase=plan critique=skip Plan regression tests for #128 FR-001 using the existing export suite. Cover mixed statuses and an empty month. Include validation commands.';

  return {
    id: 'test-tasks', label: 'Test tasks in a plan', role: 'Tester', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Tests become plan tasks',
      text: [
        'A regression test protects behavior people rely on. For FR-001, the criteria say which orders belong in the download and what Finance sees when the month is empty.',
        'RPI planning reads the criteria, code and existing tests. It writes tasks and validation commands that a developer implements later.',
      ],
      flow: ['Existing tests\nWhat they cover', 'Plan tasks\nFR-001 test work', 'Validation commands\nHow to check', 'Implement\nA developer, later'],
    },
    links: [['rpi skill', 'docs/reference/skills/rpi.md']],
    files: [PRD, EXPORT_TESTS, ENDPOINT_TESTS, 'src/Orders/OrderExport.cs', 'src/Orders/OrderEndpoints.cs', 'src/Orders/OrdersPage.razor'],
    docs: {
      [PRD]: `# Export monthly orders as CSV
## Requirement
- FR-001: Finance can download one chosen month of orders as CSV.
## Acceptance Criteria
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
- AC-002: Given a month with no orders, When Finance presses Download, Then the page says 'No orders in this month' and no file downloads.`,
      [PLAN]: `# RPI Plan: Export monthly orders as CSV
## Task Metadata
- Task slug: orders-csv-export
- Plan date: 2027-01-11
## Executive Summary
- Add regression coverage for FR-001 to the existing export suite.
## Phase Checklist
### [ ] P01: Export endpoint
**Changes in the map:** Order query, CSV writer and export tests.
- [ ] P01-T01: Query one month
- [ ] P01-T02: Write the CSV
{test_task}
- [ ] **P01-T03: Tests for FR-001**
**Goals:** Cover mixed statuses and an empty month.
**Requirements:** FR-001, AC-001 and AC-002 in \`${PRD}\`.
**Details:**
- In \`${EXPORT_TESTS}\`, extend \`WriteCsv_CancelledOrder_IsLeftOut\` with active and cancelled March orders and an order from another month. Expect only the active March orders.
- Keep \`WriteCsv_EmptyMonth_WritesHeaderOnly\` to check the empty writer output.
- In \`${ENDPOINT_TESTS}\`, add \`Download_EmptyMonth_ReturnsNoFile\` to check that the empty response carries no download and lets the page show “No orders in this month”.
**References:** \`OrderExport.cs\`, \`OrderEndpoints.cs\` and \`OrdersPage.razor\`.
**Dependencies:** P01-T01 and P01-T02. The page task P02-T01 uses the empty response to show the message.
{/}
### [ ] P02: Download button
**Dependencies:** P01.
- [ ] P02-T01: Add Download next to the month picker
## User Decisions and Requirements
- D1: The order date decides the month.
- D2: Check an empty month at the CSV writer and at the endpoint.
## Planning Readiness and Next Step
- Ready for a separate implementation run.
**Validation:** \`dotnet test tests/Orders.Tests\`
### Critique Disposition
- Skipped at the user's request (\`critique=skip\`).`,
    },
    steps: [
      { title: 'Ask for test tasks', target: 'chatbox', open: PRD, input: PROMPT,
        text: 'Start with what the export must do. Give Copilot Chat the issue, FR-001 and the cases you want to cover.',
        more: '<code>phase=plan</code> asks RPI to turn those cases into work for the existing test suite.' },
      { title: 'Answer about the empty month', target: 'empty_question', open: PRD,
        input: 'Both. Keep WriteCsv_EmptyMonth_WritesHeaderOnly for the writer. At the endpoint, check that no file downloads so the page can say “No orders in this month”.',
        chat: [
          ['you', PROMPT],
          ['tool', `Read <code>${PRD}</code>, <code>${EXPORT_TESTS}</code>, <code>${ENDPOINT_TESTS}</code> and the export code.`],
          ['bot', '<span data-hl="empty_question">Should the empty-month test cover the CSV writer, the endpoint, or both?</span>'],
        ],
        text: 'RPI asks where the empty month is tested. Answer <b>both</b>: the writer produces a header, and the endpoint must return no file.',
        more: 'Keep <code>WriteCsv_EmptyMonth_WritesHeaderOnly</code> for the writer. Test the endpoint’s empty response so the page can say “No orders in this month”.' },
      { title: 'Read the tasks', target: 'test_task', open: PLAN, add: [PLAN],
        chat: [
          ['you', 'Both. Keep WriteCsv_EmptyMonth_WritesHeaderOnly for the writer. At the endpoint, check that no file downloads so the page can say “No orders in this month”.'],
          ['tool', `Saved <code>${PLAN}</code>.`],
        ],
        text: 'Read P01-T03 to see how FR-001 turns into test work.',
        more: 'The task names the existing tests to use, the endpoint case to add and the work it depends on.' },
      { title: 'No test ran yet', target: 'plan_stop', open: PLAN,
        chat: [
          ['bot', '<span data-hl="plan_stop">P01-T03 is ready. Test code and test runs belong to implementation.</span>'],
        ],
        text: 'Planning stops here. The plan names <code>dotnet test tests/Orders.Tests</code> to run later; nothing was written or run.',
        more: `<code>critique=skip</code> left out the independent review of the plan. To continue, a developer starts <code>/hve-core:rpi phase=implement</code> with <code>${PLAN}</code>.` },
    ],
  };
});
