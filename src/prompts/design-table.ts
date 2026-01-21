import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';

export function registerDesignTablePrompt(server: McpServer) {
  server.registerPrompt(
    'design-table',
    {
      description: 'Describe your data requirements and get table structure recommendations',
      argsSchema: {
        description: z
          .string()
          .describe('Describe the data you want to store (e.g., "user profiles with name, email, and preferences")'),
        context: z.string().optional().describe('Optional: Any constraints or related tables to consider'),
      },
    },
    ({ description, context }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Design a PostgreSQL table for the following requirements.

---

Data to store: ${description}${context ? `\n\nAdditional context: ${context}` : ''}

---

Include in your response:

1. CREATE TABLE statement with appropriate data types, constraints, and defaults
2. Column rationale explaining your choices
3. Recommended indexes for likely query patterns
4. Foreign key relationships if applicable
5. Example SELECT/INSERT queries`,
          },
        },
      ],
    }),
  );
}
