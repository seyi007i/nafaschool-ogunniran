# Decision Record 03 - Task 3 Client, Payment Path, and Quality Gate

## Decision

Use an Expo React Native client for the record-payment/balance screen and keep
financial decisions on the TypeScript API. Use Flutterwave hosted checkout in
test mode for the single mobile-money path. Record a mobile-money payment only
after the server has verified provider status, reference, amount, and currency.

## Test allocation

| Test level | Coverage |
| --- | --- |
| Unit | Fee calculation and client response/state helpers, including visible errors and not confirming a payment on a rejected request. |
| Integration | Real HTTP routes with an in-memory store and a fake provider: pupil listing, balances, validation, idempotency, provider verification, and failure handling. |
| End-to-end | A checkout is created through the HTTP API, then the client loses connectivity during verification; no payment is recorded and the client confirmation callback is not run. |
| Build | TypeScript compilation plus Expo web export to catch client bundling errors. |
| Supply chain | `npm audit` and a license allow-list check over the client dependency graph. |

The pull-request workflow runs these gates. `npm audit` currently reports a
moderate advisory in the transitive Expo build toolchain; the workflow fails
on high-severity findings while keeping the moderate report visible. See the
[dependency audit](./dependency-audit.md) for details. A repository
administrator must enable branch protection and mark the workflow job as a
required status check; that setting cannot be committed from this repository.

## Dependency decisions

Direct client dependencies and registry evidence are recorded in
[dependency-audit.md](./dependency-audit.md). All selected direct dependencies
are MIT-licensed and maintained by the Expo, Meta/React Native, or React Native
Web projects. The automated license check also evaluates the resolved
transitive dependency graph.

## Defect D=9 exercise

For student-ID digit 9, the injected defect is removal of the overpayment rule.
The API integration test that submits a payment above the remaining term fee
fails under that injection and passes after the rule is restored. The Step 6
branch preserves the defect-injection commit followed by the fix commit; its tip
keeps overpayment validation on the server, before persistence.

## Consequences and limitations

- Client retries reuse request IDs so a dropped response does not imply a
  duplicate payment.
- The provider secret remains server-side and must be configured outside source
  control.
- The current adapter is in-memory. Durable production support requires a
  database implementation of payment-intent persistence and transactional
  idempotency; the SQL table is documented as the persistence shape.
- This repository cannot set required checks, open the GitHub pull request,
  capture a real-device video, or publish portfolio material. Those are manual
  submission steps.
