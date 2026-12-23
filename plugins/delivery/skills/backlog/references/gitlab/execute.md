---
description: 'Single-tracker execution contract, constrained glab invocation shape, and destination binding for GitLab backlog operations.'
---

# GitLab Backlog Execution Reference

Use this contract when executing a single-item `add` or a reviewed `run` handoff against one confirmed GitLab project, directly or inside an isolated `general-purpose` subagent scoped to GitLab.

## Single-Tracker Isolation & Dispatch Contract

Every execution requires all of these inputs; a missing one is a stop condition:

* Confirmed host and project path.
* Sanitized operation set with reference ID (`GL001`), action verb, target fields, and any parent.
* Active autonomy tier (`full`, `partial`, or `manual`).
* Tracking directory path for `handoff.md` and `handoff-logs.md`.
* Dry-run flag.
* Applicable content-policy rules (subagents receive no custom instructions; block public writes without them).

GitLab is the only tracker reachable during this run. Stop and report any other tracker request.

## Constrained `glab` Invocation Shape

Every command is one `glab` call from the [platform reference](platform.md), targeting the confirmed host and project:

* **Reads:** `glab issue view`, `glab issue list`, `glab api -X GET`, and `glab api graphql` queries.
* **Writes:** only the rows of [Supported Operations](platform.md#supported-operations) and [Older servers](platform.md#older-servers).

Reject and stop on:

* A missing host or project, or one other than the confirmed destination.
* `glab api` without an explicit method, except `graphql`, or a mutation that is not listed.
* Delete, move, or merge.
* Pipes, redirections, substitutions, chaining, wrapper shells, or inline credential variables.

## Required Execution Steps

Read `references/gitlab/platform.md` and `references/gitlab/operations.md`.

1. **Sign-in:** run the sign-in check and confirm the identity matches Platform Resolution.
2. **Destination binding:** read every existing issue the set names, including link and parent endpoints, and compare the project part of `references.full` with the confirmed path, ignoring case. An epic must belong to a group above that project. Reject the whole set on any mismatch or unreadable item, and record the binding in the log.
3. **Validate:** confirm labels, milestones, users, and any [capability](platform.md#capability-detection) the set needs.
4. **Dry run:** when the flag is set, write the exact payloads and commands to `handoff-dryrun.md` and stop without writing to GitLab.
5. **Execute** through the [execution checkpoints](operations.md#execution-and-checkpoints).
6. **Re-sanitize** any text composed during execution, using the [content rules](operations.md#content-sanitization).

## Structured Result Format

```markdown
## GitLab Backlog Execution: [scope]

**Destination**: [host/project]
**Autonomy**: [full|partial|manual] | **Dry run**: [yes|no]

| Reference | Action | Target        | Outcome                    | Issue          |
|-----------|--------|---------------|----------------------------|----------------|
| [GL001]   | [verb] | [item or new] | [succeeded|failed|skipped] | [iid or blank] |

**Attempted**: [n] | **Succeeded**: [n] | **Failed**: [n] | **Skipped**: [n]
**Stopped because**: [condition, or "ran to completion"]
**Log**: [workspace-relative path to handoff-logs.md or handoff-dryrun.md]
```
