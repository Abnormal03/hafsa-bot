module.exports = {
    // Language selection
    chooseLanguage: 'الرجاء اختيار اللغة',
    welcomeBack: 'مرحباً! اكتب /start لبدء التسجيل.',
    registrationCancelled: '❌ تم إلغاء التسجيل. اكتب /start للبدء من جديد.',
    unknownCommand: 'لم أفهم ذلك. اكتب /start للبدء.',

    // Program listing
    selectProgram: '📋 الرجاء اختيار البرنامج للتسجيل:',
    spotsLeft: (n) => `${n} مقعد متبقي`,
    spotsFull: '🔴 ممتلئ',
    spotsOpen: '',
    noPrograms: 'لا توجد برامج متاحة حالياً. يرجى المحاولة لاحقاً.',
    programFull: '⛔ هذا البرنامج ممتلئ حالياً. يرجى المحاولة لاحقاً.',
    programUnavailable: '⛔ هذا البرنامج لا يقبل التسجيل حالياً.',
    capacityHeader: (name) => `*${name}*`,
    capacityRow: (label, status) => `• ${label} ${status}`,

    // Parent info
    enterFatherName: '👨 الرجاء إدخال الاسم الكامل للأب:',
    enterFatherPhone: '📞 الرجاء إدخال رقم هاتف الأب (مثال: 0912345678):',
    enterMotherName: '👩 الرجاء إدخال الاسم الكامل للأم:',
    enterMotherPhone: '📞 الرجاء إدخال رقم هاتف الأم (مثال: 0912345678):',
    invalidPhone: '❌ رقم الهاتف غير صحيح. يجب أن يبدأ بـ 09 أو 07 ويتكون من 10 أرقام. يرجى المحاولة مجدداً:',

    // Participant info
    participantHeader: (n) => `👤 *المشارك ${n}*`,
    enterFullName: 'الرجاء إدخال الاسم الكامل:',
    enterAge: 'الرجاء إدخال عمر المشارك (مثال: 7):',
    invalidAge: '❌ العمر غير صحيح. يرجى إدخال رقم صحيح بين 1 و 99:',
    selectGender: 'الرجاء اختيار الجنس:',
    genderMale: '👦 ذكر',
    genderFemale: '👧 أنثى',
    enterSchoolGrade: '🏫 الرجاء إدخال الصف الدراسي (مثال: الصف 3):',

    // Capacity errors
    capacityFull: '⛔ عذراً، التسجيل لهذه الفئة العمرية والجنس ممتلئ حالياً.',
    noCapacityGroup: '⛔ عذراً، هذا البرنامج غير متاح لعمر أو جنس هذا المشارك.',

    // Additional participants
    addAnotherParticipant: (n) => `✅ تمت إضافة المشارك ${n}. هل تريد إضافة مشارك آخر؟`,
    btnAddAnother: '➕ إضافة آخر',
    btnContinueToPayment: '💳 المتابعة إلى الدفع',

    noCapacityGroupHint: (age, gender) =>
        `لم يُعثر على مجموعة للعمر ${age} (${gender}). يمكنك تسجيل مشارك آخر.`,
    capacityFullHint: 'يمكنك تسجيل مشارك آخر بدلاً من ذلك.',

    noParticipantsYet: 'هل تريد تجربة مشارك آخر، أم إلغاء التسجيل؟',

    feeSummary: (count, fee, total) =>
        `👥 المشاركون: ${count}\n💰 الرسوم لكل مشارك: ${fee} ريال\n💵 المبلغ الإجمالي: *${total} ريال*`,

    selectBank: '🏦 الرجاء اختيار طريقة الدفع:',

    bankDetails: (bankName, holderName, accountNumber, instructions, total) =>
        `🏦 *${bankName}*\n` +
        `👤 اسم الحساب: ${holderName}\n` +
        `🔢 رقم الحساب: \`${accountNumber}\`\n\n` +
        `${instructions}\n\n` +
        `💵 الرجاء إرسال *${total} ريال* بالضبط`,

    howWouldYouLikeToPay: 'كيف تريد تأكيد دفعتك؟',
    btnUploadReceipt: '📸 رفع صورة الإيصال',
    btnEnterReference: '🔢 إدخال رقم المرجع',

    uploadReceiptPrompt: '📸 الرجاء رفع لقطة شاشة أو صورة إيصال الدفع:',
    receiptUploadFailed: '❌ لم يتم استلام الصورة. يرجى إعادة الإرسال:',

    enterReferencePrompt: '🔢 الرجاء إدخال رقم مرجع المعاملة:',

    savingRegistration: '⏳ جاري حفظ تسجيلك...',

    confirmationMessage: (id, programName, participantCount, total, bankName, paymentMethod) =>
        `✅ *تم التسجيل بنجاح!*\n\n` +
        `🆔 رقم التسجيل: *${id}*\n` +
        `📚 البرنامج: ${programName}\n` +
        `👥 المشاركون: ${participantCount}\n` +
        `💵 المبلغ الإجمالي: *${total} ريال*\n` +
        `🏦 البنك: ${bankName}\n` +
        `💳 طريقة الدفع: ${paymentMethod}\n\n` +
        `_دفعتك قيد المراجعة. سنتواصل معك بعد التأكيد. شكراً!_`,

    paymentMethodPhoto: 'صورة الإيصال',
    paymentMethodReference: 'رقم المرجع',

    savingError: '❌ حدث خطأ أثناء حفظ تسجيلك. يرجى المحاولة مجدداً أو التواصل معنا.',

    whatNext: 'ماذا تريد أن تفعل بعد ذلك؟',

    programDescription: (name, description, fee) =>
        `📚 *${name}*\n\n` +
        `${description}\n\n` +
        `💰 الرسوم: *${fee} ريال* لكل مشارك`,
    btnContinueToRegister: '✅ متابعة للتسجيل',
    btnBackToPrograms: '🔙 العودة إلى البرامج',

    registrationAccepted: (id) =>
        `✅ *أخبار رائعة!*\n\nتم *قبول* تسجيلك (المعرف: *${id}*).\n\nأهلاً بك في مدرسة حفصة! سنتواصل معك قريباً بمزيد من التفاصيل.`,
    registrationRejected: (id) =>
        `❌ *تحديث التسجيل*\n\nللأسف تم *رفض* تسجيلك (المعرف: *${id}*).\n\nقد يكون ذلك بسبب مشكلة في الدفع. يرجى التواصل معنا للمزيد من المعلومات.`,


    isNewOrReturning: (name) => `هل *${name}* طالب جديد أم عائد؟`,
    btnConfirmReturning: '✅ نعم، طالب عائد',
    btnConfirmNew: '🆕 لا، هذا طالب جديد',

    feeIntervalMonthly: 'الرسوم الشهرية',
    feeIntervalOneTime: 'رسوم البرنامج',

    participantFeeNew: (name, regFee, programFee, interval, total) =>
        `📊 *${name}* — 🆕 طالب جديد\n` +
        `  • رسوم التسجيل: ${regFee} ريال\n` +
        `  • ${interval}: ${programFee} ريال\n` +
        `  • المجموع الفرعي: *${total} ريال*`,

    participantFeeReturning: (name, programFee, interval) =>
        `📊 *${name}* — 🔄 طالب عائد\n` +
        `  • ${interval}: *${programFee} ريال*`,

    participantFeeStandard: (name, programFee, interval) =>
        `📊 *${name}*\n` +
        `  • ${interval}: *${programFee} ريال*`,

    totalAmount: (total) => `\n💵 *المبلغ الإجمالي: ${total} ريال*`,

    someGroupsFull: '⛔ البرامج التالية ممتلئة حالياً:',

    returningAgeRestriction: (minAge, maxAge) =>
        `⛔ يجب أن يكون عمر الطلاب العائدين لهذه المجموعة بين *${minAge}–${maxAge}* سنة.\n` +
        `هذا المشارك لا يستوفي شروط إعادة التسجيل في هذه المجموعة.`,

    birthCertificatePrompt:
        '📄 *شهادة الميلاد مطلوبة*\n\n' +
        'تتطلب هذه الفئة العمرية شهادة ميلاد للطلاب الجدد.\n' +
        'يرجى رفع صورة أو مسح ضوئي لشهادة الميلاد للمتابعة:',
    birthCertificateInvalid:
        '❌ يرجى إرسال شهادة الميلاد كصورة. لا تُقبل أنواع الملفات الأخرى:',
    birthCertificateUploaded: '✅ تم استلام شهادة الميلاد.',
};