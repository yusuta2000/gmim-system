import nodemailer from 'nodemailer'

const DEFAULT_PORTAL_URL = 'https://itudfportal.vercel.app'

// Only an http(s) origin is accepted; empty or malformed values fall back to the live address.
function portalUrl() {
  try {
    const url = new URL((process.env.PORTAL_URL ?? '').trim())
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.origin
  } catch {}
  return DEFAULT_PORTAL_URL
}

// Best-effort notification mail: a missing config or SMTP failure must never break the calling request.
// bcc: one mail to many people without showing them each other's addresses.
// link: a site path from recordHref (id and department only, no names or points); the mail footer opens that record.
// linkLabel: the footer's words before the address ("Görevi aç"); "Portal" when not given.
export async function sendEmail(to: string | string[], subject: string, text: string, options: { bcc?: boolean; link?: string; linkLabel?: string } = {}) {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD
  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean)
  if (!user || !pass || recipients.length === 0) return

  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }).sendMail({
      from: `İTÜ DF Ar.Gör Portalı <${user}>`,
      ...(options.bcc ? { to: user, bcc: recipients } : { to: recipients }),
      subject,
      text: `${text}\n\n${options.linkLabel ?? 'Portal'}: ${portalUrl()}${options.link ?? ''}`,
    })
    console.info(`E-posta gönderildi: ${recipients.length} alıcı · ${subject}`)
  } catch (error) {
    console.error('E-posta gönderilemedi:', error)
  }
}
