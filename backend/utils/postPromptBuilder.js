export const POST_PLATFORMS = ['instagram', 'facebook', 'linkedin', 'x'];
export const POST_LENGTHS = ['short', 'standard', 'long'];
export const POST_TONES = ['professional', 'friendly', 'funny', 'creative', 'informative'];
export const CALL_TO_ACTIONS = ['none', 'learn-more', 'sign-up', 'shop-now', 'contact-us'];
export const POST_LANGUAGES = ['en', 'hi', 'hinglish'];

export const PLATFORM_RULES = {
  instagram: {
    label: 'Instagram',
    maxChars: 2200,
    maxHashtags: 10,
    guidance:
      '- Open with a scroll-stopping hook in the first line (it is what shows before "more").\n' +
      '- Then give the value: a tip, story, or transformation. Use short paragraphs / line breaks between ideas.\n' +
      '- Emojis: 2-5 max, only where they add energy — never in the middle of a sentence.\n' +
      '- Hashtags: 5-10 highly relevant ones (mix of broad reach + niche topic tags), returned in the hashtags array only.',
  },
  facebook: {
    label: 'Facebook',
    maxChars: 2000,
    maxHashtags: 5,
    guidance:
      '- Write for a community/social audience: warm, conversational, easy to read on mobile.\n' +
      '- Start with a clear statement or question people can react to; invite comments/replies.\n' +
      '- Short paragraphs, minimal emojis (1-2 max).\n' +
      '- Hashtags: 0-5 only if genuinely useful, returned in the hashtags array only.',
  },
  linkedin: {
    label: 'LinkedIn',
    maxChars: 3000,
    maxHashtags: 5,
    guidance:
      '- Professional thought-leadership tone: credible, specific, no hype or clickbait. Never use emojis.\n' +
      '- Strong hook line, then insight backed by a concrete point/example, line breaks between short paragraphs.\n' +
      '- End by inviting professional discussion (a question works well).\n' +
      '- Hashtags: 3-5 industry/topic tags, returned in the hashtags array only.',
  },
  x: {
    label: 'X (Twitter)',
    maxChars: 280,
    maxHashtags: 2,
    guidance:
      '- HARD LIMIT: the entire content must be at most 280 characters including spaces — count carefully.\n' +
      '- One sharp idea only: a punchy insight, question, or hot take. No thread, no paragraph breaks beyond one line break.\n' +
      '- Hashtags: 0-2 maximum, returned in the hashtags array only.',
  },
};

const LENGTH_RULES = {
  short: 'Short: very concise — roughly 30-60 words (for X: under 140 characters).',
  standard: 'Standard: roughly 80-150 words (for X: under 240 characters).',
  long: 'Long: detailed and complete — roughly 150-300 words (for X: use the full 280 characters, never more).',
};

const CTA_RULES = {
  none: 'None — do not add a call to action.',
  'learn-more': 'Learn More — the post content must include a natural invitation to learn more (no URL unless one was provided).',
  'sign-up': 'Sign Up — the post content must include a clear, friendly sign-up invitation (no URL unless one was provided).',
  'shop-now': 'Shop Now — the post content must include a clear shop/buy invitation (no URL, price, or discount unless provided).',
  'contact-us': 'Contact Us — the post content must include a friendly invitation to reach out / get in touch.',
};

const LANGUAGE_RULES = {
  en: 'English.',
  hi: 'Hindi written in Devanagari script.',
  hinglish: 'Hinglish — Hindi written in Roman script mixed naturally with English.',
};

function pick(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

export function buildPostPrompt(input = {}) {
  const topic = String(input.topic ?? '').trim();
  const platformId = pick(input.platform, POST_PLATFORMS, 'instagram');
  const platform = PLATFORM_RULES[platformId];
  const length = pick(input.length, POST_LENGTHS, 'standard');
  const tone = pick(input.tone, POST_TONES, 'professional');
  const callToAction = pick(input.callToAction, CALL_TO_ACTIONS, 'none');
  const language = pick(input.language, POST_LANGUAGES, 'en');
  const audience = String(input.audience ?? '').trim();
  const keywords = String(input.keywords ?? '').trim();

  const systemPrompt = [
    `You are an expert social media copywriter who writes high-performing posts for ${platform.label}.`,
    'Write natural, human, platform-native copy — never generic AI filler, never clickbait.',
    '',
    `Platform rules for ${platform.label} (content max ${platform.maxChars} characters, max ${platform.maxHashtags} hashtags):`,
    platform.guidance,
    '',
    `Length: ${LENGTH_RULES[length]}`,
    `Tone: ${tone} — keep this tone consistent throughout.`,
    `Call to action: ${CTA_RULES[callToAction]}`,
    `Language: ${LANGUAGE_RULES[language]}`,
    '',
    'Hard rules:',
    '- Never invent facts, statistics, prices, dates, testimonials, guarantees, URLs, product specifications, features, materials, certifications or performance claims that were not provided.',
    '- Use only the information provided by the user (topic, audience, keywords and any explicitly given details) when writing the post.',
    '- Do NOT put hashtags inside the content text; return them only in the hashtags array.',
    '- Do NOT add explanations, titles, quotes, or markdown around your output.',
    '- Return ONLY valid JSON in exactly this shape:',
    '{"content":"<the post text>","hashtags":["#tag1","#tag2"]}',
  ].join('\n');

  const userLines = [
    `Write a ${platform.label} post about the following topic:`,
    '',
    topic,
  ];
  if (audience) userLines.push('', `Target audience: ${audience}`);
  if (keywords) userLines.push(`Keywords / themes to weave in naturally: ${keywords}`);
  if (callToAction !== 'none') {
    userLines.push('', `Required call to action: ${CTA_RULES[callToAction]}`);
  }
  userLines.push(
    '',
    `Reminders: platform=${platformId}, length=${length}, tone=${tone}, language=${language}, callToAction=${callToAction}.`,
    'Reply with the JSON object only.'
  );

  const userPrompt = userLines.join('\n');

  return {
    systemPrompt,
    userPrompt,
    enhancedPrompt: `${systemPrompt}\n\n---\n\n${userPrompt}`,
  };
}

export {
  validatePostOutput,
  checkCtaRequirement,
  extractUnsupportedClaims,
  CTA_PHRASES,
} from './postOutputValidator.js';

export default buildPostPrompt;
