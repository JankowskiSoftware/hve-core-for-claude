// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const page = 'src/Orders/OrdersPage.razor';
  const date = '2027-01-12';
  const report = `.copilot-tracking/accessibility/${date}/accessibility-report-orders-20270112.md`;
  const runbook = ['Real screen reader testing', 'docs/planning/runbooks/accessibility/real-screen-reader-testing.md'];
  const prompt = '/hve-core:accessibility mode=review Audit the implemented Orders month picker, Download button and Retry for #128 FR-001 at standard tier. Check keyboard access and status announcements.';
  const planningCaution = 'This agent is an assistive tool only. It does not provide legal, regulatory, accessibility conformance, or compliance advice …';
  const reviewCaution = 'This agent is an assistive review tool only. It does not provide accessibility conformance certification or legal compliance sign-off …';

  return {
    id: 'a11y', label: 'Accessibility review', role: 'UX designer',
    branch: 'feature/128-orders-csv',
    theory: {
      title: 'Review the export for accessibility',
      text: [
        'The Finance analyst needs to choose a month, start the download, and recover from a failure. The controls and status messages need to work with a keyboard and a screen reader.',
        'Source review can spot missing semantics and show where to make a fix. Keyboard focus and announcements during an actual download need human testing when runtime probes are declined.',
      ],
      flow: ['Scope and tier', 'Source review', ['Blocking', 'Advisory'], 'Human testing'],
    },
    links: [['Accessibility', 'docs/reference/skills/accessibility.md']],
    files: [page],
    docs: {
      [page]: {
        code: `@inject IOrdersCsvDownload Csv
<h1>Orders</h1>
<label for="orders-month">Order month</label>
<input id="orders-month" type="month"
       @bind="month" @bind:format="yyyy-MM" />
@* FR-001, AC-001 *@
<button type="button" disabled="@preparing"
        @onclick="() => Download(month)">Download</button>
@if (preparing)
{
    <p>Preparing CSV…</p>
}
@if (failed)
{
    <p>Could not prepare the CSV.</p>
    <button type="button"
            @onclick="() => Download(requestedMonth)">Retry</button>
}

@code {
    private DateTime month = new(2027, 1, 1);
    private DateTime requestedMonth;
    private bool preparing;
    private bool failed;

    private async Task Download(DateTime selectedMonth)
    {
        requestedMonth = selectedMonth;
        preparing = true;
        failed = false;
        try { await Csv.DownloadAsync(requestedMonth); }
        catch (HttpRequestException) { failed = true; }
        finally { preparing = false; }
    }
}`.split('\n').map((line) => ['', line]),
      },
      [report]: `# Accessibility audit | ${date}
> [!CAUTION]
> **Disclaimer:** ${planningCaution}
## Review Artifacts
| Artifact | Scope | Method |
| \`${page}\` | FR-001 month picker, Download and Retry | Static source review |
**Tier:** Standard. Changed Orders export controls. Runtime probes declined. Other pages and the CSV endpoint are outside scope.
## Blocking
**WCAG 2.2, 4.1.3 | PARTIAL | Medium.** \`${page}:9–17\` inserts plain progress and failure text. Source informs the finding. Keep a status region mounted before Download and update its text on progress and failure. Verify what a real screen reader announces.
## Advisory
**Recovery copy.** \`${page}:15–17\` gives no month in the error. Show the failed request’s month beside Retry so people can distinguish it from the current picker value.
## Evidence still needed
{manualChecks}
- **WCAG 2.2, 2.1.1 and 2.4.3 | NOT_ASSESSED.** Use the keyboard to choose a month and activate Download. Force a failure and check where focus lands when Download is disabled and whether Retry can be reached and activated.
- **WCAG 2.2, 4.1.3 | PARTIAL.** Follow the Real screen reader testing runbook. Record the browser and screen reader, the focus sequence, and what is announced during preparation, failure, and Retry.
{/}
## Professional Review Disclaimer
> [!CAUTION]
> **Disclaimer:** ${reviewCaution}`,
    },
    steps: [
      { title: 'Ask for a source review', target: 'chatbox', open: page, input: prompt,
        text: 'Ask Copilot to audit the implemented Orders export with <code>mode=review</code>.',
        more: 'Name the month picker, Download, and Retry so the audit stays on FR-001. Choose standard tier for this changed surface.' },
      { title: 'Read the caution', target: 'reviewCaution', open: page,
        chat: [
          ['you', prompt],
          ['bot', `<div class="caution" data-hl="reviewCaution"><b>Disclaimer:</b> ${planningCaution}</div>`],
          ['bot', 'Scope is the changed Orders export controls, audit at standard tier. May I run runtime probes?'],
          ['you', 'Use static source evidence only. Skip runtime probes.'],
        ],
        text: 'Copilot shows the caution before inspecting the source and asks before running probes.',
        more: 'Declining probes leaves actual keyboard behavior and screen reader announcements for human testing.' },
      { title: 'Read the findings', target: 'findings', open: page,
        chat: [
          ['tool', `Read <code>${page}</code>`],
          ['bot', 'WCAG 2.2 source review found a label for the month input and native buttons. The excerpt has no controls made from styled links or generic elements.'],
          ['bot', '<span data-hl="findings">Blocking, partial evidence. Progress and failure appear as plain text with no live region. Keep a status region mounted and update its text when the state changes. Advisory. Show the failed month beside Retry.</span>'],
        ],
        text: 'The source shows where progress and failure text appears. It also shows why the failure could go unnoticed with a screen reader.',
        more: 'At standard tier, interaction and announcement defects block changed surfaces and are advisory on legacy surfaces. Core probe failures always block. The blocking finding here is partial until someone verifies the announcement.' },
      { title: 'The report file', target: `file:${report}`, open: report, add: [report],
        chat: [['tool', `Created <code>${report}</code>`]],
        text: 'Open the dated audit report to see the reviewed file, findings, and proposed fixes.',
        more: 'The artifact table and line references let someone reproduce the source review. The professional review disclaimer closes the report.' },
      { title: 'What a person still tests', target: 'manualChecks', open: report, link: runbook,
        text: 'Use the keyboard through Download and Retry, then repeat with a screen reader and record what it announces.',
        more: 'Check the picker name and selected value, focus when Download becomes disabled, and whether preparation and failure are announced without moving focus. A qualified reviewer validates the findings and the fixes.',
      },
    ],
  };
});
