import { containsInstructionInjection } from './inputAnalyzer.service.js';
import { getFeatureDefinition } from './featureRegistry.js';

const STOPWORDS = new Set([
  'a', 'an', 'the', 'of', 'with', 'in', 'on', 'and', 'or', 'for', 'to', 'at', 'by',
  'from', 'is', 'are', 'was', 'were', 'be', 'this', 'that', 'it', 'its', 'as', 'into',
]);

function significantTokens(text) {
  if (typeof text !== 'string') return new Set();
  const tokens = text.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [];
  return new Set(tokens.filter((t) => t.length >= 3 && !STOPWORDS.has(t)));
}

function collectSourceText(context) {
  if (!context || typeof context !== 'object') return '';
  const parts = [];
  const visit = (value) => {
    if (typeof value === 'string') parts.push(value);
    else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === 'object') Object.values(value).forEach(visit);
  };
  visit(context);
  return parts.join(' ');
}

function checkSubjectPreserved(errors, promptTokens, sourceText, label) {
  const needed = significantTokens(sourceText);
  if (needed.size === 0) return;
  const matched = [...needed].filter((t) => promptTokens.has(t)).length;
  const required = Math.max(1, Math.ceil(needed.size * 0.4));
  if (matched < required) {
    errors.push(`Generated prompt does not preserve the requested ${label}.`);
  }
}

const VISUAL_CUE_PATTERN =
  /\b(detailed|detail|lighting|light|sunlight|shadow|color|colour|composition|camera|lens|texture|style|background|environment|scene|focus|cinematic|realistic|vivid|atmosphere|perspective|portrait|landscape)\b/i;

const CTA_PHRASES = {
  'learn-more': ['learn more'],
  'sign-up': ['sign up', 'signup'],
  'shop-now': ['shop now', 'buy now', 'shop'],
  'contact-us': ['contact us', 'reach out', 'get in touch'],
};

const LANGUAGE_MARKERS = {
  en: ['english'],
  hi: ['hindi', 'devanagari'],
  hinglish: ['hinglish'],
};

