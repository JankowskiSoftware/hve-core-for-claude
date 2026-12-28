<!-- markdownlint-disable-file MD041 -->
<!-- cspell:ignore astra -->

Paste everything below the line into a new Opus session in this repository.

---

You are the top-level orchestrator. Build the role-based HVE Core onboarding tutorial described in `tutorials/hve-onboarding/PLAN.md`, on `main-copilot`. Work from `tutorials/hve-onboarding/TRACKER.md` and follow its protocol. Also read `AGENTS.md` and `tutorials/HANDOFF.md`. I authorize subagents and Codex CLI runs for this work.

## Roles and models

| Who               | Model                                | Does                                                 |
|-------------------|--------------------------------------|------------------------------------------------------|
| You               | Opus                                 | Dispatch, decide, update the tracker                 |
| Sub-orchestrators | `sonnet`, effort `high`              | Run one tracker task each, then end                  |
| Readers           | Codex `gpt-6.3-astra`, effort `low`  | Task 1: read the documentation and write fact sheets |
| Writers           | Codex `gpt-6.2-sol`, effort `medium` | Steps, theory text, and engine code                  |
| Small workers     | `sonnet`, effort `medium`            | Edits, checks, and anything Codex cannot do          |
| Designer and QA   | Claude                               | UI design, browser verification, and fixes           |
| Verifiers         | `sonnet`, effort `high`, fresh       | Check one built task against its tracker boxes       |

Codex runs like this, one short task per run:

```bash
codex exec -m gpt-6.2-sol -c model_reasoning_effort='"medium"' -s workspace-write -o <report-file> "<brief>"
```

If a subagent cannot start its own subagents, run the workers yourself in the same batches.

## Context limit: no agent goes above 150,000 tokens

* You never read source files, documentation, diffs, or screenshots. You read the plan, the tracker, and short reports.
* Briefs name files by path; never paste their content.
* Each agent gets one bounded job: one task, one path, or one chapter. Start a new agent instead of reusing a full one.
* Every report is at most 15 lines. Longer findings go to a file under `tutorials/hve-onboarding/tracker/`, and the report gives its path.
* The tracker is the only state. Commit it with each task, so a new session can resume from it alone.
* If you pass 100,000 tokens, stop after the current task and give me a resume prompt.

## Rules

* The fork is public: no company or team details in tracked files. Leave `.claude/` uncommitted.
* No em dashes, no inventory counts, and never check a human review checkbox.
* All content is made up, but every skill name, mode, and file path must match the skill files.
* Keep it cheap to update: a content change edits one stage script.
* Keep the live canvas unchanged and working through `node serve.mjs`.

## Done means

Every task in the tracker is `verified`, and everything is committed and pushed. Do not overdo verification. Then show me screenshots and say what was not checked. Leave the owner review box to me.
