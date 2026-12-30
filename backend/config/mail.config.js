import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendDir, '.env') });

let cachedTransporter = null;

export function getMailConfig() {
  const host = process.env.SMTP_HOST?.trim() || '';
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim() || process.env.EMAIL_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.trim() || process.env.EMAIL_PASS?.trim() || '';
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const from =
    process.env.SMTP_FROM?.trim() ||
    (user ? `"Create AI" <${user}>` : '"Create AI" <no-reply@createai.app>');

  const hasService = Boolean(process.env.SMTP_SERVICE?.trim());
  const configured = Boolean(user && pass && (host || hasService));

  return {
    configured,
    host,
    port,
    secure,
    service: process.env.SMTP_SERVICE?.trim() || undefined,
    user,
    pass,
    from,
  };
}

export function getMailTransporter() {
  const cfg = getMailConfig();
  if (!cfg.configured) return null;
  if (cachedTransporter) return cachedTransporter;

  const transportOptions = cfg.service
    ? {
        service: cfg.service,
        auth: { user: cfg.user, pass: cfg.pass },
      }
    : {
        host: cfg.host,
        port: cfg.port,
        secure: cfg.secure,
        auth: { user: cfg.user, pass: cfg.pass },
      };

  cachedTransporter = nodemailer.createTransport(transportOptions);
  return cachedTransporter;
}
