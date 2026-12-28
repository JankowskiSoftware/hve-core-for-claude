// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const CONFIG = 'engagement.yaml';
  const SESSION = '.working/2027-01-15-weekly-standard';
  const FINDINGS = `${SESSION}/research/workiq-findings.md`;
  const COVERAGE = `${SESSION}/research/coverage.md`;
  const DRAFT = `${SESSION}/synthesis/draft.md`;
  const REPORT = 'reports/2027-01-15-orders-export.md';
  const prompt = '/hve-core:engagement-reporting mode=report Draft an internal weekly-standard Markdown report for this week on orders CSV export #128 and FR-001. No distribution.';
  const consent = 'Yes, use 2027-01-11 to 2027-01-15 and the internal audience in the settings. I authorize WorkIQ to read the shared orders export records. I accept the WorkIQ terms if required.';
  const approval = 'I approve this draft. Save it under reports/ for internal use.';
  const heading = `# Finance - Orders export | ISE Engagement Status: Week 2
Friday, January 15 | Status: At Risk

## Project Description
FR-001 gives the Finance analyst a monthly CSV download. BG-001: reporting from 4 hours to 10 minutes by June.

## Risks / Blockers
| Severity | Risk | Impact | Help Needed / Ask | ETA |
| Medium | NFR-001 open | Large months not streamed | Developer: stream rows | Unknown |
| Medium | RV-002 open | Empty-month message untested | Developer: add test | Unknown |

## Weekly Summary
`;
  const summary = '- Merge request !42 for #128 opened on 2027-01-12 and is still open for review';
  const rest = `

## Last Week
- Finance approved the Product Requirements Document on 2027-01-06. AC-001 calls for a March download with March orders only and no cancelled orders
- #128 was updated on 2027-01-07 to carry FR-001 and AC-001 into development

## Next Steps
- Developer to fix how the export handles large months and add the empty-month page test before review continues
- Check that the download still opens directly in Excel as required by CON-001

## Resources
- Export request #128: \`https://gitlab.example.com/shop/orders/-/issues/128\`
- Merge request !42: \`https://gitlab.example.com/shop/orders/-/merge_requests/42\`

---
[Microsoft Privacy Statement](https://privacy.microsoft.com/PrivacyStatement)
Microsoft Corporation, One Microsoft Way, Redmond, WA 98052
`;

  return {
    id: 'report', label: 'Status report', role: 'Business', branch: 'main',
    theory: {
      title: 'A status report you can stand behind',
      text: [
        'Finance needs to know what moved and what still needs work. An open request to merge the code shows progress. Finance still needs the checks to pass before it can count on the export.',
        'Choose what Copilot may read. It keeps notes that show where each claim came from, then gives you a draft to check. You approve the wording before Copilot saves the report.',
      ],
      flow: ['Allowed sources', 'Research files', 'Draft', 'You approve', 'reports/'],
    },
    links: [['engagement-reporting skill', 'docs/reference/skills/engagement-reporting.md']],
    files: ['.gitignore', CONFIG],
    docs: {
      '.gitignore': `{ignoreRules}
/.working/
/reports/
/transcripts/
/engagement.yaml
{/}`,
      [CONFIG]: `engagement:
  name: Orders export
  customer: Finance
  start_date: "2027-01-04"
  description: Export monthly orders as CSV for Finance.
stakeholders:
  microsoft:
    - { name: Business analyst, email: business.analyst@example.com, role: Business analyst }
  customer:
    - { name: Finance lead, email: finance.lead@example.com, role: Finance lead }
reports:
  weekly:
    template: weekly-standard
    audience: Internal Finance lead and business analyst
    research_depth: standard
    council: false
distribution:
  outlook_draft:
    enabled: false`,
      [FINDINGS]: `# WorkIQ findings
- **W-01** | Shared review record for !42 | 2027-01-12 | High confidence. !42 opened for #128 and remained open at the 2027-01-15 status check.
- **W-02** | Code review for !42 | 2027-01-12 | High confidence. The export loads the full month before it starts writing. NFR-001 remains open.
- **W-03** | Test review for #128 | 2027-01-12 | High confidence. RV-002 remains open. The empty-month file test does not check the message on the Orders page.
- **W-04** | Approved product requirements and ticket record shared for the weekly update | 2027-01-15 | High confidence. The 2027-01-06 approval covers FR-001 and AC-001. It sets BG-001, CON-001 and NFR-001. The ticket record shows #128 updated on 2027-01-07.
`,
      [COVERAGE]: `# Coverage
- Period: 2027-01-11 to 2027-01-15
- WorkIQ shared orders export records: complete for this report
- Board connection and local transcripts: not configured
- Weekly progress and open risks: W-01, W-02 and W-03
- Prior-period context and goal: W-04
- Open findings inform the next steps. Completion dates remain unknown.
`,
      [DRAFT]: `${heading}{claimToCheck}
${summary}
{/}${rest}
## Claim notes for review
- Weekly Summary → W-01 → shared review record for !42
- Risks and next steps → W-02 and W-03 → code and test reviews
- Goal, prior week and Excel check → W-04 → approved requirements and ticket record
`,
      [REPORT]: heading + summary + rest,
    },
    steps: [
      { title: 'Protect the folders', target: 'ignoreRules', open: '.gitignore',
        text: 'Keep report notes and source files out of shared Git changes. The <code>.gitignore</code> rules cover the work folder, final reports, transcripts and settings.',
        more: '<code>engagement.yaml</code> is the settings file for the work, the people and the audience. Before writing, Copilot checks that the ignore rules actually apply, including whether Git already tracks those paths. If protection is missing, it stops with <code>Needs ignore protection</code>. Use paths inside this workspace.' },
      { title: 'Ask for the report', target: 'chatbox', open: CONFIG, input: prompt,
        text: 'Ask for the standard weekly report on #128 and FR-001, the requirement for a monthly orders download.',
        more: '<code>mode=report</code> starts the workflow. Markdown is the plain-text format used for the draft. Copilot checks the audience, format and dates with you. Fill in missing engagement or stakeholder settings before it continues.' },
      { title: 'Read the notice and allow sources', target: 'sourceNotice', open: CONFIG, input: consent,
        chat: [
          ['you', prompt],
          ['bot', 'I checked the settings and ignore rules. Confirm an internal weekly-standard Markdown report for 2027-01-11 to 2027-01-15, dated 2027-01-15.'],
          ['bot', '<div class="caution" data-hl="sourceNotice"><b>Data Sensitivity Notice</b>: This workflow can retrieve meeting transcripts, email, chat, calendar, board, and document content. Sources may contain customer confidential information, PII, or proprietary data…</div>'],
          ['bot', 'May I use WorkIQ to read the shared orders export records? If WorkIQ asks you to accept its terms, confirm that choice before I proceed.'],
        ],
        text: 'Read the notice before giving Copilot permission to look up records. WorkIQ provides access to shared work content.',
        more: 'Working files are saved on disk without encryption. Confirm which sources may be read and explicitly accept the WorkIQ terms if required. Copilot asks before going past its search limits or if it needs your help with a gap that could change the report.' },
      { title: 'Check each claim', target: 'claimToCheck', open: DRAFT, input: approval,
        add: [FINDINGS, COVERAGE, DRAFT],
        chat: [
          ['you', consent],
          ['tool', `Saved the source notes and coverage check under <code>${SESSION}/research/</code>`],
          ['bot', 'The draft is ready. !42 is still open. The page test and the large-month review finding are still open. Please check the draft and approve it before I save the report.'],
        ],
        text: 'Check that !42 is described as open for review. Follow the claim note to W-01, then to the shared review record.',
        more: 'A routine weekly review checks the facts and the report layout. Ask for a correction or give Copilot the missing evidence if a claim cannot be backed up. The draft stays in the work folder while you review it. Type your approval when the wording is ready.' },
      { title: 'You approve and it is saved', target: 'reportApproval', open: REPORT, add: [REPORT],
        chat: [
          ['you', `<span data-hl="reportApproval">${approval}</span>`],
          ['tool', `Saved <code>${REPORT}</code>`],
          ['bot', 'Saved the internal report for 2027-01-11 to 2027-01-15. Distribution skipped. The work folder still holds unencrypted notes. I can delete this reporting session if you separately confirm.'],
        ],
        text: 'Your approval lets Copilot save the report under <code>reports/</code>. It stays local.',
        more: 'Only you approve the report. The saved version leaves out the working notes. If you want to delete the private notes and draft, confirm that separately.' },
    ],
  };
});
