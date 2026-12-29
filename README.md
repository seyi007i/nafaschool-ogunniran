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

### Neon setup (future database adapter)

The current API uses the in-memory `MemoryStore`; `DATABASE_URL` is not read by
the server and restarting it clears records. The SQL schema describes the
intended PostgreSQL storage, but a Neon adapter is not implemented yet.
Implement and test that adapter before using Neon for persistent data.

### Run and test

```powershell
npm test
npm start
```

Example requests:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/pupils -ContentType "application/json" -Body '{"name":"Awa Diallo","className":"CM2","guardianName":"Mariama Diallo","guardianPhone":"+224700000000"}'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/payments -ContentType "application/json" -Body '{"pupilId":"PUPIL_ID","amount":20000,"method":"cash","requestId":"receipt-001"}'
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

## Task 3 Expo client

The payment and balance screen specification is in
[docs/screen-spec.md](docs/screen-spec.md). The Expo client displays API-derived
balances and does not show a payment as confirmed until the server responds
successfully. It supports cash entry and a server-verified Flutterwave hosted
checkout flow.

Install dependencies and run the complete local gate:

```powershell
npm install
npm test
npm run check:licenses
npm audit --audit-level=high
```

`npm test` compiles the API, type-checks the Expo client, and runs the unit,
route integration, and dropped-network tests.

The quality workflow runs the dependency audit with a high-severity failure
threshold. The current transitive Expo `minimatch` advisory is moderate and is
documented in [docs/dependency-audit.md](docs/dependency-audit.md).

Configure `.env` for the API without committing real provider keys:

```text
D=2
FLW_SECRET_KEY=FLWSECK_TEST-your-test-secret
FLW_REDIRECT_URL=https://your-test-callback.example/payment-result
CLIENT_ORIGIN=http://localhost:8081
```

Start the API and Expo web client in separate terminals:

```powershell
npm start
npm run web --workspace @nafaschool/client
```

For Expo Go on a phone, set the screen's API address to the computer's LAN
address (for example `http://192.168.1.20:3000`) and ensure the phone and
computer share a network. Complete checkout in the provider browser, return to
the app, enter the transaction ID, and choose **Verify and record**. A failed
or interrupted verification remains retryable with the same request ID.

The default store is in-memory and data is lost when the process restarts. The
Flutterwave test path is intended for local validation only until a durable
database adapter implements payment-intent storage and idempotent payment
recording. See [docs/decision-record-3.md](docs/decision-record-3.md) for the
test allocation and deployment limitations.

## Task 4 governance and fresh setup

From a fresh clone, use PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
npm test
npm run check:licenses
npm audit --audit-level=high
npm run build:web --workspace @nafaschool/client
```

The example environment sets `D=2` and uses no real payment credentials. Start
the API and web client in separate terminals:

```powershell
npm start
npm run web --workspace @nafaschool/client
```

At `http://localhost:8081`, enroll a pupil with synthetic test details, record
a cash payment, and check the balance returned by the server. Flutterwave
mobile-money checkout requires approved test credentials in `.env`; never put
credentials, pupil/guardian details, or payment references in AI prompts or
committed files. The in-memory store clears when the API process restarts.

Governance documents: [scope](docs/scope.md), [AI-use policy](docs/ai-use-policy.md),
[Decision Record 04](docs/decision-record-4.md), [governance artifact](docs/governance-artifact.md),
and [DORA outcomes](docs/dora.md). Test, audit, and license outputs are under
[docs/review-evidence](docs/review-evidence/README.md). GitHub Insights
screenshots and a blocked-PR screenshot were not available; their status is
recorded rather than fabricated.

### Task 3 step branches

The implementation was divided into stacked branches from `task2`:

1. `task3-step-1` — [screen specification](docs/task3-step-1.md)
2. `task3-step-2` — [Expo screen and API contract](docs/task3-step-2.md)
3. `task3-step-3` — [verified mobile-money path](docs/task3-step-3.md)
4. `task3-step-4` — [dependency audit](docs/task3-step-4.md)
5. `task3-step-5` — [quality gate](docs/task3-step-5.md)
6. `task3-step-6` — [D=9 defect injection and fix](docs/task3-step-6.md)
7. `task3-step-7` — [decision and submission record](docs/task3-step-7.md)

Each step branch is based on the previous step. `task3` is the final integration
branch containing all seven steps.
