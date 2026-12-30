export const KNOWN_KEYS = [
  'PORT', 'CORS_ORIGIN', 'MONGODB_URI', 'JWT_SECRET', 'SERVICE_API_TOKEN',
  'CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN',
  'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET',
  'XAI_API_KEY', 'GROQ_API_KEY', 'PROMPT_GROQ_API_KEY',
  'GEMINI_CAPTION_API_KEY', 'GEMINI_HASHTAG_API_KEY',
  'GEMINI_IDEAS_API_KEY', 'GEMINI_REWRITER_API_KEY',
  'SMTP_USER', 'SMTP_PASS',
];

const PLACEHOLDERS = new Set(['change-this-to-a-long-random-secret', 'changeme', 'secret', 'your-api-key']);

export function checkEnv(env = process.env) {
  const keys = {};
  for (const key of KNOWN_KEYS) {
    const value = env[key]?.trim();
    keys[key] = value ? 'set' : 'empty/unset';
  }
  const missingCritical = [];
  if (!env.MONGODB_URI?.trim()) missingCritical.push('MONGODB_URI');
  const jwt = env.JWT_SECRET?.trim();
  if (!jwt) missingCritical.push('JWT_SECRET');
  const warnings = [];
  if (jwt && (PLACEHOLDERS.has(jwt) || jwt.length < 32)) {
    warnings.push('JWT_SECRET is a placeholder or shorter than 32 characters — set a long random secret.');
  }
  if (keys.SERVICE_API_TOKEN === 'empty/unset') {
    warnings.push('SERVICE_API_TOKEN unset — MCP server will use the guest-session flow instead of a service token.');
  }
  if (!env.XAI_API_KEY?.trim() && !env.GROQ_API_KEY?.trim()) {
    warnings.push('Neither XAI_API_KEY nor GROQ_API_KEY is set — post generation will fail.');
  }
  for (const key of KNOWN_KEYS.filter((k) => k.startsWith('GEMINI_'))) {
    if (keys[key] === 'empty/unset') warnings.push(`${key} is not set.`);
  }
  return { ok: missingCritical.length === 0, missingCritical, warnings, keys };
}

export function logEnvCheck() {
  const report = checkEnv();
  for (const warning of report.warnings) console.warn(`[env] ${warning}`);
  if (report.missingCritical.length) {
    console.error(`[env] Missing critical variables: ${report.missingCritical.join(', ')} (see backend/.env.example)`);
  }
  return report;
}

export default checkEnv;
