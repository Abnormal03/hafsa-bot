const { Markup } = require('telegraf');
const { localise } = require('../../utils/localise');

/**
 * Build inline keyboard from active bank accounts.
 * Each button's callback carries the bank's DB id.
 */
function bankKeyboard(banks, lang) {
    const buttons = banks.map((bank) => [
        Markup.button.callback(
            localise(bank, 'bank_name', lang),
            `bank_${bank.id}`
        ),
    ]);
    return Markup.inlineKeyboard(buttons);
}

module.exports = { bankKeyboard };