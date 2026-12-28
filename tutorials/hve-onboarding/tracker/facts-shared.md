<!-- markdownlint-disable-file MD013 -->
# Shared onboarding facts

Prompts use fictional orders issue #128 and requirement FR-001. Simple assumes VS Code with GitHub Copilot and the All plugin. Full shows a fresh repository copy using an existing HVE Core source clone. After copying, use unprefixed skills. If staying with All, keep the `/hve-core:` prefix.

Source: `docs/hve-guide/roles/new-contributor.md`, `plugins/base/skills/hve-setup/references/post-installation-setup.md`.

## Simple

### What HVE Core is

* HVE Core packages skills, instructions, subagents and interactive canvases for Copilot. Skills run workflows from chat. Matching instructions guide work on files. Tracking records let a later chat resume work. Canvas support is optional.
* Orientation uses ordinary Copilot Chat with the New Contributor guide attached. No skill or mode, no required answers, chat only.
* Prompt: `Using the attached guide, explain how I could explore orders before planning CSV export for #128 (FR-001). Don't run a workflow or edit files.`

Source: `docs/getting-started/install.md`, `docs/hve-guide/roles/new-contributor.md`.

### Dev pod

* Open the orders workspace in its prepared development container. Inspect the container, mounted package caches, startup commands and proxy settings. The fictional `devfile.yaml` walkthrough is fork-only (`tutorials/hve-onboarding/stages/devpod.js`). HVE Core does not provision this pod.
* With that file attached, ask `Which commands run when this orders workspace starts, and where are dependencies cached for work on #128? Explain only.` Ordinary chat, no skill or mode, no required answers, chat only.
* Check that Copilot is signed in and the chat session target is **Copilot**. Type `/` and look for `/hve-core:rpi`. If absent, open **Chat: Open Customizations** from the Command Palette, then **Browse**. From the source menu choose **Configure Marketplaces** > **Add Marketplace** and enter `microsoft/hve-core`.
* Return to **Browse**, choose the `hve-core` marketplace, install `hve-core` and answer the first-install trust prompt. Run **Developer: Reload Window**, reopen Copilot Chat and repeat the slash check. Plugin installation has no repository file output on this route.

Source: `docs/getting-started/methods/cli-plugins.md`, `docs/getting-started/methods/codespaces.md`, `plugins/base/skills/hve-setup/SKILL.md`, `plugins/base/skills/hve-setup/references/plugin-route.md`, `plugins/base/skills/hve-setup/references/post-installation-setup.md`.

### Understand the code

* Skill `rpi`, standalone `phase=walkthrough`. Prompt: `/hve-core:rpi phase=walkthrough detail=normal Trace the attached orders list handler from request to response. Show where FR-001 CSV export for #128 might reuse filtering. Stay read-only.`
* Resolve target and detail from the request, attachments or context. Clarify missing or ambiguous information. Detail defaults to `normal`, with `brief` and `deep` available. Inspect entry points, calls and data flow before explaining.
* Show a segment with clickable file and line links and a reference table. Then pause for deeper explanation or continuation. Reinspect before answering follow-ups. Offer immediate reconciliation for a requested change. Asking for everything at once skips segment pauses.
* On completion or early stop, summarize coverage. If a ledger exists, link it and review open decisions for application, handoff, deferral or rejection. Edit source only on explicit, safely scoped request. Confirm destructive, ambiguous or externally visible edits first.
* Output for this local trace is chat only. Navigation and questions create no progress file. A material decision or change request creates `.copilot-tracking/walkthroughs/{{YYYY-MM-DD}}/{{task_slug}}-decisions.md`. External facts requiring verification can trigger targeted Research.

Source: `plugins/base/skills/rpi/SKILL.md`, `plugins/base/skills/rpi/references/walkthrough.md`, `plugins/base/skills/rpi/templates/walkthrough.md`.

## Full adds

### hve-setup

