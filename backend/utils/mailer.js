import nodemailer from 'nodemailer';

export const emailEnabled = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transport;
const getTransport = () => {
  if (!transport) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port, secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transport;
};

// Safe fallback: with no SMTP settings, print the email to the terminal instead of failing
export async function sendMail({ to, subject, text, html }) {
  if (!emailEnabled()) {
    console.log(`\n[EMAIL not configured - would have sent]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return { sent: false };
  }
  await getTransport().sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text, html });
  return { sent: true };
}