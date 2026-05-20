const { Scenes } = require('telegraf');
const { t } = require('../translations');
const { genderKeyboard } = require('../keyboards/genderKeyboard');
const { addParticipantKeyboard } = require('../keyboards/addParticipantKeyboard');
const { findCapacityGroup } = require('../../db/queries');
const { isValidPhone, isValidAge } = require('../../utils/validators');
const { localise } = require('../../utils/localise');
const { removeKeyboard, mainMenuKeyboard } = require('../keyboards/mainMenuKeyboard');
const { returningConfirmKeyboard } = require('../keyboards/returningConfirmKeyboard');
const { calculateParticipantFee } = require('../../utils/feeCalculator');

function getState(ctx) {
    // Always return a valid object — never undefined
    if (!ctx.session.reg) {
        ctx.session.reg = {
            lang: ctx.session.lang || 'en',
            program: ctx.session.selectedProgram || null,
            parentInfo: null,
            participants: [],
            current: {},
        };
    }
    return ctx.session.reg;
}

function setState(ctx, updates) {
    // Ensure reg exists before spreading
    if (!ctx.session.reg) getState(ctx);
    ctx.session.reg = { ...ctx.session.reg, ...updates };
}

const registrationScene = new Scenes.WizardScene(
    'registration',

    // ─── Step 0 — Initialise ──────────────────────────────────────────────────
    async (ctx) => {
        const lang = ctx.session.lang || 'en';
        const program = ctx.session.selectedProgram;

        await ctx.reply(localise(program, 'name', lang), removeKeyboard());

        ctx.session.reg = {
            lang,
            program,
            parentInfo: null,
            participants: [],
            current: {},
        };

        if (program.needs_parent_info) {
            await ctx.reply(t(lang, 'enterFatherName'));
            return ctx.wizard.next(); // → Step 1
        } else {
            await ctx.reply(t(lang, 'participantHeader', 1), { parse_mode: 'Markdown' });
            await ctx.reply(t(lang, 'enterFullName'));
            return ctx.wizard.selectStep(5); // → Step 5
        }
    },

    // ─── Step 1 — Father name ─────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang } = getState(ctx);
        setState(ctx, { fatherName: ctx.message.text.trim() });
        await ctx.reply(t(lang, 'enterFatherPhone'));
        return ctx.wizard.next();
    },

    // ─── Step 2 — Father phone ────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang } = getState(ctx);
        const phone = ctx.message.text.trim();

        if (!isValidPhone(phone)) {
            await ctx.reply(t(lang, 'invalidPhone'));
            return;
        }

        setState(ctx, { fatherPhone: phone });
        await ctx.reply(t(lang, 'enterMotherName'));
        return ctx.wizard.next();
    },

    // ─── Step 3 — Mother name ─────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang } = getState(ctx);
        setState(ctx, { motherName: ctx.message.text.trim() });
        await ctx.reply(t(lang, 'enterMotherPhone'));
        return ctx.wizard.next();
    },

    // ─── Step 4 — Mother phone + begin participant ────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const state = getState(ctx);
        const { lang } = state;

        const phone = ctx.message.text.trim();
        if (!isValidPhone(phone)) {
            await ctx.reply(t(lang, 'invalidPhone'));
            return;
        }

        setState(ctx, {
            parentInfo: {
                fatherName: state.fatherName,
                fatherPhone: state.fatherPhone,
                motherName: state.motherName,
                motherPhone: phone,
            },
        });

        const participantNum = getState(ctx).participants.length + 1;
        await ctx.reply(
            t(lang, 'participantHeader', participantNum),
            { parse_mode: 'Markdown' }
        );
        await ctx.reply(t(lang, 'enterFullName'));
        return ctx.wizard.next(); // → Step 5
    },

    // ─── Step 5 — Participant name + new/returning ────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang, program, current } = getState(ctx);
        const name = ctx.message.text.trim();

        setState(ctx, { current: { ...current, name } });

        if (program.has_returning_discount) {
            await ctx.reply(
                t(lang, 'isNewOrReturning', name),
                { parse_mode: 'Markdown', ...returningConfirmKeyboard(lang) }
            );
            return ctx.wizard.selectStep(10); // → Step 10
        }

        // No discount — treat as new, go straight to age
        await ctx.reply(t(lang, 'enterAge'));
        return ctx.wizard.next(); // → Step 6
    },

    // ─── Step 6 — Age ─────────────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang, current } = getState(ctx);
        const input = ctx.message.text.trim();

        if (!isValidAge(input)) {
            await ctx.reply(t(lang, 'invalidAge'));
            return;
        }

        setState(ctx, { current: { ...current, age: parseInt(input) } });
        await ctx.reply(t(lang, 'selectGender'), genderKeyboard(lang));
        return ctx.wizard.next(); // → Step 7
    },

    // ─── Step 7 — Gender + capacity check ────────────────────────────────────
    async (ctx) => {
        const state = getState(ctx);
        const { lang, program, current } = state;

        if (!ctx.callbackQuery) {
            await ctx.reply(t(lang, 'selectGender'), genderKeyboard(lang));
            return;
        }

        await ctx.answerCbQuery();
        const gender = ctx.callbackQuery.data.split('_')[1];
        const age = current.age;
        const isNew = current.confirmedIsNew !== undefined
            ? current.confirmedIsNew
            : true;

        const { group, returningAgeError, returningMinAge, returningMaxAge } =
            await findCapacityGroup(program.slug, age, gender, isNew);

        if (!group) {
            if (returningAgeError) {
                await ctx.reply(
                    t(lang, 'returningAgeRestriction', returningMinAge, returningMaxAge),
                    { parse_mode: 'Markdown' }
                );
            } else {
                await ctx.reply(t(lang, 'noCapacityGroup'));
                await ctx.reply(t(lang, 'noCapacityGroupHint', age, gender));
            }

            setState(ctx, { current: {} });
            const count = getState(ctx).participants.length;
            if (count === 0) {
                await ctx.reply(t(lang, 'noParticipantsYet'), addParticipantKeyboard(lang));
            } else {
                await ctx.reply(
                    t(lang, 'addAnotherParticipant', count),
                    addParticipantKeyboard(lang)
                );
            }
            return ctx.wizard.selectStep(9);
        }

        if (group.current_students >= group.max_students) {
            await ctx.reply(t(lang, 'capacityFull'));
            await ctx.reply(t(lang, 'capacityFullHint'));
            setState(ctx, { current: {} });
            const count = getState(ctx).participants.length;
            if (count === 0) {
                await ctx.reply(t(lang, 'noParticipantsYet'), addParticipantKeyboard(lang));
            } else {
                await ctx.reply(
                    t(lang, 'addAnotherParticipant', count),
                    addParticipantKeyboard(lang)
                );
            }
            return ctx.wizard.selectStep(9);
        }

        // Capacity OK — store group info including birth cert requirement
        setState(ctx, {
            current: {
                ...current,
                gender,
                capacityGroupId: group.id,
                requiresBirthCert: group.requires_birth_certificate || false,
            },
        });

        const updatedCurrent = getState(ctx).current;
        const isNewFinal = updatedCurrent.confirmedIsNew !== undefined
            ? updatedCurrent.confirmedIsNew
            : true;

        if (program.needs_school_grade) {
            await ctx.reply(t(lang, 'enterSchoolGrade'));
            return ctx.wizard.next(); // → Step 8
        } else {
            const needsBirthCert = (updatedCurrent.requiresBirthCert || false) && isNewFinal;
            await finaliseParticipant(ctx);
            if (!needsBirthCert) {
                return ctx.wizard.selectStep(9);
            }
        }
    },

    // ─── Step 8 — School grade ────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang } = getState(ctx);
        const current = getState(ctx).current; // read before setState

        setState(ctx, { current: { ...current, schoolGrade: ctx.message.text.trim() } });

        const updatedCurrent = getState(ctx).current;
        const isNewFinal = updatedCurrent.confirmedIsNew !== undefined
            ? updatedCurrent.confirmedIsNew
            : true;
        const needsBirthCert = (updatedCurrent.requiresBirthCert || false) && isNewFinal;

        await finaliseParticipant(ctx);

        if (!needsBirthCert) {
            return ctx.wizard.next(); // → Step 9
        }
    },

    // ─── Step 9 — Add another or continue to payment ─────────────────────────
    // ─── Step 9 — Add another or continue to payment ─────────────────────────
    async (ctx) => {
        const state = getState(ctx);
        const { lang } = state;

        if (!ctx.callbackQuery) return;
        await ctx.answerCbQuery();

        if (ctx.callbackQuery.data === 'participant_add') {
            const participants = state.participants || []; // ← guard against undefined
            const nextNum = participants.length + 1;
            setState(ctx, { current: {} });
            await ctx.reply(
                t(lang, 'participantHeader', nextNum),
                { parse_mode: 'Markdown' }
            );
            await ctx.reply(t(lang, 'enterFullName'));
            return ctx.wizard.selectStep(5);
        }

        if (ctx.callbackQuery.data === 'participant_done') {
            ctx.session.registrationData = {
                parentInfo: state.parentInfo,
                participants: state.participants,
                program: state.program,
            };

            ctx.session.reg = null;
            await ctx.scene.leave();
            await ctx.scene.enter('payment');
        }
    },

    // ─── Step 10 — New or returning confirmation ──────────────────────────────
    async (ctx) => {
        const { lang } = getState(ctx);

        if (!ctx.callbackQuery) return;
        await ctx.answerCbQuery();

        const isReturning = ctx.callbackQuery.data === 'returning_yes';
        const { current } = getState(ctx);

        setState(ctx, {
            current: { ...current, confirmedIsNew: !isReturning },
        });

        await ctx.reply(t(lang, 'enterAge'));
        return ctx.wizard.selectStep(6); // → Step 6
    },

    // ─── Step 11 — Birth certificate upload (mandatory) ──────────────────────
    async (ctx) => {
        const { lang, participants } = getState(ctx);

        // Must be a photo — reject anything else
        if (!ctx.message?.photo?.length) {
            await ctx.reply(
                t(lang, 'birthCertificateInvalid'),
                { parse_mode: 'Markdown' }
            );
            return; // Stay on this step until valid photo received
        }

        const fileId = ctx.message.photo[ctx.message.photo.length - 1].file_id;

        // Attach to last participant
        const updated = [...participants];
        updated[updated.length - 1].birthCertificateFileId = fileId;
        updated[updated.length - 1].birthCertificateStatus = 'Uploaded';
        setState(ctx, { participants: updated });

        await ctx.reply(t(lang, 'birthCertificateUploaded'));
        await ctx.reply(
            t(lang, 'addAnotherParticipant', updated.length),
            addParticipantKeyboard(lang)
        );
        return ctx.wizard.selectStep(9); // → Step 9
    }
);

