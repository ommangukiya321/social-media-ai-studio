import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_FEATURE_KEY_ENV,
  getGeminiConfig,
} from '../config/gemini.config.js';
import { generateWithGemini, parseJsonObject } from '../services/gemini.service.js';
import { analyzeInput } from '../services/prompt-engine/inputAnalyzer.service.js';
import { buildContext } from '../services/prompt-engine/contextBuilder.service.js';
import { validateGeneratedPrompt } from '../services/prompt-engine/promptValidator.service.js';
import { createPromptEngine } from '../services/prompt-engine/promptEngine.service.js';
import {
  generateCaptionsService,
  parseCaptionResponse,
} from '../services/caption.service.js';
import {
  generateHashtagsService,
  parseHashtagResponse,
} from '../services/hashtag.service.js';
import {
  generateIdeasService,
  parseIdeasResponse,
} from '../services/ideas.service.js';
import {
  generateRewritesService,
  parseRewriterResponse,
} from '../services/rewriter.service.js';
import Caption from '../models/caption.model.js';
import Hashtag from '../models/hashtag.model.js';
import PostIdea from '../models/postIdea.model.js';
import RewrittenPost from '../models/rewrittenPost.model.js';

describe('gemini.config — feature-specific API key isolation', () => {
  it('maps each feature to its exact dedicated env var', () => {
    assert.equal(GEMINI_FEATURE_KEY_ENV.caption, 'GEMINI_CAPTION_API_KEY');
    assert.equal(GEMINI_FEATURE_KEY_ENV.hashtag, 'GEMINI_HASHTAG_API_KEY');
    assert.equal(GEMINI_FEATURE_KEY_ENV.ideas, 'GEMINI_IDEAS_API_KEY');
    assert.equal(GEMINI_FEATURE_KEY_ENV.rewriter, 'GEMINI_REWRITER_API_KEY');
  });

  it('selects distinct API keys and respects per-feature model overrides', () => {
    const env = {
      GEMINI_CAPTION_API_KEY: 'key-cap',
      GEMINI_HASHTAG_API_KEY: 'key-hash',
      GEMINI_IDEAS_API_KEY: 'key-ideas',
      GEMINI_REWRITER_API_KEY: 'key-rewrite',
      GEMINI_CAPTION_MODEL: 'gemini-custom-caption',
      GEMINI_MODEL: 'gemini-shared',
    };
    assert.equal(getGeminiConfig('caption', env).apiKey, 'key-cap');
    assert.equal(getGeminiConfig('caption', env).model, 'gemini-custom-caption');
    assert.equal(getGeminiConfig('hashtag', env).apiKey, 'key-hash');
    assert.equal(getGeminiConfig('hashtag', env).model, 'gemini-shared');
    assert.equal(getGeminiConfig('ideas', env).apiKey, 'key-ideas');
    assert.equal(getGeminiConfig('rewriter', env).apiKey, 'key-rewrite');
  });

  it('uses default model when no model env var is set', () => {
    const env = { GEMINI_HASHTAG_API_KEY: 'key-hash' };
    assert.equal(getGeminiConfig('hashtag', env).model, DEFAULT_GEMINI_MODEL);
  });

  it('never substitutes another feature key when one is missing', () => {
    const env = { GEMINI_CAPTION_API_KEY: 'only-caption' };
    assert.throws(
      () => getGeminiConfig('hashtag', env),
      (err) => err.code === 'HASHTAG_NOT_CONFIGURED' && err.statusCode === 503
    );
  });
});

