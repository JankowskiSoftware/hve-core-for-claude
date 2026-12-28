// cspell:ignore chatbox glbtn
// All content is made up.
(window.STAGES ||= []).push(() => {
  const CODE = 'src/Orders/OrderExport.cs';
  const changed = [['A', CODE], ['M', 'src/Orders/OrdersPage.razor'], ['A', 'tests/OrderExportTests.cs']];

  return {
    id: 'mr', label: 'Merge request', role: 'Developer', branch: 'feature/128-orders-csv',
    theory: {
      title: 'Three separate asks',
      text: ['**Commit**, **push**, and **merge request** are separate asks. A teammate merges.'],
      flow: ['Commit', 'Push', 'Merge request', 'A teammate merges'],
      back: 'changes requested',
    },
    links: [['git-workflow skill', 'docs/reference/skills/git-workflow.md'], ['Engineer guide', 'docs/hve-guide/roles/engineer.md']],
    files: [CODE, 'src/Orders/OrdersPage.razor', 'tests/OrderExportTests.cs', 'README.md'],
    newFiles: [CODE, 'tests/OrderExportTests.cs'],
    docs: {
      [CODE]: { code: [['add', 'public async Task WriteCsv(Month month, Stream output)'], ['add', '{'],
        ['add', '    var orders = await repo.ForMonth(month);'], ['add', '    orders = orders.Where(o => !o.Cancelled);  // FR-001'], ['add', '    …'], ['add', '}']] },
      'gitlab:mr': `<p class="muted">shop / orders › Merge requests › !42</p><h1>feat(orders): export monthly orders as CSV</h1>
<p><span class="badge ok">Open</span> <code>feature/128-orders-csv</code> → <code>main</code></p>
<div data-hl="desc"><p>Finance can download one month of orders from the Orders page. Cancelled orders are not included (FR-001).</p><p>Closes #128</p></div>
<div class="box"><span class="badge ok">✓</span> Pipeline passed</div>
<div class="box" data-hl="merge"><button class="glbtn" disabled>Approve</button> <button class="glbtn blue" disabled>Merge</button> <span class="muted">Waiting for a teammate</span></div>`,
    },
    steps: [
      { title: 'See what you will send', target: 'scm', side: 'scm', open: CODE, scm: changed,
        text: '<b>Source Control</b> lists every changed file. Check that nothing else slipped in.',
        more: '<code>A</code> is a new file, <code>M</code> a changed one.' },
      { title: 'Commit and push', target: 'chatbox', side: 'scm', open: CODE, scm: changed, input: '/git-workflow mode=commit and push this branch',
        text: 'Ask Copilot to commit and push. A merge request needs the branch on GitLab.',
        more: 'Opening a merge request does not push the branch for you.' },
      { title: 'Open the merge request', target: 'created', side: 'scm', open: CODE, scm: [],
        chat: [['you', '<code>/git-workflow mode=commit</code> and push this branch'], ['tool', 'Ran <code>git commit</code> and <code>git push</code>'],
          ['you', '<code>/git-workflow mode=gitlab</code> open a merge request'], ['bot', 'Title: <b>feat(orders): export monthly orders as CSV</b>. Create it?'],
          ['you', 'Yes.'], ['bot', '<span data-hl="created">Created <u>!42</u>.</span>']],
        text: 'Copilot drafts it and <b>asks before creating</b>.',
        more: 'HVE Core can create, update and comment on merge requests.' },
      { title: 'Read it in GitLab', target: 'desc', open: 'gitlab:mr',
        text: 'The description says in plain words what was built. Business people can read it too.',
        more: '<code>Closes #128</code> closes the issue when the request is merged.' },
      { title: 'A teammate merges', target: 'merge', open: 'gitlab:mr',
        text: 'A person reviews, approves and merges. <b>Copilot cannot.</b>',
        more: 'If they ask for changes, go back to the chat and repeat: change, commit, push.' },
    ],
  };
});
