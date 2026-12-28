<!-- cspell:ignore devpod EPERM -->
# Task 3 Build Report

## What Changed

* `sim.js`, `sim.css`: role and level picker, chapter menu, theory pages, documentation links, URL routes, FR-001 highlight, narrow and medium layouts.
* `paths.js`, `index.html`: every chapter of the design; placeholder scripts in `stages/` for unwritten ones.
* `brd`, `canvas`, `devpod`, `instructions`, `mr`: added `theory` and `links`, and `open` on steps that lacked it; `devpod` took the design title and Full steps.
* `rpi.js`: unchanged, on disk and unlisted, for Task 6 to split.
* `check.mjs`: new self-check, one server per level so canvas answers do not carry over.
* `serve.mjs`: removes its temporary directory when it stops.
* `tracker/design.md`: Task 2 verify notes applied.

## Self-Check

From `tutorials/hve-onboarding`: `node check.mjs` for everything, `node check.mjs plan review` for chosen chapters. A named placeholder fails.

## Open

* Going back to `canvas` step 5 after step 6 logs a missing target, because the question is already answered (Task 6 owns `canvas.js`).
* Migrated chapters still use `/rpi` style prompts and old wording; their writers replace them.

## Not Checked

* Real browsers other than headless Chrome, touch devices, screen readers, documentation links on the public site.

## Later Fixes

* `check.mjs`: ignores `EPERM` when stopping, names a stage script with a syntax error, and navigates before each open so Chrome does not drop `history.replaceState`.
* `sim.js`, `sim.css`: each step scrolls its target into view; the narrow pop-up stays docked while the arrow shows; canvas scrolling uses the canvas panes; chat messages no longer slide, so the ring lines up; `FR-001` matches whole ids only.
