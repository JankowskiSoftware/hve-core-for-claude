// cspell:ignore chatbox dryrun
(window.STAGES ||= []).push(() => {
  const BRD = 'docs/project-planning/orders-export-brd.md';
  const PRD = 'docs/project-planning/orders-export.md';
  const TRACK = '.copilot-tracking/gitlab-issues/prds/orders-export';
  const PLANNING = `${TRACK}/planning-log.md`;
  const ANALYSIS = `${TRACK}/artifact-analysis.md`;
  const PLAN = `${TRACK}/issues-plan.md`;
  const HANDOFF = `${TRACK}/handoff.md`;
  const DRY_RUN = `${TRACK}/handoff-dryrun.md`;
  const LOG = `${TRACK}/handoff-logs.md`;
  const PROJECT = 'gitlab.example.com/shop/orders';
  const EXPORT = 'Export monthly orders as CSV';
  const GUIDE = 'Write the export guide for Finance';
  const GOAL = 'Cut monthly order reporting from 4 hours to 10 minutes by June.';
  const FR = 'FR-001: Finance can download one chosen month of orders as CSV.';
  const AC = 'AC-001: Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.';
  const LIMITS = [
    'CON-001: The file must open in Excel without extra steps (UTF-8 with BOM).',
    'NFR-001: Stream a large month (about 5,000 orders) so the file is sent as it is written.',
  ];
  const FORMAT = 'Use the order date to pick the month. Include date, customer and total. Quote values with commas or quotes.';
  const SCREEN = 'On the Orders page, pick a month and press Download. Disable Download while preparing and show Retry on failure.';
  const guideBody = [
    'Write docs/orders-export-guide.md for the Finance analyst.',
    '## Acceptance Criteria',
    '- [ ] The guide shows how to choose a month, download the file and open it in Excel. It explains that cancelled orders are left out.',
    '## Related',
    '#128',
  ];
  const issueBody = [FR, FORMAT, SCREEN, ...LIMITS, 'Out of scope: PDF export and scheduled e-mail to Finance.', '## Acceptance Criteria', `- [ ] ${AC}`];
  const notice = 'The author created this content with assistance from AI…';
  const planPrompt = `/hve-core:backlog mode=decompose platform=gitlab Plan tickets from ${PRD} for FR-001. Check existing #128 in the current GitLab project before proposing new work.`;
  const listApproval = `I approve the ticket list for ${PROJECT}. I recorded my review in the handoff.`;
  const runPrompt = `/hve-core:backlog mode=execute run platform=gitlab Apply the reviewed ${HANDOFF} for #128. Show the dry run first.`;
  const writeApproval = `I approve the dry run for ${PROJECT}. Create the Finance guide issue, then update #128 as shown.`;
  const commitPrompt = '/hve-core:git-workflow mode=commit Commit the approved orders-export-brd.md and orders-export.md for #128 locally.';
  const commitLink = ['git-workflow skill', 'docs/reference/skills/git-workflow.md'];

  return {
    id: 'tickets', label: 'Create the tickets', role: 'Business', branch: 'main',
    theory: {
      title: 'Review the work before it goes to GitLab',
      text: [
        'A ticket gives someone a piece of work they can do and check. Start from the approved **Product Requirements Document (PRD)** so the ticket carries the same promise to Finance.',
        'Review the list for work that is missing or already has a ticket. Then check the **dry run**, a preview of what Copilot will send to GitLab. You give the go-ahead for those exact changes.',
      ],
      flow: ['PRD', 'Ticket list', 'You approve', 'Dry run', 'GitLab issues', 'Save the documents in Git'],
    },
    links: [['backlog skill', 'docs/reference/skills/backlog.md'], commitLink, ['Technical Program Manager guide', 'docs/hve-guide/roles/tpm.md']],
    fork: 'Ticket support for GitLab is our addition to the standard HVE Core.',
    files: [BRD, PRD],
    newFiles: [BRD, PRD],
    docs: {
      [BRD]: `# Monthly orders export
> BRD-001 | Signed off on 2027-01-05
Finance copies orders into a spreadsheet by hand.
- **BG-001:** ${GOAL}
- ${FR}
- ${AC}
- ${LIMITS.join('\n- ')}
`,
      [PRD]: `# Monthly orders export
> PRD-001 | Approved on 2027-01-06
> GitLab request #128: ${EXPORT}
## What Finance needs
- ${FR}
- Actor: Finance analyst
- ${FORMAT}
- ${SCREEN}
## How to check it
- ${AC}
## Goal and limits
- BG-001: ${GOAL}
- ${LIMITS.join('\n- ')}
- Out of scope: PDF export and scheduled e-mail to Finance.
`,
      [PLANNING]: `# Planning log
- 2027-01-07: Read the approved PRD and checked #128 in ${PROJECT}.
- Checked project access, ticket types, labels and milestones.
- Prepared the ticket list and handoff for human review.
`,
      [ANALYSIS]: `# Artifact analysis
- Source: \`${PRD}\`
- BG-001: ${GOAL}
- #128 already asks for the export. Carry FR-001 and AC-001 into it.
- The Finance guide is separate work.
`,
      [PLAN]: `# Issues plan
## Ticket list
- Update #128, **${EXPORT}**, with FR-001, AC-001, CON-001 and NFR-001. Keep its finance label.
- Create **${GUIDE}**.
`,
      [HANDOFF]: `# Handoff - Monthly orders export
- Project: ${PROJECT}
- Autonomy: partial
{ticket_list}
## Planned operations
### Create
- [ ] GL001 - Create - \`{{TEMP-1}}\` - ${GUIDE}
### Update
- [ ] GL002 - Update - \`#128\` - Add FR-001, AC-001, CON-001 and NFR-001 to the existing export request.
{/}
## Human review
> **Note** ${notice}
- [ ] Reviewed and validated by a qualified human reviewer
`,
      [DRY_RUN]: `# Handoff Dry Run - Monthly orders export
> 2027-01-07 | Confirmed destination: ${PROJECT}
{write_preview}
## Simulated operations
### GL001 Create issue
- Title: ${GUIDE}
- Description:
${guideBody.map((line) => `> ${line}`).join('\n')}
### GL002 Update issue #128
- Set description to:
${issueBody.map((line) => `> ${line}`).join('\n')}
{/}
## Simulated ID mapping
- \`{{TEMP-1}}\` becomes \`(dry-run)\`.
`,
      [LOG]: `# Handoff Logs - Monthly orders export
> 2027-01-07 | Confirmed destination: ${PROJECT}
## Operation log
- GL001 Create: #129 created and checked.
- GL002 Update: #128 description updated and checked.
## Temporary ID mapping
- \`{{TEMP-1}}\` became #129.
`,
      'gitlab:issues': `<p class="muted">shop / orders › Issues</p><h1>Issues</h1>
<div data-hl="issue_list">
<div class="box"><b>${GUIDE}</b><p class="muted">#129 · Open</p></div>
<div class="box"><b>${EXPORT}</b><p class="muted">#128 · Open</p><span class="badge">finance</span></div>
</div>`,
      'gitlab:issue': `<p class="muted">shop / orders › Issues › #128</p><h1>${EXPORT}</h1>
<p><span class="badge ok">Open</span> <span class="badge">finance</span></p>
<div data-hl="issue_requirement">
${issueBody.slice(0, -2).map((line) => `<p>${line}</p>`).join('')}
<h2>Acceptance Criteria</h2><p>☐ ${AC}</p>
</div>`,
    },
    steps: [
      { title: 'Split the PRD', target: 'chatbox', open: PRD, input: planPrompt,
        text: 'Ask Copilot to turn the approved PRD into tickets. Point it to #128 so it can check what work is already on the list.',
        more: 'Copilot reads the PRD, looks at the code and checks the GitLab project. If the PRD or project is missing, or the scope clashes with what it finds, clear that up before it goes on.' },
      { title: 'Read the list', target: 'ticket_list', open: HANDOFF, add: [PLANNING, ANALYSIS, PLAN, HANDOFF],
        chat: [
          ['you', planPrompt],
          ['tool', 'Read the approved PRD and checked the existing issue, project settings and code.'],
          ['tool', 'Wrote <code>planning-log.md</code>, <code>artifact-analysis.md</code>, <code>issues-plan.md</code> and <code>handoff.md</code>.'],
          ['bot', `<div class="caution"><b>Note</b> ${notice}</div>`],
          ['bot', 'Add FR-001 to #128 and create a separate ticket for the Finance guide. Please review the handoff.'],
        ],
        text: 'The <b>handoff</b> lists what Copilot would change in GitLab. Check that #128 keeps the export work and the guide gets its own ticket.',
        more: 'Read the planned creates, updates and any links. Clear up anything marked <code>needs_review</code>, such as a field or parent ticket Copilot could not verify. Planning leaves GitLab unchanged.' },
      { title: 'You approve this', target: 'chatbox', open: HANDOFF, input: listApproval,
        text: 'When the list is right, mark your review in the handoff and type your approval. Nothing has been written to GitLab yet.',
        more: 'Only a person marks the Human Review box, and Copilot checks it before it writes anything. Leave the boxes under Planned operations for the run.' },
      { title: 'See the dry run and approve the writes', target: 'write_preview', open: DRY_RUN, add: [DRY_RUN], input: writeApproval,
        chat: [
          ['you', listApproval],
          ['you', runPrompt],
          ['tool', `Verified the human review and checked the GitLab sign-in, write access and issue destination at <code>${PROJECT}</code>.`],
          ['tool', 'Saved the exact changes and their order in <code>handoff-dryrun.md</code>.'],
          ['bot', 'Please confirm these GitLab changes, including creation of the guide issue.'],
        ],
        text: 'Read the preview in order and check the GitLab address and project. Then give a separate go-ahead for the changes you see here.',
        more: 'Your request used <code>mode=execute run</code>, which applies the reviewed list but shows the dry run first. A dry run is a rehearsal. Copilot stops if a required review is open, it cannot write to the project, a ticket belongs elsewhere or a reference cannot be resolved.' },
      { title: 'Issues in GitLab', target: 'issue_list', open: 'gitlab:issues', add: [LOG],
        chat: [
          ['you', writeApproval],
          ['tool', 'Created #129, checked it in GitLab and saved its issue number in <code>handoff-logs.md</code>.'],
          ['tool', 'Updated #128, checked the saved description and logged the result.'],
        ],
        text: 'GitLab now shows the guide as <b>#129</b> and keeps the export work in <b>#128</b>.',
        more: 'Copilot checks each live change and logs it before moving on. If the run is interrupted before a create is logged, it checks GitLab for the ticket before trying again.' },
      { title: '#128 now carries FR-001', target: 'issue_requirement', open: 'gitlab:issue',
        text: 'Open #128 and check that <b>FR-001</b> and <b>AC-001</b> match the approved PRD.',
        more: 'The ticket carries the acceptance check and the limits from the PRD in its description. The BRD and PRD files are still in your workspace.' },
      { title: 'Commit the BRD and PRD', target: 'scm', open: PRD, side: 'scm', scm: [['A', BRD], ['A', PRD]], link: commitLink,
        chat: [
          ['you', commitPrompt],
          ['bot', `Which whole files should I stage for the commit?<br><code>${BRD}</code><br><code>${PRD}</code><br>The ticket planning files are also available.`],
          ['you', `Stage only <code>${BRD}</code> and <code>${PRD}</code>.`],
          ['bot', `Confirm this exact staged set:<br><code>A ${BRD}</code><br><code>A ${PRD}</code>`],
          ['you', 'Yes, commit exactly those files.'],
          ['bot', 'Commit created successfully with the following message:<br><code>docs(project-planning): add approved FR-001 requirements for #128</code><br><br>📝 - Generated by Copilot'],
        ],
        text: 'A <b>commit</b> saves a set of changes in Git. Choose the BRD and PRD, then confirm the exact set Copilot has staged, or set aside for the commit.',
        more: 'Source Control shows the set at confirmation. <code>A</code> means a new file. If you reject the set or it differs from what you chose, Copilot undoes only what it just staged and stops. The commit is local. Nothing is pushed to GitLab or merged.' },
    ],
  };
});
