# HVE Core Handoff

<!-- cspell:ignore devfile -->

## Goal

Get two teams productive with HVE Core quickly, without reading the long documentation first.

* Learners are software developers and business people.
* They work in Visual Studio Code with GitHub Copilot and HVE Core, in a preconfigured dev pod with GitLab as the forge.
* The tutorial covers the whole journey from a GitLab ticket to the merge.
* One feature passes from a business person, who writes the BRD and PRD, to a developer, who builds from them.
* The guide must be cheap to update, in tokens, after workflow changes or upstream merges. Later tutorials, such as one for the team's own tools, should reuse it.

## Done

| Item                           | Where                                                 | Notes                                                                                                                                        |
|--------------------------------|-------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| Role-based onboarding tutorial | [hve-onboarding](hve-onboarding/)                     | Paths by role at Simple and Full levels; [PLAN.md](hve-onboarding/PLAN.md) has the design, [TRACKER.md](hve-onboarding/TRACKER.md) the state |
| Canvas tutorial                | [rpi-canvas](rpi-canvas/README.md)                    | Sidebar version and guided version with pop-ups and arrows                                                                                   |
| Claude Code port               | [plugins/claude-code](../plugins/claude-code/)        | Skills, agents, rules, and canvases, plus opening canvases in the browser                                                                    |
| GitLab backlog                 | [backlog skill](../plugins/delivery/skills/backlog/)  | Issues and epics through `glab`; not run against a real server                                                                               |
| Open a canvas                  | [open-canvas.mjs](../scripts/plugins/open-canvas.mjs) | Opens a canvas without a Copilot session                                                                                                     |
| Integration branch             | `main-copilot`                                        | Holds all of the above                                                                                                                       |

## The Tutorial

* Open `hve-onboarding/index.html` from disk. For the live canvas, run `node serve.mjs` in `hve-onboarding/` (Node.js 22.15 or later) and open the printed link.
* A learner picks a role and a level. One made-up case runs through every path, and the chat is scripted, so learners need no working install; the trade-off is that they watch rather than do.
* The pages recreate Visual Studio Code and its panels, following screenshots in the official documentation; no third-party images are committed.
* The canvas chapter shows the real RPI Workflow canvas, unchanged, with highlights drawn over it. It reads a throwaway copy of `hve-onboarding/sample/`, so answers and comments last until the server stops.
* A live guide that follows a real chat is postponed.

## Changing It

* Each chapter is one script, `hve-onboarding/stages/<id>.js`; a content change edits only that script.
* `hve-onboarding/paths.js` lists the chapters of each path and sets the documentation base address.
* [tracker/design.md](hve-onboarding/tracker/design.md) is the contract for chapters, script format, URLs, and the case.

From `hve-onboarding/`:

```bash
node check.mjs               # every step of every path at both levels, in headless Chrome
node check.mjs plan review   # only these chapter ids
node serve.mjs --check       # the live canvas starts
```

## Plugin Distribution

The teams get HVE Core as a plugin, from their own copy of the repository used as a marketplace. The canvas must also open in the browser, by hand and at the points where skills open it now.

1. Spike: a plugin in VS Code starts a canvas server from its own folder, and the agent calls it. Step 3 depends on the result.
2. Manual opening: move `scripts/plugins/open-canvas.mjs` into a new skill, `plugins/base/skills/open-canvas/`.
3. Automatic opening: a smaller Copilot version of [host.mjs](../plugins/claude-code/canvas/host.mjs) in `plugins/base`, offering the same canvas tools, so skill text barely changes. The manifest sync script must allow it. `chat.canvases.enabled` goes off so canvases do not open twice.
4. Rollout: copy into the fresh upstream clone, add it as a marketplace, enable the plugin in the team repository.

The browser page cannot send messages into Copilot chat. With the server the agent collects input with `take_feedback`; with the manual script the input never reaches the agent. VS Code can also show canvases itself with `chat.canvases.enabled`.

## Still Unproven

* The owner has not reviewed the tutorial, and no real learner has tried it.
* GitLab issue creation has not been run against a real server; check it before the tutorial promises it.
* The dev pod chapter is made up (devfile, image, scripts, proxy). Compare it with the real pod before the teams see it, including whether the pod is built from `main-copilot`, has `glab` signed in, and lets a person open the canvas page.
* The scripted chat is written from the skill files and was not replayed in GitHub Copilot.
* Only headless Chrome was used: no other browser, touch device, or screen reader.

## Next

1. The owner reviews the tutorial and ticks the box in [TRACKER.md](hve-onboarding/TRACKER.md).
2. Try it with a few people from the teams without helping them, and fix where they get stuck. Decide then whether each path should end with "now try it in your pod".

## Facts to Keep

* The `backlog` skill reads, creates, and updates GitLab issues through `glab`.
* The `git-workflow` GitLab tool handles merge requests and pipelines but has no approve or merge command; people do both in GitLab. Opening a merge request does not push the branch.
* That tool needs Python 3.12 or later, `GITLAB_URL`, and a sign-in; see [gitlab.md](../plugins/delivery/skills/git-workflow/references/gitlab.md).
