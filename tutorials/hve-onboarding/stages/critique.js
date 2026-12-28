// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const page = 'src/Orders/OrdersPage.razor';
  const folder = '.copilot-tracking/ux-coaching/orders/';
  const state = folder + 'state.yaml';
  const notes = folder + 'csv-export-critique.md';
  const prompt = '/hve-core:ux-design mode=coach moment=critique ' +
    'project=orders subject=csv-export\n' +
    'Help me run a #128 FR-001 critique to decide whether Retry ' +
    'belongs beside the error.';

  return {
    id: 'critique', label: 'Design critique', role: 'UX designer',
    branch: 'main',
    theory: {
      title: 'Give the critique a decision to inform',
      text: [
        'The Finance analyst spends about 4 hours a month copying ' +
          'orders by hand. For FR-001, the Orders page lets Finance ' +
          'pick a month and download its orders as CSV. Where Retry ' +
          'appears can affect how easily Finance recovers from a failure.',
        'Use Copilot to prepare the question, choose reviewers, and ' +
          'focus their feedback. You run the session, and the people ' +
          'in it make the decisions. Copilot helps record what they ' +
          'decided and who will follow up.',
      ],
      flow: ['Name the decision', 'Plan feedback', 'You run it',
        'Owners and follow-up'],
    },
    links: [['UX design skill', 'docs/reference/skills/ux-design.md']],
    files: [page],
    docs: {
      [page]: '@page "/orders"\n\n<h1>Orders</h1>\n\n<OrderList />',
      [state]: `practitioner:
  pattern_notes: ""
moments:
  - id: "csv-export-2027-01-08"
    moment: "critique"
    subject: "csv-export"
    status: "closed"
    entered_at: "2027-01-08T09:00:00Z"
    last_touched_at: "2027-01-08T11:00:00Z"
    evidence:
      - "Designer reports analyst looked beside the error first."
    assumptions:
      - "Proximity will make Retry easier to find."
    unresolved:
      - "What happens when the selected month is empty?"
    output_ref: "${notes}"
    resume_summary: "Place Retry beside the error in the sketch."`,
      [notes]: `# Orders CSV export critique
#128 · FR-001
## Feedback
- Reported observation: the UX designer saw the Finance analyst look beside the error first in the rough failure sketch.
- Interpretation: the analyst may expect a recovery action next to the error. This is an assumption to check.
- Preference: an Orders developer preferred keeping Retry in the usual Download position.
{critique_outcome}
## Decision
- The reviewers chose to place Retry beside the error in the next sketch.
## Open question
- What should happen when the selected month has no orders?
## Action
- UX designer: update the sketch and check whether the Finance analyst finds Retry unaided. Follow up at the next design check-in on Monday.
{/}`,
    },
    steps: [
      {
        title: 'Ask for help', open: page, target: 'chatbox',
        input: prompt,
        text: 'Name the decision you need the critique to inform. ' +
          'Here it is where Retry belongs when the download fails.',
        more: '<code>mode=coach moment=critique</code> starts this ' +
          'conversation directly. The project scopes the coaching ' +
          'state and the subject names the work.',
      },
      {
        title: 'One question at a time', open: page, target: 'critique_question',
        add: [state],
        chat: [
          ['you', prompt.replace('\n', '<br>')],
          ['tool', 'Created <code>state.yaml</code> for <code>orders</code>'],
          ['bot', '<span data-hl="critique_question">What would you ' +
            'change in the sketch based on where the Finance analyst ' +
            'looks after a failed download?</span>'],
          ['you', 'I’d place Retry either beside the error or where ' +
            'Download usually sits, depending on where the analyst looks.'],
          ['bot', 'What can reviewers understand from the sketch ' +
            'without you explaining it?'],
          ['you', 'The rough sketch shows the month picker, Download ' +
            'disabled while preparing, and Retry in the failure state.'],
          ['bot', 'Whose perspective would help you decide?'],
          ['you', 'The Finance analyst who downloads the CSV and the ' +
            'Orders developer who favors keeping the action in place.'],
          ['bot', 'What feedback would help settle the placement?'],
          ['you', 'Where the analyst looks for a way to try again. ' +
            'Empty-month behavior is a separate open question.'],
        ],
        text: 'Copilot asks about the decision, the sketch’s readiness, ' +
          'the reviewers, and the feedback you need. Answer each ' +
          'question before moving on.',
        more: 'If you resume related open or parked work, confirm ' +
          'Copilot’s recap before continuing. If there is no decision ' +
          'to inform or the sketch needs work first, pause the critique.',
      },
      {
        title: 'Run the session yourself', open: page, target: 'critique_report',
        chat: [
          ['you', '<span data-hl="critique_report">I ran the session. ' +
            'In the failure sketch, I saw the Finance analyst look ' +
            'beside the error first. The developer preferred keeping ' +
            'Retry in the usual Download position.</span>'],
          ['bot', 'Looking beside the error is the observation you ' +
            'reported. What did the group take from it?'],
          ['you', 'We think the analyst may expect a recovery action ' +
            'beside the error. We’ll put Retry there in the next sketch.'],
          ['bot', 'Who will own the follow-up, and when will you ' +
            'look at it again?'],
        ],
        text: 'Show the sketch to the reviewers and lead the discussion. ' +
          'Capture what people saw, what they think it means, and what ' +
          'they prefer.',
        more: 'Ask the analyst to show where they would look before ' +
          'talking about placement. The people in the session decide ' +
          'what to do with the feedback.',
      },
      {
        title: 'Record decisions and owners', open: notes,
        target: 'critique_outcome', add: [notes],
        chat: [
          ['you', 'I’ll update the sketch and ask the analyst to find ' +
            'Retry unaided. We’ll follow up at Monday’s design check-in. ' +
            'Keep empty-month behavior open.'],
          ['tool', 'Wrote <code>csv-export-critique.md</code> and updated ' +
            '<code>state.yaml</code>'],
          ['bot', 'I saved the group’s decision, the open empty-month ' +
            'question, and your follow-up in ' +
            '<code>csv-export-critique.md</code>. The coaching state ' +
            'points to it via <code>output_ref</code>.'],
        ],
        text: 'Give each feedback thread an outcome and each action an ' +
          'owner and follow-up time. Copilot records the group’s choices.',
        more: 'The Markdown notes live beside <code>state.yaml</code> ' +
          'under <code>' + folder + '</code>. The state records the ' +
          'coaching conversation as closed once the feedback and ' +
          'follow-up are accounted for.',
      },
    ],
  };
});
