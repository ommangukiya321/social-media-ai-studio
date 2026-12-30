import { getFeatureDefinition } from './featureRegistry.js';
import { ApiError } from '../../utils/apiResponse.js';
import { PLATFORM_RULES } from '../../utils/postPromptBuilder.js';

export const LANGUAGE_RULES = {
  en: 'English.',
  hi: 'Hindi written in Devanagari script.',
  hinglish: 'Hinglish — Hindi written in Roman script mixed naturally with English.',
};

export const LENGTH_RULES = {
  short: 'Short: very concise — roughly 30-60 words (for X: under 140 characters).',
  standard: 'Standard: roughly 80-150 words (for X: under 240 characters).',
  long: 'Long: detailed and complete — roughly 150-300 words (for X: use the full 280 characters, never more).',
};

export const CTA_RULES = {
  none: 'None — do not add a call to action.',
  'learn-more': 'Learn More — end with a natural invitation to learn more (no URL unless one was provided).',
  'sign-up': 'Sign Up — end with a clear, friendly sign-up invitation (no URL unless one was provided).',
  'shop-now': 'Shop Now — end with a clear shop/buy invitation (no URL, price, or discount unless provided).',
  'contact-us': 'Contact Us — end with a friendly invitation to reach out / get in touch.',
};

function buildImageContext(analyzed) {
  return {
    feature: 'image',
    subject: analyzed.originalPrompt,
    originalPrompt: analyzed.originalPrompt,
    visualStyle: null,
    environment: null,
    lighting: null,
    composition: null,
    cameraPerspective: null,
    colors: null,
    qualityRequirement: [
      'Highly detailed, sharp focus, realistic textures',
      'Professional composition with natural shadows',
      'Coherent style, lighting and color grading that fit the subject',
    ],
    constraints: [
      'Describe one visual scene suitable for FLUX.1 Schnell; do not write instructions for producing text, posts or code',
      'Preserve the requested subject exactly; infer only visual details (style, lighting, setting, camera)',
      'Do not invent brands, logos, URLs, prices or factual claims that were not provided',
      'Do not ask for readable text, captions or watermarks unless the subject explicitly requests them',
    ],
  };
}

function buildPostContext(analyzed, definition) {
  const platformRules = definition.platformRules[analyzed.platform];
  return {
    feature: 'post',
    topic: analyzed.topic,
    platform: analyzed.platform,
    platformLabel: platformRules.label,
    platformRules: {
      maxChars: platformRules.maxChars,
      maxHashtags: platformRules.maxHashtags,
      guidance: platformRules.guidance,
    },
    length: analyzed.length,
    lengthRule: LENGTH_RULES[analyzed.length] ?? LENGTH_RULES.standard,
    tone: analyzed.tone,
    audience: analyzed.audience || null,
    keywords: analyzed.keywords || null,
    callToAction: analyzed.callToAction,
    callToActionRule: CTA_RULES[analyzed.callToAction] ?? CTA_RULES.none,
    language: analyzed.language,
    languageRule: LANGUAGE_RULES[analyzed.language] ?? LANGUAGE_RULES.en,
    hashtagRequirements:
      `Return hashtags only in the hashtags array, at most ${platformRules.maxHashtags} ` +
      `hashtag(s) for ${platformRules.label}; never put hashtags inside the content text.`,
    outputContract:
      'The content AI must reply with ONLY valid JSON in exactly this shape: ' +
      '{"content":"<the post text>","hashtags":["#tag1","#tag2"]}',
    restrictions: [
      'Never invent facts, statistics, prices, dates, testimonials, guarantees, URLs, product specifications, features, materials, certifications or performance claims that were not provided',
      'Use only the information provided by the user (topic, audience, keywords and any explicitly given details).',
      `Entire content must be at most ${platformRules.maxChars} characters for ${platformRules.label}`,
      'Do not add explanations, titles, quotes or markdown around the JSON output',
    ],
  };
}

