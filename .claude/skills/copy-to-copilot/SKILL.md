---
name: copy-to-copilot
description: 'Lists, exports, and records the files to copy by hand from main-copilot into an upstream HVE Core clone. Use when the user wants to ship, copy, or send changes to the Copilot environment, or says they have copied them.'
---

# Copy to Copilot

Get the user the right files for their upstream clone, and record only what they confirm they copied. Run every command from the repository root; the script reads committed `main-copilot`.

```bash
S=.claude/skills/copy-to-copilot/scripts/ship.mjs
node $S list
node $S export folder|text [--ref <commit>] all|<feature>|<path>...
node $S confirm [--name <name>] all|<path>...
```

## Flow

1. If `list` warns that `main` or `upstream/main` has unmerged commits, update `main` from upstream and merge it into `main-copilot` first.
2. On first use (no `shipped/*` tag), ask whether anything was already copied. If so, export it and `confirm` it as the first snapshot, using `--ref` when the copy came from an older commit.
3. Run `list`. Show the features, shared files, deletions, and warnings, then ask which features to take and which mode: `folder` (a directory to copy from) or `text` (one file for an email body or attachment).
4. Run `export`. Tell the user where the output is, and what to delete by hand; pass on every `WARNING` and `NOTE`. For `text`, the destination also needs `restore.sh`, then `bash restore.sh bundle.txt <clone>`.
5. Stop and wait. Run `confirm` only after the user says it is copied; if only part was, ask which paths.
6. Offer to push the tag (`git push origin <tag>`); push only on a yes.

Tag names carry no company, team, or personal details. Keep one branch per feature and merge it into `main-copilot` with `--no-ff`, so `list` shows it as one feature.
