import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { logger } from '../lib/logger.ts';
import { query } from '../lib/postgres.ts';

export function registerSqlQueryExecutorTool(server: McpServer) {
  server.registerTool(
    'sql-query-executor',
    {
      title: 'SQL Query Executor',
      description: 'Execute a SQL query.',
      inputSchema: z.object({
        sql: z.string().describe('The SQL query to execute'),
      }),
    },
    async ({ sql }) => {
      logger.info('SQL query executor invoked', { sql });
      return executeQuery(sql);
    },
  );
}

async function executeQuery(sql: string) {
  logger.info('Executing SQL query', { sql });
  const start = Date.now();

  try {
    const result = await query(sql);
    const duration = Date.now() - start;

    logger.info('Query executed', {
      rowCount: result.rowCount,
      durationMs: duration,
    });

    if (!result.rows.length) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `Query executed successfully in ${duration}ms. No rows returned.`,
          },
        ],
      };
    }

    const columns = Object.keys(result.rows[0]);
    const header = `| ${columns.join(' | ')} |`;
    const separator = `| ${columns.map(() => '---').join(' | ')} |`;

    const rows = result.rows.map((row) => `| ${columns.map((c) => formatValue(row[c])).join(' | ')} |`);

    const output = [`Query returned ${result.rowCount} row(s) in ${duration}ms`, '', header, separator, ...rows].join(
      '\n',
    );

    return {
      content: [{ type: 'text' as const, text: output }],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Query failed', { sql, error: message });

    return {
      content: [{ type: 'text' as const, text: `Query failed: ${message}` }],
    };
  }
}

function formatValue(value: unknown): string {
  if (value == null) return 'NULL';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}
