// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const REPO = '.github/copilot-instructions.md';
  const CSHARP = '.github/instructions/csharp.instructions.md';
  const ORDERS = '.github/instructions/orders.instructions.md';
  const CODE = 'src/Orders/OrderEndpoints.cs';
  const TEST = 'tests/Orders.Tests/OrderEndpointsTests.cs';
  const REVIEW = '.copilot-tracking/reviews/code-reviews/2027-01-08/review-722b7281-d908-4d7e-8205-dc02748c63b8/review.md';
  const BUILDER = ['hve-builder skill', 'docs/reference/skills/hve-builder.md'];
  const CODE_REVIEW = ['Code review skill', 'docs/reference/skills/code-review.md'];
  const GIT = ['Git workflow skill', 'docs/reference/skills/git-workflow.md'];
  const ASK = 'Add an endpoint that returns the orders of one month, with a test.';
  const CREATE = '/hve-core:hve-builder mode=create targets=' + ORDERS +
    ' For src/Orders/**/*.cs, require FR-001 CSV columns date,customer,total in that order. Quote values with commas or quotes and require a test.';
  const CHECK = '/hve-core:code-review Review my combined local uncommitted changes. Check the monthly route, its test and the FR-001 instructions. Keep the report local.';
  const COMMIT = '/hve-core:git-workflow mode=commit Commit only ' + ORDERS + ' for #128.';
  // Opening sentences of the code-review CAUTION block, cut with an ellipsis.
  const disclaimer = 'This agent is an assistive review tool only. It does not provide engineering sign-off, security certification, or compliance approval and does not replace qualified human code review, security review boards, or other professional reviewers. …';
  const caution = `<div class="caution"><b>CAUTION</b><br><b>Disclaimer:</b> ${disclaimer}</div>`;
  const lines = (cls, text) => text.split('\n').map((line) => [cls, line]);

  return {
    id: 'instructions', label: 'Custom instructions', role: 'Developer',
    branch: 'feature/128-orders-csv',
    theory: {
      title: 'Rules shape answers',
      text: [
        'You can keep project conventions in files so you can focus each request on the change you need.',
        'Copilot reads the repository rules and picks up file rules for matching paths. The rules guide the answer alongside your request.',
        'Check which rules Copilot used and read the changes. When the project needs a new rule, review it and save it in Git.',
      ],
      flow: [['Repository rules', 'File rules'], 'Your request', 'Answer follows both'],
    },
    links: [['Setup', 'docs/hve-guide/lifecycle/setup.md'], BUILDER, CODE_REVIEW, GIT],
    files: [REPO, CSHARP, CODE, 'src/Orders/OrderRepository.cs',
      'src/Orders/OrdersPage.razor', 'src/Orders/Orders.csproj', TEST, 'README.md'],
    docs: {
      [REPO]: `# Orders instructions for Copilot
## The project
- .NET web API with minimal APIs and xUnit tests
- Build with \`dotnet build\` and test with \`dotnet test\`
{rules}
## Always
- Never log customer names or email addresses
- Every new endpoint gets a test
{/}`,
      [CSHARP]: { code: lines('', `---
description: 'C# conventions for the orders app'
{apply_to}
applyTo: '**/*.cs'
{/}
---
# C# conventions

- Use file-scoped namespaces
- Return TypedResults from endpoints
- Pass CancellationToken to async repository calls
- Name tests Method_Condition_Result`) },
      [CODE]: { code: [
        ...lines('', `namespace Shop.Orders;

public static class OrderEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/orders", List);`),
        ...lines('add', '        app.MapGet("/orders/month/{year:int}/{month:int}", ListMonth);'),
        ...lines('', `    }

    private static async Task<IResult> List(
        Month month, OrderRepository repo, CancellationToken ct)
    {
        var orders = await repo.ForMonth(month, ct);
        return TypedResults.Ok(orders);
    }`),
        ...lines('add', `
    private static Task<IResult> ListMonth(
        int year, int month, OrderRepository repo, CancellationToken ct)
    {
        if (year is < 2000 or > 2100 || month is < 1 or > 12)
            return Task.FromResult<IResult>(TypedResults.BadRequest());

{reuse}
        return List(new Month(year, month), repo, ct);
{/}
    }`),
        ...lines('', '}'),
      ] },
      [ORDERS]: `---
description: 'CSV export rules for orders'
applyTo: 'src/Orders/**/*.cs'
---
# Orders CSV export
{csv_rule}
- For FR-001, write columns in order: \`date,customer,total\`.
- Wrap fields containing commas or quotes in double quotes.
- Double any quotes inside a quoted field.
- Test the export with a value containing a comma and a quote.
{/}`,
      [REVIEW]: `# Code review
## Scope
Combined local changes on \`feature/128-orders-csv\`.
{outcome}
## Functional findings
The month route reuses the list handler and rejects invalid months.
The scoped rule matches the FR-001 CSV column order and quoting.
No findings in the changes reviewed.
- [ ] Human review
{/}
## Code-Review

> **Disclaimer:** ${disclaimer}`,
    },
    steps: [
      { title: 'Rules for the whole repo', target: 'rules', open: REPO,
        text: 'Read the rules Copilot gets with chat requests in this repository.',
        more: 'Keep shared conventions in <code>.github/copilot-instructions.md</code>. Review changes to it the same way you review code.' },
      { title: 'Rules for some files', target: 'apply_to', open: CSHARP,
        text: 'Look at <code>applyTo</code>. The pattern matches C# files anywhere in the repository.',
        more: 'Put rules like these in <code>.github/instructions/</code>. Copilot uses the pattern to pick the rules for the files it works on.' },
      { title: 'Ask as usual', target: 'chatbox', open: CSHARP, input: ASK,
        text: 'Read the request. It has no command and does not repeat any rule.',
        more: 'The same request works for everyone who opens this repository.' },
      { title: 'See what was used', target: 'refs', open: CODE,
        chat: [
          ['you', ASK],
          ['bot', '<span data-hl="refs" style="display:block"><b>⌄ References</b><br><u>copilot-instructions.md</u><br><u>csharp.instructions.md</u><br><u>OrderEndpoints.cs</u></span>'],
          ['tool', 'Edited <u>OrderEndpoints.cs</u> and <u>OrderEndpointsTests.cs</u>'],
          ['tool', 'Ran <code>dotnet test</code>. Passed.'],
          ['bot', 'Added <code>GET /orders/month/{year}/{month}</code> with a test.'],
        ],
        text: 'Open <b>References</b> and look for the repository rules and the C# rules.',
        more: 'If rules are missing, check the instructions file location and its <code>applyTo</code> pattern.' },
      { title: 'Check the result', target: 'reuse', open: CODE,
        text: 'Read the diff. The new route passes the month and the cancellation token to the existing list handler.',
        more: '<code>TypedResults</code> and <code>CancellationToken</code> follow your rules, and the new test follows "every new endpoint gets a test". Instructions guide Copilot but do not guarantee it, so still read the diff.' },
      { title: 'Add a rule for the export', target: 'csv_rule', open: ORDERS,
        add: [ORDERS], newFiles: [ORDERS], link: BUILDER,
        chat: [
          ['you', CREATE],
          ['tool', 'Created <u>orders.instructions.md</u>. A fresh reviewer checked it.'],
          ['bot', 'Verdict: Pass. The rule applies to C# files under <code>src/Orders/</code>.'],
        ],
        text: 'Read the CSV rule that <code>hve-builder</code> created for FR-001. Check the column order and quoting against the requirement.',
        more: 'Reload the VS Code window before opening a fresh chat to check that the rule appears in References for a matching file.' },
      { title: 'Review the change', target: 'outcome', open: REVIEW,
        add: [REVIEW], link: CODE_REVIEW,
        chat: [
          ['you', CHECK],
          ['bot', 'Captured the local changes and saved <u>review.md</u>. The report stays local.'],
          ['bot', caution],
        ],
        text: 'Read the local report and check its conclusions against the changed files.',
        more: 'Copilot reviews a saved copy of the changes. A person reviews the findings before acting on them.' },
      { title: 'Commit it', target: 'staged', open: ORDERS, link: GIT,
        side: 'scm', scm: [['A', ORDERS], ['M', CODE], ['M', TEST]],
        chat: [
          ['you', COMMIT],
          ['bot', '<div data-hl="staged">Staged for commit<br><u>' + ORDERS + '</u><br>Confirm this exact staged set?</div>'],
          ['you', 'Yes, commit only that file.'],
          ['bot', 'Created local commit <code>docs(orders): define CSV export rules for FR-001 (#128)</code>. Nothing was pushed.'],
        ],
        text: 'Check the exact staged file before confirming the commit. The export rule is the file being saved to Git.',
        more: 'Git Workflow creates the commit locally. The endpoint and test edits stay in your working tree.' },
    ],
  };
});
