require('dotenv').config();

const { Telegraf, Scenes, session } = require('telegraf');
const { startHandler } = require('./src/bot/handlers/startHandler');
const { cancelHandler } = require('./src/bot/handlers/cancelHandler');
const { languageHandler } = require('./src/bot/handlers/languageHandler');
const { showProgramList } = require('./src/bot/handlers/programListHandler');
const { getProgramBySlug } = require('./src/db/queries');
const { registrationScene } = require('./src/bot/scenes/registrationScene');
const { t } = require('./src/bot/translations');
const { paymentScene } = require('./src/bot/scenes/paymentScene');

//for the buttons...
const { mainMenuKeyboard, removeKeyboard } = require('./src/bot/keyboards/mainMenuKeyboard');
const { programConfirmKeyboard } = require('./src/bot/keyboards/programConfirmKeyboard');
const { localise } = require('./src/utils/localise');

const { updateRegistrationStatus } = require('./src/db/queries');
const pool = require('./src/db/pool');

if (!process.env.BOT_TOKEN) throw new Error('BOT_TOKEN is not set');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');

const bot = new Telegraf(process.env.BOT_TOKEN);

async function removeCallbackMessage(ctx) {
    const message = ctx.callbackQuery?.message;
    if (!message) return;

    try {
        await ctx.telegram.deleteMessage(message.chat.id, message.message_id);
    } catch (err) {
        // A stale or already-removed message should not block navigation.
        console.warn('Could not remove previous bot message:', err.message);
    }
}

// Stage registers all scenes with the bot
const stage = new Scenes.Stage([registrationScene, paymentScene]);

// Middleware order matters:
// 1. session — must come before stage
// 2. stage   — enables ctx.scene
bot.use(session());
bot.use(stage.middleware());

// Commands
bot.command('start', startHandler);
bot.command('cancel', cancelHandler);

// Language selection
bot.action('lang_en', languageHandler);
bot.action('lang_am', languageHandler);
bot.action('lang_ar', languageHandler);

// Full program tap
bot.action(/^program_full_(.+)$/, async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    await ctx.answerCbQuery();
    await removeCallbackMessage(ctx);
    await ctx.reply(t(lang, 'programFull'));
});

// Show program description with confirm/back buttons
bot.action(/^program_(.+)$/, async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    const slug = ctx.match[1];

    await ctx.answerCbQuery();
    await removeCallbackMessage(ctx);

    const program = await getProgramBySlug(slug);
    if (!program || !program.accepting_registrations) {
        await ctx.reply(t(lang, 'programUnavailable'));
        return;
    }

    // Store selected program in session
    ctx.session.selectedProgram = program;

    const name = localise(program, 'name', lang);
    const description = localise(program, 'description', lang);

    await ctx.reply(
        t(lang, 'programDescription', name, description || '—', program.fee),
        {
            parse_mode: 'Markdown',
            ...programConfirmKeyboard(lang, slug),
        }
    );
});

// User confirms — enter registration scene
bot.action(/^confirm_(.+)$/, async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    const slug = ctx.match[1];

    await ctx.answerCbQuery();

    const program = await getProgramBySlug(slug);
    if (!program) {
        await ctx.reply(t(lang, 'programUnavailable'));
        return;
    }

    ctx.session.selectedProgram = program;
    await ctx.scene.enter('registration');
});

// User goes back — re-show program list
bot.action('back_to_programs', async (ctx) => {
    await ctx.answerCbQuery();
    await removeCallbackMessage(ctx);
    await showProgramList(ctx);
});

// Gender selection — handled inside the scene via ctx.callbackQuery
// but registered here so Telegraf routes it correctly when scene is active
bot.action(/^gender_(.+)$/, (ctx) => ctx.scene.reenter?.() ?? null);

// Add/continue participant buttons — same pattern
bot.action('participant_add', (ctx) => ctx.scene.reenter?.() ?? null);
bot.action('participant_done', (ctx) => ctx.scene.reenter?.() ?? null);

// "Register" button — same as picking a program, enter registration flow
bot.hears(/Register|ለመመዝገብ|يسجل/, async (ctx) => {
    const lang = ctx.session?.lang || 'en';

    if (!ctx.session?.lang) {
        // Language not selected yet — prompt them first
        await ctx.reply(
            'Please choose your language first\nእባክዎ ቀደም ብለው ቋንቋ ይምረጡ\nيرجى اختيار اللغة أولاً',
            require('./src/bot/keyboards/languageKeyboard').languageKeyboard()
        );
        return;
    }

    await showProgramList(ctx);
});

