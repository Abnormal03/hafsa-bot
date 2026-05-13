const { Markup } = require('telegraf');
const { isProgramFull } = require('../../utils/programDisplay');
const { localise } = require('../../utils/localise');

async function programKeyboard(programs, lang) {
    const buttons = await Promise.all(
        programs.map(async (program) => {
            const full = await isProgramFull(program.slug);
            const name = localise(program, 'name', lang);
            const label = full ? `${name} — FULL` : name;
            const callbackData = full
                ? `program_full_${program.slug}`
                : `program_${program.slug}`;
            return [Markup.button.callback(label, callbackData)];
        })
    );

    return Markup.inlineKeyboard(buttons);
}

module.exports = { programKeyboard };