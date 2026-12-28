// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const README = 'README.md';
  const IGNORE = '.gitignore';
  const EXISTING = '.github/instructions/writing-style.instructions.md';
  const INSTALL = ['Install HVE Core', 'docs/getting-started/install.md'];
  const prompt = '/hve-core:hve-setup Help me copy HVE Core into the orders repository for #128 from an existing clone and ignore local workflow records. Skip MCP.';
  const preview = 'Every agent, instruction and skill in <code>plugin.json</code>, such as <code>rpi</code>, <code>code-review</code> and <code>hve-builder</code>.';

  return {
    id: 'hve-setup', label: 'Set up a repository', role: 'Developer', branch: 'main',
    theory: {
      title: 'Keep HVE Core with your code',
      text: [
        'Copy HVE Core into the orders repository so it carries the skills everyone uses. Your team can review changes to those skills in Git just like changes to code.',
        'Setup checks what is already installed and reads the list of components from your HVE Core clone. It waits for your approval and your decision about any matching files before it writes anything.',
        'Copilot reads the copies in `.github/`. The repository also keeps a record of what setup installed so it can check for updates later.',
      ],
      flow: ['Detect', 'Choose components', 'You approve', 'Files in `.github/`'],
    },
    links: [['hve-setup skill', 'docs/reference/skills/hve-setup.md'], INSTALL],
    files: [README, EXISTING, 'src/Orders/OrderEndpoints.cs'],
    docs: {
      [README]: '# Orders\nThe internal web shop for orders.',
      [IGNORE]: { code: [
        ['', '# HVE-Core AI workflow artifacts (local only)'],
        ['', '{ignore}'],
        ['', '.copilot-tracking/'],
        ['', '{/}'],
      ] },
    },
    steps: [
      { title: 'Start the setup', target: 'chatbox', open: README, input: prompt,
        text: 'Start <code>hve-setup</code> from Copilot Chat in the orders workspace.',
        more: 'Setup asks before checking the workspace for earlier installs. Tell it if you already use an HVE Core plugin or extension.' },
      { title: 'Choose “Copy into This Repository”', target: 'route', open: README, link: INSTALL,
        chat: [
          ['you', '<code>/hve-core:hve-setup</code> …'],
          ['bot', '<b>HVE-Core Setup</b><br>I’ll check how HVE Core is installed. Proceed?'],
          ['you', 'Yes. I use the hve-core plugin.'],
          ['bot', 'It is active here. Keep it or replace it?'],
          ['you', 'Replace it.'],
          ['bot', 'Choose how to install HVE Core. Use one route at a time.<br>1. Plugin (recommended)<br>2. Team Default<br><b data-hl="route">3. Copy into This Repository</b><br>4. VS Code Extension<br>5. Clone'],
          ['you', '3'],
          ['bot', '<div class="caution">Use PowerShell 7+ or Bash 5 with <code>jq</code>.</div><br>Which shell would you prefer? (powershell/bash)'],
          ['you', 'Bash.'],
          ['tool', 'Git, Bash 5 and jq are available.'],
          ['bot', 'Do you already have an HVE Core clone? If so, where is it?'],
          ['you', 'Yes, at <code>../hve-core</code>.'],
          ['tool', 'HVE Core source ready at <code>../hve-core</code>.'],
        ],
        text: 'Choose option 3 and give the path to the existing clone.',
        more: 'Setup checks that the clone is usable before copying. Disable the previous plugin route in this workspace before using the copies.' },
      { title: 'Settle collisions and approve', target: 'collision', open: README,
        chat: [
          ['bot', '<b>Component Installation</b><br>1. Install every component declared by the HVE Core plugin<br>2. Skip component installation'],
          ['you', '1'],
          ['tool', 'The clone’s origin matches <code>microsoft/hve-core</code>.'],
          ['bot', `<b>Components to install</b><br>${preview}<br><br>Proceed with installation? (yes/no)`],
          ['you', 'Yes.'],
          ['bot', '<div class="caution" data-hl="collision"><b>Existing Components Detected</b><br><u>writing-style.instructions.md</u> already exists in <code>.github/instructions/</code>.<br>[O] Overwrite<br>[K] Keep existing<br>[C] Compare<br>[OA] Overwrite all<br>[KA] Keep all existing</div>'],
          ['you', 'K. Keep the orders repository’s writing rules.'],
        ],
        text: 'Review the component list and approve it. Keep the existing writing rules when setup asks about the matching file.',
        more: 'Choose Compare if you want to see the file differences before deciding. If you say no to the component list, setup returns to component selection.' },
      { title: 'See what was added', target: 'ignore', open: IGNORE,
        add: [IGNORE, '.hve-tracking.json', '.github/agents/evidence-collector.agent.md',
          '.github/instructions/copilot-tracking.instructions.md', '.github/skills/rpi/SKILL.md'],
        chat: [
          ['tool', 'Copied approved components into <code>.github/</code> and created <u>.hve-tracking.json</u> for upgrades.'],
          ['bot', 'Would you like to add <code>.copilot-tracking/</code> to your <u>.gitignore</u>? (yes/no)'],
          ['you', 'Yes.'],
          ['tool', 'Added <code>.copilot-tracking/</code> to <u>.gitignore</u>.'],
          ['bot', '<b>MCP Server Configuration (Optional)</b><br>MCP connects Copilot to services such as documentation search and Figma.<br>Copilot already includes a GitHub MCP server.' +
            '<div class="caution">Jira uses environment variables. Ask Copilot Chat to set up Jira credentials through the backlog skill.</div><br>Would you like to configure MCP servers? (yes/no)'],
          ['you', 'No.'],
        ],
        text: 'Find the new ignore rule. It keeps local plans and research notes out of Git.',
        more: 'The explorer shows examples of the copied agents, skills and instructions. <code>.hve-tracking.json</code> records the files for upgrades.' },
      { title: 'Reload and check', target: 'skillCheck', open: IGNORE, input: '/', link: INSTALL,
        chat: [
          ['bot', 'Run <b>Developer: Reload Window</b>. Open Chat and check that its title starts with <b>Copilot</b>. Type <code>/</code> to check for <code>/rpi</code>.'],
          ['you', '<span data-hl="skillCheck">Copilot is in the title and <code>/rpi</code> appears.</span>'],
        ],
        text: 'After reloading, look for <code>/rpi</code> in Copilot’s slash menu.',
        more: 'In a repository with copied skills, type their names without the <code>hve-core:</code> prefix. Helper agents appear when a skill calls them.' },
    ],
  };
});
