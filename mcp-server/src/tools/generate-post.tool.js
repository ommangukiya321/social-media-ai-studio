import { z } from 'zod';
import { registerGeneratorTool } from './register-tool.js';
import { CALL_TO_ACTIONS, LANGUAGES, PLATFORMS, POST_TONES } from '../shared-schemas.js';

export function registerGeneratePostTool(server) {
  registerGeneratorTool(server, {
    name: 'generate_post',
    title: 'Generate Social Post',
    description: 'Generate a platform-ready social media post from a topic using the Prompt Engine + Grok/Groq.',
    backendPath: '/api/v1/posts/generate',
    inputSchema: {
      topic: z.string().trim().min(1).max(500).describe('Topic of the post (max 500 chars).'),
      platform: z.enum(PLATFORMS).optional().describe('Target platform. Default instagram.'),
      length: z.enum(['short', 'standard', 'long']).optional(),
      tone: z.enum(POST_TONES).optional(),
      audience: z.string().trim().max(200).optional().describe('Target audience.'),
      keywords: z.string().trim().max(200).optional().describe('Comma-separated keywords to weave in.'),
      callToAction: z.enum(CALL_TO_ACTIONS).optional(),
      language: z.enum(LANGUAGES).optional(),
    },
  });
}
