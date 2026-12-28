# RPI Workflow tutorial

Open `tutorial.html` in a browser (double-click). The left panel explains the canvas step by step: **Next**, **Previous**, the arrow keys, or a chapter entry. Each step moves the canvas to the right place and highlights the element it describes. Drag the bar beside the panel to resize it. The canvas uses fictional sample data and stays clickable; Send, Queue, Answer and Save do nothing here.

## Use it as agent context

Attach `steps/*.md` to a Copilot or Claude Code session and ask about the canvas. Tell the agent to answer from these files and name the step id.

## Change it

Step texts are in `steps/`, highlight targets in `tour.js`. `node build.mjs` writes `tutorial.html`; `node check.mjs [screenshot-dir]` verifies it.
