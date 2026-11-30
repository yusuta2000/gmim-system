import nodemailer from 'nodemailer'

const DEFAULT_PORTAL_URL = 'https://itudfportal.vercel.app'

const portalUrl = () => (process.env.PORTAL_URL || DEFAULT_PORTAL_URL).replace(/\/+$/, '')

// Best-effort notification mail: a missing config or SMTP failure must never break the calling request.
// bcc: one mail to many people without showing them each other's addresses.
// link: a site path from recordHref (id and department only, no names or points); the mail footer opens that record.
export async function sendEmail(to: string | string[], subject: string, text: string, options: { bcc?: boolean; link?: string } = {}) {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean)
  if (!user || !pass || recipients.length === 0) return

  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }).sendMail({
      from: `İTÜ DF Ar.Gör Portalı <${user}>`,
      ...(options.bcc ? { to: user, bcc: recipients } : { to: recipients }),
      subject,
      text: `${text}\n\nPortal: ${portalUrl()}${options.link ?? ''}`,
    })
    console.info(`E-posta gönderildi: ${recipients.join(', ')} · ${subject}`)
  } catch (error) {
    console.error('E-posta gönderilemedi:', error)
  }
}
