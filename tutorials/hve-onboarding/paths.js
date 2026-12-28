// cspell:ignore devpod
// Documentation base address and the chapters of each path. `+` marks a chapter that only Full shows.
window.DOCS_BASE = 'https://microsoft.github.io/hve-core/';
window.PATHS = {
  shared: ['what', 'devpod', 'understand', '+hve-setup', '+instructions', '+documentation'],
  roles: {
    business: { label: 'Business', about: 'Turn a request into requirements and tickets.',
      chapters: ['research', '+intake', '+ux-frame', '+dt', 'brd', 'prd', '+risk', 'tickets', '+sprint', '+report'] },
    engineer: { label: 'Engineer', about: 'Build a ticket and get it merged.',
      chapters: ['plan', 'canvas', 'implement', 'review', '+code-review', 'mr', '+full-rpi', '+hve-builder'] },
    'tech-lead': { label: 'Tech lead', about: 'Decide the design and review the work.',
      chapters: ['adr', '+diagrams', 'code-review', '+review', '+hve-builder', '+doc-drift'] },
    ux: { label: 'UX designer', about: 'Frame the need, sketch it, and hand it off.',
      chapters: ['ux-frame', '+dt', 'ux-sketch', '+critique', 'ux-handoff', '+a11y'] },
    tester: { label: 'Tester', about: 'Make criteria testable and report findings.',
      chapters: ['criteria', 'review', 'findings', '+code-review', '+a11y', '+test-tasks'] },
  },
};
