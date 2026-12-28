# HVE Core Onboarding Handoff

## Goal

Get a team productive with HVE Core quickly, without reading the long documentation first.

* Learners are software developers and business people.
* They work in Visual Studio Code with GitHub Copilot and HVE Core, in a preconfigured dev pod with GitLab as the forge.
* The tutorial covers the whole journey from a GitLab ticket to the merge.
* Developers see every step. Business people get a shorter story: request, read the plan, approve, read the result.

## Done

| Item               | Where                                                 | Notes                                                                     |
|--------------------|-------------------------------------------------------|---------------------------------------------------------------------------|
| Canvas tutorial    | [rpi-canvas](rpi-canvas/README.md)                    | Sidebar version and guided version with pop-ups and arrows                |
| Tutorial mockups   | [hve-onboarding/mockups](hve-onboarding/mockups/)     | Open `index.html`; they stop at opening the merge request                 |
| Claude Code port   | [plugins/claude-code](../plugins/claude-code/)        | Skills, agents, rules, and canvases, plus opening canvases in the browser |
| GitLab backlog     | [backlog skill](../plugins/delivery/skills/backlog/)  | Issues and epics through `glab`; not run against a real server            |
| Open a canvas      | [open-canvas.mjs](../scripts/plugins/open-canvas.mjs) | Opens a canvas without a Copilot session                                  |
| Integration branch | `main-copilot`                                        | Holds all of the above                                                    |

## Decisions

* The tutorial is a standalone click-through page with a made-up, scripted chat, showing what changes in the ticket, files, code, and merge request. Learners need no working install. The trade-off is that they watch rather than do.
* It keeps the look of the guided canvas tutorial: quick-navigation panel, orange highlight, short pop-up text with "More", Back and Next, and an arrow when the target is off screen.
* A live guide that follows a real chat is postponed.

## Open Questions

* Which look: chat beside the files with the timeline strip on top (recommended), or the Visual Studio Code look-alike.
* Whether the dev pod is built from `main-copilot` and has `glab` signed in.

## Next

1. Pick the look.
2. Storyboard the full journey: ticket, plan, approval, implementation, review, commit, merge request, team review, merge.
3. Build the full tutorial under `tutorials/hve-onboarding/`, with the automatic step check that `rpi-canvas` has.
4. Try it with a few people from the team without helping them, and fix where they get stuck.

## Facts to Keep

* The `backlog` skill reads, creates, and updates GitLab issues through `glab`. The mockups still show pasted ticket text, so the full build should show HVE reading the ticket.
* The `git-workflow` GitLab tool handles merge requests and pipelines but has no approve or merge command; people do both in GitLab. Opening a merge request does not push the branch.
* That tool needs Python 3.12 or later, `GITLAB_URL`, and a sign-in; see [gitlab.md](../plugins/delivery/skills/git-workflow/references/gitlab.md).
* The mockup chat is written from the skill files and was not replayed in GitHub Copilot.