* Skill `hve-setup`, route **Copy into This Repository** (option 3). Prompt: `/hve-core:hve-setup Help me copy HVE Core into the orders repository for #128 from an existing clone and ignore local workflow records. Skip MCP.`
* Consent to detection first. Declining cancels. Report installed plugin or extension, confirm whether to keep or replace an active route, then choose option 3. Existing `.hve-tracking.json` leads to an upgrade offer, outside this fresh install.
* Choose PowerShell 7+ or Bash 5 with jq. Check Git and shell prerequisites. Confirm an existing clone and give its path. Validate it before copying. The source stays disconnected from Copilot. Without a clone, confirm detected environment, collaboration model and, if multiple methods match, update preference. Accept the recommendation or review alternatives.
* Select all root `plugin.json` components or skip. If origin is missing or unexpected, inspect the warning and explicitly answer yes to continue. Without that consent, stop before writing. Review the component list and collisions, then approve installation. Answering no returns to selection. Clarify unclear choices.
* For each collision choose overwrite, keep or compare and answer again. Overwrite all and keep all are available. Copy approved components and record upgrade tracking. No hooks. Copied prompt files are inactive in the Copilot harness.
* Outputs as declared by the manifest are `<TargetRoot>/.github/agents/<name>.agent.md`, `<TargetRoot>/.github/prompts/<name>.prompt.md`, `<TargetRoot>/.github/instructions/<name>.instructions.md`, `<TargetRoot>/.github/skills/<name>` (directory excluding test and environment/cache folders) and root `.hve-tracking.json`.
* If `.copilot-tracking/` is absent from ignore rules, answer yes to create or append `.gitignore` or no to skip. Decline optional MCP configuration at its checkpoint. No MCP file on this route.
* Run **Developer: Reload Window**, open Chat, verify the title starts with **Copilot**, type `/` and report whether `/rpi` appears. Subagents appear on dispatch. Only after successful checks may setup offer legacy location cleanup. Review exact edits and explicitly approve before changing `.vscode/settings.json`, `*.code-workspace` or `.devcontainer/devcontainer.json`. Decline here.

Source: `plugins/base/skills/hve-setup/SKILL.md`, `plugins/base/skills/hve-setup/references/component-installation.md`, `plugins/base/skills/hve-setup/references/post-installation-setup.md`, `plugins/base/skills/hve-setup/references/plugin-route.md`.

### Custom instructions

* Use `.github/copilot-instructions.md` for repository conventions. Scope file-specific rules with `applyTo`. Skill `hve-builder`, `mode=create`.
* Prompt: `/hve-builder mode=create targets=.github/instructions/orders.instructions.md For src/orders/**/*.cs require CSV column order to follow FR-001 and tests for quoted fields in #128. Limit the instruction to those files.`
* Resolve scope, existing guidance and write boundaries. Reuse suitable artifacts where possible. Create from the instruction template with description and matching glob. Run targeted checks, review the saved changes in fresh context by default, verify findings, fix required issues and recheck. Report verdict, limitations and next action.
* No routine approval pause for this explicit creation. Stop if target, scope, safety or essential evidence remains unresolved. Confirm risky external or destructive actions. Stop on stalled repairs and report what remains.
* Output here is the requested `.github/instructions/orders.instructions.md` (example of `.github/instructions/<name>.instructions.md`). Default evidence directory is `.copilot-tracking/hve-builder/{{YYYY-MM-DD}}/`. No fixed evidence filename. Reload the window before checking matching instructions in a new chat.

Source: `docs/hve-guide/lifecycle/setup.md`, `plugins/base/skills/hve-builder/SKILL.md`, `plugins/base/skills/hve-builder/templates/instruction-template.md`, `plugins/base/skills/hve-builder/references/workflow-contract.md`, `plugins/base/skills/hve-builder/references/artifact-types.md`, `plugins/base/skills/hve-builder/references/requirements-catalog.md`, `plugins/base/skills/hve-builder/references/review-rubric.md`, `plugins/base/skills/hve-builder/references/stage-dispatch.md`, `plugins/base/skills/hve-setup/references/post-installation-setup.md`.

### Documentation

