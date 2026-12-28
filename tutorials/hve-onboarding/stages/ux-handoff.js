// cspell:ignore chatbox
// Fictional walkthrough for issue #128.
(window.STAGES ||= []).push(() => {
  const ux = '.copilot-tracking/ux-artifacts/orders/csv-export';
  const sketch = `${ux}/sketch-structure.md`;
  const handoff = `${ux}/prepare-handoff.md`;
  const research = '.copilot-tracking/research/2027-01-04/orders-csv-export-research.md';
  const dt = '.copilot-tracking/dt/orders';
  const state = `${dt}/coaching-state.md`;
  const summary = `${dt}/handoff-summary-implementation-space.md`;
  const topic = '.copilot-tracking/research/orders-research-topic.md';
  const page = 'src/Orders/OrdersPage.razor';
  const endpoints = 'src/Orders/OrderEndpoints.cs';
  const uxLink = ['UX design skill', 'docs/reference/skills/ux-design.md'];
  const rpiLink = ['RPI workflow', 'docs/rpi/README.md'];
  const dtLink = ['Design Thinking skill', 'docs/reference/skills/design-thinking.md'];
  const prepare = `/hve-core:ux-design mode=artifact op=prepare-handoff project=orders subject=csv-export source=${sketch} For #128 FR-001, describe Download and Retry. Leave empty results open.`;
  const investigate = `/hve-core:rpi phase=research Read ${handoff} for #128 FR-001. Can Retry reuse the original month with the current API? Compare empty-result options.`;
  const exit = '/hve-core:design-thinking mode=rpi-handoff project-slug=orders Prepare the Implementation Space exit for #128 FR-001 after Method 9. Flag unverified retry assumptions for research.';

  return {
    id: 'ux-handoff', label: 'Hand off to RPI', role: 'UX designer', branch: 'main',
    theory: {
      title: 'Carry design intent into research',
      text: [
        'The Finance analyst spends about 4 hours a month copying orders by hand. The handoff carries the intent behind FR-001 and shows engineering where the experience still needs a decision.',
        'Give RPI the handoff path and a question about the current code. Research records the evidence and your answer so a later Plan can use both.',
      ],
      flow: ['Sketch', 'Handoff file', 'Research', 'Plan'],
    },
    links: [uxLink, rpiLink, dtLink],
    files: [page, endpoints, sketch],
    docs: {
      [page]: '@page "/orders"\n\n<h1>Orders</h1>\n\n<OrderList />',
      [endpoints]: 'public static void Map(WebApplication app)\n{\n    app.MapGet("/orders", List);\n}',
      [sketch]: `# UX Artifact: csv-export
## Artifact Context
Project: orders · Subject: csv-export · Mode: sketch-structure
Source: #128 FR-001 and the supplied design brief
## Screen
- \`${page}\`: month picker and Download.
- While preparing, Download is disabled.
- On failure, show Retry.
## Open
- Empty-month behavior and retry mechanics need decisions.`,
      [handoff]: `# UX Artifact: csv-export
## Artifact Context
- Project: orders · Subject: csv-export
- Mode: prepare-handoff · Status: complete
- Sources: \`${sketch}\` and #128 FR-001
## Observed
- None.
## Reported
- Finance copies orders by hand, about 4 hours a month (case brief).
## Assumed
- Retry can reuse the requested month (sketch; verify in code).
{handoffQuestions}
## Unresolved
- What should an empty month show or download? Product owner.
- Can Retry reuse the original month? Orders team.
{/}
## Experience Flow
| State | User action | System response | Exit | Recovery | Basis |
| Ready | Pick month and press Download | Start preparing CSV | Preparing | Retry on failure | Reported design brief |
| Preparing | Wait | Disable Download | CSV ready or failure | Show Retry on failure | Reported design brief |
| Failed | Press Retry | Prepare again | CSV ready or failure | Retry again | Reported design brief |
## Design Rationale
- A monthly CSV replaces manual copying (Reported, case brief).
## Inclusion and Accessibility Handoff
- Inclusion decisions: none supplied.
- Technical conformance: Can a keyboard user reach Retry?
- Design Intent Record candidate: none.
## Engineering Questions
- Where should the requested month be kept for Retry? Orders team.
## Acceptance Inputs
| Outcome | Basis |
| The CSV covers the chosen month | Reported, #128 FR-001 |
| Download is disabled during preparation | Reported, sketch |
| Retry appears on failure | Reported, sketch |
## Human Review
> [!CAUTION]
> **Disclaimer:** This agent is an assistive coaching tool only. It does not conduct user research, observe stakeholders, or speak for the people whose problems you are designing for…
- [ ] Reviewed and validated by a qualified human reviewer`,
      [research]: `# Task Research: Orders CSV export
## Executive Summary
FR-001 needs a CSV request for the month the analyst chose.
## What You May Not Know
The selected month can change before the analyst retries.
## Findings
- Evidence-backed: \`${endpoints}\` (\`Map\`) registers the list route. There is no CSV route to reuse (C1).
- If the picker changes after a failure, reading its current value on Retry could export a different month.
## Recommendation and Alternatives
- Keep the original request month for Retry.
- For an empty month, a page message explains why no file arrived. A header-only CSV gives Finance an Excel-ready record. Product owns the choice.
## Scope and Questions
- Retry target and empty results for #128.
{retryDecision}
## Decisions and Feedback
- D1: UX designer confirmed Retry repeats the month from the failed request.
{/}
## Risks and Open Questions
- Empty-month behavior awaits a Product decision.
## Planning Readiness and Next Step
- Ready for a scoped Retry plan. Keep the empty-month behavior open.
## Research Record
- Wider: traced the Orders page and route registration.
- Deeper: checked what the registered route supports (C1).
- Contrarian: considered a picker change between failure and Retry.`,
      [state]: `project:
  name: "Monthly orders export"
  slug: orders
current:
  method: 9
  space: implementation
  phase: "Handoff complete"
methods_completed: [1, 2, 3, 4, 5, 6, 7, 8, 9]
transition_log:
  - type: lateral
    from_method: 9
    to: "rpi:research"
    tier: comprehensive
    date: "2027-01-04"
    rationale: "Carry prototype evidence into retry research"
session_log:
  - date: "2027-01-04"
    method: 9
    summary: "Designer confirmed retry research handoff"`,
      [summary]: `---
exit_point: "implementation-spec-ready"
dt_method: 9
dt_space: "implementation"
handoff_target: "rpi:research"
date: "2027-01-04"
tier: "comprehensive"
---
# Implementation Space Handoff
## Artifacts
- Registered prototype, analyst walkthrough and iteration findings summarized in \`${topic}\`.
## Constraints
- FR-001: download orders for a chosen month.
## Assumptions
- Unknown: whether production Retry can reuse the original request month.`,
      [topic]: `---
description: "Investigate Retry for monthly Orders CSV export"
---
# Research Topic
For #128 FR-001, how can the production Orders page retain the original month on Retry?
## Validated Implementation Evidence
- The analyst completed the month-to-download walkthrough in the prototype. Retry used a simulated failure.
## Problem and Solution Space Lineage
- The analyst reported about 4 hours of monthly copying. The prototype put a month picker and Download on Orders.
## Known Constraints
- Keep Download disabled while preparing. Show Retry on failure.
## Investigation Priorities
- Unknown: confirm whether production can repeat the failed month's request.
- Unknown: find the options for empty results for Product to review.
## DT Artifact Paths
- \`${state}\`
- \`${summary}\``,
    },
    steps: [
      {
        title: 'Prepare the handoff', open: sketch, target: 'chatbox', input: prepare,
        text: 'Pass the sketch path to <code>prepare-handoff</code> and name the states to carry into engineering.',
        more: 'The sketch describes the screen. The handoff adds system responses, recovery, design rationale and inputs for acceptance criteria.',
      },
      {
        title: 'Read the open questions', open: handoff, target: 'handoffQuestions',
        add: [handoff],
        chat: [
          ['you', prepare],
          ['tool', 'Created <b>prepare-handoff.md</b>'],
          ['bot', 'The handoff is ready for human review. I left empty results with Product and retry feasibility with the Orders team.'],
        ],
        text: 'Read the open questions with their owners. Check the evidence and recovery flow before passing the file on.',
        more: 'This local file is gitignored. If the team needs a permanent record, copy the reviewed material into committed documentation.',
      },
      {
        title: 'Start research with the file', open: handoff, target: 'retryQuestion',
        add: [research], link: rpiLink,
        chat: [
          ['you', investigate],
          ['bot', `In <code>${research}</code> I recorded what the routes support. The current API has a list route, so the CSV request still needs a design.`],
          ['bot', '<div data-hl="retryQuestion">If the picker changes after a failure, should Retry use the original month or the new selection?</div>'],
        ],
        text: 'Start a separate Research request with the handoff path. Copilot checks the code and brings the retry choice back to you.',
        more: 'Research starts broad, verifies the relevant code and checks counterexamples. A changed month selection shows why the retry rule matters.',
      },
      {
        title: 'Answer the decision', open: research, target: 'retryDecision',
        link: rpiLink,
        chat: [
          ['you', 'Retry the original month. Leave the empty-month experience for Product to decide.'],
          ['tool', 'Saved the decision in <b>orders-csv-export-research.md</b>'],
          ['bot', 'The retry scope is ready for a separate Plan request. Product still owns the empty-month decision.'],
        ],
        text: 'Confirm which month Retry should use. The dated research file keeps that decision with the evidence and the remaining gap.',
        more: 'Standalone Research stops here. A later Plan request can use this file to scope Retry while Product resolves empty results.',
      },
      {
        title: 'Hand off from Design Thinking', full: true, open: topic, target: 'dtResearch',
        add: [state, summary, topic], link: dtLink,
        chat: [
          ['you', exit],
          ['bot', 'The coaching state records work through Method 9. Prototype walkthrough: validated. Production retry: unknown. Should I hand off with Retry as a research priority?'],
          ['you', 'Yes. Compile the handoff and flag production Retry for research.'],
          ['tool', 'Updated <b>coaching-state.md</b> and wrote the Implementation Space summary and research topic.'],
          ['bot', `<div data-hl="dtResearch">Start a separate request with <code>/hve-core:rpi phase=research</code> and ask it to investigate Retry for #128 FR-001 using <code>${topic}</code>.</div>`],
        ],
        text: 'If you worked through Design Thinking, confirm the space exit and carry its evidence and gaps into Research.',
        more: 'After Method 9, this is a comprehensive handoff. The skill logs the transition in coaching state, writes the summary and prepares a standalone research topic. If coaching state is missing, it asks you to confirm the project.',
      },
    ],
  };
});
