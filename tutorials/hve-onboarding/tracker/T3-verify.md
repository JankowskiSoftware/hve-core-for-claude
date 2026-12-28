# Task 3 Verify Report

<!-- cspell:ignore devpod hashchange EPERM ESRCH -->

Result: verified. `node check.mjs` and `node serve.mjs --check` pass, and `git diff f1dafcf8 -- plugins` is empty.

## Evidence Per Box

1. Picker, menu, theory pages, links: holds. Driven with mouse clicks in headless Chrome at 1440 and 420 wide: picker, menu chapter and step, level switch (Full-only step and chapter), role switch, deep link `devpod/3`, clamped and unknown URLs, `hashchange`, Back and Next across a chapter boundary, arrows, Escape, More, close, Show current step, narrow pane buttons. No console errors. Theory heading takes focus, the diagram stacks when narrow, and links resolve under the site base with `noopener`.
2. Chapters listed: holds. A script compared the design table with `paths.js`, the `index.html` tags, and every script's `label` and `role`: all match. Unwritten chapters show "Content not written yet". `rpi.js` is unlisted, as designed.
3. Self-check: holds. On a copy outside the repository it failed on a missing target (simulated and canvas), a dead chapter or step link, a link leaving `docs/`, a missing `open`, a missing script tag, a chapter with no Simple steps, a named placeholder, an unknown chapter, and a script that throws on load or while drawing.
4. Live canvas: holds. `serve.mjs --check` passes; steps 1 to 9 run at 1440, and a fresh deep link to step 5 shows the pop-up at widths 900 to 1440.

Also: a renamed step in `mr.js` alone showed in the pop-up and menu (R8). Only `devpod` has Full steps; its Simple steps open no Full-only file and pass the check.

## Defects (none blocks writers or learners)

1. `check.mjs` `stop()`: about half of targeted runs print a `kill EPERM` stack trace after `check passed` or `check failed`. The exit code stays right. Fix: ignore `EPERM` as well as `ESRCH`.
2. Self-check, script with a syntax error: the message names no file, and every step of the roles listing that chapter then reports. Use `node --check stages/<id>.js`.
3. Canvas step 5 at 420x800 and 375x812 opens with only "Scroll down", with no pop-up or Next until the learner scrolls once. `check.mjs` runs only at its wide window, so it does not see narrow layout faults.
4. Known item: canvas step 5 after step 6 (also by URL, same server) reports a missing target and shows no highlight.

## Not Checked

Browsers other than headless Chrome, real touch devices, screen readers, documentation links on the public site, and placeholder or migrated chapter wording.
