import { getGeminiConfig } from '../config/gemini.config.js';
import { ApiError } from '../utils/apiResponse.js';
import { recordProviderTiming } from '../utils/metrics.js';

const DEFAULT_TIMEOUT_MS = 60_000;

function extractContentText(payload) {
  const raw = payload?.choices?.[0]?.message?.content;
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) {
    return raw.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('');
  }
  return '';
}

export function parseJsonObject(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) return null;
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const parsed = JSON.parse(cleaned.slice(start, end + 1));
        return parsed && typeof parsed === 'object' ? parsed : null;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function mapProviderError(status, feature) {
  const prefix = String(feature).toUpperCase();
  if (status === 401 || status === 403) {
    return new ApiError(
      503,
      `${prefix}_AUTH_FAILED`,
      `Gemini authentication failed for ${feature}. Verify the configured API key in backend/.env.`
    );
  }
  if (status === 429) {
    return new ApiError(
      429,
      `${prefix}_RATE_LIMITED`,
      `Gemini rate limit or quota exceeded for ${feature}. Please wait a moment and try again.`
    );
  }
  return new ApiError(
    502,
    'GEMINI_PROVIDER_ERROR',
    `The Gemini AI service returned an error for ${feature}. Please try again later.`
  );
}

function buildUserMessage(userPrompt, image) {
  if (!image) return userPrompt;
  return [
    { type: 'text', text: userPrompt },
    { type: 'image_url', image_url: { url: image } },
  ];
}

export async function generateWithGemini({
  feature,
  systemPrompt,
  userPrompt,
  image = null,
  temperature = 0.7,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  config,
  configProvider,
  fetchFn,
} = {}) {
  const resolvedConfig =
    config ?? (typeof configProvider === 'function' ? configProvider(feature) : getGeminiConfig(feature));
  const { apiKey, model, baseUrl } = resolvedConfig;

  if (!apiKey) {
    const prefix = String(feature || 'GEMINI').toUpperCase();
    throw new ApiError(
      503,
      `${prefix}_NOT_CONFIGURED`,
      `Gemini API key for ${feature} is not configured.`
    );
  }

  const doFetch = fetchFn ?? fetch;
  const startedAt = Date.now();
  const recordTiming = (ok) =>
    recordProviderTiming({ provider: 'gemini', feature, durationMs: Date.now() - startedAt, ok });

  let response;
  try {
    response = await doFetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: buildUserMessage(userPrompt, image) },
        ],
        temperature,
        stream: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    recordTiming(false);
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    console.error(`Gemini request failed (feature=${feature}, model=${model}):`, err?.message);
    throw isTimeout
      ? new ApiError(504, 'GEMINI_TIMEOUT', `Gemini request timed out for ${feature}. Please try again.`)
      : new ApiError(
          502,
          'GEMINI_PROVIDER_ERROR',
          `The Gemini AI service could not be reached for ${feature}. Please try again later.`
        );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const upstreamMessage =
      payload?.error?.message || payload?.message || `HTTP ${response.status}`;
    console.error(
      `Gemini generation failed (${response.status}, feature=${feature}, model=${model}):`,
      upstreamMessage
    );
    recordTiming(false);
    throw mapProviderError(response.status, feature);
  }

  const rawText = extractContentText(payload);
  recordTiming(true);
  if (!rawText || !rawText.trim()) {
    throw new ApiError(
      502,
      'EMPTY_AI_RESPONSE',
      `The AI service returned an empty response for ${feature}. Please try again.`
    );
  }

  return {
    rawText,
    provider: 'gemini',
    model,
    feature,
    durationMs: Date.now() - startedAt,
    usage: payload?.usage && typeof payload.usage === 'object' ? payload.usage : {},
  };
}

export default generateWithGemini;
