const { getBankById } = require('../db/queries');

/**
 * Parse ADMIN_CHAT_IDS from env — supports single IDs and group IDs (negative).
 */
function getAdminChatIds() {
    const raw = process.env.ADMIN_CHAT_IDS || '';
    return raw
        .split(',')
        .map(id => id.trim())
        .filter(Boolean);
}

/**
 * Build the full admin notification message from registration data.
 */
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

    // Participants
    msg += `👥 *Participants (${participants.length}):*\n`;
    participants.forEach((p, i) => {
        msg += `  ${i + 1}. ${p.name} | Age: ${p.age} | Gender: ${p.gender}`;
        if (p.schoolGrade) msg += ` | Grade: ${p.schoolGrade}`;
        msg += `\n`;
    });

    // Parent info (if collected)
    if (parentInfo) {
        msg += `\n👨 *Father:* ${parentInfo.fatherName} — ${parentInfo.fatherPhone}\n`;
        msg += `👩 *Mother:* ${parentInfo.motherName} — ${parentInfo.motherPhone}\n`;
    }

    // Payment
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
 * Send notification to all configured admin chats.
 * If receipt image exists — sends photo with caption.
 * If reference number — sends text message.
 */
async function notifyAdmins(ctx, { registration, program, participants, parentInfo, bank }) {
    const adminIds = getAdminChatIds();

    if (!adminIds.length) {
        console.warn('No ADMIN_CHAT_IDS configured — skipping admin notification');
        return;
    }

    const message = buildAdminMessage({ registration, program, participants, parentInfo, bank });

    for (const chatId of adminIds) {
        try {
            if (registration.payment_receipt_file_id) {
                await ctx.telegram.sendPhoto(chatId, registration.payment_receipt_file_id, {
                    caption: message,
                    parse_mode: 'Markdown',
                });
            } else {
                await ctx.telegram.sendMessage(chatId, message, {
                    parse_mode: 'Markdown',
                });
            }
        } catch (err) {
            console.error(`Failed to notify admin ${chatId}:`, err.message);
        }
    }
}
module.exports = { notifyAdmins };