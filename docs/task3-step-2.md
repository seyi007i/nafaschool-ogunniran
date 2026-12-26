# Task 3 - Step 2: Expo Screen and API Contract

## Scope delivered on `task3-step-2`

Added the Expo client and connected it to `GET /pupils`, `GET
/pupils/:id/balance`, and the Task 2 cash-payment route. The screen implements
the Step 1 states and keeps all balance calculations on the server.

## Verification

- API route tests cover pupil listing, including the empty list.
- Client state-helper tests cover idle, empty, network failure, and the rule
  that a failed verification does not invoke the confirmation callback.
- `npm test` builds the API and type-checks the Expo client before tests.
- Expo web export is added to the documented quality gate in a later step.

## Scope boundary

Flutterwave checkout and server-side provider verification belong to Step 3.
This branch exposes only the cash-payment flow.
