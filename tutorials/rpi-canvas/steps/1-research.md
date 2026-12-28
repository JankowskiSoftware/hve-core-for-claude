# Research

Sample session "Offline drafts with background sync" (fictional), light theme.

* The canvas is a shared page for one RPI run: **Plan → Implement → Review → Follow-up**, with optional **Research** beside them. You read, decide, comment and steer; the agent changes the files. The canvas never edits them.
* Nothing you type reaches the agent until **Send now** or **Queue** in Review and send, or until you ask the agent to check the canvas (`take_feedback`).
* Each phase is shown at its own sample stage, so header status, optional phases and pending decisions differ between chapters.
* Most steps use **View: Full detail**. The default **Focused** view collapses some rows; steps 01, 05, 06 and the Controls section show Focused.

## 01-1 Phase rail

Highlight: phase rail under the header

Where you are. "Agent" marks where the agent works. Small items are optional steps (Challenge, Critique, Refine).

More:

The rail shows the RPI phases of this task and where each one stands. It tells
you whether there is something to read, something waiting on you, or work still
running. Click a phase to view it; this moves only your view, not the agent.

## 01-2 Review and send

Highlight: Review and send button

Sends or queues your input. The agent also collects unsent items when you ask it to check the canvas.

More:

This is where your answers, comments, edits and directives collect before they
leave the page. Nothing changes in the session until you deliver them. Open the
dialog to check each item, edit or discard it, and add an optional message.

## 01-3 Needs you

Highlight: "1 needs you" button

Decisions waiting for your answer.

More:

The button counts what is blocked on your input across the task. Click it to
jump to the first waiting item, and again for the next one. The `n` key does the
same.

## 01-4 Request research

Highlight: request research box

Ask for a new investigation. The topic is optional.

More:

Research is optional, so you can ask for it at any point, even after later
phases have finished. The request is stored as a directive and waits in Review
and send like other input. If Plan or Implement are already done, the agent is
asked to update them with new findings as needed.

## 01-5 Summary

Highlight: summary text

Bottom line, why it matters, confidence.

More:

This is the fastest way to judge whether the research is worth reading in full.
Hover the section to suggest a change to its wording or to comment on it.

## 01-6 Readiness

Highlight: "Not ready" line

Planning waits until D2 is answered. The `D2` chip goes to it.

More:

This line says whether the agent considers the research solid enough to plan
from, and what is missing if not. Check it before you dig into findings, because
an answer from you may be all that is needed.

## 02-1 What you may not know

Highlight: callout list

Surprises and gaps the reader might assume away.

More:

The agent uses this callout to surface things that contradict a likely
assumption about the codebase or the problem. Read it even if you skip the
findings. If a point looks wrong, comment on the section so the agent rechecks
it.

## 02-2 Hover buttons

Highlight: Suggest an edit and Comment buttons

They appear when you hover a row (they are kept visible here).

More:

These actions let you react to a specific piece of text instead of describing it
in chat. A suggested edit proposes new wording; a comment asks or adds
something. Neither changes the file directly, and both wait for you to send
them.

## 03-1 Question progress

Highlight: "4 of 5 answered" badge

4 of 5 questions are answered.

More:

Questions are what the research set out to answer. The badge shows how much of
that is still open, which tells you how far to trust the recommendation.
Unanswered questions often trace back to a decision or a blocker.

## 03-2 One question

Highlight: question row Q1

A question (Q) with its status.

More:

Each row has an ID that other items refer to, so you can follow it across the
canvas. Read the list to check that the research asked the right things. If
something is missing, add a comment or request more research.

## 03-3 Open question

Highlight: "Open" status on Q2

Not answered yet, because of D2.

More:

The status separates this question from the answered ones, so gaps do not get
lost in the list. Look for the related decision in the margin or under Needs
your input; answering it is how you unblock the question.

## 03-4 Linked findings

Highlight: finding chips under Q1

Findings (F) that answer the question. Click to jump.

More:

The chips connect a question to the findings that support its answer. Use them
to check the evidence behind a claim without searching the page. The back
button, or `Alt+Left`, returns you to where you were.

## 04-1 Evidence state

Highlight: badges on F1

Evidence state and confidence.

More:

The badges say whether the evidence holds up and how sure the agent is. Use them
to choose which findings to verify yourself before a plan builds on them.

## 04-2 The finding

Highlight: F1 text

The finding itself.

More:

A finding is a single conclusion with its own ID, so plans and decisions can
point back to it. It lists the questions it answers. Comment on it or suggest an
edit if it misreads your system.

## 04-3 Evidence chips

Highlight: Evidence row of F1

`C` = from the workspace, `W` = from the web.

More:

Each chip is a source behind the finding. Click it to open the claim, the file
or link, and the confidence right below the row. This lets you audit a
conclusion without leaving it.

