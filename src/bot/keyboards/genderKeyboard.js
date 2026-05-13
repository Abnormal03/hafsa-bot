const { Markup } = require('telegraf');
const { t } = require('../translations');

function genderKeyboard(lang) {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback(t(lang, 'genderMale'), 'gender_Male'),
            Markup.button.callback(t(lang, 'genderFemale'), 'gender_Female'),
        ],
    ]);
}

module.exports = { genderKeyboard };