describe('gemini.service — provider call, multimodal & error handling', () => {
  it('sends multimodal image_url payload for caption image input', async () => {
    let capturedBody = null;
    let capturedAuth = null;
    const mockFetch = async (_url, opts) => {
      capturedAuth = opts.headers.Authorization;
      capturedBody = JSON.parse(opts.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          choices: [{ message: { content: '{"captions":["Sunset glow"]}' } }],
          usage: { total_tokens: 42 },
        }),
      };
    };

    const result = await generateWithGemini({
      feature: 'caption',
      systemPrompt: 'Write captions',
      userPrompt: 'A sunset over the ocean',
      image: 'data:image/png;base64,iVBORw0KGgo=',
      config: {
        provider: 'gemini',
        apiKey: 'test-caption-key',
        model: 'gemini-2.0-flash',
        baseUrl: 'https://example.test/v1beta/openai',
      },
      fetchFn: mockFetch,
    });

    assert.equal(capturedAuth, 'Bearer test-caption-key');
    assert.equal(Array.isArray(capturedBody.messages[1].content), true);
    assert.equal(capturedBody.messages[1].content[1].type, 'image_url');
    assert.equal(result.provider, 'gemini');
    assert.equal(result.model, 'gemini-2.0-flash');
  });

  it('maps HTTP 401/429 and timeouts cleanly without leaking secrets', async () => {
    const baseCfg = {
      provider: 'gemini',
      apiKey: 'super-secret-key',
      model: 'gemini-2.0-flash',
      baseUrl: 'https://example.test',
    };

    await assert.rejects(
      generateWithGemini({
        feature: 'ideas',
        systemPrompt: 'sys',
        userPrompt: 'usr',
        config: baseCfg,
        fetchFn: async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'secret' } }) }),
      }),
      (err) => err.code === 'IDEAS_AUTH_FAILED' && !err.message.includes('super-secret-key')
    );

    await assert.rejects(
      generateWithGemini({
        feature: 'hashtag',
        systemPrompt: 'sys',
        userPrompt: 'usr',
        config: baseCfg,
        fetchFn: async () => ({ ok: false, status: 429, json: async () => ({}) }),
      }),
      (err) => err.code === 'HASHTAG_RATE_LIMITED' && err.statusCode === 429
    );

    await assert.rejects(
      generateWithGemini({
        feature: 'rewriter',
        systemPrompt: 'sys',
        userPrompt: 'usr',
        config: baseCfg,
        fetchFn: async () => {
          const e = new Error('aborted');
          e.name = 'TimeoutError';
          throw e;
        },
      }),
      (err) => err.code === 'GEMINI_TIMEOUT' && err.statusCode === 504
    );
  });

  it('parseJsonObject handles markdown fences and prose', () => {
    assert.deepEqual(parseJsonObject('```json\n{"hashtags":["#a"]}\n```'), { hashtags: ['#a'] });
    assert.deepEqual(parseJsonObject('Sure! {"captions":["Hi"]} Hope this helps.'), { captions: ['Hi'] });
    assert.equal(parseJsonObject('not json'), null);
  });
});

describe('promptValidator — four new generators', () => {
  it('validates a well-formed caption prompt and rejects missing JSON contract', () => {
    const analyzed = analyzeInput('caption', {
      description: 'Sunset at the beach with golden light',
      platform: 'instagram',
      tone: 'friendly',
      length: 'medium',
    });
    const ctx = buildContext('caption', analyzed);
    const valid = validateGeneratedPrompt(
      'caption',
      {
        feature: 'caption',
        generatedPrompt:
          'Write friendly Instagram captions for a sunset at the beach with golden light. Never invent facts, prices, or URLs. Return only valid JSON: {"captions":["..."]}.',
      },
      ctx
    );
    assert.equal(valid.valid, true);

    const invalid = validateGeneratedPrompt(
      'caption',
      { feature: 'caption', generatedPrompt: 'Write something short about a sunset beach.' },
      ctx
    );
    assert.equal(invalid.valid, false);
    assert.ok(invalid.errors.length > 0);
  });

  it('validates hashtag, ideas, and rewriter prompts', () => {
    const hCtx = buildContext('hashtag', analyzeInput('hashtag', { content: 'AI productivity tools', platform: 'linkedin', count: 5 }));
    assert.equal(
      validateGeneratedPrompt(
        'hashtag',
        {
          feature: 'hashtag',
          generatedPrompt:
            'Generate unique LinkedIn hashtags for AI productivity tools without duplicates. Output JSON: {"hashtags":["#AI"]}.',
        },
        hCtx
      ).valid,
      true
    );

    const iCtx = buildContext('ideas', analyzeInput('ideas', { topic: 'Remote work tips', platform: 'instagram', format: 'reels' }));
    assert.equal(
      validateGeneratedPrompt(
        'ideas',
        {
          feature: 'ideas',
          generatedPrompt:
            'Generate distinct creative Instagram post ideas for remote work tips. Do not repeat variations. Reply with valid JSON: {"ideas":[{"title":"...","description":"..."}]}.',
        },
        iCtx
      ).valid,
      true
    );

    const rCtx = buildContext('rewriter', analyzeInput('rewriter', { original: 'Our team launched a new dashboard today', platform: 'linkedin' }));
    assert.equal(
      validateGeneratedPrompt(
        'rewriter',
        {
          feature: 'rewriter',
          generatedPrompt:
            'Rewrite this LinkedIn post about our team launching a new dashboard today. Preserve the original meaning and never invent facts. Reply with valid JSON: {"variations":["..."]}.',
        },
        rCtx
      ).valid,
      true
    );
  });
});

