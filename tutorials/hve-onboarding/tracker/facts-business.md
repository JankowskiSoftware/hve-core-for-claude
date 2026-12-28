<!-- markdownlint-disable-file MD013 -->
# Business path in VS Code with GitHub Copilot

Type the examples in Copilot Chat. Orders CSV export, #128, FR-001 and example filenames are fictional. Substitute the paths each step returns.
Each source line names the skill file. Resolve its references relative to that file.

## Simple

### Research

* `/hve-core:rpi phase=research Use attached issue #128 and workspace evidence to investigate manual orders reconciliation. What would CSV export solve?`
* It frames questions, gathers and checks evidence and assesses planning readiness. Answer unresolved material decisions in dependency order and approve any proposed scope expansion. It records answers and stops after Research, even if ready for Plan.
* Output `.copilot-tracking/research/{{YYYY-MM-DD}}/{{task_slug}}-research.md`.

Source: `plugins/base/skills/rpi/SKILL.md`, `references/research.md`, `references/research-waves.md`.

### BRD

* `/hve-core:requirements mode=brd Use the research for #128 to define the business need for orders CSV export. Operators retype totals during reconciliation.`
* BRD and PRD each show a planning caution before work. Answer context questions and refine unresolved checklist items. Confirm progress and assumptions on resume. Decide whether to accept proposed RPI work or proceed directly. Only humans complete review boxes.
* Discover asks about problem, scope, owners, constraints and assumptions. Clear title and scope trigger document and state creation together. Define develops goals and requirements and checks quality. Resolve blocking findings and document authorized waivers where allowed.
* **BRD approval** occurs in Govern. Record required reviewers, human signoff decisions, version and lineage. Publish the approved version and handoff after passing the quality gate.
* Outputs `docs/project-planning/<kebab-case-name>-brd.md`, `.copilot-tracking/brd-sessions/<kebab-case-name>.state.json` and `.copilot-tracking/brd-sessions/<brd-name>.handoff.yml`.

Source: `plugins/planning/skills/requirements/SKILL.md`, `references/brd/workflow.md`, `references/brd/quality-review.md`, `references/_shared/rpi-research-integration.md`.

### PRD

* `/hve-core:requirements mode=prd Use .copilot-tracking/brd-sessions/orders-export.handoff.yml to define FR-001 for exporting filtered orders to CSV in #128. Include testable acceptance criteria.`
* Assess validates available BRD input. Discover asks for title, problem, users, success metrics and boundaries. Create seeds document and state. Build traces requirements to goals and personas, adds measurable nonfunctional requirements and EARS or Given-When-Then criteria. Integrate resolves conflicts or explicitly defers references. Confirm reconstructed state if missing or corrupt on resume.
* **PRD approval** follows Validate. Resolve findings and meet quality and coverage gates. Finalize checks drift and records version, reviewers and human approval status. Pass approved PRD and traceability to backlog planning. No tracker writes.
* Outputs `docs/project-planning/<kebab-case-name>.md` and `.copilot-tracking/prd-sessions/<prd-name>.state.json`.

Source: `plugins/planning/skills/requirements/SKILL.md`, `references/prd/workflow.md`, `references/prd/quality-review.md`.

#### Commit the business documents

* `/hve-core:git-workflow mode=commit Commit the approved orders-export-brd.md and orders-export.md for #128 locally.`
* Stop for unverifiable HEAD, no candidates or a partially staged path. Select whole paths before staging, retaining previously staged paths and complete rename/copy pairs. **Confirm the exact staged set** after staging. Rejection or mismatch rolls back only newly staged paths. Stop on hook failure.
* Message in chat only. Git creates a local Conventional Commit. No new document, push or merge request.

Source: `plugins/delivery/skills/git-workflow/SKILL.md`, `references/commit-message.md`.

### Tickets

