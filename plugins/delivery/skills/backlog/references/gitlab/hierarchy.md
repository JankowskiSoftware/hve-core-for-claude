---
description: 'GitLab epic, issue, and task hierarchy rules and field conventions for read-only PRD-to-issue planning'
---

<!-- markdownlint-disable-file -->
# GitLab Hierarchy Reference

Apply these rules during read-only PRD planning. Use the [GitLab bindings](platform.md) for commands and fields; retain a framework lens if the caller supplied one.

## Tracking Path

Planning-only artifacts live under `.copilot-tracking/gitlab-issues/prds/<artifact-normalized-name>/`:

* `artifact-analysis.md`: PRD analysis
* `issues-plan.md`: planned operations (source of truth)
* `planning-log.md`: progress and resumable state
* `handoff.md`: reviewable operation set for a later `run`; planning does not authorize execution

## Read-Only Discovery

Before proposing structure, run [capability detection](platform.md#capability-detection), read labels and milestones, and search for existing coverage. Never write during planning. Mark anything a read cannot confirm `needs_review`.

## Supported Hierarchy

| Level | With epics                        | Without epics           |
|-------|-----------------------------------|-------------------------|
| 1     | Epic in a group above the project | Project milestone       |
| 2     | Issue under the epic              | Issue in the milestone  |
| 3     | Child task of the issue           | Child task of the issue |

Hierarchy rules:

* An epic must be in the bound project's own group hierarchy. GitLab may accept an unrelated group's epic; reject it.
* An issue cannot be the child of an issue. Use a child task, or a link for related work.
* A milestone is a substitute, not a parent. Say so in the plan.
* Do not create an epic or milestone for a single issue.
* Record every relationship in `issues-plan.md`.

## Field Mapping

* `title`, and `description` from the [Issue Body Template](platform.md#issue-body-template).
* `labels` and `milestone` from values read from the project.
* `parent` as `none`, a `{{TEMP-N}}` reference, or an existing epic or issue.
* `needs_review` on any item whose label, milestone, or parent is unconfirmed.

## Handoff

End at a reviewable `handoff.md`, ordered by the [execution checkpoints](operations.md#execution-and-checkpoints), with a `Link` operation for every parent assignment.
