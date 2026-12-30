import Hashtag from '../models/hashtag.model.js';
import { generateHashtagsService } from '../services/hashtag.service.js';
import { analyzeInput } from '../services/prompt-engine/inputAnalyzer.service.js';
import { paginationMeta, parsePagination, platformFilter, sendSuccess } from '../utils/apiResponse.js';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

function toHashtagResponse(doc, generated, input) {
  return {
    id: doc?._id?.toString() ?? null,
    feature: 'hashtag',
    content: doc?.content ?? input?.content ?? '',
    platform: doc?.platform ?? input?.platform ?? 'instagram',
    category: doc?.category ?? input?.category ?? '',
    count: doc?.count ?? input?.count ?? 5,
    language: doc?.language ?? input?.language ?? 'en',
    hashtags: doc?.hashtags ?? generated?.hashtags ?? [],
    provider: doc?.provider ?? generated?.provider ?? 'gemini',
    model: doc?.model ?? generated?.model ?? '',
    promptMetadata: doc?.promptMetadata ?? generated?.promptMetadata ?? {},
    createdAt: doc?.createdAt ?? new Date().toISOString(),
  };
}

export async function generateHashtagsController(req, res, next) {
  try {
    const input = analyzeInput('hashtag', req.body ?? {});
    const generated = await generateHashtagsService(input);

    let saved = null;
    try {
      saved = await Hashtag.create({
        feature: 'hashtag',
        content: input.content,
        platform: input.platform,
        category: input.category,
        count: input.count,
        language: input.language,
        hashtags: generated.hashtags,
        provider: generated.provider,
        model: generated.model,
        promptMetadata: generated.promptMetadata,
      });
    } catch (saveError) {
      console.error('Generated hashtags could not be saved to MongoDB:', saveError.message);
    }

    return sendSuccess(
      res,
      201,
      'Hashtags generated successfully',
      toHashtagResponse(saved, generated, input)
    );
  } catch (err) {
    return next(err);
  }
}

export async function getHashtagsController(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = platformFilter(req, POST_PLATFORMS);

    const [items, total] = await Promise.all([
      Hashtag.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Hashtag.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Hashtags retrieved successfully', {
      hashtags: items.map((doc) => toHashtagResponse(doc)),
      pagination: paginationMeta(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
}

export default generateHashtagsController;