* `/hve-core:backlog mode=decompose platform=gitlab Plan tickets from docs/project-planning/orders-export.md for FR-001. Check existing #128 in the current GitLab project before proposing new work.`
* Supply missing PRD or project and resolve contradictory scope. It inspects code, existing coverage, capabilities, labels, milestones and hierarchy. Resolve unverified fields or parents flagged `needs_review`. Planning leaves GitLab unchanged.
* Under `.copilot-tracking/gitlab-issues/prds/<artifact-normalized-name>/` it writes `planning-log.md`, `artifact-analysis.md`, `issues-plan.md` and `handoff.md`.
* **Approve the ticket list before execution.** Review creates, updates and links. Only a human can clear required human-review boxes. Leave operation boxes for execution.
* `/hve-core:backlog mode=execute run platform=gitlab Apply the reviewed .copilot-tracking/gitlab-issues/prds/orders-export/handoff.md for #128. Show the dry run first.`
* Confirm host and project. It checks glab identity, destination of every item and sanitized payloads. Stop on unchecked reviews, unavailable write access, destination mismatch or unresolved references. **Approve the ordered dry run before live writes.** Default partial autonomy also asks for creates, links, comments, transitions or closes and ambiguous duplicates. Validated low-risk non-state updates can proceed automatically.
* Beside the handoff, `handoff-dryrun.md` records simulation. Live execution logs each operation in `handoff-logs.md`, creates parents first and uses only successful live IDs to resume. Stop for missing IDs.

Source: `plugins/delivery/skills/backlog/SKILL.md`, `references/prd-decomposition.md`, `references/workflows.md`, `references/gitlab/platform.md`, `references/gitlab/hierarchy.md`, `references/gitlab/operations.md`, `references/gitlab/execute.md`.

## Full adds

### Meeting intake

* `/hve-core:requirements mode=meeting-intake Find last week's orders CSV export meeting with operations in WorkIQ. Extract proposed updates to FR-001 for #128.`
* Review the sensitivity warning, confirm classification and give written acknowledgment for Highly Confidential material stored unencrypted. WorkIQ EULA acceptance follows classification. Confirm new versus update, existing references, topic, dates, participants and project. Confirm meeting selection and correct or approve participant authority tiers before extraction.
* Review attributed requirements, decisions, actions and open questions. Validate lower-authority claims explicitly. Confirm synthesis before handoff. If query budget runs out choose partial synthesis or continuation later. Confirm next action on resume. Confirm completed handoff, then separately consent to deletion if desired.
* Outputs `.copilot-tracking/prd-sessions/<kebab-case-name>-transcript-analysis.md` and `.copilot-tracking/prd-sessions/<kebab-case-name>-transcript.state.json`. Use confirmed findings in PRD intake.

Source: `plugins/planning/skills/requirements/SKILL.md`, `references/meeting-extraction.md`.

### Hypothesis

* `/hve-core:requirements mode=hypothesis Create an outcome hypothesis for #128 using the attached aggregate reconciliation times. Would CSV export reduce manual work?`
* Clarify create versus assess and supply evidence. Individual personal or sensitive measurement pauses for privacy review. It scores readiness before drafting. Investigate requires more evidence. Missing canonical caution blocks delivery.
* Chat only unless you accept saving the displayed Ready or Provisional draft and confirm the destination. Default `docs/planning/outcome-hypotheses/yyyy-mm-dd-<short-slug>-outcome-hypothesis.md`. Ready saves as Draft. Only explicit human approval plus eligibility permits Committed status. BRD handoff requires a persisted Committed source with a workspace-relative path and complete goal fields.

Source: `plugins/planning/skills/requirements/SKILL.md`, `references/outcome-hypothesis/workflow.md`, `references/outcome-hypothesis/readiness-and-validation.md`.

### Risk register

* `/hve-core:requirements mode=risk-register Assess accidental disclosure and incomplete orders CSV exports for FR-001 in #128.`
* Supply missing project context, milestones, stakeholders, dependencies and systems. It ranks risks by probability times impact and plans mitigations. Qualified risk and security reviewers must validate before use. Stop before external or tracker publication.
* Outputs `docs/risks/risk-register.md` and `docs/risks/risk-mitigation-plan.md`. Variants under `docs/risks/` include `risk-register-YYYY-MM-DD.md` for snapshots and `risk-register-[project-name].md` for multi-project repositories.

