# Task 9 Verify Report

Result: verified.

## Evidence per Box

* Design and fact sheet: `paths.js` levels, step titles, theory flows, and links match the design; `test-tasks` is Full only and no Simple chapter has a Full step. Modes, `/hve-core:` prompts, review choices, `critique=skip`, tracking paths, state file fields, and the PRD CAUTION (verbatim) match the skill files. FR-001 wording, `#128`, branch, dates, and test names match the storyline.
* Theory and links: all three scripts have both, and the linked skill pages exist.
* No invented tester feature: `criteria` theory and `findings` step 4 say HVE Core does not run tests or file defects here; review changes no code, planning stops before implementation.
* Self-check: `node check.mjs criteria findings test-tasks` printed `check passed`, exit 0.
* Screenshots (headless Chrome, 1440 and 420): theory pages and busy steps readable, diagrams intact, pop-ups clear of their targets, no console error.

## Notes, Not Blocking

* Step titles: `criteria` adds "Read the caution"; `findings` uses "Read the finding" for "Read the review log" (the log opens at step 3). Both true and clear.
* `stages/test-tasks.js` step 4: "nothing was written or run" should read "no test was written or run", since the plan was saved.
* One PRD file has three titles. Use `# Monthly orders export` (as `stages/prd.js`) in `criteria.js` and `test-tasks.js`.
* `test-tasks` plan leaves P01-T01, P01-T02, and P02-T01 unchecked although their code and tests exist, and its new P01-T03 reuses an id that `plan` and `implement` use for other work. Tick the old tasks and call the new one P01-T04.
* `findings` never shows AC-002, and the preceding `review` chapter calls that message "already tracked". One sentence in step 1 `more` saying AC-002 was added after approval would connect them.
* `tracker/facts-tester.md` shows bare commands and a filter example the storyline replaced; `T9-build.md` still says prompts have no prefix.
* Engine, for Task 10: the highlight ring clips the first line of some targets (`findings/1`, `test-tasks/2`, `test-tasks/3`).

## Not Checked

* Documentation links on the public site. Steps outside the screenshot sample: script source and self-check only.
* `review`, `code-review`, and `a11y` on the Tester path, which other tasks own.
