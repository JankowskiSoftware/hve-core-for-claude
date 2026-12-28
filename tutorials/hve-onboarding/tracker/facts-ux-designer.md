<!-- markdownlint-disable-file MD013 -->
# UX designer fact sheet

Use the fictional #128 orders CSV export (FR-001) in VS Code Copilot Chat. Prompts assume the All plugin. With a repository copy, drop `hve-core:`. The table preserves the role guide's shorthand and lists alternatives. Run the specific prompts below.

| Skill             | Guide invocation                                                                   | Chapter topic                                        |
|-------------------|------------------------------------------------------------------------------------|------------------------------------------------------|
| `design-thinking` | `/hve-core:design-thinking mode=coach\|learn\|export\|customer-cards\|rpi-handoff` | Design Thinking methods, handoff to RPI              |
| `ux-design`       | `/hve-core:ux-design mode=coach\|artifact`                                         | Frame needs, sketch, handoff to RPI, design critique |
| `accessibility`   | `/hve-core:accessibility mode=planning\|review\|coverage\|probe\|verify-intent`    | Accessibility                                        |
| `rpi`             | `/hve-core:rpi phase=research`                                                     | Handoff to RPI                                       |

Source: `docs/hve-guide/roles/ux-designer.md`, `docs/design-thinking/dt-coach.md`, `docs/rpi/README.md`.

## Simple

### Frame needs

`/hve-core:ux-design mode=artifact op=frame-needs project=orders subject=csv-export #128 FR-001. A clerk reports copying filtered orders into a spreadsheet for reconciliation. Frame the need and flag gaps.`

* Capture the current context, workaround, user, goal and desired outcome. Keep CSV as the requested solution. If a need lacks support, return a partial asset naming the missing evidence.
* Output `.copilot-tracking/ux-artifacts/{project-slug}/{subject-slug}/frame-needs.md`.

For all Simple UX artifacts, resolve project and subject. If routing is ambiguous, ask which operation and wait. Use only explicit sources or supplied context. Separate Observed, Reported, Assumed and Unresolved. Stop for missing evidence or redirect coaching requests. Return the file pointer, evidence and gaps. Reruns update the same file. Leave the caution and qualified human review checkbox unchecked for a human. No pre-write approval or automatic next operation. If destination details are missing, return the asset and ask for them. Stop before publication.

Source: `plugins/planning/skills/ux-design/SKILL.md`, `plugins/planning/skills/ux-design/references/ux-artifacts/{workflow,evidence-model,frame-needs}.md`.

### Sketch

`/hve-core:ux-design mode=artifact op=sketch-structure project=orders subject=csv-export For #128 FR-001, sketch the orders toolbar. Export CSV uses active filters, disables while busy and shows Retry on failure.`

* Describe regions, controls, states, transitions and existing design intent references in text. Leave undecided structure partial. Redirect cross-state engineering flow to prepare-handoff and conformance to accessibility.
* Output `.copilot-tracking/ux-artifacts/{project-slug}/{subject-slug}/sketch-structure.md`.

Source: `plugins/planning/skills/ux-design/references/ux-artifacts/{workflow,sketch-structure}.md`.

### Handoff to RPI

`/hve-core:ux-design mode=artifact op=prepare-handoff project=orders subject=csv-export source=.copilot-tracking/ux-artifacts/orders/csv-export/sketch-structure.md For #128 FR-001 document download, failure and retry. Leave empty results open.`

* Capture flow, states, recovery, rationale, inclusion, engineering questions and acceptance inputs. Return open architecture, prioritization and acceptance ownership decisions to their owners. Redirect surface composition to sketch-structure.
* Output `.copilot-tracking/ux-artifacts/{project-slug}/{subject-slug}/prepare-handoff.md`. Pass it explicitly in a new request.

Source: `plugins/planning/skills/ux-design/SKILL.md`, `plugins/planning/skills/ux-design/references/ux-artifacts/{workflow,prepare-handoff}.md`.

