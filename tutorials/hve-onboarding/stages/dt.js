// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const page = 'src/Orders/OrdersPage.razor';
  const state = '.copilot-tracking/dt/orders/coaching-state.md';
  const guide = ['Design Thinking coach', 'docs/design-thinking/dt-coach.md'];
  const skill = ['Design Thinking skill', 'docs/reference/skills/design-thinking.md'];
  const prompt = '/hve-core:design-thinking mode=coach ' +
    'project-slug=orders method=1\n' +
    'For #128 FR-001, help us find out why the Finance analyst ' +
    'copies orders before we commit to CSV.';
  const caution = 'This agent is an assistive coaching tool only. … ' +
    'Validate all AI-generated assumptions, personas, themes, and insights ' +
    'against actual stakeholders before treating any Design Thinking artifact ' +
    'as a basis for product, design, or strategy commitments. ' +
    'Outputs from this tool do not constitute validated research findings ' +
    'or design approval.';
  const reply = 'I’m coordinating with Finance and the Orders team. ' +
    'The Finance analyst reports spending about 4 hours a month copying ' +
    'orders into a spreadsheet. We have 20 minutes to plan what to ask. ' +
    'We’ll regroup after the next monthly close.';

  return {
    id: 'dt', label: 'Design Thinking', role: 'UX designer', branch: 'main',
    theory: {
      title: 'Find the need behind the request',
      text: [
        'Finance asked for a CSV. First find out what the analyst does ' +
          'with the spreadsheet and where the time goes. That evidence ' +
          'helps you judge whether a download will solve the problem.',
        'The coach helps you scope and research the problem, explore ' +
          'solutions, then test and refine an implementation. You bring ' +
          'the evidence and decide when to move on or revisit earlier work.',
      ],
      flow: ['Problem\nMethods 1 to 3', 'Solution\nMethods 4 to 6',
        'Implementation\nMethods 7 to 9'],
      back: 'Revisit a method when new evidence changes the picture',
    },
    links: [guide, skill],
    files: [page],
    docs: {
      [page]: '@page "/orders"\n\n<h1>Orders</h1>\n\n<OrderList />',
      [state]: { code: `project:
  name: "Orders"
  slug: "orders"
  created: "2027-01-04"
  initial_request: "Export monthly orders as CSV"
  initial_classification: "frozen"
{dt_current}
current:
  method: 1
  space: "problem"
  phase: "Scope Planning"
  disclaimerShownAt: "2027-01-04T10:00:00Z"
{/}
methods_completed: []
transition_log:
  - from_method: null
    to_method: 1
    rationale: "Project initialized"
    date: "2027-01-04"
hint_calibration:
  level: 1
  pattern_notes: ""
session_log:
  - date: "2027-01-04"
    method: 1
    summary: "Plan the conversation with Finance"
artifacts: []`.split('\n').map((line) => ['', line]) },
    },
    steps: [
      {
        title: 'Start the coach', open: page, target: 'chatbox',
        input: prompt, link: skill,
        text: 'Start in Method 1, Scope Conversations, with the request ' +
          'and the question you want to explore.',
        more: '<code>mode=coach</code> works on the Orders project. ' +
          'The project slug identifies the state to create or resume.',
      },
      {
        title: 'Answer its question', open: page, target: 'dt_question',
        add: [state], input: reply,
        chat: [
          ['you', prompt.replace('\n', '<br>')],
          ['tool', 'Created <code>' + state + '</code>'],
          ['bot', '<div class="caution"><b>Caution</b> ' +
            caution + '</div>' +
            '<p data-hl="dt_question">What’s your role in this work, ' +
            'who does the reporting, and what do you already know ' +
            'about how they do it? What can we cover today, and when ' +
            'will the team regroup?</p>'],
        ],
        text: 'Tell the coach who does the work, what you’ve heard, ' +
          'and how much time you have.',
        more: 'Copilot creates the state file before showing the caution. ' +
          'The walkthrough shows an excerpt of the caution.',
      },
      {
        title: 'It keeps state', open: state, target: 'dt_current',
        chat: [
          ['you', reply],
          ['bot', 'Let’s start Scope Planning. Which part of the monthly ' +
            'close would you ask the analyst to walk you through?'],
        ],
        text: 'The state file records where you are and when the ' +
          'caution was shown.',
        more: 'On resume, use the same slug. The coach reads the state, ' +
          'recaps the method, phase and progress, and asks you to ' +
          'confirm before it continues. It also records method changes ' +
          'with their rationale and registers artifacts as you create them.',
      },
      {
        title: 'Choose at each boundary', open: state, target: 'dt_choice',
        input: 'Let’s stay in scoping until we talk to the Finance analyst.',
        chat: [
          ['you', 'Can we move on to Design Research?'],
          ['bot', '<p>The analyst reports about 4 hours of copying per ' +
            'month. We still need to verify what drives the work and ' +
            'who depends on the spreadsheet.</p>' +
            '<blockquote>Problem differs from original request; ' +
            'stakeholders identified</blockquote>' +
            '<p data-hl="dt_choice">Stay in Scope Conversations to ' +
            'check those gaps, or move toward Design Research with a ' +
            'less focused research plan. Which do you prefer?</p>'],
        ],
        text: 'Read the readiness check before choosing. Here, you stay ' +
          'in Scope Conversations to talk to Finance.',
        more: 'At a method boundary the coach recaps the evidence, ' +
          'quotes the matching sequencing rule, and discusses the risks ' +
          'of the available routes. At a space exit, explicitly choose ' +
          'whether to continue in Design Thinking, revisit earlier work, ' +
          'or hand off to RPI.',
      },
      {
        title: 'See the artifacts of later methods', open: state,
        target: 'dt_examples', link: skill,
        chat: [
          ['you', 'Let’s stay in scoping until we talk to the Finance ' +
            'analyst. What might we record later?'],
          ['bot', '<div data-hl="dt_examples">' +
            '<p>Examples under <code>.copilot-tracking/dt/orders/</code> ' +
            'as you work through the methods</p><ul>' +
            '<li><code>method-02-research/research-plan.md</code> ' +
            'plans how to observe the analyst’s monthly close.</li>' +
            '<li><code>method-06-lofi-prototypes/test-observations.md' +
            '</code> captures what happens when someone picks a month ' +
            'and uses Download or Retry.</li>' +
            '<li><code>method-08-testing/results-analysis.md</code> ' +
            'summarizes evidence from testing the working export.</li>' +
            '</ul></div>'],
        ],
        text: 'Later artifacts carry evidence forward from research ' +
          'through prototype feedback and user testing.',
        more: 'For the prototype, try the month picker and Download ' +
          'button, with Download disabled while preparing and Retry on ' +
          'failure. Keep the empty-month behavior open. Resume ' +
          '<code>project-slug=orders</code> in Scope Planning after ' +
          'talking to Finance.',
      },
    ],
  };
});
