<!-- markdownlint-disable-file MD013 -->
<!-- cspell:ignore devfile devpod hashchange chatbox nuget -->

# Tutorial Design Contract

The engine builder (Task 3) and the chapter writers (Tasks 4 to 9) work from this file, the [plan](../PLAN.md), and the fact sheet for their path. Prompts, modes, stops, and output paths come from the fact sheets. Story details come from [the case](#the-case). Where a fact sheet example and the case differ, the case wins.

## Chapters

A chapter is `stages/<id>.js`, and the id is the file name. In the Paths column, **S** means the chapter is in the Simple and Full lists, and **F** means Full only. Path keys: B Business, E Engineer, L Tech lead, U UX designer, T Tester, and Sh the shared start of every role.

| Id              | Title                      | Who         | Task | Paths         | Skills                                | Source script          |
|-----------------|----------------------------|-------------|------|---------------|---------------------------------------|------------------------|
| `what`          | What HVE Core is           | Everyone    | 4    | Sh S          | none                                  | new                    |
| `devpod`        | Your dev pod               | Developer   | 4    | Sh S          | none                                  | adapt `devpod.js`*     |
| `understand`    | Understand the code        | Everyone    | 4    | Sh S          | `rpi`                                 | new                    |
| `hve-setup`     | Set up a repository        | Developer   | 4    | Sh F          | `hve-setup`                           | new                    |
| `instructions`  | Custom instructions        | Developer   | 4    | Sh F          | `hve-builder`, `code-review`, `git-workflow` | adapt `instructions.js`* |
| `documentation` | Check documentation        | Everyone    | 4    | Sh F          | `documentation`                       | new                    |
| `research`      | Research the need          | Business    | 5    | B S           | `rpi`                                 | new                    |
| `intake`        | Meeting and hypothesis     | Business    | 5    | B F           | `requirements`                        | new                    |
| `brd`           | Write the BRD              | Business    | 5    | B S           | `requirements`                        | adapt `brd.js`*        |
| `prd`           | Write the PRD              | Business    | 5    | B S           | `requirements`                        | new                    |
| `risk`          | Risks and a proposal       | Business    | 5    | B F           | `requirements`                        | new                    |
| `tickets`       | Create the tickets         | Business    | 5    | B S           | `backlog`, `git-workflow`             | new                    |
| `sprint`        | Grooming and sprint plan   | Business    | 5    | B F           | `backlog`                             | new                    |
| `report`        | Status report              | Business    | 5    | B F           | `engagement-reporting`                | new                    |
| `plan`          | Plan the ticket            | Developer   | 6    | E S           | `rpi`                                 | split from `rpi.js`    |
| `canvas`        | The canvas                 | Developer   | 6    | E S           | `rpi`                                 | adapt `canvas.js`*     |
| `implement`     | Implement the plan         | Developer   | 6    | E S           | `rpi`                                 | split from `rpi.js`    |
| `review`        | Review against the plan    | Developer   | 6    | E S, L F, T S | `rpi`                                 | split from `rpi.js`    |
| `mr`            | Merge request              | Developer   | 6    | E S           | `git-workflow`                        | adapt `mr.js`*         |
| `full-rpi`      | The full RPI run           | Developer   | 6    | E F           | `rpi`                                 | new                    |
| `adr`           | Record the decision        | Tech lead   | 7    | L S           | `architecture`                        | new                    |
| `diagrams`      | Diagrams and SLOs          | Tech lead   | 7    | L F           | `architecture`                        | new                    |
| `code-review`   | Code review                | Tech lead   | 7    | L S, E F, T F | `code-review`                         | new                    |
| `hve-builder`   | Review instructions        | Tech lead   | 7    | L F, E F      | `hve-builder`                         | new                    |
| `doc-drift`     | Documentation drift        | Tech lead   | 7    | L F           | `documentation`                       | new                    |
| `ux-frame`      | Frame the need             | UX designer | 8    | U S, B F      | `ux-design`                           | new                    |
| `dt`            | Design Thinking            | UX designer | 8    | U F, B F      | `design-thinking`                     | new                    |
| `ux-sketch`     | Sketch the screen          | UX designer | 8    | U S           | `ux-design`                           | new                    |
| `critique`      | Design critique            | UX designer | 8    | U F           | `ux-design`                           | new                    |
| `ux-handoff`    | Hand off to RPI            | UX designer | 8    | U S           | `ux-design`, `rpi`, `design-thinking` | new                    |
| `a11y`          | Accessibility review       | UX designer | 8    | U F, T F      | `accessibility`                       | new                    |
| `criteria`      | Testable criteria          | Tester      | 9    | T S           | `requirements`                        | new                    |
| `findings`      | Decide on findings         | Tester      | 9    | T S           | `rpi`                                 | new                    |
| `test-tasks`    | Test tasks in a plan       | Tester      | 9    | T F           | `rpi`                                 | new                    |

`rpi.js` stays on disk, unlisted, until Task 6 has split it; Task 6 then deletes it.

## Coverage

Each skill from a "Key Skills and Workflows" row in the fact sheets, and the chapter of that path's Full level that shows it.

| Path (guide)                               | Skill to chapter                                                                                                                                                                                                                                                              |
|--------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Shared (New Contributor)                   | `rpi`: `understand`; `code-review`: `instructions`; `git-workflow`: `instructions`                                                                                                                                                                                            |
| Business (Business Program Manager, TPM)   | `requirements`: `intake`, `brd`, `prd`, `risk`; `engagement-reporting`: `report`; `backlog`: `tickets`, `sprint`; `rpi`: `research`; `ux-design`: `ux-frame`; `design-thinking`: `dt`; `git-workflow`: `tickets`                                                              |
| Engineer (Engineer)                        | `rpi`: `plan`, `canvas`, `implement`, `review`, `full-rpi`; `code-review`: `code-review`; `git-workflow`: `mr`; `hve-builder`: `hve-builder`                                                                                                                                  |
| Tech lead (Tech Lead)                      | `architecture`: `adr`, `diagrams`; `code-review`: `code-review`; `rpi`: `review`; `hve-builder`: `hve-builder`; `documentation`: `doc-drift`; `git-workflow`: `instructions` (shared start)                                                                                    |
| UX designer (UX Designer)                  | `design-thinking`: `dt`, `ux-handoff`; `ux-design`: `ux-frame`, `ux-sketch`, `critique`, `ux-handoff`; `accessibility`: `a11y`; `rpi`: `ux-handoff`                                                                                                                            |
| Tester (no guide)                          | `requirements`: `criteria`; `rpi`: `review`, `findings`, `test-tasks`; `code-review`: `code-review`; `accessibility`: `a11y`                                                                                                                                                   |

## Paths

`paths.js` holds the documentation base address and the path lists, and nothing else. `+` marks a chapter that only Full shows. Simple is the same list without the `+` entries, so it stays a subset in the same order.

```js
window.DOCS_BASE = 'https://microsoft.github.io/hve-core/';
window.PATHS = {
  shared: ['what', 'devpod', 'understand', '+hve-setup', '+instructions', '+documentation'],
  roles: {
    business: { label: 'Business', about: 'Turn a request into requirements and tickets.',
      chapters: ['research', '+intake', '+ux-frame', '+dt', 'brd', 'prd', '+risk', 'tickets', '+sprint', '+report'] },
    engineer: { label: 'Engineer', about: 'Build a ticket and get it merged.',
      chapters: ['plan', 'canvas', 'implement', 'review', '+code-review', 'mr', '+full-rpi', '+hve-builder'] },
    'tech-lead': { label: 'Tech lead', about: 'Decide the design and review the work.',
      chapters: ['adr', '+diagrams', 'code-review', '+review', '+hve-builder', '+doc-drift'] },
    ux: { label: 'UX designer', about: 'Frame the need, sketch it, and hand it off.',
      chapters: ['ux-frame', '+dt', 'ux-sketch', '+critique', 'ux-handoff', '+a11y'] },
    tester: { label: 'Tester', about: 'Make criteria testable and report findings.',
      chapters: ['criteria', 'review', 'findings', '+code-review', '+a11y', '+test-tasks'] },
  },
};
```

A role path is `shared` followed by the role's `chapters`. Each chapter opens on its own: it starts with an empty chat and its own file tree, and never relies on an earlier chapter.

## User Interface

The look stays Visual Studio Code with Copilot Chat, with the existing orange highlight, pop-up, arrow for off-screen targets, Back, Next, More, and close.

* **Picker.** A URL with no known role shows a page over the workbench: a button per role (label and `about`) and Simple or Full radio buttons, Simple preselected. Choosing a role opens its first chapter's theory page.
* **Menu** (the orange `#nav`). Top to bottom: a Role `<select>`, a Level radio group, the chapter list under the headings "Shared start" and the role name, then "Show current step". The current chapter expands to its steps: "Theory", then numbered steps. At Full, a small "Full" badge marks chapters and steps that Simple omits. The list scrolls as one.
* **Level switch.** Keeps role and chapter. If the chapter is not in the new level, go to the next chapter that is, else the previous one. If the step is Full only, go to the nearest earlier step that stays, else the theory page.
* **Role switch.** Keeps the level, and the chapter if the new path has it, else its first chapter.
* **Theory page.** Step 0 of a chapter. It covers the workbench between title bar and status bar, styled like an editor page: role and chapter, heading, short paragraphs, one diagram, the `fork` note if any, "Read more" documentation links, and a "Start walkthrough" button. No pop-up or highlight.
* **Diagram.** A built-in helper draws `theory.flow` with HTML and CSS only: an ordered list of boxes joined by CSS arrows; a nested array is a column of parallel boxes; the text after `\n` is a small note; `theory.back` adds a labelled return arrow line below. No SVG authoring and no dependency.
* **Next and Back.** Theory, steps, then the next chapter's theory page. The button reads "Next chapter" on a chapter's last step.
* **Documentation links.** In the theory page's "Read more", and in every pop-up as a "Docs: title ↗" line showing the step's `link`, else the chapter's first link. They open in a new tab with `rel="noopener"`.
* **Requirement highlight.** The engine wraps every `FR-001` in the editor, chat, GitLab page, and theory page in `<mark class="trace">`. Writers type the plain text. The real canvas is not touched.
* **Wide window** (above 1100 px): the current layout. **Medium** (801 to 1100 px): the current narrower columns.
* **Narrow window** (800 px and below): the menu folds into a top bar with a "Menu" toggle. The workbench shows one of Explorer, Editor, or Chat at full width: the one holding the target, with buttons in the title bar to switch. The pop-up docks at the bottom at full width. The diagram stacks vertically.
* **Keyboard and accessibility.** Native buttons, `<select>`, radios in a `<fieldset>` with a `<legend>`, and links. Right and left arrows move between steps, except with a modifier key or when a form control has focus. Escape closes the pop-up. `aria-current` marks chapter and step, `#pop` gets `aria-live="polite"`, the theory heading takes focus when the page opens, focus outlines cover links and form controls, and reduced motion is respected.

## URL Format

`#<role>/<level>/<chapter>/<step>`, for example `#engineer/full/plan/3`.

* `role`: a key of `PATHS.roles`. `level`: `simple` or `full`. `chapter`: a chapter id. `step`: `0` is the theory page, `1` onward counts the steps visible at that level.
* Unknown role shows the picker, unknown level means `simple`, a chapter outside the path means its first chapter, and a step out of range is clamped.
* The engine updates the URL on every move and reacts to `hashchange`.

## Stage Script Format

The existing shape, plus `theory`, `links`, `fork`, `placeholder`, and the step fields `full` and `link`. A content change edits one stage script (R8), so keep every chapter's text in its own file.

| Chapter field | Meaning                                                                                              |
|---------------|------------------------------------------------------------------------------------------------------|
| `id`          | File name                                                                                            |
| `label`       | Chapter title from the table                                                                         |
| `role`        | "Who" from the table                                                                                 |
| `theory`      | `{ title, text: [paragraph], flow: [node or [node]], back? }`; `back` is a string, the label of the return arrow; paragraphs allow `` `code` `` and `**bold**` |
| `links`       | `[[title, repository path under docs/]]`, at least one                                               |
| `fork`        | Optional sentence naming what the public documentation site does not show                            |
| `branch`      | Status bar branch                                                                                    |
| `files`       | Explorer files at the start; `newFiles` marks some as untracked                                      |
| `docs`        | File contents by path (Markdown string, or `{ code: [[class, line]] }`); `gitlab:issue`, `gitlab:issues`, and `gitlab:mr` are web pages |
| `steps`       | List below                                                                                           |
| `placeholder` | `true` on a script Task 3 creates for unwritten content; only `id`, `label`, `role` then             |

| Step field              | Meaning                                                                                             |
|-------------------------|-----------------------------------------------------------------------------------------------------|
| `title`, `text`, `more` | Pop-up title, short HTML, and the "More" HTML                                                       |
| `full`                  | `true` hides the step at Simple                                                                     |
| `open`                  | File or web page shown; set it on every step, because Full steps disappear at Simple                |
| `target`                | `chatbox`, `file:<path>`, `scm`, `diff` (whole code file), or a `{name}` / `data-hl="name"` mark     |
| `input`                 | Text typed in the chat box                                                                          |
| `chat`                  | Messages added at this step: `['you' \| 'bot' \| 'tool', html]`                                     |
| `add`, `newFiles`       | Files that appear, and files marked untracked                                                       |
| `side`, `scm`           | `'scm'` shows Source Control with `[[mark, path]]`                                                  |
| `link`                  | `[title, path]` when the step's page differs from the chapter's first link                          |
| `canvas`, `do`          | Live canvas steps, unchanged; only in `canvas.js`                                                   |

Rules for writers:

* Chat, files, and new files add up over the visible steps. Simple must read correctly with every `full` step removed.
* `docs` content is fixed per chapter; show a changed file as its final text, opened after the change.
* A `{name}` mark is letters, digits, or underscore, closed by `{/}` on its own line. A target name appears once on the screen it is used on.
* The Markdown preview knows front matter, headings up to `###`, `>` quotes, `-` lists, `- [ ]` boxes, pipe rows without a separator row, `` `code` ``, and `**bold**`.
* Write prompts with the `/hve-core:` prefix. Keep any caution block the skill shows, in the `caution` class.
* Documentation paths map in one place, the engine: `docs/<page>.md` becomes `DOCS_BASE` plus `docs/<page>`, and `README.md` becomes its folder.
* Pop-up `text` is a sentence or two. Detail goes in `more`.

Short complete example:

```js
(window.STAGES ||= []).push(() => {
  const PLAN = '.copilot-tracking/plans/2027-01-11/orders-csv-export-plan.md';
  const CRIT = '.copilot-tracking/reviews/plans/2027-01-11/orders-csv-export-plan-critique.md';
  return {
    id: 'example', label: 'Plan the ticket', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Plan before code',
      text: ['RPI writes a **plan file** first. Nothing changes until you approve it.'],
      flow: ['Ticket #128', 'Plan\na file you read', 'You approve', ['Implement', 'Change the plan']],
    },
    links: [['RPI', 'docs/rpi/README.md']],
    files: ['src/Orders/OrderRepository.cs', 'README.md'],
    docs: {
      'README.md': '# Orders\nThe internal web shop for orders.',
      [PLAN]: '# RPI Plan: Orders CSV export\n{scope}\n## Requirements\n- FR-001: Finance can download one chosen month of orders as CSV.\n{/}',
      [CRIT]: '# Plan critique\n{result}\n**Result:** Pass\n{/}',
    },
    steps: [
      { title: 'Ask for a plan', target: 'chatbox', open: 'README.md',
        input: '/hve-core:rpi phase=plan Plan orders CSV export for #128 against attached FR-001.',
        text: 'Name the phase and the ticket.', more: '<code>phase=plan</code> stops after the plan.' },
      { title: 'Read the plan', target: 'scope', open: PLAN, add: [PLAN],
        chat: [['you', '<code>/hve-core:rpi phase=plan</code> #128'], ['tool', 'Created <b>orders-csv-export-plan.md</b>']],
        text: 'The plan is a file. Read it to the end.', more: 'A new chat can pick it up.' },
      { title: 'Critique it', full: true, target: 'result', open: CRIT, add: [CRIT],
        link: ['rpi skill', 'docs/reference/skills/rpi.md'],
        chat: [['you', '<code>/hve-core:rpi phase=critique</code> the plan'], ['bot', 'Pass.']],
        text: 'A fresh reviewer stress-tests the plan.', more: 'Critique never edits the plan.' },
    ],
  };
});
```

## Engine Notes for Task 3

* `index.html` loads every `stages/<id>.js`, then `paths.js`, then `sim.js`. The engine indexes `window.STAGES` by `id`.
* Create a placeholder script for every chapter without one, and show "Content not written yet" for it. Existing scripts keep working before their writer adapts them, so `theory` and `links` may be absent.
* `gitlab:issue` shows `.../-/issues/128`, `gitlab:issues` shows `.../-/issues`, and `gitlab:mr` shows `.../-/merge_requests/42`.
* Expose `window.tutorial.open(hash)`, which returns a promise that settles once the view (and any canvas preparation) is ready. A missing target stays a `console.error`.
* `serve.mjs` needs no change unless a new file type is served.

## Self-Check

From `tutorials/hve-onboarding`:

```bash
node check.mjs              # everything
node check.mjs plan review  # only these chapters
```

Task 3 writes `check.mjs`. It starts `serve.mjs` on a free port (`node serve.mjs 0` prints the address), drives headless Chrome through [chrome.mjs](../../rpi-canvas/chrome.mjs) (`CHROME` overrides the binary), and opens every step of every path at both levels with `window.tutorial.open`. It needs Node.js 22.15 or later.

It prints one line per problem as `role/level/chapter/step: message`, then `check passed` or `check failed` with the matching exit code. Problems:

* A console error, including a missing target.
* A chapter in `paths.js` with no script or no `<script>` tag.
* A chapter without `theory` or `links`, or a step without `open`.
* A chapter in a Simple list whose steps are all `full`.
* A documentation link whose file does not exist under `docs/`.

Placeholder chapters print as `placeholder: <id>`. They fail the check only when the chapter is named on the command line. Writers pass their own chapter ids, and Task 10 expects no placeholder lines.

## The Case

All of it is made up. Use these names and values in every chapter. Plan text uses the task ids of `sample/`; the test task is an added one.

| Item          | Value                                                                                                              |
|---------------|--------------------------------------------------------------------------------------------------------------------|
| Product       | Internal web shop, repository `shop/orders` on `gitlab.example.com`; explorer root `ORDERS`                         |
| Stack         | .NET web API with minimal APIs, Razor page, xUnit; a Java billing module appears only in the dev pod                |
| People        | Finance lead, Finance analyst, operations, Orders team, business analyst, developer, tech lead, UX designer, tester |
| Request       | `#128` "Export monthly orders as CSV", label `finance`, opened by Finance with one line                             |
| Problem       | Finance copies orders into a spreadsheet by hand; reporting takes 4 hours a month                                   |
| Goal          | BG-001: cut monthly order reporting from 4 hours to 10 minutes by June                                              |
| Requirement   | FR-001: "Finance can download one chosen month of orders as CSV." (actor Finance analyst)                           |
| Criteria      | AC-001: "Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones." |
| Later         | AC-002: "Given a month with no orders, When Finance presses Download, Then the page says 'No orders in this month' and no file downloads." |
| Constraints   | CON-001: opens in Excel without extra steps (UTF-8 with BOM). NFR-001: a large month (about 5,000 orders) is streamed |
| Columns       | `date,customer,total`; values with commas or quotes are quoted; the order date decides the month                    |
| Screen        | Orders page: month picker and a "Download" button; disabled while preparing, "Retry" on failure                     |
| Out of scope  | PDF export, scheduled e-mail to Finance                                                                            |
| Branch and MR | `feature/128-orders-csv` into `main`; `!42` "feat(orders): export monthly orders as CSV", closes `#128`             |
| Other issue   | `#129` "Write the export guide for Finance", created with the ticket list                                          |
| Slugs         | BRD and PRD `orders-export`; RPI task `orders-csv-export`; UX project `orders`, subject `csv-export`; DT `orders`; ADR `orders-csv` |

Files:

* `src/Orders/OrdersPage.razor`, `OrderRepository.cs` (`ForMonth(month)`), `OrderEndpoints.cs`, `OrderExport.cs` (new, `WriteCsv(Month month, Stream output)`), `Orders.csproj`
* `tests/Orders.Tests/OrderEndpointsTests.cs` and `tests/Orders.Tests/OrderExportTests.cs`, with `WriteCsv_CancelledOrder_IsLeftOut`, `WriteCsv_EmptyMonth_WritesHeaderOnly`, `WriteCsv_AccentedName_KeepsAccents`, `WriteCsv_CommaAndQuote_AreQuoted`
* `docs/project-planning/orders-export-brd.md`, `docs/project-planning/orders-export.md` (PRD), `docs/planning/adrs/0001-stream-orders-csv.md`, `docs/orders-export-guide.md`, `docs/dev-pod.md`
* `.github/copilot-instructions.md`, `.github/instructions/csharp.instructions.md`, `.github/instructions/orders.instructions.md`, `devfile.yaml`, `scripts/devpod/`
* `sample/` holds the canvas plan; leave it unchanged

Dates: research 2027-01-04, BRD 2027-01-05, PRD approval 2027-01-06, tickets 2027-01-07, plan to review 2027-01-11, code review and merge request 2027-01-12, weekly report 2027-01-15.

Story order:

1. `criteria` (tester) works on the PRD draft before approval: FR-001 has no criterion yet, the answer gives AC-001, and the empty month stays uncovered. The approved PRD has AC-001 only.
2. In `canvas`, the developer's comment "Show a message when the month has no orders." exposes the gap. It goes back to the business analyst, and the PRD gains AC-002.
3. `implement` writes the export with the four tests above. The empty-month test checks the header-only file, not the page message.
4. `review` finds RV-001, low: a customer name starting with `=` is not escaped. A later implement run fixes it, adding `WriteCsv_FormulaName_IsEscaped`. Review never edits code: `review` drops the old `rpi.js` chat lines where review fixes the file. `stages/implement.js` holds the one `OrderExport.cs` excerpt: `implement` and `review` show it before the fix, `mr`, `code-review`, and `doc-drift` after it.
5. `findings` (tester) adds RV-002, medium: no test proves the AC-002 message. The route is implement, with a regression test.
6. `code-review` finds, medium: `ForMonth` loads the whole month before writing, against NFR-001.

### Trace and Approval Stops

* FR-001 appears in the BRD, PRD, ticket list, `#128`, plan, code comment (`// FR-001, AC-001`), review log, commit message, and `!42` description. The engine highlights it.
* A step titled "You approve this", targeting what the person types, follows the BRD (in `brd`), the PRD (in `prd`), and the ticket list (in `tickets`, before any GitLab write). After the ticket list, `tickets` ends with the business commit step for both documents (`/hve-core:git-workflow mode=commit`).
* Only a person approves. No chapter shows a ticked human review box.

## Chapter Content

Each entry gives the theory topic and `flow`, the documentation links, and ordered step titles. `(F)` marks a `full` step. In Full-only chapters no step needs the flag. `/` in a flow separates parallel boxes. Writers may rephrase titles, not add scope.

Link names used below stand for these paths:

* Guides `new-contributor`, `business-program-manager`, `tpm`, `engineer`, `tech-lead`, `ux-designer`: `docs/hve-guide/roles/<name>.md`
* `skill:<name>`: `docs/reference/skills/<name>.md`
* `rpi`: `docs/rpi/README.md`; `rpi-canvas`: `docs/rpi/rpi-workflow-canvas.md`; `walkthrough`: `docs/rpi/rpi-walkthrough.md`
* `install`: `docs/getting-started/install.md`; `codespaces`: `docs/getting-started/methods/codespaces.md`; `plugins`: `docs/getting-started/methods/cli-plugins.md`
* `setup`: `docs/hve-guide/lifecycle/setup.md`; `dt-coach`: `docs/design-thinking/dt-coach.md`

### Shared (Task 4)

**`what`**. Theory: what skills, instructions, subagents, and records do. Flow: You ask in chat, Skill runs the workflow, Instructions / Subagents, Files you review. Links: `new-contributor`, `install`.

1. Skills start from chat
2. Rules join in by file
3. Work leaves records
4. Ask your first question

**`devpod`**. Theory: what survives a rebuild. Flow: `devfile.yaml` in Git, Pod starts, Setup scripts, Chat with HVE Core. Links: `codespaces`, `plugins`. `fork`: the pod file and scripts are made up, and HVE Core does not create a pod.

1. What is stored where
2. The container
3. Package caches (F)
4. Commands
5. Run on start
6. .NET setup (F)
7. Java setup (F)
8. The proxy
9. Check HVE Core is there (type `/`, see `/hve-core:rpi`; the marketplace route goes in `more`)

**`understand`**. Theory: read before you change. Flow: Your question, Walkthrough reads code, Segment with file links, Go deeper / Continue. Links: `walkthrough`, `skill:rpi`.

1. Ask for a walkthrough
2. Read the first segment
3. Follow a file link
4. Ask what FR-001 could reuse
5. Stop: nothing was changed

**`hve-setup`**. Theory: copying HVE Core into a repository. Flow: Detect, Choose components, You approve, Files in `.github/`. Links: `skill:hve-setup`, `install`.

1. Start the setup
2. Choose "Copy into This Repository"
3. Settle collisions and approve
4. See what was added
5. Reload and check

**`instructions`**. Theory: repository rules and file rules shape answers. Flow: Repository rules / File rules, Your request, Answer follows both. Links: `setup`, `skill:hve-builder`, `skill:code-review`, `skill:git-workflow`.

1. Rules for the whole repo
2. Rules for some files
3. Ask as usual
4. See what was used
5. Check the result
6. Add a rule for the export (`hve-builder mode=create`)
7. Review the change (`code-review`)
8. Commit it (`git-workflow mode=commit`)

**`documentation`**. Theory: validate a page without editing it. Flow: Mode, Scope, Local checks, Session record. Link: `skill:documentation`.

1. A draft guide
2. Ask for validation
3. Read the findings
4. The session record

### Business (Task 5)

**`research`**. Theory: facts and open questions first. Flow: Question, Evidence, You answer open decisions, Research file. Links: `skill:rpi`, `business-program-manager`, `tpm`.

1. The request as it arrived
2. Ask for research
3. Answer what it cannot find
4. Read the research file
5. It stops here

**`intake`**. Theory: meetings and measurements become checked input. Flow: Meeting / Measured times, Proposed updates and hypothesis, You confirm, BRD and PRD. Links: `skill:requirements`, `business-program-manager`.

1. Find the meeting
2. Confirm who can decide
3. Read the analysis
4. State a hypothesis
5. You decide to save it

**`brd`**. Theory: what and why, not how. Flow: Problem, Discover, Define FR-001, You approve. Links: `skill:requirements`, `business-program-manager`.

1. This is your workspace
2. Say what you need
3. Answer the questions
4. The file appears
5. Check the requirement
6. Check how it is tested
7. You approve this

**`prd`**. Theory: from need to testable requirement. Flow: Approved BRD, PRD with criteria, Quality check, You approve. Links: `skill:requirements`, `tpm`.

1. Start from the BRD
2. Answer the questions
3. Read FR-001 and its criterion
4. Trace it to the goal
5. Check the quality report
6. You approve this

**`risk`**. Theory: risks and answers come from approved sources. Flow: Approved PRD, Risk register / Proposal response, People review. Link: `skill:requirements`.

1. Ask for the risks
2. Read the register
3. Answer a stakeholder question
4. Check the evidence
5. People commit, not Copilot

**`tickets`**. Theory: a reviewed list before any write. Flow: PRD, Ticket list, You approve, Dry run, GitLab issues, Commit the documents. Links: `skill:backlog`, `skill:git-workflow`, `tpm`. `fork`: GitLab backlog support is added in this fork.

1. Split the PRD
2. Read the list
3. You approve this
4. See the dry run and approve the writes
5. Issues in GitLab
6. `#128` now carries FR-001
7. Commit the BRD and PRD

**`sprint`**. Theory: advice on issues, then a plan you decide on. Flow: Open issues, Grooming / Sprint plan, You decide. Links: `skill:backlog`, `tpm`. `fork`: GitLab sprint planning is added in this fork.

1. Groom an issue (GitHub only; say so, using a separate GitHub issue)
2. Ask for a sprint plan
3. Read the plan
4. The tracker is unchanged

**`report`**. Theory: a status report from sources you allow. Flow: Allowed sources, Research files, Draft, You approve, `reports/`. Link: `skill:engagement-reporting`.

1. Protect the folders
2. Ask for the report
3. Read the notice and allow sources
4. Check each claim
5. You approve and it is saved

### Engineer (Task 6)

**`plan`**. Theory: plan before code. Flow: Ticket `#128`, Plan file, You approve, Implement, Review; `back`: findings go back. Links: `rpi`, `engineer`, `skill:rpi`.

1. Start from the ticket
2. Research first (F)
3. Challenge an assumption (F)
4. Ask for a plan
5. Read the plan
6. Critique the plan (F)
7. Approve the plan

**`canvas`**. Theory: the same planning step, worked in a page instead of chat. Flow: Plan file, Canvas in the browser, You answer and comment, Copilot updates the plan. Links: `rpi-canvas`, `engineer`. Keep the existing steps, targets, and `do` actions, and add the last one.

1. What a canvas is
2. Where the work is
3. Read the plan
4. See the tasks
5. Answer a question
6. Add a comment
7. Review and send
8. Send it
9. Copilot reads it back
10. A gap goes back to the PRD (the PRD with AC-002)

**`implement`**. Theory: the approved plan, in order, with a log. Flow: Approved plan, Edit, Test, Changes log. Links: `rpi`, `skill:rpi`.

1. Ask to implement
2. Check the diff
3. Check the tests
4. Read the changes log
5. Refine for leftovers (F)

**`review`**. Theory: a fresh reviewer compares work with plan and requirement. Flow: Plan / Changes / Code, Reviewer, Findings, You decide. Links: `skill:rpi`, `engineer`, `tech-lead`. Testers and tech leads read it too, so keep the text role-neutral.

1. Ask for a review
2. Read the verdict
3. Read the finding
4. Decide
5. The decision is recorded

**`mr`**. Theory: commit, push, and merge request are separate asks. Flow: Commit, Push, Merge request, A teammate merges; `back`: changes requested. Links: `skill:git-workflow`, `engineer`.

1. See what you will send
2. Commit
3. Push (`git-workflow mode=merge`)
4. Resolve a merge conflict (F)
5. Open the merge request (`git-workflow mode=gitlab`)
6. Read it in GitLab
7. A teammate merges

**`full-rpi`**. Theory: one request runs the phases, and you set how often it stops. Flow: Research if asked, Plan, Implement, Review, Refine if needed; `back`: accepted fixes. Links: `rpi`, `skill:rpi`.

1. Ask for the whole run
2. Say how to work together
3. Follow the files
4. It ends without commit or publish

### Tech Lead (Task 7)

**`adr`**. Theory: record why a design was chosen. Flow: Frame, Compare options, Set autonomy, ADR file. Links: `skill:architecture`, `tech-lead`.

1. Ask for an ADR
2. Read the caution and confirm
3. Answer one question at a time
4. Compare and choose
5. Read the ADR
6. It is proposed until people accept it

**`diagrams`**. Theory: diagrams from files, targets from stated assumptions. Flow: Files and PRD, Diagram / SLO plan. Link: `skill:architecture`.

1. Ask for a diagram
2. Choose Mermaid
3. Ask for objectives
4. Check the assumptions

**`code-review`**. Theory: a frozen change, verified findings, nothing posted. Flow: Freeze, Map areas, Verify findings, Report for people. Links: `skill:code-review`, `tech-lead`, `engineer`.

1. Ask for a review
2. Read the caution and findings
3. Ask whether a test would catch it
4. Open the report
5. A person decides

**`hve-builder`**. Theory: instructions are reviewed like code. Flow: Instruction file, Fresh reviewer, Verified findings, Pass / Revise / Blocked. Link: `skill:hve-builder`.

1. The instruction file
2. Ask for a review
3. Read the verdict
4. Nothing was edited

**`doc-drift`**. Theory: find pages the change left behind. Flow: Changed files, Related pages, Stale or missing text, Suggestions. Link: `skill:documentation`.

1. The guide as it is
2. Ask for drift
3. Read the suggestions
4. The session record

### UX Designer (Task 8)

**`ux-frame`**. Theory: need before solution. Flow: Today's work, Need, Evidence labels, Frame file. Links: `skill:ux-design`, `ux-designer`.

1. Ask to frame the need
2. Read the file
3. Observed, reported, or assumed
4. A person reviews it

**`dt`**. Theory: coaching through problem, solution, and implementation spaces. Flow: Problem (methods 1 to 3), Solution (4 to 6), Implementation (7 to 9); `back`: you can revisit. Links: `dt-coach`, `skill:design-thinking`.

1. Start the coach
2. Answer its question
3. It keeps state
4. Choose at each boundary
5. See the artifacts of later methods

**`ux-sketch`**. Theory: describe the screen and its states in text. Flow: Need, Controls, Idle / Busy / Failed / Empty, Sketch file. Link: `skill:ux-design`.

1. Ask for a sketch
2. Read the controls
3. Check the states
4. Leave open what is open

**`critique`**. Theory: prepare a critique that people run. Flow: Name the decision, Plan feedback, You run it, Owners and follow-up. Link: `skill:ux-design`.

1. Ask for help
2. One question at a time
3. Run the session yourself
4. Record decisions and owners

**`ux-handoff`**. Theory: a handoff file carries intent into research. Flow: Sketch, Handoff file, Research, Plan. Links: `skill:ux-design`, `rpi`, `skill:design-thinking`.

1. Prepare the handoff
2. Read the open questions
3. Start research with the file
4. Answer the decision
5. Hand off from Design Thinking (F)

**`a11y`**. Theory: source review finds barriers and names what people must test. Flow: Scope and tier, Source review, Blocking / Advisory, Human testing. Link: `skill:accessibility`.

1. Ask for a source review
2. Read the caution
3. Read the findings
4. The report file
5. What a person still tests

### Tester (Task 9)

HVE Core has no tester role. Theory and steps claim only what the named skills do; `criteria` or `findings` says that HVE Core does not run tests or file defects here.

**`criteria`**. Theory: a criterion a test can pass or fail. Flow: FR-001, Given, When, Then. Link: `skill:requirements`.

1. The requirement today
2. Resume the PRD
3. Answer which orders count
4. Read the criteria
5. It stays a draft

**`findings`**. Theory: every finding gets your decision. Flow: Finding, Your decision, Implement / Plan / Research / Follow-up. Link: `skill:rpi`.

1. Read the review log
2. Send the defect to implementation
3. The decision is recorded
4. Review changes no code

**`test-tasks`**. Theory: tests become plan tasks that a developer implements. Flow: Existing tests, Plan tasks, Validation commands, Implement. Link: `skill:rpi`.

1. Ask for test tasks
2. Answer about the empty month
3. Read the tasks
4. No test ran yet
