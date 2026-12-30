import { apiClient, streamPost, toApiError } from './api.js';

const GENERATE_TIMEOUT_MS = 180000;

function normalizeImage(data, fallbackPrompt) {
  const enhancedPrompt = data?.enhancedPrompt || data?.finalPrompt || '';
  return {
    id: data?.id,
    originalPrompt: data?.originalPrompt || fallbackPrompt || '',
    enhancedPrompt,
    finalPrompt: enhancedPrompt,
    imageUrl: data?.imageUrl,
    publicId: data?.publicId,
    format: data?.format,
    width: data?.width,
    height: data?.height,
    createdAt: data?.createdAt,
  };
}

export async function generateImage(prompt, signal, onEvent) {
  const trimmedPrompt = typeof prompt === 'string' ? prompt.trim() : '';

  if (!trimmedPrompt) {
    const err = new Error('Please describe the image you want to create.');
    err.code = 'PROMPT_EMPTY';
    throw err;
  }

  if (typeof onEvent === 'function') {
    let streamed;
    try {
      streamed = await streamPost(
        '/api/v1/images/generate/stream',
        { originalPrompt: trimmedPrompt },
        { signal, onEvent }
      );
    } catch (err) {
      if (err?.status) throw err;
      throw toApiError(err, {
        timeoutMessage: 'Image generation timed out. The image model may be busy — please try again.',
      });
    }
    const data = streamed?.data ?? streamed;
    if (streamed?.success !== true || !data?.imageUrl || !data?.enhancedPrompt) {
      const err = new Error(streamed?.message || 'The server responded, but no generated image was returned. Please try again.');
      err.code = 'EMPTY_RESPONSE';
      throw err;
    }
    return normalizeImage(data, trimmedPrompt);
  }

  let response;
  try {
    response = await apiClient.post(
      '/api/v1/images/generate',
      { originalPrompt: trimmedPrompt },
      { signal, timeout: GENERATE_TIMEOUT_MS }
    );
  } catch (err) {
    throw toApiError(err, {
      timeoutMessage:
        'Image generation timed out. The image model may be busy — please try again.',
    });
  }

  const data = response.data?.data ?? response.data;
  const imageUrl = data?.imageUrl;
  const enhancedPrompt = data?.enhancedPrompt || data?.finalPrompt;

  if (
    response.data?.success !== true ||
    typeof imageUrl !== 'string' ||
    !imageUrl.trim() ||
    typeof enhancedPrompt !== 'string' ||
    !enhancedPrompt.trim()
  ) {
    const err = new Error(
      response.data?.message ||
        'The server responded, but no generated image was returned. Please try again.'
    );
    err.code = 'EMPTY_RESPONSE';
    throw err;
  }

  return normalizeImage(data, trimmedPrompt);
}

export async function getImageHistory({ page = 1, limit = 20 } = {}, signal) {
  let response;
  try {
    response = await apiClient.get('/api/v1/images', {
      params: { page, limit },
      signal,
    });
  } catch (err) {
    throw toApiError(err, {
      timeoutMessage:
        'Loading your image history timed out. Please try again.',
      networkMessage:
        'Could not reach the AI image service to load your history. Make sure your backend is running on port 5000 (npm start in the backend folder), then try again.',
    });
  }

  const data = response.data?.data;
  if (response.data?.success !== true || !Array.isArray(data?.images)) {
    const err = new Error(
      response.data?.message ||
        'The server responded, but no image history was returned. Please try again.'
    );
    err.code = 'EMPTY_RESPONSE';
    throw err;
  }

  return {
    images: data.images
      .map((item) => normalizeImage(item))
      .filter((item) => typeof item.imageUrl === 'string' && item.imageUrl.trim()),
    pagination: data.pagination || {
      page,
      limit,
      total: data.images.length,
      totalPages: 1,
    },
  };
}

export const generateImagePrompt = generateImage;

export default generateImage;
