/**
 * Calculate fee for one participant.
 */
function calculateParticipantFee(program, isNew) {
    if (!program.has_returning_discount) {
        return {
            subtotal: Number(program.fee),
            registrationFee: 0,
            recurringFee: Number(program.fee),
        };
    }

    if (isNew) {
        const regFee = Number(program.registration_fee);
        const recurFee = Number(program.fee);
        return {
            subtotal: regFee + recurFee,
            registrationFee: regFee,
            recurringFee: recurFee,
        };
    }

    return {
        subtotal: Number(program.returning_fee),
        registrationFee: 0,
        recurringFee: Number(program.returning_fee),
    };
}

/**
 * Build itemised fee summary for all participants.
 */
function buildFeeSummary(participants, program, lang, t) {
    const intervalKey = program.fee_interval === 'monthly'
        ? 'feeIntervalMonthly'
        : 'feeIntervalOneTime';
    const interval = t(lang, intervalKey);

    const lines = [];
    let grandTotal = 0;

    for (const p of participants) {
        const { subtotal, registrationFee, recurringFee } =
            calculateParticipantFee(program, p.isNew);
        grandTotal += subtotal;

        if (!program.has_returning_discount) {
            lines.push(t(lang, 'participantFeeStandard', p.name, recurringFee, interval));
        } else if (p.isNew) {
            lines.push(t(lang, 'participantFeeNew',
                p.name, registrationFee, recurringFee, interval, subtotal));
        } else {
            lines.push(t(lang, 'participantFeeReturning', p.name, recurringFee, interval));
        }
    }

    return { summaryLines: lines, grandTotal };
}

module.exports = { calculateParticipantFee, buildFeeSummary };