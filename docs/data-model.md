 # NafaSchool Data Model

## Entities

### Pupil
- `id`: stable UUID
- `name`: required text
- `class_name`: required text
- Guardian is linked by `guardian_id`; the pupil fact is not duplicated across tables.

### Guardian
- `id`: stable UUID
- `name`: required text
- `phone`: required text

### FeeSchedule
- `id`: stable UUID
- `term`: required text
- `amount`: server-calculated integer XOF, `45000 + (D * 5000)`
- `installments_allowed`: server-calculated integer D

For this deployment, `D` is `2`, so the fee is `55,000 XOF` and at most `2` recorded payment installments are allowed.

### Payment
- `id`: stable UUID
- `pupil_id`: references Pupil
- `amount`: positive whole XOF amount
- `method`: required payment method, for example `cash` or `mobile_money`
- `request_id`: client-supplied idempotency key
- `recorded_at`: server timestamp

## Relationships

- Guardian 1-to-many Pupil: one guardian may have many pupils.
- Pupil 1-to-many Payment: all payments belong to one pupil.
- FeeSchedule 1-to-many Pupil: a pupil belongs to a fee schedule for a term.
- `Payment.request_id` is unique, preventing a repeated client request from creating a second payment.

## Storage Rules

Store names and phone numbers only on `Guardian`; store the school fee and installment rule only on `FeeSchedule`; store each payment once on `Payment`. Calculate all balances server-side from the active fee schedule and payment rows.
