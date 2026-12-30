import { promptEngine } from './prompt-engine/promptEngine.service.js';
import { generateWithGemini, parseJsonObject } from './gemini.service.js';
import { ApiError } from '../utils/apiResponse.js';

export function parseRewriterResponse(rawText, maxCount = 5) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new ApiError(502, 'EMPTY_AI_RESPONSE', 'The AI service returned an empty rewrite response.');
  }

  const parsed = parseJsonObject(rawText);
  let rawList = [];

  if (parsed && Array.isArray(parsed.variations)) {
    rawList = parsed.variations;
  } else if (parsed && Array.isArray(parsed.rewrites)) {
    rawList = parsed.rewrites;
  } else if (parsed && typeof parsed.content === 'string') {
    rawList = [parsed.content];
  } else {
    rawList = rawText
      .split(/\n{2,}/)
      .map((block) => block.replace(/^\s*(?:option\s*\d+[:.)]?|\d+[.)]|[-*•])\s*/i, '').trim())
      .filter(Boolean);
  }

  const limit = Number.isInteger(maxCount) && maxCount > 0 ? maxCount : 5;
  const seen = new Set();
  const variations = [];

  for (const item of rawList) {
    const text =
      typeof item === 'string'
        ? item.trim()
        : typeof item?.text === 'string'
          ? item.text.trim()
          : '';
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    variations.push(text);
    if (variations.length >= limit) break;
  }

  if (variations.length === 0) {
    throw new ApiError(502, 'INVALID_AI_RESPONSE', 'The AI service did not return any valid rewritten posts.');
  }
  return variations;
}

export async function generateRewritesService(
  input,
  { engine = promptEngine, geminiFn = generateWithGemini } = {}
) {
  const promptResult = await engine.run({ feature: 'rewriter', input });
  const requestedCount = Number(input.count) || 5;

  const userLines = [
    `Original post: ${input.original ?? input.originalPost ?? input.content ?? ''}`,
    `Platform: ${input.platform || 'instagram'}`,
    `Tone: ${input.tone || 'professional'}`,
    `Style: ${input.style || 'engaging'}`,
    `Length: ${input.length || 'medium'}`,
    `Language: ${input.language || 'en'}`,
    `Requested variations: ${requestedCount}`,
  ];
  if (input.additionalInstructions) {
    userLines.push(`Additional instructions: ${input.additionalInstructions}`);
  }

  const geminiResult = await geminiFn({
    feature: 'rewriter',
    systemPrompt: promptResult.generatedPrompt,
    userPrompt: userLines.join('\n'),
    temperature: 0.75,
  });

  const variations = parseRewriterResponse(geminiResult.rawText, requestedCount);

  return {
    variations,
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

export default generateRewritesService;
