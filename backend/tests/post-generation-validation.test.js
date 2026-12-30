import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { generatePostWithAI } from '../services/post.service.js';
import { ApiError } from '../utils/apiResponse.js';

function createMockFetch(replies) {
  const calls = [];
  let callIndex = 0;
  const fetchFn = async (_url, options) => {
    calls.push(JSON.parse(options.body));
    const reply = replies[Math.min(callIndex, replies.length - 1)];
    callIndex += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({ choices: [{ message: { content: reply } }] }),
    };
  };
  return { fetchFn, calls };
}

const config = {
  provider: 'xai',
  apiKey: 'test-key',
  model: 'test-model',
  baseUrl: 'https://example.test',
};

describe('generatePostWithAI — output validation + regeneration', () => {
  it('regenerates once when the first output misses the required CTA', async () => {
    const input = { topic: 'Eco-friendly reusable water bottle', callToAction: 'learn-more' };
    const userPrompt = 'Write a Instagram post about the following topic:\n\nEco-friendly reusable water bottle';
    const { fetchFn, calls } = createMockFetch([
      '{"content":"Nice bottle for summer.","hashtags":[]}',
      '{"content":"Nice bottle for summer. Learn more about it.","hashtags":[]}',
    ]);

    const result = await generatePostWithAI({
      systemPrompt: 'sys',
      userPrompt,
      platform: 'instagram',
      input,
      config,
      fetchFn,
    });

    assert.match(result.content, /Learn more/);
    assert.equal(calls.length, 2);
    const secondUser = calls[1].messages[1].content;
    assert.match(secondUser, /A previous attempt failed validation/);
    assert.match(secondUser, /call to action/);
    assert.match(secondUser, /Eco-friendly reusable water bottle/);
  });

  it('rejects with POST_VALIDATION_FAILED when the CTA is still missing after regeneration', async () => {
    const input = { topic: 'Eco-friendly reusable water bottle', callToAction: 'learn-more' };
    const { fetchFn, calls } = createMockFetch([
      '{"content":"Nice bottle.","hashtags":[]}',
      '{"content":"Still no CTA here.","hashtags":[]}',
    ]);

    await assert.rejects(
      generatePostWithAI({
        systemPrompt: 'sys',
        userPrompt: 'usr',
        platform: 'instagram',
        input,
        config,
        fetchFn,
      }),
      (err) => {
        assert.equal(err.code, 'POST_VALIDATION_FAILED');
        assert.equal(err.statusCode, 502);
        assert.ok(Array.isArray(err.validationErrors) && err.validationErrors.length > 0);
        return true;
      }
    );
    assert.equal(calls.length, 2);
  });

  it('regenerates when the content contains an unsupported factual claim', async () => {
    const input = { topic: 'A reusable water bottle' };
    const { fetchFn, calls } = createMockFetch([
      '{"content":"This bottle keeps water cold for 24 hours.","hashtags":[]}',
      '{"content":"A reusable water bottle that stays cold.","hashtags":[]}',
    ]);

    const result = await generatePostWithAI({
      systemPrompt: 'sys',
      userPrompt: 'usr',
      platform: 'instagram',
      input,
      config,
      fetchFn,
    });

    assert.equal(result.content, 'A reusable water bottle that stays cold.');
    assert.equal(calls.length, 2);
    assert.match(calls[1].messages[1].content, /24 hours/);
  });

  it('does not validate the output when no input is provided (backwards compatible)', async () => {
    const { fetchFn, calls } = createMockFetch(['{"content":"Anything at all.","hashtags":[]}']);
    const result = await generatePostWithAI({
      systemPrompt: 'sys',
      userPrompt: 'usr',
      platform: 'instagram',
      config,
      fetchFn,
    });
    assert.equal(result.content, 'Anything at all.');
    assert.equal(calls.length, 1);
  });

  it('accepts an output that satisfies the CTA on the first attempt', async () => {
    const input = { topic: 'A topic', callToAction: 'sign-up' };
    const { fetchFn, calls } = createMockFetch([
      '{"content":"Join now. Sign up for the list.","hashtags":[]}',
    ]);
    const result = await generatePostWithAI({
      systemPrompt: 'sys',
      userPrompt: 'usr',
      platform: 'instagram',
      input,
      config,
      fetchFn,
    });
    assert.match(result.content, /Sign up/);
    assert.equal(calls.length, 1);
  });
});