// ─── Scene-level handlers ─────────────────────────────────────────────────────
registrationScene.action('returning_yes', async (ctx) => {
    await ctx.answerCbQuery();
    const { lang, current } = getState(ctx);
    setState(ctx, { current: { ...current, confirmedIsNew: false } });
    await ctx.reply(t(lang, 'enterAge'));
    return ctx.wizard.selectStep(6);
});

registrationScene.action('returning_no', async (ctx) => {
    await ctx.answerCbQuery();
    const { lang, current } = getState(ctx);
    setState(ctx, { current: { ...current, confirmedIsNew: true } });
    await ctx.reply(t(lang, 'enterAge'));
    return ctx.wizard.selectStep(6);
});

registrationScene.command('cancel', async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    ctx.session.reg = null;
    await ctx.reply(t(lang, 'registrationCancelled'), mainMenuKeyboard());
    return ctx.scene.leave();
});

registrationScene.command('start', async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    ctx.session.reg = null;
    ctx.session.selectedProgram = null;
    await ctx.scene.leave();
    const { startHandler } = require('../handlers/startHandler');
    return startHandler(ctx);
});

// ─── Helper — finalise participant ────────────────────────────────────────────
async function finaliseParticipant(ctx) {
    const state = getState(ctx); // now always safe
    const lang = state.lang || ctx.session.lang || 'en'; // triple fallback
    const program = state.program || ctx.session.selectedProgram;
    const current = state.current || {};

    const isNew = current.confirmedIsNew !== undefined
        ? current.confirmedIsNew
        : true;

    const { subtotal } = calculateParticipantFee(program, isNew);

    const participant = {
        name: current.name,
        age: current.age,
        gender: current.gender,
        capacityGroupId: current.capacityGroupId,
        requiresBirthCert: current.requiresBirthCert || false,
        isNew,
        subtotal,
        birthCertificateStatus: 'Not Required',
        ...(program.needs_school_grade && current.schoolGrade
            ? { schoolGrade: current.schoolGrade }
            : {}),
    };

    const existing = state.participants || []; // ← guard here too
    const updated = [...existing, participant];
    setState(ctx, { participants: updated, current: {} });

    if (current.requiresBirthCert && isNew) {
        await ctx.reply(
            t(lang, 'birthCertificatePrompt'),
            { parse_mode: 'Markdown' }
        );
        return ctx.wizard.selectStep(11);
    }

    await ctx.reply(
        t(lang, 'addAnotherParticipant', updated.length),
        addParticipantKeyboard(lang)
    );
}

module.exports = { registrationScene };