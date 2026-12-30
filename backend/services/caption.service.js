import { promptEngine } from './prompt-engine/promptEngine.service.js';
import {
  analyzeInput,
  containsInstructionInjection,
  sanitizeUserText,
} from './prompt-engine/inputAnalyzer.service.js';
import { generateWithGemini, parseJsonObject } from './gemini.service.js';
import { ApiError } from '../utils/apiResponse.js';

const IMAGE_ANALYSIS_SYSTEM_PROMPT = [
  'You are an image-analysis assistant. Describe only what is visibly present in the image:',
  'the main subject, setting, colors, lighting, mood and any readable text.',
  'Write 1-3 short factual sentences of plain text (no JSON, no markdown, no',
  'guesses about people, brands, prices or anything not visible).',
].join('\n');

export function parseImageAnalysisResponse(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) return '';
  const parsed = parseJsonObject(rawText);
  const candidate =
    typeof parsed?.description === 'string'
      ? parsed.description
      : typeof parsed?.imageDescription === 'string'
        ? parsed.imageDescription
        : typeof parsed?.analysis === 'string'
          ? parsed.analysis
          : rawText;
  const text = sanitizeUserText(candidate);
  if (!text || containsInstructionInjection(text)) return '';
  return text.slice(0, 500);
}

export function parseCaptionResponse(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new ApiError(502, 'EMPTY_AI_RESPONSE', 'The AI service returned an empty caption response.');
  }

  const parsed = parseJsonObject(rawText);
  let rawList = [];

  if (parsed && Array.isArray(parsed.captions)) {
    rawList = parsed.captions;
  } else if (parsed && typeof parsed.caption === 'string') {
    rawList = [parsed.caption];
  } else {
    rawList = rawText
      .split(/\n+/)
      .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, '').trim())
      .filter(Boolean);
  }

  const seen = new Set();
  const captions = [];
  for (const item of rawList) {
    const text = typeof item === 'string' ? item.trim() : typeof item?.text === 'string' ? item.text.trim() : '';
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    captions.push(text);
  }

  if (captions.length === 0) {
    throw new ApiError(502, 'INVALID_AI_RESPONSE', 'The AI service did not return any valid captions.');
  }
  return captions;
}

export async function generateCaptionsService(
  input,
  { engine = promptEngine, geminiFn = generateWithGemini } = {}
) {
  const prelim = analyzeInput('caption', input ?? {});

  let imageDescription = '';
  if (prelim.image) {
    try {
      const analysis = await geminiFn({
        feature: 'caption',
        systemPrompt: IMAGE_ANALYSIS_SYSTEM_PROMPT,
        userPrompt: prelim.description
          ? `The user described this image as: "${prelim.description}". Describe what is actually visible in the image.`
          : 'Describe this image.',
        image: prelim.image,
        temperature: 0.2,
      });
      imageDescription = parseImageAnalysisResponse(analysis.rawText);
    } catch (err) {
      if (!prelim.description) throw err;
      console.error('Caption image analysis failed; continuing with the user description:', err?.message ?? err);
    }
  }

  const effectiveDescription =
    [prelim.description, imageDescription ? `Image shows: ${imageDescription}` : '']
      .filter(Boolean)
      .join(' ')
      .slice(0, 500);

  const promptResult = await engine.run({
    feature: 'caption',
    input: { ...prelim, description: effectiveDescription },
  });

  const userLines = [
    `Description: ${effectiveDescription}`,
    `Platform: ${prelim.platform}`,
    `Tone: ${prelim.tone}`,
    `Style: ${prelim.style}`,
    `Length: ${prelim.length}`,
    `Language: ${prelim.language}`,
  ];
  if (prelim.keywords) userLines.push(`Keywords: ${prelim.keywords}`);
  if (prelim.audience) userLines.push(`Audience: ${prelim.audience}`);
  if (prelim.callToAction && prelim.callToAction !== 'none') {
    userLines.push(`Call to action: ${prelim.callToAction}`);
  }
  if (typeof input?.additionalInstructions === 'string' && input.additionalInstructions.trim()) {
    userLines.push(`Additional instructions: ${input.additionalInstructions.trim()}`);
  }

  const geminiResult = await geminiFn({
    feature: 'caption',
    systemPrompt: promptResult.generatedPrompt,
    userPrompt: userLines.join('\n'),
    image: prelim.image || null,
    temperature: 0.8,
  });

  const captions = parseCaptionResponse(geminiResult.rawText);

  return {
    captions,
    description: effectiveDescription,
    imageDescription: imageDescription || null,
    hasImage: Boolean(prelim.image),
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

export default generateCaptionsService;
