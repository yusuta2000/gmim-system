import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const sendMail = vi.fn()
vi.mock('nodemailer', () => ({ default: { createTransport: vi.fn(() => ({ sendMail })) } }))

import { sendEmail } from './email'

describe('sendEmail', () => {
  beforeEach(() => {
    sendMail.mockReset()
    vi.stubEnv('GMAIL_USER', 'portal@example.com')
    vi.stubEnv('GMAIL_APP_PASSWORD', 'test-app-password')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('sends to the given recipients with the portal link appended', async () => {
    await sendEmail(['a@example.com', ''], 'Konu', 'Mesaj')

    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: ['a@example.com'],
      subject: 'Konu',
      text: expect.stringContaining('https://itudfportal.vercel.app'),
    }))
  })

  it('appends the record address under the portal link when a link is given', async () => {
    await sendEmail('a@example.com', 'Konu', 'Mesaj', { link: '/tasks/task-1?department=GMIM' })

    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      text: expect.stringContaining('Portal: https://itudfportal.vercel.app/tasks/task-1?department=GMIM'),
    }))
  })

  it('names the record link with its own label when one is given', async () => {
    await sendEmail('a@example.com', 'Konu', 'Mesaj', { link: '/tasks/task-1', linkLabel: 'Görevi aç' })

    const text = sendMail.mock.calls[0][0].text as string
    expect(text).toContain('Görevi aç: https://itudfportal.vercel.app/tasks/task-1')
    expect(text).not.toContain('Portal:')
  })

  it('uses PORTAL_URL from the environment when set', async () => {
    vi.stubEnv('PORTAL_URL', 'https://itudfportal-staging.vercel.app/')
    await sendEmail('a@example.com', 'Konu', 'Mesaj', { link: '/tasks/task-1' })

    const text = sendMail.mock.calls[0][0].text as string
    expect(text).toContain('Portal: https://itudfportal-staging.vercel.app/tasks/task-1')
    expect(text).not.toContain('vercel.app//')
  })

  it.each([['foo'], [' '], ['ftp://x.test']])('falls back to the live address when PORTAL_URL is %j', async (value) => {
    vi.stubEnv('PORTAL_URL', value)
    await sendEmail('a@example.com', 'Konu', 'Mesaj', { link: '/tasks/task-1' })

    expect(sendMail.mock.calls[0][0].text).toContain('Portal: https://itudfportal.vercel.app/tasks/task-1')
  })

  it('keeps only the origin of PORTAL_URL', async () => {
    vi.stubEnv('PORTAL_URL', 'https://x.test/path?q=1')
    await sendEmail('a@example.com', 'Konu', 'Mesaj', { link: '/tasks/task-1' })

    expect(sendMail.mock.calls[0][0].text).toContain('Portal: https://x.test/tasks/task-1')
  })

  it('hides recipients from each other in bcc mode and logs the send', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    await sendEmail(['a@example.com', 'b@example.com'], 'Konu', 'Mesaj', { bcc: true })

    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'portal@example.com',
      bcc: ['a@example.com', 'b@example.com'],
    }))
    expect(info).toHaveBeenCalledWith(expect.stringContaining('Konu'))
  })

  it('logs the recipient count and subject, not the addresses', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    await sendEmail(['a@example.com', 'b@example.com'], 'Konu', 'Mesaj')

    const logged = info.mock.calls.flat().join(' ')
    expect(logged).toContain('2')
    expect(logged).toContain('Konu')
    expect(logged).not.toContain('@')
  })

  it('does nothing when mail credentials are not configured', async () => {
    vi.stubEnv('GMAIL_APP_PASSWORD', '')
    await sendEmail('a@example.com', 'Konu', 'Mesaj')
    expect(sendMail).not.toHaveBeenCalled()
  })

  it('never throws when sending fails', async () => {
    sendMail.mockRejectedValue(new Error('smtp down'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(sendEmail('a@example.com', 'Konu', 'Mesaj')).resolves.toBeUndefined()
  })
})
