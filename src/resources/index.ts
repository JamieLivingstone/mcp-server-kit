import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerSchemaResource } from './schema.ts';
import { registerStatsResource } from './stats.ts';

export function registerAllResources(server: McpServer) {
  registerSchemaResource(server);
  registerStatsResource(server);
}
