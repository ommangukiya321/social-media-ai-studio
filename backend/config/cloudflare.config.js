import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });

export const FLUX_MODEL_ID = '@cf/black-forest-labs/flux-1-schnell';

export function getCloudflareConfig() {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();

  const missing = [];
  if (!accountId) missing.push('CLOUDFLARE_ACCOUNT_ID');
  if (!apiToken) missing.push('CLOUDFLARE_API_TOKEN');
  if (missing.length > 0) {
    const err = new Error(
      `Cloudflare image generation is not configured. Missing environment variable(s): ${missing.join(', ')}.`
    );
    err.code = 'CONFIG_ERROR';
    err.statusCode = 500;
    throw err;
  }

  return {
    accountId,
    apiToken,
    modelId: FLUX_MODEL_ID,
    endpoint: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${FLUX_MODEL_ID}`,
  };
}

export default getCloudflareConfig;
