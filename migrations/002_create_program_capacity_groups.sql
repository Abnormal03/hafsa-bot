CREATE TABLE IF NOT EXISTS program_capacity_groups (
  id                  SERIAL PRIMARY KEY,
  program_slug        TEXT NOT NULL REFERENCES programs(slug),
  label               TEXT NOT NULL,
  min_age             INTEGER NOT NULL,
  max_age             INTEGER NOT NULL,
  gender              TEXT NOT NULL CHECK (gender IN ('Male', 'Female', 'Any')),
  max_students        INTEGER NOT NULL,
  current_students    INTEGER NOT NULL DEFAULT 0,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  auto_close_when_full BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMP DEFAULT NOW()
);