import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { BACKEND_URL, SERVICE_TOKEN } from './src/config.js';
import { registerAllTools } from './src/tools/index.js';

const server = new McpServer({ name: 'create-ai', version: '1.0.0' });
registerAllTools(server);

await server.connect(new StdioServerTransport());
console.error(
  `create-ai MCP server ready (backend=${BACKEND_URL}, auth=${SERVICE_TOKEN ? 'service-token' : 'guest-session'})`
);
