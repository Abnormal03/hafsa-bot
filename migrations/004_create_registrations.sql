CREATE TABLE IF NOT EXISTS registrations (
  id                       SERIAL PRIMARY KEY,
  telegram_id              TEXT NOT NULL,
  language                 TEXT NOT NULL,
  program_slug             TEXT NOT NULL REFERENCES programs(slug),
  participants             JSONB NOT NULL DEFAULT '[]',
  parent_info              JSONB,
  selected_bank_id         INTEGER REFERENCES bank_accounts(id),
  total_amount             NUMERIC NOT NULL DEFAULT 0,
  payment_method           TEXT,
  payment_reference        TEXT,
  payment_receipt_file_id  TEXT,
  payment_notes            TEXT,
  payment_status           TEXT NOT NULL DEFAULT 'Pending Review',
  registration_status      TEXT NOT NULL DEFAULT 'Submitted',
  created_at               TIMESTAMP DEFAULT NOW()
);