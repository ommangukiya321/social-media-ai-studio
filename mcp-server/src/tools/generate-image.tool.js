import { z } from 'zod';
import { registerGeneratorTool } from './register-tool.js';

export function registerGenerateImageTool(server) {
  registerGeneratorTool(server, {
    name: 'generate_image',
    title: 'Generate Image',
    description: 'Generate an AI image from a text prompt (FLUX via Cloudflare, stored on Cloudinary). Returns imageUrl and the enhanced prompt.',
    backendPath: '/api/v1/images/generate',
    inputSchema: {
      originalPrompt: z.string().trim().min(1).max(1000).describe('Text description of the image to create (max 1000 chars).'),
    },
  });
}
