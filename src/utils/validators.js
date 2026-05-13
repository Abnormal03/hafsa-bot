/**
 * Ethiopian phone numbers must start with 09 or 07
 * and be exactly 10 digits.
 */
function isValidPhone(phone) {
    return /^(09|07)\d{8}$/.test(phone.trim());
}

function isValidAge(input) {
    const age = parseInt(input);
    return !isNaN(age) && age > 0 && age < 100 && String(age) === input.trim();
}
module.exports = { isValidPhone, isValidAge };