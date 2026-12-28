<!-- markdownlint-disable-file MD013 -->
# Engineer fact sheet

VS Code Copilot Chat examples assume the All plugin. Attach the fictional #128 issue and FR-001 where needed. Branches and test cases are examples. The guide uses bare commands for repository copies.

Source: `docs/hve-guide/roles/engineer.md`. Each source key names the skill file and anchors relative references below.

* RPI = `plugins/base/skills/rpi/SKILL.md`
* Git = `plugins/delivery/skills/git-workflow/SKILL.md`
* CR = `plugins/base/skills/code-review/SKILL.md`
* Builder = `plugins/base/skills/hve-builder/SKILL.md`

## Simple

### Plan

`/hve-core:rpi phase=plan Plan orders CSV export for #128 against attached FR-001. Include tests for commas and quotes.`

* Inspect local patterns and dependencies, map requirements to tasks and validation. Research genuine gaps and critique complex plans by default. Simple plans can skip critique. See Full for conditional outputs.
* Answer unresolved material choices by related group after seeing evidence, options and recommendation. Give freeform direction on significant trade-offs. No acknowledgment when settled. Missing critical evidence blocks readiness. Open blocking findings require revision.
* Write `.copilot-tracking/plans/{{YYYY-MM-DD}}/{{task_slug}}-plan.md`. Stop here. Fresh standalone phases never chain, load session state or open the canvas. Keep date and lower-kebab task slug consistent. Source: RPI, `references/plan.md`, `references/plan-decisions-and-critique.md`.

### Implement

`/hve-core:rpi phase=implement Implement the attached approved #128 plan including FR-001 tests.`

* A direct request suffices for a ready plan. Supply missing dependencies, confirm direction on blockers or unready plans and recover or explicitly override incomplete selected critique before affected tasks.
* Edit scoped project files in dependency order, validate, update plan markers and guidance, log results and follow-ups in `.copilot-tracking/changes/{{YYYY-MM-DD}}/{{task_slug}}-changes.md`. Pause affected work for unresolved significant changes, departures or workarounds needing a decision. Stop at requested scope (whole plan, `Pxx` or `Pxx-Txx`). Source: RPI, `references/implement.md`.

### Review

`/hve-core:rpi phase=review Check the #128 diff and changes log against the plan and FR-001. Verify CSV escaping tests.`

* Compare actual behavior, validation and coverage with plan and changes. Check cited business sources for drift. Restore missing or stale evidence if comparison fails. Source stays unchanged.
* For actionable RV findings accept suggestion, gather evidence, skip, finish decisions or provide another route. Log RD decisions before continuing. Skips leave issues unresolved. For meaningful drift or confirmed divergence decide whether to request a stakeholder note draft.
* Write `.copilot-tracking/reviews/logs/{{YYYY-MM-DD}}/{{task_slug}}-review.md`. Review and Refine skip questions without actionable findings. Source: RPI, `references/review.md`, `references/business-alignment.md`.

### Canvas

`/hve-core:rpi Plan and implement orders CSV export #128 in manual mode. Show the RPI Workflow canvas and stop after implementation.`

* Use this bounded sequence instead of separate invocations to see progress. When offered, `hve-core-rpi-workflow` opens once and connects when state appears. Choose a provider if tied. Continue in chat if unavailable.
* Request, disable or skip Challenge, Research, Critique or Refine. Feedback is checked before questions, at transitions, after tasks and at turn end. Select `Answered in the canvas` to collect an answer submitted there.
* Resolve Plan questions and explicitly approve implementation in this session's chat or through verified approval of this task's current plan revision on its own canvas. Comments, forwarded approvals and stale clicks cannot advance it. Confirm again if unclear.
* Uses `.copilot-tracking/rpi-sessions/{{YYYY-MM-DD}}/{{session_slug}}/{{task_slug}}-state.json` and active phase files. No separate canvas report. Source: RPI, `references/canvas.md`, `references/orchestration.md`.

### Merge request

`/hve-core:git-workflow mode=gitlab Create a GitLab MR from feature/orders-csv to main titled "feat(orders): export CSV" referencing #128 and FR-001.`

* Assume an already pushed branch. Resolve uncertain host or project. Check Python 3.12+, `GITLAB_URL`, `GITLAB_PROJECT` or origin and authentication. Complete OAuth login or device authorization if needed (`GITLAB_OAUTH_CLIENT_ID`), or use explicit legacy-token mode.
* Verify source, target, title and description. Explicitly confirm before the bundled Python CLI runs `mr-create` with JSON. Updates, comments, pipeline runs and logout each require explicit confirmation. Use project IID for later reads.
* Local result is chat only plus remote MR. POSIX OAuth storage defaults to `$XDG_DATA_HOME/hve-core/gitlab/gitlab-token.json` or `~/.local/share/hve-core/gitlab/gitlab-token.json`. Source: Git, `references/gitlab.md`, `references/merge-conventions.md`.

