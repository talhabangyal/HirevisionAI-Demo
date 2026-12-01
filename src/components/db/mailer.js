import nodemailer from 'nodemailer';
import prisma from './prisma';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  return cachedTransporter;
}

/**
 * Send transactional email via SMTP (configured in .env) and record in EmailLog.
 * Safely logs as QUEUED if SMTP credentials are not yet populated in .env.
 */
export async function sendEmail({ to, subject, html, text, templateName = 'generic' }) {
  const from = process.env.SMTP_FROM || 'HireVision AI <no-reply@hirevision.ai>';
  const transporter = getTransporter();

  let logRecord = null;
  try {
    logRecord = await prisma.emailLog.create({
      data: {
        toEmail: to,
        subject,
        templateName,
        status: 'QUEUED',
      },
    });
  } catch {
    // Database might not be initialized yet
  }

  if (!transporter) {
    return {
      sent: false,
      queued: true,
      message: 'SMTP credentials not yet configured in .env; email logged to EmailLog queue.',
    };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text: text || subject,
      html: html || `<p>${text || subject}</p>`,
    });

    if (logRecord?.id) {
      await prisma.emailLog.update({
        where: { id: logRecord.id },
        data: { status: 'SENT', sentAt: new Date() },
      });
    }

    return { sent: true, messageId: info.messageId };
  } catch (err) {
    if (logRecord?.id) {
      await prisma.emailLog.update({
        where: { id: logRecord.id },
        data: { status: 'FAILED', errorMessage: err?.message || 'SMTP send error' },
      });
    }
    return { sent: false, error: err?.message || 'SMTP send failed' };
  }
}
