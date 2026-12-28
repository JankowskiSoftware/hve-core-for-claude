// cspell:ignore chatbox
// All content is made up. Sections follow plugins/planning/skills/requirements/templates/brd/brd-full.md.
(window.STAGES ||= []).push(() => {
  const BRD = 'docs/project-planning/orders-export-brd.md';
  const STATE = '.copilot-tracking/brd-sessions/orders-export.state.json';
  const head = `---
brd_id: "BRD-001"
title: "Monthly orders export"
status: "draft"
---
# Monthly orders export
> **BRD-001** | Status: draft | Version: 0.1.0
`;
  const doc = `${head}
## Executive Summary
Finance copies each month's orders into a spreadsheet by hand. A download on the Orders page removes that work.
## Stakeholders
| Name / Role | Power | Interest |
| Finance lead | High | High |
| Orders team | Medium | Medium |
## Business Goals
**BG-001:** Cut monthly order reporting from 4 hours to 10 minutes by June.
- [ ] **S**pecific
- [ ] **M**easurable
## Functional Requirements
{fr}
- **FR-001:** Finance can download one chosen month of orders as CSV.
- Actor: Finance analyst
- Expected Outcome: a file with date, customer and total
- Business Goals: BG-001
{/}
## Constraints
- **CON-001:** The file must open in Excel without extra steps.
## Acceptance Criteria
{ac}
- **AC-001:** Given March is selected, When Finance presses Download, Then the file holds only March orders.
- Covers: FR-001 · Status: Not Started
{/}`;

  return {
    id: 'brd', label: 'Write the BRD', role: 'Business', branch: 'main',
    theory: {
      title: 'What and why, not how',
      text: ['A **BRD** says what the business needs and why. You answer questions, Copilot writes the file, and you approve it.'],
      flow: ['Problem', 'Discover', 'Define FR-001', 'You approve'],
    },
    links: [['requirements skill', 'docs/reference/skills/requirements.md'], ['Business Program Manager guide', 'docs/hve-guide/roles/business-program-manager.md']],
    files: ['docs/README.md', 'src/Orders/OrdersPage.razor', 'src/Orders/OrderRepository.cs', 'README.md'],
    docs: {
      'README.md': '# Orders\nThe internal web shop for orders.\n## Folders\n- `src/` the application\n- `docs/` documentation',
      [BRD]: doc,
      [STATE]: '{\n  "brdFile": "docs/project-planning/orders-export-brd.md",\n  "currentPhase": "discover"\n}',
    },
    steps: [
      { title: 'This is your workspace', target: 'chatbox', open: 'README.md',
        text: 'Files on the left, the open file in the middle, <b>Copilot Chat</b> on the right. You only need to type in the chat.',
        more: 'No coding here. Copilot writes files; you read them and say what to change.' },
      { title: 'Say what you need', target: 'chatbox', open: 'README.md', input: '/requirements mode=brd Finance copies orders into a spreadsheet by hand every month.',
        text: 'Type <code>/requirements mode=brd</code> and describe the problem in your own words.',
        more: '<b>BRD</b> means Business Requirements Document: what the business needs and why, not how to build it.' },
      { title: 'Answer the questions', target: 'ask', open: 'README.md', add: [STATE],
        chat: [['you', '<code>/requirements mode=brd</code> Finance copies orders into a spreadsheet by hand every month.'],
          ['tool', 'Read <b>brd/workflow.md</b>'],
          ['bot', '<div class="caution"><b>Caution</b> This agent is an assistive tool only. It does not provide business approval… <u>read all</u></div>'],
          ['bot', '<div data-hl="ask">Before I draft:<br>1. Who needs the data?<br>2. Which columns?<br>3. How do you know it worked?</div>']],
        text: 'Copilot asks before it writes. Short answers are fine; “I don’t know” becomes an open question.',
        more: 'It also shows a caution once: the draft needs review by people. It is not an approval.' },
      { title: 'The file appears', target: `file:${BRD}`, add: [BRD], open: BRD,
        chat: [['you', 'Finance. Date, customer, total. Done when a month takes minutes, not hours.'],
          ['tool', `Created <b>orders-export-brd.md</b>`],
          ['bot', 'Draft ready. I added one goal, one requirement and one constraint. Please check <b>FR-001</b>.']],
        text: 'Your answers are now a file in <code>docs/project-planning/</code>. It stays after the chat is closed.',
        more: 'The layout comes from the HVE Core BRD template, so every BRD in the team reads the same way.' },
      { title: 'Check the requirement', target: 'fr', open: BRD,
        text: '<b>FR-001</b> is what will be built. Follow this number: it returns in the ticket, the code and the merge request.',
        more: '<code>BG</code> is a business goal, <code>FR</code> a functional requirement, <code>AC</code> an acceptance criterion.' },
      { title: 'Check how it is tested', target: 'ac', open: BRD,
        text: 'The <b>acceptance criterion</b> says when you accept the work. Change it now if it is wrong.',
        more: 'Just say it in chat: “Cancelled orders must not be in the file.”' },
      { title: 'You approve this', target: 'approve', open: BRD,
        chat: [['you', '<span data-hl="approve">Cancelled orders must not be in the file. With that change, I approve.</span>'],
          ['tool', 'Edited <b>orders-export-brd.md</b>'],
          ['bot', 'Updated AC-001. Next: <code>/requirements mode=prd</code>']],
        text: '<b>Only a person approves.</b> Say what you accept, in your own words.',
        more: 'Checkboxes such as the SMART list are for a human to tick. Copilot never ticks them.' },
    ],
  };
});
