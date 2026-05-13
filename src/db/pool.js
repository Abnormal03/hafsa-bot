const { Pool } = require('pg');

/**
 * Single shared pg connection pool for the entire app.
 * pg handles connection reuse automatically.
 */
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // For Railway's Postgres — add SSL in production
    ssl: process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : false,
});

pool.on('error', (err) => {
    console.error('Unexpected pg pool error:', err);
});

module.exports = pool;