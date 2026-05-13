const { Scenes } = require('telegraf');
const { t } = require('../translations');
const { genderKeyboard } = require('../keyboards/genderKeyboard');
const { addParticipantKeyboard } = require('../keyboards/addParticipantKeyboard');
const { findCapacityGroup } = require('../../db/queries');
const { isValidPhone, isValidAge } = require('../../utils/validators');
const { localise } = require('../../utils/localise');

const { removeKeyboard, mainMenuKeyboard } = require('../keyboards/mainMenuKeyboard');

// Helper — read registration state from session (reliable across all steps)
function getState(ctx) {
    return ctx.session.reg;
}

// Helper — update registration state
function setState(ctx, updates) {
    ctx.session.reg = { ...ctx.session.reg, ...updates };
}

const registrationScene = new Scenes.WizardScene(
    'registration',

    // ─── Step 0 — Initialise, ask father name or skip ─────────────────────────
    async (ctx) => {
        const lang = ctx.session.lang || 'en';
        const program = ctx.session.selectedProgram;

        // Hide the persistent keyboard during registration flow
        await ctx.reply(
            localise(program, 'name', lang),
            removeKeyboard()
        );

        // Bootstrap session state for this registration
        ctx.session.reg = {
            lang,
            program,
            parentInfo: null,
            participants: [],
            current: {}, // scratch pad for the participant being collected
        };

        if (program.needs_parent_info) {
            await ctx.reply(t(lang, 'enterFatherName'));
            return ctx.wizard.next();
        } else {
            await ctx.reply(t(lang, 'participantHeader', 1), { parse_mode: 'Markdown' });
            await ctx.reply(t(lang, 'enterFullName'));
            return ctx.wizard.selectStep(5);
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
    // Step 4 — Mother phone + begin participant (only reached via parent info path)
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

        // Now begin participant collection
        const participantNum = getState(ctx).participants.length + 1;
        await ctx.reply(t(lang, 'participantHeader', participantNum), { parse_mode: 'Markdown' });
        await ctx.reply(t(lang, 'enterFullName'));
        return ctx.wizard.next(); // → Step 5
    },

    // ─── Step 5 — Participant full name ───────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang } = getState(ctx);
        setState(ctx, { current: { name: ctx.message.text.trim() } });
        await ctx.reply(t(lang, 'enterAge')); // ← was enterDob
        return ctx.wizard.next();
    },

    // ─── Step 6 — Receive & validate age ─────────────────────────────────────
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
        return ctx.wizard.next();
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
        const age = current.age
        const group = await findCapacityGroup(program.slug, age, gender);

        // New:
        if (!group) {
            const age = calculateAge(current.dob);
            await ctx.reply(t(lang, 'noCapacityGroup'));
            await ctx.reply(t(lang, 'noCapacityGroupHint', age, gender));
            setState(ctx, { current: {} });

            // New — both error blocks end with:
            const count = getState(ctx).participants.length;

            if (count === 0) {
                // No participants registered yet — offer cancel or try another
                await ctx.reply(t(lang, 'noParticipantsYet'), addParticipantKeyboard(lang));
            } else {
                // At least one participant is in — offer add another or proceed to payment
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

            // New — both error blocks end with:
            const count = getState(ctx).participants.length;

            if (count === 0) {
                // No participants registered yet — offer cancel or try another
                await ctx.reply(t(lang, 'noParticipantsYet'), addParticipantKeyboard(lang));
            } else {
                // At least one participant is in — offer add another or proceed to payment
                await ctx.reply(
                    t(lang, 'addAnotherParticipant', count),
                    addParticipantKeyboard(lang)
                );
            }
            return ctx.wizard.selectStep(9);
        }

        setState(ctx, {
            current: { ...current, gender, capacityGroupId: group.id },
        });

        if (program.needs_school_grade) {
            await ctx.reply(t(lang, 'enterSchoolGrade'));
            return ctx.wizard.next();
        } else {
            await finaliseParticipant(ctx);
            return ctx.wizard.selectStep(9);
        }
    },

    // ─── Step 8 — School grade ────────────────────────────────────────────────
    async (ctx) => {
        if (!ctx.message?.text) return;
        const { lang, current } = getState(ctx);
        setState(ctx, { current: { ...current, schoolGrade: ctx.message.text.trim() } });
        await finaliseParticipant(ctx);
        return ctx.wizard.next();
    },

    // ─── Step 9 — Add another or continue to payment ─────────────────────────
    async (ctx) => {
        const { lang, program, participants } = getState(ctx);

        if (!ctx.callbackQuery) return;
        await ctx.answerCbQuery();

        if (ctx.callbackQuery.data === 'participant_add') {
            const nextNum = participants.length + 1;
            setState(ctx, { current: {} });
            await ctx.reply(t(lang, 'participantHeader', nextNum), { parse_mode: 'Markdown' });
            await ctx.reply(t(lang, 'enterFullName'));
            return ctx.wizard.selectStep(5);
        }

        if (ctx.callbackQuery.data === 'participant_done') {
            ctx.session.registrationData = {
                parentInfo: getState(ctx).parentInfo,
                participants: getState(ctx).participants,
                program: getState(ctx).program,
            };

            ctx.session.reg = null; // clean up registration scratch data

            await ctx.scene.leave();
            await ctx.scene.enter('payment'); // hand off to payment scene
        }
    }
);

// ─── Scene-level command handlers ─────────────────────────────────────────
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
    // Re-trigger the start handler manually
    const { startHandler } = require('../handlers/startHandler');
    return startHandler(ctx);
});

// ─── Finalise current participant — push to list, show add/continue ──────────
async function finaliseParticipant(ctx) {
    const state = getState(ctx);
    const { lang, program, current } = state;

    const participant = {
        name: current.name,
        age: current.age,
        gender: current.gender,
        capacityGroupId: current.capacityGroupId,
    };

    if (program.needs_school_grade && current.schoolGrade) {
        participant.schoolGrade = current.schoolGrade;
    }

    // Push to participants array in session
    const updated = [...state.participants, participant];
    setState(ctx, { participants: updated, current: {} });

    await ctx.reply(
        t(lang, 'addAnotherParticipant', updated.length),
        addParticipantKeyboard(lang)
    );
}

module.exports = { registrationScene };