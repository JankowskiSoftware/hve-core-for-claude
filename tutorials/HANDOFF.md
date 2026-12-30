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

1. Spike: a plugin in VS Code starts a canvas server from its own folder, and the agent calls it. Step 3 depends on the result. Proven in Copilot CLI, not yet run in VS Code; see Spike Result.
2. Manual opening: move `scripts/plugins/open-canvas.mjs` into a new skill, `plugins/base/skills/open-canvas/`.
3. Automatic opening: a smaller Copilot version of [host.mjs](../plugins/claude-code/canvas/host.mjs) in `plugins/base`, offering the same canvas tools, so skill text barely changes. The manifest sync script must allow it. `chat.canvases.enabled` goes off so canvases do not open twice.
4. Rollout: copy into the fresh upstream clone, add it as a marketplace, enable the plugin in the team repository.

The browser page cannot send messages into Copilot chat. With the server the agent collects input with `take_feedback`; with the manual script the input never reaches the agent. VS Code can also show canvases itself with `chat.canvases.enabled`.

### Spike Result

A plugin can start an MCP server from its own folder and the agent can call its tools. Proven in Copilot CLI 1.0.129; for VS Code 1.151.1 only read from its bundled code, not run.

#### Proven in Copilot CLI

A throwaway plugin and marketplace, isolated `HOME` and `COPILOT_HOME`, no sign-in: a fake local model (`COPILOT_PROVIDER_BASE_URL`, `COPILOT_OFFLINE=true`) asked for the tools and received their results.

* Both `.mcp.json` in the plugin root and an inline `mcpServers` object in `plugin.json` start servers. A `mcpServers` path string works only without `.mcp.json`; with both, `.mcp.json` wins.
* The working directory is the plugin root. `./server.mjs`, `${PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_ROOT}` all resolve.
* A live local marketplace and an installed copy from a git marketplace both work. The copy holds only the plugin folder, so the server must not import from outside it.
* The server environment has `PLUGIN_ROOT`, `COPILOT_SESSION_CWD` (the workspace) and `COPILOT_AGENT_SESSION_ID`. `roots/list` returned an empty list, and `tools/call` carries no session ID.
* The agent sees tools as `<server>-<tool>`, and each one needs approval unless allowed.

#### Read in the VS Code Bundle, Not Run

* It reads the same two declarations, sets the working directory to the plugin root, and replaces `${PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_ROOT}`.
* No workspace or session variable is set for the server. The workspace should come from `roots/list`, which VS Code supports.
* `tools/call` carries `_meta["vscode.conversationId"]`. Whether it matches any session file on disk, which the Session Log canvas needs, is unknown.

#### Manifest Sync

`Sync-PluginManifest.ps1 -Check`, run on a scratch clone:

* `plugins/base/.mcp.json` passes unchanged, because the script ignores the file.
* `mcpServers` in either `plugin.json` is rejected, and `npm run plugin:sync` would remove it.
* The root `hve-core` plugin should not get a root `.mcp.json`, which also configures the repository as a workspace. It needs `mcpServers` in the root `plugin.json`, so the script must preserve that field (`New-PluginManifest` and `$script:SupportedManifestField`), with a Pester test.

#### Not Verified

* Anything live in VS Code, and the official docs pages: the automated permission check blocked reading them.
* A real model, Windows, the dev pod (the server needs `node` on `PATH`), organization policy (`chat.plugins.enabled` can be managed), and the session ID after `/clear` or resume.

#### Manual VS Code Check

1. Make a folder with `plugin.json` (`name`, `version`), a small stdio MCP server `server.mjs` that logs its working directory, environment, `roots/list` answer and `tools/call` parameters to a file, and this `.mcp.json`:

   ```json
   { "mcpServers": { "probe": { "type": "stdio", "command": "node", "args": ["${PLUGIN_ROOT}/server.mjs"] } } }
   ```

2. In a test VS Code profile, add the folder to `chat.pluginLocations` as `"<folder>": true`, and reload.
3. In Copilot agent chat, ask it to call the probe tool, approve it, and read the log.

#### Effect on the Plan

* Step 3 can go ahead: the server ships inside `plugins/base` and starts by plugin-root path.
* Take the workspace from `COPILOT_SESSION_CWD`, else `roots/list`, never from the working directory.
* Run the manual check before building the Session Log canvas for VS Code.
* If teams enable `hve-core` rather than the focused plugins, include the sync script change.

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
