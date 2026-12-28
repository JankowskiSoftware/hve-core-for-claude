// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const BRD = 'docs/project-planning/orders-export-brd.md';
  const STATE = '.copilot-tracking/brd-sessions/orders-export.state.json';
  const HANDOFF = '.copilot-tracking/brd-sessions/orders-export.handoff.yml';
  const RESEARCH = '.copilot-tracking/research/2027-01-04/orders-csv-export-research.md';
  const prompt = '/hve-core:requirements mode=brd Use the research for #128 to define the business need for orders CSV export. Finance copies orders into a spreadsheet by hand.';
  const approval = 'I checked FR-001 and AC-001. I approve this BRD.';

  return {
    id: 'brd', label: 'Write the BRD', role: 'Business', branch: 'main',
    theory: {
      title: 'What the business needs and why',
      text: [
        'Finance spends hours copying orders by hand. A **Business Requirements Document (BRD)** makes the problem and the goal clear so people can agree on what needs to change.',
        'Start with the problem, then agree on what the work must do and how you will tell if it worked. The people who build it can use that agreement to decide how to build it.',
      ],
      flow: ['Problem', 'Discover', 'Define FR-001', 'You approve'],
    },
    links: [['requirements skill', 'docs/reference/skills/requirements.md'], ['Business Program Manager guide', 'docs/hve-guide/roles/business-program-manager.md']],
    files: ['docs/README.md', 'src/Orders/OrdersPage.razor', 'src/Orders/OrderRepository.cs', 'README.md', RESEARCH],
    docs: {
      'README.md': '# Orders\nThe internal web shop for orders.\n## Folders\n- `src/` the application\n- `docs/` documentation',
      [BRD]: `---
brd_id: "BRD-001"
title: "Monthly orders export"
created_date: "2027-01-05"
owners: ["business analyst"]
reviewers: ["Finance lead"]
---
# Monthly orders export
## Executive Summary
Finance copies orders into a spreadsheet by hand. Monthly order reporting takes 4 hours.
> Request #128: Export monthly orders as CSV
## Scope
- Export orders for a selected month from the Orders page. The order date decides the month.
- Out of scope: PDF export and scheduled e-mail to Finance.
## Stakeholders
| Role | Responsibility |
| Finance lead | Owns the reporting goal and reviews the BRD |
| Finance analyst | Uses the export for reporting |
| Business analyst | Maintains the BRD |
## Business Goals
**BG-001:** Cut monthly order reporting from 4 hours to 10 minutes by June.
- [ ] **S**pecific
- [ ] **M**easurable
- [ ] **A**chievable
- [ ] **R**elevant
- [ ] **T**ime-bound
## Functional Requirements
{fr}
- **FR-001:** Finance can download one chosen month of orders as CSV.
- Actor: Finance analyst
- Expected outcome: a file with date, customer and total
- Business goal: BG-001
{/}
## Constraints
- **CON-001:** The file must open in Excel without extra steps (UTF-8 with BOM).
## Non-Functional Requirements
- **NFR-001:** A large month (about 5,000 orders) is streamed so the file can be sent as it is written.
## Acceptance Criteria
{ac}
- **AC-001:** Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.
- Covers: FR-001
{/}
## Traceability
| Business goal | Requirement | Acceptance criterion |
| BG-001 | FR-001 | AC-001 |
## Human Review
- [ ] Finance lead review
`,
      [STATE]: JSON.stringify({ brdFile: BRD, disclaimerShownAt: '2027-01-05T10:00:00Z' }, null, 2),
      [HANDOFF]: `schema_version: BRD_TO_PRD_HANDOFF_V1
handoff_at: 2027-01-05T10:30:00Z
brd:
  id: BRD-001
  version: "1.0.0"
  title: Monthly orders export
  artifact_path: ${BRD}
signoff:
  status: SIGNED_OFF
  approvers:
    - name: Finance lead
      role: Finance lead
      decision: APPROVED
      decided_at: 2027-01-05T10:30:00Z
      comments: "${approval}"`,
    },
    steps: [
      { title: 'This is your workspace', target: 'chatbox', open: 'README.md',
        text: 'Files are on the left, the open file is in the middle, and <b>Copilot Chat</b> is on the right.',
        more: 'Copilot writes files here. You read them and say what to change in chat.' },
      { title: 'Say what you need', target: 'chatbox', open: 'README.md', input: prompt,
        text: 'Type <code>/hve-core:requirements mode=brd</code> and describe the problem in your own words.',
        more: 'Point Copilot to the research for #128 so it can start from what you already know.' },
      { title: 'Answer the questions', target: 'ask', open: 'README.md',
        chat: [
          ['you', prompt],
          ['bot', '<div class="caution"><b>Disclaimer:</b> This agent is an assistive tool only. It does not provide business approval…</div>'],
          ['tool', `Read <code>${RESEARCH}</code>`],
          ['bot', '<div data-hl="ask">Who uses the export and who signs off?<br>Which orders and columns belong in the file?<br>What reporting time are you aiming for?</div>'],
        ],
        text: 'Copilot asks about the people, the scope and the goal. Short answers are fine.',
        more: 'Say when you are unsure so Copilot can record an open question. The existing research is enough to start here. If Copilot proposes more research, you decide whether to run it.' },
      { title: 'The file appears', target: `file:${BRD}`, open: BRD, add: [BRD, STATE],
        chat: [
          ['you', 'The Finance analyst uses it. I am the Finance lead and I sign off. Use the order date for the selected month and leave out cancelled orders. Include date, customer and total. It must open in Excel as is and stream a large month, about 5,000 orders. Aim for 10 minutes by June. Leave PDF and scheduled e-mail out.'],
          ['tool', `Created <code>${BRD}</code> and <code>${STATE}</code>`],
          ['bot', 'The draft is ready to read. Please check FR-001 against the reporting goal.'],
        ],
        text: 'Your answers are now in a file under <code>docs/project-planning/</code>. It stays after you close the chat.',
        more: 'Copilot makes the BRD and a session file together once the title and scope are clear. The session file helps it pick up where you left off. When you return, confirm its recap before it goes on.' },
      { title: 'Check the requirement', target: 'fr', open: BRD,
        text: '<b>FR-001</b> says what Finance must be able to do. Follow this ID into the ticket, the code and the merge request.',
        more: 'FR means functional requirement, or what the product must do. BG means business goal. The link to BG-001 shows why the download matters.' },
      { title: 'Check how it is tested', target: 'ac', open: BRD,
        chat: [
          ['tool', 'Ran the Define and Govern quality reviews. The draft is ready for human signoff.'],
          ['bot', 'Finance lead, please check FR-001 and AC-001 before signing off.'],
        ],
        text: 'The <b>acceptance criterion</b> says what you should see when the feature works. Check that the March file leaves out cancelled orders.',
        more: 'Ask for changes before you approve if the check is wrong. The quality review checks that each requirement can be tested and links back to a goal.' },
      { title: 'You approve this', target: 'approve', open: HANDOFF, add: [HANDOFF],
        chat: [
          ['you', `<span data-hl="approve">${approval}</span>`],
          ['tool', `Recorded the Finance lead’s signoff, set the BRD to <code>approved</code> at version <code>1.0.0</code>, and wrote <code>${HANDOFF}</code>`],
          ['bot', 'The approved BRD is ready for <code>/hve-core:requirements mode=prd</code> to use.'],
        ],
        text: '<b>Only a person approves.</b> Copilot records what you approved and saves the handoff for the next chapter.',
        more: 'The editor shows the signoff part of the handoff file. The next step uses it to start the Product Requirements Document (PRD). The goal and review checkboxes stay for a person to tick.',
      },
    ],
  };
});
