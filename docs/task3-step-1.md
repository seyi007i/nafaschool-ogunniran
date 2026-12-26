# Task 3 - Step 1: Screen Specification

## Scope delivered on `task3-step-1`

Defined the record-payment and balance screen states before client
implementation. The screen contract covers idle, loading, success, empty pupil
list, and retryable error states.

## Acceptance points

- Balance and payment totals are displayed from the API, not calculated by the
  client.
- Loading is visible while data or a payment request is in flight.
- An empty pupil list is distinct from a network or server error.
- A payment is not labelled paid until the server confirms the operation.
- Errors provide a retry path.

## Specification

See [screen-spec.md](./screen-spec.md). Step 2 implements the specified screen;
subsequent branches connect the server-verified payment path and automated
quality checks.
