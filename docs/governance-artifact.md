# MIT 624 Task 4 Governance Artifact

**Project:** NafaSchool, Complexe Scolaire Les Palmiers

**Accountable human:** Seyi Ogunniran, repository owner/merge approver

**Snapshot:** 2026-12-26

## 1. Scope and success criteria

Mariama Diallo, the school administrator, needs a dependable way to enroll a
pupil, record a school-fee payment, and see the correct outstanding balance
despite limited devices and intermittent connectivity. The problem is that
paper ledgers and receipts can diverge, causing lost or duplicated entries and
incorrect balances.

Success is defined by the measurable acceptance criteria in
[scope.md](./scope.md): a tested enroll-pay-balance flow; no client confirmation
without server acceptance and no duplicate/overpayment recording; and balances
matching server fee and accepted-payment data. These are test targets, not
measured claims about field usage.

The system excludes academic administration, messaging, payroll/accounting,
multi-school support, and multiple payment providers. It has no durable
database adapter or real offline write queue.

## 2. Decision records

- [Decision Record 01 - AI model and gateway](./decision-record-1.md): use
  OpenCode/OpenRouter and select models based on complexity, cost, and review
  needs.
- [Decision Record 02 - Architecture](./decision-record-2.md): modular
  TypeScript HTTP API and a PostgreSQL-compatible persistence boundary, with
  server-side financial calculations.
- [Decision Record 03 - Client and quality gate](./decision-record-3.md): Expo
  UI, server-verified Flutterwave test flow, test allocation, and supply-chain
  checks.
- [Decision Record 04 - Governance](./decision-record-4.md): human merge
  accountability, AI-use disclosure, evidence provenance, and explicit
  readiness limits.

## 3. Tooling rationale

Node.js and TypeScript keep fee and API validation in one service. Expo with
React Native supports Android and browser review from one lightweight client.
Node's test runner exercises fee rules, routes, client request behavior, and
network-drop scenarios without adding a test framework. GitHub Actions runs
the repeatable checks on pull requests. npm audit and the lockfile-based
license checker make dependency risk review part of that gate.

The current store is in-memory; the checked-in SQL schema is not a production
adapter. The Flutterwave implementation is test-mode-only until durable,
transactional storage and the school's processor/privacy approval are in place.

## 4. Review evidence

Local output captured on this branch:

- [Test and type-check run](./review-evidence/test-run.txt)
- [npm audit output](./review-evidence/npm-audit.txt)
- [License report](./review-evidence/license-report.txt)
- [Screenshot evidence status](./review-evidence/blocked-pr-screenshot-status.md)
- [DORA calculation and source links](./dora.md)

The test run was repeated after `npm ci`, starting from the checked-in
dependency lockfile. The enrollment/pay/balance end-to-end route test uses
synthetic pupil and guardian details.

The audit currently reports three moderate findings in Expo's transitive
`minimatch` dependency; no forced major downgrade was applied. The configured
gate fails on high-severity findings. GitHub reports Task 3 PR #11's check as
successful, not blocked. The local D=9 mutant failed the test gate and was
fixed, but was not pushed as a failing PR. Therefore no blocked-PR screenshot
or GitHub Insights screenshot is claimed in this artifact.

## 5. Honest harms and limits

- Incorrect financial logic could misstate a family's fee balance. The server
  owns fee, installment, idempotency, and verification checks; tests cover
  normal and rejection paths, but tests do not prove production correctness.
- A lost connection can leave payment status uncertain. The app retries using
  the same request ID and does not announce payment before a successful server
  response. A real durable adapter must make idempotency transactional.
- Names, phone numbers, payment references, receipts, transaction identifiers,
  and credentials are sensitive. They must not appear in prompts, AI context,
  screenshots, test fixtures based on real families, or public logs. Flutterwave
  operational checkout shares an opaque reference and necessary amount/currency
  with the processor; real use requires explicit school approval and privacy
  review.
- In-memory records disappear on restart. The system is not ready for live
  school records or actual payments.
- Three moderate dependency findings remain in the Expo build toolchain. They
  are disclosed in the audit report and must be revisited when upstream
  dependency ranges change.
- This repository cannot enable GitHub branch protection or obtain school
  privacy approval. Those require owner action.

## 6. AI Contribution Disclosure

This Task 4 work was AI-assisted using Copilot in VS Code. AI assistance
produced code changes for client enrollment and end-to-end coverage, and
drafted governance documentation and test-evidence summaries. The human
repository owner is responsible for reviewing, validating, and approving the
merge. All code changes were checked with the local automated suite, client
type-check, Expo web build, dependency audit, and license report. No real
school names beyond the public project context, pupil/guardian contact details,
payment references, receipts, credentials, or private transaction data were
provided to the AI.
