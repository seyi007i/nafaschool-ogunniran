# Decision Record 04 - Governance and Human Oversight

## Context

Task 4 assembles the fee-management work into a governed deliverable. The
system handles sensitive pupil and payment data, makes financial records, and
uses AI assistance for development. Task 3's local implementation remains
in-memory and the upstream Expo dependency audit reports moderate findings.

## Decision

Require a named human merge approver, explicit AI contribution disclosures,
privacy checks on each diff, a reproducible quality gate, and honest reporting
of unavailable evidence. The accountable approver is Seyi Ogunniran, repository
owner/merge approver. Operational payment data must not enter AI prompts.

## Alternatives

- Let AI merge directly: rejected because generated financial code requires
  accountable human verification.
- Treat green unit tests as production certification: rejected because tests
  do not establish provider approval, persistence durability, or privacy
  compliance.
- Report missing screenshots as successful checks: rejected because this
  would misrepresent the available GitHub evidence.

## Consequences

- PR authors identify AI assistance and the human reviewer validates the
  contribution.
- The workflow checks build, test, dependency, and license outcomes; GitHub
  branch protection still requires repository-owner configuration.
- The reported DORA data uses available PR metadata and flags its small sample,
  outliers, and classification uncertainty.
- This remains a test/local system until a durable adapter, privacy review,
  provider approval, and required status-check protection are in place.
