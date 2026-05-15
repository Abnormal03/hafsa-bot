ALTER TABLE programs
  ADD COLUMN IF NOT EXISTS has_returning_discount BOOLEAN  NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS registration_fee       NUMERIC  NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS returning_fee          NUMERIC  NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fee_interval           TEXT     NOT NULL DEFAULT 'monthly';
  -- fee_interval values: 'monthly' | 'one_time'