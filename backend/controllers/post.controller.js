import Post from '../models/post.model.js';
import { generatePostWithAI } from '../services/post.service.js';
import { ApiError, paginationMeta, parsePagination, platformFilter, sendSuccess } from '../utils/apiResponse.js';
import buildPostPrompt, {
  CALL_TO_ACTIONS,
  POST_LANGUAGES,
  POST_LENGTHS,
  POST_PLATFORMS,
  POST_TONES,
} from '../utils/postPromptBuilder.js';

export const MAX_TOPIC_LENGTH = 500;
export const MAX_OPTION_LENGTH = 200;

function optionalString(value, field, maxLength) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    throw new ApiError(400, 'INVALID_INPUT', `${field} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new ApiError(400, 'INVALID_INPUT', `${field} must be at most ${maxLength} characters long.`);
  }
  return trimmed;
}

function enumValue(value, allowed, fallback, field) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw new ApiError(400, 'INVALID_INPUT', `${field} must be one of: ${allowed.join(', ')}.`);
  }
  return value;
}

export function validatePostInput(body = {}) {
  if (body.topic === undefined || body.topic === null) {
    throw new ApiError(400, 'TOPIC_REQUIRED', 'Topic is required.');
  }
  if (typeof body.topic !== 'string') {
    throw new ApiError(400, 'TOPIC_INVALID_TYPE', 'Topic must be a string.');
  }
  const topic = body.topic.trim();
  if (!topic) {
    throw new ApiError(400, 'TOPIC_EMPTY', 'Topic must not be empty.');
  }
  if (topic.length > MAX_TOPIC_LENGTH) {
    throw new ApiError(400, 'TOPIC_TOO_LONG', `Topic must be at most ${MAX_TOPIC_LENGTH} characters long.`);
  }

  return {
    topic,
    platform: enumValue(body.platform, POST_PLATFORMS, 'instagram', 'Platform'),
    length: enumValue(body.length, POST_LENGTHS, 'standard', 'Post length'),
    tone: enumValue(body.tone, POST_TONES, 'professional', 'Tone'),
    audience: optionalString(body.audience, 'Target audience', MAX_OPTION_LENGTH),
    keywords: optionalString(body.keywords, 'Keywords', MAX_OPTION_LENGTH),
    callToAction: enumValue(body.callToAction, CALL_TO_ACTIONS, 'none', 'Call to action'),
    language: enumValue(body.language, POST_LANGUAGES, 'en', 'Language'),
  };
}

function toPostResponse(doc, generated) {
  const content = doc?.content ?? generated.content;
  const hashtags = doc?.hashtags ?? generated.hashtags;
  return {
    id: doc?._id?.toString() ?? null,
    topic: doc?.topic ?? generated.topic,
    platform: doc?.platform ?? generated.platform,
    length: doc?.length ?? generated.length,
    tone: doc?.tone ?? generated.tone,
    audience: doc?.audience ?? generated.audience,
    keywords: doc?.keywords ?? generated.keywords,
    callToAction: doc?.callToAction ?? generated.callToAction,
    language: doc?.language ?? generated.language,
    content,
    hashtags,
    characterCount: content.length + (hashtags.length ? `\n\n${hashtags.join(' ')}`.length : 0),
    enhancedPrompt: doc?.enhancedPrompt ?? generated.enhancedPrompt,
    provider: doc?.provider ?? generated.provider,
    model: doc?.model ?? generated.model,
    createdAt: doc?.createdAt ?? new Date().toISOString(),
  };
}

export async function generatePostController(req, res, next) {
  try {
    const input = validatePostInput(req.body ?? {});
    const { systemPrompt, userPrompt, enhancedPrompt } = buildPostPrompt(input);

    const generated = await generatePostWithAI({
      systemPrompt,
      userPrompt,
      platform: input.platform,
      input,
    });

    let saved = null;
    try {
      saved = await Post.create({
        ...input,
        content: generated.content,
        hashtags: generated.hashtags,
        enhancedPrompt,
        provider: generated.provider,
        model: generated.model,
      });
    } catch (saveError) {
      console.error('Generated post was created but could not be saved to MongoDB:', saveError.message);
    }

    return sendSuccess(
      res,
      201,
      'Post generated successfully',
      toPostResponse(saved, { ...input, ...generated, enhancedPrompt })
    );
  } catch (err) {
    return next(err);
  }
}

export async function getPostsController(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = platformFilter(req, POST_PLATFORMS);

    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Post.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Posts retrieved successfully', {
      posts: posts.map((doc) => toPostResponse(doc, {})),
      pagination: paginationMeta(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
}

export default generatePostController;
