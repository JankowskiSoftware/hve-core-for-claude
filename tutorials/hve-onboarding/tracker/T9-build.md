# Task 9 Build Report

## What Changed

* `stages/criteria.js`, `stages/findings.js`, `stages/test-tasks.js`: the Tester chapters, drafted with Codex and corrected by review.
* `node check.mjs criteria findings test-tasks` passes.

Commits: none yet.

## Deviations From the Design

* Prompts have no `/hve-core:` prefix: learners use GitHub Copilot in Visual Studio Code.
* `criteria` has an extra step, "Read the caution", so the verbatim PRD caution does not push the question out of view.
* `findings` step titles are rephrased: the review log opens only after the decision, and the finding is a test gap, not a proven defect.

## Engine Gaps

* At narrow width a target below the fold hides the pop-up but keeps its dock space blank.
* At narrow width the chat is scrolled before the dock height applies, so the newest message can stay out of view.
* `check.mjs` sometimes ends with a `kill` permission error after printing `check passed`, and then exits 0 or shows a stack trace.

## Not Checked

* The `review`, `code-review`, and `a11y` chapters of the Tester path, which other tasks own.
* Screenshots cover some steps only; no browser other than headless Chrome.
* Documentation links on the public site.
* The Tracker boxes are left for the verifier.
