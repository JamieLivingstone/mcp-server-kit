import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { logger } from '../lib/logger.ts';
import { query } from '../lib/postgres.ts';

export function registerStatsResource(server: McpServer) {
  server.registerResource(
    'stats',
    'postgres://stats',
    { description: 'Database statistics: size, connections, version, and uptime' },
    async () => {
      logger.info('Fetching database stats');

      const [version, size, connections, uptime] = await Promise.all([
        query<{ version: string }>('SELECT version()'),
        query<{ pg_size_pretty: string }>('SELECT pg_size_pretty(pg_database_size(current_database()))'),
        query<{ active: string; max: string }>(`
          SELECT
            (SELECT count(*) FROM pg_stat_activity)::text AS active,
            current_setting('max_connections') AS max
        `),
        query<{ uptime: string }>(`
          SELECT date_trunc('second', current_timestamp - pg_postmaster_start_time())::text AS uptime
        `),
      ]);

      const stats = {
        version: version.rows[0]?.version ?? 'unknown',
        database_size: size.rows[0]?.pg_size_pretty ?? 'unknown',
        active_connections: parseInt(connections.rows[0]?.active ?? '0', 10),
        max_connections: parseInt(connections.rows[0]?.max ?? '0', 10),
        uptime: uptime.rows[0]?.uptime ?? 'unknown',
      };

      logger.info('Stats fetched', stats);

      let output = '# Database Statistics\n\n';
      output += `| Metric | Value |\n`;
      output += `|--------|-------|\n`;
      output += `| Version | ${stats.version} |\n`;
      output += `| Database Size | ${stats.database_size} |\n`;
      output += `| Active Connections | ${stats.active_connections} |\n`;
      output += `| Max Connections | ${stats.max_connections} |\n`;
      output += `| Uptime | ${stats.uptime} |\n`;

      return {
        contents: [
          {
            uri: 'postgres://stats',
            mimeType: 'text/plain',
            text: output,
          },
        ],
      };
    },
  );
}
