const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const connectionString = process.env.DATABASE_URL;

function buildPoolConfig() {
  if (connectionString) {
    return { connectionString };
  }

  if (!process.env.PGPASSWORD) {
    throw new Error('Either DATABASE_URL or PGPASSWORD must be set.');
  }

  return {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || 'sweety',
    password: process.env.PGPASSWORD,
    database: process.env.PGDATABASE || 'sweety',
  };
}

const pool = new Pool(buildPoolConfig());

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = pool;
