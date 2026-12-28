# Task 8 Verify Report

Result: verified.

## Evidence per box

| Box                               | Evidence                                                                                                                                                                                                                                                 |
|-----------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Match design and fact sheet       | Step titles, the `(F)` step, theory flows and links match `design.md`. Simple (`ux-frame`, `ux-sketch`, `ux-handoff`) reads without Full steps.                                                                                                         |
|                                   | Skill names, modes, ops and output paths match the fact sheet. Cautions, artifact sections, coaching state fields, exit signals, DT exit files, research headings and tier rules match the skill files under `plugins/`.                                 |
| Theory page and documentation     | All chapters have both. Linked pages, including the runbook, answered 200 on the public site.                                                                                                                                                            |
| Self-check                        | `node check.mjs ux-frame dt ux-sketch critique ux-handoff a11y`: `check passed`.                                                                                                                                                                         |
| Case, privacy and style           | `#128`, FR-001, slugs and file names agree with the case. Review boxes stay unticked. No em dashes, local paths, company details, inventory counts or Claude Code wording found.                                                                         |
| Screenshots (sample, 1440 and 420) | Theory pages and diagrams are readable; highlighted targets are not covered.                                                                                                                                                                             |

## Notes, not failing

* `critique.js`: `state.yaml` appears at step 2 already `closed`, with `output_ref` to a file added at step 4. The skill keeps `output_ref: null` until the output exists. Correction: show `status: "open"` and `output_ref: null` until step 4, or add the state file at step 4.
* `a11y.js` step 3: the pop-up covers part of the chat findings the learner reads at 1440x900. Correction: target the findings reply instead of `exportStatus`.
* `ux-handoff.js`: the DT handoff summary omits the confidence markers on constraints. Correction: add `(validated)` to the FR-001 line.
* `ux-handoff.js` names the DT project "Monthly orders export"; `dt.js` names it "Orders".
* Engine (Task 3): a target below the fold shows only "Scroll down" (`ux-sketch` step 3, both widths); at 420 the area under the status bar is then blank.

## Not checked

* Screenshots of every step, and real browsers other than headless Chrome.
* The chat replies were not replayed in GitHub Copilot.
