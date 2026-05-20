ALTER TABLE program_capacity_groups
  ADD COLUMN IF NOT EXISTS returning_min_age INTEGER DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS returning_max_age INTEGER DEFAULT NULL;

-- NULL means "use the same range as regular min_age/max_age"
-- Set these only when returning students have a tighter range