Source: `plugins/planning/skills/requirements/SKILL.md`, `references/risk-register/risk-register.md`.

### Proposal

* `/hve-core:requirements mode=proposal Draft and render an internal response to “Can operators export filtered orders?” Use approved docs/project-planning/orders-export.md FR-001 for #128.`
* Clarify analyze, contribute or draft if unclear. Resolve ambiguous domains or question mappings. It traces questions to approved sources and claims. Invalid continuation or unreadable named source stops the operation. Missing or conflicting evidence blocks affected claims. Humans own commitments, approval and release.
* Under `.copilot-tracking/proposal-responses/<response-slug>/` it updates `response-evidence.yml`. Only the requested rendering adds `response-draft.md`.

Source: `plugins/planning/skills/requirements/SKILL.md`, `references/proposal-response/workflow.md`.

### Backlog grooming and sprint plan

* GitHub example only, using a separate fictional issue. `/hve-core:backlog mode=groom platform=github Assess orders CSV issue #128 for missing acceptance criteria. Advice only.`
* Identify repository and issue. Missing scope or evidence stops assessment. It assesses or defers the issue and recommends changes. Interactive state goes under `.copilot-tracking/github-issues/backlog/<scope>/` with no fixed filename specified by grooming. Optional reviewed `handoff.md` permits title/body updates or a comment. Apply ticket execution approvals above, recheck freshness and seek renewed approval if stale.
* `/hve-core:backlog mode=plan sprint platform=gitlab Check next milestone capacity, dependencies and gaps for orders CSV export #128.`
* Resolve project and target milestone. It compares assigned and unplanned work, uses weight where licensed or issue counts otherwise, and ranks candidates. No tracker approval or mutation. Outputs `planning-log.md` and `sprint-plan.md` in `.copilot-tracking/gitlab-issues/sprint/<scope-name>/` using the normalized milestone name.

Source: `plugins/delivery/skills/backlog/SKILL.md`, `references/github/grooming.md`, `references/github/operations.md`, `references/sprint-planning.md`, `references/gitlab/platform.md`.

### Engagement reporting

* `/hve-core:engagement-reporting mode=report Draft an internal weekly-standard Markdown report for last week on orders CSV export #128 and FR-001. No distribution.`
* Confirm type, period, audience and format. Resolve missing engagement or stakeholder settings in `engagement.yaml` and unsafe paths. Before writing, require effective ignore protection for that file, `.working/`, `reports/` and `transcripts/`. Read the notice and explicitly authorize WorkIQ and any required EULA acceptance. Ask before exceeding research budgets. Supply direction on material gaps.
* Research files under `.working/{date}-{report-type}/research/` as applicable are `workiq-findings.md`, `board-findings.md`, `transcript-findings.md`, `manual-input.md` and `coverage.md`. Routine review checks claims and template inline. Resolve unsupported claims and decide material Council edits if enabled.
* **Approve the final draft before saving** under `reports/` (filename unspecified). Optional enabled Outlook draft requires separate post-save approval and never sends. Confirm separately before deleting the unencrypted session folder.

Source: `plugins/planning/skills/engagement-reporting/SKILL.md`, `references/research.md`, `references/report-contract.md`, `references/conventions.md`, `references/distribution.md`.

## Key Skills and Workflows

