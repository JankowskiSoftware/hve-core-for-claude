// cspell:ignore chatbox sendnow readback
// All content is made up; the canvas pictures are the sample session from the HVE Core docs.
(window.STAGES ||= []).push(() => {
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-export-plan.instructions.md';
  // Targets are [x, y, width, height] in picture pixels.
  // shortcut: coordinates follow the current pictures; redo them when the docs screenshots are retaken.
  const plan = {
    img: 'img/plan-full-light.webp', size: [2880, 2360],
    spots: { rail: [950, 6, 1180, 88], summary: [50, 250, 1600, 230], decision: [1630, 1140, 490, 700], steer: [2230, 990, 630, 480], send: [2115, 16, 295, 66] },
  };
  const send = { img: 'img/review-and-send.webp', size: [1040, 1624], width: 460, spots: { sendnow: [36, 1488, 224, 96] } };

  return {
    id: 'canvas', label: 'The canvas', role: 'Developer', branch: 'feature/128-orders-csv',
    files: [PLAN, 'src/Orders/OrdersPage.razor', 'README.md'],
    docs: { [PLAN]: '# Plan: export monthly orders\n\n- [ ] Write the CSV export\n- [ ] Add the button on the Orders page', 'canvas:plan': plan, 'canvas:send': send },
    steps: [
      { title: 'What a canvas is', target: 'chatbox', open: PLAN, input: '/rpi phase=full #128',
        text: 'A canvas is a <b>page about your task</b>. You and Copilot work on the same plan there.',
        more: 'On the dev pod you open it in your <b>web browser</b>, next to VS Code.' },
      { title: 'Where the work is', target: 'rail', open: 'canvas:plan',
        text: 'The top line shows the phase: <b>Plan, Implement, Review</b>.',
        more: 'The dotted steps are optional: Research, Challenge, Critique, Refine. This picture is a sample task from the HVE Core docs.' },
      { title: 'Read the plan', target: 'summary', open: 'canvas:plan',
        text: 'Start with the <b>bottom line</b>: what will be done, and whether it is ready.',
        more: 'Tasks sit below it. Open one to see its goal and the requirements it covers.' },
      { title: 'Answer a question', target: 'decision', open: 'canvas:plan',
        text: 'When Copilot needs a choice, pick one. It marks the one it <b>recommends</b>.',
        more: 'You can also write your own answer. Nothing is sent yet.' },
      { title: 'Add a comment', target: 'steer', open: 'canvas:plan',
        text: 'Type a question or a wish here. No need to explain in chat which part you mean.',
        more: 'Hover over a line in the plan to comment on just that line.' },
      { title: 'Review and send', target: 'send', open: 'canvas:plan',
        text: 'Your answers wait until you press <b>Review and send</b>.',
        more: 'The canvas never changes files itself. Copilot does, after you send.' },
      { title: 'Send it', target: 'sendnow', open: 'canvas:send',
        text: 'Check the list, then <b>Send now</b>.',
        more: '<b>Queue</b> waits for Copilot\'s next checkpoint instead.' },
      { title: 'Copilot reads it back', target: 'readback', open: PLAN,
        chat: [['you', 'RPI canvas: 1 answer, 1 comment'], ['bot', '<span data-hl="readback">I understood: flag new gaps only, and list the rest as a follow-up. Updating the plan.</span>']],
        text: 'Back in VS Code, it says what it understood. If that is wrong, correct it.',
        more: 'In the canvas, each item then moves to Feedback history, with <b>Correct this</b>.' },
    ],
  };
});
