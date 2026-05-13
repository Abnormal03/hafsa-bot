ALTER TABLE programs
  ADD COLUMN IF NOT EXISTS description    TEXT,
  ADD COLUMN IF NOT EXISTS description_am TEXT,
  ADD COLUMN IF NOT EXISTS description_ar TEXT;