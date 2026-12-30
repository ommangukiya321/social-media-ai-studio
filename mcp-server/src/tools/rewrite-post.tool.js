import { z } from 'zod';
import { registerGeneratorTool } from './register-tool.js';
import { CAPTION_TONES, LANGUAGES, PLATFORMS, REWRITER_STYLES } from '../shared-schemas.js';

export function registerRewritePostTool(server) {
  registerGeneratorTool(server, {
    name: 'rewrite_post',
    title: 'Rewrite Post',
    description: 'Rewrite an existing post in a new tone/style for a platform (Gemini). Returns multiple variations.',
    backendPath: '/api/v1/rewriter/generate',
    inputSchema: {
      original: z.string().trim().min(1).max(1000).describe('The original post text to rewrite (max 1000 chars).'),
      platform: z.enum(PLATFORMS).optional(),
      tone: z.enum(CAPTION_TONES).optional(),
      style: z.enum(REWRITER_STYLES).optional(),
      length: z.enum(['short', 'medium', 'long']).optional(),
      count: z.number().int().min(1).max(20).optional().describe('How many variations (default 5).'),
      language: z.enum(LANGUAGES).optional(),
    },
  });
}
