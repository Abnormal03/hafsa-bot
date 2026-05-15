const { Scenes } = require('telegraf');
const { t } = require('../translations');
const { genderKeyboard } = require('../keyboards/genderKeyboard');
const { addParticipantKeyboard } = require('../keyboards/addParticipantKeyboard');
const { isValidPhone, isValidAge } = require('../../utils/validators');
const { localise } = require('../../utils/localise');
const { removeKeyboard, mainMenuKeyboard } = require('../keyboards/mainMenuKeyboard');
const { returningConfirmKeyboard } = require('../keyboards/returningConfirmKeyboard');
const { calculateParticipantFee } = require('../../utils/feeCalculator');

const { findCapacityGroup } = require('../../db/queries');

function getState(ctx) {
    return ctx.session.reg;
}

function setState(ctx, updates) {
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
        await ctx.reply(t(lang, 'participantHeader', participantNum), { parse_mode: 'Markdown' });
        await ctx.reply(t(lang, 'enterFullName'));
        return ctx.wizard.next(); // → Step 5
    },

    // ─── Step 5 — Participant name ────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang, program, current } = getState(ctx);
        const name = ctx.message.text.trim();

        setState(ctx, { current: { ...current, name } });

        if (program.has_returning_discount) {
            // Ask new or returning directly — no DB check
            await ctx.reply(
                t(lang, 'isNewOrReturning', name),
                { parse_mode: 'Markdown', ...returningConfirmKeyboard(lang) }
            );
            return ctx.wizard.selectStep(10); // → Step 10
        }

        // Program has no discount — skip straight to age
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
        const age = current.age; // ← single declaration, no duplicate
        const group = await findCapacityGroup(program.slug, age, gender);

        if (!group) {
            await ctx.reply(t(lang, 'noCapacityGroup'));
            await ctx.reply(t(lang, 'noCapacityGroupHint', age, gender));
            setState(ctx, { current: {} });

            const count = getState(ctx).participants.length;
            if (count === 0) {
                await ctx.reply(t(lang, 'noParticipantsYet'), addParticipantKeyboard(lang));
            } else {
                await ctx.reply(t(lang, 'addAnotherParticipant', count), addParticipantKeyboard(lang));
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
                await ctx.reply(t(lang, 'addAnotherParticipant', count), addParticipantKeyboard(lang));
            }
            return ctx.wizard.selectStep(9);
        }

        setState(ctx, { current: { ...current, gender, capacityGroupId: group.id } });

        if (program.needs_school_grade) {
            await ctx.reply(t(lang, 'enterSchoolGrade'));
            return ctx.wizard.next(); // → Step 8
        } else {
            await finaliseParticipant(ctx);
            return ctx.wizard.selectStep(9); // → Step 9
        }
    },

    // ─── Step 8 — School grade ────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang, current } = getState(ctx);
        setState(ctx, { current: { ...current, schoolGrade: ctx.message.text.trim() } });
        await finaliseParticipant(ctx);
        return ctx.wizard.next(); // → Step 9
    },

    // ─── Step 9 — Add another or continue to payment ─────────────────────────
    async (ctx) => {
        const { lang } = getState(ctx);

        if (!ctx.callbackQuery) return;
        await ctx.answerCbQuery();

        if (ctx.callbackQuery.data === 'participant_add') {
            const { participants } = getState(ctx);
            const nextNum = participants.length + 1;
            setState(ctx, { current: {} });
            await ctx.reply(t(lang, 'participantHeader', nextNum), { parse_mode: 'Markdown' });
            await ctx.reply(t(lang, 'enterFullName'));
            return ctx.wizard.selectStep(5); // → Step 5
        }

        if (ctx.callbackQuery.data === 'participant_done') {
            ctx.session.registrationData = {
                parentInfo: getState(ctx).parentInfo,
                participants: getState(ctx).participants,
                program: getState(ctx).program,
            };

            ctx.session.reg = null;
            await ctx.scene.leave();
            await ctx.scene.enter('payment');
        }
    },

    // ─── Step 10 — Confirm returning or new student ───────────────────────────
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
    }

);

// ─── Scene-level command handlers (outside array, inside module) ──────────────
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

// Route returning student buttons into the scene's current step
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

// ─── Helper — finalise participant and show add/continue prompt ───────────────
async function finaliseParticipant(ctx) {
    const state = getState(ctx);
    const { lang, program, current } = state;

    const isNew = current.confirmedIsNew !== undefined
        ? current.confirmedIsNew
        : true;

    const { subtotal } = calculateParticipantFee(program, isNew);

    const participant = {
        name: current.name,
        age: current.age,
        gender: current.gender,
        capacityGroupId: current.capacityGroupId,
        isNew,
        subtotal,
        ...(program.needs_school_grade && current.schoolGrade
            ? { schoolGrade: current.schoolGrade }
            : {}),
    };

    const updated = [...state.participants, participant];
    setState(ctx, { participants: updated, current: {} });

    await ctx.reply(
        t(lang, 'addAnotherParticipant', updated.length),
        addParticipantKeyboard(lang)
    );
}

module.exports = { registrationScene };