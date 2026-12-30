import {
  CALL_TO_ACTIONS,
  PLATFORM_RULES,
  POST_LANGUAGES,
  POST_LENGTHS,
  POST_PLATFORMS,
  POST_TONES,
} from '../../utils/postPromptBuilder.js';

export const IMAGE_MAX_INPUT_LENGTH = 1000;
export const POST_TOPIC_MAX_LENGTH = 500;
export const POST_OPTION_MAX_LENGTH = 200;

export const CAPTION_STYLES = ['creative', 'poetic', 'casual', 'minimal', 'professional'];
export const CAPTION_LENGTHS = [...new Set([...POST_LENGTHS, 'medium'])];
export const CAPTION_TONES = [
  ...new Set([...POST_TONES, 'funny', 'friendly', 'emotional', 'motivational', 'creative', 'casual']),
];
export const IDEAS_FORMATS = [
  'reels', 'carousel', 'single-post', 'story', 'shorts', 'video', 'static', 'stories', 'live',
];
export const IDEAS_STYLES = [
  ...new Set([...CAPTION_STYLES, 'trending', 'funny', 'emotional', 'viral']),
];
export const REWRITER_STYLES = [
  'engaging', 'professional', 'casual', 'poetic', 'minimal',
  'concise', 'persuasive', 'storytelling', 'formal', 'simple',
];
export const MEDIUM_LENGTHS = ['short', 'medium', 'long'];

