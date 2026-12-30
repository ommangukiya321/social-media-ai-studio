import { z } from 'zod';
import { registerGeneratorTool } from './register-tool.js';
import { LANGUAGES, PLATFORMS } from '../shared-schemas.js';

export function registerGenerateHashtagsTool(server) {
  registerGeneratorTool(server, {
    name: 'generate_hashtags',
    title: 'Generate Hashtags',
    description: 'Generate trending, platform-sized hashtags for a piece of content (Gemini).',
    backendPath: '/api/v1/hashtags/generate',
    inputSchema: {
      content: z.string().trim().min(1).max(1000).describe('The post content or topic to tag (max 1000 chars).'),
      platform: z.enum(PLATFORMS).optional(),
      category: z.string().trim().max(200).optional().describe('Optional niche/category.'),
      count: z.number().int().min(1).max(50).optional().describe('How many hashtags (default 5).'),
      language: z.enum(LANGUAGES).optional(),
    },
  });
}
