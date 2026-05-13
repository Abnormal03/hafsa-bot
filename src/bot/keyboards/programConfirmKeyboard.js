const { Markup } = require('telegraf');
const { t } = require('../translations');

function programConfirmKeyboard(lang, slug) {
    return Markup.inlineKeyboard([
        [Markup.button.callback(t(lang, 'btnContinueToRegister'), `confirm_${slug}`)],
        [Markup.button.callback(t(lang, 'btnBackToPrograms'), 'back_to_programs')],
    ]);
}

module.exports = { programConfirmKeyboard };