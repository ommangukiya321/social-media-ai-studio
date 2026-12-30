import { z } from 'zod';
import { registerGeneratorTool } from './register-tool.js';
import { CAPTION_TONES, IDEAS_FORMATS, IDEAS_STYLES, LANGUAGES, PLATFORMS } from '../shared-schemas.js';

export function registerGeneratePostIdeasTool(server) {
  registerGeneratorTool(server, {
    name: 'generate_post_ideas',
    title: 'Generate Post Ideas',
    description: 'Generate distinct content ideas for a topic (Gemini), each with title and description.',
    backendPath: '/api/v1/ideas/generate',
    inputSchema: {
      topic: z.string().trim().min(1).max(500).describe('Topic or niche to brainstorm ideas for (max 500 chars).'),
      platform: z.enum(PLATFORMS).optional(),
      category: z.string().trim().max(200).optional(),
      audience: z.string().trim().max(200).optional(),
      format: z.enum(IDEAS_FORMATS).optional(),
      style: z.enum(IDEAS_STYLES).optional(),
      tone: z.enum(CAPTION_TONES).optional(),
      count: z.number().int().min(1).max(20).optional().describe('How many ideas (default 5).'),
      language: z.enum(LANGUAGES).optional(),
    },
  });
}
