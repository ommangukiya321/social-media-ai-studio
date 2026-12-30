import Image from '../models/image.model.js';
import {
  deleteImageFromCloudinary,
  generateImage,
  uploadImageToCloudinary,
} from '../services/image.service.js';
import { ApiError, paginationMeta, parsePagination, sendSuccess } from '../utils/apiResponse.js';
import buildImagePrompt from '../utils/promptBuilder.js';

export const MAX_PROMPT_LENGTH = 1000;

function validateOriginalPrompt(req) {
  const body = req.body ?? {};
  const rawPrompt = body.originalPrompt ?? body.prompt;

  if (rawPrompt === undefined || rawPrompt === null) {
    throw new ApiError(400, 'PROMPT_REQUIRED', 'Prompt is required.');
  }
  if (typeof rawPrompt !== 'string') {
    throw new ApiError(400, 'PROMPT_INVALID_TYPE', 'Prompt must be a string.');
  }

  const originalPrompt = rawPrompt.trim();
  if (!originalPrompt) {
    throw new ApiError(400, 'PROMPT_EMPTY', 'Prompt must not be empty.');
  }
  if (originalPrompt.length > MAX_PROMPT_LENGTH) {
    throw new ApiError(
      400,
      'PROMPT_TOO_LONG',
      `Prompt must be at most ${MAX_PROMPT_LENGTH} characters long.`
    );
  }
  return originalPrompt;
}

function toImageResponse(doc) {
  return {
    id: doc._id.toString(),
    originalPrompt: doc.originalPrompt,
    enhancedPrompt: doc.enhancedPrompt,
    finalPrompt: doc.enhancedPrompt,
    imageUrl: doc.imageUrl,
    publicId: doc.publicId,
    format: doc.format,
    width: doc.width,
    height: doc.height,
    createdAt: doc.createdAt,
  };
}

export async function generateImageController(req, res, next) {
  try {
    const originalPrompt = validateOriginalPrompt(req);
    const enhancedPrompt = buildImagePrompt(originalPrompt);

    const base64Image = await generateImage(enhancedPrompt);
    const uploaded = await uploadImageToCloudinary(base64Image);

    let savedImage;
    try {
      savedImage = await Image.create({
        originalPrompt,
        enhancedPrompt,
        imageUrl: uploaded.secure_url,
        publicId: uploaded.public_id,
        format: uploaded.format,
        width: uploaded.width,
        height: uploaded.height,
      });
    } catch (saveError) {
      try {
        await deleteImageFromCloudinary(uploaded.public_id);
      } catch (cleanupError) {
        console.error(
          `Failed to clean up Cloudinary asset "${uploaded.public_id}" after MongoDB save failed:`,
          cleanupError.message
        );
      }
      throw saveError;
    }

    return sendSuccess(res, 201, 'Image generated and uploaded successfully', toImageResponse(savedImage));
  } catch (err) {
    return next(err);
  }
}

export async function getImagesController(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req);

    const [images, total] = await Promise.all([
      Image.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Image.countDocuments(),
    ]);

    return sendSuccess(res, 200, 'Images retrieved successfully', {
      images: images.map(toImageResponse),
      pagination: paginationMeta(page, limit, total),
    });
  } catch (err) {
    return next(err);
  }
}

export default generateImageController;
