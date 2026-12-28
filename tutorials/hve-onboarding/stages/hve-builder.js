// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const ORDERS = '.github/instructions/orders.instructions.md';
  const TEST = 'tests/Orders.Tests/OrderExportTests.cs';
  const REQUEST = 'Review the attached CSV export instructions for #128. ' +
    'Check applyTo coverage for the Orders source and tests, and whether the FR-001 test guidance is actionable.';

  return {
    id: 'hve-builder', label: 'Review instructions', role: 'Tech lead',
    branch: 'feature/128-orders-csv',
    theory: {
      title: 'Review instructions like code',
      text: [
        'An instruction can shape every change Copilot makes in matching files. Check where the rule loads and whether someone can tell when it has been followed.',
        'HVE Builder uses a fresh reviewer by default. Copilot checks the findings against the file and gives a verdict in chat.',
      ],
      flow: ['Instruction file', 'Fresh reviewer', 'Verified findings', 'Pass / Revise / Blocked'],
    },
    links: [['HVE Builder skill', 'docs/reference/skills/hve-builder.md']],
    files: [ORDERS, 'src/Orders/OrderExport.cs', TEST],
    docs: {
      [ORDERS]: { code: [
        ['', '---'],
        ['', 'description: Orders CSV export rules'],
        ['', '{ordersScope}'],
        ['', "applyTo: 'src/Orders/**/*.cs'"],
        ['', '{/}'],
        ['', '---'],
        ['', '# Orders CSV export'],
        ['', ''],
        ['', 'Write the columns in this order: date,customer,total.'],
        ['', 'Quote values that contain commas or quotes.'],
        ['', ''],
        ['', '## Tests'],
        ['', '- FR-001: test the export well.'],
      ] },
    },
    steps: [
      {
        title: 'The instruction file', open: ORDERS, target: 'ordersScope',
        text: 'This file gives Copilot rules for the Orders CSV export. <code>applyTo</code> controls which paths pick them up.',
        more: 'The rule should reach the source and xUnit tests for #128. The test guidance should say what proves FR-001.',
      },
      {
        title: 'Ask for a review', open: ORDERS, target: 'chatbox',
        input: '/hve-core:hve-builder mode=review ' + REQUEST,
        text: 'Attach the open file in Copilot Chat and name what to check.',
        more: '<code>mode=review</code> gives Copilot a read-only task. The fresh reviewer reads the file without the author’s rationale.',
      },
      {
        title: 'Read the verdict', open: ORDERS, target: 'ordersVerdict',
        chat: [
          ['you', '<code>/hve-core:hve-builder mode=review</code> ' + REQUEST + '<br>Attached: <code>' + ORDERS + '</code>'],
          ['bot', '<div data-hl="ordersVerdict"><b>Revise</b><br>Verified the fresh reviewer’s findings against <code>' + ORDERS + '</code>.' +
            '<p><b>Medium · Required · Context &amp; Load-Timing Discipline</b><br>' +
            'Line 3 matches <code>src/Orders/**/*.cs</code> and misses <code>' + TEST + '</code>. ' +
            'Add <code>tests/Orders.Tests/**/*.cs</code> to <code>applyTo</code>.</p>' +
            '<p><b>Medium · Required · Outcome, Signal &amp; Stop Rules</b><br>' +
            'The Tests section on line 11 says “test the export well” for FR-001. ' +
            'Use AC-001: select March and assert that the CSV contains only March orders and excludes cancelled orders.</p></div>'],
        ],
        text: 'Revise means required fixes remain. Each finding points to an exact place in the file and suggests a change.',
        more: 'The path check explains where the rule fails to load. The test finding explains which assertion would make the rule checkable.',
      },
      {
        title: 'Nothing was edited', open: ORDERS, target: 'ordersReviewClose',
        chat: [
          ['bot', '<div data-hl="ordersReviewClose"><p>I checked the glob against the source and test paths. ' +
            'Copilot activation and test execution were outside this review.</p>' +
            '<p>The review ends in chat. No edits or report file.</p>' +
            '<p><b>Next:</b> Update the scope and test rule, then rerun the review for those findings.</p></div>'],
        ],
        text: 'The review ends with findings in chat. You decide whether to make the suggested changes.',
        more: 'A follow-up review can check the same findings against the revised instruction file.',
      },
    ],
  };
});
