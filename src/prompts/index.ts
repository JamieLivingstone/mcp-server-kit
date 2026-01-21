import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerDesignTablePrompt } from './design-table.ts';

export function registerAllPrompts(server: McpServer) {
  registerDesignTablePrompt(server);
}
