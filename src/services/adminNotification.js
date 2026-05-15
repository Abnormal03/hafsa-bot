function getAdminChatIds() {
    const raw = process.env.ADMIN_CHAT_IDS || '';
    return raw.split(',').map(id => id.trim()).filter(Boolean);
}

function buildAdminMessage({ registration, program, participants, parentInfo, bank }) {
    const date = new Date(registration.created_at).toLocaleString('en-ET', {
        timeZone: 'Africa/Addis_Ababa',
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    let msg = `📋 *New Registration*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━\n\n`;
    msg += `🆔 *Registration ID:* ${registration.id}\n`;
    msg += `📅 *Submitted:* ${date}\n`;
    msg += `📚 *Program:* ${program.name}\n`;
    msg += `🌐 *Language:* ${registration.language.toUpperCase()}\n\n`;

    msg += `👥 *Participants (${participants.length}):*\n`;
    participants.forEach((p, i) => {
        const studentType = p.isNew ? '🆕 New' : '🔄 Returning';
        msg += `  ${i + 1}. ${p.name} | Age: ${p.age} | Gender: ${p.gender} | ${studentType}`;
        if (p.schoolGrade) msg += ` | Grade: ${p.schoolGrade}`;
        msg += `\n`;
    });

    if (parentInfo) {
        msg += `\n👨 *Father:* ${parentInfo.fatherName} — ${parentInfo.fatherPhone}\n`;
        msg += `👩 *Mother:* ${parentInfo.motherName} — ${parentInfo.motherPhone}\n`;
    }

    msg += `\n💵 *Total Amount:* ${registration.total_amount} ETB\n`;
    msg += `🏦 *Bank:* ${bank.bank_name}\n`;
    msg += `💳 *Payment Method:* ${registration.payment_method}\n`;

    if (registration.payment_reference) {
        msg += `🔢 *Reference:* ${registration.payment_reference}\n`;
    }

    if (registration.payment_receipt_file_id) {
        msg += `📸 *Receipt:* Image attached above\n`;
    }

    msg += `\n⏳ *Status:* ${registration.payment_status}`;

    return msg;
}

/**
 * Inline keyboard attached to admin notification.
 * Carries registration ID in callback_data for identification.
 */
function adminActionKeyboard(registrationId) {
    return {
        reply_markup: {
            inline_keyboard: [
                [
                    { text: '✅ Accept', callback_data: `admin_accept_${registrationId}` },
                    { text: '❌ Reject', callback_data: `admin_reject_${registrationId}` },
                ],
            ],
        },
    };
}

async function notifyAdmins(ctx, { registration, program, participants, parentInfo, bank }) {
    const adminIds = getAdminChatIds();

    if (!adminIds.length) {
        console.warn('No ADMIN_CHAT_IDS configured — skipping admin notification');
        return;
    }

    const message = buildAdminMessage({ registration, program, participants, parentInfo, bank });
    const keyboard = adminActionKeyboard(registration.id);

    for (const chatId of adminIds) {
        try {
            if (registration.payment_receipt_file_id) {
                // Send image with caption — keyboard attached to a follow-up message
                // because Telegram caption length is limited to 1024 chars
                await ctx.telegram.sendPhoto(chatId, registration.payment_receipt_file_id, {
                    caption: message,
                    parse_mode: 'Markdown',
                });
                // Send action buttons as separate message so caption limit doesn't cut it off
                await ctx.telegram.sendMessage(
                    chatId,
                    `⚡ *Action required for Registration #${registration.id}*`,
                    { parse_mode: 'Markdown', ...keyboard }
                );
            } else {
                await ctx.telegram.sendMessage(chatId, message, {
                    parse_mode: 'Markdown',
                    ...keyboard,
                });
            }
        } catch (err) {
            console.error(`Failed to notify admin ${chatId}:`, err.message);
        }
    }
}

module.exports = { notifyAdmins, adminActionKeyboard };