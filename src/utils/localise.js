/**
 * Pick the localised value from a DB row based on language.
 * Falls back to the base (English) field if translation is missing.
 *
 * Usage:
 *   localise(program, 'name', lang)         → name / name_am / name_ar
 *   localise(group, 'label', lang)          → label / label_am / label_ar
 *   localise(bank, 'bank_name', lang)       → bank_name / bank_name_am / bank_name_ar
 *   localise(bank, 'instructions', lang)    → instructions / instructions_am / instructions_ar
 */
function localise(row, field, lang) {
    if (lang === 'en') return row[field];
    const translated = row[`${field}_${lang}`];
    return translated || row[field]; // fallback to English if translation missing
}

module.exports = { localise };