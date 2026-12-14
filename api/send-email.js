import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

// Load .env from project root (needed when running via Vite dev middleware)
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '..', '.env') });

// Rate Limiting Map: ip -> { count: number, resetTime: number }
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5; // Max 5 submissions per 10 minutes per IP

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers['x-real-ip'] || req.socket?.remoteAddress || '127.0.0.1';
}

function checkRateLimit(ip) {
  const now = Date.now();
  if (rateLimitMap.size > 1000) {
    for (const [key, data] of rateLimitMap.entries()) {
      if (now > data.resetTime) rateLimitMap.delete(key);
    }
  }

  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true };
  }

  if (record.count >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSec = Math.ceil((record.resetTime - now) / 1000);
    return { allowed: false, retryAfterSec };
  }

  record.count += 1;
  return { allowed: true };
}

/**
 * Validates Google reCAPTCHA v3 token against Google siteverify API.
 * Gracefully permits request if reCAPTCHA secret key is not configured.
 */
async function verifyRecaptcha(token) {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey || secretKey === 'YOUR_RECAPTCHA_V3_SECRET_KEY_HERE') {
    return { valid: true, skipped: true };
  }

  if (!token) {
    return { valid: false, reason: 'reCAPTCHA token missing.' };
  }

  try {
    const params = new URLSearchParams({
      secret: secretKey,
      response: token
    });
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });
    const data = await res.json();
    if (data.success && typeof data.score === 'number' && data.score >= 0.5) {
      return { valid: true, score: data.score };
    }
    return { valid: false, score: data.score, reason: 'reCAPTCHA score too low or failed verification.' };
  } catch (err) {
    console.error('[Anti-Bot] reCAPTCHA verify network error:', err);
    return { valid: true, skipped: true };
  }
}

async function resolveIpv4Host(hostname) {
  try {
    const result = await dns.promises.lookup(hostname, { family: 4 });
    return result?.address || hostname;
  } catch {
    return hostname;
  }
}

/**
 * Creates a pooled IPv4-safe Nodemailer Transporter supporting:
 * 1. Custom SMTP (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS)
 * 2. Resend API (RESEND_API_KEY)
 * 3. Gmail App Password (GMAIL_USER, GMAIL_APP_PASSWORD)
 */
async function getTransporter({ pooled = true } = {}) {
  const poolOptions = pooled
    ? { pool: true, maxConnections: 3, maxMessages: 100 }
    : {};

  if (process.env.SMTP_HOST) {
    const smtpHost = process.env.SMTP_HOST;
    const hostIp = await resolveIpv4Host(smtpHost);
    return {
      transporter: nodemailer.createTransport({
        ...poolOptions,
        host: hostIp,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true' || Number(process.env.SMTP_PORT) === 465,
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 20000,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        tls: { servername: smtpHost, rejectUnauthorized: false }
      }),
      fromEmail: process.env.SMTP_FROM || process.env.SMTP_USER
    };
  }

  if (process.env.RESEND_API_KEY) {
    const resendHost = 'smtp.resend.com';
    const hostIp = await resolveIpv4Host(resendHost);
    return {
      transporter: nodemailer.createTransport({
        ...poolOptions,
        host: hostIp,
        port: 465,
        secure: true,
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 20000,
        auth: {
          user: 'resend',
          pass: process.env.RESEND_API_KEY,
        },
        tls: { servername: resendHost, rejectUnauthorized: false }
      }),
      fromEmail: process.env.RESEND_FROM || '"Admin" <onboarding@resend.dev>'
    };
  }

  const gmailUser = process.env.GMAIL_USER || process.env.EMAIL_USER || 'theholykidspublication@gmail.com';
  const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS;

  if (gmailPass) {
    const gmailHost = 'smtp.gmail.com';
    const hostIp = await resolveIpv4Host(gmailHost);
    return {
      transporter: nodemailer.createTransport({
        ...poolOptions,
        host: hostIp,
        port: 465,
        secure: true,
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 20000,
        auth: {
          user: gmailUser,
          pass: gmailPass,
        },
        tls: {
          servername: gmailHost,
          rejectUnauthorized: false
        }
      }),
      fromEmail: `"Holy Kids Publication" <${gmailUser}>`
    };
  }

  return null;
}

