import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generatePromptWithGroq,
  parseGroqPromptResponse,
} from '../../services/prompt-engine/groqPromptGenerator.service.js';
import { getGroqPromptConfig, isPromptFallbackEnabled } from '../../config/groq.config.js';

const CONFIG = {
  provider: 'groq',
  apiKey: 'test-key-not-real',
  model: 'test-model',
  baseUrl: 'https://groq.example/v1',
  timeoutMs: 1000,
};

function okPayload(content, usage = { total_tokens: 42 }) {
  return { choices: [{ message: { content } }], usage };
}
function jsonResponse(payload, { ok = true, status = 200 } = {}) {
  return { ok, status, json: async () => payload };
}
function successContent(overrides = {}) {
  return JSON.stringify({
    feature: 'image',
    generatedPrompt: 'A detailed image prompt with lighting, composition and color.',
    reasoningSummary: 'Focused on visual detail.',
    ...overrides,
  });
}

const IMAGE_CTX = { feature: 'image', subject: 'a red fox' };
const POST_CTX = { feature: 'post', topic: 'Morning routines', platform: 'instagram' };

describe('groqPromptGenerator — success path', () => {
  it('parses a successful Groq response and preserves usage/model', async () => {
    let seen;
    const fetchFn = async (url, init) => {
      seen = { url, init };
      return jsonResponse(okPayload(successContent()));
    };
    const out = await generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn });
    assert.equal(out.feature, 'image');
    assert.match(out.generatedPrompt, /detailed image prompt/);
    assert.equal(out.promptProvider, 'groq');
    assert.equal(out.promptModel, 'test-model');
    assert.deepEqual(out.usage, { total_tokens: 42 });
    assert.equal(seen.url, 'https://groq.example/v1/chat/completions');
    assert.match(seen.init.headers.Authorization, /^Bearer /);
    const body = JSON.parse(seen.init.body);
    assert.equal(body.model, 'test-model');
    assert.match(body.messages[0].content, /FLUX/);
    assert.match(body.messages[1].content, /<user_data>/);
  });

  it('uses different system instructions for image vs post', async () => {
    const systems = [];
    const fetchFn = async (_url, init) => {
      systems.push(JSON.parse(init.body).messages[0].content);
      return jsonResponse(okPayload(successContent({ feature: 'post' })));
    };
    await generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn });
    await generatePromptWithGroq({ feature: 'post', context: POST_CTX, config: CONFIG, fetchFn });
    assert.match(systems[0], /FLUX\.1 Schnell/);
    assert.match(systems[1], /content AI/);
    assert.match(systems[1], /"hashtags"/);
    assert.notEqual(systems[0], systems[1]);
  });

  it('tolerates ```json fences around the response', async () => {
    const fetchFn = async () => jsonResponse(okPayload('```json\n' + successContent() + '\n```'));
    const out = await generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn });
    assert.match(out.generatedPrompt, /detailed/);
  });

  it('returns (does not throw) a wrong-feature result for the validator to reject', async () => {
    const fetchFn = async () => jsonResponse(okPayload(successContent({ feature: 'post' })));
    const out = await generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn });
    assert.equal(out.feature, 'post');
  });

  it('includes validation feedback in the retry request', async () => {
    let userContent;
    const fetchFn = async (_url, init) => {
      userContent = JSON.parse(init.body).messages[1].content;
      return jsonResponse(okPayload(successContent()));
    };
    await generatePromptWithGroq({
      feature: 'image',
      context: IMAGE_CTX,
      config: CONFIG,
      fetchFn,
      validationFeedback: ['Generated prompt is too short (minimum 20 characters).'],
    });
    assert.match(userContent, /failed validation/);
    assert.match(userContent, /too short/);
  });
});

describe('groqPromptGenerator — malformed output', () => {
  it('rejects empty responses', async () => {
    const fetchFn = async () => jsonResponse(okPayload('   '));
    await assert.rejects(
      generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn }),
      (err) => err.code === 'PROMPT_GENERATION_FAILED' && err.statusCode === 502
    );
  });

  it('rejects invalid JSON', async () => {
    const fetchFn = async () => jsonResponse(okPayload('not json at all'));
    await assert.rejects(
      generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn }),
      (err) => err.code === 'PROMPT_GENERATION_FAILED'
    );
  });

  it('rejects responses missing generatedPrompt', async () => {
    const fetchFn = async () =>
      jsonResponse(okPayload(JSON.stringify({ feature: 'image', reasoningSummary: 'x' })));
    await assert.rejects(
      generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn }),
      (err) => err.code === 'PROMPT_GENERATION_FAILED'
    );
  });

  it('rejects when no API key is configured', async () => {
    await assert.rejects(
      generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: { ...CONFIG, apiKey: '' }, fetchFn: async () => jsonResponse(okPayload(successContent())) }),
      (err) => err.code === 'GROQ_NOT_CONFIGURED'
    );
  });

  it('parseGroqPromptResponse handles prose around JSON', () => {
    const parsed = parseGroqPromptResponse('Sure! ' + successContent() + ' done');
    assert.equal(parsed.feature, 'image');
    assert.equal(parseGroqPromptResponse(''), null);
    assert.equal(parseGroqPromptResponse(null), null);
  });
});

