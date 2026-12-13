-- Current PostgreSQL schema, consolidated from migrations/001 through 014.

CREATE TABLE IF NOT EXISTS programs (
  id                      SERIAL PRIMARY KEY,
  name                    TEXT NOT NULL,
  slug                    TEXT UNIQUE NOT NULL,
  type                    TEXT,
  fee                     NUMERIC NOT NULL DEFAULT 0,
  needs_school_grade      BOOLEAN NOT NULL DEFAULT TRUE,
  needs_parent_info       BOOLEAN NOT NULL DEFAULT TRUE,
  accepting_registrations BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMP DEFAULT NOW(),
  name_am                 TEXT,
  name_ar                 TEXT,
  description             TEXT,
  description_am          TEXT,
  description_ar          TEXT,
  has_returning_discount  BOOLEAN NOT NULL DEFAULT FALSE,
  registration_fee        NUMERIC NOT NULL DEFAULT 0,
  returning_fee           NUMERIC NOT NULL DEFAULT 0,
  fee_interval            TEXT NOT NULL DEFAULT 'monthly'
);

CREATE TABLE IF NOT EXISTS program_capacity_groups (
  id                          SERIAL PRIMARY KEY,
  program_slug                TEXT NOT NULL REFERENCES programs(slug),
  label                       TEXT NOT NULL,
  min_age                     INTEGER NOT NULL,
  max_age                     INTEGER NOT NULL,
  gender                      TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Any')),
  max_students                INTEGER NOT NULL,
  current_students            INTEGER NOT NULL DEFAULT 0,
  is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
  auto_close_when_full        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at                  TIMESTAMP DEFAULT NOW(),
  label_am                    TEXT,
  label_ar                    TEXT,
  returning_min_age           INTEGER DEFAULT NULL,
  returning_max_age           INTEGER DEFAULT NULL,
  requires_birth_certificate  BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS bank_accounts (
  id              SERIAL PRIMARY KEY,
  bank_name       TEXT NOT NULL,
  account_number  TEXT NOT NULL,
  holder_name     TEXT NOT NULL,
  instructions    TEXT,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMP DEFAULT NOW(),
  bank_name_am    TEXT,
  bank_name_ar    TEXT,
  instructions_am TEXT,
  instructions_ar TEXT
);

CREATE TABLE IF NOT EXISTS registrations (
  id                         SERIAL PRIMARY KEY,
  telegram_id                TEXT NOT NULL,
  language                   TEXT NOT NULL,
  program_slug               TEXT NOT NULL REFERENCES programs(slug),
  participants               JSONB NOT NULL DEFAULT '[]',
  parent_info                JSONB,
  selected_bank_id           INTEGER REFERENCES bank_accounts(id),
  total_amount               NUMERIC NOT NULL DEFAULT 0,
  payment_method             TEXT,
  payment_reference          TEXT,
  payment_receipt_file_id    TEXT,
  payment_notes              TEXT,
  payment_status             TEXT NOT NULL DEFAULT 'Pending Review',
  registration_status        TEXT NOT NULL DEFAULT 'Submitted',
  created_at                 TIMESTAMP DEFAULT NOW(),
  birth_certificate_file_id  TEXT DEFAULT NULL,
  birth_certificate_status   TEXT NOT NULL DEFAULT 'Not Required'
);
