-- Program name translations
UPDATE programs SET
  name_am = 'የቁርአን ቡት ካምፕ',
  name_ar = 'معسكر القرآن'
WHERE slug = 'quran-bootcamp';

UPDATE programs SET
  name_am = 'የመዋለ ሕጻናት',
  name_ar = 'الحضانة'
WHERE slug = 'daycare';

UPDATE programs SET
  name_am = 'አረብኛ ለአዋቂ ሴቶች',
  name_ar = 'اللغة العربية للنساء البالغات'
WHERE slug = 'arabic-adult-women';

UPDATE programs SET
  name_am = 'የአዋቂዎች ትጅዊድ',
  name_ar = 'تجويد للبالغين'
WHERE slug = 'adult-tajweed';

-- Capacity group label translations for quran-bootcamp
UPDATE program_capacity_groups SET
  label_am = 'ዕድሜ 5–7 (ወንድ)',
  label_ar = 'أعمار 5–7 (ذكر)'
WHERE program_slug = 'quran-bootcamp' AND gender = 'Male' AND min_age = 5;

UPDATE program_capacity_groups SET
  label_am = 'ዕድሜ 5–7 (ሴት)',
  label_ar = 'أعمار 5–7 (أنثى)'
WHERE program_slug = 'quran-bootcamp' AND gender = 'Female' AND min_age = 5;

UPDATE program_capacity_groups SET
  label_am = 'ዕድሜ 8–10 (ወንድ)',
  label_ar = 'أعمار 8–10 (ذكر)'
WHERE program_slug = 'quran-bootcamp' AND gender = 'Male' AND min_age = 8;

UPDATE program_capacity_groups SET
  label_am = 'ዕድሜ 8–10 (ሴት)',
  label_ar = 'أعمار 8–10 (أنثى)'
WHERE program_slug = 'quran-bootcamp' AND gender = 'Female' AND min_age = 8;

-- Capacity group label translations for daycare
UPDATE program_capacity_groups SET
  label_am = 'ዕድሜ 2–4 (ሁሉም)',
  label_ar = 'أعمار 2–4 (الجميع)'
WHERE program_slug = 'daycare' AND min_age = 2;

UPDATE program_capacity_groups SET
  label_am = 'ዕድሜ 5–6 (ሁሉም)',
  label_ar = 'أعمار 5–6 (الجميع)'
WHERE program_slug = 'daycare' AND min_age = 5;

-- Capacity group label translations for adult programs
UPDATE program_capacity_groups SET
  label_am = 'አዋቂዎች (ሴት)',
  label_ar = 'بالغات (إناث)'
WHERE program_slug = 'arabic-adult-women';

UPDATE program_capacity_groups SET
  label_am = 'አዋቂዎች (ሁሉም)',
  label_ar = 'بالغون (الجميع)'
WHERE program_slug = 'adult-tajweed';

-- Bank account translations
UPDATE bank_accounts SET
  bank_name_am = 'የኢትዮጵያ ንግድ ባንክ',
  bank_name_ar = 'البنك التجاري الإثيوبي',
  instructions_am = 'ትክክለኛውን መጠን ያስተላልፉ እና ደረሰኝዎን ያስገቡ።',
  instructions_ar = 'حوّل المبلغ المحدد وارفع إيصالك.'
WHERE bank_name = 'CBE';

UPDATE bank_accounts SET
  bank_name_am = 'ቴሌብር',
  bank_name_ar = 'تيليبر',
  instructions_am = 'ወደዚህ ቴሌብር ቁጥር ይላኩ እና ስክሪንሾቱን ያስገቡ።',
  instructions_ar = 'أرسل إلى رقم تيليبر هذا وارفع لقطة الشاشة.'
WHERE bank_name = 'Telebirr';

UPDATE bank_accounts SET
  bank_name_am = 'አዋሽ ባንክ',
  bank_name_ar = 'بنك عواش',
  instructions_am = 'ትክክለኛውን መጠን ያስተላልፉ እና ደረሰኝዎን ያስገቡ።',
  instructions_ar = 'حوّل المبلغ المحدد وارفع إيصالك.'
WHERE bank_name = 'Awash';

UPDATE bank_accounts SET
  bank_name_am = 'ዳሽን ባንክ',
  bank_name_ar = 'بنك داشن',
  instructions_am = 'ትክክለኛውን መጠን ያስተላልፉ እና ደረሰኝዎን ያስገቡ።',
  instructions_ar = 'حوّل المبلغ المحدد وارفع إيصالك.'
WHERE bank_name = 'Dashen';