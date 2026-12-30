import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  validatePostOutput,
  checkCtaRequirement,
  extractUnsupportedClaims,
  CTA_PHRASES,
} from '../utils/postOutputValidator.js';
import { buildPostPrompt } from '../utils/postPromptBuilder.js';

describe('buildPostPrompt — factual accuracy model instructions', () => {
  it('forbids inventing facts and hardcodes no product specifications', () => {
    const { systemPrompt } = buildPostPrompt({ topic: 'Eco-friendly reusable water bottle' });
    assert.match(systemPrompt, /Never invent facts/);
    assert.match(systemPrompt, /product specifications/);
    assert.match(systemPrompt, /materials/);
    assert.match(systemPrompt, /certifications/);
    assert.match(systemPrompt, /performance claims/);
    assert.match(systemPrompt, /Use only the information provided by the user/);
  });

  it('does not hardcode any product spec claims in the prompt', () => {
    const { systemPrompt, userPrompt } = buildPostPrompt({ topic: 'Eco-friendly reusable water bottle' });
    assert.ok(!/cold for \d+ hours|made from|premium stainless|24 hours/.test(systemPrompt));
    assert.ok(!/cold for \d+ hours|made from|premium stainless|24 hours/.test(userPrompt));
  });

  it('passes the required CTA rule to the model (system + user prompt)', () => {
    const { systemPrompt, userPrompt } = buildPostPrompt({
      topic: 'Morning routines for remote workers',
      callToAction: 'learn-more',
    });
    assert.match(systemPrompt, /Call to action: Learn More/);
    assert.match(userPrompt, /Required call to action: Learn More/);
  });

  it('omits the CTA requirement when callToAction is none', () => {
    const { userPrompt } = buildPostPrompt({ topic: 'A topic' });
    assert.ok(!/Required call to action/.test(userPrompt));
  });
});

describe('checkCtaRequirement', () => {
  it('reports no requirement for none', () => {
    const check = checkCtaRequirement('Anything at all', 'none');
    assert.equal(check.required, false);
    assert.equal(check.satisfied, true);
    assert.deepEqual(check.matched, []);
  });

  it('checks each CTA phrase case-insensitively', () => {
    assert.equal(checkCtaRequirement('Check this out. Learn more about it.', 'learn-more').satisfied, true);
    assert.equal(checkCtaRequirement('Sign up today!', 'sign-up').satisfied, true);
    assert.equal(checkCtaRequirement('Buy now for only $5.', 'shop-now').satisfied, true);
    assert.equal(checkCtaRequirement('Reach out to us.', 'contact-us').satisfied, true);
    assert.equal(checkCtaRequirement('Nothing relevant here.', 'learn-more').satisfied, false);
    assert.equal(checkCtaRequirement('', 'contact-us').satisfied, false);
  });
});

describe('extractUnsupportedClaims', () => {
  it('flags numeric/financial claims missing from the source text', () => {
    const unsupported = extractUnsupportedClaims(
      'This bottle keeps water cold for 24 hours and costs $50.',
      'Eco-friendly reusable water bottle'
    );
    assert.deepEqual(unsupported.sort(), ['$50', '24 hours']);
  });

  it('keeps claims supported by the user-provided information', () => {
    const unsupported = extractUnsupportedClaims(
      'A reusable water bottle that stays cold.',
      'A reusable water bottle'
    );
    assert.deepEqual(unsupported, []);
  });

  it('returns no claims for claim-free content', () => {
    assert.deepEqual(extractUnsupportedClaims('A nice bottle for summer.', ''), []);
  });
});

describe('validatePostOutput — CTA compliance', () => {
  const input = { topic: 'Eco-friendly reusable water bottle', callToAction: 'learn-more' };

  it('accepts content that contains the required CTA', () => {
    const result = validatePostOutput(input, {
      content: 'Check this out. Learn more about it.',
      hashtags: [],
    });
    assert.equal(result.valid, true);
    assert.deepEqual(result.errors, []);
  });

  it('rejects content that is missing the required CTA', () => {
    const result = validatePostOutput(input, {
      content: 'Check this out.',
      hashtags: [],
    });
    assert.equal(result.valid, false);
    assert.equal(result.errors.length, 1);
    assert.match(result.errors[0], /call to action/);
  });

  it('does not require a CTA when callToAction is none', () => {
    const result = validatePostOutput({ topic: 'A topic', callToAction: 'none' }, {
      content: 'A plain post without any CTA.',
      hashtags: [],
    });
    assert.equal(result.valid, true);
  });
});

describe('validatePostOutput — unsupported factual claims', () => {
  it('rejects claims that were not provided by the user', () => {
    const result = validatePostOutput({ topic: 'Eco-friendly reusable water bottle' }, {
      content: 'This bottle keeps water cold for 24 hours and costs $50.',
      hashtags: [],
    });
    assert.equal(result.valid, false);
    const joined = result.errors.join(' ');
    assert.match(joined, /24 hours/);
    assert.match(joined, /\$50/);
  });

  it('accepts content whose only facts come from the provided topic/audience/keywords', () => {
    const result = validatePostOutput(
      { topic: 'A reusable water bottle', keywords: 'cold, summer' },
      { content: 'A reusable water bottle that stays cold in summer.', hashtags: [] }
    );
    assert.equal(result.valid, true);
  });

  it('handles a missing/empty content', () => {
    const result = validatePostOutput({ topic: 'A topic' }, { content: '   ', hashtags: [] });
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
  });
});

describe('CTA_PHRASES map', () => {
  it('defines the expected phrase sets', () => {
    assert.deepEqual(CTA_PHRASES['learn-more'], ['learn more']);
    assert.deepEqual(CTA_PHRASES['sign-up'], ['sign up', 'signup']);
    assert.deepEqual(CTA_PHRASES['shop-now'], ['shop now', 'buy now', 'shop']);
    assert.deepEqual(CTA_PHRASES['contact-us'], ['contact us', 'reach out', 'get in touch']);
  });
});
