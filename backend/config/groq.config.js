import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ApiError } from '../utils/apiResponse.js';
import { DEFAULT_GROQ_MODEL } from './xai.config.js';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });

export const DEFAULT_GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
export const DEFAULT_PROMPT_TIMEOUT_MS = 20_000;
const MIN_TIMEOUT_MS = 1_000;
const MAX_TIMEOUT_MS = 120_000;

function parseTimeoutMs(raw) {
  const parsed = Number.parseInt(String(raw ?? ''), 10);
  if (!Number.isFinite(parsed)) return DEFAULT_PROMPT_TIMEOUT_MS;
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, parsed));
}

export function isPromptFallbackEnabled(env = process.env) {
  const value = env.PROMPT_ENGINE_FALLBACK_ENABLED?.trim().toLowerCase();
  return value === 'true' || value === '1';
}

export function getGroqPromptConfig(env = process.env) {
  const apiKey = env.PROMPT_GROQ_API_KEY?.trim() || env.GROQ_API_KEY?.trim();

  if (!apiKey) {
    throw new ApiError(
      503,
      'GROQ_NOT_CONFIGURED',
      'Prompt generation AI is not configured. Add GROQ_API_KEY (or PROMPT_GROQ_API_KEY) to backend/.env, then restart the backend.'
    );
  }

  const model =
    env.PROMPT_GROQ_MODEL?.trim() || env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const baseUrl = (
    env.PROMPT_GROQ_BASE_URL?.trim() ||
    env.GROQ_BASE_URL?.trim() ||
    DEFAULT_GROQ_BASE_URL
  ).replace(/\/+$/, '');
  const timeoutMs = parseTimeoutMs(env.PROMPT_GROQ_TIMEOUT_MS || env.GROQ_PROMPT_TIMEOUT_MS);

  return {
    provider: 'groq',
    apiKey,
    model,
    baseUrl,
    timeoutMs,
    fallbackEnabled: isPromptFallbackEnabled(env),
  };
}

export default getGroqPromptConfig;
