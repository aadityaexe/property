import nodemailer from 'nodemailer';

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Creates a Nodemailer transporter.
 * Uses environment variables SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM if available.
 * If credentials are missing, falls back to an Ethereal test account (or console output in dev).
 */
async function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }

  // Never silently fall back to Ethereal/JSON transport in production (I24)
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SMTP is not configured in production (SMTP_HOST, SMTP_USER, SMTP_PASS required).');
  }

  // Fallback to test Ethereal account in non-production environments only
  try {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  } catch (err) {
    console.warn('[Mailer Warning] Could not create Ethereal test account, fallback to direct JSON transport.');
    return nodemailer.createTransport({
      jsonTransport: true,
    });
  }
}

export async function sendMail({ to, subject, html, text }: SendMailOptions) {
  const from = process.env.SMTP_FROM || '"Bharat Bhoomi" <noreply@bharatbhoomi.in>';
  const transporter = await createTransporter();

  const mailOptions = {
    from,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>?/gm, ''),
  };

  const info = await transporter.sendMail(mailOptions);
  
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[Email Sent] MessageID: ${info.messageId} | Target: ${to}`);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log(`[Email Preview URL]: ${previewUrl}`);
    }
  }

  return info;
}

/**
 * Responsive HTML Template for OTP Verification Email
 */
export function getOtpEmailTemplate(otpCode: string, expiryMinutes: number = 10): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bharat Bhoomi - Verification Code</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 0; }
          .container { max-width: 520px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.08); border: 1px solid #e5e7eb; }
          .header { background: #0f172a; padding: 24px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 700; tracking: 0.5px; }
          .header span { color: #38bdf8; }
          .content { padding: 32px 24px; text-align: center; }
          .otp-badge { font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #0284c7; background: #f0f9ff; padding: 16px 28px; border-radius: 8px; display: inline-block; margin: 20px 0; border: 1px dashed #0284c7; }
          .note { font-size: 13px; color: #64748b; line-height: 1.5; margin-top: 16px; }
          .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Bharat <span>Bhoomi</span></h1>
          </div>
          <div class="content">
            <h2 style="margin-top:0; color:#1e293b; font-size: 20px;">Verification Code</h2>
            <p style="color:#475569; font-size: 15px;">Use the verification code below to sign in or verify your account. This code is valid for <strong>${expiryMinutes} minutes</strong>.</p>
            
            <div class="otp-badge">${otpCode}</div>
            
            <p class="note">If you did not request this verification code, please ignore this email or contact support if you have concerns.</p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Bharat Bhoomi Solutions. All rights reserved.
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * Responsive HTML Template for Password Reset Email
 */
export function getPasswordResetEmailTemplate(resetUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Bharat Bhoomi - Reset Password</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f6f9; margin: 0; padding: 0; }
          .container { max-width: 520px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.08); border: 1px solid #e5e7eb; }
          .header { background: #0f172a; padding: 24px; text-align: center; color: #ffffff; }
          .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
          .header span { color: #38bdf8; }
          .content { padding: 32px 24px; text-align: center; }
          .btn { display: inline-block; background-color: #0284c7; color: #ffffff !important; font-weight: 600; text-decoration: none; padding: 12px 28px; border-radius: 6px; margin: 24px 0; font-size: 15px; }
          .note { font-size: 13px; color: #64748b; line-height: 1.5; }
          .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #f1f5f9; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Bharat <span>Bhoomi</span></h1>
          </div>
          <div class="content">
            <h2 style="margin-top:0; color:#1e293b; font-size: 20px;">Password Reset Request</h2>
            <p style="color:#475569; font-size: 15px;">We received a request to reset your password for your Bharat Bhoomi account. Click the button below to proceed.</p>
            
            <a href="${resetUrl}" class="btn">Reset Password</a>
            
            <p class="note">If you did not request a password reset, you can safely ignore this email. The link will expire in 1 hour.</p>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} Bharat Bhoomi Solutions. All rights reserved.
          </div>
        </div>
      </body>
    </html>
  `;
}
