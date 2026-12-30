import { getMailConfig, getMailTransporter } from '../config/mail.config.js';
import { ApiError } from '../utils/apiResponse.js';
import { buildOtpEmail } from './emailTemplates.js';

export async function sendOtpEmail({ to, otp, purpose = 'signup', name = '', expiresInMinutes = 10 }) {
  const cfg = getMailConfig();
  const transporter = getMailTransporter();
  const { subject, text, html } = buildOtpEmail({ otp, purpose, name, expiresInMinutes });

  if (!cfg.configured || !transporter) {
    if (process.env.NODE_ENV === 'production') {
      throw new ApiError(
        500,
        'MAIL_NOT_CONFIGURED',
        'Email delivery is not configured on the server. Please set SMTP credentials in backend/.env.'
      );
    }
    console.warn(
      `[Nodemailer Dev Fallback] SMTP not configured. OTP for ${to} (${purpose}): ${otp}`
    );
    return {
      delivered: false,
      mode: 'dev-fallback',
      devOtp: otp,
    };
  }

  try {
    const info = await transporter.sendMail({
      from: cfg.from,
      to,
      subject,
      text,
      html,
    });

    return {
      delivered: true,
      mode: 'smtp',
      messageId: info.messageId,
    };
  } catch (err) {
    console.error('Nodemailer sendMail error:', err.message);
    throw new ApiError(
      502,
      'MAIL_SEND_FAILED',
      'Could not send verification email. Please check your SMTP configuration and try again.'
    );
  }
}