// "Programs" button — show program list with capacity
bot.hears(/Programs|ፕሮግራሞች|البرامج/, async (ctx) => {
    const lang = ctx.session?.lang || 'en';

    if (!ctx.session?.lang) {
        await ctx.reply(
            'Please choose your language first\nእባክዎ ቀደም ብለው ቋንቋ ይምረጡ\nيرجى اختيار اللغة أولاً',
            require('./src/bot/keyboards/languageKeyboard').languageKeyboard()
        );
        return;
    }

    await showProgramList(ctx);
});

// Admin accepts registration
bot.action(/^admin_accept_(\d+)$/, async (ctx) => {
    const registrationId = parseInt(ctx.match[1]);

    try {
        await updateRegistrationStatus(registrationId, 'Approved', 'Confirmed');

        // Update the message to show the decision was made
        await ctx.editMessageText(
            `✅ *Registration #${registrationId} — ACCEPTED*\n\n` +
            `Approved by: ${ctx.from.first_name || 'Admin'}\n` +
            `Time: ${new Date().toLocaleString('en-ET', { timeZone: 'Africa/Addis_Ababa' })}`,
            { parse_mode: 'Markdown' }
        );

        // Notify the parent
        await notifyParent(ctx, registrationId, 'accepted');
        await ctx.answerCbQuery('✅ Accepted');

    } catch (err) {
        console.error('Error accepting registration:', err);
        await ctx.answerCbQuery('❌ Error — check logs').catch(() => { });
    }
});

// Admin rejects registration
bot.action(/^admin_reject_(\d+)$/, async (ctx) => {
    const registrationId = parseInt(ctx.match[1]);

    try {
        await updateRegistrationStatus(registrationId, 'Rejected', 'Cancelled');

        await ctx.editMessageText(
            `❌ *Registration #${registrationId} — REJECTED*\n\n` +
            `Rejected by: ${ctx.from.first_name || 'Admin'}\n` +
            `Time: ${new Date().toLocaleString('en-ET', { timeZone: 'Africa/Addis_Ababa' })}`,
            { parse_mode: 'Markdown' }
        );

        // Notify the parent
        await notifyParent(ctx, registrationId, 'rejected');
        await ctx.answerCbQuery('❌ Rejected');

    } catch (err) {
        console.error('Error rejecting registration:', err);
        await ctx.answerCbQuery('❌ Error — check logs').catch(() => { });
    }
});

bot.hears(/Cancel|አቋርጥ|يلغي/, async (ctx) => {
    const lang = ctx.session?.lang || 'en';

    // Clear all session data
    ctx.session.reg = null;
    ctx.session.pay = null;
    ctx.session.registrationData = null;
    ctx.session.selectedProgram = null;

    // Leave any active scene
    if (ctx.scene?.current) {
        await ctx.scene.leave();
    }

    await ctx.reply(t(lang, 'registrationCancelled'), mainMenuKeyboard());
});

// Catch-all for unrecognized messages
bot.on('text', async (ctx) => {
    const lang = ctx.session?.lang || 'en';
    await ctx.reply(t(lang, 'unknownCommand'));
});


async function notifyParent(ctx, registrationId, decision) {
    try {
        // Fetch the registration to get telegram_id and language
        const result = await pool.query(
            `SELECT telegram_id, language FROM registrations WHERE id = $1`,
            [registrationId]
        );

        const registration = result.rows[0];
        if (!registration) return;

        const lang = registration.language || 'en';
        const message = decision === 'accepted'
            ? t(lang, 'registrationAccepted', registrationId)
            : t(lang, 'registrationRejected', registrationId);

        await ctx.telegram.sendMessage(registration.telegram_id, message, {
            parse_mode: 'Markdown',
        });

    } catch (err) {
        // Don't crash if parent notification fails — log and move on
        console.error(`Failed to notify parent for registration ${registrationId}:`, err.message);
    }
}


bot.catch((err, ctx) => {
    console.error(`Error for update ${ctx.updateType}:`, err);
    ctx.reply('Something went wrong. Please try again or type /start.').catch(() => { });
});

async function startBot(retries = 5, delayMs = 3000) {
    for (let i = 1; i <= retries; i++) {
        try {
            await bot.launch();
            console.log('✅ Hafsa bot is running');
            return;
        } catch (err) {
            console.error(`❌ Launch attempt ${i}/${retries} failed: ${err.message}`);
            if (i < retries) {
                console.log(`⏳ Retrying in ${delayMs / 1000}s...`);
                await new Promise(res => setTimeout(res, delayMs));
            } else {
                console.error('🚫 All launch attempts failed. Check your network/VPN.');
                process.exit(1);
            }
        }
    }
}

startBot();

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled rejection at:', promise, 'reason:', reason);
});
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
