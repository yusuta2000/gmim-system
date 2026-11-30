import { chromium } from 'playwright-core'
import path from 'node:path'
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
const b = await chromium.launch({ executablePath: exe }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto('http://localhost:3002/', { waitUntil: 'networkidle' })
await p.locator('button[data-department="GMIM"]').click()
await p.fill('#login-email', 'olmayan-kisi@itudf.test'); await p.fill('#login-password', 'yanlis-deneme')
const resp = p.waitForResponse((r) => r.url().includes('/api/login'))
await p.click('button[type=submit]'); const r = await resp; await p.waitForTimeout(1500)
console.log('login status', r.status())
console.log(JSON.stringify(await p.evaluate(() => ({ sonner: !!document.querySelector('[data-sonner-toaster]'), radixToastText: [...document.querySelectorAll('li[role=status], [data-state=open][role=status]')].map((e) => e.textContent).join('|'), anyErrorText: /hatal|geçersiz|bulunamad/i.test(document.body.innerText), bodyHasForm: !!document.querySelector('#login-email') }))))
await p.screenshot({ path: process.argv[2] }); await b.close()
