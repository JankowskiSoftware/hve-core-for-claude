// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const BRD = 'docs/project-planning/orders-export-brd.md';
  const HANDOFF = '.copilot-tracking/brd-sessions/orders-export.handoff.yml';
  const PRD = 'docs/project-planning/orders-export.md';
  const STATE = '.copilot-tracking/prd-sessions/orders-export.state.json';
  const GOAL = 'Cut monthly order reporting from 4 hours to 10 minutes by June.';
  const FR = 'Finance can download one chosen month of orders as CSV.';
  const AC = 'Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.';
  const prompt = `/hve-core:requirements mode=prd Use ${HANDOFF} to define FR-001 for downloading a chosen month of orders as CSV in #128. Include testable acceptance criteria.`;
  const answers = 'Monthly orders export. Finance analysts copy orders into a spreadsheet by hand. Cut monthly reporting from 4 hours to 10 minutes by June. Export the chosen month from the Orders page and leave out cancelled orders. PDF export and scheduled e-mail to Finance are out of scope.';

  return {
    id: 'prd', label: 'Write the PRD', role: 'Business', branch: 'main',
    theory: {
      title: 'From a need to a testable requirement',
      text: [
        'The approved **Business Requirements Document (BRD)** explains why Finance needs the export. The **Product Requirements Document (PRD)** says what Finance should get, so the people building and testing it know what success looks like.',
        'An **acceptance criterion** describes a check someone can run. Copilot checks that the requirement can be tested and links back to a goal. You read the result and decide whether to approve.',
      ],
      flow: ['Approved BRD', 'PRD with criteria', 'Quality check', 'You approve'],
    },
    links: [['requirements skill', 'docs/reference/skills/requirements.md'], ['Technical Program Manager guide', 'docs/hve-guide/roles/tpm.md']],
    files: [BRD, HANDOFF],
    docs: {
      [BRD]: `# Monthly orders export
> BRD-001 | Signed off on 2027-01-05

Finance copies orders into a spreadsheet by hand.

## Business goal
- **BG-001:** ${GOAL}

## Requirements
- **FR-001:** ${FR}
- **CON-001:** The file must open in Excel without extra steps.
- **NFR-001:** A large month (about 5,000 orders) is streamed so the file can be sent as it is written.
- **AC-001:** ${AC}`,
      [HANDOFF]: `schema_version: BRD_TO_PRD_HANDOFF_V1
brd:
  id: BRD-001
  version: 1.0.0
  title: Monthly orders export
  artifact_path: ${BRD}
signoff:
  status: SIGNED_OFF
business_goals:
  - id: BG-001
    statement: ${GOAL}`,
      [PRD]: `---
prd_id: "PRD-001"
title: "Monthly orders export"
source_brd_id: "BRD-001"
---
# Monthly orders export
> GitLab request #128: Export monthly orders as CSV

## Functional requirement
{requirement}
- **FR-001:** ${FR}
- **Actor:** Finance analyst
- **Trigger:** Pick a month on the Orders page and press Download.
- **Result:** Download a CSV (a text file Excel can open as a table) with columns \`date,customer,total\`. The order date decides the month. Values with commas or quotes are quoted.
- **AC-001:** ${AC}
{/}

## Product goal
{goal_trace}
- **GOAL-001:** ${GOAL}
- **Measure:** Time Finance spends on monthly order reporting.
| BRD goal | PRD goal | Requirement | Test | Request |
| BG-001 | GOAL-001 | FR-001 | AC-001 | #128 |
{/}

## Limits and performance
- **CON-001:** Finance needs the CSV to open in Excel without extra steps. Save it as UTF-8 with a BOM (a marker that helps Excel read accents correctly).
- **NFR-001:** For a large month of about 5,000 orders, stream the CSV. Write it as orders are read, without loading the whole month first.
- Out of scope: PDF export and scheduled e-mail to Finance.

## Orders page
- Provide a month picker and a Download button.
- Disable Download while the file is being prepared. Show Retry on failure.

## Human review
- [ ] Review the PRD before adoption.`,
      [STATE]: JSON.stringify({
        prdFile: PRD,
        currentPhase: 'Validate',
        disclaimerShownAt: '2027-01-06T09:00:00Z',
        sourceBrdHandoff: HANDOFF,
        questionsAsked: ['product-name', 'target-users', 'core-problem', 'success-metrics', 'scope'],
        answeredQuestions: {
          'product-name': 'Monthly orders export',
          'target-users': 'Finance analysts',
          'core-problem': 'Finance copies orders into a spreadsheet by hand.',
          'success-metrics': GOAL,
          scope: 'CSV for the chosen month, excluding cancelled orders.',
        },
      }, null, 2),
    },
    steps: [
      { title: 'Start from the BRD', target: 'chatbox', open: HANDOFF, input: prompt,
        text: 'Start with the handoff file from the approved BRD. Name the request and ask for a testable result.',
        more: 'This excerpt shows what the handoff carries forward. It points Copilot to the approved BRD and its business goal.' },
      { title: 'Answer the questions', target: 'chatbox', open: BRD, input: answers,
        chat: [
          ['you', prompt],
          ['bot', '<div class="caution"><b>Disclaimer:</b> This agent is an assistive tool only. It does not provide product management approval…</div>'],
          ['tool', 'Checked the BRD handoff and read <b>orders-export-brd.md</b>.'],
          ['bot', 'What should the PRD be called? Who needs the export and what do they do today?<br>What should improve, what should the download include, and what is out of scope?'],
        ],
        text: 'Confirm who needs the export, what it should do and how you will measure success.',
        more: 'Keep the goal from the BRD. Be clear about which orders belong in the download and what this work leaves out.' },
      { title: 'Read FR-001 and its criterion', target: 'requirement', open: PRD, add: [PRD, STATE],
        chat: [
          ['you', answers],
          ['tool', 'Created <b>orders-export.md</b> and <b>orders-export.state.json</b>.'],
          ['bot', 'The PRD is ready to read. AC-001 spells out what to check in the March download.'],
        ],
        text: 'Read <b>FR-001</b> for what Finance can do and <b>AC-001</b> for what to check in the download.',
        more: 'Given sets up the test, When names the action, and Then says what you should see. Check that the download contains March orders and leaves out cancelled ones.' },
      { title: 'Trace it to the goal', target: 'goal_trace', open: PRD,
        text: 'Follow <b>FR-001</b> back to <b>BG-001</b>. The download helps Finance spend less time on monthly reporting.',
        more: 'The table ties the business goal to the product goal, the requirement, its test and the GitLab request. Keep these IDs when you plan the work.' },
      { title: 'Check the quality report', target: 'quality_report', open: PRD,
        chat: [
          ['tool', 'A fresh reviewer checked the PRD in read-only mode.'],
          ['bot', '<div data-hl="quality_report"><b>Quality report · PASS</b><br>FR-001 has a testable criterion and links to GOAL-001.<br>The quality and coverage checks passed. Ready for your review.</div>'],
        ],
        text: 'Read the report before deciding whether to approve. Ask Copilot to address any findings that block approval.',
        more: 'Coverage checks that requirements link to tests and goals. Read the actual criterion too, so you can judge whether it checks what Finance needs.' },
      { title: 'You approve this', target: 'human_approval', open: PRD,
        chat: [
          ['you', '<span data-hl="human_approval">2027-01-06: I approve the PRD for #128 with FR-001 and AC-001.</span>'],
          ['tool', 'Checked the PRD again for changes since review.'],
          ['bot', 'Recorded your approval and the PRD version for the next step. Use the approved PRD and its requirement IDs to plan the tickets.'],
        ],
        text: 'Only a person approves. When you are satisfied, type what you approve.',
        more: 'Copilot records the version, reviewers and your decision. The approved PRD is ready for ticket planning.',
      },
    ],
  };
});
