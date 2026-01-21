import type { NodePlopAPI } from 'plop';

export default function (plop: NodePlopAPI) {
  plop.setGenerator('prompt', {
    description: 'Create a new MCP prompt',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'Prompt name (e.g., summarise-text)\n  >',
        validate: (value: string) => {
          if (!value.trim()) {
            return 'Prompt name is required';
          }
          if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(value)) {
            return 'Must start with a letter, alphanumeric and hyphens only';
          }
          return true;
        },
      },
      {
        type: 'input',
        name: 'description',
        message: 'What does this prompt do?\n  >',
        validate: (value: string) => {
          if (!value.trim()) {
            return 'Description is required';
          }
          return true;
        },
      },
      {
        type: 'confirm',
        name: 'updateIndex',
        message: 'Auto-register in src/prompts/index.ts?\n  >',
        default: true,
      },
    ],
    actions: (data) => {
      const actions: Parameters<NodePlopAPI['setGenerator']>[1]['actions'] = [
        {
          type: 'add',
          path: 'src/prompts/{{kebabCase name}}.ts',
          templateFile: 'plop-templates/prompt/prompt.ts.hbs',
        },
      ];

      if (data?.updateIndex) {
        actions.push(
          {
            type: 'modify',
            path: 'src/prompts/index.ts',
            pattern: /(import type { McpServer }.*\n)/,
            template: "$1import { register{{pascalCase name}}Prompt } from './{{kebabCase name}}.ts';\n",
          },
          {
            type: 'modify',
            path: 'src/prompts/index.ts',
            pattern: /(export function registerAllPrompts\(server: McpServer\) {)/,
            template: '$1\n  register{{pascalCase name}}Prompt(server);',
          },
        );
      }

      return actions;
    },
  });

  plop.setGenerator('resource', {
    description: 'Create a new MCP resource',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message:
          'Resource name\n  Used for file name and function registration (e.g., connection-pool → connection-pool.ts)\n  >',
        validate: (value: string) => {
          if (!value.trim()) {
            return 'Resource name is required';
          }
          if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(value)) {
            return 'Resource name must start with a letter and contain only alphanumeric characters or hyphens';
          }
          return true;
        },
      },
      {
        type: 'input',
        name: 'uriScheme',
        message:
          'URI scheme\n  Protocol prefix for the resource URI (e.g., "postgres" → postgres://resource-name)\n  >',
        default: 'resource',
      },
      {
        type: 'input',
        name: 'description',
        message:
          'Resource description\n  Human-readable description shown to LLMs when listing available resources\n  >',
        validate: (value: string) => {
          if (!value.trim()) {
            return 'Description is required';
          }
          return true;
        },
      },
      {
        type: 'list',
        name: 'mimeType',
        message: 'MIME type\n  Content type of the resource response (affects how LLMs interpret the data)\n  >',
        choices: ['text/plain', 'application/json', 'text/markdown'],
        default: 'text/plain',
      },
      {
        type: 'confirm',
        name: 'updateIndex',
        message:
          'Auto-update src/resources/index.ts?\n  Automatically add import and registration call to the resources index\n  >',
        default: true,
      },
    ],
    actions: (data) => {
      const actions: Parameters<NodePlopAPI['setGenerator']>[1]['actions'] = [
        {
          type: 'add',
          path: 'src/resources/{{kebabCase name}}.ts',
          templateFile: 'plop-templates/resource/resource.ts.hbs',
        },
      ];

      if (data?.updateIndex) {
        actions.push(
          {
            type: 'modify',
            path: 'src/resources/index.ts',
            pattern: /(import type { McpServer }.*\n)/,
            template: "$1import { register{{pascalCase name}}Resource } from './{{kebabCase name}}.ts';\n",
          },
          {
            type: 'modify',
            path: 'src/resources/index.ts',
            pattern: /(export function registerAllResources\(server: McpServer\) {)/,
            template: '$1\n  register{{pascalCase name}}Resource(server);',
          },
        );
      }

      return actions;
    },
  });

  plop.setGenerator('tool', {
    description: 'Create a new MCP tool',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'Tool name (e.g., fetch-weather)\n  >',
        validate: (value: string) => {
          if (!value.trim()) {
            return 'Tool name is required';
          }
          if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(value)) {
            return 'Must start with a letter, alphanumeric and hyphens only';
          }
          return true;
        },
      },
      {
        type: 'input',
        name: 'description',
        message: 'What does this tool do?\n  >',
        validate: (value: string) => {
          if (!value.trim()) {
            return 'Description is required';
          }
          return true;
        },
      },
      {
        type: 'confirm',
        name: 'updateIndex',
        message: 'Auto-register in src/tools/index.ts?\n  >',
        default: true,
      },
    ],
    actions: (data) => {
      const actions: Parameters<NodePlopAPI['setGenerator']>[1]['actions'] = [
        {
          type: 'add',
          path: 'src/tools/{{kebabCase name}}.ts',
          templateFile: 'plop-templates/tool/tool.ts.hbs',
        },
      ];

      if (data?.updateIndex) {
        actions.push(
          {
            type: 'modify',
            path: 'src/tools/index.ts',
            pattern: /(import type { McpServer }.*\n)/,
            template: "$1import { register{{pascalCase name}}Tool } from './{{kebabCase name}}.ts';\n",
          },
          {
            type: 'modify',
            path: 'src/tools/index.ts',
            pattern: /(export function registerAllTools\(server: McpServer\) {)/,
            template: '$1\n  register{{pascalCase name}}Tool(server);',
          },
        );
      }

      return actions;
    },
  });
}
