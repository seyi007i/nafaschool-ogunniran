# NafaSchool AI-Use Policy

## Allowed tools and models

AI assistance may be used for code drafts, test ideas, documentation,
refactoring suggestions, and review checklists. Approved tools are Copilot in
VS Code and the model/gateway options in Decision Record 01 (OpenCode with
OpenRouter; the selected Copilot, DeepSeek, and Gemini models). Only
school-approved accounts and repositories may be used. Public, synthetic
examples may be used in prompts. AI output is untrusted until tested and
reviewed.

## Data that must stay within the school

Pupil and guardian names, phone numbers, payment references, receipts,
transaction identifiers, credentials, and identifiable financial records must
not be entered into AI prompts, model context, public issue trackers, public
logs, or screenshots shared outside the school. Use synthetic records in tests
and demonstrations. Do not paste `.env`, database credentials, provider
responses containing personal data, or exports of school records into AI tools.

The Flutterwave integration is an operational payment processor path, not an
AI data-sharing path. Its server sends an opaque transaction reference, amount,
currency, and payer email to Flutterwave as needed to initiate and verify
checkout. Real use therefore requires the school's explicit processor/privacy
approval and applicable consent; the AI policy does not authorize provider
sharing. The current in-memory application is a test implementation, not
approved production storage.

## Human accountability and review

**Seyi Ogunniran, repository owner/merge approver**, is accountable for every
merge. No AI agent can approve or merge its own contribution. The human
approver checks requirements, privacy impact, financial logic, tests, and CI
results; provider and persistence changes receive additional review before
production.

## Disclosure in pull requests

Every AI-assisted PR must include an `AI Contribution Disclosure` stating:

- which tool/model materially assisted;
- which code, tests, or documentation were AI-assisted;
- what the human changed or independently verified; and
- whether any non-public data was provided to the AI tool (expected answer:
  no).

Do not claim AI output was independently authored. Recheck generated code and
citations against repository behavior and authoritative sources.

## How the policy is checked

The human reviewer checks the PR disclosure, scans the diff for names,
numbers, transaction references, credentials, and copied production data,
reviews dependency/license changes, and requires passing tests and checks.
Automated secret scanning and data-loss-prevention tooling should be added
before production use. Report suspected disclosure immediately to the school
owner; rotate exposed credentials and follow the school's incident process.
