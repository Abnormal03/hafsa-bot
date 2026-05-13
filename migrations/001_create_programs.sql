CREATE TABLE IF NOT EXISTS programs (
  id                      SERIAL PRIMARY KEY,
  name                    TEXT NOT NULL,
  slug                    TEXT UNIQUE NOT NULL,
  type                    TEXT,
  fee                     NUMERIC NOT NULL DEFAULT 0,
  needs_school_grade      BOOLEAN NOT NULL DEFAULT TRUE,
  needs_parent_info       BOOLEAN NOT NULL DEFAULT TRUE,
  accepting_registrations BOOLEAN NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMP DEFAULT NOW()
);