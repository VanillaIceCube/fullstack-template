# 🧰 FullStackTemplate setup

<a id="fullstacktemplate-setup"></a>

[Local development](#-local-development) · [New JudeVerse application](#new-application) · [First production deployment](#production-setup-for-an-adopter)

## 💻 Local development

Start the Docker development profile and open `http://fullstacktemplate.localhost:3000`. The backend listens on port 8000. For a native checkout, follow the backend guide to install the locked Python environment and migrate the database, then start the frontend. [Local Docker](../deploy/README.md#-local-development) · [Backend](../backend/README.md) · [Frontend](../frontend/README.md)

## 🧪 Verify locally

Sign in with a local test account and open the notifications menu. A successful list request checks both the frontend and the authenticated API. [Frontend checks](../frontend/README.md#-checks) · [Backend checks](../backend/README.md#-checks)

### Playwright MCP

Set up Playwright MCP once on the machine that runs Codex. You need Node.js 20 or later, npm, and a supported browser. Codex launches the server with an isolated browser profile. [Playwright MCP setup](https://github.com/microsoft/playwright-mcp#codex)

On Windows, run this in PowerShell with the Codex desktop CLI available. It uses the active Node installation and keeps generated browser artifacts in the temporary directory.

```powershell
$node = (Get-Command node.exe -CommandType Application).Source
$npx = Join-Path (Split-Path -Parent $node) 'node_modules/npm/bin/npx-cli.js'
$outputDir = Join-Path $env:TEMP 'codex-playwright-mcp'
codex.exe mcp add playwright -- $node $npx -y '@playwright/mcp@0.0.86' --isolated --output-dir $outputDir
```

On macOS or Linux, use the `codex` and `npx` commands on your `PATH`.

```sh
codex mcp add playwright -- npx -y '@playwright/mcp@0.0.86' --isolated --output-dir "${TMPDIR:-/tmp}/codex-playwright-mcp"
```

Restart Codex and type `/mcp` to confirm `playwright` is connected. Start the target app using its local development guide. Give Codex the URL, the steps to perform, and the expected result. Use a local test account and disposable data for signed-in checks. [Codex MCP setup](https://learn.chatgpt.com/docs/extend/mcp?surface=app#connect-codex-to-an-mcp-server)

> Use Playwright MCP to open `http://fullstacktemplate.localhost:3000/login`. Verify that the sign-in form renders and report what you observe.

---

<a id="new-application"></a>

## 🚀 Set up a new application from FullStackTemplate

Start here for a new repository under `VanillaIceCube`. For an existing application, use its own settings and release history. [Notoli](https://github.com/VanillaIceCube/notoli/blob/main/docs/SETUP.md) · [MacroMapper](https://github.com/VanillaIceCube/macromapper/blob/main/docs/SETUP.md) · [Mera Mera no Mi Chest](https://github.com/VanillaIceCube/mera-mera-no-mi-chest/blob/main/docs/SETUP.md)

| Phase | What to verify before moving on |
| --- | --- |
| [Create the app](#give-the-application-its-own-identity) | The new repository has its own history, local stack and feedback destination. A signed-in request reaches its backend. |
| [Connect JudeVerse](#-github-settings) | A real issue reaches the shared board. Reviewers publish on a setup PR. The shared tools recognize the app. [Verification checklist](#verify-the-new-repository) |
| [Launch with the operator](#production-setup-for-an-adopter) | The existing apps accept the new route, the gateway selects the right host and the new release passes its public probes. |

Stop after repository verification for an app still in development. Host provisioning and production promotion each need separate authorization. FullStackTemplate itself has no live target.

### Give the application its own identity

Confirm the repository slug, display name and local hostname. Create an empty public repo and clone it alongside `fullstack-template` and `infrastructure`. Check that `origin` points to the new repo and the initial branch is `main`.

GitHub’s **Use this template** button is disabled on the source. From the **empty new clone**, use Git Bash or another POSIX shell to copy the tracked snapshot, including `.github/` and dotfiles. Record the printed template SHA in the initial commit.

```sh
git -C ../fullstack-template fetch origin main &&
  source_sha=$(git -C ../fullstack-template rev-parse FETCH_HEAD) &&
  echo "$source_sha" &&
  git -C ../fullstack-template archive "$source_sha" | tar -xf -
```

1. **App identity.** Search case-insensitively for `fullstack-template`, `fullstacktemplate` and `app.example.com`. Update GitHub About, README, contributor instructions, package names and lockfiles, titles, icons, manifest, auth screens, password reset text and Django settings. Keep references to FullStackTemplate where it owns shared work. Review sample pages, routes and dependencies before shipping them.
2. **Local stack.** Give the [Docker profiles](../deploy/README.md#-local-development) app-specific project names, hostnames, port variables and available subnets. Match the frontend API origin, Vite host, Django allowed hosts, CORS and CSRF origins. Keep real values in ignored environment files. Update the [MCP identity and manifests](../backend/apps/mcp/README.md) even if production MCP stays off.
3. **Workflow callers.** Set the exact `github.repository` condition in [triage-project.yml](../.github/workflows/triage-project.yml) to match `VanillaIceCube/<slug>`. Keep the Infrastructure and AgentHub workflow references. Register the repository’s application profile in Infrastructure’s [required check planner](https://github.com/VanillaIceCube/infrastructure/blob/main/.github/scripts/plan-required-checks.js) before relying on Required CI. Set the app, containers, networks and fixed `DJANGO_FEEDBACK_REPOSITORY` in [app.json](../deploy/production/app.json) and match [production Compose](../deploy/production/compose.yml). Keep the example domain until a real one is approved.
4. **Generated workflow.** With Infrastructure current on `main`, run `python deploy/production/build_bundle.py --check-parity --source-root ../infrastructure --sync` from the app root. Review the generated image names and concurrency group in [ci-deploy.yml](../.github/workflows/ci-deploy.yml).
5. **Local checks.** Run the [sign-in check](#-verify-locally), [backend tests](../backend/README.md#-checks), [frontend tests and build](../frontend/README.md#-checks) and [shared validators](#shared-validator-commands). Publish the reviewed seed to the new `main` and confirm the workflow callers appear under **Actions**.

<a id="-github-settings"></a>

### GitHub settings

Compare the new repository with a hosted sister app. Git copies the workflow files. Configure repository settings, GitHub App access, variables, secrets, issue views and rulesets separately.

#### General and access

| Under **Settings** | FullStackTemplate configuration |
| --- | --- |
| General → Repository | Public, default branch `main`. Issues, pull requests, Wiki and Discussions are enabled. Projects is enabled as a repository feature, but JudeVerse tracks work in native Issues. Downloads and Pages are off. |
| General → Pull requests | Allow merge commits, squash merges and rebase merges. Merge commits use the standard merge title and PR title as the body. Squash merges use the commit or PR title and commit messages as the body. Enable [Automatically delete head branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches). Leave update-branch suggestions and web commit signoff off. |
| General → Auto-merge | Enabled in the template. For a new app, turn this on after the default-branch policy emits its required check. [Branch protection](#-branch-protection) |
| Access and integrations | The current template has one collaborator with admin access, zero repository webhooks, SSH deploy keys, custom autolinks or self-hosted runners. Configure the reviewer GitHub App installations separately. The production SSH credential authenticates to the app host. |
| Releases | Release immutability is off. The application release workflow records container image digests and deploys through the protected production branch. [Production release guide](../deploy/README.md#-production-releases) |

#### Actions

In **Settings → Actions → General**, enable Actions, allow all actions and reusable workflows, and require actions to be pinned to full-length commit SHAs. The app calls the two JudeVerse reusable-workflow providers at `@main`. The provider resolves its implementation revision for that run. [Local CI workflow](../.github/workflows/ci-orchestrator.yml)

| Control | Value |
| --- | --- |
| Default workflow token | Read repository contents and packages. Each job declares the additional permissions it needs. |
| Allow Actions to create and approve pull requests | Off. The reviewer GitHub Apps publish the three independent reviews. |
| Fork PR approval | Require approval for first-time contributors. Keep secrets on the trusted caller side. |
| Retention and cache | Artifacts and logs retain for 90 days. The Actions cache has a 7-day maximum retention and a 10 GB size limit. |

#### CodeQL and secret scanning

1. In **Settings → Advanced Security**, select **CodeQL analysis → Advanced**. If restoring the template workflows, use the existing callers on `main`. GitHub's default CodeQL setup is unconfigured. Adding a second generated analysis workflow would duplicate the pipeline. [GitHub advanced setup](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configuring-advanced-setup-for-code-scanning)
2. Check the PR caller and the full-scan caller. Infrastructure owns the `security-and-quality` query suite and the Python, JavaScript/TypeScript and Actions analyzers. Preserve the caller's job-level `security-events: write` for result uploads. [PR checks](../.github/workflows/ci-orchestrator.yml) · [Full-scan caller](../.github/workflows/alert-codeql.yml) · [Shared analyzer](https://github.com/VanillaIceCube/infrastructure/blob/main/.github/workflows/alert-codeql.yml)
3. Under **Actions → CodeQL Alert → Run workflow**, select `main` and enable `scan_only` to validate a full scan independently of ticket reconciliation. Check the default-branch results for `/language:python`, `/language:javascript-typescript` and `/language:actions`. Scheduled runs at midnight Pacific scan and reconcile. A manual run with the checkbox clear reconciles issues.
4. Enable secret scanning, push protection and private vulnerability reporting. The template has non-provider pattern scanning and validity checks disabled. Its PR secret scan is a separate Infrastructure gate. [Security pipeline](WORKFLOWS.md)

#### Dependabot

In **Settings → Advanced Security**, enable the dependency graph, Dependabot alerts, malware alerts and Dependabot security updates. Open **Dependabot rules** and turn off automatic dismissal of low-impact development-dependency alerts. Reopen both pages to check the saved settings. The repository-wide **Grouped security updates** control is separate from the two Actions version-update groups below. [GitHub security-update settings](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configure-security-updates)

| Ecosystem | Directory | Version-update policy |
| --- | --- | --- |
| npm | `/frontend` | Ignore TypeScript `7.0.x` for compatibility with the ESLint parser. |
| uv | `/backend` | Update the locked Python dependencies. |
| GitHub Actions | `/` | Group `VanillaIceCube/infrastructure` references together and `VanillaIceCube/agent-hub` references together. |
| Docker | `/backend/docker` | Ignore Python major and minor updates to preserve the locked Python 3.12 line. Patch and digest updates remain eligible. |
| Docker | `/frontend/docker` | Track the frontend base images. |

All five entries specify `daily` at `00:00` with no timezone override. Dependabot interprets that as weekdays at midnight UTC. The three alert workflows have their own every-day midnight Pacific schedules. Under **Insights → Dependency graph → Dependabot**, check the update jobs for all five ecosystem and directory combinations and inspect the latest logs. A real Dependabot PR also tests its separate secret store. [Version-update configuration](../.github/dependabot.yml) · [GitHub schedule semantics](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#schedule)

#### Native issue tracking

Open the owner's **Settings → Planning** and reuse the existing issue types and native single-select fields. If onboarding under another owner, configure the six types and the Priority, Domain and Size choices listed in the ticket guide. RoboCop uses the Bug type for new security tickets. Set the optional Actions variable `ROBOCOP_PARENT_ISSUE` to a parent issue number in the adopting repo if its alert tickets should be grouped. [Types, statuses and field choices](TICKETS.md)

1. Match the sister apps’ automation labels, including `user-feedback`, `codeql`, `malware` and `vulnerability`. Link the repository to [JudeVerse project #14](https://github.com/users/VanillaIceCube/projects/14). Include it in the project description, README and issue search.
2. Save the dedicated project-write credential as the repository Actions secret `JUDEVERSE_PROJECT_TOKEN`. The current user-owned project uses a classic token with the `project` scope from an account with write access. Follow [Infrastructure’s intake and rotation instructions](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/SETUP.md#judeverse-project-intake).
3. Configure [Clerk Kent](#clerk-kent-issue-intake) even if public app feedback is disabled. Once the caller is on `main`, open a setup issue as a user. Confirm **Triage Project** runs, the issue appears once on project #14 and both statuses read **Backlog**. Close and reopen the test issue to verify intake reuses its card. If the job is skipped, check the guard and event author before changing the token.

#### Recreate the Detailed Kanban View

Open the new repository's **Issues** tab. Create a saved repository view, enter the query below, and open **View options** to configure the board. These are the settings from MacroMapper's shared view. [Reference board](https://github.com/VanillaIceCube/macromapper/issues/views/MDQ6VmlldzM0MDcx) · [GitHub repository board controls](https://github.blog/changelog/2026-11-23-issue-statuses-and-repository-boards-are-in-public-preview/)

| Option | Value |
| --- | --- |
| Name and appearance | **Detailed Kanban View**, blue repository icon, empty description |
| Visibility and pin | Shared repository view (team visibility), unpinned |
| Filter and layout | `is:issue state:open`, board layout |
| Columns | Group by **Status**. In order: Backlog, Todo, In progress, In review, Done, Not planned, Duplicate. The open-state filter excludes closed tickets even if their status column is visible. |
| Swimlanes | Group by **Issue type**. |
| Card fields, in order | Assignees, linked pull requests, sub-issue progress, issue type, checks, stacked pull requests, parent issue, updated, closed, author, created, Domain, Priority, Size. Select the native fields by name in the new repo. |
| Sorting | No explicit sort. The option to sort closed items by recency is enabled. |

Save the view, reopen it from **Issues**, and compare a card with the reference board. An open issue's native status determines its column and its issue type determines its swimlane. The new repo gets its own saved-view URL.

#### Create the Feedback Board

Save a second shared repository board named **Feedback Board** with `is:issue state:open label:user-feedback`. Copy its own view URL into the app’s setup guide. Replace the repository comparison and view ID in the [web client](../frontend/src/services/feedback/feedbackClient.js) and [MCP tool](../backend/apps/mcp/tools/feedback.py). Update their tests. Check that both return the new board and that a custom repository still falls back to its issue list.

### Credentials and integrations

#### Reviewer identities

Register the caller and its five roles on the operator’s metering gateway. Confirm the project, model, spending caps and alert threshold with the owner. Verify all three reviewer App installations. Keep upstream model keys on the gateway.

| Reviewer | App ID variable | Private-key secret | Review gateway secret | App permissions |
| --- | --- | --- | --- | --- |
| Obi-Wan | `OBI_WAN_CODE_NOBI_APP_ID` | `OBI_WAN_CODE_NOBI_PRIVATE_KEY` | `OBI_WAN_REVIEW_KEY` | Contents read, pull requests write |
| Lint Eastwood | `LINT_EASTWOOD_APP_ID` | `LINT_EASTWOOD_PRIVATE_KEY` | `LINT_EASTWOOD_REVIEW_KEY` | Contents write, pull requests write |
| RoboCop | `ROBOCOP_APP_ID` | `ROBOCOP_PRIVATE_KEY` | `ROBOCOP_REVIEW_KEY` | Contents and checks read, pull requests and issues write, code-scanning and Dependabot alerts read |

Set the numeric App IDs under **Actions → Variables**. Use a separate gateway credential per reviewer. Verify model access and the evidence available for major upgrades. Obtain the matching multiline App PEMs through the approved credential store. Save all six secrets by the same names in **Actions** and **Dependabot** and rotate them together. Verify names and access without printing values. [Dependabot workflow credentials](https://docs.github.com/en/code-security/reference/supply-chain-security/troubleshoot-dependabot/dependabot-on-actions)

Use the [registered App IDs](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/MAINTENANCE.md#caller-changes). If a bot login changes, update its Dependabot policy variable (`OBI_WAN_REVIEWER_LOGIN`, `LINT_EASTWOOD_REVIEWER_LOGIN` or `ROBOCOP_REVIEWER_LOGIN`), including `[bot]`. A login override cannot authorize a different App. Confirm `AGENT_HUB_REVIEW_PUBLISHING_ENABLED` is off for a same-repository setup PR. After approval, verify all three preview summaries on the same head before enabling publication. Rerun CI and verify a native review from each bot on that head. [Verify agent output](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/MAINTENANCE.md#verify-agent-output)

#### Agent switches

Set `REVIEW_GATEWAY_HOST` to the approved hostname and `GH_AW_OTEL_METRICS` to `false`. Missing or enabled metrics stop reviews and triage before inference. The three reviews, three alert feeds and project intake each request `id-token: write`. Infrastructure checks the repository, workflow, job and target on every audit. See [agent workflow checks](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/MAINTENANCE.md#agent-workflow-checks). [Caller requirements](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/MAINTENANCE.md#caller-changes)

- `CODEX_REVIEWS_ENABLED=true` allows metered reviews. Leaving it off blocks required reviews. Keep `AGENT_HUB_REVIEW_PUBLISHING_ENABLED` off until the preview passes. Collaboration and replies have [separate switches](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/SETUP.md#agent-switches).
- `CODEX_TRIAGE_ENABLED=true` permits triage. Enable alert reconciliation separately with `AGENT_HUB_SECURITY_TRIAGE_ENABLED=true` and the Actions secret `ROBOCOP_TRIAGE_KEY`. Enable Clerk Kent with `AGENT_HUB_ISSUE_TRIAGE_ENABLED=true`. Board intake runs independently.

#### Clerk Kent issue intake

Give Clerk Kent Issues read access across the search scope and write access where it posts or links issues. Review the signing credential’s installation scope with the owner. Configure these in **repository Actions** only, along with the project intake secret above. Keep production credentials out of Dependabot.

| Feature | Actions variables | Actions secrets |
| --- | --- | --- |
| Public reporting | `CLERK_KENT_APP_ID`, `DJANGO_PUBLIC_FEEDBACK_ENABLED=true` | `CLERK_KENT_PRIVATE_KEY` (multiline PEM) |
| Issue triage | `CLERK_KENT_APP_ID`, `REVIEW_GATEWAY_HOST` | `CLERK_KENT_PRIVATE_KEY` and `CLERK_KENT_TRIAGE_KEY` |

Public posting defaults to off. Keep the Clerk Kent gateway key in Actions only. [Public posting](FEEDBACK.md#production-release) · [Issue triage](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/SETUP.md#github-issue-intake)

### Register the app across JudeVerse

Track the following changes with the owning repositories. The [Mera onboarding ticket](https://github.com/VanillaIceCube/agent-hub/issues/59) shows the coordinated PRs and verification.

| Owner | Change and verify |
| --- | --- |
| AgentHub | Add the slug to the [issue skill roster](https://github.com/VanillaIceCube/agent-hub/blob/main/.agents/skills/manage-judeverse-issues/SKILL.md). Check audit, work, parity, merge and deploy instructions for fixed lists. After merge, verify the [installed skills](https://github.com/VanillaIceCube/agent-hub/blob/main/.agents/skills/README.md) resolve to the updated versions and a numbered workspace includes the new checkout. |
| Infrastructure | Register the application profile in [plan-required-checks.js](https://github.com/VanillaIceCube/infrastructure/blob/main/.github/scripts/plan-required-checks.js). Verify the [agent calls](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/MAINTENANCE.md#agent-workflow-checks) and review deployment reporting permissions. Extend the profile tests. An unknown repo must still fail. |
| Clerk Kent | Add the app to the [Agent Hub repository list](https://github.com/VanillaIceCube/agent-hub/blob/main/agents/shared/core/scripts/judeverse.js) and install the GitHub App. Verify related issues in both directions. [Intake setup](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/SETUP.md#github-issue-intake) |
| Maintainers | Update the README, AGENTS.md and guides that enumerate apps in each repo. Add the app to the **Daily GitHub Maintenance** task’s audit, label handling, cross-repo search and totals. Read back the saved scope and preserve its schedule. |

<a id="-branch-protection"></a>

### Branch protection

#### Main branch required checks

Under **Settings → Rules → Rulesets**, recreate **Main Branch Protection** as an active branch ruleset targeting the default branch. Match the sister apps’ Copilot review settings and leave the separate **Copilot review for default branch** ruleset disabled. [Template ruleset](https://github.com/VanillaIceCube/fullstack-template/rules/19855608)

| Rule | Active template value |
| --- | --- |
| Branch history | Block deletion and force pushes. |
| Pull requests | Require a PR and resolved review threads. Required approving review count is zero. Code-owner approval, stale-approval dismissal and last-push approval are off. The rule for extra approval on unattributed changes is enabled. |
| Merge methods | Merge commit, squash and rebase are allowed. Requiring branches to be up to date is off. |
| Bypass | One repository-role entry (role ID `5`) with **For pull requests only**. Review who holds that role in a new repo before granting the equivalent exception. |

Require the common, application, and reviewer profiles from GitHub Actions (integration `15368`). Preserve the exact names, spaces, and caller prefixes. Open fresh same-repository and Dependabot PRs to verify the contexts before activating them. The profile covers Gitleaks, development image builds, and scope-aware CodeQL jobs. A standalone Code Scanning `CodeQL` requirement would leave some PRs pending. [Required check profiles](https://github.com/VanillaIceCube/infrastructure/blob/main/.github/config/required-checks.json) · [Rollout and verification](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/MAINTENANCE.md#main-branch-required-checks)

After the protected follow-up lands on `main`, verify that it emits `Dependabot Policy` on the current head before adding the requirement and enabling native auto-merge. Bring fork contributions onto a trusted same-repository branch for credentialed reviews. [Dependabot policy caller](../.github/workflows/ci-auto-merge.yml)

### Verify the new repository

#### Shared validator commands

From the application root, use a sibling Infrastructure checkout on the reviewed `main` revision. The repository validator needs Docker Compose and Actionlint. It renders the profiles with synthetic settings. [Validator prerequisites](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/MAINTENANCE.md#-checks-and-diagnostics)

```sh
npm ci --prefix ../infrastructure/.github --ignore-scripts --no-audit --no-fund
node ../infrastructure/.github/scripts/validate-workflows.js --audit
node ../infrastructure/.github/scripts/run-automation-tests.js
node ../infrastructure/.github/scripts/validate-repository.js
python deploy/production/build_bundle.py --check-parity
```

#### GitHub checks

1. Verify the setup PR and a Dependabot PR independently. Check each review and child job on the current head. A blocking verdict must fail its job. A skipped review or five successful update jobs cannot establish that Dependabot can use its secrets. Record that check as pending until a real PR runs. Reconcile gateway reservations against the operator’s usage report after an authorized run.
2. Run the [required-check planner](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/MAINTENANCE.md#main-branch-required-checks) on the live `main` ruleset. Expect the application profile with no additions, retirements or missing Actions bindings. For the reviewer audit, save the ruleset and head commit’s check runs as JSON and run `node ../infrastructure/.github/scripts/validate-reviewer-gates.js ruleset.json head-check-runs.json`.
3. Verify one active **CodeQL Alert**, **Malware Alert** and **Vulnerability Alert** caller in the new repo. Check the manual CodeQL baseline, then the daily midnight Pacific runs. Reconciliation can publish tickets. Confirm RoboCop can set native fields when there are findings. An empty feed should succeed. [Pipeline triggers](WORKFLOWS.md#scheduled-runs)
4. From the new app’s clone, run `gh api 'repos/{owner}/{repo}' --jq .delete_branch_on_merge` and expect `true`. After merging the setup PR from a short-lived branch in the same repository, confirm GitHub removed that branch and kept `main`. If the branch remains, check which [rulesets](#-branch-protection) apply to it.
5. Record the setup PR, project item, both saved views, shared changes and any pending checks on the onboarding issue. Replace the copied walkthrough in the app’s own guide with its local settings, board links, operator instructions and a link back to this baseline.

### Production setup for an adopter

Agree on the public hostname, host operator, deployment account, app directory and release window. The hostname can differ from the repository slug. For example, `sabo.judeandrewalaba.com` routes to `mera-mera-no-mi-chest-backend` and `mera-mera-no-mi-chest-frontend`. Use the slug for service identity and the public name for HTTPS.

#### Prepare the production branch

1. Create the `production` GitHub environment for deployment records. Under **Rulesets**, target `refs/heads/env-prod` with **Production Branch Protection**. Require PRs and resolved threads, block deletion and force pushes, and leave the bypass list empty. The [PR workflow](../.github/workflows/ci-orchestrator.yml) excludes this branch, so apply the CI check profile to `main` only.
2. For a new target, choose a reviewed baseline on `main` before the launch changes. **Creating `env-prod` can trigger [Deploy](../.github/workflows/ci-deploy.yml).** Keep Deploy disabled and withhold the deployment key while creating the branch. Verify the ruleset and check for queued or running attempts before enabling deployment. A delayed branch event caused [Mera’s first preflight](https://github.com/VanillaIceCube/mera-mera-no-mi-chest/actions/runs/48497422935) to fail on a missing `DEPLOY_PATH`. Never rerun that baseline as the release.
3. Check who can change workflows. Deploy reads repository Actions settings directly. The GitHub environment alone cannot gate this job. Leave Deploy disabled while preparing the route and host.

#### Prepare the shared route

| Where | Change to review on `main` |
| --- | --- |
| Infrastructure | Reserve a non-overlapping ingress subnet and fixed gateway IP. Add the network to [Compose](https://github.com/VanillaIceCube/infrastructure/blob/main/compose.yml), the hostname and upstreams to [Nginx](https://github.com/VanillaIceCube/infrastructure/tree/main/gateway/nginx/vhosts), and the expected membership, addresses, virtual hosts and readiness mapping to [the host and release checks](https://github.com/VanillaIceCube/infrastructure/tree/main/gateway/scripts). Exercise TLS, routing and forwarded headers in the [gateway tests](https://github.com/VanillaIceCube/infrastructure/blob/main/gateway/tests/integration/routing.test.js). |
| New app | Align the domain, Django origins, same-origin frontend, feedback repository and probes in [app.json](../deploy/production/app.json). Match the ingress and separate egress networks in Compose. Pin the gateway IP in `gateway.addresses`, `backend_required_env` and `environment.fixed.DJANGO_TRUSTED_PROXY_IPS`. Keep backend ports unpublished. Update the [connector URLs](../backend/apps/mcp/chatgpt/) and review issuer, resource and client registration before [enabling MCP](../deploy/README.md#production-mcp). |
| Every hosted app | Include the new route in each `gateway.allowed_networks` list. The list describes all networks the shared proxy may join. Each app’s own services stay on their declared networks. [Mera’s network example](https://github.com/VanillaIceCube/mera-mera-no-mi-chest/pull/7) |

Extend Infrastructure’s [release contract tests](https://github.com/VanillaIceCube/infrastructure/blob/main/deploy/tests/integration/test_contract.py) with the new route, trusted peer and full gateway network list. Merge Infrastructure first. [Sync the shared files](https://github.com/VanillaIceCube/infrastructure/blob/main/deploy/README.md#update-the-source-and-its-consumers) into the template and every app, inspect the generated workflows and run [parity and release checks](../deploy/README.md#release-checks) before merging consumer PRs. Preserve the template’s example configuration.

Before promoting anything, complete the [host and credential checklist](../deploy/README.md#host-preparation-and-activation). Check that the origin certificate covers the new hostname. Keep public DNS on hold.

#### Launch in dependency order

Open each promotion PR from `main` into `env-prod`. Inspect the entire change and have the owner merge the reviewed head. Verify the resulting tree, run and health before proceeding. A merge to `main` alone leaves production unchanged. [Main-first releases](MAINTENANCE.md#main-first-releases)

1. **Existing apps.** Promote the expanded allowlists while the new ingress network is still absent from the gateway. Verify each app’s readiness and available disk space.
2. **Infrastructure.** Confirm `GATEWAY_DEPLOY_ENABLED=true` in Infrastructure and promote the [gateway](https://github.com/VanillaIceCube/infrastructure/blob/main/gateway/README.md#operations). Check the existing sites at the origin and public edge. A new app can be completely absent at this point. A partially attached app fails gateway readiness.
3. **Origin, then DNS.** Check the [new virtual host](../deploy/README.md#verify-the-origin-before-dns). Stop if another app answers. In Cloudflare, point the new hostname at the approved origin with proxying enabled and automatic TTL. Verify public DNS and HTTPS before launching the app. Plan for a brief unavailable response until its containers start.
4. **New app.** Confirm the branch has no outstanding bootstrap run, enable Deploy and verify the destination and credentials. Promote the reviewed app. Watch the run through image publication, backup, migrations and readiness. Both the original and retrying actors must be the repository owner.
5. **Acceptance.** Match the [deployment record](../deploy/README.md#github-deployment-records) to the promoted SHA, run attempt and running image digests. Verify the [live app and feedback form](../deploy/README.md#first-release-checks). If a check fails, hold dependent promotions and preserve the [recovery files](../deploy/README.md#recovery-after-a-failed-release).

Mera’s launch promoted [Notoli](https://github.com/VanillaIceCube/notoli/pull/1235) and [MacroMapper](https://github.com/VanillaIceCube/macromapper/pull/598) first, then [Infrastructure](https://github.com/VanillaIceCube/infrastructure/pull/251) and finally [Mera](https://github.com/VanillaIceCube/mera-mera-no-mi-chest/pull/8).