* Skill `documentation`, `mode=validate`. Prompt: `/documentation mode=validate Check only the attached orders CSV export guide for #128 (FR-001). Focus on accessible tables and links. Validation only, no fixes.`
* Preset mode starts immediately. Without it, choose a mode and supply the scope, whether validation only, and the primary concern for validation. No routine approval pause here.
* Run the narrowest applicable local checks including accessibility, sensitive content and responsible AI. Route formal assessments to specialists. Report local outcomes separately from CI evidence. Leave unrun lanes pending, skipped, deferred or unavailable. Never provision missing prerequisites automatically.
* Record results in `.copilot-tracking/documentation/{{YYYY-MM-DD}}-session.md` and stop. The target page stays unchanged.

Source: `plugins/delivery/skills/documentation/SKILL.md`, `plugins/delivery/skills/documentation/references/validation-toolchain.md`, `plugins/delivery/skills/documentation/references/accessibility-checks.md`, `plugins/delivery/skills/documentation/references/content-sensitivity.md`, `plugins/delivery/skills/documentation/references/rai-guardrails.md`.

## New Contributor coverage

The guide uses short commands. The Shared walkthrough covers a different RPI phase. Suggested additions below can reuse Engineer material.

| Skill          | Guide invocation                       | Shared coverage and suggested topic                      |
|----------------|----------------------------------------|----------------------------------------------------------|
| `rpi`          | `/rpi phase=plan`                      | no chapter topic yet, plan FR-001                        |
| `rpi`          | `/rpi phase=research`                  | no chapter topic yet, research CSV streaming             |
| `rpi`          | `/rpi phase=implement`                 | no chapter topic yet, implement the export               |
| `rpi`          | `/rpi phase=review`                    | no chapter topic yet, review against the plan            |
| `rpi`          | `/rpi phase=full`                      | no chapter topic yet, run the full export lifecycle      |
| `code-review`  | `/code-review`                         | no chapter topic yet, review the local diff              |
| `git-workflow` | `/git-workflow mode=commit\|pr-github` | no chapter topic yet, commit and open a GitHub PR        |

Source: `docs/hve-guide/roles/new-contributor.md` (Key Skills and Workflows), `plugins/base/skills/rpi/SKILL.md`, `plugins/base/skills/code-review/SKILL.md`, `plugins/delivery/skills/git-workflow/SKILL.md`.

Every role starts here, so the design needs a Full step for the `code-review` and `git-workflow` rows. Their facts are in `facts-engineer.md`.

## Guide vs skill

* The guide implies selective native installation. Fresh component selection offers all or skip. Source: `docs/hve-guide/roles/new-contributor.md`, `plugins/base/skills/hve-setup/references/component-installation.md`.
* The guide combines commit and PR alternatives in a cell. Run each separately. Choose whole paths before staging and confirm the exact staged set before commit. Commit never pushes. GitHub PR preparation defaults to local when intent is unclear. Push consent and final PR-write approval are separate. Source: `docs/hve-guide/roles/new-contributor.md`, `plugins/delivery/skills/git-workflow/SKILL.md`.

## Documentation links

These pages exist upstream on the mirror branch. None overrides its slug or ID. `docs/docusaurus/docusaurus.config.js` sets the site base and leaves the docs route at its default.

* `docs/hve-guide/roles/new-contributor.md` → `/hve-core/docs/hve-guide/roles/new-contributor`
* `docs/getting-started/install.md` → `/hve-core/docs/getting-started/install`
* `docs/getting-started/methods/codespaces.md` → `/hve-core/docs/getting-started/methods/codespaces`
* `docs/getting-started/methods/cli-plugins.md` → `/hve-core/docs/getting-started/methods/cli-plugins`
* `docs/reference/skills/rpi.md` → `/hve-core/docs/reference/skills/rpi`
* `docs/reference/skills/hve-setup.md` → `/hve-core/docs/reference/skills/hve-setup`
* `docs/hve-guide/lifecycle/setup.md` → `/hve-core/docs/hve-guide/lifecycle/setup`
* `docs/reference/skills/hve-builder.md` → `/hve-core/docs/reference/skills/hve-builder`
* `docs/reference/skills/documentation.md` → `/hve-core/docs/reference/skills/documentation`
