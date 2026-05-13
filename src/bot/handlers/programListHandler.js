const { getActivePrograms } = require('../../db/queries');
const { buildProgramCapacityText } = require('../../utils/programDisplay');
const { programKeyboard } = require('../keyboards/programKeyboard');
const { t } = require('../translations');

/**
 * Fetch all active programs, display capacity info for each,
 * then show inline buttons for program selection.
 */
async function showProgramList(ctx) {
    const lang = ctx.session.lang || 'en';
    const programs = await getActivePrograms();

    if (!programs.length) {
        await ctx.reply(t(lang, 'noPrograms'));
        return;
    }

    // Build one text block per program showing capacity breakdown
    const blocks = await Promise.all(
        programs.map(p => buildProgramCapacityText(p, lang))
    );

    // Filter out any programs that returned null (no capacity groups)
    const capacityText = blocks.filter(Boolean).join('\n\n');

    // Send capacity overview first, then the selection keyboard
    if (capacityText) {
        await ctx.reply(capacityText, { parse_mode: 'Markdown' });
    }

    const keyboard = await programKeyboard(programs, lang);
    await ctx.reply(t(lang, 'selectProgram'), keyboard);
}

module.exports = { showProgramList };