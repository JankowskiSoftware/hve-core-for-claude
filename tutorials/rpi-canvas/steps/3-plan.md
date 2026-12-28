# Plan

## 10-1 Not ready

Highlight: "Not ready" badge

A decision (D5) is waiting.

More:

The badge says the plan should not be implemented yet. The line under the
summary explains what is holding it. Answer the pending decision to move
forward.

## 10-2 Bottom line

Highlight: summary text

Bottom line and why it matters.

More:

Read this before the tasks: it states what the plan intends to achieve. If the
intent is wrong, correct it here, because every task below follows from it.

## 10-3 Before you approve

Highlight: callout list

Things worth knowing before you approve.

More:

These are the assumptions, limits and surprises the agent wants you to know
about before work starts. They are cheaper to challenge now than after code has
changed.

## 10-4 Critique verdict

Highlight: Critique card

Verdict Revise; all 5 findings are now addressed.

More:

A critique is a separate check of the plan for gaps and weak reasoning. The card
gives the outcome without scrolling to the findings. Use its button to read what
was raised and how it was handled.

## 10-5 Optional planning phases

Highlight: optional phases card

Which optional phases ran, and why.

More:

Planning can include extra research and a critique when they are worth the time.
From this card you can request, skip or disable them. Your choice is queued as a
directive for the agent.

## 11-1 Map controls

Highlight: Before/After and Highlight buttons

Switch Before or After, and highlight one phase.

More:

The map can show the system as it is now and as it should end up. Switching
between them makes the size of the change visible. Highlighting a phase shows
which parts that phase touches.

## 11-2 Change map

Highlight: diagram

The system after the change, grouped by folder.

More:

A picture of the affected parts helps you spot a missing component or an
unwanted dependency faster than reading tasks. Select a changed part to see the
tasks behind it.

## 11-3 Legend

Highlight: map legend

Dashed = new, thick = changed, filled = the highlighted phase. Selecting a part lists its tasks.

More:

The legend explains the marks used on this map. Check it before drawing
conclusions from line styles or fills.

## 11-4 Walk-through

Highlight: text under the map

The same picture as a short walk-through.

More:

The prose version explains how the parts work together, which a diagram alone
does not. Use it when you want the reasoning behind the arrows.

## 12-1 Phase P01

Highlight: phase header

Phase ID, title, progress.

More:

The plan is split into phases that group related tasks. Task IDs start with the
phase ID, so you can place any reference quickly. Comment on the header to give
feedback on the phase as a whole.

## 12-2 Phase goal

Highlight: line under the phase header

What the phase achieves.

More:

The goal tells you what should be true when the phase is complete. Judge the
tasks underneath against it and point out any that do not serve it, or anything
it still lacks.

## 12-3 Task goal

Highlight: Goal of P01-T01

What the task achieves.

More:

A task is a unit of work the agent carries out and reports on. Its goal is the
outcome you can hold the change to. Expanding the row shows the rest of the
task.

## 12-4 Requirements covered

Highlight: Requirements row

The requirements this task covers.

More:

The chips link the task to the requirements it is meant to satisfy. Click one to
read it and see what else covers it. A task with an odd or missing link may be
out of scope.

## 12-5 Details

Highlight: Details list

Implementation details.

More:

This is how the agent expects to do the work, down to the approach and the areas
of code. Suggest an edit if you know a better pattern or a constraint it missed.

## 12-6 Task actions

Highlight: buttons under the task

Suggest an edit, reorder, comment.

More:

These buttons steer a single task without rewriting the plan. Moving a task or
editing its text records a request for the agent; the page itself does not
change the plan file.

## 12-7 Next task

Highlight: row P01-T02

The next task, collapsed.

More:

Tasks stay collapsed so that a long phase remains scannable. Open a row to read
its goal, details, requirements and dependencies.

## 13-1 Phase tasks

Highlight: P02 task list

P02-T03 shows **Waiting on D5**.

More:

The list shows the order of work and what stands in its way. A waiting marker
names the decision that holds a task, so you know which answer unblocks it.

## 13-2 The question

Highlight: question in the D5 card

A plan decision for you.

More:

The plan depends on a choice the agent does not want to make for you. The card
sits beside the affected phase. Read the tasks next to it to understand what is
at stake.

## 13-3 Options

Highlight: option list

The choices, with one recommended.

More:

The options describe different ways forward for the plan. You can take the
recommended one, choose another, or write your own answer if none fits.

## 13-4 Answer

Highlight: Answer button

Stores your choice; it waits in Review and send.

More:

Your choice is saved as pending input. Deliver it from Review and send so the
agent can update the affected tasks.

## 13-5 Agent decision

Highlight: D7 card

A decision the agent made. You can override it.

More:

The agent settled this one itself and recorded why. Skim these cards for choices
you would have made differently. Override lets you pick another option or say
what to do instead.

## 14-1 Requirements

Highlight: ID column

`FR` functional, `NFR` non-functional.

More:

Requirements are what the plan has to satisfy, each with an ID that tasks refer
to. Check this list first if the plan seems to solve the wrong problem, and
comment where something is missing.

## 14-2 Coverage

Highlight: "Covered by" column

Tasks that cover each requirement. A requirement with no task shows a red **Not covered** badge.

More:

This column is the quickest gap check. Click a task ID to see how it meets the
requirement. An uncovered requirement needs a new task or a deliberate decision
to drop it.

## 15-1 Critique run

Highlight: badges next to Critique

Verdict, that it ran in a fresh subagent, and which model and effort.

More:

The badges tell you how independent the check was. A fresh subagent does not
share the planning context, so it is less likely to repeat the same blind spots.

## 15-2 Addressed

Highlight: "findings addressed" line

How many findings the plan now addresses.

More:

This line shows how much of the critique has been acted on. Anything still open
deserves your attention before you let implementation start.

## 15-3 One finding

Highlight: first finding

Severity, problem, status, how it was fixed.

More:

Each finding records a weakness in the plan and the response to it. Follow the
related IDs to verify the fix. Disagree through a comment if the response does
not solve the problem.
