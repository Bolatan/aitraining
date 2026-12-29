import nodemailer from 'nodemailer';
import type SMTPTransport from 'nodemailer/lib/smtp-transport';

/** SMTP configuration is server-side only. Never expose auth details to clients. */
export function getSmtpConfig(env: NodeJS.ProcessEnv = process.env) {
  const host = env.SMTP_HOST?.trim();
  const port = Number(env.SMTP_PORT?.trim() || '587');
  const user = env.SMTP_USER?.trim();
  const pass = env.SMTP_PASS || env.SMTP_PASSWORD;
  const from = (env.EMAIL_FROM || env.SMTP_FROM)?.trim();
  const secureValue = env.SMTP_SECURE?.trim().toLowerCase();
  if (!host || !user || !pass || !from || /[\r\n]/.test(from) ||
      !Number.isInteger(port) || port < 1 || port > 65535 ||
      (secureValue !== undefined && secureValue !== '' && secureValue !== 'true' && secureValue !== 'false')) return null;
  const secure = secureValue ? secureValue === 'true' : port === 465;
  const options: SMTPTransport.Options = {
    host, port, secure, requireTLS: !secure,
    auth: { user, pass },
    tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
    disableFileAccess: true, disableUrlAccess: true,
  };
  return { from, options };
}

export function smtpConfigured(env: NodeJS.ProcessEnv = process.env) {
  return getSmtpConfig(env) !== null;
}

export async function sendSmtpEmail(config: NonNullable<ReturnType<typeof getSmtpConfig>>, to: string, subject: string, text: string, messageId?: string) {
  const transport = nodemailer.createTransport(config.options);
  try {
    const result = await transport.sendMail({ from: config.from, to, subject, text, ...(messageId ? { messageId } : {}) });
    if (!result.accepted?.length || result.rejected?.length) throw new Error('SMTP recipient not accepted.');
  } finally {
    transport.close();
  }
}
