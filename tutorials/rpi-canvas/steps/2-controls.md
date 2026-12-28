# Controls

Controls used in every phase.

## 50-1 Navigator

Highlight: top left button

Outline and filter. Key `b` or `/`.

More:

The outline lists the rows of the current phase so you can jump straight to one.
Type in the filter to narrow it when a phase is long.

## 50-2 Session menu

Highlight: session name in the header

Loops and session picker.

More:

A conversation can hold several loops, and you may have other sessions too. From
this menu you can switch what the canvas shows, without affecting where the
agent works.

## 50-3 Canvas handle

Highlight: "Canvas" code in the header

Messages from this canvas start with it; each canvas has its own.

More:

Lines that arrive in chat from the canvas quote this handle. It lets you and the
agent tell which page sent something when more than one canvas is open.

## 50-4 Appearance

Highlight: appearance button

Appearance and shortcuts.

More:

Pick a theme or raise the contrast. The same menu turns single-key shortcuts off
and lists them all; `?` opens that list too.

## 50-5 ID legend

Highlight: legend button

Explains the ID chips.

More:

IDs such as F, D and task numbers appear all over the canvas. The legend says
what each prefix and icon stands for. Press `l` to open it.

## 50-6 Steering panel toggle

Highlight: top right button

Shows or hides the steering panel.

More:

Hide the panel to give the document more room, and bring it back when you want
to see what needs you or what you have queued. The `s` key toggles it.

## 50-7 View

Highlight: View selector

Focused or Full detail.

More:

Focused keeps supporting rows collapsed so that decisions and problems stand
out. Choose Full detail for a thorough read. The setting changes only what you
see.

## 50-8 Source file

Highlight: Source file button

The file behind the phase.

More:

Everything on the page is read from files the agent writes. This shows the path
of the current one and when it last changed, so you can open or diff it
yourself.

## 51-1 Workflow preferences

Highlight: Workflow preferences header

Top of the steering panel.

More:

Here you say how you want phases to be run, for instance with or without
subagents. Such preferences apply to this session unless you ask for them to be
saved.

## 51-2 Needs your input

Highlight: "Needs your input" block

Decisions waiting for you.

More:

The block collects open questions from every phase, so you do not have to hunt
for them. Click an entry to jump to its card.

## 51-3 Recorded decisions

Highlight: "Recorded decisions" block

The agent's decisions and yours.

More:

Use this to audit what has already been settled. The counts link to the first
matching decision, so you can revisit one you disagree with.

## 51-4 Your feedback

Highlight: "Your feedback" block

Your feedback and its stage. Here the agent has read it back but not made the change. **Correct this** fixes a misreading.

More:

The stage tells you whether an item is still yours, queued, delivered or acted
on. A read-back shows how the agent understood you, which is your chance to
catch a mistake.

## 51-5 Add input

Highlight: "Add input" box

A free comment.

More:

Use it for anything that does not belong to a particular row: a question,
context or a lead to research. It is collected with your other input until you
send or queue it.

## 52-1 Pick a phase

Highlight: phase buttons

Pick a core or optional phase (Implement is selected).

More:

Preferences are set per phase, so choose the one you want to change first. A dot
marks a phase that already differs from the default.

## 52-2 Where it runs

Highlight: Execution and Subagents selectors

Where the phase runs, and whether to use subagents.

More:

Execution chooses whether the phase runs in this session, a new session or the
coordinator. Subagents controls delegation. Change them when a phase needs a
clean context or should stay in one conversation.

## 52-3 Model

Highlight: model field

Optional model for the phase. Below it: a phase instruction and the Queue
button.

More:

Name a model only if a phase calls for a particular one; it has no effect when
subagents are turned off. The instruction box takes guidance for that phase.
Queueing stores the preference until you send it.

## 52-4 Save preferences

Highlight: save buttons

Ask the agent to save these preferences to `AGENTS.md` or an RPI skill.

More:

Without saving, preferences disappear with the session. Saving makes them a
standing instruction for later work in the repository. The canvas only queues
the request, and the agent does the file edit.

## 53-1 Nothing waiting

Highlight: first line of the Review and send dialog

The dialog with no items to send.

More:

An empty dialog confirms that nothing of yours is pending. It is a quick way to
check that earlier input has already left the page.

## 53-2 Ways to add something

Highlight: list in the dialog

With items, the dialog offers **Send now** (reaches the agent at its next step), **Queue** (picked up at the next checkpoint) and **Discard all**.

More:

The list is a reminder of what counts as input. It covers answering or
overriding decisions, steering optional phases, commenting, suggesting edits and
writing a free note. Each of these collects here until you deliver it.
