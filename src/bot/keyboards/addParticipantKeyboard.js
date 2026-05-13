const { Markup } = require('telegraf');
const { t } = require('../translations');

function addParticipantKeyboard(lang) {
    return Markup.inlineKeyboard([
        [Markup.button.callback(t(lang, 'btnAddAnother'), 'participant_add')],
        [Markup.button.callback(t(lang, 'btnContinueToPayment'), 'participant_done')],
    ]);
}

module.exports = { addParticipantKeyboard };