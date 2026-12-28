// cspell:ignore chatbox xunit
// All content is made up.
(window.STAGES ||= []).push(() => {
  const PRD = 'docs/project-planning/orders-export.md';
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const CHANGES = '.copilot-tracking/changes/2027-01-11/orders-csv-export-changes.md';
  const REVIEW = '.copilot-tracking/reviews/logs/2027-01-11/orders-csv-export-review.md';
  const REFINE = '.copilot-tracking/reviews/logs/2027-01-11/orders-csv-export-refinement.md';
  const STATE = '.copilot-tracking/rpi-sessions/2027-01-11/orders-csv-export/orders-csv-export-state.json';
  const EXPORT = 'src/Orders/OrderExport.cs';
  const TESTS = 'tests/Orders.Tests/OrderExportTests.cs';
  const PROMPT = '/hve-core:rpi phase=full review=review+refine Deliver #128 orders CSV export against attached FR-001 with tests.';
  const SKILL = ['RPI skill', 'docs/reference/skills/rpi.md'];

  return {
    id: 'full-rpi', label: 'The full RPI run', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Run the workflow from one request',
      text: ['A full RPI run carries the ticket through planning, implementation and review. You decide when Copilot pauses for your input.'],
      flow: ['Research\nif asked', 'Plan', 'Implement', 'Review', 'Refine\nif needed'],
      back: 'accepted fixes',
    },
    links: [['RPI workflow', 'docs/rpi/README.md'], SKILL],
    files: [PRD, 'src/Orders/OrderRepository.cs', 'src/Orders/OrdersPage.razor', 'src/Orders/OrderEndpoints.cs'],
    docs: {
      [PRD]: '# Monthly orders export\n- FR-001: Finance can download one chosen month of orders as CSV.\n- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.',
      [PLAN]: `# Orders CSV export (#128)
{tasks}
## FR-001 and AC-001
- P01-T01: Query the chosen month with \`OrderRepository.ForMonth(month)\` and exclude cancelled orders.
- P01-T02: Stream \`date,customer,total\` from \`OrderExport.cs\` as UTF-8 with BOM.
- P01-T03: Test filtering, empty exports, accents and CSV quoting.
- P02-T01: Wire Download beside the month picker in \`OrdersPage.razor\` to the endpoint in \`OrderEndpoints.cs\`.
{/}
## Out of scope
- PDF export and scheduled e-mail to Finance.`,
      [REVIEW]: `# Orders CSV export review
{finding}
## RV-001 (low)
FR-001: A customer name starting with \`=\` can be read as a formula when the CSV opens in Excel.
## Parent Decision Record
RD-001: Accept RV-001 and route it to Plan and Implement. The fix is in and the regression test passed.
{/}`,
    },
    steps: [
      { title: 'Ask for the whole run', target: 'chatbox', open: PRD, input: PROMPT,
        text: 'Attach the PRD so Copilot can trace the work on #128 back to FR-001.',
        more: '<code>phase=full</code> coordinates the run. <code>review=review+refine</code> requests acceptance review and a separate pass for simplifications.' },
      { title: 'Say how to work together', target: 'progression', open: PRD, link: SKILL,
        chat: [['you', `<code>${PROMPT}</code>`],
          ['bot', '<div data-hl="progression">How would you like us to work on this?<br>Handle it end to end<br>Keep going, but check with me<br>Plan with me<br>Work through each phase with me</div>']],
        text: 'Pick where you want to weigh in. You can also describe your own working style.',
        more: '“Handle it end to end” lets Copilot advance and make evidence-backed decisions. “Keep going, but check with me” keeps material decisions with you. “Plan with me” waits for your approval before implementation. “Work through each phase with me” waits for you at each phase.' },
      { title: 'Follow the files', target: 'tasks', open: PLAN, add: [STATE, PLAN],
        chat: [['you', 'Handle it end to end'],
          ['tool', 'Saved the run state in <code>.copilot-tracking/rpi-sessions/</code> and wrote the plan.'],
          ['bot', 'The PRD and code give me enough to plan the export. I’ll implement it and record the tests in the changes log.']],
        text: 'Open the plan to see how FR-001 becomes code and tests. The session file records where the run can resume.',
        more: 'Look under <code>.copilot-tracking/</code> for the plan, session state and the logs that appear as the work progresses.' },
      { title: 'It ends without commit or publish', target: 'finding', open: REVIEW,
        add: [EXPORT, TESTS, CHANGES, REVIEW, REFINE], newFiles: [EXPORT, TESTS],
        chat: [['tool', 'Wrote the changes, review and refinement logs.'],
          ['bot', 'Review found RV-001. I fixed it in a later Implement pass and verified the regression test. The changes are in your working tree.']],
        text: 'Read RV-001 to see what Review found and what the later Implement pass fixed. The run leaves the work local without a commit, push or publish.',
        more: 'Review records findings. Accepted fixes go back through Plan and Implement, with fresh validation for a local fix. Blockers and required human reviews still pause an automatic run.' },
    ],
  };
});
