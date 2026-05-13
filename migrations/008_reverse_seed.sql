-- Revert incorrect translations

-- Programs
UPDATE programs SET
  name_am = NULL,
  name_ar = NULL
WHERE slug IN (
  'quran-bootcamp',
  'daycare',
  'arabic-adult-women',
  'adult-tajweed'
);

-- Capacity groups
UPDATE program_capacity_groups SET
  label_am = NULL,
  label_ar = NULL
WHERE program_slug IN (
  'quran-bootcamp',
  'daycare',
  'arabic-adult-women',
  'adult-tajweed'
);

-- Bank accounts
UPDATE bank_accounts SET
  bank_name_am = NULL,
  bank_name_ar = NULL,
  instructions_am = NULL,
  instructions_ar = NULL
WHERE bank_name IN (
  'CBE',
  'Telebirr',
  'Awash',
  'Dashen'
);