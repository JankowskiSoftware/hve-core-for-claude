// cspell:ignore chatbox WorkIQ
// All content is made up.
(window.STAGES ||= []).push(() => {
  const ANALYSIS = '.copilot-tracking/prd-sessions/orders-export-transcript-analysis.md';
  const STATE = '.copilot-tracking/prd-sessions/orders-export-transcript.state.json';
  const HYPOTHESIS = 'docs/planning/outcome-hypotheses/2027-01-04-orders-export-outcome-hypothesis.md';
  const MEETING = 'Orders CSV export';
  const DATE = '2026-12-30';
  const MEETING_PROMPT = "/hve-core:requirements mode=meeting-intake Find last week's orders CSV export meeting with operations in WorkIQ. Extract proposed updates to FR-001 for #128.";
  const HYPOTHESIS_PROMPT = '/hve-core:requirements mode=hypothesis Create an outcome hypothesis for #128 using the attached aggregate reconciliation times. Would CSV export reduce manual work?';
  const NOTICE = 'This workflow retrieves meeting transcripts from your Microsoft 365 account…';
  const CAUTION = 'This skill is an assistive decision-support tool only…';
  const REQUIREMENT = 'Finance can download one chosen month of orders as CSV.';
  const FILTER = 'Use the order date to pick the month and leave out cancelled orders.';
  const GOAL = 'For the Finance analyst, downloading the chosen month as CSV should cut monthly order reporting from 4 hours to 10 minutes by June (BG-001).';
  const LEADING = 'Share of monthly reports started from the export: 0% today, with a target of 100% by June.';
  const LAGGING = 'Total order reporting time: 4 hours a month today, with a target of 10 minutes a month by June.';
  const METHOD = 'The Finance lead checks the report source and compares total monthly reporting time before and after the change. Use totals across Finance, with no times for individual people.';
  const ASSUMPTIONS = [
    'The Finance analyst starts the report from the export.',
    'The file has the orders Finance needs for the chosen month.',
    'The steps after the file reaches Excel stay broadly the same.',
  ];
  const TRADE_OFF = 'Watch for report work shifting to operations.';
  const TEST = 'If June reporting still takes more than 10 minutes, the prediction fails. Compare similar months to check whether order volume explains the result, then review what still takes time.';
  const participants = [
    { name: 'Finance lead', role: 'Core decision-maker', tier: 1, confirmedByUser: true },
    { name: 'Finance analyst', role: 'Core contributor', tier: 2, confirmedByUser: true },
    { name: 'operations', role: 'Informed stakeholder', tier: 3, confirmedByUser: true },
  ];
  const meeting = { name: MEETING, date: DATE, participants: participants.map(({ name }) => name) };

  return {
    id: 'intake', label: 'Meeting and hypothesis', role: 'Business', branch: 'main',
    theory: {
      title: 'Check what goes into your requirements',
      text: [
        'A meeting can surface a good idea before anyone has agreed to it. Check who said what and who can decide before you use it to shape a requirement.',
        'Measured times give you a starting point. A **hypothesis** is a prediction you can test. Here it says how much time Finance could save with a CSV export, a file it can open in a spreadsheet.',
        'Checked findings can inform the Business Requirements Document (BRD) and Product Requirements Document (PRD). The BRD sets out the business need. The PRD says what the product must do.',
      ],
      flow: [['Meeting', 'Measured times'], 'Proposed updates\nand hypothesis', 'You confirm', 'BRD and PRD'],
    },
    links: [['requirements skill', 'docs/reference/skills/requirements.md'], ['Business Program Manager guide', 'docs/hve-guide/roles/business-program-manager.md']],
    files: ['README.md'],
    docs: {
      'README.md': '# Orders\nThe internal web shop for orders.',
      [ANALYSIS]: `---
title: "Transcript Analysis: Orders CSV export"
source-mode: requirements/meeting-intake
target-mode: requirements/prd
data-classification: Internal
planning-intent: update
existing-references: ["#128"]
---
# Orders CSV export
## Executive Summary
Finance copies orders into a spreadsheet by hand. The meeting clarified which orders belong in the download for #128. The business analyst confirmed these findings for use in PRD intake.
## Target Users
Finance analyst
## Stakeholder Map
| Role | Authority |
| Finance lead | Core decision-maker |
| Finance analyst | Core contributor |
| operations | Informed stakeholder |
{meeting_findings}
## Requirements Extracted
- TR-001 (confirmed), linked to FR-001: ${REQUIREMENT} Source: Finance lead, ${DATE}.
## Decisions Made
- ${FILTER} Source: operations, ${DATE}. The business analyst confirmed this point in review.
{/}
## Action Items
- Business analyst: bring the confirmed findings into PRD intake. Due date unconfirmed.
## Open Questions
- How should Finance check that the download contains the right orders?
## Source Meeting
${MEETING}, ${DATE}
## Backlog Implications
Use the findings when refining #128, Export monthly orders as CSV.
`,
      [STATE]: JSON.stringify({
        analysisFile: ANALYSIS,
        lastAccessed: '2027-01-04T10:00:00Z',
        currentPhase: 'complete',
        dataClassification: 'Internal',
        stakeholderRegistry: participants,
        meetingsIdentified: [meeting],
        meetingsAnalyzed: [{ name: MEETING, date: DATE, queriesUsed: 1 }],
        planningIntent: 'update',
        existingReferences: ['#128'],
        queryCount: 2,
        requirementsExtracted: [{ id: 'TR-001', requirement: REQUIREMENT, confidence: 'confirmed', speaker: 'Finance lead', date: DATE }],
        decisionsExtracted: [{ decision: FILTER, status: 'confirmed', speaker: 'operations', date: DATE }],
        actionItemsExtracted: [{ action: 'Bring the findings into PRD intake', owner: 'business analyst', dueDate: 'unconfirmed' }],
        openQuestionsIdentified: ['How should Finance check that the download contains the right orders?'],
      }, null, 2),
      [HYPOTHESIS]: `# Outcome Hypothesis: Orders CSV export
> **Disclaimer:** ${CAUTION}
{draft_status}
**Project / Initiative:** Orders CSV export (#128)
**Status:** Draft
**Confidence:** High
{/}
## Background
Finance copies orders into a spreadsheet by hand. Let the Finance analyst download the chosen month and start the report from the CSV instead.
## Expected Outcomes
${GOAL}
- ${LEADING}
- ${LAGGING}
## Validation & Measurement
${METHOD}
Using the export removes the copy step. Less copying should bring down total reporting time.
## Assumptions & Risks
${ASSUMPTIONS.map((assumption) => `- ${assumption}`).join('\n')}
- ${TRADE_OFF}
- ${TEST}
## Open Questions & Resolution Gaps
| ID | Gap | Why it matters | Owner | Target date (ISO 8601) |
`,
    },
    steps: [
      {
        title: 'Find the meeting', target: 'chatbox', open: 'README.md', input: MEETING_PROMPT,
        text: 'Ask Copilot to find the meeting and pull out proposed changes for FR-001 in issue #128.',
        more: 'FR-001 is the ID of the download requirement. WorkIQ can look up meetings you have access to. Copilot asks how sensitive the notes are before it searches.',
      },
      {
        title: 'Confirm who can decide', target: 'meeting_authority', open: 'README.md', add: [STATE],
        chat: [
          ['you', MEETING_PROMPT],
          ['bot', `<div class="caution"><b>Data Sensitivity Notice</b>: ${NOTICE}</div><p>Confirm the data classification. The working files are stored without encryption.</p>`],
          ['you', 'Internal. Update the requirements for #128 and use FR-001 as the reference. Look for Orders CSV export for the internal web shop in the week of 2026-12-28, with the Finance lead, Finance analyst and operations.'],
          ['tool', 'Accepted the WorkIQ terms after classification, then found the Orders CSV export meeting. Saved the session state.'],
          ['bot', `<p>Use the ${MEETING} meeting from ${DATE}?</p><p data-hl="meeting_authority">The Finance lead can decide (tier 1). The Finance analyst contributes (tier 2). Operations gives input (tier 3). Please confirm the meeting and these roles before I read the transcript.</p>`],
        ],
        text: 'Check the meeting and who had a say before Copilot reads the transcript.',
        more: 'For Highly Confidential material, you must also confirm in writing that you understand the working files are saved without encryption.',
      },
      {
        title: 'Read the analysis', target: 'meeting_findings', open: ANALYSIS, add: [ANALYSIS],
        chat: [
          ['you', 'Use the December 30 meeting. Those roles are right.'],
          ['bot', `<p>The Finance lead backed FR-001: ${REQUIREMENT}</p><p>Operations proposed this filter: ${FILTER} Please confirm it. The business analyst will bring the findings into PRD intake. How Finance will check the file is still open.</p>`],
          ['you', 'I confirm the filter from operations and the findings. Save the analysis for PRD intake.'],
          ['bot', `Saved <code>${ANALYSIS}</code>. Attach it when you run <code>/hve-core:requirements mode=prd</code>.`],
        ],
        text: 'Read the notes after you confirm them. They show who proposed each change and what still needs an answer.',
        more: 'After you confirm the PRD handoff is complete, Copilot asks separately before deleting the analysis and its session file.',
      },
      {
        title: 'State a hypothesis', target: 'chatbox', open: ANALYSIS, input: HYPOTHESIS_PROMPT,
        text: 'Use the attached reporting totals to ask what the export could improve.',
        more: 'Finance takes 4 hours a month today. The proposed goal is 10 minutes by June. Copilot checks the evidence before drafting in chat. Times tied to individual people can require a privacy review before work continues.',
      },
      {
        title: 'You decide to save it', target: 'draft_status', open: HYPOTHESIS, add: [HYPOTHESIS],
        chat: [
          ['you', HYPOTHESIS_PROMPT],
          ['bot', 'For the new hypothesis, please confirm the export-use measure and who will check the results.'],
          ['you', 'The attached totals cover monthly reporting across Finance. All reports start from hand copying today. By June, aim to start every report from the export and spend 10 minutes a month on reporting. The Finance lead will check the totals and where reports start each month.'],
          ['bot', `<p><b>Ready to author</b></p><ul>
<li>D1 Green: #128 and the June reporting goal</li>
<li>D2 Green: reporting takes 4 hours a month and involves hand copying</li>
<li>D3 Green: the Finance analyst will start from a download</li>
<li>D4 Green: monthly totals and the current report source</li>
<li>D5 Green: CSV for the chosen month</li>
<li>D6 Green: June targets for time and export use</li>
<li>D7 Green: the Finance lead checks both measures monthly</li>
</ul>
<h3>Outcome hypothesis: Orders CSV export</h3>
<div class="caution"><b>Disclaimer:</b> ${CAUTION}</div>
<p><b>Draft · High confidence</b></p>
<p>Finance copies orders into a spreadsheet by hand. The export should remove that copy step.</p>
<p>${GOAL}</p><ul><li>${LEADING}</li><li>${LAGGING}</li></ul>
<p>${METHOD}</p>
<p><b>Assumptions</b></p><ul>${ASSUMPTIONS.map((assumption) => `<li>${assumption}</li>`).join('')}</ul>
<p>${TRADE_OFF} ${TEST}</p>
<p><b>Open Questions &amp; Resolution Gaps</b></p><table><tr><th>ID</th><th>Gap</th><th>Why it matters</th><th>Owner</th><th>Target date (ISO 8601)</th></tr></table>
<p>The draft passed the evidence checks. The Finance lead and affected people still need to validate the measures and prediction.</p>
<p>Save this Draft to <code>${HYPOTHESIS}</code>?</p>`],
          ['you', `Yes. Save it as Draft at <code>${HYPOTHESIS}</code>.`],
          ['bot', 'Saved as Draft.'],
        ],
        text: 'Read the draft in chat before you choose where to save it. Your yes saves it as Draft.',
        more: 'For the skill to pass the hypothesis into a BRD, an eligible saved file needs explicit human approval and Committed status.',
      },
    ],
  };
});
