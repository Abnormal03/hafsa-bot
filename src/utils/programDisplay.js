const { getCapacityGroups, getCapacityGroupForFull } = require('../db/queries');
const { t } = require('../bot/translations');
const { localise } = require('./localise');

async function buildProgramCapacityText(program, lang) {
    const groups = await getCapacityGroupForFull(program.slug);
    if (!groups.length) return null;

    // Use localised program name
    const programName = localise(program, 'name', lang);
    let text = t(lang, 'capacityHeader', programName) + '\n';

    for (const group of groups) {
        const remaining = group.max_students - group.current_students;
        let status;

        if (remaining <= 0) {
            status = t(lang, 'spotsFull');
        } else if (remaining <= 3) {
            status = t(lang, 'spotsLeft', remaining);
        } else {
            status = t(lang, 'spotsOpen');
        }

        // Use localised group label
        const label = localise(group, 'label', lang);
        text += t(lang, 'capacityRow', label, status) + '\n';
    }

    return text.trim();
}

async function isProgramFull(programSlug) {
    const groups = await getCapacityGroups(programSlug);
    if (!groups.length) return true;
    return groups.every(g => g.current_students >= g.max_students);
}

module.exports = { buildProgramCapacityText, isProgramFull };