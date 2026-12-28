// cspell:ignore chatbox readback
// All content is made up. The canvas is the real one, started by serve.mjs on the files in sample/.
// A canvas step targets an element of the canvas page by CSS selector; `do` brings the page to that state.
(window.STAGES ||= []).push(() => {
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const NOTE = 'Show a message when the month has no orders.';
  const added = { sel: '#steerBody', text: NOTE, hidden: true };
  const closeSteer = { click: '#steerClose', ifShown: true }; // the side panel covers the top bar on a narrow window
  const reset = [{ click: '#sendSheet [data-key="send-close"]', ifShown: true }, closeSteer];
  // An answered question folds its row; open it so the card stays on screen.
  const unfold = { click: '[data-key="row-toggle-plan-decisions"][aria-expanded="false"]', ifShown: true };
  const answer = [...reset, { click: '[data-key="submit-plan.D1"]' }];
  const write = [...answer,
    { click: '[data-key="comment-P02"]', unless: '#composer-text' },
    { fill: '#composer-text', value: NOTE, unless: added }];
  const ready = [...write, { click: '[data-key="composer-submit"]:not(:disabled)' }, closeSteer];
  const review = [...ready, { click: '#sendBtn', unless: '#sendSheet[open]' }];
  const page = (step) => ({ canvas: true, open: 'canvas:', ...step });
  const PRD = 'docs/project-planning/orders-export.md';
  const prd = `# Monthly orders export
## Functional requirements
- **FR-001:** Finance can download one chosen month of orders as CSV.
## Acceptance criteria
- **AC-001:** Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
{empty_month}
- **AC-002:** Given a month with no orders, When Finance presses Download, Then the page says 'No orders in this month' and no file downloads.
{/}`;

  return {
    id: 'canvas', label: 'The canvas', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Work through a plan in the canvas',
      text: ['The canvas shows the **plan file** in your browser. You answer questions and comment where they apply, then Copilot uses your feedback to update the plan.'],
      flow: ['Plan file', 'Canvas in the browser', 'You answer and comment', 'Copilot updates the plan'],
    },
    links: [['RPI Workflow canvas', 'docs/rpi/rpi-workflow-canvas.md'], ['Engineer guide', 'docs/hve-guide/roles/engineer.md']],
    files: [PLAN, PRD, 'src/Orders/OrdersPage.razor', 'README.md'],
    docs: {
      [PLAN]: '# RPI Plan: Export monthly orders as CSV\n\n**Bottom line:** a Download button saves the chosen month as CSV (FR-001).\n\n- [ ] P01 Export endpoint\n- [ ] P02 Download button',
      [PRD]: prd,
    },
    steps: [
      { title: 'What a canvas is', target: 'chatbox', open: PLAN, input: '/hve-core:rpi Plan and implement orders CSV export #128 in manual mode. Show the RPI Workflow canvas and stop after implementation.',
        text: 'Ask Copilot to plan and implement the ticket in one session so you can follow the work in the canvas.',
        more: 'Open the <b>RPI Workflow canvas</b> when offered. If it is unavailable, you can continue in Copilot Chat.' },
      page({ title: 'Where the work is', target: '#phaseRail', do: reset,
        text: 'The phase bar shows where the work is. This ticket is in <b>Plan</b>.',
        more: 'Use the bar to follow progress as Copilot moves through the requested phases.' }),
      page({ title: 'Read the plan', target: '#row-plan-summary', do: reset,
        text: 'Read the <b>bottom line</b> to see what Finance will get. Then check what the plan still needs.',
        more: 'The plan is waiting for you to choose which date counts for the export.' }),
      page({ title: 'See the tasks', target: '#row-P01', do: reset,
        text: 'Open a task to see what it changes and which requirement it covers.',
        more: 'The export tasks trace back to FR-001, the monthly CSV download from the BRD.' }),
      page({ title: 'Answer a question', target: '[id="card-plan.D1"]', do: [...reset, unfold],
        text: 'Choose which date puts an order in a month, then press <b>Answer</b>.',
        more: 'The sample recommends the order date. You can also write your own answer. A question you already answered shows <b>Edit answer</b>.' }),
      page({ title: 'Add a comment', target: '#composer-text', do: write,
        text: 'Use <b>Comment</b> on the Download button phase to ask for a message when the month has no orders. We answered the question and typed the comment for you.',
        more: 'The comment stays attached to that phase so Copilot can see where the question came up.' }),
      page({ title: 'Review and send', target: '#sendBtn', do: ready,
        text: 'Open <b>Review and send</b> to check your answer and comment together.',
        more: 'Both items stay pending until you choose how to send them to Copilot.' }),
      page({ title: 'Send it', target: ['[data-key="send-confirm"]', '#sendSheet'].join(', '), do: review,
        text: 'Choose <b>Send now</b> to pass the feedback to Copilot.',
        more: '<b>Queue</b> holds it for the next checkpoint.' }),
      { title: 'Copilot reads it back', target: 'readback', open: PLAN,
        chat: [['you', 'Feedback sent from the RPI Workflow canvas.'],
          ['bot', '<span data-hl="readback">I’ll update the plan to use the order date. The PRD leaves the empty-month behavior open. Please take that request to the business analyst.</span>']],
        text: 'Check Copilot’s readback in VS Code. The answer resolves a plan question, and the comment raises a scope decision.',
        more: 'Once Copilot records its readback, you can see it in <b>Feedback history</b> in the canvas.' },
      { title: 'A gap goes back to the PRD', target: 'empty_month', open: PRD,
        text: 'The developer takes the empty-month request to the business analyst, who adds <b>AC-002</b> to the PRD.',
        more: 'Use the updated PRD to revise the plan. In manual mode, explicitly approve the revised plan in this session’s chat or canvas before implementation starts.' },
    ],
  };
});
