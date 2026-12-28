// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const ENDPOINTS = 'src/Orders/OrderEndpoints.cs';
  const REPOSITORY = 'src/Orders/OrderRepository.cs';
  const PROMPT = '/hve-core:rpi phase=walkthrough detail=normal Trace the attached orders list handler from request to response. Show where FR-001 CSV export for #128 might reuse filtering. Stay read-only.';
  const RPI = ['RPI skill reference', 'docs/reference/skills/rpi.md'];

  return {
    id: 'understand', label: 'Understand the code', role: 'Everyone', branch: 'main',
    theory: {
      title: 'Read before you change',
      text: [
        'Before you ask for a change, find out what the app already does. That helps you see what you can reuse and what the feature still needs.',
        'In GitHub Copilot, the RPI skill has a **walkthrough** mode. It reads the code, explains a segment with links, and pauses so you can ask for more detail or continue.',
        'Use the links to check the explanation against the code. What you learn stays in the chat during this read-only walkthrough.',
      ],
      flow: ['Your question', 'Walkthrough reads code', 'Segment with file links', ['Go deeper', 'Continue']],
    },
    links: [['RPI walkthrough', 'docs/rpi/rpi-walkthrough.md'], RPI],
    files: [ENDPOINTS, REPOSITORY, 'src/Orders/OrdersPage.razor', 'src/Orders/Orders.csproj'],
    docs: {
      [ENDPOINTS]: `namespace Shop.Orders;

public static class OrderEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/orders", List);
    }

    private static async Task<IResult> List(
        Month month, OrderRepository repo, CancellationToken ct)
    {
        var orders = await repo.ForMonth(month, ct);
        return TypedResults.Ok(orders);
    }
}`,
      [REPOSITORY]: `using Microsoft.EntityFrameworkCore;

namespace Shop.Orders;

public sealed class OrderRepository(OrdersDbContext db)
{
    public Task<List<Order>> ForMonth(
        Month month, CancellationToken ct)
    {
        var start = month.Start;
        var end = start.AddMonths(1);

{month_filter}
        return db.Orders
            .Where(order => order.Date >= start && order.Date < end)
            .ToListAsync(ct);
{/}
    }
}`,
    },
    steps: [
      {
        title: 'Ask for a walkthrough', open: ENDPOINTS, target: 'chatbox',
        input: PROMPT,
        text: 'Look at how the prompt names the code to trace and asks Copilot to stay read-only.',
        more: 'Attach <code>OrderEndpoints.cs</code> so Copilot starts with the list handler. <code>phase=walkthrough</code> selects the guided explanation, and <code>detail=normal</code> asks for the main flow and key details.',
        link: RPI,
      },
      {
        title: 'Read the first segment', open: ENDPOINTS, target: 'segment',
        chat: [
          ['you', 'Attached: <u>OrderEndpoints.cs</u><br><br>' + PROMPT],
          ['tool', 'Read <u>OrderEndpoints.cs</u> and <u>OrderRepository.cs</u>'],
          ['bot', '<div data-hl="segment"><b>Segment 1: From request to response</b><br><code>GET /orders</code> calls <code>List</code> with the chosen month. <code>List</code> asks <code>ForMonth</code> for the orders and sends them back as JSON.</div>'],
          ['bot', '<b>References</b><br><u>OrderEndpoints.cs:13</u>: load and reply<br><u>OrderRepository.cs:13</u>: filter by date<br><br>Go deeper here, or continue to the Orders page?'],
        ],
        text: 'Read the first segment in Chat. It covers one part of the code and links to the exact lines.',
        more: 'Copilot pauses so you can go deeper or continue. Follow the repository link to see how the date filter works.',
      },
      {
        title: 'Follow a file link', open: REPOSITORY, target: 'month_filter',
        text: 'The link opens <code>OrderRepository.cs</code> at the query. Look at which dates it includes.',
        more: '<code>ForMonth</code> includes dates from the start of the selected month up to the start of the next. It loads all matching orders into a list, including cancelled ones.',
      },
      {
        title: 'Ask what FR-001 could reuse', open: REPOSITORY, target: 'export_answer',
        chat: [
          ['you', 'Go deeper. What could FR-001 reuse for the CSV export?'],
          ['bot', '<span data-hl="export_answer">FR-001 can reuse the month filter in <code>ForMonth</code>. The query includes cancelled orders, so the CSV export must leave them out.</span>'],
        ],
        text: 'Look at what the answer says about the month filter and cancelled orders.',
        more: 'Copilot checks the query again before answering. This question asks what the export could reuse, so the answer stays in chat.',
      },
      {
        title: 'Stop and check Source Control', open: REPOSITORY, target: 'scm',
        side: 'scm', scm: [],
        chat: [
          ['you', 'Stop here and summarize what we covered.'],
          ['bot', 'We traced GET /orders through List to the month filter. The export can reuse that filter and must leave out cancelled orders.'],
        ],
        text: 'Read the recap in chat and check the empty Changes list in Source Control.',
      },
    ],
  };
});
