// break-ui (analysis only): mutate API JSON at the network boundary, never the component.
// Usage: node breakui.mjs <baseUrl> <credsPath> <outDir>
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const [baseUrl, credsPath, outDir] = process.argv.slice(2)
const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8')).accounts
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
fs.mkdirSync(outDir, { recursive: true })

const names = ['Muhammed Mustafa Abdurrahmanoğulları', 'Ayşegül Büyükkarakurt-Çelikkanat', 'Ali Su', 'Şebnem Ölçüoğlu', 'İ. Ç.']
const desc = [
  '2026-2027 Güz Dönemi GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı (iki şube, 143 öğrenci, Tuzla Kampüsü B-204)',
  'Laboratuvar',
  'Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması — https://ninova.itu.edu.tr/tr/dersler/denizcilik-fakultesi/12345/gem-312e/duyurular?filtre=tumu',
]
const email = 'muhammed.mustafa.abdurrahmanogullari@itudf.test'
let i = 0
function mutate(v, key) {
  if (Array.isArray(v)) return v.map((x) => mutate(x, key))
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = mutate(x, k); return o }
  if (typeof v !== 'string') return v
  const k = (key || '').toLowerCase()
  if (k === 'email') return email
  if (k === 'name' || k.endsWith('name') && !k.includes('duty')) return names[i++ % names.length]
  if (k === 'description' || k === 'title' || k === 'dutyname') return desc[i++ % desc.length]
  if (k === 'content' || k === 'notes') return desc[0] + ' ' + desc[2]
  if (k === 'coursecode') return 'GEM 312E/GEM 314E (Ortak)'
  return v
}
function empty(v) {
  if (Array.isArray(v)) return []
  if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) o[k] = Array.isArray(x) ? [] : (x && typeof x === 'object' ? empty(x) : x); return o }
  return v
}

const routes = [['ana-sayfa', '/dashboard'], ['gorevler', '/tasks'], ['takvim', '/calendar'], ['puan-tablosu', '/points'], ['duyurular', '/announcements'], ['personel', '/people'], ['onaylar', '/management/approvals']]
const browser = await chromium.launch({ executablePath: exe, headless: true })
const acc = creds.find((a) => a.id === 'e2e-admin-gmim')
for (const mode of ['worst', 'empty']) {
  for (const [wName, vp] of [['390', { width: 390, height: 844 }], ['1440', { width: 1440, height: 900 }]]) {
    const ctx = await browser.newContext({ viewport: vp, locale: 'tr-TR' })
    const page = await ctx.newPage()
    await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded' })
    const st = await page.evaluate(async (b) => (await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).status, { email: acc.email, password: acc.password, department: acc.department })
    if (st !== 200) throw new Error('login ' + st)
    await page.route('**/api/**', async (route) => {
      const req = route.request()
      if (req.method() !== 'GET' || /notifications|session|me\b/.test(req.url())) return route.continue()
      const res = await route.fetch()
      let body
      try { body = await res.json() } catch { return route.fulfill({ response: res }) }
      i = 0
      return route.fulfill({ response: res, json: mode === 'worst' ? mutate(body) : empty(body) })
    })
    for (const [name, r] of routes) {
      await page.goto(baseUrl + r, { waitUntil: 'networkidle' }).catch(() => {})
      await page.waitForTimeout(500)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      const f = `break-${mode}-${name}-${wName}.png`
      await page.screenshot({ path: `${outDir}/${f}`, fullPage: true })
      console.log(mode, wName, name, 'overflow', overflow)
    }
    await ctx.close()
  }
}
await browser.close()
