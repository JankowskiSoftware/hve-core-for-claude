// cspell:ignore chatbox
// All content is made up.
(window.STAGES ||= []).push(() => {
  const RESEARCH = '.copilot-tracking/research/2027-01-04/orders-csv-export-research.md';
  const ORDERS = 'src/Orders/OrdersPage.razor';
  const REPOSITORY = 'src/Orders/OrderRepository.cs';
  const PROMPT = '/hve-core:rpi phase=research Use attached issue #128 and workspace evidence to investigate manual orders reconciliation. What would CSV export solve?';
  const SELECTION = 'The Finance analyst picks a month. Use the order date and leave out cancelled orders.';

  return {
    id: 'research', label: 'Research the need', role: 'Business', branch: 'main',
    theory: {
      title: 'Find the facts first',
      text: [
        'A request can name a fix before it explains the problem. Find out what people do today and what slows them down so you can judge whether the fix will help.',
        'Use the research phase of **RPI** (Research, Plan, Implement) to check the request against the project files. You make the choices those sources leave open. Copilot saves the evidence and your answers in a research file.',
      ],
      flow: ['Question', 'Evidence', 'You answer open decisions', 'Research file'],
    },
    links: [
      ['rpi skill', 'docs/reference/skills/rpi.md'],
      ['Business Program Manager guide', 'docs/hve-guide/roles/business-program-manager.md'],
      ['Technical Program Manager guide', 'docs/hve-guide/roles/tpm.md'],
    ],
    files: [ORDERS, REPOSITORY, 'README.md'],
    docs: {
      'gitlab:issue': `<p class="muted">shop / orders › Issues › #128</p><h1>Export monthly orders as CSV</h1>
<p><span class="badge ok">Open</span> <span class="badge">finance</span> <span class="muted">Opened by Finance</span></p>
<p data-hl="issue_request">Can we download monthly orders as CSV so we can stop copying them into a spreadsheet by hand?</p>`,
      'README.md': '# Orders\nThe internal web shop for orders.',
      [ORDERS]: '<h1>Orders</h1>\n<OrderList Orders="@orders" />',
      [REPOSITORY]: `public Task<List<Order>> ForMonth(Month month, CancellationToken ct)
{
    var start = month.Start;
    var end = start.AddMonths(1);
    return db.Orders
        .Where(order => order.Date >= start && order.Date < end)
        .ToListAsync(ct);
}`,
      [RESEARCH]: `# Task Research: Orders CSV export
| Field | Value |
| Date | 2027-01-04 |
| Researcher / agent | rpi |
| Output mode | convergence |
{research_summary}
## Executive Summary
Finance spends 4 hours a month on order reporting and copies orders into a spreadsheet by hand. A monthly download would remove the copying. The goal is 10 minutes by June.
Research is complete. The time saved still needs to be measured.
{/}
## What You May Not Know
The Orders page lists orders. The project already has a way to find orders by month using the order date.
## Findings
### A monthly download could replace copying
- **Questions** Q1
- **Evidence state** Partially supported claim
- **Evidence** #128, Finance’s chat reply, C1 and C2
- **Confidence and limits** Finance reports the time spent today. The files show where monthly data comes from. Neither source measures the time saved by a download.
## Recommendation and Alternatives
Use a monthly CSV from the Orders page for the Finance analyst. Copying from the page would keep the manual work. PDF export and scheduled e-mail to Finance are out of scope.
## Scope and Questions
- **Q1** What would CSV export solve for Finance on #128?
## Decisions and Feedback
- **D1** Finance confirmed in chat that the analyst needs to pick a month. Use the order date and leave out cancelled orders.
- **D2** Finance confirmed in chat that the spreadsheet needs date, customer and total. The CSV must open in Excel without extra steps.
## Risks and Open Questions
- Measure monthly reporting time after the change to check the June goal.
## Planning Readiness and Next Step
| Field | Record |
| Research disposition | executed |
| Decision participation | user-owned |
| Planning Readiness | Not ready. The business requirements still need to be written and reviewed. |
| Next step | Use this file to write the business requirements for #128. |
## Research Record
### Method and Boundaries
Checked the Orders page, traced the month lookup and compared export with keeping the copy step. Research stayed within #128 and the workspace.
### Evidence Log
| Source | What it shows |
| C1 · \`src/Orders/OrdersPage.razor\` \`OrderList\` | The current page lists orders. |
| C2 · \`src/Orders/OrderRepository.cs\` \`ForMonth(month)\` | The lookup uses order dates to select a month. |`,
    },
    steps: [
      { title: 'The request as it arrived', target: 'issue_request', open: 'gitlab:issue',
        text: 'Finance asks for a CSV download in GitLab issue #128. A CSV is a plain text table you can open in a spreadsheet.',
        more: 'This is the starting request. Find out what Finance does by hand and what the download would save.' },
      { title: 'Ask for research', target: 'chatbox', open: 'README.md', input: PROMPT,
        text: 'Attach issue #128 in Copilot Chat and ask what a download would solve.',
        more: 'Reconciliation is checking that the orders agree with the figures in the spreadsheet. The workspace is the set of project files Copilot can check alongside the issue.' },
      { title: 'Answer what it cannot find', target: 'research_question', open: ORDERS, add: [RESEARCH],
        input: SELECTION,
        chat: [
          ['you', `<code>${PROMPT}</code>`],
          ['tool', 'Started <b>orders-csv-export-research.md</b>'],
          ['bot', '<b>🔎 RPI Research: Orders CSV export | Balanced</b><br>I’ll check what Finance copies today and what the Orders page can already show. I’ll use #128 and the project files.'],
          ['tool', 'Read <b>OrdersPage.razor</b> and <b>OrderRepository.cs</b>'],
          ['bot', 'The Orders page lists orders, and the project can look them up by order date. A download could remove the copy step. <code>orders-csv-export-research.md</code> holds the evidence so far.'],
          ['bot', '<div data-hl="research_question">Which orders should Finance get? Should the file include cancelled orders?</div>'],
        ],
        text: 'The files show how orders are found today. You decide which belong in the download.',
        more: 'Answer in chat. Start with which orders to include, then say what the spreadsheet needs. If Copilot proposes looking beyond the agreed scope, you decide whether to widen it.' },
      { title: 'Read the research file', target: 'research_summary', open: RESEARCH,
        chat: [
          ['you', SELECTION],
          ['tool', 'Saved the order selection decision'],
          ['bot', 'What needs to be in the spreadsheet, and how long does reporting take today?'],
          ['you', 'Date, customer and total. It must open in Excel without extra steps. We spend 4 hours a month on reporting now. The goal is 10 minutes by June.'],
          ['tool', 'Saved the spreadsheet decision and finished <b>orders-csv-export-research.md</b>'],
        ],
        text: 'Read the summary and check that the file reflects what Finance told Copilot.',
        more: 'The file keeps your answers and points to the project files behind the findings. The time you hope to save is a goal to measure.' },
      { title: 'It stops here', target: 'research_complete', open: RESEARCH,
        chat: [
          ['bot', `<div data-hl="research_complete"><b>RPI Research: Orders CSV export</b><br>Research is complete. A monthly CSV would remove the copying step for Finance. The time saved still needs to be measured.</div>
<p><code>${RESEARCH}</code></p><b>Next Steps</b><br>Use the findings to write the business requirements for #128.`],
        ],
        text: '<code>phase=research</code> stops when the research is done. Take the file into the next chapter to write the business requirements.',
        more: 'Copilot records your answers in the research file. A plan or a code change would need a separate request.' },
    ],
  };
});
