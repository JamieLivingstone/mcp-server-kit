import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerSqlQueryExecutorTool } from './sql-query-executor.ts';

export function registerAllTools(server: McpServer) {
  registerSqlQueryExecutorTool(server);
}
