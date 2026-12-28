# Task 2 Verify Report

Result: verified. No problem found that breaks the build or teaches something false.

## Boxes

1. Chapter fields: holds. A script matched the chapter table, `paths.js` lists and chapter content: each has id, level (S or F), paths, one task, theory, flow, step titles and links; every link file exists under `docs/`.
2. R3 skills: holds. The "Key Skills and Workflows" tables of the followed guides match the Coverage table, and each listed chapter is in that path's Full list with that skill.
3. UI and format: holds. Picker, menu, level switch, theory page, link placement and stage script format are described; the example script runs.

## Also Checked

* Simple never depends on Full: subset by construction; Simple chapters and steps read on their own.
* R11: "You approve this" follows BRD, PRD and ticket list; `tickets` ends with the business commit step.
* Modes and output paths agree with the fact sheets (spot checks in skill files).
* Story agrees with `sample/`; `serve.mjs --check` passes; `chrome.mjs` exists. Stage scripts still hold old wording that their writers replace.

## Notes: Exact Corrections for design.md

* Story order 4: replace "It is fixed, adding" with "A later implement run fixes it, adding"; add "Review never edits code: `review` drops the old `rpi.js` chat lines where review fixes the file."
* `tickets` step 4: "See the dry run and approve the writes" (the skill requires approval before live writes).
* Story order: add "`criteria` (tester) works on the PRD draft before approval: FR-001 has no criterion yet, the answer gives AC-001, and the empty month stays uncovered."
* Stage Script Format, `theory`: `back` is a string, the label of the return arrow.
* Stage Script Format: add "`docs` content is fixed per chapter; show a changed file as its final text, opened after the change."
* The Case: add "Plan text uses the task ids of `sample/`; the test task is an added one."

## Not Checked

* Public site links, narrow layout, and fact sheets against every skill file (Task 1 covered them).
