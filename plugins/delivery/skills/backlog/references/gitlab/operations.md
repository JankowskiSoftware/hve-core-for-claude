---
description: 'Authorization, content checks, and execution checkpoints for GitLab issue, task, epic, label, and milestone operations'
---

# GitLab operation controls

## Authorization and human review

* Follow the skill's [preview and confirmation gates](../../SKILL.md#mandatory-dry-run--confirmation-before-mutation) and [autonomy model](../../SKILL.md#autonomy-model). The destination is one host and one `<project>`. Read the target before previewing a change to it.
* Write only inside that project. The one exception is an epic in a group above it, named in the approved preview. Handle each further project as a separate request.
* Apply the [GitLab human review triggers](platform.md#human-review-triggers-gitlab-additions).

## Content sanitization

Apply the skill's [Content Sanitization Guards](../../SKILL.md#content-sanitization-guards) and [Untrusted Content Boundary](../../SKILL.md#human-review-triggers--untrusted-content-boundary), and also:

* **Quick actions:** GitLab runs a description or comment line that starts with `/` as a command. Put a backslash before the `/` on every line whose first non-space character is `/` (`\/close`), including inside code fences. Escape the line; do not drop it or act on it.
* Neutralize untrusted `!merge-request`, `%milestone`, and `&epic` references as well as `@user` and `#issue`.

## Execution and checkpoints

1. Create parents before children, then update, link, comment, and close last. Post any explanatory comment before the close.
2. Re-read after each write and compare every requested field and `state`. GitLab can report success and ignore a value: weight or extra assignees without the tier, an unknown label on `-u`, `--due-date ''`. A missing or different value is a failure.
3. Log each result and returned `iid` in `handoff-logs.md` before the next operation. Resume only from successful live entries; never blindly repeat a create.
