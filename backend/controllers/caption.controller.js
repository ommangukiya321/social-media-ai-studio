import Caption from '../models/caption.model.js';
import { generateCaptionsService } from '../services/caption.service.js';
import { analyzeInput } from '../services/prompt-engine/inputAnalyzer.service.js';
import { paginationMeta, parsePagination, platformFilter, sendSuccess } from '../utils/apiResponse.js';
import { POST_PLATFORMS } from '../utils/postPromptBuilder.js';
import { imageFileToDataUrl } from '../middleware/upload.middleware.js';

function toCaptionResponse(doc, generated, input) {
  return {
    id: doc?._id?.toString() ?? null,
    feature: 'caption',
    description: doc?.description ?? input?.description ?? '',
    hasImage: doc?.hasImage ?? Boolean(input?.image),
    imageUrl: doc?.imageUrl ?? null,
    platform: doc?.platform ?? input?.platform ?? 'instagram',
    tone: doc?.tone ?? input?.tone ?? 'friendly',
    style: doc?.style ?? input?.style ?? 'creative',
    length: doc?.length ?? input?.length ?? 'standard',
    language: doc?.language ?? input?.language ?? 'en',
    keywords: doc?.keywords ?? input?.keywords ?? '',
    audience: doc?.audience ?? input?.audience ?? '',
    callToAction: doc?.callToAction ?? input?.callToAction ?? 'none',
    captions: doc?.captions ?? generated?.captions ?? [],
    imageDescription: doc?.imageDescription ?? generated?.imageDescription ?? null,
    provider: doc?.provider ?? generated?.provider ?? 'gemini',
    model: doc?.model ?? generated?.model ?? '',
    promptMetadata: doc?.promptMetadata ?? generated?.promptMetadata ?? {},
    createdAt: doc?.createdAt ?? new Date().toISOString(),
  };
}

export async function generateCaptionsController(req, res, next) {
  try {
    const uploadedImage = imageFileToDataUrl(req.file);
    const body = req.body ?? {};
    const input = analyzeInput('caption', { ...body, ...(uploadedImage ? { image: uploadedImage } : {}) });
    const generated = await generateCaptionsService({
      ...input,
      ...(typeof body?.additionalInstructions === 'string'
        ? { additionalInstructions: body.additionalInstructions.trim() }
        : {}),
    });

    const isHttpImage = typeof input.image === 'string' && /^https?:\/\//i.test(input.image);

    let saved = null;
    try {
      saved = await Caption.create({
        feature: 'caption',
        description: generated.description || input.description,
        hasImage: Boolean(input.image),
        imageDescription: generated.imageDescription ?? null,
        imageUrl: isHttpImage ? input.image : null,
        platform: input.platform,
        tone: input.tone,
        style: input.style,
        length: input.length,
        language: input.language,
        keywords: input.keywords,
        audience: input.audience,
        callToAction: input.callToAction,
        captions: generated.captions,
        provider: generated.provider,
        model: generated.model,
        promptMetadata: generated.promptMetadata,
      });
    } catch (saveError) {
      console.error('Generated captions could not be saved to MongoDB:', saveError.message);
    }

    return sendSuccess(
      res,
      201,
      'Captions generated successfully',
      toCaptionResponse(saved, generated, { ...input, description: generated.description || input.description })
    );
  } catch (err) {
    return next(err);
  }
}

export async function getCaptionsController(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req);
    const filter = platformFilter(req, POST_PLATFORMS);

    const [items, total] = await Promise.all([
      Caption.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Caption.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Captions retrieved successfully', {
      captions: items.map((doc) => toCaptionResponse(doc)),
      pagination: paginationMeta(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
}

export default generateCaptionsController;
