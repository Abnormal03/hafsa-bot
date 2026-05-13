require('dotenv').config();
const { getActivePrograms, getCapacityGroups, getActiveBanks } = require('./src/db/queries');

async function test() {
    console.log('\n--- Programs ---');
    const programs = await getActivePrograms();
    programs.forEach(p =>
        console.log(`${p.name} | fee: ${p.fee} | grade: ${p.needs_school_grade} | parent: ${p.needs_parent_info}`)
    );

    console.log('\n--- Capacity Groups for quran-bootcamp ---');
    const groups = await getCapacityGroups('quran-bootcamp');
    groups.forEach(g =>
        console.log(`${g.label} | ${g.current_students}/${g.max_students}`)
    );

    console.log('\n--- Banks ---');
    const banks = await getActiveBanks();
    banks.forEach(b => console.log(`${b.bank_name} | ${b.account_number}`));

    process.exit(0);
}

test().catch(err => {
    console.error('DB test failed:', err.message);
    process.exit(1);
});