`/hve-core:rpi phase=research Read .copilot-tracking/ux-artifacts/orders/csv-export/prepare-handoff.md for #128 FR-001. Can the existing export API preserve filters on retry? Compare empty-result options.`

* Standalone research asks about material intake ambiguities and discoveries that redirect the brief. Investigate broadly, deepen evidence and seek counterexamples. After synthesis, show the file and ask about unresolved material decisions by dependency, saving each answer before continuing.
* Stop for clarification if topic or trusted root is unclear. Block if writing fails or an indispensable source is unavailable. Record readiness and gaps. Recommend planning only if ready and supported. Stop without starting Plan or editing code.
* Output `.copilot-tracking/research/{{YYYY-MM-DD}}/{{task_slug}}-research.md`.

Source: `plugins/base/skills/rpi/SKILL.md`, `plugins/base/skills/rpi/references/{research,research-waves}.md`, `plugins/base/skills/rpi/templates/research.md`.

## Full

### Design Thinking methods

`/hve-core:design-thinking mode=coach project-slug=orders method=1 For #128 FR-001, help me find out why clerks copy orders before we commit to CSV.`

* Derive or ask for a project name. Confirm resume for an existing slug or ask for another name. Create or resume `.copilot-tracking/dt/{project-slug}/coaching-state.md` first. Show and timestamp the coaching caution on creation or if unset. On resume recap method, phase and progress.
* Clarify role, collaborators, context, starting method, goals, time and cadence. Coach with open questions and graduated hints. The user supplies evidence and chooses directions. Register artifacts in state. Below, join each directory to `.copilot-tracking/dt/{project-slug}/` and each filename to its directory. These are method outputs as work proceeds.
* At every boundary recap evidence, assess readiness, explain forward, backward and lateral options and risks, quote the sequencing rule and wait for the user's choice. Log transition and rationale. For skips explore reasons, explain losses and offer cautious continuation. At space exits explicitly choose continuation, return or RPI. Confirm the closing summary, open risks and resume point.

Source: `plugins/planning/skills/design-thinking/SKILL.md`, `plugins/planning/skills/design-thinking/references/foundation/{coaching-workflow,coaching-state,method-sequencing}.md`.

#### Problem space

* Method 1, scope. Who reconciles orders and what breaks? Identify stakeholders and validate the underlying problem beyond CSV. `method-01-scope/` holds `stakeholder-map.md`, `scope-boundaries.md`, `assumptions-log.md`.
* Method 2, research. Whom can we observe and interview? Compare sources and document working conditions. `method-02-research/` holds `research-plan.md`, `interview-{nn}-{user-role}.md`, `observation-{nn}-{context}.md`, `findings-summary.md`, `constraint-catalog.md`.
* Method 3, synthesis. Which themes survive contradictory evidence? Confirm alignment on the problem and turn insights into design questions. `method-03-synthesis/` holds `affinity-clusters.md`, `insight-statements.md`, `problem-definition.md`, `how-might-we-questions.md`.

Source: `plugins/planning/skills/design-thinking/references/methods/{method-01-scope,method-02-research,method-03-synthesis}.md`.

#### Solution space

* Method 4, brainstorming. What other ways could clerks reconcile filtered orders? Generate distinct directions from themes before clustering. `method-04-brainstorming/` holds `session-plan.md`, `divergent-ideas.md`, `theme-clusters.md`, `session-notes.md`.
* Method 5, user concepts. Can reviewers understand a concept in 30 seconds? Capture feedback and select directions to prototype. `method-05-user-concepts/` requires `concepts.yml`, `method-06-handoff.md`. Recommended `stakeholder-alignment.md`, optional `{concept-name}.png`.
* Method 6, lo-fi prototypes. What happens when real users retry? Test variations, validate core assumptions, record constraints and narrow directions. `method-06-lofi-prototypes/` holds `prototype-plan.md`, `prototype-variations.md`, `feedback-plan.md`, `test-observations.md`, `constraint-discoveries.md`.

