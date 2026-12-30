import RewrittenPost from '../models/rewrittenPost.model.js';
import { generateRewritesService } from '../services/rewriter.service.js';
import { analyzeInput } from '../services/prompt-engine/inputAnalyzer.service.js';
import { paginationMeta, parsePagination, platformFilter, sendSuccess } from '../utils/apiResponse.js';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

function toRewriterResponse(doc, generated, input) {
  return {
    id: doc?._id?.toString() ?? null,
    feature: 'rewriter',
    original: doc?.original ?? input?.original ?? '',
    platform: doc?.platform ?? input?.platform ?? 'instagram',
    tone: doc?.tone ?? input?.tone ?? 'professional',
    style: doc?.style ?? input?.style ?? 'engaging',
    length: doc?.length ?? input?.length ?? 'medium',
    language: doc?.language ?? input?.language ?? 'en',
    count: doc?.count ?? input?.count ?? 5,
    variations: doc?.variations ?? generated?.variations ?? [],
    provider: doc?.provider ?? generated?.provider ?? 'gemini',
    model: doc?.model ?? generated?.model ?? '',
    promptMetadata: doc?.promptMetadata ?? generated?.promptMetadata ?? {},
    createdAt: doc?.createdAt ?? new Date().toISOString(),
  };
}

export async function generateRewritesController(req, res, next) {
  try {
    const input = analyzeInput('rewriter', req.body ?? {});
    const generated = await generateRewritesService({
      ...input,
      ...(typeof req.body?.additionalInstructions === 'string'
        ? { additionalInstructions: req.body.additionalInstructions.trim() }
        : {}),
    });

    let saved = null;
    try {
      saved = await RewrittenPost.create({
        feature: 'rewriter',
        original: input.original,
        platform: input.platform,
        tone: input.tone,
        style: input.style,
        length: input.length,
        language: input.language,
        count: input.count,
        variations: generated.variations,
        provider: generated.provider,
        model: generated.model,
        promptMetadata: generated.promptMetadata,
      });
    } catch (saveError) {
      console.error('Rewritten posts could not be saved to MongoDB:', saveError.message);
    }

    return sendSuccess(
      res,
      201,
      'Post rewritten successfully',
      toRewriterResponse(saved, generated, input)
    );
  } catch (err) {
    return next(err);
  }
}

export async function getRewritesController(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = platformFilter(req, POST_PLATFORMS);

    const [items, total] = await Promise.all([
      RewrittenPost.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      RewrittenPost.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Rewritten posts retrieved successfully', {
      rewrites: items.map((doc) => toRewriterResponse(doc)),
      pagination: paginationMeta(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
}

export default generateRewritesController;
