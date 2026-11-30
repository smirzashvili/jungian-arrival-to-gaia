
import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    ssl: process.env.DATABASE_SSL === 'true'
        ? {
            rejectUnauthorized: false,
        }
        : false,

    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
    max: 10,
});

pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL error:', error);
});

async function query(text, params) {
    return pool.query(text, params);
}

export { pool, query };
