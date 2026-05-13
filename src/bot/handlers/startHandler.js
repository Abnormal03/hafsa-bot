const { languageKeyboard } = require('../keyboards/languageKeyboard');
const { mainMenuKeyboard } = require('../keyboards/mainMenuKeyboard');

async function startHandler(ctx) {
    ctx.session = {};

    const message =
        'Please choose your language\n' +
        'እባክዎ ቋንቋ ይምረጡ\n' +
        'الرجاء اختيار اللغة';

    // Show persistent bottom keyboard first
    await ctx.reply('👋 Welcome / እንኳን ደህና መጡ / أهلاً', mainMenuKeyboard());

    // Then show language selection inline keyboard
    await ctx.reply(message, languageKeyboard());
}

module.exports = { startHandler };