describe('response normalizers', () => {
  it('normalizes and deduplicates captions', () => {
    const out = parseCaptionResponse('{"captions":["Hello world","hello world","  Second caption  "]}');
    assert.deepEqual(out, ['Hello world', 'Second caption']);
  });

  it('normalizes hashtags, adds #, dedupes case-insensitively, enforces maxCount', () => {
    const out = parseHashtagResponse('{"hashtags":["AI","#ai","Tech Tools","#coding","#extra"]}', 3);
    assert.deepEqual(out, ['#AI', '#TechTools', '#coding']);
  });

  it('deduplicates ideas by title and enforces maxCount', () => {
    const out = parseIdeasResponse(
      '{"ideas":[{"title":"Tip 1","description":"Desc"},{"title":"tip 1","description":"Dup"},{"title":"Tip 2","description":"Two"}]}',
      5
    );
    assert.equal(out.length, 2);
    assert.equal(out[0].title, 'Tip 1');
    assert.equal(out[1].title, 'Tip 2');
  });

  it('deduplicates rewriter variations', () => {
    const out = parseRewriterResponse('{"variations":["Draft A","draft a","Draft B"]}', 5);
    assert.deepEqual(out, ['Draft A', 'Draft B']);
  });
});

describe('end-to-end mocked orchestration (Engine -> Validator -> Gemini)', () => {
  function makeEngine(promptByFeature) {
    return createPromptEngine({
      configProvider: () => ({ provider: 'groq', apiKey: 'k', model: 'm', baseUrl: 'https://x', timeoutMs: 1000 }),
      groqGenerator: async ({ feature }) => ({
        feature,
        generatedPrompt: promptByFeature[feature],
        reasoningSummary: 'ok',
        promptProvider: 'groq',
        promptModel: 'test-prompt-model',
        usage: {},
      }),
    });
  }

  it('runs all four generator services through the Prompt Engine and Gemini', async () => {
    const engine = makeEngine({
      caption: 'Write friendly Instagram captions for coffee morning sunlight. Never invent facts. Output JSON: {"captions":["..."]}.',
      hashtag: 'Generate unique Instagram hashtags for morning coffee without duplicates. Output JSON: {"hashtags":["#coffee"]}.',
      ideas: 'Generate distinct Instagram ideas for coffee tips without repetition. Output JSON: {"ideas":[{"title":"...","description":"..."}]}.',
      rewriter: 'Rewrite this Instagram post about loving morning coffee. Preserve the original meaning and never invent facts. Output JSON: {"variations":["..."]}.',
    });

    const cap = await generateCaptionsService(
      { description: 'Morning coffee in sunlight', platform: 'instagram', tone: 'friendly', length: 'medium' },
      {
        engine,
        geminiFn: async () => ({ rawText: '{"captions":["Warm cup, sunny start"]}', provider: 'gemini', model: 'gemini-2.0-flash' }),
      }
    );
    assert.deepEqual(cap.captions, ['Warm cup, sunny start']);
    assert.equal(cap.provider, 'gemini');

    const hash = await generateHashtagsService(
      { content: 'Morning coffee vibes', platform: 'instagram', count: 3 },
      {
        engine,
        geminiFn: async () => ({ rawText: '{"hashtags":["coffee","#Coffee","#MorningVibes"]}', provider: 'gemini', model: 'gemini-2.0-flash' }),
      }
    );
    assert.deepEqual(hash.hashtags, ['#coffee', '#MorningVibes']);

    const ideas = await generateIdeasService(
      { topic: 'Coffee tips', platform: 'instagram', format: 'reels', count: 2 },
      {
        engine,
        geminiFn: async () => ({ rawText: '{"ideas":[{"title":"3 Brew Mistakes","description":"Quick fixes"}]}', provider: 'gemini', model: 'gemini-2.0-flash' }),
      }
    );
    assert.equal(ideas.ideas.length, 1);

    const rewrite = await generateRewritesService(
      { original: 'I love morning coffee', platform: 'instagram', tone: 'friendly', style: 'engaging', length: 'short' },
      {
        engine,
        geminiFn: async () => ({ rawText: '{"variations":["Nothing beats a fresh cup of morning coffee."]}', provider: 'gemini', model: 'gemini-2.0-flash' }),
      }
    );
    assert.equal(rewrite.variations.length, 1);
  });
});

describe('MongoDB model schema validation', () => {
  it('validates Caption, Hashtag, PostIdea, and RewrittenPost models', () => {
    assert.equal(new Caption({ description: 'Sunset', captions: ['Nice view'] }).validateSync(), undefined);
    assert.equal(new Hashtag({ content: 'AI', hashtags: ['#AI'] }).validateSync(), undefined);
    assert.equal(new PostIdea({ topic: 'Tech', ideas: [{ title: 'Idea 1' }] }).validateSync(), undefined);
    assert.equal(new RewrittenPost({ original: 'Hello', variations: ['Hi there'] }).validateSync(), undefined);

    assert.ok(new Caption({}).validateSync());
    assert.ok(new Hashtag({}).validateSync());
    assert.ok(new PostIdea({}).validateSync());
    assert.ok(new RewrittenPost({}).validateSync());
  });
});
