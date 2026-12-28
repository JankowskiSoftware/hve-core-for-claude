<!-- cspell:ignore devpod EPERM -->
# Task 4 Build Report

## What Changed

* `stages/what.js`, `understand.js`, `hve-setup.js`, `documentation.js`: written, replacing placeholders.
* `stages/devpod.js`: theory and pop-up text rewritten for first-time readers, smaller targets, and the step that checks HVE Core is there.
* `stages/instructions.js`: the export-month example, then the rule (`hve-builder`), review (`code-review`), and commit (`git-workflow`) steps.

Commits: none yet.

## Deviations From the Design

* The code-review CAUTION block is cut after its opening sentences with an ellipsis, because the full text has em dashes.
* `instructions` and `documentation` use the `/hve-core:` prefix, as the design says; the shared fact sheet shows short names for a copied repository. `hve-setup` names that difference in its last pop-up.
* `hve-setup` summarizes the component list in one sentence instead of listing names.

## Self-Check

`node check.mjs what devpod understand` and `node check.mjs hve-setup instructions documentation` pass. All six ids in one run fail on `tester/full/documentation`: Chrome ignores `history.replaceState` after many calls in a short time, so the address stops changing. `check.mjs` also sometimes prints `kill EPERM` while exiting.

## Not Checked

* Screenshots cover a sample of theory pages and steps, wide and narrow, not every step.
* Documentation links on the public site, real browsers other than headless Chrome, screen readers.