function applyPlatformRules(context, definition) {
  const platform = context.platform ?? definition.defaults?.platform;
  const rules = PLATFORM_RULES[platform];
  return {
    ...context,
    platform,
    platformLabel: rules?.label ?? platform,
    platformRules: rules
      ? { maxChars: rules.maxChars, maxHashtags: rules.maxHashtags, guidance: rules.guidance }
      : undefined,
  };
}

function buildCaptionContext(analyzed, definition) {
  return applyPlatformRules(
    {
      feature: 'caption',
      description: analyzed.description,
      hasImage: Boolean(analyzed.image),
      platform: analyzed.platform,
      tone: analyzed.tone,
      style: analyzed.style,
      language: analyzed.language,
      length: analyzed.length,
      keywords: analyzed.keywords || null,
      audience: analyzed.audience || null,
      callToAction: analyzed.callToAction,
      restrictions: [
        'Preserve the user description exactly; do not invent facts about the subject.',
        'Follow the requested tone, style, length, language and call to action.',
        'When hasImage is true an image was uploaded and already analyzed: its visual details are in the description — base captions on those visible details and do not invent unseen ones.',
      ],
      outputContract: definition.outputContract,
    },
    definition
  );
}

function buildHashtagContext(analyzed, definition) {
  return applyPlatformRules(
    {
      feature: 'hashtag',
      content: analyzed.content,
      platform: analyzed.platform,
      category: analyzed.category || null,
      count: analyzed.count,
      language: analyzed.language,
      restrictions: [
        'Derive hashtags from the provided content/category only; do not invent unrelated tags.',
        'Return each hashtag exactly once, without duplicates.',
      ],
      outputContract: definition.outputContract,
    },
    definition
  );
}

function buildIdeasContext(analyzed, definition) {
  return applyPlatformRules(
    {
      feature: 'ideas',
      topic: analyzed.topic,
      platform: analyzed.platform,
      category: analyzed.category || null,
      audience: analyzed.audience || null,
      format: analyzed.format,
      count: analyzed.count,
      style: analyzed.style,
      tone: analyzed.tone,
      language: analyzed.language,
      restrictions: [
        'Generate distinct, creative ideas relevant to the topic, category and audience.',
        'Do not produce repeated variations of the same idea.',
      ],
      outputContract: definition.outputContract,
    },
    definition
  );
}

function buildRewriterContext(analyzed, definition) {
  return applyPlatformRules(
    {
      feature: 'rewriter',
      original: analyzed.original,
      platform: analyzed.platform,
      tone: analyzed.tone,
      style: analyzed.style,
      length: analyzed.length,
      count: analyzed.count,
      language: analyzed.language,
      restrictions: [
        'Preserve the original post meaning; do not invent facts, statistics, prices, dates or URLs that were not provided.',
      ],
      outputContract: definition.outputContract,
    },
    definition
  );
}

export function buildContext(feature, analyzedInput) {
  const definition = getFeatureDefinition(feature);
  if (!definition) {
    throw new ApiError(400, 'INVALID_FEATURE', `Unsupported feature: ${String(feature)}.`);
  }
  if (!analyzedInput || typeof analyzedInput !== 'object') {
    throw new ApiError(400, 'INVALID_INPUT', 'Analyzed input must be an object.');
  }
  switch (feature) {
    case 'image':
      return buildImageContext(analyzedInput);
    case 'post':
      return buildPostContext(analyzedInput, definition);
    case 'caption':
      return buildCaptionContext(analyzedInput, definition);
    case 'hashtag':
      return buildHashtagContext(analyzedInput, definition);
    case 'ideas':
      return buildIdeasContext(analyzedInput, definition);
    case 'rewriter':
      return buildRewriterContext(analyzedInput, definition);
    default:
      throw new ApiError(400, 'INVALID_FEATURE', `Unsupported feature: ${String(feature)}.`);
  }
}

export default buildContext;
