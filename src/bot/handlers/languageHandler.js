const { t } = require('../translations');
const { showProgramList } = require('./programListHandler');

/**
 * Handles lang_en / lang_am / lang_ar button taps.
 * Stores the language in session, then shows the program list.
 */
async function languageHandler(ctx) {
    const lang = ctx.callbackQuery.data.split('_')[1];
    ctx.session.lang = lang;

    // Always answer callback queries to dismiss the button spinner
    await ctx.answerCbQuery();

    // Remove the language selection keyboard by editing the message
    await ctx.editMessageText(t(lang, 'welcomeBack'));

    // Immediately show program listing
    await showProgramList(ctx);
}

module.exports = { languageHandler };