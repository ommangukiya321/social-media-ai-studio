import PostIdea from '../models/postIdea.model.js';
import { generateIdeasService } from '../services/ideas.service.js';
import { analyzeInput } from '../services/prompt-engine/inputAnalyzer.service.js';
import { paginationMeta, parsePagination, platformFilter, sendSuccess } from '../utils/apiResponse.js';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';

function toIdeasResponse(doc, generated, input) {
  return {
    id: doc?._id?.toString() ?? null,
    feature: 'ideas',
    topic: doc?.topic ?? input?.topic ?? '',
    platform: doc?.platform ?? input?.platform ?? 'instagram',
    category: doc?.category ?? input?.category ?? '',
    audience: doc?.audience ?? input?.audience ?? '',
    format: doc?.format ?? input?.format ?? 'reels',
    style: doc?.style ?? input?.style ?? 'creative',
    tone: doc?.tone ?? input?.tone ?? 'professional',
    language: doc?.language ?? input?.language ?? 'en',
    count: doc?.count ?? input?.count ?? 5,
    ideas: doc?.ideas ?? generated?.ideas ?? [],
    provider: doc?.provider ?? generated?.provider ?? 'gemini',
    model: doc?.model ?? generated?.model ?? '',
    promptMetadata: doc?.promptMetadata ?? generated?.promptMetadata ?? {},
    createdAt: doc?.createdAt ?? new Date().toISOString(),
  };
}

export async function generateIdeasController(req, res, next) {
  try {
    const input = analyzeInput('ideas', req.body ?? {});
    const generated = await generateIdeasService(input);

    let saved = null;
    try {
      saved = await PostIdea.create({
        feature: 'ideas',
        topic: input.topic,
        platform: input.platform,
        category: input.category,
        audience: input.audience,
        format: input.format,
        style: input.style,
        tone: input.tone,
        language: input.language,
        count: input.count,
        ideas: generated.ideas,
        provider: generated.provider,
        model: generated.model,
        promptMetadata: generated.promptMetadata,
      });
    } catch (saveError) {
      console.error('Generated post ideas could not be saved to MongoDB:', saveError.message);
    }

    return sendSuccess(
      res,
      201,
      'Post ideas generated successfully',
      toIdeasResponse(saved, generated, input)
    );
  } catch (err) {
    return next(err);
  }
}

export async function getIdeasController(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = platformFilter(req, POST_PLATFORMS);

    const [items, total] = await Promise.all([
      PostIdea.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      PostIdea.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Post ideas retrieved successfully', {
      ideas: items.map((doc) => toIdeasResponse(doc)),
      pagination: paginationMeta(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
}

export default generateIdeasController;
