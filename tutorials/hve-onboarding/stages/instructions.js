// cspell:ignore chatbox
// All content is made up. File locations follow the VS Code custom instructions docs.
(window.STAGES ||= []).push(() => {
  const REPO = '.github/copilot-instructions.md';
  const CSHARP = '.github/instructions/csharp.instructions.md';
  const CODE = 'src/Orders/OrderEndpoints.cs';
  const lines = (cls, text) => text.split('\n').map((t) => [cls, t]);

  return {
    id: 'instructions', label: 'Custom instructions', role: 'Developer', branch: 'main',
    theory: {
      title: 'Rules shape answers',
      text: ['**Repository rules** and **file rules** join your request. You do not repeat them.'],
      flow: [['Repository rules', 'File rules'], 'Your request', 'Answer follows both'],
    },
    links: [['Setup', 'docs/hve-guide/lifecycle/setup.md'], ['hve-builder skill', 'docs/reference/skills/hve-builder.md']],
    files: [REPO, CSHARP, CODE, 'src/Orders/OrderRepository.cs', 'src/Orders/Orders.csproj', 'tests/Orders.Tests/OrderEndpointsTests.cs', 'README.md'],
    docs: {
      [REPO]: `# Orders: instructions for Copilot
{rules}
## The project
- .NET web API with minimal APIs, tests with xUnit
- Build: \`dotnet build\`, test: \`dotnet test\`
## Always
- Never log customer names or e-mail addresses
- Every new endpoint gets a test
{/}`,
      [CSHARP]: { code: lines('', `---
name: C# conventions
applyTo: "**/*.cs"
---
# C# conventions

- File-scoped namespaces
- Endpoints return TypedResults
- Every async method takes a CancellationToken
- Test names: Method_Condition_Result`) },
      [CODE]: { code: [
        ...lines('', 'namespace Shop.Orders;\n\npublic static class OrderEndpoints\n{\n    public static void Map(WebApplication app)\n    {\n        app.MapGet("/orders", List);'),
        ...lines('add', '        app.MapGet("/orders/{id:int}", Get);'),
        ...lines('', '    }\n'),
        ...lines('add', '    static async Task<Results<Ok<Order>, NotFound>> Get(\n        int id, OrderRepository repo, CancellationToken ct) =>\n        await repo.Find(id, ct) is { } order\n            ? TypedResults.Ok(order)\n            : TypedResults.NotFound();'),
        ...lines('', '}'),
      ] },
    },
    steps: [
      { title: 'Rules for the whole repo', target: 'rules', open: REPO,
        text: '<code>copilot-instructions.md</code> is added to Copilot Chat requests in this repo. Write what a new colleague must know.',
        more: 'It is a plain Markdown file in <code>.github/</code>, committed and reviewed like code. It does not apply to inline suggestions while you type.' },
      { title: 'Rules for some files', target: 'diff', open: CSHARP,
        text: '<code>applyTo</code> limits a file to matching paths. These rules join in when Copilot works on C# files.',
        more: 'Such files live in <code>.github/instructions/</code>. To add one, run <code>Chat: Open Customizations</code> and choose Instructions.' },
      { title: 'Ask as usual', target: 'chatbox', open: CSHARP, input: 'Add an endpoint that returns one order by id',
        text: 'No command and no reminder of the rules. Just ask for what you need.',
        more: 'The same request works for everyone who opens this repo.' },
      { title: 'See what was used', target: 'refs', open: CODE,
        chat: [['you', 'Add an endpoint that returns one order by id'],
          ['bot', '<span data-hl="refs" style="display:block"><b>⌄ References</b><br>M↓ copilot-instructions.md<br>M↓ csharp.instructions.md<br>C# OrderEndpoints.cs</span>'],
          ['tool', 'Edited <b>OrderEndpoints.cs</b>'], ['tool', 'Edited <b>OrderEndpointsTests.cs</b>'], ['tool', 'Ran <code>dotnet test</code>: passed'],
          ['bot', 'Added <code>GET /orders/{id}</code> with a test.']],
        text: 'Open <b>References</b> in the answer. Both instruction files should be listed.',
        more: 'A rule missing here? Check the file location and <code>applyTo</code>.' },
      { title: 'Check the result', target: 'diff', open: CODE,
        text: '<code>TypedResults</code> and <code>CancellationToken</code> come from your rules. Still read the diff.',
        more: 'Instructions guide Copilot but do not guarantee it. When it misses something often, sharpen the rule in a merge request.' },
    ],
  };
});
