<!-- markdownlint-disable-file MD013 -->
# Tech lead facts for VS Code and GitHub Copilot

Type the examples in Copilot Chat. Issue #128, FR-001, the implementation choices and attached files are fictional. Source paths below pair each skill's SKILL.md with references in that same skill directory.

## Simple

### Architecture decision

`/hve-core:architecture mode=adr Capture a proposed ADR for orders CSV export (#128, FR-001). Compare streaming from the API with a queued export. No handoff yet.`

* Show the ADR Planning CAUTION verbatim on first entry. Confirm entry mode `capture`, project slug (example `orders-csv`) and template (default `madr-v4`). Resume existing state with a summary. For a completed session ask whether to start fresh or supersede.
* Ask one content question per turn and wait. Mechanical confirmations may be grouped. Frame asks scope, decider roles, drivers, repository visibility (public/private/unknown) and diagram format (ASCII/Mermaid, reuse a known preference). For MADR check architecturally significant requirements by trigger (yes/no/unclear) across cost, performance, security, compliance, availability, scalability, maintainability and evolvability. Require explicit confirmation of the Frame summary.
* Decide compares at least two options, trade-offs and consequences. Example choice is streaming for immediate delivery despite long-lived connections. Require explicit confirmation of alternatives, choice, downsides and rationale.
* Govern asks for autonomy. Default `partial` requires batch approval before external writes or handoff records, `manual` approval per artifact, `full` no per-artifact approval. Untrusted sources cap writes at partial and require confirmation for derived durable content.
* Render the diagram, scan sensitive content, validate lineage and frontmatter and allocate the ID. A failed scan blocks writing until the user confirms redaction and a rescan passes. Show final draft, lineage changes and periodic review reminder. Proceed unless the user objects.
* Persist `.copilot-tracking/adr-plans/{slug}/state.json` each turn. Only Govern writes `docs/planning/adrs/{NNNN}-{slug}.md`, updates `.adr-config.yml` and, on supersession, the predecessor ADR.
* For accepted decisions or explicit proposed handoffs, prepare a compact summary and matching peer outputs. Ask which backlog systems if unset (ADO/GitHub opt-in). Repeat CAUTION at handoff, scan and apply tier approvals. Failed gates require user resolution under partial rules. Optional payloads go under `.copilot-tracking/adr-plans/{slug}/handoffs/` with no fixed filename. Summarize handoffs and deferrals.

Source: `plugins/planning/skills/architecture/SKILL.md`, `references/adr/workflow.md`, `references/adr/adr-identity.md`, `references/adr/disclaimer.md`, `references/adr/adr-handoff.md`, `references/adr/lineage-rules.md`, `references/adr/adr-standards.md`.

### Code review

`/hve-core:code-review mode=sweep Review only my staged orders CSV export changes for #128. Check FR-001, CSV quoting and tests. Keep results local.`

* Confirm target identity before capture. Ask if ambiguous. Inspect status, diff and untracked files while keeping the snapshot scoped to staged changes. Stop on missing required evidence, schema or revision conflicts. Reconcile conflicting human edits with the user.
* Default standard sweep maps changes by area, reviews functionality plus applicable standards and readiness, verifies evidence and deduplicates findings. Non-functional perspectives require explicit opt-in. Open the Code Review canvas when available and collect feedback at checkpoints and closeout. No required approval for local delivery.
* Show the canonical Code-Review CAUTION verbatim with findings and in the report. Give severity, vector, consequences, limitations, execution status and outcome. Link the report for human review and leave human checkboxes unchecked. Local evidence cannot become PR inline comments.
* Under `.copilot-tracking/reviews/code-reviews/<date>/<review-id>/` expect `snapshots/<snapshot-id>/snapshot.json`, its `files/` evidence, `review-state.json`, `results/<snapshot-id>/<work-id>.json`, `review.md` and canvas-owned `feedback.json` when used. Source and Git refs stay unchanged.

Source: `plugins/base/skills/code-review/SKILL.md`, `references/review-contract.md`, `references/canvas.md`, `references/code-review-disclaimer.md`, `references/delivery.md`.

## Full (adds)

### Diagrams and SLOs

`/hve-core:architecture mode=diagrams Use the attached infrastructure files to show the orders API and storage for #128 in Mermaid.`

* Ask which folders or services to include if unclear. Resolve format from caller/context then saved preference. If unknown, ask ASCII or Mermaid and wait. Map resources, boundaries and connections from evidence. Return the diagram, legend and key relationships in chat only (Mermaid flowchart here). Create `.copilot-tracking/architecture-diagrams/state.json` if absent when format is chosen and persist a prompted choice. No separate diagram file specified.

`/hve-core:architecture mode=slo Plan latency and availability objectives and load tests for FR-001 orders CSV export (#128). Use the PRD and estimate peak traffic separately.`

* Gather business goals, journey, existing NFRs, traffic and relevant accuracy expectations. Cite existing IDs and flag missing inputs as assumptions to validate. No required approval. Define indicators, targets, error budgets, load model, test matrix, observability and backlog. Write `.copilot-tracking/performance-plans/<date>-performance-slo-plan.md`. Tests remain unexecuted.

Source: `plugins/planning/skills/architecture/SKILL.md`, `references/diagrams/diagrams-workflow.md`, `references/slo-planning.md`.

### Review against plan

`/hve-core:rpi phase=review Compare the delivered orders CSV export for #128 with the attached plan and changes log. Verify FR-001 and its tests.`

