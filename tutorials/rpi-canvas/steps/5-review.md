# Review

## 30-1 Acceptance run

Highlight: badges under Acceptance assessment

Outcome, depth, isolation (fresh subagent), model.

More:

Acceptance review checks the delivered work against what was asked. These badges
tell you how thorough and independent that check was before you trust the
verdict.

## 30-2 Verdict

Highlight: assessment text

The review found five defects.

More:

The assessment is the plain answer to whether the work is acceptable. Read it
first, then go to the findings for the specifics.

## 30-3 Severity counts

Highlight: "Findings by severity" card

Includes the two refinement findings (7 in total). In this session the agent decides and you can question.

More:

The card breaks the findings down by how serious they are. It shows at a glance
whether anything severe is left before you merge.

## 30-4 Optional refinement

Highlight: optional refinement card

Status of the optional refinement pass.

More:

Refinement is a separate, optional review for simplification. It does not
replace acceptance review. The card shows whether it ran and lets you steer it.

## 31-1 Refinement pass

Highlight: badges under Refinement assessment

A second pass that looks only for things to remove or simplify.

More:

Working code can still carry more than it needs. This pass runs on its own so
that cleanup advice does not get mixed up with defects.

## 31-2 Its results

Highlight: refinement text

The pass raised two findings.

More:

The text summarizes what the pass suggests. Each suggestion also has its own
entry below, with a decision you can question.

## 32-1 Finding labels

Highlight: badges on RV-001

An acceptance finding: severity, kind, where the fix goes.

More:

The labels triage the finding before you read it. The route says which phase
handles the fix, such as more implementation or a follow-up.

## 32-2 Expected

Highlight: Expected box

What should happen.

More:

This is the standard the work is judged against. If the expectation itself is
wrong, question the decision and say what the intended behaviour is.

## 32-3 Observed

Highlight: Observed box

What happens now.

More:

This describes what the reviewer actually saw. Compare it with the box beside
it, and reproduce it yourself if the finding seems doubtful.

## 32-4 Impact

Highlight: Impact and Resolved when

Impact and the condition for resolved.

More:

Impact tells you why the defect is worth fixing. The resolution line is the test
to apply to the fix before you consider it closed.

## 32-5 Trace

Highlight: Trace row

From research to finding.

More:

The strip links the defect back to the task and the earlier reasoning that
produced it. This helps you see whether the flaw came from the code, the plan or
the research.

## 32-6 Decision

Highlight: decision card

The agent's decision. **Question this decision** challenges it.

More:

The agent decides what happens to each finding and records why. The button opens
a comment on this finding so you can argue for a different outcome.

## 33-1 Refinement labels

Highlight: badges on RF-001

A refinement finding: severity, kind, area, route.

More:

These labels separate cleanup suggestions from defects. The area tells you which
quality the suggestion is about.

## 33-2 Current state

Highlight: Current state box

What exists now.

More:

The box describes the code as it stands, with the part the reviewer considers
unnecessary. Check that it is not there for a reason the reviewer could not see.

## 33-3 Remove or rework

Highlight: Remove or rework box

What to remove or rework.

More:

This is the proposed simplification. Question it if the extra code is
deliberate, for example because of planned work or a constraint outside the
repository.

## 33-4 Impact

Highlight: Impact and Resolved when

Impact and resolved condition.

More:

This explains the cost of leaving things as they are and what finished looks
like. Use it to decide whether the cleanup is worth doing now.

## 33-5 Trace

Highlight: Trace row

From research to finding.

More:

The trace shows where the surplus originated. A suggestion that goes back to a
plan decision may mean the plan asked for too much.

## 33-6 Decision

Highlight: decision card

What was decided for this finding.

More:

Refinement suggestions are optional improvements, so the outcome can reasonably
differ from that of a defect. Read the reason, and comment if you disagree.

## 34-1 Deferred finding

Highlight: badges on RV-005

Low severity, routed to Follow-up.

More:

Not every finding must be fixed within this task. The route moves it out of the
current work while keeping it on record.

## 34-2 Deferred

Highlight: decision card

Deferred, with the reason.

More:

Deferring is a conscious choice with a written reason, not an omission. Check
the reason and object if the risk is one you will not accept.

## 35-1 Append-only

Highlight: note under Decision history

The latest event for a subject counts.

More:

Earlier entries are never rewritten, so you can see how a judgment changed over
time. When entries disagree, trust the newest for that subject.

## 35-2 Accepted

Highlight: one history entry

One finding accepted.

More:

An entry records what was decided, about which finding and why. Click the
finding ID to read the finding it refers to.

## 35-3 Latest event

Highlight: last history entry

Accepted findings become a new phase, P05.

More:

The newest entry shows where the review ended up. Accepted findings are turned
into planned work, so you can follow them back into Implement.

## 36-1 Validation evidence

Highlight: checks table

Checks behind the review, including one failed and one skipped.

More:

The table shows what the verdict is based on. Look at the failed and skipped
rows first, since they mark what has not been demonstrated.
