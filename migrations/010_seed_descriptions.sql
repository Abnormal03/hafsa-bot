UPDATE programs SET
  description    = 'An intensive Quran memorization and recitation program for children aged 5–10. Students learn proper Tajweed rules and Quranic etiquette in a structured classroom environment.',
  description_am = 'ለ5–10 ዓመት ልጆች የቁርአን ትምህርት እና ንባብ ፕሮግራም። ተማሪዎች በደንብ የተዋቀረ የትምህርት ክፍል ውስጥ ትክክለኛ የትጅዊድ ደንቦችን እና የቁርአን ሥነ-ምግባርን ይማራሉ።',
  description_ar = 'برنامج مكثف لحفظ القرآن الكريم وتلاوته للأطفال من سن 5 إلى 10 سنوات. يتعلم الطلاب أحكام التجويد وآداب القرآن في بيئة صفية منظمة.'
WHERE slug = 'quran-bootcamp';

UPDATE programs SET
  description    = 'A full-day childcare program for children aged 2–6. Combines Islamic values, early learning activities, and supervised play in a safe and nurturing environment.',
  description_am = 'ለ2–6 ዓመት ልጆች የቀን እንክብካቤ ፕሮግራም። የእስላማዊ እሴቶችን፣ የቅድመ ትምህርት እንቅስቃሴዎችን እና በደህንነቱ በተጠበቀ አካባቢ የሚደረግ ቁጥጥር ያለው ጨዋታን ያጣምራል።',
  description_ar = 'برنامج رعاية نهارية كاملة للأطفال من سن 2 إلى 6 سنوات. يجمع بين القيم الإسلامية وأنشطة التعلم المبكر واللعب المشرف في بيئة آمنة ومحفزة.'
WHERE slug = 'daycare';

UPDATE programs SET
  description    = 'An Arabic language course designed specifically for adult women. Covers reading, writing, and conversational Arabic with a focus on understanding the Quran and daily Islamic vocabulary.',
  description_am = 'ለአዋቂ ሴቶች በተለይ የተዘጋጀ የአረብኛ ቋንቋ ኮርስ። ቁርአንን ለመረዳት እና ዕለታዊ እስላማዊ ቃላትን ለማወቅ በማተኮር ንባብ፣ ጽሕፈት እና ውይይት አረብኛን ያካትታል።',
  description_ar = 'دورة في اللغة العربية مصممة خصيصاً للنساء البالغات. تشمل القراءة والكتابة والمحادثة باللغة العربية مع التركيز على فهم القرآن الكريم والمفردات الإسلامية اليومية.'
WHERE slug = 'arabic-adult-women';

UPDATE programs SET
  description    = 'A Tajweed course for adults covering the rules of proper Quranic recitation. Suitable for beginners and those looking to improve their recitation accuracy and fluency.',
  description_am = 'ለአዋቂዎች የቁርአን ንባብ ትክክለኛ ደንቦችን የሚሸፍን የትጅዊድ ኮርስ። ለጀማሪዎች እና የንባብ ትክክለኛነታቸውን እና ድምጻቸውን ለማሻሻል ለሚፈልጉ ሰዎች ተስማሚ።',
  description_ar = 'دورة تجويد للبالغين تغطي أحكام التلاوة الصحيحة للقرآن الكريم. مناسبة للمبتدئين والراغبين في تحسين دقة تلاوتهم وطلاقتهم.'
WHERE slug = 'adult-tajweed';