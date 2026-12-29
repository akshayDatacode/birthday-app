import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool } from 'pg';

async function run() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true }, max: 5 });
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
    for (const name of ['001_initial', '002_happiness_challenges', '003_phone_password_auth', '004_couples_and_invitations']) {
      const { rowCount } = await pool.query('SELECT name FROM schema_migrations WHERE name = $1', [name]);
      if (rowCount) continue;
      const client = await pool.connect();
      try { await client.query('BEGIN'); await client.query(readFileSync(join(process.cwd(), 'src/migrations', `${name}.sql`), 'utf8')); await client.query('INSERT INTO schema_migrations(name) VALUES ($1)', [name]); await client.query('COMMIT'); }
      catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
    }
  } finally { await pool.end(); }
}
run().catch(error => {
  const message = error instanceof Error ? error.message : 'Unknown migration error';
  console.error(`Migration failed: ${message}`);
  process.exitCode = 1;
});
