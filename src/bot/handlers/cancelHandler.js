const { t } = require('../translations');

/**
 * /cancel — clears session and tells user registration was cancelled.
 * Works at any point in the registration flow.
 */
async function cancelHandler(ctx) {
    const lang = ctx.session?.lang || 'en';
    ctx.session = {};
    await ctx.reply(t(lang, 'registrationCancelled'));
}

module.exports = { cancelHandler };