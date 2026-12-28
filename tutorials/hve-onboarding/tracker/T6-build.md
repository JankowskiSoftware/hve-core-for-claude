<!-- cspell:ignore devpod EPERM -->
# Task 6 Build Report

## What Changed

* `stages/plan.js`, `implement.js`, `review.js`: split from `rpi.js`, which is deleted.
* `stages/full-rpi.js`: replaces the placeholder.
* `stages/canvas.js`, `mr.js`: adapted to the design. The canvas has the added PRD step, and the merge request chapter has separate commit, push, and conflict steps.
* `stages/canvas.js`: step 5 unfolds the Decisions row, so an answered question no longer reports a missing target. The live canvas is unchanged.

Writers: Codex `gpt-6.2-sol`, one run per chapter, then reviewed and corrected.

## Deviations From the Design

* The push and branch prompts use the case branch and merge request title instead of the fact sheet example names.

## Self-Check

From `tutorials/hve-onboarding`: `node check.mjs plan canvas implement review mr full-rpi` passed.

## Not Checked

* Only a sample of steps was looked at in screenshots, mostly wide, in headless Chrome.
* Pressing **Send now** in the canvas and then going back to earlier canvas steps.
* Narrow window, long chat: the engine shows its "Scroll down" hint over the chat.
* Documentation links on the public site.

## Engine Gap

* `check.mjs` can crash with `EPERM` during cleanup on macOS; a rerun passed.

## Fix After Verification

* `mr` "Commit" follows `git-workflow mode=commit`: confirm the staged set, commit, then show the message; edit or undo comes after.
* `full-rpi`: AC-001 uses the design wording, and no text mentions a plan follow-up the shown plan lacks.