## 04-4 Trace

Highlight: Trace row of F1

Question → finding → decision.

More:

The strip shows why this item exists and what it influenced. Click any ID in it
to jump there. It is useful for judging how much depends on a finding before you
dispute it.

## 04-5 Agent decision

Highlight: D1 card

A decision the agent made itself. **Override** disagrees with it.

More:

The agent records choices it made without asking, so they stay visible instead
of being buried in the work. Read the reason on the card. If you override it,
pick an alternative or write your own; the override then waits in Review and
send.

## 04-6 Research on this finding

Highlight: research card beside F1

Research running on this finding.

More:

The card ties a running investigation to the finding that prompted it. Treat the
finding as provisional while that work is open. Its result can strengthen or
weaken what you see here.

## 05-1 How sure

Highlight: badges on F3

Only partially supported, medium confidence.

More:

The labels warn that this finding rests on incomplete evidence. That is often
why a decision is attached to it. Weigh your answer accordingly, or ask for more
research first.

## 05-2 The question

Highlight: question in the D2 card

A decision for you (D2).

More:

The agent raises a decision when the codebase and the research cannot settle a
choice on their own. The card sits beside the text it affects, so you have the
context while answering. Answer it here or later from the list of items that
need you.

## 05-3 Options

Highlight: option list in the D2 card

Each option has consequences. One is recommended and preselected, and you can write your own.

More:

Comparing consequences is the main job here. Keep the preselected choice if you
agree with the reasoning shown for it, pick another, or describe your own answer
in the text box.

## 05-4 If you answer

Highlight: "If you answer" line

What your answer changes in the plan.

More:

This tells you the downstream effect before you commit. If the effect is larger
than you expected, comment with your concern instead of answering right away.

## 05-5 Answer

Highlight: Answer button

**Answer** only stores it. It then waits in Review and send.

More:

Storing is separate from sending, so you can work through several decisions and
review them together. Until you use Send now or Queue, the agent does not see
your choice unless it checks the canvas.

## 06-1 Supporting finding

Highlight: row F4

The Focused view collapses it; the chevron beside its title opens it again.

More:

Supporting findings stay collapsed in the Focused view so that the important
ones stand out. Expand a row to read its text and evidence, or switch to Full
detail to expand supporting rows everywhere.

## 06-2 Trust labels

Highlight: badges on F6

They say how far to trust a finding: Evidence-backed, Weakened, Hypothesis.

More:

Trust labels let you scan for weak spots without reading every finding. Be
careful with a plan step that relies on a weakened or hypothetical one, and
check its evidence or ask for more research.

## 07-1 Recommendation

Highlight: recommendation text

What the research recommends.

More:

This is the agent's proposed direction, drawn from the findings. It is the main
input to planning, so object now if it does not fit your constraints. Comment or
suggest an edit on the section.

## 07-2 Selected option

Highlight: first table row

The selected option with benefits, costs and evidence.

More:

The table puts the chosen approach next to its alternatives on the same
criteria. Follow the evidence IDs to see what supports the claimed benefits and
costs.

## 07-3 Other options

Highlight: remaining table rows

Options not taken, and why.

More:

Recording what was not chosen saves you from raising it again without new
information. If you know something that changes the trade-off, say so in a
comment.

## 07-4 Disposition

Highlight: Disposition column

Selected, Rejected or Deferred.

More:

The column shows the fate of each option at a glance. A deferred option is one
you may want to revisit later, so check whether its reason still applies.

## 08-1 Risk columns

Highlight: table header

Priority, type, item, impact, next action, owner.

More:

The table gathers what could still go wrong and what is unresolved. The columns
tell you how urgent each item is and who has to act. Check the owner column for
items assigned to you.

## 08-2 Top risk

Highlight: first risk row

The browser may delete drafts. Task P03-T02 handles it.

More:

This row shows how a research risk turns into planned work. The task ID in its
next action lets you confirm that the mitigation is really in the plan.

## 09-1 Evidence log

Highlight: Evidence log toggle

Collapsed by default; open it here. An evidence chip under a finding or decision opens its claim and source in place; the ID in that opened detail goes to the row here.

More:

The log is the raw material behind the findings and decisions. It is kept out of
the way because you usually need one entry at a time. Open it when you want to
audit sources as a whole.

## 09-2 Workspace claims

Highlight: C rows

Claims from the workspace, with file and confidence.

More:

These entries point into your repository, so you can check them against the
code. Open a source to see what the agent read. Stale or misread files are worth
a comment.

## 09-3 Web claims

Highlight: W rows

Claims from the web, with links.

More:

External sources cover things the repository cannot tell, such as platform or
library behaviour. Follow the link to confirm that it says what the claim says,
especially where confidence is low.
