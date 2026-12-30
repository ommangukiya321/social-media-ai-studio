import { apiClient, toApiError } from './api.js';

const GENERATE_TIMEOUT_MS = 90000;

function createGeneratorService({
  generatePath,
  historyPath,
  resultKey,
  timeoutMessage,
  networkMessage,
  emptyMessage,
  historyTimeoutMessage,
  historyNetworkMessage,
}) {
  async function generate(payload, signal) {
    let response;
    try {
      response = await apiClient.post(generatePath, payload, {
        signal,
        timeout: GENERATE_TIMEOUT_MS,
      });
    } catch (err) {
      throw toApiError(err, { timeoutMessage, networkMessage });
    }

    const data = response.data?.data;
    if (response.data?.success !== true || !Array.isArray(data?.[resultKey])) {
      const err = new Error(response.data?.message || emptyMessage);
      err.code = response.data?.code || 'EMPTY_RESPONSE';
      throw err;
    }
    return data;
  }

  async function getHistory({ page = 1, limit = 20, platform } = {}, signal) {
    try {
      const response = await apiClient.get(historyPath, {
        params: { page, limit, ...(platform ? { platform } : {}) },
        signal,
      });
      return response.data?.data;
    } catch (err) {
      throw toApiError(err, {
        timeoutMessage: historyTimeoutMessage,
        networkMessage: historyNetworkMessage,
      });
    }
  }

  return { generate, getHistory };
}

const captions = createGeneratorService({
  generatePath: '/api/v1/captions/generate',
  historyPath: '/api/v1/captions',
  resultKey: 'captions',
  timeoutMessage: 'Caption generation timed out. Please try again.',
  networkMessage: 'Could not reach the caption generator service. Make sure the backend is running on port 5000.',
  emptyMessage: 'No captions were returned. Please try again.',
  historyTimeoutMessage: 'Loading caption history timed out.',
  historyNetworkMessage: 'Could not reach the caption generator service.',
});

const hashtags = createGeneratorService({
  generatePath: '/api/v1/hashtags/generate',
  historyPath: '/api/v1/hashtags',
  resultKey: 'hashtags',
  timeoutMessage: 'Hashtag generation timed out. Please try again.',
  networkMessage: 'Could not reach the hashtag generator service. Make sure the backend is running on port 5000.',
  emptyMessage: 'No hashtags were returned. Please try again.',
  historyTimeoutMessage: 'Loading hashtag history timed out.',
  historyNetworkMessage: 'Could not reach the hashtag generator service.',
});

const ideas = createGeneratorService({
  generatePath: '/api/v1/ideas/generate',
  historyPath: '/api/v1/ideas',
  resultKey: 'ideas',
  timeoutMessage: 'Post ideas generation timed out. Please try again.',
  networkMessage: 'Could not reach the post ideas service. Make sure the backend is running on port 5000.',
  emptyMessage: 'No post ideas were returned. Please try again.',
  historyTimeoutMessage: 'Loading post ideas history timed out.',
  historyNetworkMessage: 'Could not reach the post ideas service.',
});

const rewrites = createGeneratorService({
  generatePath: '/api/v1/rewriter/generate',
  historyPath: '/api/v1/rewriter',
  resultKey: 'variations',
  timeoutMessage: 'Post rewriting timed out. Please try again.',
  networkMessage: 'Could not reach the post rewriter service. Make sure the backend is running on port 5000.',
  emptyMessage: 'No rewritten variations were returned. Please try again.',
  historyTimeoutMessage: 'Loading rewriter history timed out.',
  historyNetworkMessage: 'Could not reach the post rewriter service.',
});

export const generateCaptionsApi = captions.generate;
export const getCaptionHistory = captions.getHistory;
export const generateHashtagsApi = hashtags.generate;
export const getHashtagHistory = hashtags.getHistory;
export const generateIdeasApi = ideas.generate;
export const getIdeasHistory = ideas.getHistory;
export const generateRewritesApi = rewrites.generate;
export const getRewriterHistory = rewrites.getHistory;
