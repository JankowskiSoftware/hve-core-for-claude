<!-- markdownlint-disable-file MD013 -->
<!-- cspell:ignore devpod -->
# Task 1 Verify Report

Verdict: **verified**.

## Box 1: sheets with skills, modes, prompts, and files (ticked)

* A sheet exists for the shared start and each path. Every skill row of the followed guides is in its path's sheet.
* Sampled against skill files across the sheets and they match.
* `facts-shared.md`, section `hve-setup`, re-checked: outputs are agents, instructions, skills, and `.hve-tracking.json`, matching the skill and root `plugin.json` (`"commands": []`). No sheet mentions prompt file output.

## Box 2: every fact names its source (ticked)

* Every cited `docs/` and `plugins/` file exists. The only absent paths are outputs a skill creates.
* Dev pod also cites `tutorials/hve-onboarding/stages/devpod.js`, which is labelled fork-only.

## Box 3: documentation pages (ticked)

* Each sheet lists pages. Every `/hve-core/docs/...` path has a matching file.

## Other checks

* No private details, local absolute paths, or em dashes in the sheets or `T1-build.md`.

## Not blocking, for the design task

* "Their facts are in `facts-engineer.md`" in `facts-shared.md` holds for code review and commit only. No sheet has a `mode=pr-github` or `pr-ado` prompt or its output (`.copilot-tracking/pr/`); add facts before any step shows them.
* Some listed modes have no facts: `architecture` review, c4, isa95, telemetry; `design-thinking` learn, export, customer-cards; `accessibility` planning, coverage, probe, verify-intent; `engagement-reporting` review, council.
* Documentation links were not opened on the public site. Sampling only, not line by line.