* Standalone review skips workflow canvas and session lookup. Resolve ambiguous artifact sets with the user. Missing or stale evidence that prevents comparison blocks review. Check scope, revision, plan markers, critique if present, implementation, tests and cited requirements. Use fresh context by default. Failed required reviewer coverage stops progress until recovered or the user explicitly switches to inline review.
* Verify evidence, separate execution status from acceptance outcome and record findings as `RV-xxx`. For each actionable user decision show evidence, impact and proposed route. Wait for suggested action, gather more information, skip, finish or free text. Clarify ambiguous answers. Skip rejects the route and retains the finding. Finish defers outstanding decisions. Persist each response as `RD-xxx`. Skip the walkthrough when nothing needs deciding.
* For residual work with meaningful source drift or confirmed divergence, offer a stakeholder note. Only include it if accepted. Write only `.copilot-tracking/reviews/logs/{{YYYY-MM-DD}}/{{task_slug}}-review.md`. Recommend commands for accepted routes and stop without editing code or plan.

Source: `plugins/base/skills/rpi/SKILL.md`, `references/review.md`, `references/business-alignment.md`, `templates/review-log.md`.

### hve-builder

`/hve-core:hve-builder mode=review Review the attached CSV export instructions for #128. Check applyTo coverage and whether the FR-001 test guidance is actionable.`

* Resolve the target and requirements from the attachment and prompt. Check activation, frontmatter, specificity and repository conventions. Run relevant local checks, use fresh-context review by default and verify findings at their cited locations. Return Pass, Revise or Blocked with evidence, limitations and next action. If blocked, identify the smallest missing input. No routine approval. Read-only, chat only.

Source: `plugins/base/skills/hve-builder/SKILL.md`, `references/requirements-catalog.md`, `references/review-rubric.md`, `references/stage-dispatch.md`.

### Documentation drift

`/hve-core:documentation mode=drift Compare the orders CSV export changes for #128 with the attached API guide. Check FR-001 column order and quoting examples.`

* Explicit mode skips the opener. Supply changed paths or area, target docs and focus as needed. Map code and config changes to pages, check for missing or stale guidance and recommend edits in chat and `.copilot-tracking/documentation/{{YYYY-MM-DD}}-session.md`. No approval step or documentation edits.

Source: `plugins/delivery/skills/documentation/SKILL.md`, `references/code-doc-mapping.md`, `references/conventions.md`, `references/content-sensitivity.md`.

### Code review extension (suggested)

`/hve-core:git-workflow mode=commit action=message-only Draft a commit message for the staged orders CSV export for #128.`

* Inspect staged changes only. If empty, return `No changes to commit.` and stop. Otherwise show a fenced Conventional Commit message. Chat only, no staging, commit or approval prompt.

Source: `plugins/delivery/skills/git-workflow/SKILL.md`, `references/commit-message.md`.

## Key Skills and Workflows

| Skill           | Invocation                                                                                  | Chapter topic                            |
|-----------------|---------------------------------------------------------------------------------------------|------------------------------------------|
| `architecture`  | `/hve-core:architecture mode=adr\|review\|c4\|diagrams\|slo\|isa95\|telemetry`              | Architecture decision, Diagrams and SLOs |
| `code-review`   | `/hve-core:code-review`                                                                     | Code review                              |
| `rpi`           | `/hve-core:rpi phase=research\|plan\|review\|refine\|full`                                  | Review against plan                      |
| `hve-builder`   | `/hve-core:hve-builder mode=create\|improve\|refactor\|review\|validate\|conformance-tests` | hve-builder                              |
| `documentation` | `/hve-core:documentation mode=audit\|drift\|validate\|author\|spell-check`                  | Documentation drift                      |
| `git-workflow`  | `/hve-core:git-workflow mode=commit\|pr-github\|pr-ado\|gitlab`                             | Code review (suggested Full step)        |

Source: `docs/hve-guide/roles/tech-lead.md`. The Full extension gives the guide's Git workflow a place in the existing Code review chapter.

## Guide vs skill

The guide's invocations are valid selections. The corresponding SKILL.md files cited above also expose these options omitted from the table.

* `rpi` adds phases `implement`, `critique`, `challenge`, `walkthrough`. The guide pairs review and optional refine. Standalone review stops before refine.
* `hve-builder` adds `replace`. `git-workflow` adds `setup`, `merge`, `build-ado`, `pr-reference`.
* `code-review` defaults to `sweep` and also accepts `guided`. The guide's performance example requires explicit opt-in as shown there. No conflicting architecture or documentation modes.

## Documentation links

Use the listed files as page sources. No slug or ID overrides apply. `docs/docusaurus/docusaurus.config.js` sets the site base and leaves the docs route at its default. All listed pages and demonstrated workflows exist on upstream mirror `main`. The skill `git-workflow` also supports GitLab merge requests upstream.

* `docs/hve-guide/roles/tech-lead.md` to `/hve-core/docs/hve-guide/roles/tech-lead`
* `docs/rpi/README.md` to `/hve-core/docs/rpi`
* `docs/reference/skills/architecture.md` to `/hve-core/docs/reference/skills/architecture`
* `docs/reference/skills/code-review.md` to `/hve-core/docs/reference/skills/code-review`
* `docs/reference/skills/rpi.md` to `/hve-core/docs/reference/skills/rpi`
* `docs/reference/skills/hve-builder.md` to `/hve-core/docs/reference/skills/hve-builder`
* `docs/reference/skills/documentation.md` to `/hve-core/docs/reference/skills/documentation`
* `docs/reference/skills/git-workflow.md` to `/hve-core/docs/reference/skills/git-workflow`
