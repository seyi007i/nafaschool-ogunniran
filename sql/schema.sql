CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS guardian (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fee_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term TEXT NOT NULL,
  amount BIGINT NOT NULL CHECK (amount >= 0),
  installments_allowed INTEGER NOT NULL CHECK (installments_allowed >= 0)
);

CREATE TABLE IF NOT EXISTS pupil (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  guardian_id UUID NOT NULL REFERENCES guardian(id),
  fee_schedule_id UUID NOT NULL REFERENCES fee_schedule(id)
);

CREATE TABLE IF NOT EXISTS payment_intent (
  request_id TEXT PRIMARY KEY,
  pupil_id UUID NOT NULL REFERENCES pupil(id),
  amount BIGINT NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL,
  provider_reference TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'recorded')),
  provider_transaction_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payment (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pupil_id UUID NOT NULL REFERENCES pupil(id),
  amount BIGINT NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL,
  request_id TEXT NOT NULL UNIQUE,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO fee_schedule (term, amount, installments_allowed)
SELECT 'Current Term', 55000, 2
WHERE NOT EXISTS (
  SELECT 1 FROM fee_schedule WHERE term = 'Current Term'
);
