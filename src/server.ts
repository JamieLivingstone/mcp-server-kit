import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { closePool } from './lib/postgres.ts';
import { registerAllPrompts } from './prompts/index.ts';
import { registerAllResources } from './resources/index.ts';
import { registerAllTools } from './tools/index.ts';

const server = new McpServer({
  name: 'postgres-assistant',
  description: 'Postgres assistant - query databases with natural language and interactive confirmation.',
  version: '1.0.0',
});

registerAllPrompts(server);
registerAllResources(server);
registerAllTools(server);

async function shutdown() {
  await closePool();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await server.connect(new StdioServerTransport());
