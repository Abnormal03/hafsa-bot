const { Scenes } = require('telegraf');
const { t } = require('../translations');
const { bankKeyboard } = require('../keyboards/bankKeyboard');
const { paymentMethodKeyboard } = require('../keyboards/paymentMethodKeyboard');
const { getActiveBanks, getBankById, saveRegistration,
    incrementCapacity, closeCapacityGroupIfFull } = require('../../db/queries');
const { localise } = require('../../utils/localise');

const { mainMenuKeyboard } = require('../keyboards/mainMenuKeyboard');

// to notify the admins...
const { notifyAdmins } = require('../../services/adminNotification');

const { buildFeeSummary } = require('../../utils/feeCalculator');

function getState(ctx) {
    return ctx.session.pay || {};
}

function setState(ctx, updates) {
    ctx.session.pay = { ...ctx.session.pay, ...updates };
}

const paymentScene = new Scenes.WizardScene(
    'payment',

    // ─── Step 0 — Show fee summary and bank selection ─────────────────────────
    async (ctx) => {
        const lang = ctx.session.lang || 'en';
        const { program, participants } = ctx.session.registrationData;

        const { summaryLines, grandTotal } = buildFeeSummary(participants, program, lang, t);

        ctx.session.pay = { lang, total: grandTotal };

        const summaryText =
            summaryLines.join('\n\n') + '\n' + t(lang, 'totalAmount', grandTotal);

        await ctx.reply(summaryText, { parse_mode: 'Markdown' });

        const banks = await getActiveBanks();
        await ctx.reply(t(lang, 'selectBank'), bankKeyboard(banks, lang));

        return ctx.wizard.next();
    },

    // ─── Step 1 — Receive bank selection ──────────────────────────────────────
    async (ctx) => {
        const { lang } = getState(ctx);

        if (!ctx.callbackQuery?.data?.startsWith('bank_')) {
            // User typed instead of tapping — re-show banks
            const banks = await getActiveBanks();
            await ctx.reply(t(lang, 'selectBank'), bankKeyboard(banks, lang));
            return;
        }

        await ctx.answerCbQuery();
        const bankId = parseInt(ctx.callbackQuery.data.split('_')[1]);
        const bank = await getBankById(bankId);

        setState(ctx, { bankId, bank });

        // Show full bank details with amount
        const { total } = getState(ctx);
        await ctx.reply(
            t(lang, 'bankDetails',
                localise(bank, 'bank_name', lang),
                bank.holder_name,
                bank.account_number,
                localise(bank, 'instructions', lang),
                total
            ),
            { parse_mode: 'Markdown' }
        );

        // Ask how they want to confirm payment
        await ctx.reply(
            t(lang, 'howWouldYouLikeToPay'),
            paymentMethodKeyboard(lang)
        );

        return ctx.wizard.next(); // → Step 2
    },

    // ─── Step 2 — Choose payment method ───────────────────────────────────────
    async (ctx) => {
        const { lang } = getState(ctx);

        if (!ctx.callbackQuery) return;
        await ctx.answerCbQuery();

        const choice = ctx.callbackQuery.data;

        if (choice === 'pay_photo') {
            setState(ctx, { paymentMethod: 'photo' });
            await ctx.reply(t(lang, 'uploadReceiptPrompt'));
            return ctx.wizard.next(); // → Step 3 (photo upload)
        }

        if (choice === 'pay_reference') {
            setState(ctx, { paymentMethod: 'reference' });
            await ctx.reply(t(lang, 'enterReferencePrompt'));
            return ctx.wizard.selectStep(4); // → Step 4 (reference number)
        }
    },

    // ─── Step 3 — Receive receipt photo ───────────────────────────────────────
    async (ctx) => {
        const { lang } = getState(ctx);

        // Telegram sends photos as an array of sizes — take the largest (last)
        if (!ctx.message?.photo?.length) {
            await ctx.reply(t(lang, 'receiptUploadFailed'));
            return;
        }

        const fileId = ctx.message.photo[ctx.message.photo.length - 1].file_id;
        setState(ctx, { receiptFileId: fileId });

        await saveAndConfirm(ctx);
        return ctx.scene.leave();
    },

    // ─── Step 4 — Receive reference number ────────────────────────────────────
    async (ctx) => {
        const { lang } = getState(ctx);

        if (!ctx.message?.text) return;

        setState(ctx, { reference: ctx.message.text.trim() });

        await saveAndConfirm(ctx);
        return ctx.scene.leave();
    }
);

