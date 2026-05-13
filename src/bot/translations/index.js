const en = require('./en');
const am = require('./am');
const ar = require('./ar');

const translations = { en, am, ar };

/**
 * Get a translated string or call a translated function.
 * 
 * Usage:
 *   t(lang, 'selectProgram')           → plain string
 *   t(lang, 'spotsLeft', 3)            → calls the function with arg
 *   t(lang, 'capacityHeader', 'Quran') → calls the function with arg
 */
function t(lang, key, ...args) {
    const dict = translations[lang] || translations.en;
    const value = dict[key] ?? translations.en[key] ?? key;
    return typeof value === 'function' ? value(...args) : value;
}

module.exports = { t };