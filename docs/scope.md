# Task 4 Scope and Success Criteria

## User

Mariama Diallo is the school administrator at Complexe Scolaire Les Palmiers.
She enrolls pupils, records fee payments, and needs a trustworthy balance
while working with a basic phone and unreliable connectivity.

## Problem

Manual ledgers and mobile-money receipts can become inconsistent, creating
duplicate or missing payment records and incorrect outstanding balances. The
administrator needs one flow for enrollment, payment, and balance confirmation.

## Measurable outcome criteria

1. **Enrollment-to-payment flow:** From a fresh local setup, an administrator
   can enroll a pupil, record a valid cash payment, and retrieve a balance
   through the client/API contract. The end-to-end test asserts all three
   operations and the expected XOF values.
2. **Payment trust:** No payment is shown as confirmed before a successful
   server response; duplicate request IDs produce one stored payment; failed
   provider verification and overpayment are rejected. The automated suite
   must have zero failures for those cases.
3. **Balance correctness:** The displayed fee, amount paid, and outstanding
   balance come from the server. For a 55,000 XOF fee and a 20,000 XOF payment,
   the end-to-end check expects 35,000 XOF outstanding.

These are acceptance targets validated by automated tests, not claims of
measured real-world adoption or usability outcomes.

## What is not built

No academic management, messaging, payroll/accounting, multi-school support,
multiple payment providers, production Neon adapter, durable offline queue, or
production hosting. Flutterwave is test-mode-only until processor approval and
a transactional persistent store are available.

## Definition of done

- README setup works from a clean clone with no committed secrets.
- Enrollment, payment, and balance pass the end-to-end test.
- Payment trust rules pass API and client tests.
- `npm audit`, the license check, API/client type checks, and Expo web build
  have evidence under `docs/review-evidence/`.
- AI use, governance, risks, and remaining external evidence gaps are
  documented.
