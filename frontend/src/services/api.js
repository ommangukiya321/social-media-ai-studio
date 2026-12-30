import axios from 'axios';

function normalizeBaseUrl(rawValue) {
  const value = (rawValue || 'http://localhost:5000').trim().replace(/\/+$/, '');
  return value.replace(/\/api\/v1(?:\/images)?$/, '').replace(/\/+$/, '');
}

export const API_BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);

export const AUTH_TOKEN_KEY = 'create_ai_auth_token';
export const SESSION_TOKEN_KEY = 'create_ai_session_token';
export const SESSION_ID_KEY = 'create_ai_session_id';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export function getAuthHeaders() {
  const headers = {};
  try {
    const bearer = localStorage.getItem(AUTH_TOKEN_KEY) || localStorage.getItem(SESSION_TOKEN_KEY);
    if (bearer) headers.Authorization = `Bearer ${bearer}`;
    const sessionId = localStorage.getItem(SESSION_ID_KEY);
    if (sessionId) headers['X-Session-Id'] = sessionId;
  } catch {
  }
  return headers;
}

apiClient.interceptors.request.use((config) => {
  const authHeaders = getAuthHeaders();
  if (authHeaders.Authorization && !config.headers.Authorization) {
    config.headers.Authorization = authHeaders.Authorization;
  }
  if (authHeaders['X-Session-Id'] && !config.headers['X-Session-Id']) {
    config.headers['X-Session-Id'] = authHeaders['X-Session-Id'];
  }
  return config;
});

const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);
apiClient.interceptors.response.use(undefined, async (error) => {
  const config = error?.config;
  const retryable =
    config &&
    String(config.method || 'get').toLowerCase() === 'get' &&
    !config.signal?.aborted &&
    (!error.response || RETRYABLE_STATUS.has(error.response.status));
  if (!retryable) throw error;
  config.__retryCount = (config.__retryCount || 0) + 1;
  if (config.__retryCount > 2) throw error;
  const delayMs = 300 * 2 ** (config.__retryCount - 1) + Math.random() * 150;
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  if (config.signal?.aborted) throw error;
  return apiClient(config);
});

export function apiGet(url, config) {
  return apiClient.get(url, config);
}

export function apiPost(url, data, config) {
  return apiClient.post(url, data, config);
}

export function isCancellation(err) {
  return (
    err?.name === 'AbortError' ||
    err?.name === 'CanceledError' ||
    err?.code === 'ERR_CANCELED'
  );
}

export async function streamPost(path, payload, { signal, onEvent } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    throw toApiError(err);
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/event-stream')) {
    let body = null;
    try { body = await response.json(); } catch {  }
    const err = new Error(body?.message || `Request failed (HTTP ${response.status}).`);
    err.code = body?.code || 'SERVER_ERROR';
    err.status = response.status;
    throw err;
  }
  if (!response.body) throw new Error('Streaming is not supported by this browser.');

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let terminal = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let sep;
    while ((sep = buffer.indexOf('\n\n')) !== -1) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      let event = 'message';
      let data = '';
      for (const line of block.split('\n')) {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('data:')) data += line.slice(5).trim();
      }
      if (!data) continue;
      let parsed;
      try { parsed = JSON.parse(data); } catch { continue; }
      if (event === 'progress') onEvent?.(parsed);
      else if (event === 'result' || event === 'error') terminal = { event, ...parsed };
    }
  }
  if (!terminal) throw new Error('The generation stream ended unexpectedly. Please try again.');
  if (terminal.event === 'error' || terminal.payload?.success === false) {
    const err = new Error(terminal.payload?.message || 'Generation failed. Please try again.');
    err.code = terminal.payload?.code || 'SERVER_ERROR';
    err.status = terminal.statusCode;
    throw err;
  }
  return terminal.payload;
}

export function toApiError(err, { timeoutMessage, networkMessage } = {}) {
  if (isCancellation(err)) {
    const abortError = new DOMException('Aborted', 'AbortError');
    abortError.code = 'ERR_CANCELED';
    return abortError;
  }

  const serviceError = new Error();
  if (err?.response) {
    const { status, data } = err.response;
    serviceError.message =
      data?.message ||
      `The AI image service returned an error (HTTP ${status}). Please try again.`;
    serviceError.code = data?.code || 'SERVER_ERROR';
    serviceError.status = status;
  } else if (err?.code === 'ECONNABORTED') {
    serviceError.message =
      timeoutMessage ||
      'The request timed out. Please check your connection and try again.';
    serviceError.code = 'TIMEOUT_ERROR';
  } else {
    serviceError.message =
      networkMessage ||
      'Could not reach the AI image service. Make sure your backend is running on port 5000 (npm start in the backend folder), then try again.';
    serviceError.code = 'NETWORK_ERROR';
  }
  return serviceError;
}

export default apiClient;
