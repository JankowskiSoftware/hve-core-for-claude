# Implement

## 20-1 Overall progress

Highlight: progress bar on the task board

Done tasks out of all tasks.

More:

The board stays at the top of Implement so you can see progress while reading
the details below. Use it to decide whether to step in now or let the agent
continue.

## 20-2 Backlog

Highlight: Backlog card

The next ready task.

More:

This lane holds work that has not started. The card prefers a task whose
dependencies are done. If you want a different task to go first, ask for it from
that task.

## 20-3 In progress

Highlight: In progress card

The agent's current task and latest activity. The lane icons above flag paused or blocked tasks hidden behind the shown card.

More:

The card follows what the agent is working on, so you can catch a wrong turn
early. Open the task to steer it.

## 20-4 Done

Highlight: Done card

The last finished task. The arrow on a lane lists all of it.

More:

Finished work is where you check results. From the task you can reach its
recorded changes and validation.

## 21-1 Filter

Highlight: filter buttons

In progress, Backlog, Done, All.

More:

Filtering hides tasks you do not care about right now. The counts on the buttons
show how work is spread before you choose.

## 21-2 Current task

Highlight: row P02-T02

The task in progress.

More:

The open task shows its goal, details and links to the changes recorded for it.
This is the place to confirm that the agent is doing what you expected.

## 21-3 Steer it

Highlight: buttons under the task

Ask to skip, suggest an edit, reorder, comment.

More:

Use these to redirect the agent without typing in chat. A request to skip also
asks the agent to record why. Requests wait in Review and send, so the agent may
continue until it receives them.

## 21-4 Paused for you

Highlight: row P03-T01

Waiting on D6.

More:

A paused task cannot proceed until you decide something. Find the decision and
answer it; otherwise this part of the work stays where it is.

## 21-5 Trace

Highlight: Trace row

From the research question to the pending decision.

More:

The strip gives the background of a paused task in a single line. Jump along it
to reread the question or finding before you answer.

## 21-6 Blocked

Highlight: row P04-T02

A blocked task.

More:

Blocked differs from paused: something other than a quick choice of yours is in
the way. The Validation and blockers section names the owner and next step, so
check whether that is you.

## 22-1 Phase tabs

Highlight: phase buttons on the change map

Tabs with status. The chosen phase (P02) is outlined on the map.

More:

The tabs put the change map in the context of one phase at a time, or of the
whole plan. Their icons show which phases are done or active.

## 22-2 Progress on the map

Highlight: diagram

Each part is marked done, in progress or still needed.

More:

This is the plan's intended result overlaid with real progress. It shows which
areas of the system are already altered. Select a changed part to list its
tasks.

## 22-3 Legend

Highlight: map legend

How to read the marks and outlines.

More:

The marks distinguish progress from the kind of change. Read it once so the map
above is unambiguous.

## 23-1 What changed

Highlight: Changes summary

Plain summary of what now behaves differently.

More:

This is the reviewer's starting point: the effect of the work described in
behaviour rather than files. Use it for a sanity check or as input to a pull
request description.

## 23-2 Grouped by task

Highlight: task heading P01-T01

Changes are grouped by task.

More:

Grouping by task lets you compare what was promised with what was delivered.
Click the task ID to reread its goal. Work that matches no task is listed
separately.

## 23-3 One change

Highlight: change CH-001

Behavior, files with line counts, checks run.

More:

A change entry is the evidence that a task did something. Open a file to inspect
it, and look at the check results before accepting the description.

## 23-4 Your comment

Highlight: comment card

Your earlier comment, marked Sent.

More:

Comments stay next to the thing they refer to, so you can see later what you
asked for and whether it was delivered. The status shows how far it got.

## 24-1 Grouped by kind

Highlight: "Plan change" group heading

Plan change, follow-up, implementation note, local judgment.

More:

Implementation turns up facts the plan did not have. Grouping them separates
what altered the plan from notes and small judgment calls, so you can read the
important ones first.

## 24-2 Plan change

Highlight: discovery DS-004

A plan change with before and after text.

More:

The before and after lines show exactly how the plan moved while work was under
way. Check them so that you are not surprised at review time.

## 24-3 The decision it needs

Highlight: question in the D6 card

D6 waits for you.

More:

This discovery could not be resolved without you. The card sits beside the
entries it came from, so you can read the cause and the question together.

## 24-4 Options

Highlight: D6 option list

The choices, with one recommended.

More:

Pick based on the consequences listed, or write your own answer. The
recommendation reflects what the agent learned during implementation.

## 24-5 Answer

Highlight: Answer button

Stores your choice; it waits in Review and send.

More:

As with other decisions, the answer is only recorded on the page at this point.
Send it promptly if the agent is waiting on it.

## 25-1 Business alignment

Highlight: alignment card

A change that touches an approved product requirement, pending your decision.

More:

Code work can contradict a product or architecture document. The card records
the requirement, its owner and the reason, so the change is raised openly
instead of drifting in silently.

## 25-2 Validation

Highlight: checks table

Passed, failed and unavailable checks.

More:

These are the checks the agent ran or could not run. An unavailable check is not
a pass, so consider running it yourself before you rely on the change.

## 25-3 Blocker

Highlight: blocked line

A blocker with owner and next step.

More:

A blocker stops work for a reason outside the agent's control. If you own the
next step, do it and tell the agent with a comment.
