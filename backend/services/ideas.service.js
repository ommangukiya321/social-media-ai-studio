import { promptEngine } from './prompt-engine/promptEngine.service.js';
import { generateWithGemini, parseJsonObject } from './gemini.service.js';
import { ApiError } from '../utils/apiResponse.js';

export function parseIdeasResponse(rawText, maxCount = 5) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new ApiError(502, 'EMPTY_AI_RESPONSE', 'The AI service returned an empty post ideas response.');
  }

  const parsed = parseJsonObject(rawText);
  let rawList = [];

  if (parsed && Array.isArray(parsed.ideas)) {
    rawList = parsed.ideas;
  } else {
    rawList = rawText
      .split(/\n+/)
      .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').trim())
      .filter(Boolean)
      .map((title) => ({ title, description: '' }));
  }

  const limit = Number.isInteger(maxCount) && maxCount > 0 ? maxCount : 5;
  const seen = new Set();
  const ideas = [];

  for (const item of rawList) {
    const title =
      typeof item === 'string'
        ? item.trim()
        : typeof item?.title === 'string'
          ? item.title.trim()
          : '';
    if (!title) continue;
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    ideas.push({
      title,
      description: typeof item?.description === 'string' ? item.description.trim() : '',
      emoji: typeof item?.emoji === 'string' && item.emoji.trim() ? item.emoji.trim() : '✨',
    });

    if (ideas.length >= limit) break;
  }

  if (ideas.length === 0) {
    throw new ApiError(502, 'INVALID_AI_RESPONSE', 'The AI service did not return any valid post ideas.');
  }
  return ideas;
}

export async function generateIdeasService(
  input,
  { engine = promptEngine, geminiFn = generateWithGemini } = {}
) {
  const promptResult = await engine.run({ feature: 'ideas', input });
  const requestedCount = Number(input.count) || 5;

  const userLines = [
    `Topic: ${input.topic ?? input.content ?? input.prompt ?? ''}`,
    `Platform: ${input.platform || 'instagram'}`,
    `Format: ${input.format || 'reels'}`,
    `Style: ${input.style || 'creative'}`,
    `Tone: ${input.tone || 'professional'}`,
    `Language: ${input.language || 'en'}`,
    `Requested count: ${requestedCount}`,
  ];
  if (input.category) userLines.push(`Category/Niche: ${input.category}`);
  if (input.audience) userLines.push(`Target audience: ${input.audience}`);

  const geminiResult = await geminiFn({
    feature: 'ideas',
    systemPrompt: promptResult.generatedPrompt,
    userPrompt: userLines.join('\n'),
    temperature: 0.85,
  });

  const ideas = parseIdeasResponse(geminiResult.rawText, requestedCount);

  return {
    ideas,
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

export default generateIdeasService;
