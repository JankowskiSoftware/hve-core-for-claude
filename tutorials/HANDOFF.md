# HVE Core Onboarding Handoff

<!-- cspell:ignore devfile devpod -->

## Goal

Get a team productive with HVE Core quickly, without reading the long documentation first.

* Learners are software developers and business people.
* They work in Visual Studio Code with GitHub Copilot and HVE Core, in a preconfigured dev pod with GitLab as the forge.
* The tutorial covers the whole journey from a GitLab ticket to the merge.
* One feature passes from a business person, who writes the BRD and PRD, to a developer, who builds from them.
* The guide must be cheap to update, in tokens, after workflow changes or upstream merges. Later tutorials, such as one for the team's own tools, should reuse it.

## Done

| Item               | Where                                                 | Notes                                                                                                                                                                                         |
|--------------------|-------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Canvas tutorial    | [rpi-canvas](rpi-canvas/README.md)                    | Sidebar version and guided version with pop-ups and arrows                                                                                                                                    |
| Tutorial mockups   | [hve-onboarding](hve-onboarding/)                     | Open `index.html`, or `node serve.mjs` for the live canvas: BRD, dev pod setup, custom instructions, RPI on an issue, RPI canvas, and merge request stages; awaiting the go-ahead on the look |
| Claude Code port   | [plugins/claude-code](../plugins/claude-code/)        | Skills, agents, rules, and canvases, plus opening canvases in the browser                                                                                                                     |
| GitLab backlog     | [backlog skill](../plugins/delivery/skills/backlog/)  | Issues and epics through `glab`; not run against a real server                                                                                                                                |
| Open a canvas      | [open-canvas.mjs](../scripts/plugins/open-canvas.mjs) | Opens a canvas without a Copilot session                                                                                                                                                      |
| Integration branch | `main-copilot`                                        | Holds all of the above                                                                                                                                                                        |

## Decisions

* The tutorial is a standalone click-through page with a made-up, scripted chat, showing what changes in the ticket, files, code, and merge request. Learners need no working install. The trade-off is that they watch rather than do.
* The pages recreate Visual Studio Code and its panels as closely as possible, based on reference screenshots.
* It keeps the guided canvas tutorial's behavior: quick-navigation panel, orange highlight, short pop-up text with "More", Back and Next, and an arrow when the target is off screen.
* It runs in the stages below. Each shows only the panels and files that exist at that point, carries a role label, and opens on its own.
* A live guide that follows a real chat is postponed.
* The canvas stage shows the real RPI Workflow canvas, unchanged, as a page in the web browser; it assumes the canvas works on the dev pod. `node serve.mjs` in `hve-onboarding/` (Node.js 22.15 or later) serves the tutorial and the canvas from one address, so highlights are drawn over it; the other stages also work from the file.
* The live canvas reads a copy of `hve-onboarding/sample/` (a `.copilot-tracking/` tree), targets are CSS selectors in `stages/canvas.js`, and `node serve.mjs --check` verifies the start-up. Answers and comments last until the server stops.

## Stages

| Stage                   | Who                      | In Copilot                      | What appears                          |
|-------------------------|--------------------------|---------------------------------|---------------------------------------|
| Understand              | Business                 | Ask how the code works today    | Answer pointing to files              |
| Research                | Business                 | Gather facts and open questions | Research notes                        |
| BRD                     | Business                 | Write and review it             | `docs/project-planning/<name>-brd.md` |
| PRD                     | Business                 | Turn the BRD into a PRD         | `docs/project-planning/<name>.md`     |
| Tickets                 | Business, then developer | Split the PRD, check, create    | `handoff.md`, then GitLab issues      |
| Dev pod setup           | Developer                | Know the devfile and scripts    | `devfile.yaml`, `scripts/devpod/`     |
| Custom instructions     | Developer                | See repo rules shape an answer  | `.github/` instruction files          |
| Plan, Implement, Review | Developer                | RPI on one issue                | `.copilot-tracking/` files            |
| Canvas                  | Developer                | Answer and comment on the plan  | RPI Workflow canvas in the browser    |
| Merge request           | Developer                | Push, open, merge               | Merge request with pipeline           |

* A "you approve this" stop follows the BRD, the PRD, and the ticket list.
* A developer's gap goes back to the business person, and the PRD changes.
* Business people commit the BRD and PRD so the developer can read them; the tutorial teaches that step.
* One requirement stays highlighted from BRD to ticket, code, and merge request.

## Open Questions

* Whether the dev pod is built from `main-copilot` and has `glab` signed in.
* The mockups use one simulator page (`sim.js`, `sim.css`) with one script per stage in `stages/`; a content change edits only that script. Not yet confirmed, as is ending each tutorial with "now try it in your pod".

## Next

1. Build the role-based tutorial in [PLAN.md](hve-onboarding/PLAN.md), started with [ORCHESTRATOR-PROMPT.md](hve-onboarding/ORCHESTRATOR-PROMPT.md) and tracked in [TRACKER.md](hve-onboarding/TRACKER.md). It keeps the stages above, the "you approve this" stops, and the business commit step.
2. Try it with a few people from the team without helping them, and fix where they get stuck.

## Facts to Keep

* The `backlog` skill reads, creates, and updates GitLab issues through `glab`.
* The `git-workflow` GitLab tool handles merge requests and pipelines but has no approve or merge command; people do both in GitLab. Opening a merge request does not push the branch.
* That tool needs Python 3.12 or later, `GITLAB_URL`, and a sign-in; see [gitlab.md](../plugins/delivery/skills/git-workflow/references/gitlab.md).
* The dev pod stage is made up (devfile, image, scripts, proxy secret); compare it with the real pod before a team sees it.
* GitLab issue creation has not been run against a real server; check it before the tutorial promises it.
* How a person opens the canvas page from the dev pod has not been tried.
* The mockup chat is written from the skill files and was not replayed in GitHub Copilot.
* The mockup look follows screenshots in the official Visual Studio Code documentation; no third-party images are committed.
