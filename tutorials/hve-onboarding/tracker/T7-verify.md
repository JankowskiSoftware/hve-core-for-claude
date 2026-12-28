<!-- markdownlint-disable-file MD013 -->
# Task 7 Verify Report

Result: verified. Chapters checked: `adr`, `diagrams`, `code-review`, `hve-builder`, `doc-drift`.

## Evidence per Box

* Design and fact sheet: step titles, theory flows, links, and `paths.js` lists match. No step is `full`, so Simple drops whole chapters only.
* Modes, `/hve-core:` prompts, and tracking paths match the fact sheet and the four skill files.
* ADR, Code-Review, and SLO caution texts match word for word. ADR front matter uses schema fields only, required ones present.
* hve-builder dimensions, severity, `Revise`, and cited line numbers are correct. `#128`, FR-001, branch, file names, and the `ForMonth` finding match the storyline.
* Theory and links: every script has both, and the linked files exist under `docs/`.
* Self-check: `node check.mjs adr diagrams code-review hve-builder doc-drift` passed.
* Sampled screenshots at 1440 and 420 in headless Chrome: no chapter defect, no console error.

## Notes, Not Blocking

* `stages/adr.js` paraphrases AC-001. Use: "Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones."
* `adr` never shows `.adr-config.yml`, which Govern updates. Add it to step 5 `add`.
* `tracker/facts-tech-lead.md` still shows bare commands, and `T7-build.md` still says prompts have no prefix.
* The `OrderExport.cs` excerpts in `doc-drift` and `code-review` show no formula escaping, though the RV-001 fix comes earlier in the story.
* `compose.yaml` is not in the design's file list (recorded in the build report).
* Engine, for Task 10: the highlight ring clips the top line of a chat target (`diagrams/2`, `code-review/2`, `hve-builder/3`, `doc-drift/3`).

## Not Checked

* Documentation links on the public site. Steps outside the screenshot sample: script source and self-check only.
