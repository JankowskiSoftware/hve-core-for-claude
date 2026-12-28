// cspell:ignore chatbox readback
// All content is made up. The canvas is the real one, started by serve.mjs on the files in sample/.
// A canvas step targets an element of the canvas page by CSS selector; `do` brings the page to that state.
(window.STAGES ||= []).push(() => {
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const NOTE = 'Show a message when the month has no orders.';
  const added = { sel: '#steerBody', text: NOTE, hidden: true };
  const closeSteer = { click: '#steerClose', ifShown: true }; // the side panel covers the top bar on a narrow window
  const reset = [{ click: '#sendSheet [data-key="send-close"]', ifShown: true }, closeSteer];
  const answer = [...reset, { click: '[data-key="submit-plan.D1"]' }];
  const write = [...answer,
    { click: '[data-key="comment-P02"]', unless: '#composer-text' },
    { fill: '#composer-text', value: NOTE, unless: added }];
  const ready = [...write, { click: '[data-key="composer-submit"]:not(:disabled)' }, closeSteer];
  const review = [...ready, { click: '#sendBtn', unless: '#sendSheet[open]' }];
  const page = (step) => ({ canvas: true, open: 'canvas:', ...step });

  return {
    id: 'canvas', label: 'The canvas', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'A page about your task',
      text: ['The canvas shows the **plan file** as a page. You answer and comment there, then Copilot updates the plan.'],
      flow: ['Plan file', 'Canvas in the browser', 'You answer and comment', 'Copilot updates the plan'],
    },
    links: [['RPI Workflow canvas', 'docs/rpi/rpi-workflow-canvas.md'], ['Engineer guide', 'docs/hve-guide/roles/engineer.md']],
    files: [PLAN, 'src/Orders/OrdersPage.razor', 'README.md'],
    docs: { [PLAN]: '# RPI Plan: Export monthly orders as CSV\n\n**Bottom line:** a Download button saves the chosen month as CSV (FR-001).\n\n- [ ] P01 Export endpoint\n- [ ] P02 Download button' },
    steps: [
      { title: 'What a canvas is', target: 'chatbox', open: PLAN, input: '/rpi phase=plan issue #128',
        text: 'A canvas is a <b>page about your task</b>. You and Copilot work on the same plan there.',
        more: 'On the dev pod you open it in your <b>web browser</b>, next to VS Code. It is the plan file, shown as a page.' },
      page({ title: 'Where the work is', target: '#phaseRail', do: reset,
        text: 'This is the real canvas. The top line shows the phase: <b>Plan, Implement, Review</b>.',
        more: 'Research is optional. The number says how many items wait for you. You can click around in the page.' }),
      page({ title: 'Read the plan', target: '#row-plan-summary', do: reset,
        text: 'Start with the <b>bottom line</b>: what will be done, and whether it is ready.',
        more: 'Here it is not ready yet, because one question is open.' }),
      page({ title: 'See the tasks', target: '#row-P01', do: reset,
        text: 'The work is split into parts and tasks. Each names the requirement it covers.',
        more: 'Open a task to see its goal. FR-001 is the requirement from the BRD.' }),
      page({ title: 'Answer a question', target: '[id="card-plan.D1"]', do: reset,
        text: 'When Copilot needs a choice, pick one and press <b>Answer</b>. It marks the one it recommends.',
        more: 'You can also write your own answer. Nothing is sent yet.' }),
      page({ title: 'Add a comment', target: '#composer-text', do: write,
        text: '<b>Comment</b> on any part, then type a question or a wish. We answered the question and typed one for you.',
        more: 'The comment keeps the part it belongs to, here the download button.' }),
      page({ title: 'Review and send', target: '#sendBtn', do: ready,
        text: 'Your answer and comment wait until you press <b>Review and send</b>.',
        more: 'The canvas never changes files itself. Copilot does, after you send.' }),
      page({ title: 'Send it', target: ['[data-key="send-confirm"]', '#sendSheet'].join(', '), do: review,
        text: 'Check the list, then <b>Send now</b>.',
        more: '<b>Queue</b> waits for Copilot\'s next checkpoint instead.' }),
      { title: 'Copilot reads it back', target: 'readback', open: PLAN,
        chat: [['you', 'RPI canvas: 1 answer, 1 comment'], ['bot', '<span data-hl="readback">I understood: the order date decides the month, and an empty month shows a message. Updating the plan.</span>']],
        text: 'Back in VS Code, it says what it understood. If that is wrong, correct it.',
        more: 'In the canvas, each item then moves to Feedback history.' },
    ],
  };
});
