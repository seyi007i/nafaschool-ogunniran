# Task 3 - Step 6: D=9 Defect Exercise

## Scope delivered on `task3-step-6`

The student-ID digit is 9, so the assigned defect is removal of the server-side
overpayment rule. This branch records both the intentionally broken commit and
the subsequent repair.

## Gate evidence

The route integration test sends a payment greater than the full remaining term
fee before any installment is recorded and expects HTTP `409`. Under the
injected defect the route accepts and records it, so the test fails with an
actual `201` instead of `409`. The overpayment check is restored in the fix
commit on this same branch.

## Submission limitation

The local test failure demonstrates that the regression is caught. Creating an
upstream pull request and capturing its GitHub Actions screenshot require
repository access and must be completed manually after pushing this branch.
