# FullStackTemplate maintenance

## Scope and ownership

FullStackTemplate owns the application blueprint and the example pipelines inherited by Notoli and MacroMapper. Infrastructure maintains shared CI, scanners and release tooling. AgentHub maintains AI review and alert triage. Each adopting app owns its triggers, permissions, credentials and required checks. [Shared CI contracts](https://github.com/VanillaIceCube/infrastructure/blob/main/docs/MAINTENANCE.md#shared-ci-for-applications) · [Reviewer contracts](https://github.com/VanillaIceCube/agent-hub/blob/main/docs/MAINTENANCE.md#-reviewers-and-alert-triage)

For each shared change, inventory every repository as required, not applicable
with reason, already satisfied with evidence, or deferred with reason, owner,
tracking issue and acceptance. Validate the canonical source, then propagate through
independent reviewed PRs. Verify required checks, reviewer verdicts, documentation,
configuration and relevant acceptance on final PR heads and main. Record exact
PR/issue/commit/evidence links and deployment impact. Close the parent only after
all required downstream adoptions are merged and verified or explicitly accepted
as tracked deferrals; template-only success is insufficient. Prefer behavioral
parity, immutable manifests and explicit exceptions over byte equality of app policy.

When consolidating duplicate issues, retain original URLs, unique acceptance,
comments and Project history with bidirectional links. Superseded unfinished work
is not completed. Retain separate app-specific, in-flight, security-managed and
runtime-acceptance work. Preserve assignees/fields/status and avoid adding labels
that trigger automation. Reorganization grants no merge, deployment, schedule,
credential-rotation or security-bypass authority.

### Main-first releases

Ordinary source merges through reviewed `main` before exact-tree promotion through
the repository's existing `env-prod` process. A promotion merge may have a different
SHA while preserving the exact reviewed tree. Keep required CI, reviewers, owner
authorization and readiness checks. An explicitly owner-authorized narrow deployment
experiment must return its production-only changes and history promptly to main
through review before ordinary promotion resumes. Preserve newer main work and
both histories; never reset or force-push to manufacture parity.

Audit branch heads, ancestry and file differences separately. Main may remain ahead
while prerequisites or acceptance are unfinished; record held work and tracking
links rather than activating deferred changes to equalize hashes. Verify source-tree
parity and deployment acceptance when both branches are ready. An absent production
branch does not authorize creating one. FullStackTemplate remains an onboarding
example without an active production target. History reconciliation never authorizes
deployment. Infrastructure's existing owner-triggered gateway promotion decision
and separate initial host setup scope remain in force.

Flag shared changes in the owning repository and identify affected callers before expanding the rollout. [Setup and permissions](SETUP.md) · [File placement](ARCHITECTURE.md)
