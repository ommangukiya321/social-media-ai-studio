import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError } from '../utils/apiResponse.js';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });

export const DEFAULT_XAI_MODEL = 'grok-3-mini';
export const DEFAULT_GROQ_MODEL = 'qwen/qwen3.8-27b';

export function getPostAiConfig() {
  const override = process.env.POST_AI_PROVIDER?.trim().toLowerCase();
  const xaiKey = process.env.XAI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();

  let provider = null;
  if (override === 'xai' || override === 'groq') {
    provider = override;
  } else if (xaiKey) {
    provider = 'xai';
  } else if (groqKey) {
    provider = 'groq';
  }

  if (!provider) {
    throw new ApiError(
      503,
      'AI_NOT_CONFIGURED',
      'Post generation AI is not configured. Add XAI_API_KEY (Grok) or GROQ_API_KEY to backend/.env, then restart the backend.'
    );
  }
  if (provider === 'xai' && !xaiKey) {
    throw new ApiError(
      503,
      'AI_NOT_CONFIGURED',
      'POST_AI_PROVIDER is set to "xai" but XAI_API_KEY is missing in backend/.env.'
    );
  }
  if (provider === 'groq' && !groqKey) {
    throw new ApiError(
      503,
      'AI_NOT_CONFIGURED',
      'POST_AI_PROVIDER is set to "groq" but GROQ_API_KEY is missing in backend/.env.'
    );
  }

  if (provider === 'xai') {
    return {
      provider,
      apiKey: xaiKey,
      model: process.env.XAI_MODEL?.trim() || DEFAULT_XAI_MODEL,
      baseUrl: (process.env.XAI_BASE_URL?.trim() || 'https://api.grok.com/v1').replace(/\/+$/, ''),
    };
  }

  return {
    provider,
    apiKey: groqKey,
    model: process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL,
    baseUrl: (process.env.GROQ_BASE_URL?.trim() || 'https://api.groq.com/openai/v1').replace(/\/+$/, ''),
  };
}

export default getPostAiConfig;
