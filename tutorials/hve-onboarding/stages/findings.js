// All content is made up.
// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const TEST = 'tests/Orders.Tests/OrderExportTests.cs';
  const REVIEW = '.copilot-tracking/reviews/logs/2027-01-11/orders-csv-export-review.md';
  const reply = 'Route the #128 FR-001 test gap to implementation. Ask for a regression test that checks the empty month message.';

  return {
    id: 'findings',
    label: 'Decide on findings',
    role: 'Tester',
    branch: 'feature/128-orders-csv',
    theory: {
      title: 'Decide what happens next',
      text: [
        'Every finding gets your decision. For FR-001, the review finds a gap in test coverage. Finance should see “No orders in this month” with no download, and the tests leave that behavior unproven.',
        'In Copilot Chat, `/hve-core:rpi phase=review` suggests a route and asks you to decide. The review log saves your decision so the Orders team knows what to do next.',
      ],
      flow: [
        'Finding\nWhat needs work',
        'Your decision\nChoose a route',
        ['Implement\nAddress a defect', 'Plan\nWork out a change', 'Research\nGather evidence', 'Follow-up\nTrack later work'],
      ],
    },
    links: [['rpi skill', 'docs/reference/skills/rpi.md']],
    files: [TEST, REVIEW],
    docs: {
      [TEST]: { code: [
        ['', '// FR-001'],
        ['', '[Fact]'],
        ['', 'public async Task WriteCsv_EmptyMonth_WritesHeaderOnly()'],
        ['', '{'],
        ['', '    using var output = new MemoryStream();'],
        ['', '    await export.WriteCsv(emptyMonth, output);'],
        ['', '    output.Position = 0;'],
        ['', '    using var reader = new StreamReader(output);'],
        ['', '    Assert.Equal("date,customer,total", await reader.ReadLineAsync());'],
        ['', '    Assert.Null(await reader.ReadLineAsync());'],
        ['', '}'],
      ] },
      [REVIEW]: `# Review: Orders CSV export (#128)
## Executive Summary
- Review execution: **Complete**
- Assessed outcome: **Defects found**
- The empty-month behavior for FR-001 still needs test evidence.
## Findings and Proposed Routes
- **RV-001 [Low]**: A customer name starting with \`=\` was unescaped. Proposed route: implement.
- **RV-002 [Medium]**: \`WriteCsv_EmptyMonth_WritesHeaderOnly\` covers the CSV writer. AC-002 needs a test for “No orders in this month” and no download. Proposed route: implement.
## Parent Decision Record
{decisions}
### Current Disposition
- **RV-001 / RD-001**: Accepted for implementation. Fixed in a later run, which added \`WriteCsv_FormulaName_IsEscaped\`. Closed.
- **RV-002 / RD-002**: Accepted for implementation. The Orders team should add a regression test for the AC-002 message and no download.
{/}
### Decision History
| Decision | Finding | Status | Route |
| RD-001 | RV-001 | Accepted | Implement |
| RD-002 | RV-002 | Accepted | Implement |`,
    },
    steps: [
      {
        title: 'Read the finding',
        text: 'AC-002 describes what Finance should see. The existing test checks only what the CSV writer puts in the file.',
        more: 'AC-002 was added after the PRD was approved. Read the test beside the finding. It checks for a CSV header and no rows. The page message and absence of a download still need test evidence.',
        open: TEST,
        target: 'choices',
        chat: [
          ['you', '<code>/hve-core:rpi phase=review</code> Review the delivered orders CSV export for #128 against its plan and changes record. Check the test evidence for FR-001.'],
          ['bot', '<b>RV-002 [Medium]</b> No test proves that AC-002 shows “No orders in this month” and skips the download.<br><br><div data-hl="choices">What should happen with RV-002?<br><b>Use suggested action</b> (implement)<br>Gather more information<br>Skip this item<br>Finish review decisions<br>Or type a reply.</div>'],
        ],
      },
      {
        title: 'Send the gap to implementation',
        text: 'Your reply decides where the finding goes. Ask for a regression test so the team can check what Finance sees.',
        more: '<b>Gather more information</b> asks for evidence before deciding. <b>Skip this item</b> keeps the finding and declines the route. <b>Finish review decisions</b> defers the remaining decisions. <b>Answered in the canvas</b> picks up your answer when the session canvas is open.',
        open: TEST,
        target: 'chatbox',
        input: reply,
      },
      {
        title: 'The decision is recorded',
        text: 'RD-002 records your choice for RV-002. The Orders team can see what to test.',
        more: 'Current Disposition shows where each finding stands. Decision History keeps the routes you accepted, including RD-001 for the earlier escaping fix.',
        open: REVIEW,
        target: 'decisions',
        chat: [
          ['you', reply],
          ['tool', 'Updated <b>orders-csv-export-review.md</b>'],
        ],
      },
      {
        title: 'Review changes no code',
        text: 'Review suggests a separate implementation run, then stops. Your decision is saved in the log.',
        more: 'HVE Core does not run tests or file defects here. The regression test is work for the implementation run.',
        open: REVIEW,
        target: 'chatbox',
        input: '/hve-core:rpi phase=implement',
        chat: [
          ['bot', 'Saved RD-002 for RV-002. When you are ready to address the test gap, start a separate run with <code>/hve-core:rpi phase=implement</code>.'],
        ],
      },
    ],
  };
});
