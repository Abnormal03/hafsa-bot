-- Quran Bootcamp: one-time fee, has returning discount
UPDATE programs SET
  has_returning_discount = TRUE,
  fee_interval           = 'one_time',
  registration_fee       = 200,   -- new only, one-time
  fee                    = 500,   -- new student program fee
  returning_fee          = 350    -- returning student program fee
WHERE slug = 'quran-bootcamp';

-- Daycare: monthly fee, has returning discount
UPDATE programs SET
  has_returning_discount = TRUE,
  fee_interval           = 'monthly',
  registration_fee       = 300,   -- new only, one-time on top of first month
  fee                    = 800,   -- new student monthly
  returning_fee          = 650    -- returning student monthly
WHERE slug = 'daycare';

-- Arabic for Adult Women: monthly, no returning discount
UPDATE programs SET
  has_returning_discount = FALSE,
  fee_interval           = 'monthly',
  registration_fee       = 0,
  fee                    = 400,
  returning_fee          = 400
WHERE slug = 'arabic-adult-women';

-- Adult Tajweed: monthly, no returning discount
UPDATE programs SET
  has_returning_discount = FALSE,
  fee_interval           = 'monthly',
  registration_fee       = 0,
  fee                    = 350,
  returning_fee          = 350
WHERE slug = 'adult-tajweed';