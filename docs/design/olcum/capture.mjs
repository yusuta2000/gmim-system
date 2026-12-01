// Usage: bun capture.mjs <baseUrl> <credsPath> <outDir> <tag>
// Captures every main screen for admin + user at 1440 and 390, with timings, API waterfall and axe.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const [baseUrl, credsPath, outDir, tag = 'dev'] = process.argv.slice(2)
const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8')).accounts
const axeSrc = fs.readFileSync(new URL('./node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
fs.mkdirSync(outDir, { recursive: true })

const routes = [
  ['ana-sayfa', '/dashboard'], ['gorevler', '/tasks'], ['takvim', '/calendar'], ['puan-tablosu', '/points'],
  ['duyurular', '/announcements'], ['onaylar', '/management/approvals'], ['personel', '/people'], ['raporlar', '/management/reports'],
]
const roles = [['admin', 'e2e-admin-gmim'], ['user', 'e2e-user-gmim']]
const widths = [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844 }]]
const results = []

const browser = await chromium.launch({ executablePath: exe, headless: true })

async function settle(page) {
  const t0 = Date.now()
  // content-ready = no skeleton/pulse/spinner/"yükleniyor" visible, sampled every 50ms (max 20s)
  let ready = null
  while (Date.now() - t0 < 20000) {
    const busy = await page.evaluate(() => {
      const sel = '[data-slot="skeleton"], .animate-pulse, .animate-spin, [aria-busy="true"]'
      const vis = [...document.querySelectorAll(sel)].some((el) => el.getClientRects().length)
      const txt = /yükleniyor/i.test(document.body?.innerText ?? '')
      return vis || txt
    }).catch(() => true)
    if (!busy) { ready = Date.now(); break }
    await page.waitForTimeout(50)
  }
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  return ready
}

// login screens (logged out)
for (const [wName, vp] of widths) {
  const ctx = await browser.newContext({ viewport: vp, locale: 'tr-TR' })
  const page = await ctx.newPage()
  await page.goto(baseUrl + '/', { waitUntil: 'networkidle' })
  await page.screenshot({ path: `${outDir}/giris-bolum-${wName}.png`, fullPage: true })
  await page.locator('button[data-department="GMIM"]').click()
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${outDir}/giris-form-${wName}.png`, fullPage: true })
  await ctx.close()
}

for (const [role, id] of roles) {
  const acc = creds.find((a) => a.id === id)
  for (const [wName, vp] of widths) {
    const ctx = await browser.newContext({ viewport: vp, locale: 'tr-TR', deviceScaleFactor: wName === '390' ? 2 : 1 })
    const page = await ctx.newPage()
    await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded' })
    const status = await page.evaluate(async (b) => (await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).status, { email: acc.email, password: acc.password, department: acc.department })
    if (status !== 200) throw new Error(`login failed for ${id}: ${status}`)
    await page.addInitScript(() => { try { localStorage.setItem('gmim_selected_dept', 'GMIM') } catch {} })
    for (const [name, route] of routes) {
      const api = []
      const onReq = (req) => { if (req.url().includes('/api/')) api.push({ url: req.url().replace(baseUrl, ''), method: req.method(), start: Date.now() }) }
      const onRes = async (res) => { const r = api.find((x) => x.url === res.url().replace(baseUrl, '') && !x.end); if (r) { r.end = Date.now(); r.status = res.status(); try { r.bytes = (await res.body()).length } catch {} } }
      page.on('request', onReq); page.on('response', onRes)
      const t0 = Date.now()
      await page.goto(baseUrl + route, { waitUntil: 'commit' })
      await page.waitForLoadState('domcontentloaded')
      const tDom = Date.now()
      const tReady = await settle(page)
      const tIdle = Date.now()
      page.off('request', onReq); page.off('response', onRes)
      const finalUrl = page.url().replace(baseUrl, '')
      const file = `${name}-${role}-${wName}.png`
      await page.screenshot({ path: `${outDir}/${file}`, fullPage: true })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      let axe = null
      if (wName === '1440' || name === 'ana-sayfa' || name === 'gorevler') {
        await page.addScriptTag({ content: axeSrc })
        axe = await page.evaluate(async () => {
          const r = await window.axe.run(document, { resultTypes: ['violations'] })
          return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, sample: v.nodes.slice(0, 2).map((n) => n.target.join(' ')) }))
        })
      }
      results.push({ tag, role, width: wName, screen: name, route, finalUrl, file, domMs: tDom - t0, readyMs: tReady ? tReady - t0 : null, idleMs: tIdle - t0, overflowPx: overflow,
        api: api.map((a) => ({ url: a.url, method: a.method, status: a.status, startMs: a.start - t0, durMs: a.end ? a.end - a.start : null, bytes: a.bytes })), axe })
      console.log(tag, role, wName, name, 'ready', tReady ? tReady - t0 : 'timeout', 'api', api.length, 'overflow', overflow)
    }
    await ctx.close()
  }
}
await browser.close()
fs.writeFileSync(`${outDir}/../metrics-${tag}.json`, JSON.stringify(results, null, 2))
