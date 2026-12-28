<!-- markdownlint-disable-file MD013 -->
<!-- cspell:ignore chatbox ordersdiagram peakassumption -->
# Task 10 Verify Report

Result: **failed** on defect 1. Everything else holds.

## Requirements

| Id  | Holds  | Evidence                                                                                                        |
|-----|--------|-----------------------------------------------------------------------------------------------------------------|
| R1  | Yes    | `paths.js` and the picker show every role after the shared start                                                |
| R2  | Yes    | `check.mjs` opens every Simple step; Business and Engineer Simple texts read without Full steps                 |
| R3  | Yes    | Script: each skill in the Key Skills table of each followed guide is named in that path's chapters              |
| R4  | Yes    | `check.mjs` requires a theory page per chapter; sampled pages show text and diagram at 1440 and 420             |
| R5  | Yes    | Menu by role, chapter, step; every step URL opened at both levels; deep link from disk works                    |
| R6  | **No** | `#128`, FR-001, names and dates agree and FR-001 is highlighted BRD to merge request; the story has defect 1    |
| R7  | Yes    | Screenshots; canvas runs through `serve.mjs`; no change outside `tutorials/` or in `.claude/` since `97b98665`  |
| R8  | Yes    | One script per chapter under `stages/`; path lists only in `paths.js`                                           |
| R9  | Yes    | Earlier chapter verifiers; later stage edits read in the diff since `e35766ad`                                  |
| R10 | Yes    | No company or team detail, local path, or inventory count; em dashes only in verbatim caution text              |
| R11 | Yes    | Approval steps after BRD, PRD and ticket list; `tickets` ends with the commit step                              |
| R12 | Yes    | Base address only in `paths.js`; linked files all exist on `main`; a sample answered 200 with matching titles   |

`node check.mjs` and `node serve.mjs --check` pass. A sweep of every chapter view at 1440x900 found no off-screen or scrolling pop-up, no pop-up over its highlight, and no console error. At 420x800 only some editor tables and code scroll sideways. `markdownlint-cli2` on `tutorials/` is clean. `HANDOFF.md` is current.

## Defects, ranked

1. `stages/mr.js`, Engineer path: RV-001 is accepted in `review` ("remains open until the fix and regression test pass"), then `mr` commits and opens the merge request with no fix. Its `OrderExport.cs` is the excerpt from before the fix. In Simple nothing says the fix ran. Fix: say in step 1 that a later Implement run fixed RV-001 and its test passed, and show the fix in the excerpt.
2. `OrderExport.cs` has one body in `implement`, `review`, `mr` and another in `code-review`, `doc-drift`. `code-review.js` also shows the existing `ForMonth` as added lines.
3. Pop-up covers text the step is about, 1440x900: `what/4` (start of the answer), `brd/7` (Copilot's signoff reply), `findings/1` (end of the test).
4. `npx cspell` on `tutorials/hve-onboarding` reports unknown words in stage scripts (`chatbox`, `ordersdiagram`, `peakassumption`) and tracker reports.

## Not checked

* Screenshots of every step (only the sweep and a sample), and the canvas steps by eye beyond one.
* Browsers other than headless Chrome, touch devices, screen readers.
* Every documentation link on the public site, and whether the chat replies match GitHub Copilot.
