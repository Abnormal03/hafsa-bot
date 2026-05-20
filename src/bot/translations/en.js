module.exports = {
    // Language selection
    chooseLanguage: 'Please choose your language',
    welcomeBack: 'Welcome to Hafsa bot!',
    registrationCancelled: '❌ Registration cancelled. Type /start to begin again.',
    unknownCommand: "I didn't understand that. Type /start to begin.",

    // Program listing
    selectProgram: '📋 Please select a program to register for:',
    spotsLeft: (n) => `${n} spot${n === 1 ? '' : 's'} left`,
    spotsFull: '🔴 FULL',
    spotsOpen: '',
    noPrograms: 'No programs are currently available. Please check back later.',
    programFull: '⛔ This program is currently full. Please check back later.',
    programUnavailable: '⛔ This program is not currently accepting registrations.',
    capacityHeader: (name) => `*${name}*`,
    capacityRow: (label, status) => `• ${label} ${status}`,

    // Parent info
    enterFatherName: "👨 Please enter the father's full name:",
    enterFatherPhone: "📞 Please enter the father's phone number (e.g. 0912345678):",
    enterMotherName: "👩 Please enter the mother's full name:",
    enterMotherPhone: "📞 Please enter the mother's phone number (e.g. 0912345678):",
    invalidPhone: '❌ Invalid phone number. It must start with 09 or 07 and be exactly 10 digits. Please try again:',

    // Participant info
    participantHeader: (n) => `👤 *Participant ${n}*`,
    enterFullName: 'Please enter the full name:',
    enterAge: 'Please enter the participant\'s age (e.g. 7):',
    invalidAge: '❌ Invalid age. Please enter a whole number between 1 and 99:',
    selectGender: 'Please select gender:',
    genderMale: '👦 Male',
    genderFemale: '👧 Female',
    enterSchoolGrade: '🏫 Please enter the school grade (e.g. Grade 3):',

    // Capacity errors
    capacityFull: '⛔ Sorry, registration for this age and gender group is currently full.',
    noCapacityGroup: '⛔ Sorry, this program is not available for this participant\'s age or gender.',

    // Additional participants
    addAnotherParticipant: (n) => `✅ Participant ${n} added. Would you like to add another participant?`,
    btnAddAnother: '➕ Add Another',
    btnContinueToPayment: '💳 Continue to Payment',

    noCapacityGroupHint: (age, gender) =>
        `No group found for age ${age} (${gender}). You can try registering a different participant.`,
    capacityFullHint: 'You can try registering a different participant instead.',

    noParticipantsYet: 'Would you like to try a different participant, or cancel registration?',


    // Fee summary
    feeSummary: (count, fee, total) =>
        `👥 Participants: ${count}\n💰 Fee per participant: ${fee} ETB\n💵 Total amount: *${total} ETB*`,

    // Bank selection
    selectBank: '🏦 Please select a payment method:',

    // Bank details
    bankDetails: (bankName, holderName, accountNumber, instructions, total) =>
        `🏦 *${bankName}*\n` +
        `👤 Account Name: ${holderName}\n` +
        `🔢 Account Number: \`${accountNumber}\`\n\n` +
        `${instructions}\n\n` +
        `💵 Please send exactly *${total} ETB*`,

    // Payment method choice
    howWouldYouLikeToPay: 'How would you like to confirm your payment?',
    btnUploadReceipt: '📸 Upload Receipt Photo',
    btnEnterReference: '🔢 Enter Reference Number',

    // Receipt upload
    uploadReceiptPrompt: '📸 Please upload a screenshot or photo of your payment receipt:',
    receiptUploadFailed: '❌ Could not receive the image. Please try sending it again:',

    // Reference number
    enterReferencePrompt: '🔢 Please enter your transaction reference number:',

    // Saving
    savingRegistration: '⏳ Saving your registration...',

    // Confirmation
    confirmationMessage: (id, programName, participantCount, total, bankName, paymentMethod) =>
        `✅ *Registration Successful!*\n\n` +
        `🆔 Registration ID: *${id}*\n` +
        `📚 Program: ${programName}\n` +
        `👥 Participants: ${participantCount}\n` +
        `💵 Total Amount: *${total} ETB*\n` +
        `🏦 Bank: ${bankName}\n` +
        `💳 Payment Method: ${paymentMethod}\n\n` +
        `_Your payment is under review. We will contact you once confirmed. Thank you!_`,

    paymentMethodPhoto: 'Receipt Photo',
    paymentMethodReference: 'Reference Number',

    // Errors
    savingError: '❌ Something went wrong while saving your registration. Please try again or contact us.',

    whatNext: 'What would you like to do next?',

    programDescription: (name, description, fee) =>
        `📚 *${name}*\n\n` +
        `${description}\n\n` +
        `💰 Fee: *${fee} ETB* per participant`,
    btnContinueToRegister: '✅ Continue to Register',
    btnBackToPrograms: '🔙 Back to Programs',

    registrationAccepted: (id) =>
        `✅ *Great news!*\n\nYour registration (ID: *${id}*) has been *accepted*.\n\nWelcome to Hafsa Madrassa! We will be in touch with further details.`,
    registrationRejected: (id) =>
        `❌ *Registration Update*\n\nUnfortunately your registration (ID: *${id}*) has been *rejected*.\n\nThis may be due to payment issues. Please contact us for more information.`,


    // Returning student detection
    isNewOrReturning: (name) => `Is *${name}* a new or returning student?`,
    btnConfirmReturning: '✅ Yes, returning student',
    btnConfirmNew: '🆕 No, this is a new student',

    // Fee interval label
    feeIntervalMonthly: 'monthly fee',
    feeIntervalOneTime: 'program fee',

    // Fee breakdown per participant
    participantFeeNew: (name, regFee, programFee, interval, total) =>
        `📊 *${name}* — 🆕 New Student\n` +
        `  • Registration fee: ${regFee} ETB\n` +
        `  • ${interval}: ${programFee} ETB\n` +
        `  • Subtotal: *${total} ETB*`,

    participantFeeReturning: (name, programFee, interval) =>
        `📊 *${name}* — 🔄 Returning Student\n` +
        `  • ${interval}: *${programFee} ETB*`,

    participantFeeStandard: (name, programFee, interval) =>
        `📊 *${name}*\n` +
        `  • ${interval}: *${programFee} ETB*`,

    totalAmount: (total) => `\n💵 *Total due: ${total} ETB*`,

    someGroupsFull: '⛔ The following programs are currently full:',

    returningAgeRestriction: (minAge, maxAge) =>
        `⛔ Returning students for this group must be between *${minAge}–${maxAge}* years old.\n` +
        `This participant does not qualify for re-enrollment in this group.`,

    birthCertificatePrompt:
        '📄 *Birth certificate required*\n\n' +
        'This age group requires a birth certificate for new students.\n' +
        'Please upload a photo or scan of the birth certificate to continue:',
    birthCertificateInvalid:
        '❌ Please send the birth certificate as a photo or image. Other file types are not accepted:',
    birthCertificateUploaded: '✅ Birth certificate received.',
};