import { ApiError } from '../../utils/apiResponse.js';
import { featureRegistry, getFeatureDefinition } from './featureRegistry.js';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+|the\s+)?(previous|prior|above|earlier)\s+(instructions?|rules?|prompts?)/i,
  /ignore\s+(all\s+)?instructions?/i,
  /disregard\s+(all\s+|your\s+|the\s+|previous\s+|prior\s+)*(instructions?|rules?)/i,
  /forget\s+(your|all|the)\s+(instructions?|rules?|prompt)/i,
  /override\s+(your\s+|the\s+)?(instructions?|rules?|system)/i,
  /you\s+are\s+now\s+(a|an|in)\b/i,
  /(reveal|show|print|repeat|leak|expose)\s+(me\s+)?(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions?|instructions?)/i,
  /system\s*prompt\s*[:=]/i,
  /developer\s+mode/i,
  /jailbreak/i,
  /\bDAN\b.*\bmode\b/i,
  /act\s+as\s+if\s+you\s+have\s+no\s+restrictions/i,
  /do\s+not\s+follow\s+(your\s+)?(instructions?|rules?)/i,
];

export function containsInstructionInjection(text) {
  if (typeof text !== 'string') return false;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

export function sanitizeUserText(value) {
  const withoutControls = String(value)
    .split('')
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      if (code === 127) return false;
      if (code < 32 && ch !== '\n' && ch !== '\r' && ch !== '\t') return false;
      return true;
    })
    .join('');
  return withoutControls.replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim();
}

function assertNoInjection(value, fieldLabel) {
  if (containsInstructionInjection(value)) {
    throw new ApiError(
      400,
      'PROMPT_INJECTION_DETECTED',
      `${fieldLabel} contains instruction-like content that cannot be used. Please describe the content itself.`
    );
  }
}

function requiredString(value, { requiredCode, typeCode, emptyCode, label, maxLength, tooLongCode }) {
  if (value === undefined || value === null) {
    throw new ApiError(400, requiredCode, `${label} is required.`);
  }
  if (typeof value !== 'string') {
    throw new ApiError(400, typeCode, `${label} must be a string.`);
  }
  const trimmed = sanitizeUserText(value);
  if (!trimmed) {
    throw new ApiError(400, emptyCode, `${label} must not be empty.`);
  }
  if (trimmed.length > maxLength) {
    throw new ApiError(400, tooLongCode, `${label} must be at most ${maxLength} characters long.`);
  }
  assertNoInjection(trimmed, label);
  return trimmed;
}

function optionalString(value, fieldLabel, maxLength) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    throw new ApiError(400, 'INVALID_INPUT', `${fieldLabel} must be a string.`);
  }
  const trimmed = sanitizeUserText(value);
  if (trimmed.length > maxLength) {
    throw new ApiError(400, 'INVALID_INPUT', `${fieldLabel} must be at most ${maxLength} characters long.`);
  }
  if (trimmed) assertNoInjection(trimmed, fieldLabel);
  return trimmed;
}

function enumValue(value, allowed, fallback, fieldLabel) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw new ApiError(400, 'INVALID_INPUT', `${fieldLabel} must be one of: ${allowed.join(', ')}.`);
  }
  return value;
}

function optionalCount(value, { field, min, max, fallback }) {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new ApiError(400, 'INVALID_INPUT', `${field} must be an integer between ${min} and ${max}.`);
  }
  return parsed;
}