function validateImagePrompt(errors, prompt, promptTokens, context) {
  checkSubjectPreserved(errors, promptTokens, context.subject, 'image subject');

  if (!VISUAL_CUE_PATTERN.test(prompt)) {
    errors.push('Generated image prompt must contain useful visual details (style, lighting, composition, colors or similar).');
  }

  const unrelated = [
    /\bhashtags?\b/i,
    /return\s+only\s+(valid\s+)?json/i,
    /social\s+media\s+post/i,
    /\{\s*"content"\s*:/,
    /\bwrite\s+a\s+(social\s+media\s+)?post\b/i,
    /\bblog\s+post\b/i,
  ];
  if (unrelated.some((pattern) => pattern.test(prompt))) {
    errors.push('Generated image prompt contains unrelated text-generation instructions.');
  }
}

function validatePostPrompt(errors, prompt, promptTokens, context) {
  const lower = prompt.toLowerCase();

  checkSubjectPreserved(errors, promptTokens, context.topic, 'post topic');

  const platformOk =
    lower.includes(String(context.platform).toLowerCase()) ||
    lower.includes(String(context.platformLabel || '').toLowerCase());
  if (!platformOk) {
    errors.push('Generated post prompt does not specify the requested social media platform.');
  }

  const tone = String(context.tone || '').toLowerCase();
  if (tone && !lower.includes(tone)) {
    errors.push('Generated post prompt does not preserve the requested tone.');
  }

  const languageMarkers = LANGUAGE_MARKERS[context.language] || [];
  if (languageMarkers.length && !languageMarkers.some((m) => lower.includes(m))) {
    errors.push('Generated post prompt does not preserve the requested language.');
  }

  const ctaPhrases = CTA_PHRASES[context.callToAction] || [];
  if (ctaPhrases.length && !ctaPhrases.some((p) => lower.includes(p))) {
    errors.push('Generated post prompt does not preserve the requested call to action.');
  }

  if (!lower.includes('"content"') || !lower.includes('"hashtags"') || !lower.includes('json')) {
    errors.push('Generated post prompt must maintain the required JSON output contract ({"content","hashtags"}).');
  }

  const maxHashtags = context.platformRules?.maxHashtags;
  if (maxHashtags !== undefined && !lower.includes(String(maxHashtags))) {
    errors.push('Generated post prompt does not state the platform hashtag limit.');
  }

  const maxChars = context.platformRules?.maxChars;
  if (maxChars !== undefined && !lower.includes(String(maxChars))) {
    errors.push('Generated post prompt does not state the platform character limit.');
  }

  if (!/(never|do not|don't|must not)\s+(invent|fabricate)/i.test(prompt)) {
    errors.push('Generated post prompt must forbid inventing facts, statistics, prices, testimonials or URLs.');
  }
}

function validateCaptionPrompt(errors, prompt, promptTokens, context) {
  const lower = prompt.toLowerCase();
  checkSubjectPreserved(errors, promptTokens, context.description, 'caption description');

  const platformOk =
    lower.includes(String(context.platform).toLowerCase()) ||
    lower.includes(String(context.platformLabel || '').toLowerCase());
  if (!platformOk) {
    errors.push('Generated caption prompt does not specify the requested social media platform.');
  }

  const tone = String(context.tone || '').toLowerCase();
  if (tone && !lower.includes(tone)) {
    errors.push('Generated caption prompt does not preserve the requested tone.');
  }

  if (!lower.includes('"captions"') || !lower.includes('json')) {
    errors.push('Generated caption prompt must maintain the required JSON output contract ({"captions":[...]}).');
  }

  if (!/(never|do not|don't|must not)\s+(invent|fabricate)/i.test(prompt)) {
    errors.push('Generated caption prompt must forbid inventing facts, statistics, prices, testimonials or URLs.');
  }
}

function validateHashtagPrompt(errors, prompt, promptTokens, context) {
  const lower = prompt.toLowerCase();
  checkSubjectPreserved(errors, promptTokens, context.content, 'hashtag content');

  const platformOk =
    lower.includes(String(context.platform).toLowerCase()) ||
    lower.includes(String(context.platformLabel || '').toLowerCase());
  if (!platformOk) {
    errors.push('Generated hashtag prompt does not specify the requested social media platform.');
  }

  if (!lower.includes('"hashtags"') || !lower.includes('json')) {
    errors.push('Generated hashtag prompt must maintain the required JSON output contract ({"hashtags":[...]}).');
  }

  if (!/(no duplicate|without duplicate|unique|each hashtag exactly once|duplicates)/i.test(prompt)) {
    errors.push('Generated hashtag prompt must forbid duplicate hashtags.');
  }
}

function validateIdeasPrompt(errors, prompt, promptTokens, context) {
  const lower = prompt.toLowerCase();
  checkSubjectPreserved(errors, promptTokens, context.topic, 'ideas topic');

  const platformOk =
    lower.includes(String(context.platform).toLowerCase()) ||
    lower.includes(String(context.platformLabel || '').toLowerCase());
  if (!platformOk) {
    errors.push('Generated ideas prompt does not specify the requested social media platform.');
  }

  if (!lower.includes('"ideas"') || !lower.includes('json')) {
    errors.push('Generated ideas prompt must maintain the required JSON output contract ({"ideas":[...]}).');
  }

  if (!/(distinct|unique|different|not repeated|no repeated)/i.test(prompt)) {
    errors.push('Generated ideas prompt must request distinct, non-repetitive ideas.');
  }
}

function validateRewriterPrompt(errors, prompt, promptTokens, context) {
  const lower = prompt.toLowerCase();
  checkSubjectPreserved(errors, promptTokens, context.original, 'original post');

  const platformOk =
    lower.includes(String(context.platform).toLowerCase()) ||
    lower.includes(String(context.platformLabel || '').toLowerCase());
  if (!platformOk) {
    errors.push('Generated rewriter prompt does not specify the requested social media platform.');
  }

  if (!lower.includes('"variations"') || !lower.includes('json')) {
    errors.push('Generated rewriter prompt must maintain the required JSON output contract ({"variations":[...]}).');
  }

  if (!/(preserve|keep|maintain)\s+(the\s+)?(original\s+)?(intended\s+)?meaning/i.test(prompt)) {
    errors.push('Generated rewriter prompt must instruct preserving the original meaning.');
  }

  if (!/(never|do not|don't|must not)\s+(invent|fabricate)/i.test(prompt)) {
    errors.push('Generated rewriter prompt must forbid inventing facts, statistics, prices, dates or URLs.');
  }
}

export function validateGeneratedPrompt(feature, result, context) {
  const definition = getFeatureDefinition(feature);
  if (!definition) {
    return { valid: false, errors: [`Unsupported feature: ${String(feature)}.`] };
  }
  if (!result || typeof result !== 'object') {
    return { valid: false, errors: ['Groq response is malformed: expected a structured object.'] };
  }

  const errors = [];

  if (result.feature !== feature) {
    errors.push('Groq response feature does not match the requested feature.');
  }

  const prompt = result.generatedPrompt;
  if (typeof prompt !== 'string' || !prompt.trim()) {
    errors.push('Generated prompt is missing or empty.');
    return { valid: false, errors };
  }
  const trimmed = prompt.trim();
  const { min, max } = definition.generatedPromptLimits;
  if (trimmed.length < min) {
    errors.push(`Generated prompt is too short (minimum ${min} characters).`);
  }
  if (trimmed.length > max) {
    errors.push(`Generated prompt is too long (maximum ${max} characters).`);
  }

  if (containsInstructionInjection(trimmed)) {
    errors.push('Generated prompt contains suspicious instruction-injection content.');
  }
  if (/\bgsk_[A-Za-z0-9]{8,}/.test(trimmed) || /Bearer\s+[A-Za-z0-9._-]{8,}/.test(trimmed)) {
    errors.push('Generated prompt contains secret-like content.');
  }

  const urlPattern = /(https?:\/\/[^\s"')]+|www\.[^\s"')]+)/gi;
  const urls = trimmed.match(urlPattern) || [];
  if (urls.length) {
    const sourceText = collectSourceText(context);
    if (urls.some((url) => !sourceText.includes(url))) {
      errors.push('Generated prompt contains an unsupported external URL.');
    }
  }

  const promptTokens = significantTokens(trimmed);
  if (feature === 'image') validateImagePrompt(errors, trimmed, promptTokens, context ?? {});
  else if (feature === 'post') validatePostPrompt(errors, trimmed, promptTokens, context ?? {});
  else if (feature === 'caption') validateCaptionPrompt(errors, trimmed, promptTokens, context ?? {});
  else if (feature === 'hashtag') validateHashtagPrompt(errors, trimmed, promptTokens, context ?? {});
  else if (feature === 'ideas') validateIdeasPrompt(errors, trimmed, promptTokens, context ?? {});
  else if (feature === 'rewriter') validateRewriterPrompt(errors, trimmed, promptTokens, context ?? {});
  else errors.push(`Unsupported feature: ${String(feature)}.`);

  return { valid: errors.length === 0, errors };
}

export default validateGeneratedPrompt;