export default async function handler(req, res) {
  // CORS support
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Only POST is supported.' });
  }

  const { name, email, message, phone, organization, schoolName, topic, _hp, recaptchaToken } = req.body || {};
  const clientIp = getClientIp(req);

  // 1. Honeypot Check: Automated bots populate hidden fields
  if (_hp && String(_hp).trim() !== '') {
    console.warn(`[Anti-Bot] Spam submission intercepted via honeypot field from IP: ${clientIp}`);
    return res.status(200).json({
      success: true,
      message: 'Inquiry successfully delivered to Admin!'
    });
  }

  // 2. IP-based Rate Limiting (5 requests per 10 minutes)
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    console.warn(`[Anti-Bot] Rate limit exceeded for IP: ${clientIp}`);
    return res.status(429).json({
      success: false,
      error: `Too many submissions from this connection. Please wait ${Math.ceil(rateLimit.retryAfterSec / 60)} minute(s) before trying again.`
    });
  }

  // 3. reCAPTCHA v3 Verification (if secret key configured)
  const recaptchaResult = await verifyRecaptcha(recaptchaToken);
  if (!recaptchaResult.valid) {
    console.warn(`[Anti-Bot] reCAPTCHA verification failed for IP: ${clientIp} (${recaptchaResult.reason})`);
    return res.status(403).json({
      success: false,
      error: 'Security verification failed. If you are human, please call our direct helpline: +91 99880 46446.'
    });
  }

  if (!email || !name) {
    return res.status(400).json({ success: false, error: 'Name and email are required fields.' });
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'theholykidspublication@gmail.com';
  const adminName = process.env.ADMIN_NAME || 'Holy Kids Publication';
  const orgName = organization || schoolName || 'Not Specified';
  const subjectTopic = topic || 'General Inquiry';

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone || 'Not Specified');
  const safeOrg = escapeHtml(orgName);
  const safeTopic = escapeHtml(subjectTopic);
  const safeAdminName = escapeHtml(adminName);
  const safeAdminEmail = escapeHtml(adminEmail);
  const cleanMessage = escapeHtml(message || 'No message provided').replace(/\r?\n/g, '<br/>');

  const mailSetup = await getTransporter({ pooled: true });

  if (!mailSetup) {
    return res.status(503).json({
      success: false,
      error: 'SMTP credentials not configured on backend. Please configure GMAIL_APP_PASSWORD, RESEND_API_KEY, or SMTP_HOST in .env.'
    });
  }

  const { transporter, fromEmail } = mailSetup;

  try {
    // 1. Send Admin Notification Email (Admin receives this)
    await transporter.sendMail({
      from: fromEmail,
      to: adminEmail,
      replyTo: email,
      subject: `[Holy Kids] New Inquiry from ${name} (${subjectTopic})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
          <div style="background: #ff6d25; color: white; padding: 20px; text-align: center;">
            <h2 style="margin: 0; font-size: 22px;">New Inquiry Received</h2>
            <p style="margin: 5px 0 0; font-size: 14px; opacity: 0.9;">Holy Kids Kindergarten Publishing</p>
          </div>
          <div style="padding: 24px; color: #163560; background: #ffffff;">
            <table style="width: 100%; border-collapse: collapse; font-size: 15px;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; width: 150px; color: #555;">Sender Name:</td>
                <td style="padding: 8px 0; color: #111; font-weight: 600;">${safeName}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Email:</td>
                <td style="padding: 8px 0;"><a href="mailto:${safeEmail}" style="color: #ff6d25; text-decoration: none;">${safeEmail}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Phone:</td>
                <td style="padding: 8px 0; color: #111;">${safePhone}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Organization / School:</td>
                <td style="padding: 8px 0; color: #111;">${safeOrg}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Topic / Subject:</td>
                <td style="padding: 8px 0; color: #111;">${safeTopic}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555; vertical-align: top;">Message:</td>
                <td style="padding: 8px 0; color: #111; line-height: 1.6;">${cleanMessage}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #555;">Submitted At:</td>
                <td style="padding: 8px 0; color: #777; font-size: 13px;">${new Date().toLocaleString()}</td>
              </tr>
            </table>
          </div>
          <div style="background: #f8fbff; padding: 14px 20px; font-size: 12px; color: #7b94b2; text-align: center; border-top: 1px solid #edf2f7;">
            Sent to Admin: <strong>${safeAdminName}</strong> (${safeAdminEmail}) via Holy Kids Mailer
          </div>
        </div>
      `,
    });

    // 2. Send Auto-Reply Confirmation Email to User (reuses pooled socket, retries once if socket reset)
    const autoReplyMail = {
      from: fromEmail,
      to: email,
      replyTo: adminEmail,
      subject: `Thank you for contacting Holy Kids, ${name}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e1e8f0; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
          <div style="background: linear-gradient(135deg, #173a6f 0%, #0d254a 100%); color: white; padding: 25px 20px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">Holy Kids</h1>
            <p style="margin: 6px 0 0; font-size: 14px; color: #ffd13b; font-weight: bold;">Making early learning easier, brighter & full of fun!</p>
          </div>
          <div style="padding: 28px 24px; color: #163560; background: #ffffff; line-height: 1.65; font-size: 15px;">
            <h3 style="color: #ff6d25; margin-top: 0; font-size: 18px;">Hello ${safeName},</h3>
            <p>
              Thank you for reaching out to <strong>Holy Kids</strong>! We have received your inquiry regarding <em>"${safeTopic}"</em>.
            </p>
            <p>
              Our academic team and admin, <strong>${safeAdminName}</strong>, are reviewing your details and will get back to you with the required information, demo details, or sample kit assistance shortly.
            </p>
            <div style="background: #fdf8eb; border-left: 4px solid #ffbb00; padding: 14px 18px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; color: #855e00;">
                <strong>Need immediate assistance?</strong><br/>
                Call our direct academic helpline: <a href="tel:9988046446" style="color: #ff6d25; font-weight: bold; text-decoration: none;">+91 99880 46446</a>
              </p>
            </div>
            <p style="margin-bottom: 0;">
              Warm regards,<br/>
              <strong>${safeAdminName}</strong><br/>
              Administrator & Academic Coordinator<br/>
              <span style="color: #607a9e; font-size: 13px;">Collared Publications (Holy Kids)</span><br/>
              <span style="color: #607a9e; font-size: 13px;"># 39/3, 1st Floor, Kanakapura Road, BSK 2nd Stage, Bangalore – 560070</span><br/>
              <a href="https://theholykids.com" style="color: #173a6f; font-size: 13px; text-decoration: underline;">https://theholykids.com</a>
            </p>
          </div>
          <div style="background: #173a6f; color: #a4c2ea; padding: 12px; font-size: 11px; text-align: center;">
            © 2026 Holy Kids Kindergarten Publishing. All rights reserved.
          </div>
        </div>
      `,
    };

    let autoReplySent = false;
    try {
      await transporter.sendMail(autoReplyMail);
      autoReplySent = true;
    } catch (autoReplyErr) {
      console.warn('Auto-reply first attempt failed, retrying on fresh connection:', autoReplyErr.message);
      const retrySetup = await getTransporter({ pooled: false });
      if (retrySetup) {
        try {
          await retrySetup.transporter.sendMail(autoReplyMail);
          autoReplySent = true;
        } catch (retryErr) {
          console.warn('Auto-reply confirmation warning:', retryErr.message);
        } finally {
          retrySetup.transporter.close();
        }
      }
    }

    return res.status(200).json({
      success: true,
      autoReplySent,
      message: autoReplySent
        ? `Inquiry successfully delivered to Admin (${adminEmail}) and auto-reply sent!`
        : `Inquiry successfully delivered to Admin (${adminEmail})!`
    });
  } catch (error) {
    console.error('Nodemailer sending error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to send email: ' + (error.message || 'Internal error')
    });
  } finally {
    transporter.close();
  }
}
