<!-- markdownlint-disable-file MD013 -->
# Task 7 Build Report

## What Changed

* `stages/adr.js`, `diagrams.js`, `code-review.js`, `hve-builder.js`, `doc-drift.js`: placeholders replaced with theory, links, and the design's steps. No step is Full only.
* Written with Codex `gpt-6.2-sol` medium, then corrected by hand. The first `hve-builder` run reviewed a file instead of writing the script; a rerun fixed it.

## Deviations From the Design

* Prompts have no `/hve-core:` prefix, as the chapter brief and the fact sheet say.
* `diagrams` adds a made-up `compose.yaml`, so the skill has an infrastructure file to read.
* `adr` writes the file after "I will write it unless you object"; the skill asks approval only for external writes and handoffs.
* The Code-Review CAUTION stays verbatim, so it keeps the skill's em dashes.

## Self-Check

`node check.mjs adr diagrams code-review hve-builder doc-drift` passed.

## Engine Gaps (`sim.js`, not edited)

* The `FR-001` highlight also marks part of `NFR-001`.
* A target below the fold (`adr` step 5, `code-review` step 5) hides the pop-up until the learner scrolls.

## Not Checked

* Screenshots cover some theory pages and steps only, in headless Chrome.
* Documentation links on the public site.
