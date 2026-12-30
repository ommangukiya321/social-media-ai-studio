import { BACKEND_URL, REQUEST_TIMEOUT_MS, SERVICE_TOKEN, SESSION_TIMEOUT_MS } from './config.js';

let cachedSession = null;

async function establishGuestSession() {
  const headers = { 'Content-Type': 'application/json' };
  if (cachedSession?.sessionId) headers['X-Session-Id'] = cachedSession.sessionId;
  const body = { path: '/mcp', title: 'Create AI MCP Server' };
  if (cachedSession?.sessionId) body.sessionId = cachedSession.sessionId;

  const res = await fetch(`${BACKEND_URL}/api/v1/auth/session/visit`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(SESSION_TIMEOUT_MS),
  });
  const payload = await res.json().catch(() => null);
  if (!res.ok || payload?.success !== true || !payload?.data?.sessionToken) {
    throw new Error(
      `Could not establish a backend session (HTTP ${res.status}). ` +
      'Is the backend running at ' + BACKEND_URL + '?'
    );
  }
  cachedSession = {
    sessionToken: payload.data.sessionToken,
    sessionId: payload.data.sessionId,
  };
  return cachedSession;
}

function authHeaders(session) {
  const headers = { 'Content-Type': 'application/json' };
  if (SERVICE_TOKEN) {
    headers['X-Service-Token'] = SERVICE_TOKEN;
  } else if (session?.sessionToken) {
    headers.Authorization = `Bearer ${session.sessionToken}`;
  }
  if (!SERVICE_TOKEN && session?.sessionId) headers['X-Session-Id'] = session.sessionId;
  return headers;
}

export async function callBackend(path, payload) {
  const session = SERVICE_TOKEN ? null : (cachedSession ?? (await establishGuestSession()));
  let res = await fetch(`${BACKEND_URL}${path}`, {
    method: 'POST',
    headers: authHeaders(session),
    body: JSON.stringify(payload ?? {}),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (res.status === 401 && !SERVICE_TOKEN) {
    const fresh = await establishGuestSession();
    res = await fetch(`${BACKEND_URL}${path}`, {
      method: 'POST',
      headers: authHeaders(fresh),
      body: JSON.stringify(payload ?? {}),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  }

  const body = await res.json().catch(() => null);
  if (!res.ok || body?.success === false) {
    const detail = body?.message || `HTTP ${res.status}`;
    throw new Error(`Backend ${path} failed: ${detail}`);
  }
  return body.data;
}
