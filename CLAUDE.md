# This Fork

A clone of the official `microsoft/hve-core`, ported so Claude Code can run it. Claude Code is only the workshop: the goal is experiments and development on HVE Core for two teams that use VS Code with GitHub Copilot and are onboarded in a separate environment.

Repository rules shared with Copilot: @AGENTS.md

## Every change

* It works in GitHub Copilot. Check it against Copilot's behavior (`.github/copilot-instructions.md`, VS Code docs); working in Claude Code proves nothing about Copilot, so say what was not run there.
* It ships by copy-paste into a fresh official clone of `microsoft/hve-core` on `main`, GitLab support and `tutorials/` included. Follow upstream's layout, and keep what ships free of dependencies on the Claude port: `plugins/claude-code/`, `.claude/`, `.claude-plugin/`, `plugins/**/.claude-plugin/`, and this file, which all stay here. The `copy-to-copilot` skill lists, exports, and records what ships.

## Working here

* `plugins/claude-code/` hosts the same skills, agents, rules, and canvases in Claude Code ([README](plugins/claude-code/README.md)). Rerun its `generate.mjs` after changing `plugin.json` or an agent, and test it with `node --test "plugins/claude-code/tests/*.test.mjs"`.
* `main-copilot` is the integration branch: branch from it and merge into it. `main` mirrors upstream; `git diff --name-status main...main-copilot` shows what this fork changed.
* Read [tutorials/HANDOFF.md](tutorials/HANDOFF.md) before continuing earlier work, and update it when the status or the plan changes, so the next session can pick up.
* The fork is public: keep company and team details out of tracked files.
