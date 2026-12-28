<!-- markdownlint-disable-file MD013 -->
# Tester facts for VS Code and GitHub Copilot

There is no Tester role guide. These selected workflows use a fictional issue #128, orders CSV export.
Type the examples in Copilot Chat. Supply the issue text and relevant workspace files as context.
The example rule for FR-001 is that the export respects the active order filter.

## Skills used

| Skill           | Invocation                            | Chapter topic                 |
|-----------------|---------------------------------------|-------------------------------|
| `requirements`  | `/hve-core:requirements mode=prd`     | Testable acceptance criteria  |
| `rpi`           | `/hve-core:rpi phase=review`          | Review against plan, findings |
| `code-review`   | `/hve-core:code-review`               | Test coverage                 |
| `accessibility` | `/hve-core:accessibility mode=review` | Accessibility review          |
| `rpi`           | `/hve-core:rpi phase=plan`            | Test tasks in a plan          |

Sources: `docs/hve-guide/roles/business-program-manager.md`, `docs/hve-guide/roles/engineer.md`, `docs/hve-guide/roles/tech-lead.md`, `docs/hve-guide/roles/ux-designer.md`. Skill sources below also cover the invocations.

## Simple

### Testable acceptance criteria

`/hve-core:requirements mode=prd Resume the Orders CSV Export PRD for #128. Make FR-001 testable with Given-When-Then. Stop after updating the Build draft.`

* Start with an existing PRD in Build. The skill checks session freshness and previous answers. It shows the PRD CAUTION if still due. Confirm the progress summary's assumptions before continuing. If state is missing or corrupt, confirm reconstruction from the PRD.
* Answer outstanding questions about scope and expected results. Example question: “Which orders belong in the download?” Answer: “Only orders matching the active filter, across all pages.” If title or scope is unclear, clarify the problem, users, success measures and exclusions before drafting.
* Example criterion: Given paid orders on separate pages and an unpaid order, when I filter to Paid and export CSV, then the CSV contains every paid order exactly once and excludes the unpaid order.
* The skill links requirements to goals and checks testability and traceability. Keep this a draft. Later validation requires quality findings, a report and a passing gate or permitted waiver. Finalization requires recorded reviewers and approval status, a passing final gate and no blocking findings.
* Updates `docs/project-planning/<kebab-case-name>.md` and `.copilot-tracking/prd-sessions/<kebab-case-name>.state.json`.

Sources: `plugins/planning/skills/requirements/SKILL.md`, `plugins/planning/skills/requirements/references/prd/workflow.md`, `plugins/planning/skills/requirements/references/_shared/given-when-then.md`.

### Review against plan

`/hve-core:rpi phase=review Review the delivered orders CSV export for #128 against its implementation plan and changes record. Check FR-001 across pages and report test evidence.`

* Use the engineer's existing artifacts. Identify the correct set if alternatives are ambiguous. Missing or stale evidence that prevents a credible comparison blocks review. Supply current artifacts before retrying.
* By default a fresh reviewer compares committed and local changes with plan tasks, requirements, critique if present, changes and validation. PRD citations trigger business alignment checks. The parent verifies evidence before assigning finding IDs and severity.
* Read execution and outcome separately. A complete review can find defects. Incomplete required coverage prevents acceptance. For actionable findings continue directly to the decisions below.
* Writes only `.copilot-tracking/reviews/logs/{{YYYY-MM-DD}}/{{task_slug}}-review.md`.

Sources: `plugins/base/skills/rpi/SKILL.md`, `plugins/base/skills/rpi/references/review.md`, `plugins/base/skills/rpi/references/business-alignment.md`.

### Findings

Continue the same `/hve-core:rpi phase=review`. Example freeform reply if the reviewer verified a first-page-only export:

`Route the #128 FR-001 defect to implementation. Ask for a regression test with paid orders on separate pages and an unpaid order.`

* Standalone review waits for a decision per actionable finding by default. Read the impact, uncertainty and proposed action. Choose **Use suggested action**, **Gather more information**, **Skip this item**, **Finish review decisions** or type an alternative. **Answered in the canvas** appears only with the session canvas open. Use chat if the question tool is unavailable.
* Clarify an ambiguous answer before moving on. Gathering evidence defers or redirects the decision. Skipping preserves the finding. Finishing defers remaining decisions. No actionable findings means no acknowledgment.
* Each reply becomes an `RD-xxx` decision tied to an `RV-xxx` finding. Routes are implement for defects, plan for decisions or multi-step gaps, research for missing evidence and follow-up for residual work. For meaningful residual alignment drift or confirmed divergence, accept or decline a source-owner note draft.
* Updates `.copilot-tracking/reviews/logs/{{YYYY-MM-DD}}/{{task_slug}}-review.md`, including any accepted note. Review suggests commands for accepted routes and stops. Material unresolved findings prevent a conformant outcome.

Sources: `plugins/base/skills/rpi/references/review.md`, `plugins/base/skills/rpi/references/business-alignment.md`, `plugins/base/skills/rpi/templates/review-log.md`.

## Full

Full adds these chapters to Simple.

### Code review for test coverage

`/hve-core:code-review mode=sweep vectors=functional depth=standard Review staged changes for #128. Do the tests catch FR-001 exporting only the first page or including unpaid orders? Separate test presence from execution evidence.`

* Confirm the target if ambiguous. The skill checks local status and untracked files, captures an immutable snapshot of the requested target and opens the Code Review canvas when available. Sweep requires no routine per-area approval.
* Functional review checks real behavior and failure modes, applicable standards and readiness evidence. It verifies findings, reports severity and consequences and includes the review CAUTION. Missing required evidence or schema or revision conflicts stop review until resolved. Human review and posting boxes stay unchecked. No publishing requested.
* Under `.copilot-tracking/reviews/code-reviews/<date>/<review-id>/` expect `snapshots/<snapshot-id>/snapshot.json` with its `files/` evidence, `review-state.json`, `results/<snapshot-id>/<work-id>.json`, canvas-owned `feedback.json` and human-editable `review.md`.

Sources: `plugins/base/skills/code-review/SKILL.md`, `plugins/base/skills/code-review/references/review-contract.md`, `plugins/base/skills/code-review/references/functional.md`, `plugins/base/skills/code-review/references/canvas.md`.

### Accessibility review

`/hve-core:accessibility mode=review scope="Orders export controls" Audit the #128 export button and FR-001 completion message from source only. Flag keyboard and screen reader checks still needed.`

* Audit is the default review type. Resolve scope and tier (standard by default), show the planning CAUTION, inventory included and excluded files, identify applicable frameworks and assess each separately. Check for visual labels without semantic equivalents.
* No routine approval for this source audit. Separate blocking and advisory findings with file and line evidence and remedies. Route unresolved assistive technology checks to human testing. Close with the professional review disclaimer. Separate runtime work requires explicit confirmation before locked npm installation, scanning with `scan.py`, Chrome or NVDA.
* Writes `.copilot-tracking/accessibility/{YYYY-MM-DD}/accessibility-report-{REPO}-{YYYYMMDD}.md`.

Sources: `plugins/trust-and-safety/skills/accessibility/SKILL.md`, `plugins/trust-and-safety/skills/accessibility/references/workflows/reviewer-orchestration.md`, `plugins/trust-and-safety/skills/accessibility/references/workflows/framework-assessment.md`.

### Test tasks in a plan

`/hve-core:rpi phase=plan critique=skip Plan regression tests for #128 FR-001 using the existing export suite. Cover mixed statuses across pages and an empty result. Include validation commands.`

* The skill inspects local tests, code, configuration and requirements. It drafts task IDs, dependencies, expected changes and validation. Answer unresolved material decisions by related group, for example whether an empty export should contain headers. Each answer is recorded before continuing. No acknowledgment when decisions are settled.
* This example assumes sufficient local evidence. Genuine unknowns can trigger research. Unresolvable requirements or critical evidence gaps block readiness. Explicit skip records the critique omission. Human sign-off applies only when required by instructions, domain artifacts or the user. Standalone planning stops before implementation.
* Writes `.copilot-tracking/plans/{{YYYY-MM-DD}}/{{task_slug}}-plan.md`. Conditional research uses `.copilot-tracking/research/{{YYYY-MM-DD}}/{{task_slug}}-research.md`.

Sources: `plugins/base/skills/rpi/SKILL.md`, `plugins/base/skills/rpi/references/plan.md`, `plugins/base/skills/rpi/references/plan-decisions-and-critique.md`, `plugins/base/skills/rpi/templates/implementation-plan.md`.

## What HVE Core does not do for testers

* PRD criteria and plan tasks do not implement tests. Standalone RPI review leaves code and planning inputs unchanged. A route decision does not fix a defect or file a ticket.
* Finding a test does not prove it ran or establish a coverage percentage. Static review cannot settle keyboard behavior or announcement correctness. Harness calibration cannot certify product conformance.

Sources: `plugins/planning/skills/requirements/references/prd/workflow.md`, `plugins/base/skills/rpi/references/plan.md`, `plugins/base/skills/rpi/references/review.md`, `plugins/base/skills/code-review/references/functional.md`, `plugins/trust-and-safety/skills/accessibility/SKILL.md`.

## Guide vs skill

No conflicting instructions found for the selected invocations. The Engineer and Tech Lead guides distinguish standalone diff review from plan review. The UX Designer guide pairs user testing with accessibility review. The skill limits conclusions to what the evidence can establish.

Sources: role guides listed above, `plugins/base/skills/rpi/SKILL.md`, `plugins/base/skills/code-review/SKILL.md`, `plugins/trust-and-safety/skills/accessibility/SKILL.md`.

## Documentation links

Use the matching skill page for each chapter, including RPI for findings. All listed pages exist on upstream mirror `main`. No fork-only feature is used. No page overrides its slug or ID. `docs/docusaurus/docusaurus.config.js` sets `baseUrl` to `/hve-core/` with no `routeBasePath` override.

| File                                     | Site path                                       |
|------------------------------------------|-------------------------------------------------|
| `docs/reference/skills/requirements.md`  | `/hve-core/docs/reference/skills/requirements`  |
| `docs/reference/skills/rpi.md`           | `/hve-core/docs/reference/skills/rpi`           |
| `docs/reference/skills/code-review.md`   | `/hve-core/docs/reference/skills/code-review`   |
| `docs/reference/skills/accessibility.md` | `/hve-core/docs/reference/skills/accessibility` |
