const { Markup } = require('telegraf');

function mainMenuKeyboard() {
    return {
        reply_markup: {
            keyboard: [
                [{ text: '📝 Register / ለመመዝገብ / يسجل' }],
                [{ text: '📋 Programs / ፕሮግራሞች / البرامج' }],
                [{ text: '❌ Cancel / አቋርጥ / يلغي' }],
            ],
            resize_keyboard: true,
            one_time_keyboard: false,
            is_persistent: true,
        },
    };
}

function removeKeyboard() {
    return {
        reply_markup: {
            remove_keyboard: true,
        },
    };
}

module.exports = { mainMenuKeyboard, removeKeyboard };