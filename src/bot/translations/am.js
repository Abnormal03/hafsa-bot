module.exports = {
    // Language selection
    chooseLanguage: 'እባክዎ ቋንቋ ይምረጡ',
    welcomeBack: 'እንኳን ደህና መጡ!',
    registrationCancelled: '❌ ምዝገባ ተሰርዟል። እንደገና ለመጀመር /start ይጻፉ።',
    unknownCommand: 'አልገባኝም። ለመጀመር /start ይጻፉ።',

    // Program listing
    selectProgram: '📋 እባክዎ ለመመዝገብ ፕሮግራም ይምረጡ:',
    spotsLeft: (n) => `${n} ቦታ ቀርቷል`,
    spotsFull: '🔴 ሞልቷል',
    spotsOpen: '',
    noPrograms: 'በአሁኑ ጊዜ ምንም ፕሮግራም አልተገኘም። እባክዎ ቆየት ብለው ይሞክሩ።',
    programFull: '⛔ ይህ ፕሮግራም በአሁኑ ጊዜ ሞልቷል። እባክዎ ቆየት ብለው ይሞክሩ።',
    programUnavailable: '⛔ ይህ ፕሮግራም በአሁኑ ጊዜ ምዝገባ አይቀበልም።',
    capacityHeader: (name) => `*${name}*`,
    capacityRow: (label, status) => `• ${label} ${status}`,

    // Parent info
    enterFatherName: '👨 እባክዎ የአባቱን ሙሉ ስም ያስገቡ:',
    enterFatherPhone: '📞 እባክዎ የአባቱን ስልክ ቁጥር ያስገቡ (ምሳሌ፡ 0912345678):',
    enterMotherName: '👩 እባክዎ የእናቱን ሙሉ ስም ያስገቡ:',
    enterMotherPhone: '📞 እባክዎ የእናቱን ስልክ ቁጥር ያስገቡ (ምሳሌ፡ 0912345678):',
    invalidPhone: '❌ ስልክ ቁጥሩ ትክክል አይደለም። በ09 ወይም 07 መጀመር እና 10 አሃዝ መሆን አለበት። እንደገና ይሞክሩ:',

    // Participant info
    participantHeader: (n) => `👤 *ተሳታፊ ${n}*`,
    enterFullName: 'እባክዎ ሙሉ ስሙን ያስገቡ:',
    enterAge: 'እባክዎ የተሳታፊውን ዕድሜ ያስገቡ (ምሳሌ፡ 7):',
    invalidAge: '❌ ዕድሜው ትክክል አይደለም። ከ1 እስከ 99 ያለ ቁጥር ያስገቡ:',
    selectGender: 'እባክዎ ጾታ ይምረጡ:',
    genderMale: '👦 ወንድ',
    genderFemale: '👧 ሴት',
    enterSchoolGrade: '🏫 እባክዎ የትምህርት ክፍል ያስገቡ (ምሳሌ፡ ክፍል 3):',

    // Capacity errors
    capacityFull: '⛔ ይቅርታ፣ ለዚህ ዕድሜ እና ጾታ ቡድን ምዝገባ ሞልቷል።',
    noCapacityGroup: '⛔ ይቅርታ፣ ይህ ፕሮግራም ለዚህ ተሳታፊ ዕድሜ ወይም ጾታ አይገኝም።',

    // Additional participants
    addAnotherParticipant: (n) => `✅ ተሳታፊ ${n} ተጨምሯል። ሌላ ተሳታፊ መጨመር ይፈልጋሉ?`,
    btnAddAnother: '➕ ሌላ ጨምር',
    btnContinueToPayment: '💳 ወደ ክፍያ ቀጥል',

    noCapacityGroupHint: (age, gender) =>
        `ዕድሜ ${age} (${gender}) ላለው ቡድን አልተገኘም። ሌላ ተሳታፊ መመዝገብ ይችላሉ።`,
    capacityFullHint: 'ሌላ ተሳታፊ ለመመዝገብ መሞከር ይችላሉ።',

    noParticipantsYet: 'ሌላ ተሳታፊ ለመሞከር ወይም ምዝገባን ለመሰረዝ ይፈልጋሉ?',

    feeSummary: (count, fee, total) =>
        `👥 ተሳታፊዎች: ${count}\n💰 ለእያንዳንዱ ተሳታፊ ክፍያ: ${fee} ብር\n💵 ጠቅላላ መጠን: *${total} ብር*`,

    selectBank: '🏦 እባክዎ የክፍያ ዘዴ ይምረጡ:',

    bankDetails: (bankName, holderName, accountNumber, instructions, total) =>
        `🏦 *${bankName}*\n` +
        `👤 የሂሳብ ስም: ${holderName}\n` +
        `🔢 የሂሳብ ቁጥር: \`${accountNumber}\`\n\n` +
        `${instructions}\n\n` +
        `💵 እባክዎ ትክክለኛውን *${total} ብር* ይላኩ`,

    howWouldYouLikeToPay: 'ክፍያዎን እንዴት ማረጋገጥ ይፈልጋሉ?',
    btnUploadReceipt: '📸 ደረሰኝ ፎቶ ይላኩ',
    btnEnterReference: '🔢 የግብይት ቁጥር ያስገቡ',

    uploadReceiptPrompt: '📸 እባክዎ የክፍያ ደረሰኝ ስክሪንሾት ወይም ፎቶ ይላኩ:',
    receiptUploadFailed: '❌ ምስሉ አልተቀበለም። እባኮ እንደገና ለመላክ ይሞክሩ:',

    enterReferencePrompt: '🔢 እባክዎ የግብይት ቁጥርዎን (transaction number) ያስገቡ:',

    savingRegistration: '⏳ ምዝገባዎን በመመዝገብ ላይ...',

    confirmationMessage: (id, programName, participantCount, total, bankName, paymentMethod) =>
        `✅ *ምዝገባ ተሳክቷል!*\n\n` +
        `🆔 የምዝገባ መለያ: *${id}*\n` +
        `📚 ፕሮግራም: ${programName}\n` +
        `👥 ተሳታፊዎች: ${participantCount}\n` +
        `💵 ጠቅላላ መጠን: *${total} ብር*\n` +
        `🏦 ባንክ: ${bankName}\n` +
        `💳 የክፍያ ዘዴ: ${paymentMethod}\n\n` +
        `_ክፍያዎ በግምገማ ላይ ነው። ከተረጋገጠ በኋላ እናነጋግርዎታለን። ሰላም!_`,

    paymentMethodPhoto: 'የደረሰኝ ፎቶ',
    paymentMethodReference: 'የማጣቀሻ ቁጥር',

    savingError: '❌ ምዝገባዎን ሲያስቀምጥ ችግር ተፈጠረ። እንደገና ይሞክሩ ወይም ያግኙን።',

    whatNext: 'ቀጥሎ ምን ማድረግ ይፈልጋሉ?',

    programDescription: (name, description, fee) =>
        `📚 *${name}*\n\n` +
        `${description}\n\n` +
        `💰 ክፍያ: *${fee} ብር* በእያንዳንዱ ተሳታፊ`,
    btnContinueToRegister: '✅ ተቀብያለሁ፣ ቀጥል',
    btnBackToPrograms: '🔙 ወደ ፕሮግራሞች ተመለስ',

    registrationAccepted: (id) =>
        `✅ *ምዝገባው ተሳክቷል!*\n\nምዝገባዎ (መለያ: *${id}*) *ተቀብሏል*።\n\nወደ ሀፍሳ መድረሳ እንኳን ደህና መጡ! ተጨማሪ መረጃ እንሰጥዎታለን።`,
    registrationRejected: (id) =>
        `❌ *ምዝገባው አልተሳካም*\n\ምዝገባዎ (መለያ: *${id}*) *አልተቀበለም*።\n\nይህ በክፍያ ምክንያት ሊሆን ይችላል። ለበለጠ መረጃ እባክዎ ያግኙን።`,


    isNewOrReturning: (name) => `${name} - ከዚህ በፊት ተሳትፎ ያካል?`,
    btnConfirmReturning: '✅ አዎ',
    btnConfirmNew: '🆕 አይ፣ አዲስ ተማሪ ነው/ናት',

    feeIntervalMonthly: 'ወርሃዊ ክፍያ',
    feeIntervalOneTime: 'የፕሮግራም ክፍያ',

    participantFeeNew: (name, regFee, programFee, interval, total) =>
        `📊 *${name}* — 🆕 አዲስ ተማሪ\n` +
        `  • የምዝገባ ክፍያ: ${regFee} ብር\n` +
        `  • ${interval}: ${programFee} ብር\n` +
        `  • ድምር: *${total} ብር*`,

    participantFeeReturning: (name, programFee, interval) =>
        `📊 *${name}* — 🔄 ተመላሽ ተማሪ\n` +
        `  • ${interval}: *${programFee} ብር*`,

    participantFeeStandard: (name, programFee, interval) =>
        `📊 *${name}*\n` +
        `  • ${interval}: *${programFee} ብር*`,

    totalAmount: (total) => `\n💵 *ጠቅላላ: ${total} ብር*`,

    someGroupsFull: '⛔ የሚከተሉት ፕሮግራሞች በአሁኑ ጊዜ ሞልተዋል:',


    returningAgeRestriction: (minAge, maxAge) =>
        `⛔ ለዚህ ቡድን ተመላሽ ተማሪዎች ዕድሜያቸው *${minAge}–${maxAge}* መሆን አለበት።\n` +
        `ይህ ተሳታፊ ለዚህ ቡድን እንደገና ለመመዝገብ አይበቃም።`,

    birthCertificatePrompt:
        '📄 *የልደት ሰርተፊኬት ያስፈልጋል*\n\n' +
        'ይህ የዕድሜ ቡድን ለአዲስ ተማሪዎች የልደት ሰርተፊኬት ይጠይቃል።\n' +
        'ለመቀጠል እባክዎ የልደት ሰርተፊኬቱን ፎቶ ወይም ስካን ያስገቡ:',
    birthCertificateInvalid:
        '❌ እባክዎ የልደት ሰርተፊኬቱን እንደ ፎቶ ወይም ምስል ይላኩ። ሌሎች የፋይል አይነቶች አይቀበሉም:',
    birthCertificateUploaded: '✅ የልደት ሰርተፊኬት ተቀብሏል።',
};