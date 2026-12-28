(window.STAGES ||= []).push(() => {
  const branch = 'feature/128-orders-csv';
  const guide = 'docs/orders-export-guide.md';
  const source = 'src/Orders/OrderExport.cs';
  const session = '.copilot-tracking/documentation/2027-01-12-session.md';
  const prompt = '/hve-core:documentation mode=drift Compare ' + guide + ' with changes in ' +
    source + ' on ' + branch + '. Check column order, quoting, and cancelled orders for FR-001.';
  const suggestions = [
    'Replace `customer,date,total` with `date,customer,total`.',
    'Explain that fields with commas or quotes are wrapped in double quotes, and embedded double quotes are doubled.',
    'State that cancelled orders are excluded from the selected month’s export.',
  ];
  const example = '2027-03-15,"Example, ""North""",42.50';

  return {
    id: 'doc-drift', label: 'Documentation drift', role: 'Tech lead', branch,
    theory: {
      title: 'Find what the guide missed',
      text: [
        'A stale CSV example can lead someone to import the right file into the wrong columns. Missing rules for quotes or cancelled orders can also make a valid export look wrong.',
        'Use `/hve-core:documentation mode=drift` to compare a code change with the guide people use. Copilot suggests edits and saves them in a session record for later review.',
      ],
      flow: ['Changed files', 'Related pages', 'Stale or missing text', 'Suggestions'],
    },
    links: [['Documentation skill', 'docs/reference/skills/documentation.md']],
    files: [guide, source],
    docs: {
      [guide]: [
        '# Orders CSV export',
        'Choose a month on the Orders page and select **Download**.',
        '{old_header}',
        'The CSV columns are `customer,date,total`.',
        '{/}',
      ].join('\n'),
      [source]: { code: [
        ['', '// Excerpt from OrderExport.cs'],
        ['', 'public async Task WriteCsv(Month month, Stream output)'],
        ['', '{'],
        ['add', '    await WriteHeader(output, "date,customer,total");'],
        ['', '    var orders = await repo.ForMonth(month);'],
        ['', '    // FR-001, AC-001'],
        ['add', '    foreach (var order in orders.Where(o => !o.Cancelled))'],
        ['add', '        await WriteRow(output, order.Date,'],
        ['add', '            QuoteCsv(KeepAsText(order.Customer)), order.Total);'],
        ['', '}'],
        ['', ''],
        ['add', 'private static string QuoteCsv(string value)'],
        ['add', '{'],
        ['add', `    if (value.Contains(',') || value.Contains('"'))`],
        ['add', `        return "\\"" + value.Replace("\\"", "\\"\\"") + "\\"";`],
        ['add', '    return value;'],
        ['add', '}'],
        ['add', ''],
        ['add', 'private static string KeepAsText(string value) =>'],
        ['add', `    value is ['=' or '+' or '-' or '@', ..] ? "'" + value : value;`],
      ] },
      [session]: [
        '# Documentation drift',
        '2027-01-12 · `feature/128-orders-csv`',
        'Compared `OrderExport.cs` with `orders-export-guide.md` for FR-001.',
        '{record}',
        '## Suggested edits',
        ...suggestions.map((item) => '- ' + item),
        'Example row: `' + example + '`',
        '{/}',
      ].join('\n'),
    },
    steps: [
      { title: 'The guide as it is', open: guide, target: 'old_header',
        text: 'Start with the guide Finance reads before importing the CSV.',
        more: 'It lists the customer first and omits the rules for quoting fields and excluding cancelled orders.' },
      { title: 'Ask for drift', open: guide, target: 'chatbox', input: prompt,
        text: 'Use <code>mode=drift</code> and name the branch, source file, and guide.',
        more: 'The explicit mode skips the mode picker and scopes the comparison to this change.' },
      { title: 'Read the suggestions', open: source, target: 'suggestions',
        chat: [
          ['you', prompt],
          ['bot', '<div data-hl="suggestions"><b>Suggested edits to orders-export-guide.md</b><ul>' +
            suggestions.map((item) => '<li>' + item.replace(/`([^`]+)`/g, '<code>$1</code>') + '</li>').join('') +
            '</ul><pre style="white-space:pre-wrap">' + example + '</pre></div>'],
        ],
        text: 'Check the proposed wording against the header, quoting helper, and filter in the diff.',
        more: 'The example shows one customer value that contains both a comma and quotes.' },
      { title: 'The session record', open: session, target: 'record', add: [session], newFiles: [session],
        chat: [['tool', 'Saved <b>2027-01-12-session.md</b>']],
        text: 'The session file keeps the suggested edits with the branch and files they came from.',
        more: 'Drift mode stops after reporting. The guide stays as shown in the first step.' },
    ],
  };
});