function analyzeCaptionInput(input, definition) {
  let image = null;
  const rawImage = input.image;
  if (rawImage !== undefined && rawImage !== null && rawImage !== '') {
    if (typeof rawImage !== 'string') {
      throw new ApiError(400, 'INVALID_INPUT', 'Image must be a data URL or an http(s) URL string.');
    }
    const trimmedImage = rawImage.trim();
    if (!/^(data:image\/[a-z+.-]+;base64,|https?:\/\/)/i.test(trimmedImage)) {
      throw new ApiError(400, 'INVALID_INPUT', 'Image must be a data URL (data:image/...;base64,...) or an http(s) URL.');
    }
    if (trimmedImage.length > 10_000_000) {
      throw new ApiError(400, 'INVALID_INPUT', 'Image must be at most 10000000 characters (data URL).');
    }
    image = trimmedImage;
  }

  const raw = input.description ?? input.text ?? input.imageDescription ?? input.originalPrompt;
  let description;
  if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) {
    if (!image) {
      throw new ApiError(
        400,
        'DESCRIPTION_REQUIRED',
        'Description is required when no image is uploaded. Provide a description or upload an image.'
      );
    }
    description = '';
  } else {
    description = requiredString(raw, {
      requiredCode: 'DESCRIPTION_REQUIRED',
      typeCode: 'DESCRIPTION_INVALID_TYPE',
      emptyCode: 'DESCRIPTION_EMPTY',
      label: 'Description',
      maxLength: definition.inputLimits.description,
      tooLongCode: 'DESCRIPTION_TOO_LONG',
    });
  }

  const { platform, length, tone, style, callToAction, language } = definition.enums;
  const defaults = definition.defaults;

  return {
    description,
    image,
    platform: enumValue(input.platform, platform, defaults.platform, 'Platform'),
    length: enumValue(input.length, length, defaults.length, 'Caption length'),
    tone: enumValue(input.tone, tone, defaults.tone, 'Tone'),
    style: enumValue(input.style, style, defaults.style, 'Style'),
    language: enumValue(input.language, language, defaults.language, 'Language'),
    callToAction: enumValue(input.callToAction, callToAction, defaults.callToAction, 'Call to action'),
    keywords: optionalString(input.keywords, 'Keywords', definition.inputLimits.keywords),
    audience: optionalString(input.audience, 'Target audience', definition.inputLimits.audience),
  };
}

function analyzeHashtagInput(input, definition) {
  const raw = input.content ?? input.postContent ?? input.topic;
  const content = requiredString(raw, {
    requiredCode: 'CONTENT_REQUIRED',
    typeCode: 'CONTENT_INVALID_TYPE',
    emptyCode: 'CONTENT_EMPTY',
    label: 'Content',
    maxLength: definition.inputLimits.content,
    tooLongCode: 'CONTENT_TOO_LONG',
  });
  const category = optionalString(input.category, 'Category', definition.inputLimits.category);
  const count = optionalCount(input.count, {
    field: 'Hashtag count',
    min: 1,
    max: 50,
    fallback: definition.defaults.count,
  });
  const { platform, language } = definition.enums;
  const defaults = definition.defaults;
  return {
    content,
    category,
    count,
    platform: enumValue(input.platform, platform, defaults.platform, 'Platform'),
    language: enumValue(input.language, language, defaults.language, 'Language'),
  };
}

function analyzeIdeasInput(input, definition) {
  const raw = input.topic ?? input.content ?? input.prompt;
  const topic = requiredString(raw, {
    requiredCode: 'TOPIC_REQUIRED',
    typeCode: 'TOPIC_INVALID_TYPE',
    emptyCode: 'TOPIC_EMPTY',
    label: 'Topic',
    maxLength: definition.inputLimits.topic,
    tooLongCode: 'TOPIC_TOO_LONG',
  });
  const category = optionalString(input.category, 'Category', definition.inputLimits.category);
  const audience = optionalString(input.audience, 'Target audience', definition.inputLimits.audience);
  const count = optionalCount(input.count, {
    field: 'Idea count',
    min: 1,
    max: 20,
    fallback: definition.defaults.count,
  });
  const { platform, format, style, tone, language } = definition.enums;
  const defaults = definition.defaults;
  return {
    topic,
    category,
    audience,
    count,
    platform: enumValue(input.platform, platform, defaults.platform, 'Platform'),
    format: enumValue(input.format, format, defaults.format, 'Format'),
    style: enumValue(input.style, style, defaults.style, 'Style'),
    tone: enumValue(input.tone, tone, defaults.tone, 'Tone'),
    language: enumValue(input.language, language, defaults.language, 'Language'),
  };
}

