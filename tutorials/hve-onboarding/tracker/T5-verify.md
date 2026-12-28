<!-- markdownlint-disable-file MD013 -->
# Task 5 Verify Report

Result: **failed** on box 1, two small content corrections. Boxes 2 to 4 hold.

## Evidence Per Box

1. Fails. Step titles, levels (`paths.js`), flows and links match the design; commands and file paths match the fact sheet; `#128`, FR-001 and AC-001 wording match; Simple reads well. Two shown outputs contradict skill files (below).
2. Holds. Each of the chapters has `theory` and `links`; theory pages render at 1440 and 420.
3. Holds. "You approve this" follows the BRD, the PRD and the ticket list (before any GitLab write); `tickets` ends with `/hve-core:git-workflow mode=commit`. Only unchecked review boxes are shown.
4. Holds. `node check.mjs research intake brd prd risk tickets sprint report` prints `check passed`.

Screenshots sampled: theory pages and busy steps at 1440, three views at 420; no clipping, overlap or covered target. No em dashes, local paths, inventory counts or Claude Code wording found.

## Corrections

* `stages/report.js`: heading `# Orders export | Weekly Status Report: Week 2` must be `# Finance - Orders export | ISE Engagement Status: Week 2` (`engagement-reporting/assets/weekly-standard.yaml`, `title_format`, `strict_format: true`).
* `stages/intake.js`: the hypothesis (saved file and chat draft) lacks `## Open Questions & Resolution Gaps`, which `requirements` requires before delivery. Add the heading and the header row `| ID | Gap | Why it matters | Owner | Target date (ISO 8601) |` with no body rows (`templates/outcome-hypothesis.md`).

## Notes, Not Failures

* Unexplained jargon on theory pages: "fork" (tickets and sprint fork note), "Commit the documents" (tickets flow), "backlog skill" and "GitHub" (sprint).
* `prd.js`: the BRD excerpt omits NFR-001, which `brd.js`, `tickets.js` and the PRD carry.
* `tickets` step 4: the `mode=execute run` command appears only in chat; the pop-up `more` could name it.
* `brd`: the chat speaks of the Finance lead in the third person, then "you" signs as the Finance lead.
* `report.js`: the weekly template also lists a privacy footer, which the report omits.
* Engine: Source Control shows "Changes" at staged-set confirmation; VS Code would show "Staged Changes".
* Not checked: documentation links on the public site, every step by screenshot.
