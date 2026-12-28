<!-- cspell:ignore devpod -->
<!-- markdownlint-disable MD004 -->

# Onboarding Tutorial Tracker

The only record of what to do and what is done. [PLAN.md](PLAN.md) describes the design.

## Protocol

* A task has one status: `todo`, `doing`, `built`, `verified`, or `failed`.
* The orchestrator sets `doing`. The builder sets `built` and writes `tracker/T<n>-build.md`: what changed, commits, and what was not checked.
* A fresh verifier that did not build the task checks every "Done when" box against the repository, ticks the ones that hold, and writes `tracker/T<n>-verify.md` with the evidence for each box. Only the verifier sets `verified` or `failed`.
* A failed task goes back to a builder with the verify report. After a second failure, ask the owner.
* Reports are at most 30 lines and contain no local absolute paths or private details.
* Commit subjects end with the task id, for example `(T3)`.
* New or changed requirements go into the table first, then into the tasks that cover them.

## Requirements

| Id  | Requirement                                                                                                                                                                                                                             |
|-----|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| R1  | Paths for Business, Engineer, Tech lead, UX designer, and Tester, after a shared start                                                                                                                                                  |
| R2  | Simple and Full levels; Simple never depends on a Full step                                                                                                                                                                             |
| R3  | Full covers every skill in the "Key Skills and Workflows" table of each guide a path follows                                                                                                                                            |
| R4  | A theory page with text and a diagram before each walkthrough                                                                                                                                                                           |
| R5  | A menu by role, chapter, and step; every step opens from its URL                                                                                                                                                                        |
| R6  | One case across the paths: orders CSV export, `#128`, FR-001, highlighted from BRD to merge request                                                                                                                                     |
| R7  | Looks like Visual Studio Code with Copilot Chat; the canvas is the real one, unchanged                                                                                                                                                  |
| R8  | A content change edits one stage script                                                                                                                                                                                                 |
| R9  | All content is made up; skill names, modes, and file paths match the skill files                                                                                                                                                        |
| R10 | No company or team details                                                                                                                                                                                                              |
| R11 | "You approve this" stops after the BRD, the PRD, and the ticket list; a step where business commits its documents                                                                                                                       |
| R12 | Each chapter links to the matching documentation on <https://microsoft.github.io/hve-core/>, for example [the Engineer guide](https://microsoft.github.io/hve-core/docs/hve-guide/roles/engineer); the base address is set in one place |

## Tasks

### Task 1: Facts per path

Status: verified. Needs: none. Covers: R3, R9, R12. Writes: `tracker/facts-<path>.md`.

- [x] A fact sheet for the shared start and for each path: skills, modes, prompts, and files produced
- [x] Every fact names its source file under `docs/` or `plugins/`
- [x] Each sheet lists the documentation pages to link to

### Task 2: Design

Status: verified. Needs: Task 1. Covers: R1, R2, R4, R5, R11, R12. Writes: `tracker/design.md`.

- [x] Every chapter has an id, level, paths, step titles, documentation links, and one owning task
- [x] Every skill required by R3 appears in a chapter
- [x] Picker, menu, level switch, theory page, link placement, and stage script format are described

### Task 3: Engine

Status: verified. Needs: Task 2. Covers: R2, R4, R5, R7, R8, R12. Writes: `sim.js`, `sim.css`, `index.html`, `paths.js`, `serve.mjs`.

- [x] Role and level picker, chapter menu, theory pages, and documentation links work
- [x] `paths.js` and `index.html` list every chapter from the design, with a placeholder script where content is missing
- [x] One self-check command opens every step of every path at both levels, reports missing targets, and reports documentation links with no matching file under `docs/`
- [x] The live canvas stage still works through `node serve.mjs`

### Task 4: Shared chapters

Status: verified. Needs: Task 3. Covers: R2, R3, R4, R6, R9, R12. Writes: the `stages/` scripts the design gives this task.

- [x] Chapters match the design and the fact sheet, at both levels
- [x] Each has a theory page and documentation links
- [x] Self-check passes for these chapters

### Task 5: Business chapters

Status: verified. Needs: Task 3. Covers: R1, R2, R3, R4, R6, R9, R11, R12. Writes: the `stages/` scripts the design gives this task.

- [x] Chapters match the design and the fact sheet, at both levels
- [x] Each has a theory page and documentation links
- [x] Approval stops and the business commit step are present
- [x] Self-check passes for these chapters

### Task 6: Engineer chapters

Status: verified. Needs: Task 3. Covers: R1, R2, R3, R4, R6, R7, R9, R12. Writes: the `stages/` scripts the design gives this task.

- [x] Chapters match the design and the fact sheet, at both levels
- [x] Each has a theory page and documentation links
- [x] Self-check passes for these chapters

### Task 7: Tech lead chapters

Status: verified. Needs: Task 3. Covers: R1, R2, R3, R4, R6, R9, R12. Writes: the `stages/` scripts the design gives this task.

- [x] Chapters match the design and the fact sheet, at both levels
- [x] Each has a theory page and documentation links
- [x] Self-check passes for these chapters

### Task 8: UX designer chapters

Status: verified. Needs: Task 3. Covers: R1, R2, R3, R4, R6, R9, R12. Writes: the `stages/` scripts the design gives this task.

- [x] Chapters match the design and the fact sheet, at both levels
- [x] Each has a theory page and documentation links
- [x] Self-check passes for these chapters

### Task 9: Tester chapters

Status: verified. Needs: Task 3. Covers: R1, R2, R4, R6, R9, R12. Writes: the `stages/` scripts the design gives this task.

- [x] Chapters match the design and the fact sheet, at both levels
- [x] Each has a theory page and documentation links
- [x] Nothing claims a tester feature HVE Core does not have
- [x] Self-check passes for these chapters

### Task 10: Whole tutorial

Status: verified. Needs: Task 4 to Task 9. Covers: every requirement. Writes: `tracker/T10-verify.md`, `../HANDOFF.md`.

- [x] Self-check passes for every path and level
- [x] One browser pass over each page layout and view looks right, at a wide and a narrow window
- [x] A sample of documentation links opens on the public site
- [x] Each requirement is matched to the evidence that it holds
- [x] `HANDOFF.md` is current

## Owner Review

Only the owner ticks this.

- [ ] I reviewed the finished tutorial
