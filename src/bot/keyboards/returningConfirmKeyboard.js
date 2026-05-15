const { Markup } = require('telegraf');
const { t } = require('../translations');

function returningConfirmKeyboard(lang) {
    return Markup.inlineKeyboard([
        [Markup.button.callback(t(lang, 'btnConfirmReturning'), 'returning_yes')],
        [Markup.button.callback(t(lang, 'btnConfirmNew'), 'returning_no')],
    ]);
}

module.exports = { returningConfirmKeyboard };