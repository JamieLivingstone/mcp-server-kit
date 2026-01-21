import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { logger } from '../lib/logger.ts';
import { fetchDatabaseSchema } from '../lib/postgres.ts';

export function registerSchemaResource(server: McpServer) {
  server.registerResource(
    'schema',
    'postgres://schema',
    { description: 'Complete database schema: all tables with their columns, types, and constraints' },
    async () => {
      const tables = await fetchDatabaseSchema();

      if (!tables.length) {
        logger.warn('No tables found in database');
        return textResult('No tables found in the database');
      }

      let output = '# Database Schema\n\n';

      for (const table of tables) {
        const name = `${table.schema}.${table.name}`;

        output += `## ${name} (${table.type})\n\n`;

        if (!table.columns.length) {
          output += '_No columns found_\n\n';
          continue;
        }

        output += '| Column | Type | Nullable | Default |\n';
        output += '|--------|------|----------|--------|\n';

        for (const c of table.columns) {
          output += `| ${c.name} | ${c.type} | ${c.nullable} | ${c.default ?? '-'} |\n`;
        }

        output += '\n';
      }

      return textResult(output);
    },
  );
}

function textResult(text: string) {
  return {
    contents: [
      {
        uri: 'postgres://schema',
        mimeType: 'text/plain',
        text,
      },
    ],
  };
}
