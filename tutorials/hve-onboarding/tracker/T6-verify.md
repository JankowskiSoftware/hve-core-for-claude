# Task 6 Verify Report

Result: **failed** on one false behaviour claim in `mr`, step "Commit".

## Box 1: match design and fact sheet (does not hold)

* `mr.js` makes Copilot ask to approve the commit message, and the step text says "confirm the exact staged set and message before Copilot commits". `git-workflow` (`SKILL.md`, `mode=commit`; `references/commit-message.md`) confirms only the staged set, then writes the message and commits once. A message edit or undo comes after.
* Fix in `stages/mr.js`, step "Commit":
  * Bot line: `The staged paths match that list. Confirm this staged set?`; keep the reply `Yes, commit those staged paths.`
  * Replace the `Created the local commit.` line with `Commit created successfully with the following message:` and move the `commit_message` block there.
  * `text`: `Select the files to stage, then confirm the exact staged set. Copilot then writes the message and commits.`
  * `more`: add `To change the message or undo the commit, ask right away.`
* Everything else holds: step titles, levels, theory flows and links match the design; Simple reads without the Full steps; skill names, modes and paths match the fact sheet. `mr` claims no approve or merge by the skill, and pushes only on a separate explicit request.
* R3: `rpi`, `code-review`, `git-workflow`, `hve-builder` from the Engineer guide are all in the engineer Full path.

## Box 2: theory and links (holds)

* Each of `plan canvas implement review mr full-rpi` has `theory` and `links`; theory pages looked right at 1440, one at 420.

## Box 3: self-check (holds)

* `node check.mjs plan canvas implement review mr full-rpi` passed; `node serve.mjs --check` passed.
* No console errors and no pop-up over its target at 1440 (Full) and in a 420 sample.
* Live canvas: step 5 works after step 6, going back and by URL on the same server, also at Simple.
* `stages/rpi.js` is gone and no script or page loads it.
* No em dashes, local paths, Claude wording or inventory counts in the Task 6 scripts.

## Notes (not failing)

* `full-rpi.js` PRD paraphrases AC-001; use the design wording: "Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones."
* `full-rpi` step 4 says a follow-up was added to the plan, but the plan file shown has no P03 task.

## Not checked

* Public documentation links, every screenshot, pressing **Send now**.