export const featureRegistry = Object.freeze({
  image: {
    id: 'image',
    label: 'Image Generator',
    destination: 'FLUX.1 Schnell via services/image.service.js generateImage()',
    requiredFields: ['originalPrompt'],
    optionalFields: [],
    inputLimits: { originalPrompt: IMAGE_MAX_INPUT_LENGTH },
    generatedPromptLimits: { min: 20, max: 1500 },
    contextKeys: [
      'subject',
      'visualStyle',
      'environment',
      'lighting',
      'composition',
      'cameraPerspective',
      'colors',
      'qualityRequirement',
      'constraints',
    ],
  },
  post: {
    id: 'post',
    label: 'Post Generator',
    destination: 'Existing Post Content AI via services/post.service.js generatePostWithAI()',
    requiredFields: ['topic'],
    optionalFields: ['platform', 'length', 'tone', 'audience', 'keywords', 'callToAction', 'language'],
    defaults: {
      platform: 'instagram',
      length: 'standard',
      tone: 'professional',
      audience: '',
      keywords: '',
      callToAction: 'none',
      language: 'en',
    },
    enums: {
      platform: POST_PLATFORMS,
      length: POST_LENGTHS,
      tone: POST_TONES,
      callToAction: CALL_TO_ACTIONS,
      language: POST_LANGUAGES,
    },
    inputLimits: {
      topic: POST_TOPIC_MAX_LENGTH,
      audience: POST_OPTION_MAX_LENGTH,
      keywords: POST_OPTION_MAX_LENGTH,
    },
    generatedPromptLimits: { min: 100, max: 4000 },
    contextKeys: [
      'topic',
      'platform',
      'platformRules',
      'length',
      'tone',
      'audience',
      'keywords',
      'callToAction',
      'language',
      'hashtagRequirements',
      'outputContract',
    ],
    platformRules: PLATFORM_RULES,
  },
  caption: {
    id: 'caption',
    label: 'Caption Generator',
    destination: 'Gemini (feature key GEMINI_CAPTION_API_KEY) via services/gemini.service.js generateWithGemini()',
    requiredFields: [],
    optionalFields: ['description', 'image', 'platform', 'tone', 'style', 'language', 'length', 'keywords', 'audience', 'callToAction'],
    defaults: {
      platform: 'instagram',
      tone: 'friendly',
      style: 'creative',
      language: 'en',
      length: 'standard',
      keywords: '',
      audience: '',
      callToAction: 'none',
    },
    enums: {
      platform: POST_PLATFORMS,
      tone: CAPTION_TONES,
      style: CAPTION_STYLES,
      language: POST_LANGUAGES,
      length: CAPTION_LENGTHS,
      callToAction: CALL_TO_ACTIONS,
    },
    inputLimits: {
      description: 500,
      keywords: POST_OPTION_MAX_LENGTH,
      audience: POST_OPTION_MAX_LENGTH,
    },
    generatedPromptLimits: { min: 100, max: 2000 },
    contextKeys: [
      'description',
      'hasImage',
      'platform',
      'platformRules',
      'tone',
      'style',
      'language',
      'length',
      'keywords',
      'audience',
      'callToAction',
      'restrictions',
    ],
    outputContract: 'Reply with ONLY valid JSON in exactly this shape: {"captions":["<caption 1>","<caption 2>",...]}',
  },
  hashtag: {
    id: 'hashtag',
    label: 'Hashtag Generator',
    destination: 'Gemini (feature key GEMINI_HASHTAG_API_KEY) via services/gemini.service.js generateWithGemini()',
    requiredFields: ['content'],
    optionalFields: ['platform', 'category', 'count', 'language'],
    defaults: {
      platform: 'instagram',
      category: '',
      count: 5,
      language: 'en',
    },
    enums: {
      platform: POST_PLATFORMS,
      language: POST_LANGUAGES,
    },
    inputLimits: {
      content: 1000,
      category: POST_OPTION_MAX_LENGTH,
    },
    generatedPromptLimits: { min: 50, max: 1000 },
    contextKeys: ['content', 'platform', 'platformRules', 'category', 'count', 'language'],
    outputContract: 'Reply with ONLY valid JSON in exactly this shape: {"hashtags":["#tag1","#tag2",...]}',
  },
  ideas: {
    id: 'ideas',
    label: 'Post Ideas Generator',
    destination: 'Gemini (feature key GEMINI_IDEAS_API_KEY) via services/gemini.service.js generateWithGemini()',
    requiredFields: ['topic'],
    optionalFields: ['platform', 'category', 'audience', 'format', 'count', 'style', 'tone', 'language'],
    defaults: {
      platform: 'instagram',
      category: '',
      audience: '',
      format: 'reels',
      count: 5,
      style: 'creative',
      tone: 'professional',
      language: 'en',
    },
    enums: {
      platform: POST_PLATFORMS,
      format: IDEAS_FORMATS,
      style: IDEAS_STYLES,
      tone: CAPTION_TONES,
      language: POST_LANGUAGES,
    },
    inputLimits: {
      topic: POST_TOPIC_MAX_LENGTH,
      category: POST_OPTION_MAX_LENGTH,
      audience: POST_OPTION_MAX_LENGTH,
    },
    generatedPromptLimits: { min: 100, max: 2000 },
    contextKeys: [
      'topic',
      'platform',
      'platformRules',
      'category',
      'audience',
      'format',
      'count',
      'style',
      'tone',
      'language',
    ],
    outputContract: 'Reply with ONLY valid JSON in exactly this shape: {"ideas":[{"title":"<short title>","description":"<one or two sentences>"},...]}',
  },
  rewriter: {
    id: 'rewriter',
    label: 'Post Rewriter',
    destination: 'Gemini (feature key GEMINI_REWRITER_API_KEY) via services/gemini.service.js generateWithGemini()',
    requiredFields: ['original'],
    optionalFields: ['platform', 'tone', 'style', 'length', 'count', 'language'],
    defaults: {
      platform: 'instagram',
      tone: 'professional',
      style: 'engaging',
      length: 'medium',
      count: 5,
      language: 'en',
    },
    enums: {
      platform: POST_PLATFORMS,
      tone: CAPTION_TONES,
      style: REWRITER_STYLES,
      length: MEDIUM_LENGTHS,
      language: POST_LANGUAGES,
    },
    inputLimits: {
      original: 1000,
    },
    generatedPromptLimits: { min: 100, max: 2000 },
    contextKeys: ['original', 'platform', 'tone', 'style', 'length', 'count', 'language'],
    outputContract: 'Reply with ONLY valid JSON in exactly this shape: {"variations":["<rewritten post 1>","<rewritten post 2>",...]}',
  },
});

export function getFeatureDefinition(feature) {
  return featureRegistry[feature] ?? null;
}

export function isSupportedFeature(feature) {
  return getFeatureDefinition(feature) !== null;
}
