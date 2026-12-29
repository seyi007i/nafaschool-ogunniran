# Record Payment and Balance Screen Specification

The screen never calculates the fee or outstanding balance. It displays the
values returned by the API and treats a payment as paid only after a successful
server response.

## States

| State | What Mariama sees | Actions and transitions |
| --- | --- | --- |
| Idle | API address, pupil selector, current fee, amount paid, outstanding balance, amount and payment method controls. | Load pupils, select a pupil, record cash, or start mobile-money checkout. |
| Loading | A progress indicator and the message "Loading. Payment is not yet confirmed." Payment controls are disabled. | On success, show the API result; on failure, show Error. |
| Success | "Payment confirmed by the server." and the refreshed balance. | The success state is reached only after the API returns a recorded payment. |
| Empty | "No pupils are registered yet. Enroll the first pupil using the form below." | Complete the enrollment form or retry loading. |
| Error | A visible server/network error and a Retry action. | Retry the failed balance/list request, checkout request, or verification using the same request ID and transaction ID. |

Mobile-money checkout has an additional pending state. It tells Mariama to
complete checkout and return with the provider transaction ID. It explicitly
says that the payment is not recorded or shown as paid until server verification.
If verification loses connectivity, the transaction ID and request ID remain
available for retry; the server's idempotency key prevents duplicate recording.

## Contract

- `GET /pupils` provides the selectable pupil list and the empty state.
- `POST /pupils` enrolls the pupil from the screen's enrollment form.
- `GET /pupils/:id/balance` provides the displayed fee, paid amount, and balance.
- `POST /payments` records cash payments; mobile-money payments are rejected on
  this route to prevent bypassing provider verification.
- `POST /mobile-money/checkout` creates a Flutterwave checkout using a stable
  request ID and returns a hosted checkout URL.
- `POST /payments/verify` asks the server to verify the Flutterwave transaction,
  checks the amount, currency, and provider reference against the server-side
  intent, then records it idempotently.

The current storage adapter is in-memory and suitable only for local/test use.
Production deployment must persist payment intents and payment rows atomically
in the configured database adapter before enabling real transactions.
