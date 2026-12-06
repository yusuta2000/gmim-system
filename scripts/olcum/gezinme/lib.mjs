// Gezinme yürüyüşünün ortak parçası: yollar, tarayıcı, giriş. Runbook: docs/runbooks/gezinme-yuruyusu.md
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'

export const HERE = path.dirname(new URL(import.meta.url).pathname)
export const ROOT = path.resolve(HERE, '../../..')
// Çıktı: local-artifacts/olcum/gezinme/<tarih>/ (gitignored). OLCUM_CIKTI başka bir klasör verir.
export const OUT = process.env.OLCUM_CIKTI ?? path.join(ROOT, 'local-artifacts/olcum/gezinme', new Date().toISOString().slice(0, 10))
fs.mkdirSync(OUT, { recursive: true })

export const BASE = process.env.BASE ?? 'http://localhost:3002'
// Giriş bilgileri yalnız koddan okunur; içerik hiçbir çıktıya yazılmaz.
let accs
export const acc = (id) => (accs ??= JSON.parse(fs.readFileSync(path.join(ROOT, 'local-e2e-credentials.json'), 'utf8')).accounts).find((a) => a.id === id)
// Playwright repo bağımlılığı değil: yerel araç klasöründen yüklenir (OLCUM_ARACLARI ile başka bir klasör).
export async function launch() {
  const tools = process.env.OLCUM_ARACLARI ?? path.join(ROOT, 'local-artifacts/olcum-araclari')
  const { chromium } = createRequire(path.join(tools, 'package.json'))('playwright-core')
  const cache = path.join(process.env.HOME, 'Library/Caches/ms-playwright')
  const dir = fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))[0]
  const exe = path.join(cache, dir, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
  return chromium.launch({ executablePath: exe, headless: true })
}
export async function login(browser, id, mobile) {
  const a = acc(id)
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
  const s = await page.evaluate(async (b) => (await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).status, { email: a.email, password: a.password, department: a.department })
  if (s !== 200) throw new Error('login ' + s)
  return page
}
export async function settle(page, ms = 600) {
  const t0 = Date.now()
  while (Date.now() - t0 < 15000) {
    const busy = await page.evaluate(() => [...document.querySelectorAll('[aria-busy="true"], .animate-pulse')].some((el) => el.getClientRects().length)).catch(() => true)
    if (!busy) break
    await page.waitForTimeout(200)
  }
  await page.waitForTimeout(ms)
}
export const userEmail = () => acc('e2e-user-gmim').email
