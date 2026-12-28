// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const page = 'src/Orders/OrdersPage.razor';
  const frame = '.copilot-tracking/ux-artifacts/orders/csv-export/frame-needs.md';
  const prompt = '/hve-core:ux-design mode=artifact op=frame-needs'
    + ' project=orders subject=csv-export'
    + ' source=' + page
    + ' For #128, FR-001 requests a CSV download for a chosen month.'
    + ' The Finance analyst reports copying orders into a spreadsheet'
    + ' by hand, taking about 4 hours a month. Frame the need and flag'
    + ' what should happen when a month has no orders as open.';
  const artifact = `# UX Artifact: csv-export
## Artifact Context
- Project: orders
- Subject: csv-export
- Mode: frame-needs
- Status: complete
- Sources: \`${page}\` and chat context for #128 and the Finance analyst’s report
{evidence}
## Observed
- The supplied Orders page displays an order list.
## Reported
- The Finance analyst reports spending about 4 hours a month copying orders by hand.
## Assumed
- Monthly order rows may be enough for the report. Compare them with the current worksheet.
## Unresolved
- Ask Finance what should happen when the chosen month has no orders, so the analyst knows how to continue.
{/}
## Current Context
The Finance analyst prepares a monthly report from the Orders page.
## User Needs
### Need 1
- Context: When preparing the monthly report
- Need: Get the chosen month’s order data into the reporting spreadsheet.
- Outcome: Finish the report without spending hours copying rows.
- Basis: Reported
- Source: Finance analyst’s account supplied in chat
## Current Approach and Workarounds
The analyst copies orders from the page into a spreadsheet by hand.
## Boundaries
- In scope: FR-001 requests CSV for a chosen month.
- Out of scope: PDF export and scheduled email
{review}
## Human Review
> [!CAUTION]
> **Disclaimer:** This agent is an assistive coaching tool only. …
- [ ] Reviewed and validated by a qualified human reviewer
{/}`;

  return {
    id: 'ux-frame', label: 'Frame the need', role: 'UX designer', branch: 'main',
    theory: {
      title: 'Start with the need',
      text: [
        'A request for CSV gives you a proposed solution. Understanding the monthly reporting work gives you a way to judge whether that solution helps.',
        'Use \`frame-needs\` to capture the work, the desired outcome, and what supports each claim. Open questions stay visible in the file for review.',
      ],
      flow: ['Today’s work', 'Need', 'Evidence labels', 'Frame file'],
    },
    links: [
      ['ux-design skill', 'docs/reference/skills/ux-design.md'],
      ['UX Designer guide', 'docs/hve-guide/roles/ux-designer.md'],
    ],
    files: [page],
    docs: {
      [page]: '<h1>Orders</h1>\n<OrderList />',
      [frame]: artifact,
    },
    steps: [
      { title: 'Ask to frame the need', target: 'chatbox', open: page, input: prompt,
        text: 'Send the request in Copilot Chat with the existing screen and what the Finance analyst reported.',
        more: '<code>mode=artifact op=frame-needs</code> uses the context you supply. The project and subject choose where the file goes.' },
      { title: 'Read the file', target: `file:${frame}`, open: frame, add: [frame],
        chat: [
          ['you', `<code>${prompt}</code>`],
          ['tool', 'Read <b>OrdersPage.razor</b>'],
          ['tool', 'Created <b>frame-needs.md</b>'],
          ['bot', 'Draft ready for review.'
            + '<br>Mode <code>artifact</code>, operation <code>frame-needs</code>'
            + '<br>Project <code>orders</code>, subject <code>csv-export</code>'
            + `<br>Output <code>${frame}</code>`
            + '<br>The page shows the list. The analyst reported the copying time.'
            + ' Check whether the month’s rows cover the worksheet.'
            + ' Ask Finance about empty months, then review the frame.'],
        ],
        text: 'The file records the need to get monthly orders into a spreadsheet and traces the CSV request to FR-001.',
        more: 'Rerunning the same operation for this project and subject updates this file.' },
      { title: 'Observed, reported, or assumed', target: 'evidence', open: frame,
        text: 'The Orders list is visible in the supplied page. The time spent copying comes from the analyst’s report.',
        more: 'Check the worksheet to see whether monthly order rows are enough for the report. Keep empty-month behavior unresolved until Finance weighs in.' },
      { title: 'A person reviews it', target: 'review', open: frame,
        text: 'A qualified human reviewer checks the claims against the sources and validates the assumptions before checking the box.',
        more: 'Bring the open question to Finance and update the frame with the answer.' },
    ],
  };
});
