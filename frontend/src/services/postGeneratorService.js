import { apiClient, toApiError } from './api.js';

const GENERATE_TIMEOUT_MS = 90000;

export class ServiceNotConfiguredError extends Error {
  constructor() {
    super(
      'The AI service is not connected yet. Add your backend URL as ' +
        'VITE_API_BASE_URL in the .env file, then restart the dev server.'
    );
    this.name = 'ServiceNotConfiguredError';
    this.code = 'SERVICE_NOT_CONFIGURED';
  }
}

function normalizePost(data) {
  const content =
    data?.content ?? data?.post?.content ?? data?.post ?? data?.text ?? data?.result ?? '';
  const hashtags = Array.isArray(data?.hashtags)
    ? data.hashtags
    : Array.isArray(data?.post?.hashtags)
      ? data.post.hashtags
      : [];
  return {
    id: data?.id ?? null,
    content: typeof content === 'string' ? content.trim() : '',
    hashtags: hashtags.filter((tag) => typeof tag === 'string' && tag.trim()),
    platform: data?.platform,
    topic: data?.topic,
    enhancedPrompt: data?.enhancedPrompt || '',
    provider: data?.provider || '',
    model: data?.model || '',
    createdAt: data?.createdAt,
  };
}

export async function generatePost(payload, signal) {
  let response;
  try {
    response = await apiClient.post('/api/v1/posts/generate', payload, {
      signal,
      timeout: GENERATE_TIMEOUT_MS,
    });
  } catch (err) {
    throw toApiError(err, {
      timeoutMessage:
        'Post generation timed out. The AI model may be busy — please try again.',
      networkMessage:
        'Could not reach the post generation service. Make sure your backend is running on port 5000 (npm start in the backend folder), then try again.',
    });
  }

  const post = normalizePost(response.data?.data ?? response.data);
  if (response.data?.success !== true || !post.content) {
    const err = new Error(
      response.data?.message ||
        'The server responded, but no post content was returned. Please try again.'
    );
    err.code = 'EMPTY_RESPONSE';
    throw err;
  }

  return post;
}

export async function getPostHistory({ page = 1, limit = 20, platform } = {}, signal) {
  let response;
  try {
    response = await apiClient.get('/api/v1/posts', {
      params: { page, limit, ...(platform ? { platform } : {}) },
      signal,
    });
  } catch (err) {
    throw toApiError(err, {
      timeoutMessage: 'Loading your post history timed out. Please try again.',
      networkMessage:
        'Could not reach the post generation service to load your history. Make sure your backend is running on port 5000 (npm start in the backend folder), then try again.',
    });
  }

  const data = response.data?.data;
  if (response.data?.success !== true || !Array.isArray(data?.posts)) {
    const err = new Error(
      response.data?.message ||
        'The server responded, but no post history was returned. Please try again.'
    );
    err.code = 'EMPTY_RESPONSE';
    throw err;
  }

  return {
    posts: data.posts.map(normalizePost).filter((post) => post.content),
    pagination: data.pagination || {
      page,
      limit,
      total: data.posts.length,
      totalPages: 1,
    },
  };
}

export default generatePost;
