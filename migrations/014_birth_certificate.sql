-- Remove from programs, add to capacity groups instead
ALTER TABLE program_capacity_groups
  ADD COLUMN IF NOT EXISTS requires_birth_certificate BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE registrations
  ADD COLUMN IF NOT EXISTS birth_certificate_file_id TEXT    DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS birth_certificate_status  TEXT    NOT NULL DEFAULT 'Not Required';