# nafaschool-ogunniran

### 1. The Problem
Complexe Scolaire Les Palmiers manages school fee payments manually using paper ledgers, spreadsheets, and mobile-money receipts. This creates inconsistencies, makes payment reconciliation time-consuming, and increases the risk of lost or incorrectly recorded payments. Parents may be wrongly informed that they have outstanding fees even after making payments. The school needs a simple, reliable system that records each payment once, maintains accurate pupil balances, and prevents the loss or duplication of financial records.
### 2. The User – Mariama Diallo (School Administrator)
Mariama Diallo is the primary user and day-to-day administrator of the school. She is responsible for enrolling pupils, managing guardians, setting termly school fees, recording cash and mobile-money payments, and tracking outstanding balances. She has limited administrative support, no budget for software licences, and relies on an old laptop and basic Android devices. NafaSchool must therefore be easy to use, affordable, mobile-friendly, and reliable even when internet connectivity is slow or unstable.
### 3. What NafaSchool Will Not Do
NafaSchool will focus exclusively on pupil registration, guardian records, termly fee management, payment recording, and outstanding balance tracking. It will deliberately exclude:
- Messaging: No SMS, WhatsApp, email, or parent notification features.
- Academic management: No grades, examinations, attendance, or timetabling.
- Multi-school management: Designed exclusively for Complexe Scolaire Les Palmiers.
- Advanced financial management: No payroll, accounting, budgeting, or financial reporting beyond school fee records.
- Multiple payment integrations: Only one payment provider in test mode or a supplied mock provider for mobile-money transactions.
The goal is to deliver a small, dependable product that solves the school's immediate fee-management problems without introducing unnecessary complexity.

### Fee balance calculation
The TypeScript function `getOutstandingBalance` calculates a termly fee as `45,000 + (D × 5,000)` XOF and subtracts recorded payments. Set `D` in the environment to a non-negative integer; an overpayment results in a zero outstanding balance. Payments are supplied as non-negative whole-number XOF amounts.

Run `npm test` to compile the function and execute its unit tests.

## Task 2 API

The server is a small modular HTTP API with a PostgreSQL-compatible storage boundary. The in-memory adapter is used for local tests; Neon PostgreSQL is the intended production store.

The architecture is documented in [architecture.png](docs/architecture.png).

### Neon setup

1. Create a free Neon project and database.
2. Add `DATABASE_URL=postgresql://...` to the local `.env` file.
3. Run the statements in [sql/schema.sql](./sql/schema.sql) in the Neon SQL editor.
4. Keep `D=2` in `.env`; it defines a `55,000 XOF` fee and `2` allowed installments.
5. Never commit `.env` or a real connection string.

### Run and test

```powershell
npm test
npm start
```

Example requests:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/pupils -ContentType "application/json" -Body '{"name":"Awa Diallo","className":"CM2","guardianName":"Mariama Diallo","guardianPhone":"+224700000000"}'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/payments -ContentType "application/json" -Body '{"pupilId":"PUPIL_ID","amount":20000,"method":"mobile_money","requestId":"receipt-001"}'
Invoke-RestMethod -Uri http://localhost:3000/pupils/PUPIL_ID/balance
```

### API outcomes

- Missing pupil fields: `400` with a clear validation message.
- Unknown pupil: `404`.
- Zero or negative amount: `400`.
- More than `D` installments or payment beyond the term fee: `409`.
- Repeat payment with the same `requestId`: original payment returned, no duplicate record.
- Database unavailable: `503`.

Automated tests cover exact, overpayment, missing-D, idempotency, installment, unknown-pupil, and unavailable-database behavior.