describe('groqPromptGenerator — HTTP / network failures (no secret leakage)', () => {
  const cases = [
    [401, 'GROQ_AUTH_FAILED', 503],
    [403, 'GROQ_AUTH_FAILED', 503],
    [429, 'GROQ_RATE_LIMITED', 429],
    [500, 'GROQ_PROVIDER_ERROR', 502],
    [503, 'GROQ_PROVIDER_ERROR', 502],
    [400, 'PROMPT_GENERATION_FAILED', 502],
  ];
  for (const [status, code, expectedStatus] of cases) {
    it(`maps HTTP ${status} to ${code}`, async () => {
      const fetchFn = async () =>
        jsonResponse({ error: { message: 'UPSTREAM_SECRET_DETAIL' } }, { ok: false, status });
      await assert.rejects(
        generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn }),
        (err) => {
          assert.equal(err.code, code);
          assert.equal(err.statusCode, expectedStatus);
          assert.doesNotMatch(err.message, /UPSTREAM_SECRET_DETAIL/);
          return true;
        }
      );
    });
  }

  it('maps network failures to GROQ_PROVIDER_ERROR', async () => {
    const fetchFn = async () => { throw new TypeError('fetch failed'); };
    await assert.rejects(
      generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn }),
      (err) => err.code === 'GROQ_PROVIDER_ERROR' && err.statusCode === 502
    );
  });

  it('maps timeouts (TimeoutError and AbortError) to GROQ_TIMEOUT', async () => {
    for (const name of ['TimeoutError', 'AbortError']) {
      const fetchFn = async () => { const e = new Error('timed out'); e.name = name; throw e; };
      await assert.rejects(
        generatePromptWithGroq({ feature: 'image', context: IMAGE_CTX, config: CONFIG, fetchFn }),
        (err) => err.code === 'GROQ_TIMEOUT' && err.statusCode === 504
      );
    }
  });
});

describe('groq config (PROMPT_GROQ_* aliases, fallback default)', () => {
  it('prefers PROMPT_GROQ_* and falls back to GROQ_*', () => {
    const cfg = getGroqPromptConfig({
      PROMPT_GROQ_API_KEY: ' prompt-key ',
      GROQ_API_KEY: 'shared-key',
      PROMPT_GROQ_MODEL: 'prompt-model',
      GROQ_MODEL: 'shared-model',
      GROQ_BASE_URL: 'https://api.groq.com/openai/v1/',
      PROMPT_GROQ_TIMEOUT_MS: '15000',
    });
    assert.equal(cfg.apiKey, 'prompt-key');
    assert.equal(cfg.model, 'prompt-model');
    assert.equal(cfg.baseUrl, 'https://api.groq.com/openai/v1');
    assert.equal(cfg.timeoutMs, 15000);
    assert.equal(cfg.provider, 'groq');
  });

  it('falls back to GROQ_* when PROMPT_GROQ_* are unset', () => {
    const cfg = getGroqPromptConfig({ GROQ_API_KEY: 'shared-key', GROQ_MODEL: 'shared-model' });
    assert.equal(cfg.apiKey, 'shared-key');
    assert.equal(cfg.model, 'shared-model');
    assert.equal(cfg.timeoutMs, 20000);
  });

  it('throws GROQ_NOT_CONFIGURED when no key is set', () => {
    assert.throws(() => getGroqPromptConfig({}), (err) => err.code === 'GROQ_NOT_CONFIGURED');
  });

  it('fallback is disabled by default and only enabled explicitly', () => {
    assert.equal(isPromptFallbackEnabled({}), false);
    assert.equal(isPromptFallbackEnabled({ PROMPT_ENGINE_FALLBACK_ENABLED: 'false' }), false);
    assert.equal(isPromptFallbackEnabled({ PROMPT_ENGINE_FALLBACK_ENABLED: 'true' }), true);
    assert.equal(isPromptFallbackEnabled({ PROMPT_ENGINE_FALLBACK_ENABLED: '1' }), true);
  });
});
