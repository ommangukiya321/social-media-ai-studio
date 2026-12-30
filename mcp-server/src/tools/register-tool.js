import { callBackend } from '../backend-client.js';

export function registerGeneratorTool(server, { name, title, description, inputSchema, backendPath }) {
  server.registerTool(
    name,
    { title, description, inputSchema },
    async (args) => {
      try {
        const data = await callBackend(backendPath, args);
        return {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        };
      } catch (err) {
        return {
          isError: true,
          content: [{ type: 'text', text: `${title} failed: ${err?.message || 'Unknown error'}` }],
        };
      }
    }
  );
}