| Guide | Skill                  | Invocation                                                                                  | Chapter topic                                                 |
|-------|------------------------|---------------------------------------------------------------------------------------------|---------------------------------------------------------------|
| BPM   | `requirements`         | `/hve-core:requirements mode=brd\|prd\|hypothesis\|meeting-intake\|proposal\|risk-register` | BRD, PRD, meeting intake, hypothesis, risk register, proposal |
| BPM   | `engagement-reporting` | `/hve-core:engagement-reporting mode=report\|review\|council\|distribute`                   | Engagement reporting                                          |
| BPM   | `backlog`              | `/hve-core:backlog mode=groom\|plan`                                                        | Tickets, backlog grooming and sprint plan                     |
| BPM   | `rpi`                  | `/hve-core:rpi phase=research`                                                              | Research                                                      |
| BPM   | `ux-design`            | `/hve-core:ux-design mode=coach\|artifact`                                                  | no chapter topic yet, suggest Map the export journey          |
| BPM   | `design-thinking`      | `/hve-core:design-thinking mode=coach`                                                      | no chapter topic yet, suggest Validate reconciliation needs   |
| BPM   | `git-workflow`         | `/hve-core:git-workflow mode=commit\|pr-github\|pr-ado`                                     | PRD, commit the business documents                            |
| TPM   | `requirements`         | `/hve-core:requirements mode=brd\|prd\|proposal\|hypothesis\|risk-register`                 | BRD, PRD, meeting intake, hypothesis, risk register, proposal |
| TPM   | `backlog`              | `/hve-core:backlog mode=plan\|decompose\|groom\|execute\|jira`                              | Tickets, backlog grooming and sprint plan                     |
| TPM   | `design-thinking`      | `/hve-core:design-thinking mode=coach`                                                      | no chapter topic yet, suggest Validate reconciliation needs   |
| TPM   | `ux-design`            | `/hve-core:ux-design mode=coach\|artifact`                                                  | no chapter topic yet, suggest Map the export journey          |
| TPM   | `engagement-reporting` | `/hve-core:engagement-reporting`                                                            | Engagement reporting                                          |
| TPM   | `rpi`                  | `/hve-core:rpi phase=research` or `/hve-core:rpi phase=full`                                | Research                                                      |

Sources: `docs/hve-guide/roles/business-program-manager.md` (BPM) and `docs/hve-guide/roles/tpm.md` (TPM), Key Skills and Workflows.

The two uncovered rows need a Full step: `/hve-core:ux-design mode=artifact op=map-journey project=orders subject=csv-export Map today's reconciliation for #128.` writes `.copilot-tracking/ux-artifacts/orders/csv-export/map-journey.md`. For artifact stops and Design Thinking coaching, see `facts-ux-designer.md`. Source: `plugins/planning/skills/ux-design/SKILL.md`, `references/ux-artifacts/workflow.md`.

## Guide vs skill

* BPM suggests creating stories with groom. TPM also describes general story coaching. Groom is GitHub issue advice with limited writeback. Use decompose then execute for ticket creation. TPM lists ADO, GitHub and Jira. GitLab backlog support is fork-only.
* TPM names meeting intake in the purpose but omits `mode=meeting-intake` from its invocation. BPM's prioritization example needs a measurable outcome and evidence for hypothesis work.

Sources: Both role guides above, `plugins/delivery/skills/backlog/SKILL.md`, `plugins/delivery/skills/backlog/references/github/grooming.md`, `plugins/planning/skills/requirements/SKILL.md`, `plugins/planning/skills/requirements/references/outcome-hypothesis/workflow.md`.

## Documentation links

The pages have no slug or ID override. `docs/docusaurus/docusaurus.config.js` uses base URL `/hve-core/` and the default docs route. Upstream backlog documentation omits this fork's GitLab additions.

| Source page                                        | Site path                                                 |
|----------------------------------------------------|-----------------------------------------------------------|
| `docs/hve-guide/roles/business-program-manager.md` | `/hve-core/docs/hve-guide/roles/business-program-manager` |
| `docs/hve-guide/roles/tpm.md`                      | `/hve-core/docs/hve-guide/roles/tpm`                      |
| `docs/reference/skills/requirements.md`            | `/hve-core/docs/reference/skills/requirements`            |
| `docs/reference/skills/backlog.md`                 | `/hve-core/docs/reference/skills/backlog`                 |
| `docs/reference/skills/rpi.md`                     | `/hve-core/docs/reference/skills/rpi`                     |
| `docs/reference/skills/engagement-reporting.md`    | `/hve-core/docs/reference/skills/engagement-reporting`    |
| `docs/reference/skills/git-workflow.md`            | `/hve-core/docs/reference/skills/git-workflow`            |
| `docs/reference/skills/ux-design.md`               | `/hve-core/docs/reference/skills/ux-design`               |
| `docs/reference/skills/design-thinking.md`         | `/hve-core/docs/reference/skills/design-thinking`         |
