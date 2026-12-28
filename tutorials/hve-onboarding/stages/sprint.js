// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const EXPORT = 'Export monthly orders as CSV';
  const GUIDE = 'Write the export guide for Finance';
  const GROOM_LOG = '.copilot-tracking/github-issues/backlog/orders-csv-37/planning-log.md';
  const TRACK = '.copilot-tracking/gitlab-issues/sprint/january-11';
  const PLAN = `${TRACK}/sprint-plan.md`;
  const LOG = `${TRACK}/planning-log.md`;
  const groomPrompt = '/hve-core:backlog mode=groom platform=github Assess orders CSV issue #37 in demo/orders-sample for missing acceptance criteria. Advice only.';
  const sprintPrompt = '/hve-core:backlog mode=plan sprint platform=gitlab Check next milestone capacity, dependencies and gaps for orders CSV export #128.';

  return {
    id: 'sprint', label: 'Grooming and sprint plan', role: 'Business', branch: 'main',
    theory: {
      title: 'Get work ready before you schedule it',
      text: [
        'An open ticket can make a good idea look ready before anyone knows how to check it. **Grooming** means reading the ticket and the evidence, then suggesting what to clarify. Copilot’s backlog skill, its set of steps for managing tickets, does this only on GitHub, another site for code and tickets like GitLab.',
        'A **sprint** is a short work period. GitLab uses a **milestone** to group tickets for it. Copilot can show what is already planned, what work depends on other tickets, and what might fit. You decide what to schedule.',
      ],
      flow: ['Open issues', ['Grooming', 'Sprint plan'], 'You decide'],
    },
    links: [['backlog skill', 'docs/reference/skills/backlog.md'], ['Technical Program Manager guide', 'docs/hve-guide/roles/tpm.md']],
    fork: 'Sprint planning for GitLab is our addition to the standard HVE Core.',
    files: ['README.md'],
    docs: {
      'README.md': '# Orders\nThe internal web shop for orders.\n## Planning\n- GitLab project: `gitlab.example.com/shop/orders`',
      [GROOM_LOG]: `# GitHub grooming
- Scope: open issue #37 in demo/orders-sample
- Status: Deferred
- Similarity and disposition: Uncertain
- Evidence gap: the issue says “Export orders as CSV” but gives no way to tell which orders should be in the file.
- Advice: ask the author which orders belong in the download and add an example of a file that would pass.
`,
      [LOG]: `# Sprint planning log
- Date: 2027-01-07
- Read access verified through \`glab\` for \`gitlab.example.com/shop/orders\`.
- Current milestone: January 4, 2027-01-04 to 2027-01-08.
- Target milestone: January 11, 2027-01-11 to 2027-01-15. Selected as the next milestone.
- Assigned: #128 ${EXPORT}, label \`finance\`.
- No milestone: #129 ${GUIDE}.
- GitLab issue weight is unavailable in this project. Report issue counts.
- #129 links to #128. The guide needs the finished download steps.
`,
      [PLAN]: `# Sprint Plan - January 11
- **Project**: \`gitlab.example.com/shop/orders\`
- **Milestone**: January 11
- **Dates**: 2027-01-11 to 2027-01-15
- **Date generated**: 2027-01-07
{recommendation}
## Recommendation
- Keep #128, ${EXPORT}, in the milestone. It covers FR-001 for the Finance analyst.
- First candidate: #129, ${GUIDE}. Consider it if capacity allows. Check the guide once the export is ready to try.
{/}
## Capacity
> This GitLab project has no weight field for effort estimates. Issue counts show the planned load.
| Measure | Value |
| Issues in milestone | 1 |
| Capacity | To be supplied |
| Utilization | Unknown |
## Coverage and gaps
- The milestone covers the \`finance\` export. The guide sits outside the milestone.
- Supply the approved product requirements document to check for requirements with no ticket in this milestone.
## Dependencies
- #129 links to #128. Check the guide against the working export before calling it done.
`,
      'gitlab:issues': `<p class="muted">shop / orders › Issues</p><h1>Issues</h1>
<div data-hl="issue_list">
<div class="box"><b>${GUIDE}</b><p class="muted">#129 · Open</p></div>
<div class="box"><b>${EXPORT}</b><p class="muted">#128 · Open</p><span class="badge">finance</span></div>
</div>`,
    },
    steps: [
      { title: 'Groom an issue', target: 'chatbox', open: 'README.md', input: groomPrompt,
        text: 'Grooming works on GitHub only. Ask for advice on the separate GitHub issue #37.',
        more: 'Acceptance criteria are the checks that show a ticket is done. Name the GitHub repository and issue so Copilot can look for evidence in the right place. If it cannot identify the issue or find the evidence it needs, it stops the assessment.' },
      { title: 'Ask for a sprint plan', target: 'chatbox', open: 'README.md', input: sprintPrompt, add: [GROOM_LOG],
        chat: [
          ['you', groomPrompt],
          ['bot', 'I deferred GitHub issue <code>demo/orders-sample#37</code>. The request gives no way to tell which orders belong in the file. Ask the author to give an example of a download that would pass.'],
          ['tool', `Saved the advice in <code>${GROOM_LOG}</code>.`],
        ],
        text: 'Switch to GitLab and ask what fits in the next milestone for #128.',
        more: 'Copilot resolves the project and milestone before it compares tickets already in the milestone with tickets that have no milestone.' },
      { title: 'Read the plan', target: 'recommendation', open: PLAN, add: [LOG, PLAN],
        chat: [
          ['you', sprintPrompt],
          ['tool', 'Read the January 11 milestone and open issues in <code>gitlab.example.com/shop/orders</code>.'],
          ['tool', `Saved <code>${LOG}</code> and <code>${PLAN}</code>.`],
          ['bot', '#128 is already in January 11. Consider #129 if there is room, and check the guide once the export works. How much work can you take on in this period?'],
        ],
        text: 'Read <code>sprint-plan.md</code> to see what is planned and what might fit. The guide needs the export to be ready before Finance can check the steps.',
        more: 'GitLab weight is a size estimate where the license supports it. Here the plan uses issue counts and leaves room in the schedule as an open question. The planning log records what Copilot read.' },
      { title: 'The tracker is unchanged', target: 'issue_list', open: 'gitlab:issues',
        text: 'Check the same issues in GitLab. You decide whether to schedule the guide.',
        more: 'The sprint workflow saves advice in local files and leaves tickets and milestones as they were. A later request to change GitLab goes through the backlog execution review and confirmation steps.' },
    ],
  };
});
