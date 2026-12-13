-- Starter catalog retained from the original seed, with the requested payment accounts.
-- Review fees and capacities before using them in production.

BEGIN;

INSERT INTO programs (
  name, name_am, name_ar, slug, type,
  description, description_am, description_ar,
  fee, fee_interval, needs_school_grade, needs_parent_info,
  has_returning_discount, registration_fee, returning_fee,
  accepting_registrations
)
VALUES
  (
    'Quran Bootcamp', 'የቁርአን ቡት ካምፕ', 'معسكر القرآن',
    'quran-bootcamp', 'Quran Bootcamp',
    'For boys and girls ages 5–10. Participants are placed in separate male and female groups for ages 5–7 and 8–10. The program focuses on Quran memorization, recitation, and Tajweed practice in a structured learning environment.',
    'ለ5–10 ዓመት ወንዶችና ሴቶች። ተሳታፊዎች በ5–7 እና 8–10 ዓመት ክልሎች በተለያዩ የወንዶችና የሴቶች ቡድኖች ይመደባሉ። ፕሮግራሙ በቁርአን ማስታወስ፣ ንባብና የትጅዊድ ልምምድ ላይ ያተኩራል።',
    'للأولاد والبنات من سن 5 إلى 10 سنوات. يُوزّع المشاركون على مجموعات منفصلة للذكور والإناث ضمن الفئتين 5–7 و8–10 سنوات. يركز البرنامج على حفظ القرآن وتلاوته والتدرب على أحكام التجويد ضمن بيئة تعليمية منظمة.',
    500, 'one_time', TRUE, TRUE, TRUE, 200, 350, TRUE
  ),
  (
    'Daycare', 'የመዋለ ሕጻናት', 'الحضانة',
    'daycare', 'Daycare',
    'For children ages 2–6 of any gender, with mixed-gender groups for ages 2–4 and 5–6. This full-day childcare program combines supervised play, early learning activities, and daily care in a safe environment.',
    'ለ2–6 ዓመት የሁሉም ጾታ ልጆች። ዕድሜያቸው 2–4 እና 5–6 የሆኑ ልጆች በተቀላቀሉ ቡድኖች ይመደባሉ። ይህ የሙሉ ቀን የሕፃናት እንክብካቤ ፕሮግራም ቁጥጥር ያለው ጨዋታን፣ የቅድመ ትምህርት እንቅስቃሴዎችንና ዕለታዊ እንክብካቤን በደህንነቱ በተጠበቀ አካባቢ ያቀርባል።',
    'للأطفال من سن 2 إلى 6 سنوات من جميع الأجناس، ضمن مجموعات مختلطة للفئتين 2–4 و5–6 سنوات. يجمع برنامج الرعاية النهارية طوال اليوم بين اللعب تحت الإشراف وأنشطة التعلم المبكر والرعاية اليومية في بيئة آمنة.',
    800, 'monthly', TRUE, TRUE, TRUE, 300, 650, TRUE
  ),
  (
    'Arabic for Adult Women', 'አረብኛ ለአዋቂ ሴቶች', 'اللغة العربية للنساء البالغات',
    'arabic-adult-women', 'Arabic for Adult Women',
    'For women ages 18–99. This Arabic language course develops reading, writing, listening, and conversation skills through guided lessons and practical activities.',
    'ለ18–99 ዓመት ሴቶች። ይህ የአረብኛ ቋንቋ ኮርስ በተመሩ ትምህርቶችና ተግባራዊ ልምምዶች የማንበብ፣ የመጻፍ፣ የማዳመጥና የውይይት ችሎታዎችን ያዳብራል።',
    'للنساء من سن 18 إلى 99 عاماً. تطور دورة اللغة العربية مهارات القراءة والكتابة والاستماع والمحادثة من خلال دروس موجهة وأنشطة عملية.',
    400, 'monthly', FALSE, FALSE, FALSE, 0, 400, TRUE
  ),
  (
    'Adult Tajweed', 'የአዋቂዎች ትጅዊድ', 'تجويد للبالغين',
    'adult-tajweed', 'Adult Tajweed',
    'For adults ages 18–99 of any gender. This course introduces the rules of Tajweed and helps participants improve the accuracy, fluency, and confidence of their Quranic recitation.',
    'ለ18–99 ዓመት የሁሉም ጾታ አዋቂዎች። ይህ ኮርስ የትጅዊድ ደንቦችን ያስተዋውቃል፤ ተሳታፊዎችም የቁርአን ንባባቸውን ትክክለኛነት፣ ቅልጥፍናና በራስ መተማመን እንዲያሻሽሉ ይረዳል።',
    'للبالغين من سن 18 إلى 99 عاماً من جميع الأجناس. تقدم الدورة أحكام التجويد وتساعد المشاركين على تحسين دقة تلاوتهم للقرآن وطلاقتها وثقتهم بها.',
    350, 'monthly', FALSE, FALSE, FALSE, 0, 350, TRUE
  )
ON CONFLICT (slug) DO UPDATE SET
  description = EXCLUDED.description,
  description_am = EXCLUDED.description_am,
  description_ar = EXCLUDED.description_ar;

