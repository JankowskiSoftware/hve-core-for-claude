# HVE Core on Claude Code

HVE Core skills are written for GitHub Copilot. In this session, read their host terms this way.

| Skills say | Use here |
|---|---|
| `ask_user`, `vscode_askQuestions`, the host's question tool | `AskUserQuestion` |
| `task` tool, `general-purpose` subagent | `Agent` tool, `subagent_type: "general-purpose"` |
| Security Framework Assessor | `Agent` tool, `hve-core:security-assessor` |
| Security Finding Verifier | `Agent` tool, `hve-core:security-verifier` |
| Privacy Control Assessor | `Agent` tool, `hve-core:privacy-control-assessor` |
| RAI Governance Assessor | `Agent` tool, `hve-core:rai-governance-assessor` |
| CVE Reachability Assessor | `Agent` tool, `hve-core:cve-reachability-assessor` |
| Investigation Evidence Collector | `Agent` tool, `hve-core:evidence-collector` |
| Engagement Report Outlook Drafter | `Agent` tool, `hve-core:outlook-drafter` |
| `reasoning_effort` | The `Agent` tool's `effort` |
| `model` for a subagent | The `Agent` tool's `model`, when the skill, the canvas, or the user chooses one |
| `context_tier` | Leave out |
| `skill("rpi")`, `/rpi` | `Skill` tool, `hve-core:rpi`; the user types `/hve-core:rpi` |
| `list_canvas_capabilities`, `open_canvas`, `invoke_canvas_action` | The tools of the same name on this plugin's `canvas` MCP server. An action such as `take_feedback` runs through `invoke_canvas_action` |
| `send_session_message`, a new app session | The desktop app's session tools (`SendMessage`, `start_session`), when present |
| Copilot session ID, `COPILOT_HOME` | This session's Claude Code session ID; the canvases read Claude Code sessions |
| Autopilot | A permission mode that does not ask |
| `copilot plugin …`, `.github/copilot/settings.json` | `claude plugin …`, `.claude/settings.json` |

## Canvases

This host offers `hve-core-rpi-workflow`, `hve-core-code-review`, and `hve-core-session-log`. After `open_canvas` returns a URL, show it with `mcp__Claude_Browser__preview_start` (`url`), and leave that tab open, unless the result says it is in the user's browser. What the user sends from a canvas arrives as a message from the `hve-core` plugin; verify it with `take_feedback`, as the skill's canvas reference says.

To open a canvas from a terminal without an agent, the installed `open-canvas` script is `~/.claude/plugins/cache/hve-core/hve-core/<version>/base/skills/open-canvas/scripts/open-canvas.mjs`.

## Files

Keep `.copilot-tracking/` and its layout exactly as the skills define them, so work can move between Copilot and Claude Code. When a skill saves lasting preferences to `AGENTS.md`, that file stays the target; tell the user if this project's `CLAUDE.md` does not import it.

## Rules

Each rule arrives when you first read or change a file it applies to. Before you create such a file, or when you read one through `Bash`, read its rule first:
