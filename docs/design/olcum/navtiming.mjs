// Measures in-app (client-side) navigation: click sidebar link -> URL change -> skeleton gone -> network idle.
// Records the request chain per navigation (RSC payload vs /api calls) to expose cross-request waterfalls.
// Usage: node navtiming.mjs <baseUrl> <credsPath> <outJson> [rounds] [hoverMs]
// hoverMs: pointer rests on the link this long before the click (0 = click at once; ~300 is a typical real hover; link prefetch gets that head start).
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const [baseUrl, credsPath, outJson, roundsArg = '2', hoverArg = '0'] = process.argv.slice(2)
const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8')).accounts
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
const browser = await chromium.launch({ executablePath: exe, headless: true })
const out = []
const order = { admin: ['Görevler', 'Takvim', 'Puan Tablosu', 'Duyurular', 'Onaylar', 'Personel', 'Raporlar', 'Ana Sayfa'], user: ['Görevler', 'Takvim', 'Puan Tablosu', 'Duyurular', 'Ana Sayfa'] }
for (const [role, id] of [['admin', 'e2e-admin-gmim'], ['user', 'e2e-user-gmim']]) {
  const acc = creds.find((a) => a.id === id)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'tr-TR' })
  const page = await ctx.newPage()
  await page.goto(baseUrl + '/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(async (b) => fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }), { email: acc.email, password: acc.password, department: acc.department })
  // cold first load
  let t0 = Date.now()
  await page.goto(baseUrl + '/dashboard', { waitUntil: 'commit' })
  await page.waitForSelector('main h1', { timeout: 20000 })
  await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], [data-slot="skeleton"]'), null, { timeout: 20000 })
  out.push({ role, kind: 'cold-load', target: '/dashboard', contentMs: Date.now() - t0 })
  await page.waitForLoadState('networkidle')
  for (let round = 1; round <= Number(roundsArg); round++) {
    for (const label of order[role]) {
      const reqs = []
      const onReq = (r) => { const u = r.url(); if (u.startsWith(baseUrl) && (u.includes('/api/') || r.headers()['rsc'] || u.includes('_rsc='))) reqs.push({ u: u.replace(baseUrl, '').slice(0, 80), s: Date.now() }) }
      const onRes = (r) => { const x = reqs.find((q) => q.u === r.url().replace(baseUrl, '').slice(0, 80) && !q.e); if (x) x.e = Date.now() }
      page.on('request', onReq); page.on('response', onRes)
      const link = page.locator('aside nav a, nav[aria-label] a').filter({ hasText: label }).first()
      if (Number(hoverArg) > 0) { await link.hover(); await page.waitForTimeout(Number(hoverArg)) }
      t0 = Date.now()
      await link.click()
      await page.waitForFunction((l) => document.querySelector('main h1')?.textContent?.includes(l === 'Ana Sayfa' ? 'Merhaba' : l.split(' ')[0]), label, { timeout: 20000 }).catch(() => {})
      const tH1 = Date.now()
      await page.waitForFunction(() => !document.querySelector('[aria-busy="true"], [data-slot="skeleton"]'), null, { timeout: 20000 }).catch(() => {})
      const tContent = Date.now()
      await page.waitForLoadState('networkidle').catch(() => {})
      page.off('request', onReq); page.off('response', onRes)
      out.push({ role, kind: round === 1 ? 'nav-first' : 'nav-revisit', target: label, headingMs: tH1 - t0, contentMs: tContent - t0,
        chain: reqs.map((q) => `${q.u.includes('_rsc') || !q.u.includes('/api/') ? 'RSC' : q.u.split('?')[0]} ${q.s - t0}→${q.e ? q.e - t0 : '?'}`) })
      console.log(role, round, label, 'h1', tH1 - t0, 'content', tContent - t0)
    }
  }
  await ctx.close()
}
await browser.close()
fs.writeFileSync(outJson, JSON.stringify(out, null, 1))