Source: `plugins/planning/skills/design-thinking/references/methods/{method-04-brainstorming,method-05-concepts,method-06-lofi-prototypes}.md`.

#### Implementation space

* Method 7, hi-fi prototypes. How will we compare functional exports with real data? Define criteria and test integrations. `method-07-hifi-prototypes/` holds `technical-approaches/approach-{name}.md`, `integration-testing/integration-{system}.md`, `implementation-specs/spec-{topic}.md`.
* Method 8, user testing. Can real users complete reconciliation in their environment? Classify findings by severity and decide whether to proceed, iterate or revisit. `method-08-testing/` holds `test-protocol.md`, `test-sessions/session-{participant-type}-{n}.md`, `results-analysis.md`, `decision-log.md`.
* Method 9, iteration at scale. Which telemetry justifies changing retry behavior? Prioritize refinements and assess rollout readiness. `method-09-iteration/` holds `refinement-log.md`, `scaling-assessment.md`, `deployment-plan.md`, `iteration-summary.md`.

Source: `plugins/planning/skills/design-thinking/references/methods/{method-07-hifi-prototypes,method-08-testing,method-09-iteration}.md`.

#### Optional offers during coaching

* Decline board exports at Methods 1, 3, 4, 5 and 6. Figma writes require explicit confirmation of target and operation. Optional Mural seeding requires confirmation and readiness.
* At Methods 3 and 5 check deck readiness. Decline the deck if offered, otherwise show the readiness gap. Any deck creation or refresh triggers a customer-card question immediately. Record response and time. After an earlier card decline ask again at Method 5 exit, then respect a final decline. Declined offers add no output files.

Source: `plugins/planning/skills/design-thinking/references/foundation/{coaching-workflow,canonical-deck}.md`.

### Handoff to RPI from Design Thinking

`/hve-core:design-thinking mode=rpi-handoff project-slug=orders Prepare the Implementation Space exit for #128 FR-001 after Method 9. Flag unverified retry assumptions for research.`

* If state is missing, report its path and ask to confirm the project. Report incomplete methods and suggest resuming. Gather registered evidence and gaps. Mark readiness signals validated, assumed, unknown or conflicting. Confirm handoff before compilation. For unknown or conflicting signals ask whether to proceed or revisit gaps. Solution alternatives include Method 6 testing and Method 2 research.
* Implementation requires explicit current request or recorded user choice in `session_log`. Without it ask and stop before writes. With verified approval and no answer on gaps, proceed and record investigation priorities. Use guided after Method 7, structured through 8, comprehensive through 9. Include earlier evidence and sanitize research input.
* Update `.copilot-tracking/dt/{project-slug}/coaching-state.md` with the lateral transition. Write the selected summary and self-contained research input. Paths below are alternatives.
* Problem after Method 3: `.copilot-tracking/dt/{project-slug}/handoff-summary.md` and `.copilot-tracking/dt/{project-slug}/rpi-handoff-problem-space.md`.
* Solution after Method 6: `.copilot-tracking/dt/{project-slug}/handoff-solution-space.md` and `.copilot-tracking/research/{project-slug}-research-topic.md`.
* Implementation: `.copilot-tracking/dt/{project-slug}/handoff-summary-implementation-space.md` and `.copilot-tracking/research/{project-slug}-research-topic.md`.
* Continue with `/hve-core:rpi phase=research Investigate retry assumptions for #128 FR-001 using .copilot-tracking/research/orders-research-topic.md`. Same research stops and output as Simple.

Source: `plugins/planning/skills/design-thinking/references/rpi-handoff/{rpi-handoff-contract,space-exit-handoffs,subagent-handoff,rpi-research-context}.md`, `plugins/base/skills/rpi/references/research.md`.

### Accessibility

`/hve-core:accessibility mode=review Audit the implemented orders CSV toolbar and Retry control for #128 FR-001 at standard tier. Check keyboard access and error announcements.`

