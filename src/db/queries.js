const pool = require('./pool');

// ─── Programs ────────────────────────────────────────────────────────────────

/**
 * Get all programs that are currently accepting registrations.
 */
async function getActivePrograms() {
    const result = await pool.query(
        `SELECT * FROM programs
     WHERE accepting_registrations = TRUE
     ORDER BY name`
    );
    return result.rows;
}

/**
 * Get a single program by its slug.
 */
async function getProgramBySlug(slug) {
    const result = await pool.query(
        `SELECT * FROM programs WHERE slug = $1`,
        [slug]
    );
    return result.rows[0] || null;
}

// ─── Capacity Groups ──────────────────────────────────────────────────────────

/**
 * Get all capacity groups for a program, active ones only.
 */
async function getCapacityGroups(programSlug) {
    const result = await pool.query(
        `SELECT * FROM program_capacity_groups
     WHERE program_slug = $1 AND is_active = TRUE
     ORDER BY min_age, gender`,
        [programSlug]
    );
    return result.rows;
}

async function getCapacityGroupForFull(programSlug) {
    const result = await pool.query(
        `SELECT * FROM program_capacity_groups
        WHERE program_slug = $1
           AND max_students = current_students
        ORDER BY min_age, gender`,
        [programSlug]
    );

    return result.rows;
}

/**
 * Find the capacity group that matches a participant's program, age, and gender.
 * Gender 'Any' groups accept all genders.
 */
async function findCapacityGroup(programSlug, age, gender, isNew = true) {
    const result = await pool.query(
        `SELECT * FROM program_capacity_groups
     WHERE program_slug = $1
       AND is_active = TRUE
       AND min_age <= $2
       AND max_age >= $2
       AND (gender = $3 OR gender = 'Any')
     LIMIT 1`,
        [programSlug, age, gender]
    );

    const group = result.rows[0] || null;
    if (!group) return { group: null, returningAgeError: false };

    // Check returning age restriction
    if (
        !isNew &&
        group.returning_min_age !== null &&
        group.returning_max_age !== null
    ) {
        const withinRange =
            age >= group.returning_min_age && age <= group.returning_max_age;

        if (!withinRange) {
            return {
                group: null,
                returningAgeError: true,
                returningMinAge: group.returning_min_age,
                returningMaxAge: group.returning_max_age,
            };
        }
    }

    return { group, returningAgeError: false };
}

/**
 * Increment current_students for a capacity group by 1.
 * Returns the updated row so we can check if it's now full.
 */
async function incrementCapacity(groupId) {
    const result = await pool.query(
        `UPDATE program_capacity_groups
     SET current_students = current_students + 1
     WHERE id = $1
     RETURNING *`,
        [groupId]
    );
    return result.rows[0];
}


/**
 * Update payment and registration status for an existing registration.
 * Typically called by admin to approve/reject registrations.
 */
async function updateRegistrationStatus(id, paymentStatus, registrationStatus) {
    const result = await pool.query(
        `UPDATE registrations
     SET payment_status = $1, registration_status = $2
     WHERE id = $3
     RETURNING *`,
        [paymentStatus, registrationStatus, id]
    );
    return result.rows[0] || null;
}


/**
 * Close a capacity group (mark inactive) when it's full.
 * Only closes if auto_close_when_full is true.
 */
async function closeCapacityGroupIfFull(groupId) {
    await pool.query(
        `UPDATE program_capacity_groups
     SET is_active = FALSE
     WHERE id = $1
       AND auto_close_when_full = TRUE
       AND current_students >= max_students`,
        [groupId]
    );
}

// ─── Bank Accounts ────────────────────────────────────────────────────────────

/**
 * Get all active bank accounts for payment selection.
 */
async function getActiveBanks() {
    const result = await pool.query(
        `SELECT * FROM bank_accounts WHERE is_active = TRUE ORDER BY bank_name`
    );
    return result.rows;
}

/**
 * Get a single bank account by ID.
 */
async function getBankById(id) {
    const result = await pool.query(
        `SELECT * FROM bank_accounts WHERE id = $1`,
        [id]
    );
    return result.rows[0] || null;
}

// ─── Registrations ────────────────────────────────────────────────────────────

/**
 * Save a completed registration to the database.
 * participants and parent_info are stored as JSONB.
 */
async function saveRegistration({
    telegramId, language, programSlug, participants, parentInfo,
    selectedBankId, totalAmount, paymentMethod, paymentReference,
    paymentReceiptFileId, birthCertificateFileId, birthCertificateStatus,
}) {
    const result = await pool.query(
        `INSERT INTO registrations (
       telegram_id, language, program_slug, participants, parent_info,
       selected_bank_id, total_amount, payment_method, payment_reference,
       payment_receipt_file_id, birth_certificate_file_id, birth_certificate_status
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     RETURNING id, created_at`,
        [
            telegramId, language, programSlug,
            JSON.stringify(participants),
            parentInfo ? JSON.stringify(parentInfo) : null,
            selectedBankId, totalAmount, paymentMethod,
            paymentReference || null,
            paymentReceiptFileId || null,
            birthCertificateFileId || null,
            birthCertificateStatus || 'Not Required',
        ]
    );
    return result.rows[0];
}

//get full programs...
async function getCapacityFullPrograms() {
    const result = await pool.query(
        `SELECT p.* FROM programs p
     WHERE p.accepting_registrations = TRUE
       AND EXISTS (
         SELECT 1
         FROM program_capacity_groups g
         WHERE g.program_slug = p.slug
           AND g.is_active = FALSE
           AND g.current_students = g.max_students
       )
     ORDER BY p.name`
    );
    return result.rows;
}


async function getCompleteFullPrograms() {
    const result = await pool.query(
        `SELECT p.* FROM programs p
     WHERE p.accepting_registrations = TRUE
       AND NOT EXISTS (
         SELECT 1
         FROM program_capacity_groups g
         WHERE g.program_slug = p.slug
           AND g.is_active = TRUE
           AND g.current_students < g.max_students
       )
     ORDER BY p.name`
    );
    return result.rows;
}

module.exports = {
    getActivePrograms,
    getProgramBySlug,
    getCapacityGroups,
    findCapacityGroup,
    incrementCapacity,
    closeCapacityGroupIfFull,
    getActiveBanks,
    getBankById,
    saveRegistration,
    updateRegistrationStatus,
    getCapacityFullPrograms,
    getCapacityGroupForFull,
    getCompleteFullPrograms
};