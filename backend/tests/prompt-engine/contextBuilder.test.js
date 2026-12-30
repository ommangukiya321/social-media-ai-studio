import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeInput } from '../../services/prompt-engine/inputAnalyzer.service.js';
import { buildContext } from '../../services/prompt-engine/contextBuilder.service.js';

describe('contextBuilder — image', () => {
  it('builds subject context without inventing user facts', () => {
    const ctx = buildContext('image', analyzeInput('image', { originalPrompt: 'a red fox in a snowy forest at dawn' }));
    assert.equal(ctx.feature, 'image');
    assert.equal(ctx.subject, 'a red fox in a snowy forest at dawn');
    assert.equal(ctx.visualStyle, null);
    assert.equal(ctx.environment, null);
    assert.equal(ctx.lighting, null);
    assert.equal(ctx.cameraPerspective, null);
    assert.ok(ctx.qualityRequirement.length > 0);
    assert.ok(ctx.constraints.some((c) => c.includes('FLUX')));
  });
});

describe('contextBuilder — post', () => {
  it('builds platform-specific context (Instagram)', () => {
    const ctx = buildContext(
      'post',
      analyzeInput('post', {
        topic: 'Morning routines for remote workers',
        platform: 'instagram',
        tone: 'friendly',
        callToAction: 'learn-more',
        language: 'en',
      })
    );
    assert.equal(ctx.feature, 'post');
    assert.equal(ctx.platform, 'instagram');
    assert.equal(ctx.platformLabel, 'Instagram');
    assert.equal(ctx.platformRules.maxChars, 2200);
    assert.equal(ctx.platformRules.maxHashtags, 10);
    assert.match(ctx.languageRule, /English/);
    assert.match(ctx.callToActionRule, /Learn More/);
    assert.match(ctx.outputContract, /"content"/);
    assert.match(ctx.outputContract, /"hashtags"/);
    assert.equal(ctx.audience, null);
  });

  it('uses X limits for platform x', () => {
    const ctx = buildContext('post', analyzeInput('post', { topic: 'Hot take', platform: 'x' }));
    assert.equal(ctx.platformRules.maxChars, 280);
    assert.equal(ctx.platformRules.maxHashtags, 2);
    assert.match(ctx.hashtagRequirements, /at most 2/);
  });

  it('keeps image and post contexts separate', () => {
    const imageCtx = buildContext('image', analyzeInput('image', { originalPrompt: 'a lighthouse' }));
    const postCtx = buildContext('post', analyzeInput('post', { topic: 'A lighthouse story' }));
    assert.equal('subject' in postCtx, false);
    assert.equal('topic' in imageCtx, false);
    assert.equal('outputContract' in imageCtx, false);
    assert.equal('constraints' in postCtx, false);
  });

  it('rejects unknown features', () => {
    assert.throws(() => buildContext('unknown-feature', {}), (err) => err.code === 'INVALID_FEATURE');
  });
});
