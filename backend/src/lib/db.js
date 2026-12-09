import pg from 'pg';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in backend/.env');
export const db = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
});
db.on('error', (error) => console.error('Idle database connection failed:', error.code));
