<!-- cspell:ignore devpod -->
# Task 4 Verify Report

Result: verified. Chapters: `what`, `devpod`, `understand`, `hve-setup`, `instructions`, `documentation`.

## Evidence

* Design and facts, both levels: chapter ids, Simple/Full membership in `paths.js`, step titles (small rewording only), `(F)` flags in `devpod`, theory flows and links match `design.md`. Simple `devpod` reads without the cache, .NET and Java steps.
* Claims sampled against `plugins/`: hve-setup menus, prompts, collision options, gitignore and MCP text, unprefixed `/rpi` after copy; git-workflow staged-set confirmation and no push; documentation session path and CI labels. Marketplace steps match `docs/getting-started/install.md`.
* Case: `#128`, `#129`, FR-001 wording, AC-001, plan task ids, paths and branch match. No em dashes, local paths, team details or Claude Code wording in the stage scripts.
* Theory and links: every chapter has both.
* Self-check: `node check.mjs what devpod understand` and `node check.mjs hve-setup instructions documentation` both print `check passed`.
* Screenshots (sample, 1440 and 420 wide): no clipped diagrams or pop-up over its target; a geometry pass over all shared steps at Full found no pop-up over a highlight.

## Notes (not failing)

* `instructions.js` `review.md` uses its own headings. `code-review/templates/review.md` has `## Target and coverage`, `## Findings`, `## Disclaimer and human review`, and the box text "Reviewed and validated by a qualified human reviewer".
* The CAUTION block is cut with an ellipsis (documented deviation); the skill asks for the whole block.
* `what` step 4 links `OrderEndpoints.cs`, `OrderRepository.cs` and `OrdersPage.razor`, which its Explorer does not list; at 1440 the pop-up covers the start of the answer.
* `hve-setup` step 2: the highlight border on option 3 runs through the text of option 4.

## Not Checked

Documentation links on the public site, real browsers other than headless Chrome, screen readers, every step by eye.
