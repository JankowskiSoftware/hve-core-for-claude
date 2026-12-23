---
description: 'GitLab platform bindings for backlog workflows: sign-in, glab commands, capability detection, fields, search, and per-workflow deltas'
---

<!-- markdownlint-disable-file -->
# GitLab Platform Reference

Use these bindings with the [backlog skill](../../SKILL.md) and [operation controls](operations.md).

## Command Surface

GitLab is reached through the `glab` CLI. Placeholders, always replaced with literal values:

* `<host>`: from the user or the repository's instructions. Otherwise run `glab auth status`: with one signed-in host, use it and say so; with several, ask. Never assume `gitlab.com`.
* `<project>`: the full path (`group/subgroup/project`). `<id>` is that path URL-encoded (each `/` becomes `%2F`).
* `<url>`: `https://<host>/<project>`.
* `<group>`: a group path above the project. `<gid>` is it URL-encoded.

Every command names the host and destination: `-R <url>` on `glab` subcommands, `--hostname <host>` with a literal path on `glab api`.

Commands were verified with `glab` 1.141.0 against GitLab.com 19.8 prerelease. Older and self-managed servers are unverified and may reject GraphQL or the experimental `glab work-items`; see [Older servers](#older-servers).

### Sign-in check

Run `glab api --hostname <host> -X GET user` and record the returned `username`. Signed out, a private project answers `404`, not `401`. If the check fails, stop and tell the user to run `glab auth login --hostname <host>`. Never print or change a credential: no `--show-token`, `glab auth token`, or `glab config`.

### Reads

Read with an explicit `GET` and fetch every page: `glab api --hostname <host> -X GET --paginate '<path>' --output ndjson`. Without `--output ndjson`, each page is a separate JSON array. Quote every path and URL-encode filter values. Use full label and milestone names, and confirm each one exists before reporting no matches.

| Need                  | `<path>` or command                                                          |
|-----------------------|------------------------------------------------------------------------------|
| Project issues        | `projects/<id>/issues?state=all&per_page=100`                                |
| By assignee           | add `&assignee_username=<user>`; set `state=opened` or `closed`              |
| Filter and search     | add `&labels=<a,b>`, `&milestone=<title>`, `&search=<text>`                  |
| Group issues          | `groups/<gid>/issues?assignee_username=<user>&per_page=100`                  |
| One issue             | `glab issue view <iid> -R <url> -F json`                                     |
| Comments              | `projects/<id>/issues/<iid>/notes?sort=asc&per_page=100`                     |
| Links                 | `projects/<id>/issues/<iid>/links`                                           |
| Labels and milestones | `projects/<id>/labels?per_page=100`, `projects/<id>/milestones?per_page=100` |

Never query the unscoped `issues` path: it returns only issues the signed-in user created. Never read `projects/<id>` or `groups/<gid>` itself: the reply can carry runner registration tokens. A successful issues read confirms the project.

## Capability Detection

Epics, native status, weight, multiple assignees, and `blocks` links need Premium or Ultimate. Before proposing any of them, read the project's top-level group:

* Epics: `glab api --hostname <host> -X GET groups/<gid>/epics` succeeds.
* Native status: `glab api graphql --hostname <host> -f query='query{namespace(fullPath:"<group>"){statuses{nodes{id name}}}}'` returns statuses, not `null`.

A personal namespace has no group and no paid features. When a read fails or returns `null`, name the unavailable feature and offer its substitute.

| Wanted             | Substitute                                |
|--------------------|-------------------------------------------|
| Epic               | Project milestone                         |
| Native status      | One `status::` label, plus open or closed |
| Weight             | A size label                              |
| Multiple assignees | One assignee                              |
| `blocks`           | `relates_to` link and a note in the body  |

## Supported Operations

`<file>` is a sanitized text file in the tracking directory; never pass a description or comment inline.

| Operation       | Command                                                                                                                                                        |
|-----------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Create issue    | `glab issue create -R <url> -t '<title>' --description-file <file> --yes`, plus `-l`, `-m`, `-a`, `--due-date`                                                 |
| Update issue    | `glab issue update <iid> -R <url>` with `-t`, `--description-file`, `-m`, `--due-date`, `-l` (add), `-u` (remove)                                              |
| Assignees       | `-a <user>` replaces, `-a +<user>` adds, `-a '!<user>'` removes, `--unassign` clears                                                                           |
| Clear milestone | `glab issue update <iid> -R <url> -m ''`                                                                                                                       |
| Clear due date  | `glab api --hostname <host> -X PUT projects/<id>/issues/<iid> -f due_date=`                                                                                    |
| Status label    | `glab issue update <iid> -R <url> -l status::<new> -u status::<old>`                                                                                           |
| Native status   | `glab work-items update <iid> -R <url> --status <todo\|in-progress\|done\|wont-do\|duplicate>`                                                                 |
| Link            | `glab api --hostname <host> -X POST projects/<id>/issues/<iid>/links -f target_project_id=<project> -f target_issue_iid=<n> -f link_type=<relates_to\|blocks>` |
| Child task      | `glab work-items create -R <url> --type task -t '<title>' --parent <iid> -F json`                                                                              |
| Create epic     | `glab api --hostname <host> -X POST groups/<gid>/epics --raw-field title='<title>'`                                                                            |
| Put under epic  | `glab work-items update <iid> -R <url> --parent <epic web_url>`                                                                                                |
| Comment         | `glab api --hostname <host> -X POST projects/<id>/issues/<iid>/notes -F body=@<file>`                                                                          |
| Close or reopen | `glab issue close <iid> -R <url>`, `glab issue reopen <iid> -R <url>`                                                                                          |

Operation rules:

* `-l` creates any label it does not find, so confirm label names first.
* Create first, then link. Do not use `--linked-issues` or `--epic` on create: a failed link still leaves the issue behind, and `--epic` takes a legacy ID.
* Where native status exists, use it for status changes and leave any `status::` labels alone. It drives state: `done` and `wont-do` close the issue, and closing sets `done`. Custom status names need the GraphQL `statusWidget` mutation.
* A title that cannot be quoted safely goes in a JSON file: `glab api --hostname <host> -X POST projects/<id>/issues --input <file.json> -H 'Content-Type: application/json'`.

### Older servers

When `glab work-items` fails, use `glab api graphql --hostname <host> -F query=@<file.graphql>` with `-f` variables:

* Child task: `workItemCreate(input:{namespacePath,title,workItemTypeId,hierarchyWidget:{parentId}})`
* Parent or status: `workItemUpdate(input:{id,hierarchyWidget:{parentId}})` or `workItemUpdate(input:{id,statusWidget:{status}})`

Query IDs, never hard-code them: `namespace(fullPath:"<project>"){workItemTypes{nodes{id name}} workItems(iids:["<iid>"]){nodes{id}}}`. GraphQL can exit 0 with `errors` or a `null` result, so check both. If this also fails, report the operation as unsupported.

### Error Cases

| Signal                    | Required action                                                    |
|---------------------------|--------------------------------------------------------------------|
| `401` or `403`            | Stop and report the sign-in, permission, or license failure        |
| `404`                     | Check sign-in, then host, path, and `iid`; do not recreate blindly |
| `409` on a link or label  | It already exists; re-read and record                              |
| `429`                     | Pause, keep the log checkpoint, and report                         |
| Unknown milestone or user | Stop that write and ask                                            |
| Failed or unclear create  | Search for the item before any retry                               |

## Platform Bindings

| Binding                | GitLab value                                                                   |
|------------------------|--------------------------------------------------------------------------------|
| Platform tracking root | `.copilot-tracking/gitlab-issues/`                                             |
| Reference-ID prefix    | `GL` (for example `GL001`)                                                     |
| Item vocabulary        | "issue"; key is the project-scoped `iid`, or `references.full` across projects |
| Item types             | Issue, child task, and group epic where licensed                               |
| Priority scale         | Labels                                                                         |
| Action verbs           | Create, Update, Link, Close, Comment, No Change (reopen is an Update)          |
| Analysis file          | `issue-analysis.md`; `artifact-analysis.md` for PRD planning                   |
| Plan file              | `issues-plan.md`                                                               |

## Field Vocabulary

`title`, `description`, `labels`, `milestone`, `assignees`, `due_date`, `weight` (paid), `state` (`opened` or `closed`), and native status (paid). There is no close reason field; use a comment. Mark unconfirmed values `Needs Review`.

## Issue Body Template

A short description, then `## Acceptance Criteria` with at least one checkbox, then `## Related` for dependencies.

## Workflow Deltas

* Triage: list open issues and keep those without the labels the project uses for triage.
* Sprint planning: the milestone is the iteration. Use `weight` for capacity where licensed; otherwise report issue counts.

## Human Review Triggers (GitLab additions)

Alongside the core triggers, pause when the host is unknown, a label, milestone, user, or capability is unconfirmed, or an issue is confidential or carries a security label.