* Resolve scope and tier, show the planning caution before scanning, inventory files, assess applicable frameworks separately and check misleading semantics. Ask for explicit confirmation before runtime probes. Decline for this walkthrough. Static evidence alone leaves interaction and announcement checks partial or unassessed. Route unresolved assistive technology checks to human testing.
* At standard tier these checks block new or changed surfaces and advise on legacy surfaces. Core probes always block on failure. Separate blocking and advisory findings with locations and remedies. Close with the professional review caution.
* Audit output `.copilot-tracking/accessibility/{YYYY-MM-DD}/accessibility-report-{REPO}-{YYYYMMDD}.md`.

Source: `plugins/trust-and-safety/skills/accessibility/SKILL.md`, `plugins/trust-and-safety/skills/accessibility/references/workflows/{reviewer-orchestration,framework-assessment}.md`, `plugins/trust-and-safety/skills/accessibility/references/accessibility-review-disclaimer.md`.

### Design critique

`/hve-core:ux-design mode=coach moment=critique project=orders subject=csv-export Help me run a #128 FR-001 critique to decide whether Retry belongs beside the error.`

* Confirm inferred moment, resolve subject and ask for missing project slug. If setup is declined, name provisional choices. Offer related open or parked work versus a fresh start. Confirm the recap on resume. For lost or inconsistent state offer restart or reconstruction.
* Ask one question per turn. What decision would change? Is the design understandable unaided at this fidelity? Who is affected, has expertise or might disagree? What feedback is useful or out of scope? Stop if no decision, unready material, insufficient evidence, another need or user stop.
* The user runs the session. Separate observations, interpretations and preferences. Ask for each thread's decision, open question or action, then owner and follow-up time. Close when categorized, resolved into those outcomes and owned. No design approval.
* Output `.copilot-tracking/ux-coaching/{project-slug}/state.yaml` plus plain-text feedback, decisions, questions and actions referenced by `output_ref`. No fixed text filename specified.

Source: `plugins/planning/skills/ux-design/SKILL.md`, `plugins/planning/skills/ux-design/references/coaching/{workflow,coaching-state,coaching-patterns,critique}.md`.

## Guide vs skill

* The guide's wireframe review prompt suggests Copilot critiques the design. The critique reference explicitly leaves the review to people.
* The guide links Method 5 concepts directly to sprint requirements and implementation. Method 5 selects concepts for testing. The Solution exit follows Method 6 and enters research. UX prepare-handoff supplies acceptance inputs and leaves downstream decisions open.
* The guide places handoff at iteration and advises completing methods in sequence. Earlier exits are available and the coach permits informed skips. Method 9 supports deployment planning, with no automatic deployment step.

Source: `docs/hve-guide/roles/ux-designer.md` compared with the critique, prepare-handoff, sequencing, method and space-exit references above.

## Documentation links

Verified against `docs/docusaurus/docusaurus.config.js` and the pages below. Base URL is `/hve-core/` with default docs route and no page slug or id overrides. No listed page or covered skill differs from upstream mirror `main` in the fork comparison.

* Role overview `docs/hve-guide/roles/ux-designer.md` → `/hve-core/docs/hve-guide/roles/ux-designer`
* Frame needs, sketch, UX handoff and critique `docs/reference/skills/ux-design.md` → `/hve-core/docs/reference/skills/ux-design`
* Methods `docs/design-thinking/dt-coach.md` → `/hve-core/docs/design-thinking/dt-coach`
* Space exits `docs/reference/skills/design-thinking.md` → `/hve-core/docs/reference/skills/design-thinking`
* RPI handoff `docs/rpi/README.md` → `/hve-core/docs/rpi`
* Research `docs/reference/skills/rpi.md` → `/hve-core/docs/reference/skills/rpi`
* Accessibility `docs/reference/skills/accessibility.md` → `/hve-core/docs/reference/skills/accessibility`
