import { z } from 'zod';
import { registerGeneratorTool } from './register-tool.js';
import { CALL_TO_ACTIONS, CAPTION_STYLES, CAPTION_TONES, LANGUAGES, PLATFORMS } from '../shared-schemas.js';

export function registerGenerateCaptionTool(server) {
  registerGeneratorTool(server, {
    name: 'generate_caption',
    title: 'Generate Captions',
    description:
      'Generate social media captions (Gemini) for a description and/or an image. ' +
      'When an image is given the backend first analyzes it; a description is only required when no image is sent.',
    backendPath: '/api/v1/captions/generate',
    inputSchema: {
      description: z.string().trim().min(1).max(500).optional().describe('What the photo/post is about (max 500 chars). Optional when image is provided.'),
      image: z.string().max(10_000_000).optional().describe('Optional image as a data URL (data:image/...;base64,...) or http(s) URL.'),
      platform: z.enum(PLATFORMS).optional(),
      tone: z.enum(CAPTION_TONES).optional(),
      style: z.enum(CAPTION_STYLES).optional(),
      length: z.enum(['short', 'standard', 'long', 'medium']).optional(),
      language: z.enum(LANGUAGES).optional(),
      keywords: z.string().trim().max(200).optional(),
      audience: z.string().trim().max(200).optional(),
      callToAction: z.enum(CALL_TO_ACTIONS).optional(),
      additionalInstructions: z.string().trim().max(1000).optional(),
    },
  });
}