WITH starter_groups (
  program_slug, label, label_am, label_ar,
  min_age, max_age, gender, max_students
) AS (
  VALUES
    ('quran-bootcamp', 'Ages 5–7 (Male)', 'ዕድሜ 5–7 (ወንድ)', 'أعمار 5–7 (ذكر)', 5, 7, 'Male', 10),
    ('quran-bootcamp', 'Ages 5–7 (Female)', 'ዕድሜ 5–7 (ሴት)', 'أعمار 5–7 (أنثى)', 5, 7, 'Female', 10),
    ('quran-bootcamp', 'Ages 8–10 (Male)', 'ዕድሜ 8–10 (ወንድ)', 'أعمار 8–10 (ذكر)', 8, 10, 'Male', 10),
    ('quran-bootcamp', 'Ages 8–10 (Female)', 'ዕድሜ 8–10 (ሴት)', 'أعمار 8–10 (أنثى)', 8, 10, 'Female', 10),
    ('daycare', 'Ages 2–4 (Any)', 'ዕድሜ 2–4 (ሁሉም)', 'أعمار 2–4 (الجميع)', 2, 4, 'Any', 15),
    ('daycare', 'Ages 5–6 (Any)', 'ዕድሜ 5–6 (ሁሉም)', 'أعمار 5–6 (الجميع)', 5, 6, 'Any', 15),
    ('arabic-adult-women', 'Adults (Female)', 'አዋቂዎች (ሴት)', 'بالغات (إناث)', 18, 99, 'Female', 20),
    ('adult-tajweed', 'Adults (Any)', 'አዋቂዎች (ሁሉም)', 'بالغون (الجميع)', 18, 99, 'Any', 20)
)
INSERT INTO program_capacity_groups (
  program_slug, label, label_am, label_ar,
  min_age, max_age, gender, max_students
)
SELECT
  g.program_slug, g.label, g.label_am, g.label_ar,
  g.min_age, g.max_age, g.gender, g.max_students
FROM starter_groups AS g
WHERE NOT EXISTS (
  SELECT 1
  FROM program_capacity_groups AS existing
  WHERE existing.program_slug = g.program_slug
    AND existing.min_age = g.min_age
    AND existing.max_age = g.max_age
    AND existing.gender = g.gender
);

-- Update existing CBE/Telebirr rows or add them if they are not present yet.
UPDATE bank_accounts
SET bank_name_am = 'ቴሌብር',
    bank_name_ar = 'تيليبر',
    account_number = '0963989890',
    holder_name = 'Abrham T.',
    instructions = 'Send the exact amount to this Telebirr number and upload your payment receipt.',
    instructions_am = 'ትክክለኛውን መጠን ወደዚህ ቴሌብር ቁጥር ይላኩ እና የክፍያ ደረሰኝዎን ያስገቡ።',
    instructions_ar = 'أرسل المبلغ المحدد إلى رقم تيليبر هذا وارفع إيصال الدفع.',
    is_active = TRUE
WHERE bank_name = 'Telebirr';

INSERT INTO bank_accounts (
  bank_name, bank_name_am, bank_name_ar, account_number, holder_name,
  instructions, instructions_am, instructions_ar, is_active
)
SELECT
  'Telebirr', 'ቴሌብር', 'تيليبر', '0963989890', 'Abrham T.',
  'Send the exact amount to this Telebirr number and upload your payment receipt.',
  'ትክክለኛውን መጠን ወደዚህ ቴሌብር ቁጥር ይላኩ እና የክፍያ ደረሰኝዎን ያስገቡ።',
  'أرسل المبلغ المحدد إلى رقم تيليبر هذا وارفع إيصال الدفع.', TRUE
WHERE NOT EXISTS (SELECT 1 FROM bank_accounts WHERE bank_name = 'Telebirr');

UPDATE bank_accounts
SET bank_name_am = 'የኢትዮጵያ ንግድ ባንክ',
    bank_name_ar = 'البنك التجاري الإثيوبي',
    account_number = '1000595495265',
    holder_name = 'Abrham T.',
    instructions = 'Transfer the exact amount to this CBE account and upload your payment receipt.',
    instructions_am = 'ትክክለኛውን መጠን ወደዚህ የCBE ሂሳብ ያስተላልፉ እና የክፍያ ደረሰኝዎን ያስገቡ።',
    instructions_ar = 'حوّل المبلغ المحدد إلى حساب البنك التجاري الإثيوبي وارفع إيصال الدفع.',
    is_active = TRUE
WHERE bank_name = 'CBE';

INSERT INTO bank_accounts (
  bank_name, bank_name_am, bank_name_ar, account_number, holder_name,
  instructions, instructions_am, instructions_ar, is_active
)
SELECT
  'CBE', 'የኢትዮጵያ ንግድ ባንክ', 'البنك التجاري الإثيوبي',
  '1000595495265', 'Abrham T.',
  'Transfer the exact amount to this CBE account and upload your payment receipt.',
  'ትክክለኛውን መጠን ወደዚህ የCBE ሂሳብ ያስተላልፉ እና የክፍያ ደረሰኝዎን ያስገቡ።',
  'حوّل المبلغ المحدد إلى حساب البنك التجاري الإثيوبي وارفع إيصال الدفع.', TRUE
WHERE NOT EXISTS (SELECT 1 FROM bank_accounts WHERE bank_name = 'CBE');

COMMIT;
