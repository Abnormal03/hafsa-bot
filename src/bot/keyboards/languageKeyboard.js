const { Markup } = require('telegraf');

/**

 * callback_da * Inline keyboard shown at bot start.ta values are used to identify which language was picked.
 */
function languageKeyboard() {
    return Markup.inlineKeyboard([
        [
            Markup.button.callback('English', 'lang_en'),
            Markup.button.callback('አማርኛ', 'lang_am'),
            Markup.button.callback('العربية', 'lang_ar'),
        ],
    ]);
}

module.exports = { languageKeyboard };