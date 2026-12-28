# RPI Workflow tutorial

Open `tutorial.html` in a browser (double-click). The left panel explains the canvas step by step: **Next**, **Previous**, the arrow keys, or a chapter entry. Each step moves the canvas to the right place and highlights the element it describes. Drag the bar beside the panel to resize it. The canvas uses fictional sample data and stays clickable; Send, Queue, Answer and Save do nothing here.

`guided.html` is the guided version. The panel is only for finding a step; the explanation is a pop-up next to the highlighted element, with **Back**, **Next** and, where there is a longer text, **More**. It never scrolls or clicks the canvas for you: an arrow says where to scroll or what to click until the element is on screen. If you close the pop-up, use **Show current step**.

## Use it as agent context

Attach `steps/*.md` to a Copilot or Claude Code session and ask about the canvas. Tell the agent to answer from these files and name the step id.

## Change it

Step texts are in `steps/`, highlight targets in `common.js`. A line `More:` in a step starts its longer text. `node build.mjs` writes `tutorial.html` and `guided.html`; `node check.mjs [screenshot-dir]` and `node check-guided.mjs [screenshot-dir]` verify them.
