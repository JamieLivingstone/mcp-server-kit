import pg from 'pg';
import { logger } from './logger.ts';

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getPool(): pg.Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      logger.warn('DATABASE_URL not set');
      throw new Error(
        'DATABASE_URL environment variable is required. ' +
          'Set it to your PostgreSQL connection string, e.g.: ' +
          'postgresql://user:password@localhost:5432/dbname',
      );
    }
    pool = new Pool({
      connectionString,
      options: '-c default_transaction_read_only=on',
      statement_timeout: 30000,
    });
    logger.info('PostgreSQL pool created');
  }
  return pool;
}

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  sql: string,
  params?: unknown[],
): Promise<pg.QueryResult<T>> {
  const pool = getPool();
  const client = await pool.connect();
  const start = Date.now();
  try {
    const result = await client.query<T>(sql, params);
    logger.debug('Query executed', { duration: Date.now() - start, rows: result.rowCount });
    return result;
  } catch (err) {
    logger.error('Query failed', { sql, error: err instanceof Error ? err.message : String(err) });
    throw err;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    logger.info('PostgreSQL pool closed');
  }
}

export async function fetchDatabaseSchema() {
  logger.info('Fetching database schema');

  const [tables, columns] = await Promise.all([
    query<{ table_schema: string; table_name: string; table_type: string }>(`
      SELECT table_schema, table_name, table_type
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name
    `),
    query<{
      table_schema: string;
      table_name: string;
      column_name: string;
      data_type: string;
      is_nullable: string;
      column_default: string | null;
    }>(`
      SELECT
        table_schema,
        table_name,
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
      ORDER BY table_schema, table_name, ordinal_position
    `),
  ]);

  logger.info('Schema fetched', { tables: tables.rows.length, columns: columns.rows.length });

  const columnsByTable = groupBy(columns.rows, (c) => `${c.table_schema}.${c.table_name}`);

  return tables.rows.map((t) => ({
    schema: t.table_schema,
    name: t.table_name,
    type: t.table_type,
    columns: (columnsByTable[`${t.table_schema}.${t.table_name}`] ?? []).map((c) => ({
      name: c.column_name,
      type: c.data_type,
      nullable: c.is_nullable,
      default: c.column_default,
    })),
  }));
}

function groupBy<T>(items: T[], key: (item: T) => string): Record<string, T[]> {
  const result: Record<string, T[]> = {};
  for (const item of items) {
    const k = key(item);
    result[k] ??= [];
    result[k].push(item);
  }
  return result;
}
