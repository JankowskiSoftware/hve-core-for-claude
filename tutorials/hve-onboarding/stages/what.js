// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const README = 'README.md';
  const CSHARP = '.github/instructions/csharp.instructions.md';
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';

  return {
    id: 'what', label: 'What HVE Core is', role: 'Everyone', branch: 'main',
    theory: {
      title: 'From chat to work you can review',
      text: [
        'HVE Core adds reusable ways to work in GitHub Copilot. When you need a plan or a review, you can start from a shared process.',
        'A **skill** is a workflow you start from chat. **Instructions** give Copilot rules for matching files. A skill can ask a **subagent**, a helper for a specific task, to check a plan.',
        'Workflows can save **records** such as plans in your workspace. You can review them and point a new chat to the same files.',
      ],
      flow: ['You ask in chat', 'Skill runs the workflow', ['Instructions', 'Subagents'], 'Files you review'],
    },
    links: [
      ['New Contributor Guide', 'docs/hve-guide/roles/new-contributor.md'],
      ['Install HVE Core', 'docs/getting-started/install.md'],
    ],
    files: [README, CSHARP, PLAN, 'src/Orders/OrderEndpoints.cs', 'src/Orders/OrderRepository.cs',
      'src/Orders/OrdersPage.razor'],
    docs: {
      [README]: '# Orders\nInternal web shop. The Orders page shows orders for the selected month.',
      [CSHARP]: `---
applyTo: "**/*.cs"
---
# C# conventions
{csharp_rule}
- Endpoints return TypedResults.
{/}`,
      [PLAN]: `# RPI Plan: Export monthly orders as CSV

{export_scope}
Finance can download one chosen month of orders as CSV (FR-001).
Leave cancelled orders out of the file (AC-001).
{/}

### P01-T01: Query one month
Update \`OrderRepository.cs\` to filter orders for the export.

### P01-T02: Write the CSV
Add \`OrderExport.cs\` to write date, customer and total.`,
    },
    steps: [
      { title: 'Skills start from chat', target: 'chatbox', open: README,
        input: '/hve-core:rpi', link: ['rpi skill', 'docs/reference/skills/rpi.md'],
        text: 'Look at <code>/hve-core:rpi</code> in the chat box. It selects the skill for work such as planning a change.',
        more: 'Add what you want the skill to do before sending. You can ask RPI to walk you through existing code or plan a change.' },
      { title: 'Rules join in by file', target: 'csharp_rule', open: CSHARP,
        text: 'Look at the endpoint rule and the <code>applyTo</code> line above it. The pattern tells Copilot to use the rule when working on C# files.',
        more: 'For example, the pattern matches <code>OrderEndpoints.cs</code>. Copilot can use the rule without you repeating it in chat.' },
      { title: 'Work leaves records', target: 'export_scope', open: PLAN,
        text: 'Read the scope in this example plan under <code>.copilot-tracking/</code>. It records what the CSV export should do.',
        more: 'A new chat can pick it up. Attach the plan so Copilot can read the scope and continue from your request.' },
      { title: 'Ask your first question', target: 'starter_question', open: README,
        chat: [
          ['you', `<div data-hl="starter_question">Attached context<br><u>New Contributor Guide</u><br><br>Using the attached guide, explain how I could explore orders before planning CSV export for #128 (FR-001). Don't run a workflow or edit files.</div>`],
          ['bot', 'Start at <u>OrderEndpoints.cs</u>. Follow <code>GET /orders</code> through <code>List</code> to <u>OrderRepository.cs</u>.<br><br><code>ForMonth</code> loads the chosen month, including cancelled orders. Check <u>OrdersPage.razor</u> to see how the month is picked. That gives you a starting point for the CSV export.'],
        ],
        text: 'Look at the guide attached above the question. Copilot answers in chat.',
        more: 'Ask in ordinary Copilot Chat. The answer gives you files to read before you plan the export.' },
    ],
  };
});
