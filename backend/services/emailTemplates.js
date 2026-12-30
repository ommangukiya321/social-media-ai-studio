function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getOtpCopy(purpose) {
  switch (purpose) {
    case 'reset-password':
      return {
        label: 'Password Reset',
        subjectPrefix: 'password reset code',
        heading: 'Reset your password',
        intro:
          'We received a request to reset your Create AI password. Use the 6-digit code below to set a new password.',
        footerNote:
          'If you did not request a password reset, you can safely ignore this email.',
      };
    case 'login':
      return {
        label: 'Sign In Verification',
        subjectPrefix: 'sign-in code',
        heading: 'Verify your sign in',
        intro:
          'Use the 6-digit one-time code below to finish signing in to your Create AI account.',
        footerNote:
          'If you did not try to sign in, please secure your account right away.',
      };
    default:
      return {
        label: 'Email Verification',
        subjectPrefix: 'verification code',
        heading: 'Verify your email address',
        intro:
          'Welcome to Create AI! Enter the 6-digit code below to verify your email address and activate your account.',
        footerNote:
          'If you did not create a Create AI account, you can safely ignore this email.',
      };
  }
}

function wrapEmailLayout({ badge, heading, bodyHtml, footerNote }) {
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(badge)} — Create AI</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F7FF;font-family:'Inter',Arial,Helvetica,sans-serif;color:#07194F;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:500px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #D8E4FF;">
          <tr>
            <td style="background:#061B68;padding:24px 28px;text-align:center;">
              <div style="font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">
                Create <span style="color:#4D8FFF;">AI</span>
              </div>
              <div style="margin-top:6px;font-size:11px;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#B9D2FF;">
                ${escapeHtml(badge)}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:20px;font-weight:700;color:#061B68;">
                ${escapeHtml(heading)}
              </h1>
              ${bodyHtml}
              <p style="margin:20px 0 0;font-size:12.5px;line-height:1.5;color:#8A98B5;">
                ${escapeHtml(footerNote)}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background:#F8FAFF;border-top:1px solid #E6EEFF;text-align:center;font-size:12px;color:#8A98B5;">
              &copy; ${year} Create AI
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

export function buildOtpEmail({ otp, purpose = 'signup', name = '', expiresInMinutes = 10 }) {
  const copy = getOtpCopy(purpose);
  const safeName = escapeHtml(name.trim() || 'there');
  const safeOtp = escapeHtml(otp);
  const safeMinutes = Number(expiresInMinutes) || 10;

  const subject = `${safeOtp} is your Create AI ${copy.subjectPrefix}`;

  const text = [
    `Hi ${name.trim() || 'there'},`,
    '',
    copy.intro,
    '',
    `Your OTP code: ${otp}`,
    `This code expires in ${safeMinutes} minutes. Do not share it with anyone.`,
    '',
    copy.footerNote,
    '',
    '— Create AI',
  ].join('\n');

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:14.5px;line-height:1.6;color:#4B5B7D;">
      Hi ${safeName},<br />
      ${escapeHtml(copy.intro)}
    </p>
    <div style="margin:22px 0;padding:18px;background:#F5F7FF;border:1.5px dashed #2684FF;border-radius:12px;text-align:center;">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#5B6B8C;margin-bottom:8px;">
        One-Time Password (OTP)
      </div>
      <div style="font-size:32px;font-weight:800;letter-spacing:0.22em;color:#075BFA;font-family:'Courier New',Courier,monospace;">
        ${safeOtp}
      </div>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.5;color:#4B5B7D;">
      This code expires in <strong style="color:#07194F;">${safeMinutes} minutes</strong>. Never share this code with anyone.
    </p>
  `;

  const html = wrapEmailLayout({
    badge: copy.label,
    heading: copy.heading,
    bodyHtml,
    footerNote: copy.footerNote,
  });

  return { subject, text, html };
}
