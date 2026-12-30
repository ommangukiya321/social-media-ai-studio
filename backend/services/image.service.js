import { getCloudinary } from '../config/cloudinary.config.js';
import { getCloudflareConfig } from '../config/cloudflare.config.js';
import { ApiError } from '../utils/apiResponse.js';
import { recordProviderTiming } from '../utils/metrics.js';

const CLOUDFLARE_TIMEOUT_MS = 120_000;

function stripDataUriPrefix(value) {
  return value.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
}

export async function generateImage(enhancedPrompt) {
  if (typeof enhancedPrompt !== 'string' || !enhancedPrompt.trim()) {
    throw new ApiError(400, 'PROMPT_EMPTY', 'Enhanced prompt must not be empty.');
  }

  const { endpoint, apiToken } = getCloudflareConfig();
  const startedAt = Date.now();
  const recordTiming = (ok) =>
    recordProviderTiming({ provider: 'cloudflare-flux', feature: 'image', durationMs: Date.now() - startedAt, ok });

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ prompt: enhancedPrompt.trim() }),
      signal: AbortSignal.timeout(CLOUDFLARE_TIMEOUT_MS),
    });
  } catch (err) {
    recordTiming(false);
    console.error('Cloudflare image generation request failed:', err?.message);
    throw new ApiError(
      502,
      'CLOUDFLARE_ERROR',
      'The image generation service could not be reached. Please try again later.'
    );
  }

  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('application/json')) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || payload?.success === false) {
      const upstreamMessage = payload?.errors?.[0]?.message || `HTTP ${response.status}`;
      console.error(`Cloudflare image generation failed (${response.status}):`, upstreamMessage);
      recordTiming(false);
      throw new ApiError(
        502,
        'CLOUDFLARE_ERROR',
        'The image generation service returned an error. Please try again later.'
      );
    }

    const base64Image = payload?.result?.image || payload?.image;
    if (typeof base64Image !== 'string' || !base64Image) {
      console.error('Cloudflare response did not contain an image:', JSON.stringify(payload)?.slice(0, 500));
      throw new ApiError(
        502,
        'CLOUDFLARE_ERROR',
        'The image generation service returned an unexpected response.'
      );
    }
    recordTiming(true);
    return stripDataUriPrefix(base64Image);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  recordTiming(response.ok && buffer.length > 0);
  if (!response.ok || buffer.length === 0) {
    console.error(`Cloudflare image generation failed (HTTP ${response.status}).`);
    throw new ApiError(
      502,
      'CLOUDFLARE_ERROR',
      'The image generation service returned an error. Please try again later.'
    );
  }
  return buffer.toString('base64');
}

export function uploadImageToCloudinary(base64Image) {
  if (typeof base64Image !== 'string' || !base64Image) {
    return Promise.reject(
      new ApiError(502, 'CLOUDFLARE_ERROR', 'No image data was returned by the image generation service.')
    );
  }

  const buffer = Buffer.from(stripDataUriPrefix(base64Image), 'base64');
  if (buffer.length === 0) {
    return Promise.reject(
      new ApiError(502, 'CLOUDFLARE_ERROR', 'The generated image data was empty or invalid.')
    );
  }

  const cloudinary = getCloudinary();
  const startedAt = Date.now();
  const recordTiming = (ok) =>
    recordProviderTiming({ provider: 'cloudinary', feature: 'image', durationMs: Date.now() - startedAt, ok });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'ai-generated-images', resource_type: 'image' },
      (error, result) => {
        if (error) {
          recordTiming(false);
          console.error('Cloudinary upload failed:', error.message);
          reject(
            new ApiError(
              502,
              'CLOUDINARY_ERROR',
              'The generated image could not be uploaded. Please try again later.'
            )
          );
          return;
        }
        recordTiming(true);
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          width: result.width,
          height: result.height,
        });
      }
    );
    stream.on('error', (error) => {
      console.error('Cloudinary upload stream failed:', error.message);
      reject(
        new ApiError(
          502,
          'CLOUDINARY_ERROR',
          'The generated image could not be uploaded. Please try again later.'
        )
      );
    });
    stream.end(buffer);
  });
}

export async function deleteImageFromCloudinary(publicId) {
  if (!publicId) return { result: 'no public_id provided' };
  const cloudinary = getCloudinary();
  return cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}

export default generateImage;
