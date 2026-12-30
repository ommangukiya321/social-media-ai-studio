export const CTA_PHRASES = {
  'learn-more': ['learn more'],
  'sign-up': ['sign up', 'signup'],
  'shop-now': ['shop now', 'buy now', 'shop'],
  'contact-us': ['contact us', 'reach out', 'get in touch'],
};

export function checkCtaRequirement(content, callToAction) {
  if (!callToAction || callToAction === 'none') {
    return { required: false, satisfied: true, matched: [] };
  }
  const phrases = CTA_PHRASES[callToAction] || [];
  const lower = String(content ?? '').toLowerCase();
  const matched = phrases.filter((phrase) => lower.includes(phrase));
  return { required: true, satisfied: matched.length > 0, matched };
}

const CLAIM_PATTERN =
  /(\d+(?:\.\d+)?)\s*(%|percent|hours?|minutes?|days?|weeks?|months?|years?|dollars?|usd)\b|\$\s?(\d+(?:\.\d+)?)/g;

function extractSourceNumbers(sourceText) {
  const numbers = new Set();
  const re = /\d+(?:\.\d+)?/g;
  let match;
  while ((match = re.exec(sourceText)) !== null) {
    numbers.add(match[0]);
  }
  return numbers;
}

export function extractUnsupportedClaims(content, sourceText) {
  if (typeof content !== 'string' || !content.trim()) return [];
  const source = String(sourceText ?? '');
  const sourceNumbers = extractSourceNumbers(source);
  const unsupported = [];
  for (const match of String(content).matchAll(CLAIM_PATTERN)) {
    const number = match[1] ?? match[3] ?? null;
    if (number === null || sourceNumbers.has(number)) continue;
    const claim = match[0].replace(/\s+/g, ' ').trim();
    if (!unsupported.includes(claim)) unsupported.push(claim);
  }
  return unsupported;
}

function buildSourceText(input) {
  if (!input || typeof input !== 'object') return '';
  return [input.topic, input.audience, input.keywords]
    .filter((part) => typeof part === 'string' && part.trim())
    .join(' ');
}

export function validatePostOutput(input, output) {
  let content = '';
  if (typeof output === 'string') {
    content = output.trim();
  } else if (output && typeof output === 'object') {
    const raw = output.content;
    if (typeof raw === 'string') content = raw.trim();
  }

  if (!content) {
    return { valid: false, errors: ['Post content is missing or empty.'] };
  }

  const errors = [];

  const callToAction =
    input && typeof input === 'object' && typeof input.callToAction === 'string'
      ? input.callToAction
      : 'none';
  if (callToAction && callToAction !== 'none') {
    const check = checkCtaRequirement(content, callToAction);
    if (!check.satisfied) {
      const phrases = (CTA_PHRASES[callToAction] || []).join(' / ');
      errors.push(`Post content is missing the required call to action (${phrases}).`);
    }
  }

  const unsupported = extractUnsupportedClaims(content, buildSourceText(input));
  for (const claim of unsupported) {
    errors.push(
      `Post content contains a claim that was not provided by the user: "${claim}".`
    );
  }

  return { valid: errors.length === 0, errors };
}

export default validatePostOutput;