// ─── Save registration to DB and send confirmation ───────────────────────────
async function saveAndConfirm(ctx) {
    const lang = ctx.session.lang || 'en';
    const state = getState(ctx);
    const { program, participants, parentInfo } = ctx.session.registrationData;

    await ctx.reply(t(lang, 'savingRegistration'));

    try {
        // Save registration row
        // Find birth cert info across participants
        const birthCertFileId = participants
            .find(p => p.birthCertificateFileId)?.birthCertificateFileId || null;

        const birthCertStatus = participants.some(p => p.birthCertificateStatus === 'Uploaded')
            ? 'Uploaded'
            : 'Not Required';

        const registration = await saveRegistration({
            telegramId: String(ctx.from.id),
            language: lang,
            programSlug: program.slug,
            participants,
            parentInfo,
            selectedBankId: state.bankId,
            totalAmount: state.total,
            paymentMethod: state.paymentMethod === 'photo' ? 'Receipt Photo' : 'Reference Number',
            paymentReference: state.reference || null,
            paymentReceiptFileId: state.receiptFileId || null,
            birthCertificateFileId: birthCertFileId,
            birthCertificateStatus: birthCertStatus,
        });

        // Increment capacity for each participant's matched group
        for (const participant of participants) {
            const updated = await incrementCapacity(participant.capacityGroupId);
            await closeCapacityGroupIfFull(updated.id);
        }

        // Send confirmation to parent
        const programName = localise(program, 'name', lang);
        const bankName = localise(state.bank, 'bank_name', lang);
        const paymentLabel = t(lang,
            state.paymentMethod === 'photo' ? 'paymentMethodPhoto' : 'paymentMethodReference'
        );

        await ctx.reply(
            t(lang, 'confirmationMessage',
                registration.id,
                programName,
                participants.length,
                state.total,
                bankName,
                paymentLabel
            ),
            { parse_mode: 'Markdown' }
        );

        // ── Notify admins ──────────────────────────────────────────────────────
        // Build the full registration object with all fields for the notification
        const fullRegistration = {
            ...registration,
            total_amount: state.total,
            payment_method: state.paymentMethod === 'photo' ? 'Receipt Photo' : 'Reference Number',
            payment_reference: state.reference || null,
            payment_receipt_file_id: state.receiptFileId || null,
            payment_status: 'Pending Review',
            language: lang,
        };

        // Fire and forget — don't await so parent confirmation isn't delayed
        notifyAdmins(ctx, {
            registration: fullRegistration,
            program,
            participants,
            parentInfo,
            bank: state.bank,
        }).catch(err => console.error('Admin notification error:', err));

        // Clean up session
        ctx.session.reg = null;
        ctx.session.pay = null;
        ctx.session.registrationData = null;
        ctx.session.selectedProgram = null;

        await ctx.reply(
            t(lang, 'whatNext'),  // add this key below
            mainMenuKeyboard()
        );

    } catch (err) {
        console.error('Error saving registration:', err);
        await ctx.reply(t(lang, 'savingError'));
    }
}

// ─── Handle /cancel inside payment scene ─────────────────────────────────────
paymentScene.command('cancel', async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    ctx.session.pay = null;
    await ctx.reply(t(lang, 'registrationCancelled'), mainMenuKeyboard());
    return ctx.scene.leave();
});

paymentScene.command('start', async (ctx) => {
    ctx.session.pay = null;
    ctx.session.reg = null;
    ctx.session.registrationData = null;
    ctx.session.selectedProgram = null;
    await ctx.scene.leave();
    const { startHandler } = require('../handlers/startHandler');
    return startHandler(ctx);
});

module.exports = { paymentScene };