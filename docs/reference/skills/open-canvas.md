# open-canvas

<!-- BEGIN AUTO-GENERATED: metadata -->
| Field       | Value                                                                         |
|-------------|-------------------------------------------------------------------------------|
| Kind        | skill                                                                         |
| Source      | `plugins/base/skills/open-canvas`                                             |
| Invocation  | Invoked directly as `/open-canvas`, or loaded on demand by referencing agents |
| Interactive | No                                                                            |
<!-- END AUTO-GENERATED: metadata -->

## What it does

<!-- BEGIN AUTO-GENERATED: overview -->
Open the RPI Workflow, Code Review, or Session Log canvas of the current folder in the browser. Invoke only when the user asks to open or view a canvas in the browser.
<!-- END AUTO-GENERATED: overview -->

## When to use it

Use `/open-canvas` to read a canvas in the browser when the host does not show it. No agent receives what you send from the page; to work with the agent through a canvas, run `/rpi` or `/code-review` in a host that shows canvases.

## Example usage

Ask for one canvas; the skill starts it for the current folder and replies with a local link:

```text
/open-canvas code-review
```