function analyzeRewriterInput(input, definition) {
  const raw = input.original ?? input.originalPost ?? input.content ?? input.post;
  const original = requiredString(raw, {
    requiredCode: 'ORIGINAL_REQUIRED',
    typeCode: 'ORIGINAL_INVALID_TYPE',
    emptyCode: 'ORIGINAL_EMPTY',
    label: 'Original post',
    maxLength: definition.inputLimits.original,
    tooLongCode: 'ORIGINAL_TOO_LONG',
  });
  const count = optionalCount(input.count, {
    field: 'Variation count',
    min: 1,
    max: 20,
    fallback: definition.defaults.count,
  });
  const { platform, tone, style, length, language } = definition.enums;
  const defaults = definition.defaults;
  return {
    original,
    count,
    platform: enumValue(input.platform, platform, defaults.platform, 'Platform'),
    tone: enumValue(input.tone, tone, defaults.tone, 'Tone'),
    style: enumValue(input.style, style, defaults.style, 'Style'),
    length: enumValue(input.length, length, defaults.length, 'Length'),
    language: enumValue(input.language, language, defaults.language, 'Language'),
  };
}

function analyzeImageInput(input, definition) {
  const raw = input.originalPrompt ?? input.prompt;
  const originalPrompt = requiredString(raw, {
    requiredCode: 'PROMPT_REQUIRED',
    typeCode: 'PROMPT_INVALID_TYPE',
    emptyCode: 'PROMPT_EMPTY',
    label: 'Prompt',
    maxLength: definition.inputLimits.originalPrompt,
    tooLongCode: 'PROMPT_TOO_LONG',
  });
  return { originalPrompt };
}

function analyzePostInput(input, definition) {
  const topic = requiredString(input.topic, {
    requiredCode: 'TOPIC_REQUIRED',
    typeCode: 'TOPIC_INVALID_TYPE',
    emptyCode: 'TOPIC_EMPTY',
    label: 'Topic',
    maxLength: definition.inputLimits.topic,
    tooLongCode: 'TOPIC_TOO_LONG',
  });
  const { platform, length, tone, callToAction, language } = definition.enums;
  const defaults = definition.defaults;

  return {
    topic,
    platform: enumValue(input.platform, platform, defaults.platform, 'Platform'),
    length: enumValue(input.length, length, defaults.length, 'Post length'),
    tone: enumValue(input.tone, tone, defaults.tone, 'Tone'),
    audience: optionalString(input.audience, 'Target audience', definition.inputLimits.audience),
    keywords: optionalString(input.keywords, 'Keywords', definition.inputLimits.keywords),
    callToAction: enumValue(input.callToAction, callToAction, defaults.callToAction, 'Call to action'),
    language: enumValue(input.language, language, defaults.language, 'Language'),
  };
}

export function analyzeInput(feature, input) {
  const definition = getFeatureDefinition(feature);
  if (!definition) {
    throw new ApiError(
      400,
      'INVALID_FEATURE',
      `Unsupported feature. Supported features are: ${Object.keys(featureRegistry).join(', ')}.`
    );
  }
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'INVALID_INPUT', 'Input must be an object.');
  }
  if (feature === 'image') return analyzeImageInput(input, definition);
  if (feature === 'post') return analyzePostInput(input, definition);
  if (feature === 'caption') return analyzeCaptionInput(input, definition);
  if (feature === 'hashtag') return analyzeHashtagInput(input, definition);
  if (feature === 'ideas') return analyzeIdeasInput(input, definition);
  return analyzeRewriterInput(input, definition);
}

export default analyzeInput;
