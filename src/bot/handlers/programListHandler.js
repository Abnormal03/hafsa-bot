const { getActivePrograms, getCapacityFullPrograms, getCompleteFullPrograms } = require('../../db/queries');
const { buildProgramCapacityText } = require('../../utils/programDisplay');
const { programKeyboard } = require('../keyboards/programKeyboard');
const { localise } = require('../../utils/localise');
const { t } = require('../translations');

async function showProgramList(ctx) {
    const lang = ctx.session.lang || 'en';

    // Run both queries in parallel
    const [programs, fullPrograms, completelyFullPrograms] = await Promise.all([
        getActivePrograms(),
        getCapacityFullPrograms(),
        getCompleteFullPrograms()
    ]);

    const fullSlugs = new Set(completelyFullPrograms.map(p => p.slug));
    const openPrograms = programs.filter(p => !fullSlugs.has(p.slug));

    // Build and show full programs with capacity detail first
    if (fullPrograms.length > 0) {
        const fullBlocks = await Promise.all(
            fullPrograms.map(p => buildProgramCapacityText(p, lang))
        );

        const fullText = fullBlocks.filter(Boolean).join('\n\n');

        if (fullText) {
            await ctx.reply(
                t(lang, 'someGroupsFull') + '\n\n' + fullText,
                { parse_mode: 'Markdown' }
            );
        }
    }

    // If nothing open at all
    if (!openPrograms.length) {
        await ctx.reply(t(lang, 'noPrograms'));
        return;
    }

    // Show keyboard for open programs only
    const keyboard = await programKeyboard(openPrograms, lang);
    await ctx.reply(t(lang, 'selectProgram'), keyboard);
}

module.exports = { showProgramList };