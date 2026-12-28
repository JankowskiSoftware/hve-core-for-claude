// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const GUIDE = 'docs/orders-export-guide.md';
  const SESSION = '.copilot-tracking/documentation/2027-01-12-session.md';
  const prompt = '/hve-core:documentation mode=validate Check only the attached orders CSV export guide for #128 (FR-001). Focus on accessible tables and links. Validation only, no fixes.';

  return {
    id: 'documentation', label: 'Check documentation', role: 'Everyone', branch: 'main',
    theory: {
      title: 'Check a draft guide',
      text: [
        'Finance needs a guide it can follow when downloading orders. A check can catch unclear instructions, broken links, and sample data that looks real.',
        'Choose validation mode and name the page to check. HVE Core runs checks available in your workspace and flags anything that needs a specialist.',
        'Keep the session record to see what ran and what still needs checking. Use the findings to decide what to fix in the draft.',
      ],
      flow: ['Mode', 'Scope', 'Local checks', 'Session record'],
    },
    links: [['Documentation skill', 'docs/reference/skills/documentation.md']],
    files: [GUIDE],
    docs: {
      [GUIDE]: {
        code: `# Export monthly orders for Finance

Choose a month on the Orders page.
{download}
Click the green button to download the CSV.
{/}

Open the file in Excel. The export leaves out cancelled orders.
For help, see [here](orders-export-help.md).

## Sample CSV

date,customer,total
2027-03-08,alex.morgan@example.com,42.00`.split('\n').map((line) => ['', line]),
      },
      [SESSION]: `# Documentation validation

- Mode: validate
- Scope: \`docs/orders-export-guide.md\` (#129, FR-001)

{local_checks}
## Local checks
- Accessibility: replace “here” with a descriptive link label.
- Accessibility: say “Download” instead of relying on green.
- Links: fix the missing \`orders-export-help.md\` target.
- Tables: no Markdown tables in the guide.
- Sensitive content: use a fictional customer name in place of the sample email.
- Responsible AI: no AI-related content in scope.
{/}

## CI evidence
- Documentation CI: Pending CI
- Browser accessibility checks: Skipped

Guide unchanged.`,
    },
    steps: [
      {
        title: 'A draft guide', open: GUIDE, target: 'download',
        text: 'Read the draft instruction for downloading the CSV. How would you find the button if you couldn’t see its colour?',
        more: 'Issue #129 asks for a guide Finance can use to export monthly orders. Clear control names help readers match each instruction to the page.',
      },
      {
        title: 'Ask for validation', open: GUIDE, target: 'chatbox',
        input: prompt,
        text: 'Look at the mode, attached guide, and focus in the prompt.',
        more: 'Attach <code>docs/orders-export-guide.md</code> in Copilot Chat. With the mode and scope supplied, the skill starts the checks and leaves the draft unchanged.',
      },
      {
        title: 'Read the findings', open: GUIDE, target: 'findings',
        chat: [
          ['you', prompt],
          ['bot', '<div data-hl="findings"><b>Local findings</b><br>' +
            'Links: rename “here” and fix the missing help page.<br>' +
            'Accessibility: name the Download button.<br>' +
            'Sample: use a fictional name instead of an email.</div>'],
        ],
        text: 'Read the local findings and compare them with the guide.',
        more: 'The accessibility check looks for instructions people can follow without relying on colour. The sample address is made up, but a fictional customer name matches the column and avoids an address that looks personal.',
      },
      {
        title: 'The session record', open: SESSION, target: 'local_checks', add: [SESSION],
        chat: [['bot', 'Saved <u>2027-01-12-session.md</u>.<br>Docs CI pending. Browser checks skipped.']],
        text: 'Read the local results in the session record and look below them for the separate CI status.',
        more: 'CI runs automated checks on the Git server. Validation stops after saving the record for you to use when you edit the guide.',
      },
    ],
  };
});
