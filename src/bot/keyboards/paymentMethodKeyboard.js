const { Markup } = require('telegraf');
const { t } = require('../translations');

function paymentMethodKeyboard(lang) {
    return Markup.inlineKeyboard([
        [Markup.button.callback(t(lang, 'btnUploadReceipt'), 'pay_photo')],
        [Markup.button.callback(t(lang, 'btnEnterReference'), 'pay_reference')],
    ]);
}

module.exports = { paymentMethodKeyboard };