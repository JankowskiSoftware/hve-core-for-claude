---
name: open-canvas
description: 'Open the RPI Workflow, Code Review, or Session Log canvas of the current folder in the browser. Invoke only when the user asks to open or view a canvas in the browser.'
argument-hint: '[rpi-workflow|code-review|session-log]'
license: MIT
user-invocable: true
compatibility: 'Requires Node.js 22.15 or later.'
metadata:
  authors: "microsoft/hve-core"
  spec_version: "2.0"
  last_updated: "2026-12-30"
---

# Open Canvas

Serve a canvas as a web page and give the user its link. No agent receives what the user sends from the page, so say so, and do not call canvas tools or wait for feedback.

## Run

Run [scripts/open-canvas.mjs](scripts/open-canvas.mjs) with the user's project as the working directory, as a background process, because it serves the page until stopped:

```bash
node <skill-root>/scripts/open-canvas.mjs rpi-workflow
```

The argument is `rpi-workflow` (the default), `code-review`, or `session-log`. The script opens the default browser and prints the link. In a VS Code terminal it only prints the link: Ctrl+click it, and with `workbench.browser.openLocalhostLinks` on, it opens inside VS Code.

Reply with the link and how to stop the process. Stop it only when the user asks.

## From a Terminal

The same command works without an agent. Run it in the project folder, with the installed plugin's copy of the script, and stop it with Ctrl+C:

| Install                 | Script                                                                                                   |
|-------------------------|----------------------------------------------------------------------------------------------------------|
| Copilot CLI, `hve-base` | `~/.copilot/installed-plugins/hve-core/hve-base/skills/open-canvas/scripts/open-canvas.mjs`              |
| Copilot CLI, `hve-core` | `~/.copilot/installed-plugins/hve-core/hve-core/plugins/base/skills/open-canvas/scripts/open-canvas.mjs` |
| Claude Code, `hve-core` | `~/.claude/plugins/cache/hve-core/hve-core/<version>/base/skills/open-canvas/scripts/open-canvas.mjs`    |

For any other install, ask the agent for the script's path.
