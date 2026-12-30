import { promptEngine } from './prompt-engine/promptEngine.service.js';
import { generateWithGemini, parseJsonObject } from './gemini.service.js';
import { ApiError } from '../utils/apiResponse.js';

function normalizeSingleHashtag(item) {
  if (typeof item !== 'string') return null;
  const cleaned = item
    .trim()
    .replace(/\s+/g, '')
    .replace(/[^\p{L}\p{N}_#]/gu, '')
    .replace(/^#+/, '');
  if (!cleaned) return null;
  return `#${cleaned}`;
}

export function parseHashtagResponse(rawText, maxCount = 10) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new ApiError(502, 'EMPTY_AI_RESPONSE', 'The AI service returned an empty hashtag response.');
  }

  const parsed = parseJsonObject(rawText);
  let rawList = [];

  if (parsed && Array.isArray(parsed.hashtags)) {
    rawList = parsed.hashtags;
  } else if (parsed && typeof parsed.hashtags === 'string') {
    rawList = parsed.hashtags.split(/[\s,]+/);
  } else {
    const matched = rawText.match(/#[\p{L}\p{N}_]+/gu);
    rawList = matched && matched.length > 0 ? matched : rawText.split(/[\s,\n]+/);
  }

  const limit = Number.isInteger(maxCount) && maxCount > 0 ? maxCount : 10;
  const seen = new Set();
  const hashtags = [];

  for (const item of rawList) {
    const tag = normalizeSingleHashtag(item);
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    hashtags.push(tag);
    if (hashtags.length >= limit) break;
  }

  if (hashtags.length === 0) {
    throw new ApiError(502, 'INVALID_AI_RESPONSE', 'The AI service did not return any valid hashtags.');
  }
  return hashtags;
}

export async function generateHashtagsService(
  input,
  { engine = promptEngine, geminiFn = generateWithGemini } = {}
) {
  const promptResult = await engine.run({ feature: 'hashtag', input });
  const requestedCount = Number(input.count) || 5;

  const userLines = [
    `Content: ${input.content ?? input.postContent ?? input.topic ?? ''}`,
    `Platform: ${input.platform || 'instagram'}`,
    `Requested count: ${requestedCount}`,
    `Language: ${input.language || 'en'}`,
  ];
  if (input.category) userLines.push(`Category/Niche: ${input.category}`);

  const geminiResult = await geminiFn({
    feature: 'hashtag',
    systemPrompt: promptResult.generatedPrompt,
    userPrompt: userLines.join('\n'),
    temperature: 0.6,
  });

  const hashtags = parseHashtagResponse(geminiResult.rawText, requestedCount);

  return {
    hashtags,
    provider: geminiResult.provider,
    model: geminiResult.model,
    promptMetadata: {
      promptProvider: promptResult.promptProvider,
      promptModel: promptResult.promptModel,
      reasoningSummary: promptResult.reasoningSummary,
      latencyMs: promptResult.latencyMs,
      enhancedPrompt: promptResult.generatedPrompt,
    },
  };
}

export default generateHashtagsService;
