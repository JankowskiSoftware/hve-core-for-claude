// cspell:ignore chatbox
(window.STAGES ||= []).push(() => {
  const PRD = 'docs/project-planning/orders-export.md';
  const REGISTER = 'docs/risks/risk-register.md';
  const PLAN = 'docs/risks/risk-mitigation-plan.md';
  const RESPONSE = '.copilot-tracking/proposal-responses/orders-export-question';
  const EVIDENCE = `${RESPONSE}/response-evidence.yml`;
  const DRAFT = `${RESPONSE}/response-draft.md`;
  const FR = 'Finance can download one chosen month of orders as CSV.';
  const AC = 'Given March is selected, When Finance presses Download, Then the file holds only March orders, without cancelled ones.';
  const question = 'Can Finance download a month of orders as CSV?';
  const answer = 'The approved requirement calls for Finance to download a CSV for the chosen month, with cancelled orders left out.';
  const riskPrompt = '/hve-core:requirements mode=risk-register Assess accidental disclosure and incomplete orders CSV exports for FR-001 in #128.';
  const proposalPrompt = `/hve-core:requirements mode=proposal Draft and render an internal response to “${question}” Use approved ${PRD} FR-001 for #128.`;

  return {
    id: 'risk', label: 'Risks and a proposal', role: 'Business', branch: 'main',
    theory: {
      title: 'Start with what people agreed to',
      text: [
        'An approved **Product Requirements Document (PRD)** says what people agreed to build. Start there so a risk or an answer stays tied to the work people agreed to.',
        'A **risk register** lists what could go wrong and what to do about it. A **proposal response** answers a question using evidence people can check. People review both before use.',
      ],
      flow: ['Approved PRD', ['Risk register', 'Proposal response'], 'People review'],
    },
    links: [['requirements skill', 'docs/reference/skills/requirements.md']],
    files: [PRD],
    docs: {
      [PRD]: `# Monthly orders export
> PRD-001 | Approved 2027-01-06
> GitLab request #128: Export monthly orders as CSV

## Functional requirement
- **FR-001:** ${FR}
- The Finance analyst picks a month on the Orders page and presses Download. The order date decides the month.
- The CSV (a text file Excel can open as a table) has columns \`date,customer,total\`. Values with commas or quotes are quoted.
- **AC-001:** ${AC}

## Business goal
- **BG-001:** Cut monthly order reporting from 4 hours to 10 minutes by June.

## Limits and performance
- **CON-001:** Open in Excel without extra steps (UTF-8 with BOM, a marker that helps Excel read accents).
- **NFR-001:** Stream a large month of about 5,000 orders. Send the file as it is written.`,
      [REGISTER]: `# Risk register
Draft for qualified risk and security review. Monthly orders export, #128, FR-001.
## Risks
Score is likelihood times size of the effect: Low = 1, Medium = 2, High = 3.
{risk_ranking}
| Risk | Probability | Impact | Score |
| R-001 Accidental disclosure | Medium | High | 6 |
| R-002 Incomplete file | Medium | Medium | 4 |
{/}
## Details
### R-001 Accidental disclosure
- Cause, event, effect: the file is shared too widely, someone outside Finance sees it, customer details are exposed.
- Probability is Medium because the file can be copied after download. Impact is High because it contains customer details.
- Category: Data handling. Proposed owner: Finance lead. Status: Open draft.
- Prevention: Agree who can receive the file and where it can be stored.
- Trigger: The file reaches someone outside the agreed group. Response: Stop sharing and report the disclosure.
### R-002 Incomplete file
- Cause, event, effect: the download is interrupted, Finance opens a partial file, monthly totals are too low.
- Probability is Medium because a large export can be interrupted. Impact is Medium because Finance may report a low total and need to redo the report.
- Category: Reporting. Proposed owner: Tech lead. Status: Open draft.
- Prevention: Check what happens when a large download is interrupted.
- Trigger: Download fails or the report total looks too low. Response: Retry and check the new file before reporting.
## Human review
- [ ] Qualified risk and security reviewers validate the risks, ratings and actions before use.`,
      [PLAN]: `# Risk mitigation plan
## Priority actions
- R-001: Finance lead proposes who may receive the file and where to store it.
- R-002: Tech lead arranges a trial of an interrupted download for a large month (NFR-001).
## Resources
- Use sample order data for the download trial.
## Communication
- Share the planned actions with the Finance lead and tech lead for internal review.
## Recheck
- Review before the first reporting run. Close R-001 when the sharing rules have been agreed. Close R-002 when the interruption check passes and Finance knows when to retry.
- [ ] Qualified risk and security reviewers validate the plan before use.`,
      [EVIDENCE]: `schema: RESPONSE_EVIDENCE_V1
response_status: internal_review_draft
external_use_status: internal_review_only
release_decision: outside_skill_scope
approved_sources:
  - id: SRC-001
    origin: file
    path: ${PRD}
    kind: prd
    named_by: user
    read_date: 2027-01-06
    source_version: 2027-01-06
    sections_used: [FR-001, AC-001]
source_questions:
  - id: SQ-001
    source_ref: chat
    text: "${question}"
    classification: product
    response_state: addressed
    claim_ids: [CLM-001]
claims:
{claim_evidence}
  - id: CLM-001
    owner_domain: product
    statement: ${answer}
    source_question_ids: [SQ-001]
    evidence_refs: [SRC-001#FR-001, SRC-001#AC-001]
    evidence_review: supported
    qualification: null
{/}
responses:
  - id: RSP-001
    source_question_id: SQ-001
    text: ${answer}
    claim_ids: [CLM-001]
    qualifications: []
    unresolved_item_ids: []
unresolved_items: []
coverage:
  question_count: 1
  addressed_count: 1
  qualified_count: 0
  unresolved_count: 0
  addressed_percent: 100.0
structural_readiness:
  status: ready_for_internal_review
  blocking_ids: []
  advisory_only: true`,
      [DRAFT]: `## Proposal Response Draft
{draft_status}
- Response status: \`internal_review_draft\`
- External use status: \`internal_review_only\`
- Release decision: \`outside_skill_scope\`
- Structural readiness: \`ready_for_internal_review\` (advisory only)
{/}

### Approved Sources
- SRC-001: \`${PRD}\`, approved and read on 2027-01-06. FR-001 and AC-001.

### SQ-001: ${question}
${answer}

- Claim: CLM-001
- Evidence: \`SRC-001#FR-001\`, \`SRC-001#AC-001\``,
    },
    steps: [
      { title: 'Ask for the risks', target: 'chatbox', open: PRD, input: riskPrompt,
        text: 'Start with the approved PRD and ask what could go wrong with the export.',
        more: '<code>mode=risk-register</code> uses the project context you have. If anything is missing, give Copilot the timeline, people, systems and work the export depends on.' },
      { title: 'Read the register', target: 'risk_ranking', open: REGISTER, add: [REGISTER, PLAN],
        chat: [
          ['you', riskPrompt],
          ['bot', '<div class="caution">This skill is an <b>assistive tool only</b> and does not replace professional security and risk management tooling or qualified human review…</div>'],
          ['tool', 'Created <code>docs/risks/risk-register.md</code> and <code>docs/risks/risk-mitigation-plan.md</code>.'],
        ],
        text: 'Copilot ranks the risks by how likely they are and how much harm they could cause. The plan suggests ways to reduce the risks.',
        more: 'Read the reasons for the ratings and check the proposed owners and actions. Qualified risk and security reviewers must validate the risks, scores and plan before use. The skill stops before posting to a tracker or publishing outside the project.' },
      { title: 'Answer a stakeholder question', target: 'chatbox', open: PRD, input: proposalPrompt,
        text: 'Ask for an internal draft and name the approved file to use. Ask to render it so you get a readable draft file.',
        more: '<code>mode=proposal</code> can analyze the question, add evidence or draft an answer. Say which you want. Copilot asks if the operation, who owns the claim or which source answers the question is unclear.' },
      { title: 'Check the evidence', target: 'claim_evidence', open: EVIDENCE, add: [EVIDENCE, DRAFT],
        chat: [
          ['you', proposalPrompt],
          ['tool', `Saved <code>${EVIDENCE}</code> and rendered <code>${DRAFT}</code>.`],
          ['bot', '<div class="caution">This draft is internal review material…</div>'],
        ],
        text: 'Follow the claim back to FR-001 and AC-001 in the approved PRD. They support what the export should do.',
        more: 'Each reference starts with the source ID and ends with the requirement or its check. An unreadable named source or an invalid evidence file supplied to resume work stops the run. Missing or conflicting evidence blocks the claim it affects.' },
      { title: 'People commit, not Copilot', target: 'draft_status', open: DRAFT,
        text: 'A person checks the answer and decides what they can promise or share. This file is ready for internal review.',
        more: 'Readiness here means the draft has the parts it needs for review. Approval, permission to share and any commitment come from the people responsible.' },
    ],
  };
});
