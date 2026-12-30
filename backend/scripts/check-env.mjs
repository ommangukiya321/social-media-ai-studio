import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { checkEnv } from '../utils/envCheck.js';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });

const report = checkEnv();
for (const [key, status] of Object.entries(report.keys)) {
  console.log(`${key.padEnd(28)} ${status}`);
}
for (const warning of report.warnings) console.log(`WARN  ${warning}`);
if (report.missingCritical.length) {
  console.error(`MISSING critical: ${report.missingCritical.join(', ')}`);
  process.exit(1);
}
console.log('OK: critical environment variables are set. Rotate any credential that was ever shared in a ZIP/screenshot, then update backend/.env.');
