# Task 3 - Step 3: Verified Mobile-Money Payment

## Scope delivered on `task3-step-3`

Added a Flutterwave test-mode adapter and server endpoints for checkout creation
and transaction verification. The API only records a mobile-money payment after
the provider result matches the server-created payment intent by status,
reference, amount, and currency. Repeated verification is idempotent.

## Verification

- Route integration tests use a fake provider to cover successful verification,
  mismatched/failed transactions, idempotency, and bypass prevention.
- Provider tests verify the server-side authorization header, checkout payload,
  and transaction-verification request shape.
- `payment_intent` is added to the SQL schema as the durable persistence shape.

## Limitation

The active `MemoryStore` is local/test-only. A production database adapter must
persist intents and payments transactionally before real transactions are
enabled. Provider secrets remain server-side.
