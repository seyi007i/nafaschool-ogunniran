# Decision Record 02 - Architecture and Hardened Backend

## Context

The platform serves one school administrator and about 380 pupils. The administrator uses cheap phones, may have patchy mobile data, and has no license budget. The system has only one developer. NafaSchool must remain inexpensive and simple to operate. NafaSchool may expose only pupil, guardian, fee, payment, and balance functions. A server must perform financial calculations so every client receives the same balance.

## Alternatives

1. **Monolithic modular Node.js API with Neon PostgreSQL (selected).** A single deployable TypeScript service keeps the three routes, validation, and database access together. Consequence: lowest operating complexity and cost, with clear module boundaries for fees and persistence.
2. **Serverless functions with separate database.** Consequence: independent scaling and isolation, but more deployment and observability work for this small team.
3. **Static client with spreadsheet storage.** Consequence: cheapest and simplest initially, but it cannot reliably enforce idempotency, unknown-pupil checks, server authority, or concurrent database consistency.

## Decision

Adopt a modular Node.js HTTP API backed by Neon PostgreSQL. The API contract is the trust boundary: clients send amounts and identities but never calculate the fee or balance. PostgreSQL stores pupils, guardians, the term fee schedule, and payments. Request IDs provide idempotency and uniqueness.

## Consequences

- The administrator can operate through a lightweight client on a cheap Android phone.
- Patchy connectivity is handled by meaningful HTTP statuses and idempotency retries.
- Database failures return `503 Service Unavailable` and do not imply a payment was recorded.
- One developer can build, test, and deploy the small service.
- A future split into serverless functions or microservices would require no payment-formula change if the repository boundary is preserved.
