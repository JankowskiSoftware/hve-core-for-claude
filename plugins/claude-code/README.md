# HVE Core on Claude Code

<!-- cspell:ignore jankowski -->

This folder lets Claude Code, in the desktop app and in the terminal, run HVE Core from the same files Copilot uses. The skills, rules, and canvases stay as upstream wrote them.

## Install

```bash
claude plugin marketplace add JankowskiSoftware/hve-core-for-claude
claude plugin install hve-core@hve-core
```

Start a new session, then type `/hve-core:rpi`. The canvases need Node.js 22.15 or later on your `PATH`. `hve-experimentation@hve-core` is the opt-in package, as it is for Copilot.

In a permission mode that asks, Claude Code asks before it reads the skills' reference files, because they are outside your project; Copilot does not ask. To allow those reads, add this rule to `permissions.allow` in `~/.claude/settings.json`:

```json
"Read(~/.claude/plugins/cache/hve-core/**)"
```

If you added the marketplace from a local clone, name that clone's `plugins` folder instead.

## Open a Canvas Without an Agent

From the project whose canvas you want, run the launcher in a clone of this repository:

```bash
node <clone>/plugins/claude-code/canvas/open.mjs rpi-workflow
```

`code-review` and `session-log` work too. The page opens in your browser. In a VS Code terminal, Ctrl+click the printed link instead; with `workbench.browser.openLocalhostLinks` on, it opens inside VS Code. Ctrl+C stops the page. You can read everything, but no agent receives what you send from it.

## Open Canvases in Your Browser

With `HVE_CANVAS_BROWSER=1` in the environment, a canvas that a skill opens appears in your default browser instead of the Browser pane. `/hve-core:rpi phase=full` and `/hve-core:code-review` open theirs on their own.

Copilot in VS Code can do the same with the canvas host as an MCP server, in `.vscode/mcp.json` of your project:

```json
{
  "servers": {
    "hve-canvas": {
      "type": "stdio",
      "command": "node",
      "args": ["<clone>/plugins/claude-code/canvas/host.mjs"],
      "env": { "HVE_CANVAS_BROWSER": "1", "CLAUDE_PROJECT_DIR": "${workspaceFolder}" }
    }
  }
}
```

There, turn `chat.canvases.enabled` off so a canvas does not open twice, and ask the agent to collect what you enter in the page; Send cannot reach Copilot.

## How Each Part Maps

| Copilot              | Claude Code                                                                                                                                   |
|----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
| Skills               | The same files, named `/hve-core:<skill>`                                                                                                     |
| Custom agents        | Subagents generated into `agents/`, with the same tools                                                                                       |
| Rules with `applyTo` | `hooks/context.mjs` lists the rules at start, and adds one when Claude first reads or changes a matching file                                 |
| Tool names in skills | `host-guide.md`, added when a session or subagent starts                                                                                      |
| Canvas extensions    | `canvas/host.mjs`, an MCP server that runs the unchanged extensions; the page opens in the Browser pane                                       |
| Copilot sessions     | `canvas/sessions.mjs` mirrors recent Claude Code transcripts into the layout the canvases read, in a private temporary folder removed at exit |
| Host name            | `canvas/wording.mjs` changes "Copilot" to "Claude Code" where a canvas names the host                                                         |
| Send from a canvas   | `hooks/register.ts` submits the message to the session as a prompt                                                                            |

`.copilot-tracking/` is the same in both hosts, so an RPI task started in one can continue in the other.

## Differences From Copilot

* Claude opens a canvas in the Browser pane with a tool call; an extension cannot open the pane itself.
* A canvas page opens only from the URL Claude gets for it, or in a browser that opened that URL. That URL is in the transcript, so anyone who can read your transcripts can use it.
* A message sent from a canvas shows its full text in the chat, under the plugin's name.
* The Session Log shows what Claude Code records. Live tool and agent definitions have no Claude Code source, so those panels say they are unavailable.
* `hve-setup` still describes installing for Copilot.

## Maintain

After merging upstream, regenerate the manifests and subagents, then test:

```bash
node plugins/claude-code/generate.mjs
node --test "plugins/claude-code/tests/*.test.mjs"
```

`generate.mjs --list` prints the path of each generated file and writes nothing.
