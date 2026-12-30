import { getPostAiConfig } from '../config/xai.config.js';
import { PLATFORM_RULES } from '../utils/postPromptBuilder.js';
import { ApiError } from '../utils/apiResponse.js';
import { recordProviderTiming } from '../utils/metrics.js';
import { validatePostOutput } from '../utils/postOutputValidator.js';

const AI_TIMEOUT_MS = 60_000;

const MAX_POST_ATTEMPTS = 2;

function maxHashtagsFor(platform) {
  return PLATFORM_RULES[platform]?.maxHashtags ?? 10;
}

function normalizeHashtags(raw, platform) {
  let list = [];
  if (Array.isArray(raw)) list = raw;
  else if (typeof raw === 'string') list = raw.split(/[\s,]+/);

  const seen = new Set();
  const hashtags = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const cleaned = item.trim().replace(/\s+/g, '').replace(/[^#\w]/g, '');
    if (!cleaned) continue;
    const tag = cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    hashtags.push(tag);
    if (hashtags.length >= maxHashtagsFor(platform)) break;
  }
  return hashtags;
}

function enforceCharLimit(content, platform) {
  const max = PLATFORM_RULES[platform]?.maxChars;
  if (!max || content.length <= max) return content;
  const cut = content.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
}

export function parsePostResponse(rawText, platform = 'instagram') {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new ApiError(502, 'EMPTY_AI_RESPONSE', 'The AI service returned an empty response. Please try again.');
  }

  let text = rawText.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  let parsed = null;

  try {
    parsed = JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        parsed = JSON.parse(text.slice(start, end + 1));
      } catch {
        parsed = null;
      }
    }
  }

  if (parsed && typeof parsed.content === 'string' && parsed.content.trim()) {
    return {
      content: enforceCharLimit(parsed.content.trim(), platform),
      hashtags: normalizeHashtags(parsed.hashtags, platform),
    };
  }

  const found = text.match(/#[\p{L}\p{N}_]+/gu) || [];
  const content = text.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/[ \t]{2,}/g, ' ').trim();
  if (!content) {
    throw new ApiError(502, 'EMPTY_AI_RESPONSE', 'The AI service returned an empty post. Please try again.');
  }
  return {
    content: enforceCharLimit(content, platform),
    hashtags: normalizeHashtags(found, platform),
  };
}

async function callPostModel({
  apiKey,
  baseUrl,
  model,
  provider,
  systemPrompt,
  userPrompt,
  timeoutMs,
  fetchFn,
}) {
  const doFetch = fetchFn ?? fetch;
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
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.8,
        stream: false,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    const isTimeout = err?.name === 'TimeoutError' || err?.name === 'AbortError';
    console.error(`${provider} post generation request failed:`, err?.message);
    throw new ApiError(
      isTimeout ? 504 : 502,
      isTimeout ? 'AI_TIMEOUT' : 'AI_PROVIDER_ERROR',
      isTimeout
        ? 'The AI service timed out. Please try again.'
        : 'The AI service could not be reached. Please try again later.'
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
    console.error(`${provider} post generation failed (${response.status}, model=${model}):`, upstreamMessage);

    if (response.status === 401 || response.status === 403) {
      throw new ApiError(
        503,
        'AI_PROVIDER_AUTH_FAILED',
        `The AI provider rejected the configured API key. Check the ${provider === 'xai' ? 'XAI_API_KEY' : 'GROQ_API_KEY'} value in backend/.env.`
      );
    }
    if (response.status === 429) {
      throw new ApiError(429, 'AI_RATE_LIMITED', 'The AI service is busy or rate-limited. Please wait a moment and try again.');
    }
    throw new ApiError(502, 'AI_PROVIDER_ERROR', 'The AI service returned an error. Please try again later.');
  }

  const rawContent = payload?.choices?.[0]?.message?.content;
  return Array.isArray(rawContent)
    ? rawContent.map((part) => (typeof part === 'string' ? part : part?.text || '')).join('')
    : rawContent;
}

function withValidationFeedback(userPrompt, errors) {
  return [
    userPrompt,
    '',
    'A previous attempt failed validation. Produce a corrected post that fixes every point below:',
    ...errors.map((error) => `- ${error}`),
    '',
    'Reply with the JSON object only.',
  ].join('\n');
}

export async function generatePostWithAI({
  systemPrompt,
  userPrompt,
  platform = 'instagram',
  input = null,
  config,
  configProvider,
  fetchFn,
} = {}) {
  let resolvedConfig;
  if (config) {
    resolvedConfig = config;
  } else if (typeof configProvider === 'function') {
    resolvedConfig = configProvider();
  } else {
    resolvedConfig = getPostAiConfig();
  }
  const { provider, apiKey, model, baseUrl } = resolvedConfig;
  if (!apiKey) {
    throw new ApiError(503, 'AI_NOT_CONFIGURED', 'Post generation AI is not configured.');
  }

  const timeoutMs = AI_TIMEOUT_MS;
  const startedAt = Date.now();
  const recordTiming = (ok) =>
    recordProviderTiming({ provider, feature: 'post', durationMs: Date.now() - startedAt, ok });

  let attempt = 0;
  let currentUserPrompt = userPrompt;
  while (attempt < MAX_POST_ATTEMPTS) {
    attempt += 1;

    let text;
    try {
      text = await callPostModel({
        apiKey,
        baseUrl,
        model,
        provider,
        systemPrompt,
        userPrompt: currentUserPrompt,
        timeoutMs,
        fetchFn,
      });
    } catch (err) {
      recordTiming(false);
      throw err;
    }

    let parsed;
    try {
      parsed = parsePostResponse(text, platform);
    } catch (err) {
      recordTiming(false);
      throw err;
    }
    recordTiming(true);

    if (!input) {
      return { ...parsed, provider, model, durationMs: Date.now() - startedAt };
    }

    const validation = validatePostOutput(input, parsed);
    if (validation.valid) {
      return { ...parsed, provider, model, durationMs: Date.now() - startedAt };
    }

    if (attempt >= MAX_POST_ATTEMPTS) {
      const err = new ApiError(
        502,
        'POST_VALIDATION_FAILED',
        'Generated post failed validation and was not used. Please try again.'
      );
      err.validationErrors = validation.errors;
      throw err;
    }

    currentUserPrompt = withValidationFeedback(currentUserPrompt, validation.errors);
  }
}

export {
  validatePostOutput,
  checkCtaRequirement,
  extractUnsupportedClaims,
  CTA_PHRASES,
} from '../utils/postOutputValidator.js';

export default generatePostWithAI;
