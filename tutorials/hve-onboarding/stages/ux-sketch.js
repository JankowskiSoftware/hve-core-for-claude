// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const page = 'src/Orders/OrdersPage.razor';
  const sketch = '.copilot-tracking/ux-artifacts/orders/csv-export/' +
    'sketch-structure.md';
  const prompt = '/hve-core:ux-design mode=artifact op=sketch-structure ' +
    'project=orders subject=csv-export\n' +
    'Sketch the Orders page for #128 FR-001. The Finance analyst says ' +
    'copying orders into a spreadsheet takes about 4 hours a month. ' +
    'In the main region, use the Month picker, then choose Download ' +
    'for that month’s CSV. ' +
    'Disable Download while preparing. Return to idle on success. ' +
    'On failure, offer Retry to start preparing again. ' +
    'Leave empty-month behavior open.';
  const caution = 'This agent is an assistive coaching tool only. … ' +
    'Outputs from this tool do not constitute validated research ' +
    'findings or design approval.';
  const doc = `# UX Artifact: csv-export
## Artifact Context
- Project: orders · Subject: csv-export
- Mode: sketch-structure · Status: partial
- Sources: #128 FR-001 and design decisions supplied in chat
## Observed
- None supplied.
## Reported
- Finance analyst: copying orders takes about 4 hours a month.
- Designer: the Orders page lets Finance choose a month and download its CSV.
## Assumed
- None recorded.
{empty_month}
## Unresolved
- Empty month: what should Finance see, and should a file download? Confirm with Finance and the Orders team before writing acceptance criteria.
- Retry placement: confirm where Finance will look for it after a failure.
{/}
## Surface Scope
| Surface | User outcome | Entry | Scope boundary |
| Orders | Download a month's CSV | Open Orders | Page controls and feedback |
{controls}
## Surface Composition
| Surface | Region | Order | Purpose | Element | Label | State | Basis |
| Orders | Main | First | Choose month | Picker | Month | Idle | Reported, chat |
| Orders | Main | After picker | Get CSV | Button | Download | Idle, busy | Reported, chat |
| Orders | Main | Open | Try again | Control | Retry | Failed | Reported, chat |
{/}
{states}
## Interaction States
| Surface | State | Entry | Controls | Message or cue | Exit | Basis |
| Orders | Idle | Page opens or export succeeds | Month, Download | Download enabled | Download clicked | Reported, chat |
| Orders | Busy | Download or Retry | Download disabled | Disabled button | Success or failure | Reported, chat |
| Orders | Failed | Export fails | Retry | Retry available | Retry clicked | Reported, chat |
{/}
## State Transitions
| Surface | From | Event | To | Visible change | Open | Basis |
| Orders | Idle | Download | Busy | Download disabled | Empty month | Reported, chat |
| Orders | Busy | Success | Idle | CSV downloads | None | Reported, chat |
| Orders | Busy | Failure | Failed | Retry appears | None | Reported, chat |
| Orders | Failed | Retry | Busy | Download disabled | None | Reported, chat |
## Existing Design Intent References
| Surface | Record | Relationship |
| Orders | None supplied | No linked record |
## Human Review
> [!CAUTION]
> **Disclaimer:** ${caution}
- [ ] Reviewed and validated by a qualified human reviewer`;

  return {
    id: 'ux-sketch', label: 'Sketch the screen', role: 'UX designer',
    branch: 'main',
    theory: {
      title: 'Sketch the screen in words',
      text: [
        'A Finance analyst needs to know when a download can start, ' +
          'when it is still preparing, and how to try again after failure.',
        'Use sketch-structure to record the controls and their states ' +
          'in Markdown. Keep open decisions visible in the sketch.',
      ],
      flow: ['Need', 'Controls', ['Idle', 'Busy', 'Failed', 'Empty\nOpen'],
        'Sketch file'],
    },
    links: [['UX design skill', 'docs/reference/skills/ux-design.md']],
    files: [page],
    docs: {
      [page]: '@page "/orders"\n\n<h1>Orders</h1>\n\n<OrderList />',
      [sketch]: doc,
    },
    steps: [
      {
        title: 'Ask for a sketch', open: page, target: 'chatbox',
        input: prompt,
        text: 'Give Copilot the need, the surface and the decisions ' +
          'you already have for FR-001.',
        more: '<code>mode=artifact op=sketch-structure</code> asks for a ' +
          'text sketch. The project and subject set its folder.',
      },
      {
        title: 'Read the controls', add: [sketch], open: sketch,
        target: 'controls',
        chat: [
          ['you', prompt.replace('\n', '<br>')],
          ['tool', 'Created <b>sketch-structure.md</b>'],
          ['bot', '<code>output_ref</code><br><code>' + sketch +
            '</code><br>Partial sketch based on the reported workaround ' +
            'and your screen decisions. Empty-month behavior and Retry ' +
            'placement are open.'],
        ],
        text: 'Read the main region in order. Finance chooses a month, ' +
          'then selects Download.',
        more: 'Each row names where the decision came from. ' +
          'Run the same request again to update this file.',
      },
      {
        title: 'Check the states', open: sketch, target: 'states',
        text: 'Download is disabled while the CSV is preparing. ' +
          'If the export fails, Finance can select Retry.',
        more: 'Read the transition rows to see what causes each change. ' +
          'Retry puts the page back into the preparing state.',
      },
      {
        title: 'Leave open what is open', open: sketch,
        target: 'empty_month',
        text: 'What should Finance see when the selected month has no ' +
          'orders? Keep that question open in the sketch.',
        more: 'A qualified human reviewer checks the sketch and can ' +
          'tick the review box at the end of the file.',
      },
    ],
  };
});
