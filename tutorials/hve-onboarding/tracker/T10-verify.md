<!-- markdownlint-disable-file MD013 -->
# Task 10 Verify Report

Result: **verified**.

## Requirements

| Id  | Holds | Evidence                                                                                                       |
|-----|-------|----------------------------------------------------------------------------------------------------------------|
| R1  | Yes   | `paths.js` and the picker show every role after the shared start                                               |
| R2  | Yes   | `check.mjs` opens every Simple step; the RV-001 fix is told in a Simple step of `mr`                           |
| R3  | Yes   | Each skill in the Key Skills table of each followed guide is named in that path's chapters (earlier script)    |
| R4  | Yes   | `check.mjs` requires a theory page per chapter; sampled pages show text and diagram at 1440 and 420            |
| R5  | Yes   | Menu by role, chapter, step; every step URL opened at both levels; deep links from disk work                   |
| R6  | Yes   | `#128` and FR-001 agree; review, fix, commit and merge request follow; one `OrderExport.cs`, before and after  |
| R7  | Yes   | Screenshots; canvas runs through `serve.mjs`; no change outside `tutorials/` since `97b98665`                  |
| R8  | Yes   | One script per chapter under `stages/`; path lists only in `paths.js`; the shared excerpt is in `implement.js` |
| R9  | Yes   | Earlier chapter verifiers; the story fix read, its skill phases and modes unchanged                            |
| R10 | Yes   | No company or team detail; em dashes only in verbatim caution text                                             |
| R11 | Yes   | Approval steps after BRD, PRD and ticket list; `tickets` ends with the commit step                             |
| R12 | Yes   | Base address only in `paths.js`; `check.mjs` finds every linked file; a sample answered 200 with page titles   |

## Checks

* `node check.mjs`, `node serve.mjs --check`, `cspell` on the folder, and `markdownlint-cli2` on `tutorials/` pass.
* `index.html` opens from disk, and its canvas step shows the `serve.mjs` instruction.
* Script sweep of every non-canvas step at 1440x900 and 420x800: no pop-up off screen, scrolling, or over its highlight, and no console error.
* By eye at 1440: former pop-up defects (`what/4`, `brd/7`, `findings/1`) are fixed, plus other chat, editor, source control and canvas steps.
* By eye at 420: picker, menu, theory, source control, chat, GitLab and canvas views.
* `HANDOFF.md` is current.

## Minor, not blocking

* Full only: `code-review` comes before `mr` and already shows the RV-001 fix that `mr` reports.
* Full only, Tech lead path: `review` comes after `code-review` and shows the code from before the fix.

## Not checked

* Every step by eye, and the canvas steps beyond one.
* Browsers other than headless Chrome, touch devices, screen readers.
* Every documentation link on the public site, and whether the chat replies match GitHub Copilot.
