-- Programs
INSERT INTO programs (name, slug, type, fee, needs_school_grade, needs_parent_info)
VALUES
  ('Quran Bootcamp',          'quran-bootcamp',   'Quran Bootcamp',          500,  TRUE,  TRUE),
  ('Daycare',                 'daycare',           'Daycare',                 800,  TRUE,  TRUE),
  ('Arabic for Adult Women',  'arabic-adult-women','Arabic for Adult Women',  400,  FALSE, FALSE),
  ('Adult Tajweed',           'adult-tajweed',     'Adult Tajweed',           350,  FALSE, FALSE)
ON CONFLICT (slug) DO NOTHING;

-- Capacity groups for Quran Bootcamp
INSERT INTO program_capacity_groups (program_slug, label, min_age, max_age, gender, max_students)
VALUES
  ('quran-bootcamp', 'Ages 5–7 (Male)',   5,  7,  'Male',   10),
  ('quran-bootcamp', 'Ages 5–7 (Female)', 5,  7,  'Female', 10),
  ('quran-bootcamp', 'Ages 8–10 (Male)',  8,  10, 'Male',   10),
  ('quran-bootcamp', 'Ages 8–10 (Female)',8,  10, 'Female', 10)
ON CONFLICT DO NOTHING;

-- Capacity groups for Daycare
INSERT INTO program_capacity_groups (program_slug, label, min_age, max_age, gender, max_students)
VALUES
  ('daycare', 'Ages 2–4 (Any)', 2, 4, 'Any', 15),
  ('daycare', 'Ages 5–6 (Any)', 5, 6, 'Any', 15)
ON CONFLICT DO NOTHING;

-- Capacity groups for adult programs (wide age range, Any gender)
INSERT INTO program_capacity_groups (program_slug, label, min_age, max_age, gender, max_students)
VALUES
  ('arabic-adult-women', 'Adults (Female)', 18, 99, 'Female', 20),
  ('adult-tajweed',      'Adults (Any)',    18, 99, 'Any',    20)
ON CONFLICT DO NOTHING;

-- Bank accounts
INSERT INTO bank_accounts (bank_name, account_number, holder_name, instructions)
VALUES
  ('CBE',      '1000123456789', 'Hafsa Madrassa', 'Transfer the exact amount and upload your receipt.'),
  ('Telebirr', '0912345678',    'Hafsa Madrassa', 'Send to this Telebirr number and upload your screenshot.'),
  ('Awash',    '0123456789012', 'Hafsa Madrassa', 'Transfer the exact amount and upload your receipt.'),
  ('Dashen',   '0987654321098', 'Hafsa Madrassa', 'Transfer the exact amount and upload your receipt.')
ON CONFLICT DO NOTHING;