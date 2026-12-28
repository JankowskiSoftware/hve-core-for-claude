<!-- markdownlint-disable-file MD013 -->
<!-- cspell:ignore EPERM -->
# Task 5 Build Report

## What Changed

* `stages/`: `research`, `intake`, `brd`, `prd`, `risk`, `tickets`, `sprint`, and `report` written; `brd` adapted from the earlier script.
* "You approve this" follows the BRD, the PRD, and the ticket list (before any GitLab write); `tickets` ends with the business commit of both documents.
* Writers: Codex `gpt-6.2-sol`, medium effort, one chapter per run, then reviewed and corrected.

Commits: none yet.

* Verify follow-up: report title and privacy footer follow `weekly-standard`; the hypothesis has its Open Questions table; business wording and small consistency notes fixed.

## Deviations From The Design

* Skill commands carry the `/hve-core:` prefix, as the design says; `facts-business.md` shows them bare.
* The case replaces fact sheet example wording (filtered orders, operators).

## Self-Check

`node check.mjs research intake brd prd risk tickets sprint report` passes.

## Open

* Engine: `trace()` in `sim.js` also highlights `FR-001` inside `NFR-001`.
* `check.mjs` sometimes ends with `kill EPERM` on exit, after `check passed`.

## Not Checked

* Screenshots cover chosen theory pages and steps only, in headless Chrome, not every step.
* Documentation links on the public site.
* `ux-frame` and `dt` on the Business path are Task 8.
