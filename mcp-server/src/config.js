try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch {
}

export const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/+$/, '');
export const SERVICE_TOKEN = process.env.SERVICE_API_TOKEN?.trim() || null;
export const REQUEST_TIMEOUT_MS = 180_000;
export const SESSION_TIMEOUT_MS = 15_000;
