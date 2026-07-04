import { Pool } from 'pg';
import { config } from '../config/index.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('database');

export const pool = new Pool({
  connectionString: config.database.url,
  max: config.database.poolSize,
});

pool.on('error', (err) => {
  logger.error({ err }, 'Unexpected database pool error');
});

pool.on('connect', () => {
  logger.debug('New database connection established');
});

export async function query<T>(text: string, params?: unknown[]): Promise<T[]> {
  const start = Date.now();
  const result = await pool.query(text, params);
  const duration = Date.now() - start;
  logger.debug({ text, duration, rows: result.rowCount }, 'Executed query');
  return result.rows as T[];
}

export async function queryOne<T>(text: string, params?: unknown[]): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function transaction<T>(callback: (client: Pool) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(pool);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function initializeDatabase(): Promise<void> {
  logger.info('Initializing database schema...');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS api_keys (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      key_hash VARCHAR(64) NOT NULL,
      label VARCHAR(100) NOT NULL,
      expires_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES users(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      language VARCHAR(50) DEFAULT 'javascript',
      config JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS lint_runs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
      file_path VARCHAR(1024),
      file_hash VARCHAR(64),
      config_hash VARCHAR(64),
      status VARCHAR(20) DEFAULT 'pending',
      started_at TIMESTAMPTZ,
      completed_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS lint_results (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      lint_run_id UUID REFERENCES lint_runs(id) ON DELETE CASCADE,
      rule_id VARCHAR(255) NOT NULL,
      severity VARCHAR(10) NOT NULL,
      line INTEGER NOT NULL,
      column INTEGER NOT NULL,
      end_line INTEGER,
      end_column INTEGER,
      message TEXT NOT NULL,
      suggestion TEXT,
      fix_code TEXT,
      source VARCHAR(50) DEFAULT 'eslint',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS rules (
      id VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      category VARCHAR(50) DEFAULT 'style',
      default_severity VARCHAR(10) DEFAULT 'warning',
      plugin_id VARCHAR(255)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS plugins (
      id VARCHAR(255) PRIMARY KEY,
      npm_package_name VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      version VARCHAR(50) NOT NULL,
      description TEXT,
      enabled BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS rule_configs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
      rule_id VARCHAR(255) REFERENCES rules(id) ON DELETE CASCADE,
      severity VARCHAR(10),
      options JSONB DEFAULT '{}',
      UNIQUE(project_id, rule_id)
    )
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_lint_runs_project_created
    ON lint_runs(project_id, created_at DESC)
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_lint_results_run
    ON lint_results(lint_run_id)
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_api_keys_hash
    ON api_keys(key_hash)
  `);

  await pool.query(`
    CREATE INDEX IF NOT EXISTS idx_projects_user
    ON projects(user_id)
  `);

  logger.info('Database schema initialization complete');
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
  logger.info('Database connection pool closed');
}
