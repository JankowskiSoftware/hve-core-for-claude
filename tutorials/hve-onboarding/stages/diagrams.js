// cspell:ignore chatbox ordersdiagram peakassumption
(window.STAGES ||= []).push(() => {
  const PAGE = 'src/Orders/OrdersPage.razor';
  const API = 'src/Orders/OrderEndpoints.cs';
  const REPO = 'src/Orders/OrderRepository.cs';
  const PRD = 'docs/project-planning/orders-export.md';
  const COMPOSE = 'compose.yaml';
  const STATE = '.copilot-tracking/architecture-diagrams/state.json';
  const PLAN = '.copilot-tracking/performance-plans/2027-01-08-performance-slo-plan.md';
  const diagramPrompt = '/hve-core:architecture mode=diagrams Use the attached files to show the Orders API and storage for #128.';
  const sloPrompt = '/hve-core:architecture mode=slo Plan latency and availability objectives and load tests for FR-001 orders CSV export (#128). Use the attached PRD and estimate peak traffic separately.';
  const caution = 'This plan is an assistive artifact and does not replace professional performance, reliability, or SRE review. Validate SLO targets, error budgets, and rollback triggers with the owning team before acting on them.';

  return {
    id: 'diagrams', label: 'Diagrams and SLOs', role: 'Tech lead', branch: 'main',
    theory: {
      title: 'See the system and set targets',
      text: [
        'A diagram helps you see where a change will land. Use deployment files for the topology and source files to check how the app uses it.',
        'A service level objective (SLO) gives the team a target it can measure. Start with the PRD and flag estimates you still need to check.',
      ],
      flow: ['Files and PRD', ['Diagram', 'SLO plan']],
    },
    links: [['Architecture skill', 'docs/reference/skills/architecture.md']],
    files: [PAGE, API, REPO, PRD, COMPOSE],
    docs: {
      [PAGE]: `@page "/orders"
@inject HttpClient OrdersApi

<h1>Orders</h1>

@code {
    private Order[]? orders;

    protected override async Task OnInitializedAsync()
    {
        orders = await OrdersApi.GetFromJsonAsync<Order[]>("/orders");
    }
}`,
      [API]: `namespace Shop.Orders;

public static class OrderEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/orders", List);
    }

    static async Task<Ok<List<Order>>> List(
        OrderRepository repo, CancellationToken ct) =>
        TypedResults.Ok(await repo.All(ct));
}`,
      [REPO]: `namespace Shop.Orders;

public sealed class OrderRepository(OrdersDb db)
{
    public Task<List<Order>> All(CancellationToken ct) =>
        db.Orders.AsNoTracking().ToListAsync(ct);
}`,
      [COMPOSE]: `services:
  orders:
    build: ./src/Orders
    environment:
      OrdersDb__Host: orders-db
    depends_on:
      - orders-db
  orders-db:
    image: postgres:17`,
      [PRD]: `# Monthly orders export
- BG-001: Cut monthly order reporting from 4 hours to 10 minutes by June.
- FR-001: Finance can download one chosen month of orders as CSV.
- AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
- CON-001: Opens in Excel without extra steps (UTF-8 with BOM).
- NFR-001: A large month (about 5,000 orders) is streamed.`,
      [STATE]: JSON.stringify({ userPreferences: { diagramFormat: 'mermaid' } }, null, 2),
      [PLAN]: `# Performance & SLO Plan: Orders CSV export

## Journey and source
- PRD: \`docs/project-planning/orders-export.md\`, issue #128.
- BG-001: Cut monthly reporting time. FR-001: Finance downloads a chosen month.
- NFR-001: A large month (about 5,000 orders) is streamed.

## SLOs
Over a rolling 28 days, count all eligible export attempts for months with orders. Measure from Download to the last byte received. Timeouts and truncated files count against both objectives.
- Download latency [ASSUMPTION]: At least 95% finish within 10 s. Budget: 5% slow or failed.
- Availability [ASSUMPTION]: At least 99.9% complete with a valid CSV. Budget: 0.1% failed.

{peakassumption}
## Load model
[ASSUMPTION] Validate peak traffic with Finance and compare with Orders usage at month-end. Rates below are export starts per minute using representative month sizes.
- Steady: 2/min for 30 min.
- Peak: 12/min for 30 min.
- Spike: 30/min for 5 min.
- Soak: 2/min for 4 h.
{/}

## Test matrix
Tests not executed. Run all profiles for FR-001 in production-like staging with synthetic data.
- Steady and peak: Apply both SLO thresholds to each run. Include 5,000-order months and verify rows are emitted before the full month is loaded (NFR-001).
- Spike: Exercise the concurrency limit. Verify excess work receives a retryable response, with no partial file reported as successful. Check both thresholds again on return to steady load.
- Soak: Apply both thresholds and check for sustained memory or connection growth.
- Verify CSV completeness, March filtering and cancelled-order exclusion against fixture data (AC-001).

## Capacity and degradation
Watch connection pool occupancy and memory with concurrent exports. Cap in-flight exports at the measured safe limit. Return 503 with Retry-After before starting an over-capacity download.

## Observability hooks
Record client download duration, completion and failures for the SLIs. Trace time to first row, response completion and database pool wait to diagnose slow or incomplete exports.

## Backlog
- High: Add client completion and duration telemetry for both SLOs. Depends on export instrumentation.
- High: Validate peak usage and run the test matrix for both SLOs. Depends on telemetry and staging fixtures.
- High: Tune the concurrency limit for availability. Depends on spike results.

> [!CAUTION]
> ${caution}`,
    },
    steps: [
      { title: 'Ask for a diagram', open: COMPOSE, target: 'chatbox', input: diagramPrompt,
        text: 'Attach the files and name the API and storage you want to see.',
        more: 'Compose gives Copilot the service boundary and database dependency. The source and PRD give it the context for #128.',
      },
      { title: 'Choose Mermaid', open: API, target: 'ordersdiagram', add: [STATE],
        text: 'Copilot waits for a format choice. Reply Mermaid to get the diagram in chat.',
        more: 'Copilot saves the format in <code>.copilot-tracking/architecture-diagrams/state.json</code> for later requests.',
        chat: [
          ['you', `${diagramPrompt}<br><b>Attached</b><br>compose.yaml · OrdersPage.razor<br>OrderEndpoints.cs · OrderRepository.cs<br>orders-export.md (PRD)`],
          ['bot', 'For the Orders API and store, do you want ASCII or Mermaid?'],
          ['you', 'Mermaid'],
          ['tool', 'Saved Mermaid as the diagram preference.'],
          ['bot', `<div data-hl="ordersdiagram"><b>Orders API and storage</b>
<pre style="white-space:pre-wrap">flowchart TB
  subgraph stack["Orders Compose stack"]
    api["Orders web app / API"]
    db[("Orders database")]
    api --&gt; db
  end</pre>
<p><b>Legend</b> The box is the Compose boundary. The arrow shows a dependency.</p>
<p><b>Key relationships</b> The Orders page calls <code>GET /orders</code>. The API reads through <code>OrderRepository</code> using the database service named in Compose. The PRD describes the planned CSV download on this path.</p></div>`],
        ],
      },
      { title: 'Ask for objectives', open: PRD, target: 'chatbox', input: sloPrompt,
        text: 'Ask for measurable targets and a test plan for FR-001. Attach the PRD so Copilot can cite NFR-001.',
        more: 'The PRD calls for streaming a large month. Copilot proposes latency and availability targets to review with the owning team.',
      },
      { title: 'Check the assumptions', open: PLAN, target: 'peakassumption', add: [PLAN],
        text: 'Check the peak estimate with Finance before using it to size the service. The load tests are planned and still need to run.',
        more: 'The plan gives each objective a measurement window and an error budget. Review those with the owning team too.',
        chat: [
          ['you', `${sloPrompt}<br><b>Attached</b> orders-export.md (PRD)`],
          ['tool', 'Created <b>2027-01-08-performance-slo-plan.md</b>.'],
          ['bot', `Cited NFR-001 and marked peak traffic as an assumption to validate. Tests not executed.<div class="caution"><b>CAUTION</b><br>${caution}</div>`],
        ],
      },
    ],
  };
});