## Full adds

### Research

`/hve-core:rpi phase=research Investigate how #128 can reuse existing order filters and CSV writers for FR-001.`

Clarify uncertain question or trusted root. Inspect sources in waves, compare alternatives and gaps. Answer unresolved material decisions by group as in Plan. Missing indispensable sources or failed persistence block completion. Write `.copilot-tracking/research/{{YYYY-MM-DD}}/{{task_slug}}-research.md` without changing source. Source: RPI, `references/research.md`, `references/research-waves.md`.

### Critique and challenge

* `/hve-core:rpi phase=challenge Challenge the assumption that #128 exports every matching order.` Confirm scope first. Answer adaptive skeptical questions about boundaries, failures and evidence until exhausted, or skip or end anytime. Record answers and gaps in `.copilot-tracking/challenges/{{YYYY-MM-DD}}/{{task_slug}}-challenge.md`.
* `/hve-core:rpi phase=critique Stress-test the attached #128 plan for missing FR-001 cases and unverifiable tests.` Assess feasibility, dependencies and validation without editing the plan. Return Pass, Revise or Blocked with PC findings in `.copilot-tracking/reviews/plans/{{YYYY-MM-DD}}/{{task_slug}}-plan-critique.md`. Follow-ups can use `-plan-critique-2.md`.
* No routine critique approval. Inside Plan the planner resolves required findings. Recover missing assessments or explicitly change isolation or skip where allowed. Repeated interruption without changed prerequisites or oscillating fixes halts readiness. Source: RPI, `references/challenge.md`, `references/plan-critique.md`, `references/plan-decisions-and-critique.md`.

### Refine

`/hve-core:rpi phase=refine Look for redundant CSV formatting and duplicated tests in #128.`

Inspect removable complexity without edits or acceptance certification. Supply missing scope evidence if blocked. For actionable RF findings choose suggested action, gather information, keep implementation, finish, give custom direction or route broader redesign or upgrades to a new session. Log FD decisions in `.copilot-tracking/reviews/logs/{{YYYY-MM-DD}}/{{task_slug}}-refinement.md`. Source: RPI, `references/refine.md`.

### Full RPI

`/hve-core:rpi phase=full review=review+refine Deliver #128 orders CSV export against attached FR-001 with tests.`

* Clarify ambiguous resumes and renew unclear authority. If progression is unspecified answer “How would you like us to work on this?” or supply custom instructions.
* “Handle it end to end” authorizes automatic progress and evidence-backed decisions. “Keep going, but check with me” retains material decisions. “Plan with me” also stops for direct implementation approval. “Work through each phase with me” waits for explicit advancement at every phase.
* Start with Plan unless Challenge or Research requested first. Implement, Review and follow up using Canvas state and phase paths above. Critique, Review and Refine default to fresh context. Agent-owned decisions skip routine finding questions. Unsupported material choices block progress.
* `review=auto` adds Refine when warranted. Explicit alternatives are `review`, `review+refine`, `refine`, `skip`. Disclose skipped acceptance. Replan accepted required fixes, revalidate localized fixes, repeat surface assessment for significant changes and repeat full assessment only on request.
* Stop for blockers, stalled loops, required human reviews or confirmation of destructive, hard-to-reverse, shared or externally visible actions. Finish when criteria hold without required findings or blockers. RPI grants no Git submission, publication or deployment authority. Source: RPI, `references/orchestration.md`.

### Walkthrough alongside Full RPI

`/hve-core:rpi phase=walkthrough Trace #128 from the export button to the CSV response.`

Standalone, chat only by default. Inspect and explain linked segments. Choose deeper explanation or continue after each, stop early or request all together. Material decisions or change requests create `.copilot-tracking/walkthroughs/{{YYYY-MM-DD}}/{{task_slug}}-decisions.md`. Choose immediate reconciliation if offered. Edits need explicit scope and confirmation for destructive, ambiguous or externally visible changes. Source: RPI, `references/walkthrough.md`.

### Code review

`/hve-core:code-review mode=sweep Review feature/orders-csv against main for FR-001 regressions and missing tests in #128.`

