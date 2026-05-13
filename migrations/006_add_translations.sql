-- Program name translations
ALTER TABLE programs
  ADD COLUMN IF NOT EXISTS name_am TEXT,
  ADD COLUMN IF NOT EXISTS name_ar TEXT;

-- Capacity group label translations
ALTER TABLE program_capacity_groups
  ADD COLUMN IF NOT EXISTS label_am TEXT,
  ADD COLUMN IF NOT EXISTS label_ar TEXT;

-- Bank name and instruction translations
ALTER TABLE bank_accounts
  ADD COLUMN IF NOT EXISTS bank_name_am TEXT,
  ADD COLUMN IF NOT EXISTS bank_name_ar TEXT,
  ADD COLUMN IF NOT EXISTS instructions_am TEXT,
  ADD COLUMN IF NOT EXISTS instructions_ar TEXT;