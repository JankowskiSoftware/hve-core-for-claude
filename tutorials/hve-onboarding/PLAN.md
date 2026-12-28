<!-- cspell:ignore devpod -->

# Onboarding Tutorial: Structure by Role

One made-up case (orders CSV export, `#128`, FR-001) runs through every path. A learner picks a role, then a level, and follows that role's chapters. Chapters are written once and shared between paths.

```mermaid
flowchart LR
  accTitle: Tutorial paths
  accDescr: Every role starts with shared chapters, then follows its own path. Work passes from business to UX, engineering, testing, and tech lead review.
  S["Shared start"] --> B["Business"]
  S --> U["UX designer"]
  S --> E["Engineer"]
  S --> T["Tester"]
  S --> L["Tech lead"]
  B -->|"PRD and tickets"| E
  U -->|"design handoff"| E
  E -->|"changes"| T
  T -->|"findings"| E
  E -->|"merge request"| L
```

## Navigation and Levels

* The menu has role, chapter, and step. The URL keeps all of them, so any step opens on its own.
* A switch chooses **Simple** or **Full**. Full adds steps to the same chapters and adds chapters; Simple never depends on a Full step.
* Every chapter opens with a theory page (short text and one diagram), then the walkthrough.
* A path is a list of chapter ids in one file. A chapter is one script in `stages/`.
* Theory pages and steps link to the matching page on the [HVE Core documentation site](https://microsoft.github.io/hve-core/). `docs/<page>.md` is `/hve-core/docs/<page>`, and a `README.md` is its folder. The site shows upstream, so it lacks what this fork adds, such as GitLab backlog support.

## Paths

| Path        | Guide it follows                  | Simple chapters                                             | Full adds                                                                                                                                  |
|-------------|-----------------------------------|-------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| Shared      | New Contributor                   | What HVE Core is, dev pod, understand the code              | `hve-setup`, custom instructions, `documentation`                                                                                          |
| Business    | Business Program Manager, TPM     | Research, BRD, PRD, tickets                                 | Meeting intake, hypothesis, risk register, proposal, UX framing, Design Thinking, backlog grooming and sprint plan, `engagement-reporting` |
| Engineer    | Engineer                          | Plan, implement, review, canvas, merge request              | Research, critique, refine, full RPI, `code-review`, commit and merge conflicts, `hve-builder`                                             |
| Tech lead   | Tech Lead                         | Architecture decision, code review                          | Diagrams and SLOs, review against plan, `hve-builder`, documentation drift                                                                 |
| UX designer | UX Designer                       | Frame needs, sketch, handoff to RPI                         | `design-thinking` methods, `accessibility`, design critique                                                                                |
| Tester      | None; assembled from other guides | Testable acceptance criteria, review against plan, findings | `code-review` for test coverage, `accessibility` review, test tasks in a plan                                                              |

* Full covers every skill in the "Key Skills and Workflows" table of the role guide it follows.
* Data Scientist, SRE, and Security Architect paths come later.
* HVE Core has no tester guide. The Tester path says only what the listed skills do.

Requirements, tasks, and their state are in [TRACKER.md](TRACKER.md).