* Resolve ambiguous targets before capture. Freeze comparison, map areas, trace behavior and verify findings against counter-evidence. Default sweep at standard depth, guided on request. Nonfunctional perspectives require opt-in. Optional `hve-core-code-review` canvas. Resolve human edit conflicts. Missing required evidence or schema or revision conflicts stop review.
* Under `.copilot-tracking/reviews/code-reviews/<date>/<review-id>/` expect `snapshots/<snapshot-id>/snapshot.json`, its `files/` evidence, `results/<snapshot-id>/<work-id>.json`, `review-state.json`, `review.md` and canvas-owned `feedback.json` when used. Read the report before acting. Human boxes stay unchecked. No posting or source edits. Source: CR, `references/review-contract.md`, `references/functional.md`, `references/canvas.md`, `references/delivery.md`.

### Commit and merge conflicts

* `/hve-core:git-workflow mode=commit Commit the #128 orders CSV changes.` Stop on unverifiable HEAD, no candidates or mixed staged and unstaged edits on a path. Select whole paths including all staged paths and complete rename or copy pairs. Confirm exact staged set. Rejection or mismatch rolls back only new staging. Creates a local Conventional Commit, never pushes. Chat only for message (`action=message-only` uses staged changes without committing).
* `/hve-core:git-workflow mode=merge operation=merge branch=main conflict-stop=true Merge main into my #128 branch and pause for conflict review.` Resolve missing refs. Clear unrelated staging, stash local changes as needed, integrate, edit and stage conflicted files individually. Review file checklist and rationale, confirm continuation or direct abort. Restore preparation stash. Chat only for summary, actual project paths depend on conflicts.
* `/hve-core:git-workflow mode=merge Push feature/orders-csv to origin for #128.` Ordinary push needs explicit authorization. Clarify missing or changed scope. Stop on hook failure, rejection, inseparable edits or unclear authority. Never force push. Chat only for results. Source: Git, `references/commit-message.md`, `references/merge-conventions.md`.

### HVE Builder

`/hve-core:hve-builder mode=review Review the attached CSV export Copilot instructions for testable FR-001 guidance for #128. Keep feedback in chat.`

Resolve target and requirements, inspect instruction scope and behavior, review in fresh context by default and verify findings. Return verdict, evidence and next action, chat only. No routine approval or edits. Risky external or destructive actions require confirmation. Source: Builder, `references/workflow-contract.md`, `references/stage-dispatch.md`, `references/requirements-catalog.md`, `references/review-rubric.md`.

## Key Skills and Workflows

| Skill        | Guide invocation                                              | Chapter topics                                                        |
| ------------ | ------------------------------------------------------------- | --------------------------------------------------------------------- |
| rpi          | `/rpi phase=full` or `/rpi phase=<phase>`                     | Plan, implement, review, canvas, research, critique, refine, full RPI |
| code-review  | `/code-review`                                                | Code review                                                           |
| git-workflow | `/git-workflow mode=commit\|merge\|pr-github\|pr-ado\|gitlab` | Commit and merge conflicts, merge request                             |
| hve-builder  | `/hve-builder`                                                | HVE Builder                                                           |

## Guide vs skill

* The guide describes commit messages. Bare `mode=commit` actually commits after confirmation. Use `action=message-only` for a draft.
* The guide abbreviates RPI. Challenge is distinct from Critique, Walkthrough is standalone and full does not imply automatic. Git setup, build-ado and pr-reference are omitted from the guide's selection.

Source: `docs/hve-guide/roles/engineer.md`, RPI, Git.

## Documentation links

Source: listed files and `docs/docusaurus/docusaurus.config.js`. No routeBasePath, slug or id override here. Listed pages and covered skills including GitLab MR support match upstream mirror `main`.

| File                                    | Site path                                      |
| --------------------------------------- | ---------------------------------------------- |
| `docs/hve-guide/roles/engineer.md`      | `/hve-core/docs/hve-guide/roles/engineer`      |
| `docs/rpi/README.md`                    | `/hve-core/docs/rpi`                           |
| `docs/rpi/rpi-workflow-canvas.md`       | `/hve-core/docs/rpi/rpi-workflow-canvas`       |
| `docs/rpi/rpi-walkthrough.md`           | `/hve-core/docs/rpi/rpi-walkthrough`           |
| `docs/reference/skills/rpi.md`          | `/hve-core/docs/reference/skills/rpi`          |
| `docs/reference/skills/code-review.md`  | `/hve-core/docs/reference/skills/code-review`  |
| `docs/reference/skills/git-workflow.md` | `/hve-core/docs/reference/skills/git-workflow` |
| `docs/reference/skills/hve-builder.md`  | `/hve-core/docs/reference/skills/hve-builder`  |
