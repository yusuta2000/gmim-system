// Telefon/masaüstü ölçümü: M1-M16, T24, T25 ve masaüstü 1440 önce/sonra (spec 2026-12-01-telefon-masaustu-duzeltme-spec.md §4).
// Kurulum (ekran.mjs ile aynı): betik, playwright-core'u yanındaki node_modules'tan çözer; repo bağımlılığı değildir.
//
//   mkdir -p local-artifacts/olcum-araclari
//   [ -f local-artifacts/olcum-araclari/package.json ] || echo '{"private":true}' > local-artifacts/olcum-araclari/package.json
//   [ -d local-artifacts/olcum-araclari/node_modules/playwright-core ] || (cd local-artifacts/olcum-araclari && bun add playwright-core@1.57.0)
//   cp docs/design/olcum/telefon-masaustu.mjs local-artifacts/olcum-araclari/
//
// Kullanım (dev sunucu `bunx next dev --webpack -p 3000`, staging verisi; STAGING'E YAZMA YOK):
//
//   bun local-artifacts/olcum-araclari/telefon-masaustu.mjs --base http://localhost:3000 --creds local-e2e-credentials.json \
//     --out local-artifacts/olcum/telefon-masaustu-sonra [--only M1,M2,M5,T25] [--base2 http://localhost:3001]
//
// --only: virgülle bölümler (varsayılan hepsi): M1 M2 M3 M3week M4 M5 M6 M7 M8 M10 M11 M12 M13 M14 M15 M16 T24T25 TASARIM D1440.
// --base2: yalnız D1440 için, değişiklikten önceki kodu servis eden ikinci sunucu (önce/sonra karşılaştırma).
// Çıktı: <out>/olcum.json (bölümler birleştirilir) ve <out>/*.png. Parola ve e-posta hiçbir çıktıya yazılmaz.
// Form gönderilmez; gerekirse PATCH/POST `page.route` ile taklit edilir (T24T25, M1 çıkış) ve ağa çıkmaz.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']] : acc), []),
)
const need = (k) => { if (!args[k]) { console.error(`Eksik argüman: --${k}`); process.exit(2) } return args[k] }
const base = need('base').replace(/\/$/, '')
const base2 = args.base2 ? args.base2.replace(/\/$/, '') : null
const creds = JSON.parse(fs.readFileSync(need('creds'), 'utf8')).accounts
const OUT = need('out').replace(/\/?$/, '/')
const only = args.only ? new Set(args.only.split(',')) : null
const want = (k) => !only || only.has(k)
fs.mkdirSync(OUT, { recursive: true })
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')

const ADMIN = 'e2e-admin-gmim'
const USER = 'e2e-user-gmim'
const DEKAN = 'e2e-dekan'
const PHONE = (w, h) => ({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'tr-TR' })
const TABLET = (w, h) => ({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 2, locale: 'tr-TR' })
const IPAD = TABLET(1180, 820)
const MOUSE = (w, h) => ({ viewport: { width: w, height: h }, locale: 'tr-TR' })
const idOf = (s) => String(s).replace(/[a-z0-9]{20,}|demo-[\w-]+/g, ':id')

const browser = await chromium.launch({ executablePath: exe, headless: true })
const jsonFile = OUT + 'olcum.json'
const out = fs.existsSync(jsonFile) ? JSON.parse(fs.readFileSync(jsonFile, 'utf8')) : {}
const initial = { ...out }
// Birden çok süreç aynı dosyaya yazabilir: yalnız bu süreçte değişen bölümler birleştirilir.
const flush = () => {
  const cur = fs.existsSync(jsonFile) ? JSON.parse(fs.readFileSync(jsonFile, 'utf8')) : {}
  for (const k of Object.keys(out)) if (out[k] !== initial[k]) cur[k] = out[k]
  fs.writeFileSync(jsonFile, JSON.stringify(cur, null, 2))
}
const log = (...a) => console.log(...a)
const shot = (page, name, o = {}) => page.screenshot({ path: OUT + name + '.png', ...o }).catch(() => {})

async function login(id, opts, b = base) {
  const acc = creds.find((x) => x.id === id)
  if (!acc) throw new Error('hesap yok ' + id)
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  await page.goto(b + '/', { waitUntil: 'domcontentloaded' })
  const st = await page.evaluate(async (body) => (await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).status, { email: acc.email, password: acc.password, department: acc.department })
  if (st !== 200) throw new Error('giriş ' + id + ' ' + st)
  await page.addInitScript((d) => { try { localStorage.setItem('gmim_selected_dept', d) } catch {} }, acc.department)
  page.__base = b
  // Dev sunucusu sayfayı yenilerken (derleme, hızlı yenileme) evaluate bağlamı kopabilir: üç kez dener.
  const ev = page.evaluate.bind(page)
  page.evaluate = async (...a) => {
    for (let i = 0; ; i++) {
      try { return await ev(...a) } catch (e) { if (i >= 3 || !/context was destroyed|navigation/i.test(String(e))) throw e; await page.waitForTimeout(1200); await page.waitForLoadState('domcontentloaded').catch(() => {}) }
    }
  }
  return { ctx, page, acc }
}
async function settle(page) {
  const t0 = Date.now()
  while (Date.now() - t0 < 20000) {
    const busy = await page.evaluate(() => [...document.querySelectorAll('[data-slot="skeleton"], .animate-pulse, .animate-spin, [aria-busy="true"]')].some((el) => el.getClientRects().length) || /yükleniyor/i.test(document.body?.innerText ?? '')).catch(() => true)
    if (!busy) break
    await page.waitForTimeout(80)
  }
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  await page.waitForTimeout(300)
}
async function go(page, route) {
  const b = page.__base ?? base
  for (let i = 0; i < 3; i++) {
    try { await page.goto(b + route, { waitUntil: 'commit' }); break } catch (e) { if (i === 2 || !/ERR_ABORTED|interrupted/.test(String(e))) throw e; await page.waitForTimeout(1500) }
  }
  await page.waitForLoadState('domcontentloaded'); await settle(page)
}
const api = (page, url) => page.evaluate(async (u) => { const r = await fetch(u); return { s: r.status, j: await r.json().catch(() => null) } }, url)
const press = async (loc, touch) => { if (touch) await loc.tap(); else await loc.click(); }
const openBtn = async (page, re, touch = true) => { const l = page.getByRole('button', { name: re }).first(); await press(l, touch).catch(() => l.click()); await page.waitForTimeout(500) }
const dialogOpen = (page) => page.waitForSelector('[role=dialog],[role=alertdialog]', { timeout: 8000 }).catch(() => null)

// ---- sayfa içi yardımcılar (page.evaluate'e düz metin olarak verilir) ----
const SCAN = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) !== 0 }
  const label = (el) => { let t = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || el.getAttribute('name') || el.getAttribute('type') || '').replace(/\s+/g, ' ').trim().slice(0, 36); if (t.includes('@')) t = '[e-posta]'; return t }
  const res = []
  for (const el of document.querySelectorAll('a, button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=menuitem], [role=checkbox], [role=switch]')) {
    if (!vis(el)) continue
    const r = el.getBoundingClientRect()
    const cs = getComputedStyle(el)
    res.push({ tag: el.tagName.toLowerCase(), label: label(el), w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, inline: cs.display === 'inline', skip: r.width <= 2 || r.height <= 2 || (el.getAttribute('href') === '#main-content') })
  }
  return res
}
const groupSmall = (els, lim) => { const g = {}; for (const e of els.filter((x) => !x.skip && (x.w < lim || x.h < lim))) { const k = `${e.tag}|${e.label}|${e.w}x${e.h}|${e.inline ? 'satir-ici' : 'blok'}`; g[k] = (g[k] || 0) + 1 } return g }
const SMALL_INPUTS = () => {
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' }
  return [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea')].filter(vis).map((el) => ({ tag: el.tagName.toLowerCase(), type: el.getAttribute('type') || '', label: (el.getAttribute('aria-label') || el.id || el.name || '').replace(/\s+/g, ' ').slice(0, 40), fs: parseFloat(getComputedStyle(el).fontSize) })).filter((x) => x.fs < 16)
}
const FIXED_SCAN = () => {
  const items = []
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el)
    if (!['fixed', 'sticky'].includes(cs.position)) continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height || cs.display === 'none' || cs.visibility === 'hidden') continue
    if (r.bottom < 0 || r.top > innerHeight || r.width < innerWidth * 0.5) continue
    if (el.matches('[data-part=scrim],[role=dialog],[role=alertdialog],[data-sonner-toaster],[data-sonner-toast]') || el.closest('[role=dialog],[role=alertdialog],[data-sonner-toaster]')) continue
    items.push({ part: el.getAttribute('data-part') || el.tagName.toLowerCase(), pos: cs.position, top: Math.round(r.top), h: Math.round(r.height), bottomFixed: r.bottom > innerHeight - 4 })
  }
  return { ih: innerHeight, items }
}
const CLIPPED = () => [...document.querySelectorAll('main *')].filter((el) => { const cs = getComputedStyle(el); return cs.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 0.5 && el.getBoundingClientRect().width }).length
const OVERFLOW = () => {
  const main = document.querySelector('main'); const de = document.documentElement
  const offenders = []
  if (de.scrollWidth > de.clientWidth) for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.right > de.clientWidth + 1 && r.width > 0) { offenders.push((el.tagName.toLowerCase() + '.' + String(el.className).split(' ').slice(0, 2).join('.')).slice(0, 60) + ':' + Math.round(r.right)); if (offenders.length >= 3) break } }
  return { html: de.scrollWidth - de.clientWidth, body: document.body.scrollWidth - document.body.clientWidth, main: main ? main.scrollWidth - main.clientWidth : null, offenders }
}
const rectOf = (el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height) } }

try {
  // ids (yalnız okuma)
  const probe = await login(ADMIN, MOUSE(1440, 900))
  const tl = (await api(probe.page, '/api/tasks?department=GMIM')).j?.items ?? []
  const tid = tl[0]?.id
  const pid = tl[0]?.assistantId
  const pend = (await api(probe.page, '/api/tasks?department=GMIM&status=pending')).j?.items?.[0]?.id ?? tid
  await probe.ctx.close()
  const ut = (await (async () => { const u = await login(USER, MOUSE(1440, 900)); const r = (await api(u.page, '/api/tasks')).j?.items ?? []; await u.ctx.close(); return r })())
  const assigned = ut.filter((x) => x.status === 'assigned')

  // ================= M1 çıkışa ulaşma =================
  if (want('M1')) {
    out.M1 = []
    for (const [w, h] of [[390, 844], [360, 640], [320, 568]]) {
      for (const id of [USER, ADMIN, DEKAN]) {
        const { ctx, page } = await login(id, PHONE(w, h))
        let logoutCalls = 0
        await page.route('**/api/logout', (route) => { logoutCalls++; return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }) })
        await go(page, '/dashboard')
        await page.locator('button[aria-label^="Hesabım"]').first().tap()
        await dialogOpen(page); await page.waitForTimeout(500)
        const m = await page.evaluate(() => {
          const d = document.querySelector('[data-part=decision-dialog]')
          const btn = [...(d?.querySelectorAll('button, a') ?? [])].find((x) => /çıkış yap/i.test(x.innerText))
          const body = d?.querySelector('[data-part=dialog-body]')
          const rows = [...(d?.querySelectorAll('[data-part=account-row]') ?? [])].map((x) => x.innerText.trim())
          if (!btn) return { found: false, rows }
          const r = btn.getBoundingClientRect(); const br = body.getBoundingClientRect()
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          return { found: true, rows, top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), innerHeight, bodyScrollTop: body.scrollTop, bodyScrollable: body.scrollHeight > body.clientHeight + 1, insideBody: r.top >= br.top - 0.5 && r.bottom <= br.bottom + 0.5, inFirstScreen: r.bottom <= innerHeight, hitIsButton: hit === btn || btn.contains(hit) }
        })
        await shot(page, `M1-${id.replace('e2e-', '')}-${w}x${h}`)
        let taps = 1
        if (m.found) { await page.getByRole('button', { name: 'Çıkış yap' }).tap(); taps = 2; await page.waitForTimeout(500) }
        const row = { account: id, vp: `${w}x${h}`, ...m, taps, logoutCalled: logoutCalls === 1, pass: m.found && m.inFirstScreen && m.insideBody && m.hitIsButton && !m.bodyScrollTop && taps <= 2 && logoutCalls === 1 }
        out.M1.push(row); log('M1', id, `${w}x${h}`, 'top', m.top, 'bottom', m.bottom, 'ilk ekranda', m.inFirstScreen, 'dokunuş', taps, 'logout', logoutCalls, row.pass ? 'GEÇTİ' : 'KALDI')
        await ctx.close()
      }
    }
    flush()
  }

  // ================= M2 dokunma hedefi =================
  if (want('M2')) {
    out.M2 = []
    const routes = ['/dashboard', '/tasks', '/points', '/people', '/management/approvals', '/announcements', '/calendar', '/more', '/account']
    for (const [pn, opts] of [['telefon390', PHONE(390, 844)], ['ipad1180', IPAD]]) {
      for (const id of [USER, ADMIN]) {
        const { ctx, page } = await login(id, opts)
        await go(page, '/dashboard')
        const items = id === USER ? ut : tl
        const list = [...routes, ...(items[0] ? [`/tasks/${items[0].id}`] : []), '/calendar#hafta']
        for (const r of list) {
          if (r === '/calendar#hafta') { await go(page, '/calendar'); const b = page.getByRole('button', { name: 'Hafta', exact: true }); if (!(await b.count())) continue; await b.first().tap().catch(() => b.first().click()); await page.waitForTimeout(500) } else await go(page, r)
          const els = await page.evaluate(SCAN)
          const lt44 = els.filter((e) => !e.skip && (e.w < 44 || e.h < 44))
          const lt24 = els.filter((e) => !e.skip && (e.w < 24 || e.h < 24))
          out.M2.push({ profile: pn, account: id, route: idOf(r), finalPath: idOf(new URL(page.url()).pathname), total: els.length, lt44: lt44.length, lt44Block: lt44.filter((e) => !e.inline).length, lt44Inline: lt44.filter((e) => e.inline).length, lt24: lt24.length, groups: groupSmall(els, 44) })
          log('M2', pn, id, idOf(r).slice(0, 24), '<44 blok', lt44.filter((e) => !e.inline).length, 'satır-içi', lt44.filter((e) => e.inline).length, '<24', lt24.length)
        }
        await ctx.close()
      }
    }
    flush()
  }

  // ================= M3 yatay taşma =================
  if (want('M3')) {
    out.M3 = []
    const widths = [320, 360, 390, 768, 1024, 1440]
    const H = { 320: 568, 360: 640, 390: 844, 768: 1024, 1024: 768, 1440: 900 }
    const plan = [
      [ADMIN, ['/dashboard', '/tasks', '/points', '/people', '/management/approvals', '/announcements', '/calendar', '/more', '/account', '/management/reports', '/management/import', '/management/periods', '/management/categories', '/management/absence', '/__REC__']],
      [USER, ['/dashboard', '/tasks', '/points', '/announcements', '/calendar', '/account', '/__REC__']],
      [DEKAN, ['/dashboard', '/tasks', '/points', '/calendar']],
    ]
    for (const w of widths) {
      for (const [id, routes] of plan) {
        const { ctx, page } = await login(id, w <= 390 ? PHONE(w, H[w]) : MOUSE(w, H[w]))
        const rid = (id === USER ? ut : tl)[0]?.id
        for (let r of routes) {
          if (r === '/__REC__') { if (!rid) continue; r = '/tasks/' + rid }
          await go(page, r)
          const x = await page.evaluate(OVERFLOW)
          out.M3.push({ account: id, width: w, route: idOf(r), finalPath: idOf(new URL(page.url()).pathname), ...x })
          if (x.html || x.body || x.main) log('TAŞMA', id, w, r.slice(0, 24), JSON.stringify(x))
        }
        await ctx.close()
      }
      log('M3 genişlik bitti', w)
    }
    flush()
  }

  // ================= M3week: Takvim hafta görünümü dokunmatikte (Hafta yalnız ≥1024 px masaüstü yerleşiminde var) =================
  if (want('M3week')) {
    // Yarım saat 44 px, sayfa taşması 0 (içte yatay kaydırma serbest).
    out.M3week = []
    for (const [pn, opts] of [['1024-dokunmatik', TABLET(1024, 768)], ['1180-dokunmatik', IPAD], ['1366-dokunmatik', TABLET(1366, 1024)]]) {
      for (const id of [ADMIN, USER]) {
        const { ctx, page } = await login(id, opts)
        await go(page, '/calendar')
        const b = page.getByRole('button', { name: 'Hafta', exact: true }).first()
        await b.tap().catch(() => b.click()); await page.waitForTimeout(600)
        const x = await page.evaluate(() => {
          const col = document.querySelector('[data-week-day]')
          const grid = col?.parentElement
          const hourPx = col ? parseFloat(getComputedStyle(col).backgroundSize.split(' ')[1]) : null
          const ov = (() => { const de = document.documentElement; const main = document.querySelector('main'); return { html: de.scrollWidth - de.clientWidth, body: document.body.scrollWidth - document.body.clientWidth, main: main ? main.scrollWidth - main.clientWidth : null } })()
          const blocks = [...document.querySelectorAll('[data-week-day] button, [data-week-day] a')].map((e) => Math.round(e.getBoundingClientRect().height))
          return { weekShown: !!col, hourPx, halfHourPx: hourPx ? hourPx / 2 : null, gridScrollsInside: grid ? grid.scrollWidth > grid.clientWidth + 1 : null, gridClientW: grid ? grid.clientWidth : null, gridScrollW: grid ? grid.scrollWidth : null, ...ov, minBlockH: blocks.length ? Math.min(...blocks) : null, blocks: blocks.length }
        })
        const row = { profile: pn, account: id, ...x, pass: x.weekShown && x.html === 0 && x.body === 0 && x.main === 0 && (x.halfHourPx ?? 0) >= 44 }
        out.M3week.push(row); log('M3 hafta', pn, id, JSON.stringify(x), row.pass ? 'GEÇTİ' : 'KALDI')
        await shot(page, `M3-hafta-${pn}-${id.replace('e2e-', '')}`)
        await ctx.close()
      }
    }
    flush()
  }

  // ================= M4 yatay telefon (güvenli alan payı: iPhone yatay ana gösterge 21 px) =================
  if (want('M4')) {
    out.M4 = []
    const SAFE_BOTTOM = 21
    for (const [w, h] of [[667, 375], [844, 390]]) {
      const { ctx, page } = await login(ADMIN, PHONE(w, h))
      for (const r of ['/tasks', '/dashboard', pend ? '/tasks/' + pend : null].filter(Boolean)) {
        await go(page, r)
        const f = await page.evaluate(FIXED_SCAN)
        const sum = f.items.reduce((a, x) => a + x.h, 0)
        const bottoms = f.items.filter((x) => x.bottomFixed)
        const pct = +(sum / f.ih * 100).toFixed(1)
        const withSafe = +((sum + SAFE_BOTTOM) / f.ih * 100).toFixed(1)
        const row = { vp: `${w}x${h}`, route: idOf(r), fixed: f.items, sumPx: sum, ratioPct: pct, safeBottomAssumedPx: SAFE_BOTTOM, ratioWithSafePct: withSafe, fixedBottomSurfaces: bottoms.length }
        out.M4.push(row)
        log('M4', w, h, idOf(r).slice(0, 16), sum, pct + '%', 'güvenli alanla', withSafe + '%', 'alt yüzey', bottoms.length, JSON.stringify(f.items.map((x) => x.part + ':' + x.h)))
        await shot(page, `M4-${w}x${h}-${idOf(r).replace(/[^a-z]/g, '').slice(0, 12)}`)
      }
      await ctx.close()
    }
    flush()
  }

  // ================= M5 klavye (Android benzetimi 844 -> 508) =================
  if (want('M5')) {
    out.M5 = []
    const cases = [
      [ADMIN, 'Onaylar puan girdisi', async (page) => { await go(page, '/management/approvals'); const i = page.locator('input[type=number]').first(); if (!(await i.count())) return null; await i.scrollIntoViewIfNeeded(); return i }],
      [USER, 'Görev bildir (ilk alan)', async (page) => { await go(page, '/tasks'); await openBtn(page, /Görev bildir/); return page.locator('[role=dialog] textarea, [role=dialog] input:not([type=hidden])').first() }],
      [USER, 'Görev bildir (son alan)', async (page) => { await go(page, '/tasks'); await openBtn(page, /Görev bildir/); return page.locator('[role=dialog] textarea, [role=dialog] input:not([type=hidden])').last() }],
      [ADMIN, 'Görev oluştur (son alan)', async (page) => { await go(page, '/tasks'); await openBtn(page, /Görev oluştur/); return page.locator('[role=dialog] textarea, [role=dialog] input:not([type=hidden])').last() }],
      [USER, 'Reddet gerekçe sayfası', async (page) => { for (const c of assigned) { await go(page, `/tasks/${c.id}/reddet`); if (page.url().includes('/reddet')) return page.locator('textarea').first() } return null }],
    ]
    for (const [id, name, fn] of cases) {
      const { ctx, page } = await login(id, PHONE(390, 844))
      const loc = await Promise.race([fn(page), new Promise((r) => setTimeout(() => r(null), 45000))]).catch(() => null)
      if (!loc) { out.M5.push({ case: name, note: 'ekran açılamadı (veri yok)' }); log('M5', name, 'açılamadı'); await ctx.close(); continue }
      await page.setViewportSize({ width: 390, height: 508 }); await page.waitForTimeout(500)
      await loc.tap().catch(() => loc.focus()); await page.waitForTimeout(700)
      const a = await page.evaluate(() => {
        const ae = document.activeElement; const r = ae && ae !== document.body ? ae.getBoundingClientRect() : null
        const d = document.querySelector('[role=dialog]'); const scope = d ?? document
        const btns = [...scope.querySelectorAll('button')].filter((x) => x.getBoundingClientRect().width)
        const prim = btns.find((x) => x.getAttribute('data-emphasis') === 'primary') ?? [...btns].reverse().find((x) => /kaydet|ata|gönder|oluştur|bildir|reddet|onay|göster|uygula/i.test(x.innerText))
        const pr = prim?.getBoundingClientRect(); const dr = d?.getBoundingClientRect()
        const tabs = document.querySelector('[data-part=phone-tabs]')
        let bars = 0
        for (const el of document.querySelectorAll('body *')) { const cs = getComputedStyle(el); if (!['fixed', 'sticky'].includes(cs.position)) continue; const rr = el.getBoundingClientRect(); if (!rr.width || rr.width < innerWidth * 0.9 || rr.height > 120 || rr.bottom < 0 || rr.top > innerHeight || cs.display === 'none' || el.matches('[data-part=scrim],[role=dialog]')) continue; bars += rr.height }
        return { ih: innerHeight, vvh: visualViewport.height, keyboardAttr: document.documentElement.dataset.keyboard ?? null, keyboardInset: getComputedStyle(document.documentElement).getPropertyValue('--keyboard-inset').trim(), tabsHidden: tabs ? getComputedStyle(tabs).display === 'none' : null, input: r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), fullyVisible: r.top >= 0 && r.bottom <= innerHeight } : null, primary: pr ? { label: prim.innerText.trim().slice(0, 24), top: Math.round(pr.top), bottom: Math.round(pr.bottom), fullyVisible: pr.top >= 0 && pr.bottom <= innerHeight } : null, dialog: dr ? { top: Math.round(dr.top), bottom: Math.round(dr.bottom) } : null, fixedBarsPx: Math.round(bars), fixedBarsPct: +(bars / innerHeight * 100).toFixed(1) }
      })
      const row = { case: name, ...a, pass: !!a.input?.fullyVisible && (a.primary ? a.primary.fullyVisible : true) && a.fixedBarsPct <= 30 }
      out.M5.push(row); log('M5', name, JSON.stringify({ kb: a.keyboardAttr, tabsHidden: a.tabsHidden, input: a.input, primary: a.primary, barsPct: a.fixedBarsPct }), row.pass ? 'GEÇTİ' : 'KALDI')
      await shot(page, `M5-${name.replace(/[^a-zA-Z]+/g, '-').toLowerCase()}-390x508`)
      await ctx.close()
    }
    flush()
  }

  // ================= M6 iOS odak yakınlaştırma (<16 px girdi) =================
  if (want('M6')) {
    out.M6 = []
    for (const [pn, opts] of [['390', PHONE(390, 844)], ['768', TABLET(768, 1024)], ['1180', IPAD]]) {
      for (const id of [ADMIN, USER]) {
        const { ctx, page } = await login(id, opts)
        const states = id === ADMIN
          ? [['/tasks', null], ['/tasks', /Görev oluştur/], ['/tasks', /Filtrele/], ['/announcements', /Yeni duyuru/], ['/people', /Yeni araştırma görevlisi/], ['/calendar', /Sınav ekle/], ['/management/approvals', null], ['/account', null], ['/management/periods', null], ['/management/categories', null]]
          : [['/tasks', /Görev bildir/], ['/tasks', /Filtrele/], ['/account', null], ['/calendar', null]]
        for (const [route, op] of states) {
          await go(page, route)
          if (op) await openBtn(page, op)
          const s = await page.evaluate(SMALL_INPUTS)
          out.M6.push({ width: pn, account: id, route, opener: op ? String(op) : null, small: s })
          if (s.length) log('M6', pn, id, route, op ? String(op) : '', JSON.stringify(s))
        }
        await ctx.close()
      }
      log('M6 bitti', pn, 'toplam <16 px girdi', out.M6.filter((x) => x.width === pn).reduce((a, x) => a + x.small.length, 0))
    }
    flush()
  }

  // ================= M7 form sayfası yüksekliği: birincil düğme kaydırmasız görünür =================
  if (want('M7')) {
    out.M7 = []
    for (const vh of [664, 844]) {
      for (const [id, route, op, nm] of [[ADMIN, '/tasks', /Görev oluştur/, 'gorev-olustur'], [USER, '/tasks', /Görev bildir/, 'gorev-bildir'], [ADMIN, '/announcements', /Yeni duyuru/, 'yeni-duyuru'], [ADMIN, '/people', /Yeni araştırma görevlisi/, 'yeni-personel'], [ADMIN, '/calendar', /Sınav ekle/, 'yeni-sinav']]) {
        const { ctx, page } = await login(id, PHONE(390, vh))
        await go(page, route); await openBtn(page, op)
        const d = await page.evaluate(() => {
          const dlg = document.querySelector('[role=dialog],[role=alertdialog]'); if (!dlg) return null
          const body = dlg.querySelector('[data-part=dialog-body]'); const foot = dlg.querySelector('[data-part=dialog-footer]')
          const btns = [...dlg.querySelectorAll('button')].filter((x) => x.getBoundingClientRect().width)
          const prim = btns.find((x) => x.getAttribute('data-emphasis') === 'primary') ?? [...btns].reverse().find((x) => !/vazgeç|kapat|close/i.test(x.innerText))
          const pr = prim?.getBoundingClientRect(); const r = dlg.getBoundingClientRect()
          return { ih: innerHeight, dialogTop: Math.round(r.top), dialogH: Math.round(r.height), bodyScrollH: body?.scrollHeight ?? null, bodyClientH: body?.clientHeight ?? null, footerPresent: !!foot, primaryLabel: prim ? prim.innerText.trim().slice(0, 30) : null, primaryTop: pr ? Math.round(pr.top) : null, primaryBottom: pr ? Math.round(pr.bottom) : null, primaryVisible: pr ? pr.top >= r.top && pr.bottom <= Math.min(innerHeight, r.bottom) + 0.5 : null }
        })
        const row = { vp: `390x${vh}`, form: nm, role: id.replace('e2e-', ''), ...d, pass: !!d?.primaryVisible }
        out.M7.push(row); log('M7', vh, nm, JSON.stringify({ visible: d?.primaryVisible, top: d?.primaryTop, bodyScroll: `${d?.bodyScrollH}/${d?.bodyClientH}` }), row.pass ? 'GEÇTİ' : 'KALDI')
        await shot(page, `M7-${nm}-390x${vh}`)
        await ctx.close()
      }
    }
    flush()
  }

  // ================= M8 Peek: 1024/1280/1440 fare =================
  if (want('M8')) {
    out.M8 = []
    for (const w of [1024, 1280, 1440]) {
      const { ctx, page } = await login(ADMIN, MOUSE(w, 800))
      for (const [route, peek] of [['/tasks', `task:${tid}`], ['/points', `person:${pid}`], ['/management/approvals', `task:${pend}`]]) {
        await go(page, route)
        const before = await page.evaluate((cl) => ({ main: Math.round(document.querySelector('main').getBoundingClientRect().width), clipped: eval('(' + cl + ')')() }), CLIPPED.toString())
        await go(page, `${route}?peek=${peek}`); await page.waitForTimeout(900)
        const m = await page.evaluate((cl) => {
          const main = document.querySelector('main'); const mr = main.getBoundingClientRect(); const cs = getComputedStyle(main)
          const aside = document.querySelector('.ds-peek'); const ar = aside?.getBoundingClientRect()
          const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)
          const under = ar ? [...main.querySelectorAll('a, button, input')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > ar.left && r.left < ar.right }).length : null
          return { ww: innerWidth, mainInner: Math.round(mr.width - pad), peekLeft: ar ? Math.round(ar.left) : null, peekWidth: ar ? Math.round(ar.width) : null, peekShadow: aside ? getComputedStyle(aside).boxShadow !== 'none' : null, overflowX: document.documentElement.scrollWidth - innerWidth, clipped: eval('(' + cl + ')')(), mainCoveredByPeek: ar ? Math.max(0, Math.round(mr.right - ar.left)) : null, controlsUnderPeek: under }
        }, CLIPPED.toString())
        const row = { width: w, route, ...m, mainInnerBeforePeek: before.main - 64, clippedBeforePeek: before.clipped }
        row.pass = m.clipped === 0 && m.overflowX === 0 && (w >= 1280 || m.mainInner >= row.mainInnerBeforePeek - 1)
        out.M8.push(row); log('M8', w, route, JSON.stringify(m), 'önce clipped', before.clipped, row.pass ? 'GEÇTİ' : 'KALDI')
        await shot(page, `M8-${route.replace(/\W+/g, '')}-${w}`)
      }
      await ctx.close()
    }
    flush()
  }

  // ================= M10 klavyeyle odak (1280x800) =================
  if (want('M10')) {
    out.M10 = []
    const describe = () => {
      const el = document.activeElement; if (!el || el === document.body) return { none: true }
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect()
      const region = el.tagName === 'NEXTJS-PORTAL' ? 'devtool' : el.getAttribute('href') === '#main-content' ? 'skip' : el.closest('.ds-peek') ? 'peek' : el.closest('header') ? 'header' : el.closest('main') ? 'main' : (el.closest('nav') || el.closest('aside')) ? 'sidebar' : 'other'
      const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true })
      const parse = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255] }
      const lum = (rgb) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }; return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]) }
      let bg = el; let bgc = null; while (bg) { const p = parse(getComputedStyle(bg).backgroundColor); if (p && p[3] > 0.95) { bgc = p.slice(0, 3); break } bg = bg.parentElement }
      bgc = bgc ?? [255, 255, 255]
      const ow = parseFloat(cs.outlineWidth); const hasOutline = cs.outlineStyle !== 'none' && ow > 0; const oc = parse(cs.outlineColor)
      let ratio = null; if (hasOutline && oc) { const eff = oc.slice(0, 3).map((v, i) => v * oc[3] + bgc[i] * (1 - oc[3])); const l1 = lum(eff), l2 = lum(bgc); ratio = +((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2) }
      return { label: (el.getAttribute('aria-label') || el.innerText || el.getAttribute('href') || el.tagName).replace(/\s+/g, ' ').trim().slice(0, 26), region, hasOutline, shadow: cs.boxShadow !== 'none', ringRatio: ratio, inViewport: r.bottom > 0 && r.top < innerHeight && r.width > 0 }
    }
    const { ctx, page } = await login(ADMIN, MOUSE(1280, 800))
    for (const route of ['/tasks', '/points', '/dashboard']) {
      await go(page, route); await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0) })
      const seq = []
      for (let i = 0; i < 28; i++) { await page.keyboard.press('Tab'); await page.waitForTimeout(250); seq.push(await page.evaluate(describe)) }
      const order = []; for (const s of seq) { if (s.none || s.region === 'devtool') continue; if (!order.length || order.at(-1) !== s.region) order.push(s.region) }
      const ratios = seq.filter((s) => s.ringRatio !== null)
      const noRing = seq.filter((s) => !s.none && s.region !== 'devtool' && !s.hasOutline && !s.shadow)
      // Son öğeden sonra odak tarayıcıya çıkıp başa sarar (none, ardından skip): bu sarma sayılmaz.
      const bodyBefore = seq.filter((s, i) => s.none && !(seq[i + 1]?.region === 'skip' || i === seq.length - 1)).length
      const row = { route, regionOrder: order, bodyFocusCount: bodyBefore, noRing: noRing.map((s) => s.label + '@' + s.region), ringMin: ratios.filter((s) => Number.isFinite(s.ringRatio)).length ? Math.min(...ratios.filter((s) => Number.isFinite(s.ringRatio)).map((s) => s.ringRatio)) : null }
      row.pass = row.noRing.length === 0 && row.bodyFocusCount === 0 && (row.ringMin ?? 3) >= 3 && order[0] === 'skip'
      out.M10.push(row); log('M10 tab', route, JSON.stringify(row), row.pass ? 'GEÇTİ' : 'KALDI')
    }
    // Görevler satırı: kayıt açılır, Esc sonrası odak açan satırda (P4, T23)
    await go(page, '/tasks')
    const link = page.locator('main a[href^="/tasks/"]').first()
    const href = await link.getAttribute('href')
    await link.focus(); await link.click(); await page.waitForTimeout(1200)
    const opened = await page.evaluate(() => ({ path: location.pathname.replace(/[a-z0-9]{20,}|demo-[\w-]+/g, ':id'), search: location.search, panel: !!document.querySelector('.ds-peek') }))
    await page.keyboard.press('Escape'); await page.waitForTimeout(1200)
    const closed = await page.evaluate((h) => ({ path: location.pathname, activeHref: document.activeElement?.getAttribute?.('href') ?? null, sameHref: document.activeElement?.getAttribute?.('href') === h, activeTag: document.activeElement?.tagName }), href)
    out.M10.push({ gorevlerSatiri: { opened, closed, pass: closed.sameHref } }); log('M10 görevler', JSON.stringify(opened), JSON.stringify({ sameHref: closed.sameHref, path: closed.path, tag: closed.activeTag }), closed.sameHref ? 'GEÇTİ' : 'KALDI')
    // Ad bağlantısı (kayıt sayfasında): odakla önizleme, Peek, Esc sonrası odak
    let el = page.locator('[data-part=entity-link]').first()
    for (const r of [`/tasks/${tid}`, `/tasks/${pend}`]) { await go(page, r); el = page.locator('[data-part=entity-link]').first(); if (await el.count()) break }
    if (await el.count()) {
      await el.scrollIntoViewIfNeeded(); const eh = await el.getAttribute('href')
      await el.focus(); const t0 = Date.now(); let openedAt = null
      while (Date.now() - t0 < 3000) { if (await page.evaluate(() => !!document.querySelector('[data-part=hover-preview]'))) { openedAt = Date.now() - t0; break } await page.waitForTimeout(40) }
      await page.keyboard.press('Escape'); await page.waitForTimeout(400)
      const prevClosed = await page.evaluate(() => !document.querySelector('[data-part=hover-preview]'))
      await el.focus(); await page.keyboard.press('Escape'); await el.click(); await page.waitForTimeout(1500)
      const op = await page.evaluate(() => ({ peek: location.search.includes('peek='), active: document.activeElement?.closest('.ds-peek') ? 'peek' : document.activeElement?.tagName }))
      await page.keyboard.press('Escape'); await page.waitForTimeout(1200)
      const cl = await page.evaluate((h) => ({ peekGone: !location.search.includes('peek='), sameHref: document.activeElement?.getAttribute?.('href') === h }), eh)
      out.M10.push({ puanPeek: { previewOpenedAfterMs: openedAt, previewClosedByEsc: prevClosed, opened: op, afterEsc: cl, pass: openedAt !== null && prevClosed && op.peek && cl.peekGone && cl.sameHref } })
      log('M10 puan', JSON.stringify(out.M10.at(-1)))
    }
    await ctx.close()
    flush()
  }

  // ================= M11 alttan sayfalarda görünür Kapat =================
  if (want('M11')) {
    out.M11 = []
    const sheetState = (sel) => (s) => {
      const d = document.querySelector(s); if (!d) return null
      const r = d.getBoundingClientRect()
      const closers = [...d.querySelectorAll('button')].filter((x) => x.getBoundingClientRect().width && /^(kapat|vazgeç)$/i.test(x.innerText.trim())).map((x) => { const q = x.getBoundingClientRect(); return { label: x.innerText.trim(), w: Math.round(q.width), h: Math.round(q.height), inView: q.top >= 0 && q.bottom <= innerHeight } })
      return { sheetTop: Math.round(r.top), sheetBottom: Math.round(r.bottom), ih: innerHeight, closers }
    }
    const probeSheet = async (page, name, opener, sel) => {
      await opener(); await page.waitForSelector(sel, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(500)
      const m = await page.evaluate(sheetState(sel), sel)
      if (!m) { out.M11.push({ sheet: name, note: 'açılamadı' }); log('M11', name, 'açılamadı'); return }
      await shot(page, `M11-${name.replace(/\W+/g, '-').toLowerCase()}`)
      const c = m.closers[0]
      let closes = null
      if (c) { await page.locator(sel).getByRole('button', { name: c.label, exact: true }).first().tap(); await page.waitForTimeout(700); closes = await page.evaluate((s) => !document.querySelector(s), sel) }
      const focusAfter = await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName ?? '').slice(0, 30))
      const focusOk = /^(Hesap menüsü|Şifre değiştir|Bu sayfada yardım)$/.test(name) ? /^Hesabım/.test(focusAfter) : /^Bildirimler$/.test(name) ? /^Bildirimler/.test(focusAfter) : true
      const row = { sheet: name, ...m, closeTaps: c ? 1 : null, tapClosed: closes, focusAfterClose: focusAfter, focusOk, pass: !!c && c.h >= 44 && c.inView && closes === true && focusOk }
      out.M11.push(row); log('M11', name, JSON.stringify(m.closers), 'kapattı', closes, row.pass ? 'GEÇTİ' : 'KALDI')
    }
    const { ctx, page } = await login(ADMIN, PHONE(390, 844))
    await go(page, '/dashboard')
    await probeSheet(page, 'Bildirimler', () => page.getByRole('button', { name: /Bildirimler/ }).tap(), '[data-part=notification-panel]')
    await go(page, '/tasks')
    const acct = async (row) => { await page.locator('button[aria-label^="Hesabım"]').first().tap(); await page.waitForSelector('[data-part=decision-dialog]'); await page.waitForTimeout(400); if (row) { await page.getByRole('button', { name: row, exact: true }).tap(); await page.waitForTimeout(600) } }
    await probeSheet(page, 'Hesap menüsü', () => acct(null), '[data-part=decision-dialog]')
    await probeSheet(page, 'Şifre değiştir', () => acct('Şifre değiştir'), '[data-part=decision-dialog]')
    await probeSheet(page, 'Bu sayfada yardım', () => acct('Bu sayfada yardım'), '[data-part=decision-dialog]')
    await probeSheet(page, 'Görev oluştur', () => openBtn(page, /Görev oluştur/), '[data-part=decision-dialog]')
    // Geri tuşu: bu işin dışında (T08); bugünkü davranış kaydedilir.
    await go(page, '/dashboard'); await page.getByRole('button', { name: /Bildirimler/ }).tap(); await page.waitForTimeout(600)
    await page.goBack().catch(() => {}); await page.waitForTimeout(800)
    out.M11.push({ sheet: 'Geri (T08, kapsam dışı)', after: await page.evaluate(() => ({ path: location.pathname, open: !!document.querySelector('[data-part=notification-panel]') })) })
    await ctx.close()
    flush()
  }

  // ================= M12 CLS =================
  if (want('M12')) {
    out.M12 = []
    const clsInit = () => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true }) }
    for (const [vn, opts] of [['1440x900', MOUSE(1440, 900)], ['390x844', PHONE(390, 844)]]) {
      for (const route of ['/tasks', '/points', `/tasks/${tid}`]) {
        const vals = []
        for (let i = 0; i < 3; i++) {
          const { ctx, page } = await login(ADMIN, opts)
          await page.addInitScript(clsInit)
          await page.goto(base + route, { waitUntil: 'load' }); await settle(page); await page.waitForTimeout(1500)
          vals.push(+(await page.evaluate(() => window.__cls)).toFixed(4)); await ctx.close()
        }
        const max = Math.max(...vals)
        out.M12.push({ vp: vn, route: idOf(route), runs: vals, max, pass: max <= 0.1 }); log('M12', vn, idOf(route).slice(0, 18), vals)
      }
    }
    flush()
  }

  // ================= M13 Dekan üst çubuğu 320x568 =================
  if (want('M13')) {
    out.M13 = []
    const { ctx, page } = await login(DEKAN, PHONE(320, 568))
    for (const r of ['/dashboard', '/tasks']) {
      await go(page, r)
      const m = await page.evaluate(() => {
        const hd = document.querySelector('header')
        const items = hd ? [...hd.querySelectorAll('a, button')].filter((e) => e.getBoundingClientRect().width).map((e) => { const rr = e.getBoundingClientRect(); return { label: (e.getAttribute('aria-label') || e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 30), w: Math.round(rr.width), h: Math.round(rr.height), right: Math.round(rr.right) } }) : []
        return { overflow: document.documentElement.scrollWidth - innerWidth, items, maxRight: Math.max(...items.map((i) => i.right)), minH: Math.min(...items.map((i) => i.h)), minW: Math.min(...items.map((i) => i.w)) }
      })
      out.M13.push({ route: r, vp: '320x568', ...m, pass: m.overflow === 0 && m.minH >= 44 && m.minW >= 44 && m.maxRight <= 320 }); log('M13', r, JSON.stringify({ overflow: m.overflow, minH: m.minH, minW: m.minW, maxRight: m.maxRight }))
      await shot(page, `M13-dekan-320-${r.slice(1)}`)
    }
    await ctx.close()
    flush()
  }

  // ================= M14 Hesap ve iş hedeflerine erişim (dokunuş sayısı) =================
  if (want('M14')) {
    out.M14 = []
    for (const [w, h] of [[390, 664], [360, 640]]) {
      const { ctx, page } = await login(ADMIN, PHONE(w, h))
      await go(page, '/dashboard')
      // Hesap: avatar + satır = 2 dokunuş; satır ilk ekranda mı
      await page.locator('button[aria-label^="Hesabım"]').first().tap(); await page.waitForSelector('[data-part=decision-dialog]'); await page.waitForTimeout(500)
      const acc = await page.evaluate(() => { const row = [...document.querySelectorAll('[data-part=account-row]')].find((x) => x.innerText.trim() === 'Hesap'); const r = row?.getBoundingClientRect(); return { found: !!row, inFirstScreen: r ? r.bottom <= innerHeight : null, h: r ? Math.round(r.height) : null } })
      await page.keyboard.press('Escape'); await page.waitForTimeout(500)
      out.M14.push({ vp: `${w}x${h}`, target: 'Hesap', taps: 2, ...acc, pass: acc.found && acc.inFirstScreen })
      // İş hedefleri: sekme çubuğu (1 dokunuş) ya da Diğer → liste (2 dokunuş)
      await go(page, '/more')
      const more = await page.evaluate(() => {
        const tabs = document.querySelector('[data-part=phone-tabs]'); const tabsTop = tabs ? tabs.getBoundingClientRect().top : innerHeight
        const links = [...document.querySelectorAll('main a')].map((a) => { const r = a.getBoundingClientRect(); return { href: a.getAttribute('href').replace(/\?.*/, ''), label: a.innerText.replace(/\s+/g, ' ').trim().slice(0, 30), h: Math.round(r.height), inFirstScreen: r.bottom <= tabsTop, topDoc: Math.round(r.top + scrollY) } })
        return { innerHeight, scrollHeight: document.documentElement.scrollHeight, tabsTop: Math.round(tabsTop), links }
      })
      const tabHrefs = await page.evaluate(() => [...document.querySelectorAll('[data-part=phone-tabs] a')].map((a) => a.getAttribute('href').replace(/\?.*/, '')))
      for (const l of more.links) {
        const taps = tabHrefs.includes(l.href) ? 1 : 2
        out.M14.push({ vp: `${w}x${h}`, target: l.label, href: l.href, taps, h: l.h, inFirstScreen: l.inFirstScreen, pass: taps <= 2 && l.h >= 44 })
      }
      for (const href of tabHrefs) out.M14.push({ vp: `${w}x${h}`, target: 'sekme ' + href, taps: 1, pass: true })
      out.M14.push({ vp: `${w}x${h}`, listFitsFirstScreen: more.scrollHeight <= more.innerHeight, scrollHeight: more.scrollHeight, innerHeight: more.innerHeight, note: 'listenin tamamının sığması aranmaz (spec §4 madde 1)' })
      log('M14', `${w}x${h}`, 'Hesap', JSON.stringify(acc), 'diğer hedefler', more.links.length, 'ilk ekranda', more.links.filter((l) => l.inFirstScreen).length)
      await shot(page, `M14-more-${w}x${h}`, { fullPage: true })
      await ctx.close()
    }
    flush()
  }

  // ================= M15 dokunmatik 1180 davranış =================
  if (want('M15')) {
    out.M15 = []
    const { ctx, page } = await login(ADMIN, IPAD)
    for (const route of ['/tasks', '/points']) {
      await go(page, route)
      const m = await page.evaluate(() => { const vis = (e) => e && e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none'; const side = [...document.querySelectorAll('aside, nav')].find((x) => x.getBoundingClientRect().left <= 1 && x.getBoundingClientRect().width > 150 && x.getBoundingClientRect().width < 400 && vis(x)); const bottom = [...document.querySelectorAll('nav')].find((x) => getComputedStyle(x).position === 'fixed' && x.getBoundingClientRect().top > innerHeight / 2 && vis(x)); return { coarse: matchMedia('(pointer: coarse)').matches, anyCoarse: matchMedia('(any-pointer: coarse)').matches, fine: matchMedia('(pointer: fine)').matches, sidebar: !!side, bottomNav: !!bottom, filterButton: [...document.querySelectorAll('button')].some((x) => /Filtrele/.test(x.innerText) && vis(x)) } })
      const link = page.locator('main a[href^="/tasks/"], main a[href^="/points/"]').first()
      await link.tap().catch(() => {}); await page.waitForURL(/\/(tasks|points)\/[^/?]+/, { timeout: 15000 }).catch(() => {}); await page.waitForTimeout(800)
      const after = await page.evaluate(() => ({ path: location.pathname.replace(/[a-z0-9]{20,}|demo-[\w-]+/g, ':id'), peekPanel: !!document.querySelector('.ds-peek') }))
      const els = await page.evaluate(SCAN)
      out.M15.push({ route, ...m, tapRow: after, lt44Block: els.filter((e) => !e.skip && !e.inline && (e.w < 44 || e.h < 44)).length, pass: m.coarse && m.sidebar && !m.bottomNav && !after.peekPanel && /^\/(tasks|points)\/:id/.test(after.path) })
      log('M15', route, JSON.stringify(out.M15.at(-1)))
      await shot(page, `M15-${route.slice(1)}-1180`)
    }
    await ctx.close()
    flush()
  }

  // ================= M16 yatay telefon sekmeleri =================
  if (want('M16')) {
    out.M16 = []
    const { ctx, page } = await login(ADMIN, PHONE(844, 390))
    await go(page, '/dashboard')
    const nav = await page.evaluate(() => {
      const nv = document.querySelector('[data-part=phone-tabs]') ?? [...document.querySelectorAll('nav')].find((x) => getComputedStyle(x).position === 'fixed')
      if (!nv) return { found: false }
      const items = [...nv.querySelectorAll('a')].map((a) => { const r = a.getBoundingClientRect(); const lab = [...a.querySelectorAll('span,div')].filter((s) => s.children.length === 0 && s.textContent.trim() && !s.classList.contains('sr-only')).map((s) => ({ t: s.textContent.trim(), clipped: s.scrollWidth > s.clientWidth + 0.5 })); return { href: a.getAttribute('href'), w: Math.round(r.width), h: Math.round(r.height), labels: lab } })
      return { found: true, items }
    })
    nav.pass = nav.found && nav.items.every((i) => i.h >= 44 && i.labels.every((l) => !l.clipped))
    out.M16.push({ vp: '844x390', ...nav }); log('M16', JSON.stringify(nav).slice(0, 300), nav.pass ? 'GEÇTİ' : 'KALDI')
    await shot(page, 'M16-844x390-admin')
    await ctx.close()
    flush()
  }

  // ================= T24 uzun etiket + T25 bildirim kesişimi (PATCH taklit) =================
  if (want('T24T25')) {
    out.T24T25 = []
    for (const [w, h] of [[375, 667], [375, 812], [320, 568], [280, 653], [667, 375], [844, 390]]) {
      const { ctx, page } = await login(ADMIN, PHONE(w, h))
      const ex = (await api(page, '/api/exams?department=GMIM')).j
      const list = Array.isArray(ex) ? ex : ex?.exams ?? ex?.items ?? []
      const exam = list.find((e) => e.updatedAt) ?? list[0]
      if (!exam) { out.T24T25.push({ vp: `${w}x${h}`, note: 'sınav yok' }); await ctx.close(); continue }
      let intercepted = 0
      await page.route(new RegExp(`/api/exams/${exam.id}(\\?.*)?$`), async (route) => {
        if (route.request().method() === 'PATCH') {
          intercepted++
          return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ exam: { ...exam, updatedAt: new Date().toISOString() }, notified: 3, sameDay: [], barem: { toId: 'x', toName: 'Sınav gözetmenliği (2 saat)', toPoints: 4, tasks: [{ taskId: 't1', assistantId: 'a', assistantName: 'Ar. Gör. A', status: 'assigned', fromCategoryName: 'Sınav gözetmenliği (1 saat)', fromPoints: 2 }, { taskId: 't2', assistantId: 'b', assistantName: 'Ar. Gör. B', status: 'approved', fromCategoryName: 'Sınav gözetmenliği (1 saat)', fromPoints: 2 }] } }) })
        }
        return route.continue()
      })
      await go(page, `/calendar/exams/${exam.id}`)
      await page.getByRole('button', { name: 'Düzenle' }).tap(); await page.waitForTimeout(600)
      await page.fill('input[name=classroom]', 'OLCUM-' + (Date.now() % 1000))
      await page.getByRole('button', { name: 'Değişiklikleri kaydet' }).tap()
      await page.waitForFunction(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].some((x) => /Barem önerisi/.test(x.innerText)), null, { timeout: 20000, polling: 100 }).catch(() => {})
      await page.waitForTimeout(400)
      const m = await page.evaluate(() => {
        const d = [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].find((x) => /Barem önerisi/.test(x.innerText))
        const t = [...document.querySelectorAll('[data-sonner-toast]')].filter((x) => x.getBoundingClientRect().width)
        if (!d) return { dialog: false, toasts: t.length }
        const dr = d.getBoundingClientRect()
        const btns = [...d.querySelectorAll('button')].filter((x) => x.getBoundingClientRect().width).map((x) => { const s = x.querySelector('span.truncate') ?? x; const r = x.getBoundingClientRect(); return { label: x.innerText.trim(), left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), textClipped: s.scrollWidth > s.clientWidth + 0.5 } })
        const toasts = t.map((x) => { const r = x.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } })
        const parts = [...d.querySelectorAll('h2, p, input, textarea, button, [role=group], li')].filter((e) => e.getBoundingClientRect().width)
        const inter = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
        let overlapArea = 0, overlapY = 0, overlapX = 0
        for (const tr of toasts) for (const e of parts) { const r = e.getBoundingClientRect(); const rr = { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; overlapArea += inter(tr, rr); overlapY = Math.max(overlapY, Math.max(0, Math.min(tr.bottom, rr.bottom) - Math.max(tr.top, rr.top))); overlapX = Math.max(overlapX, Math.max(0, Math.min(tr.right, rr.right) - Math.max(tr.left, rr.left))) }
        const stacked = btns.length > 1 && btns.every((b) => Math.abs(b.left - btns[0].left) <= 2) && new Set(btns.map((b) => b.top)).size === btns.length
        return { dialog: true, ih: innerHeight, dialogTop: Math.round(dr.top), dialogBottom: Math.round(dr.bottom), buttons: btns, stacked, anyClipped: btns.some((b) => b.textClipped), toasts, overlapAreaPx2: Math.round(overlapArea), overlapYpx: Math.round(overlapY), overlapXpx: Math.round(overlapX) }
      })
      const portrait = h > w
      // T24: sığıyorsa yan yana, sığmıyorsa alt alta (yığılı); iki durumda da metin kesilmez.
      const row = { vp: `${w}x${h}`, orient: portrait ? 'dikey' : 'yatay', patchIntercepted: intercepted, ...m, t24: m.dialog ? !m.anyClipped : false, t25: m.dialog && m.toasts.length > 0 && m.overlapAreaPx2 === 0 }
      out.T24T25.push(row); log('T24/T25', `${w}x${h}`, 'yığılı', m.stacked, 'kesilen', m.anyClipped, 'bildirim', m.toasts?.length, 'kesişim px²', m.overlapAreaPx2, 'T24', row.t24 ? 'GEÇTİ' : 'KALDI', 'T25', row.t25 ? 'GEÇTİ' : 'KALDI')
      await shot(page, `T25-barem-bildirim-${w}x${h}`)
      await ctx.close()
    }
    flush()
  }

  // ================= TASARIM: sol kenar, uzun ad, satır sıklığı (denetim ölçütleri) =================
  if (want('TASARIM')) {
    out.TASARIM = []
    const edges = () => {
      const d = document.querySelector('[data-part=decision-dialog],[data-part=notification-panel]'); if (!d) return null
      const L = (e) => { const r = e.getBoundingClientRect(); return Math.round(r.left) }
      const R = (e) => { const r = e.getBoundingClientRect(); return Math.round(r.right) }
      const title = d.querySelector('h2'); const desc = d.querySelector('p')
      const textLeft = (e) => { const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return Math.round(r.left) }
      const rows = [...d.querySelectorAll('[data-part=account-row]')]
      const seps = [...d.querySelectorAll('[role=separator]')]
      const closer = [...d.querySelectorAll('button')].find((b) => /^(kapat)$/i.test(b.innerText.trim()))
      const field = d.querySelector('input,textarea'); const label = d.querySelector('label')
      return { innerWidth, dialogScrollW: d.scrollWidth, dialogClientW: d.clientWidth, titleLeft: title ? textLeft(title) : null, descLeft: desc ? textLeft(desc) : null, rowTextLefts: rows.map((r) => textLeft(r)), rowHeights: rows.map((r) => Math.round(r.getBoundingClientRect().height)), sepLeft: seps[0] ? L(seps[0]) : null, sepRight: seps[0] ? R(seps[0]) : null, closerRight: closer ? R(closer) : null, closerTextRight: closer ? (() => { const rg = document.createRange(); rg.selectNodeContents(closer); return Math.round(rg.getBoundingClientRect().right) })() : null, labelLeft: label ? textLeft(label) : null, fieldLeft: field ? L(field) : null, fieldRight: field ? R(field) : null }
    }
    for (const [w, h] of [[390, 844], [320, 568], [667, 375]]) {
      const { ctx, page } = await login(USER, PHONE(w, h))
      await go(page, '/tasks')
      const acct = async (row) => { await page.locator('button[aria-label^="Hesabım"]').first().tap(); await page.waitForSelector('[data-part=decision-dialog]'); await page.waitForTimeout(500); if (row) { await page.getByRole('button', { name: row, exact: true }).tap(); await page.waitForTimeout(700) } }
      for (const [name, row] of [['hesap-menusu', null], ['sifre', 'Şifre değiştir'], ['yardim', 'Bu sayfada yardım']]) {
        await acct(row)
        const e = await page.evaluate(edges)
        const rowLeftOk = name === 'hesap-menusu' ? e.rowTextLefts.every((l) => l === e.titleLeft) : true
        out.TASARIM.push({ vp: `${w}x${h}`, sheet: name, ...e, solKenarTek: rowLeftOk, taşma: e.dialogScrollW - e.dialogClientW })
        log('TASARIM', `${w}x${h}`, name, JSON.stringify({ title: e.titleLeft, rows: e.rowTextLefts, sep: [e.sepLeft, e.sepRight], closerRight: e.closerRight, closerText: e.closerTextRight, label: e.labelLeft, field: [e.fieldLeft, e.fieldRight], tasma: e.dialogScrollW - e.dialogClientW }))
        await shot(page, `TASARIM-${name}-${w}x${h}`)
        await page.keyboard.press('Escape'); await page.waitForTimeout(500)
      }
      // uzun ad: ad sunucu oturumundan gelir (istemci isteğiyle taklit edilemez); başlık metni gerçekçi uzun bir adla değiştirilir (yalnız ekran içi, kayıt yok).
      await acct(null)
      const long = await page.evaluate(() => {
        const d = document.querySelector('[data-part=decision-dialog]'); const t = d.querySelector('h2'); t.textContent = 'Muhammed Mustafa Abdurrahmanoğulları Karaçorlulu'
        const c = [...d.querySelectorAll('button')].find((b) => /^kapat$/i.test(b.innerText.trim())); const cr = c.getBoundingClientRect(); const tr = t.getBoundingClientRect()
        return { innerWidth, titleRight: Math.round(tr.right), kapatLeft: Math.round(cr.left), kapatRight: Math.round(cr.right), kapatInside: cr.right <= innerWidth && cr.left >= 0, titleOverlapsKapat: tr.right > cr.left + 1, dialogScrollW: d.scrollWidth, dialogClientW: d.clientWidth }
      })
      out.TASARIM.push({ vp: `${w}x${h}`, sheet: 'uzun-ad', ...long, pass: long.kapatInside && !long.titleOverlapsKapat && long.dialogScrollW === long.dialogClientW })
      log('TASARIM uzun ad', `${w}x${h}`, JSON.stringify(long))
      await shot(page, `TASARIM-uzun-ad-${w}x${h}`)
      await ctx.close()
    }
    // bildirim paneli: istek taklidiyle (ağdan veri değişmez): boş liste ve en kötü veri; 390, 320 ve yatay 667x375
    const longItems = Array.from({ length: 12 }, (_, i) => ({ id: 'olcum-' + i, title: i % 2 ? 'Muhammed Mustafa Abdurrahmanoğulları adlı kişi görevinizi onayladı ve puanı işledi' : 'Gözetmenlik', message: i % 3 === 0 ? 'bartholomew.fitzgerald@northwind-industries-holdings.example.com' : 'Yarın 09:30 GMİ 211 Termodinamik sınavı için görevlendirildiniz, lütfen kabul ya da ret yanıtı veriniz', type: 'task', isRead: i > 1, relatedId: null, createdAt: new Date(Date.now() - i * 3600e3).toISOString() }))
    for (const [w, h] of [[390, 844], [320, 568], [667, 375]]) {
      for (const [nm, payload] of [['bos', { notifications: [], unreadCount: 0 }], ['en-kotu', { notifications: longItems, unreadCount: 2 }]]) {
        const { ctx, page } = await login(USER, PHONE(w, h))
        await page.route('**/api/notifications*', (route) => route.request().method() === 'GET' ? route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(payload) }) : route.continue())
        await go(page, '/dashboard'); await page.getByRole('button', { name: /Bildirimler/ }).tap(); await page.waitForTimeout(800)
        const e = await page.evaluate(() => {
          const d = document.querySelector('[data-part=notification-panel]'); if (!d) return null
          const r = d.getBoundingClientRect(); const c = [...d.querySelectorAll('button')].find((b) => /^kapat$/i.test(b.innerText.trim())); const cr = c?.getBoundingClientRect()
          const list = d.querySelector('ul'); const lr = list?.parentElement
          return { sheetTop: Math.round(r.top), sheetH: Math.round(r.height), ih: innerHeight, scrollW: d.scrollWidth, clientW: d.clientWidth, kapatInView: cr ? cr.top >= 0 && cr.bottom <= innerHeight && cr.right <= innerWidth : null, kapatH: cr ? Math.round(cr.height) : null, listScrolls: lr ? lr.scrollHeight > lr.clientHeight + 1 : null, rowOverflow: list ? [...list.querySelectorAll('li *')].filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && (q.right > r.right + 1 || q.left < r.left - 1) }).length : null, empty: /Yeni bildiriminiz yok/.test(d.innerText), markAllInView: (() => { const m = [...d.querySelectorAll('button')].find((b) => /okundu/.test(b.innerText)); if (!m) return null; const q = m.getBoundingClientRect(); return q.bottom <= innerHeight })() }
        })
        const pass = !!e && e.scrollW === e.clientW && e.kapatInView && e.kapatH >= 44 && !e.rowOverflow && (nm === 'bos' ? e.empty : true)
        out.TASARIM.push({ vp: `${w}x${h}`, sheet: 'bildirim-' + nm, ...e, pass }); log('TASARIM bildirim', `${w}x${h}`, nm, JSON.stringify(e), pass ? 'GEÇTİ' : 'KALDI')
        await shot(page, `TASARIM-bildirim-${nm}-${w}x${h}`); await ctx.close()
      }
    }
    // satır sıklığı: dokunmatik 1180 ile fare 1180 ve telefon 390
    for (const [pn, opts] of [['fare1180', MOUSE(1180, 820)], ['dokunmatik1180', IPAD], ['telefon390', PHONE(390, 844)]]) {
      const { ctx, page } = await login(ADMIN, opts)
      for (const route of ['/points', '/dashboard', '/tasks', '/people', '/announcements']) {
        await go(page, route)
        const m = await page.evaluate(() => {
          const rows = [...document.querySelectorAll('main li a, main li > button, main [data-part=row], main [data-part=point-row], main li')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 200 && r.height > 20 && r.height < 160 })
          const hs = rows.map((e) => Math.round(e.getBoundingClientRect().height)).sort((a, b) => a - b)
          const visible = rows.filter((e) => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0 }).length
          return { n: hs.length, median: hs.length ? hs[Math.floor(hs.length / 2)] : null, min: hs[0] ?? null, max: hs.at(-1) ?? null, rowsInFirstScreen: visible, ih: innerHeight }
        })
        out.TASARIM.push({ yogunluk: pn, route, ...m }); log('TASARIM yoğunluk', pn, route, JSON.stringify(m))
      }
      await ctx.close()
    }
    flush()
  }

  // ================= D1440 masaüstü fare önce/sonra =================
  if (want('D1440') && base2) {
    // --dsel /tasks,/points: yalnız bu rotaları yeniden ölçer; öncekiler korunur.
    const dsel = args.dsel ? args.dsel.split(',') : null
    const prevD = dsel ? (out.D1440 ?? []) : []
    out.D1440 = []
    const finger = () => {
      const vis = (el) => { const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) !== 0 }
      const seen = new Map(); const rows = []
      for (const el of document.body.querySelectorAll('*')) {
        if (el.closest('[data-sonner-toaster],nextjs-portal,script,style') || !vis(el)) continue
        const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join('').replace(/\s+/g, ' ').trim().slice(0, 40)
        const interactive = /^(a|button|input|textarea|select|img)$/.test(el.tagName.toLowerCase())
        if (!own && !interactive) continue
        const key = `${el.tagName.toLowerCase()}|${own}|${(el.getAttribute('aria-label') || '').slice(0, 30)}`
        const n = (seen.get(key) ?? 0) + 1; seen.set(key, n)
        const r = el.getBoundingClientRect()
        rows.push([`${key}#${n}`, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)])
      }
      return rows
    }
    const states = [
      [ADMIN, '/dashboard', null], [ADMIN, '/tasks', null], [ADMIN, '/points', null], [ADMIN, '/people', null], [ADMIN, '/management/approvals', null], [ADMIN, '/announcements', null], [ADMIN, '/calendar', null], [ADMIN, '/account', null], [ADMIN, '/management/reports', null], [ADMIN, '/management/periods', null], [ADMIN, '/management/categories', null],
      [ADMIN, '/tasks', 'Görev oluştur'], [ADMIN, '/announcements', 'Yeni duyuru'], [ADMIN, '/calendar', 'Sınav ekle'], [ADMIN, '/tasks', 'menu:Şifre değiştir'], [ADMIN, '/tasks', 'menu:Bu sayfada yardım'],
      [USER, '/dashboard', null], [USER, '/tasks', null], [USER, '/tasks', 'Görev bildir'], [DEKAN, '/dashboard', null], [DEKAN, '/points', null],
    ]
    const sess = {}
    for (const [id, route, op] of states) {
      if (dsel && !dsel.includes(route)) continue
      const pair = {}
      for (const [tag, b] of [['once', base2], ['sonra', base]]) {
        const key = id + tag
        if (!sess[key]) sess[key] = await login(id, MOUSE(1440, 900), b)
        const { page } = sess[key]
        await go(page, route)
        if (op?.startsWith('menu:')) { await page.getByRole('button', { name: /Hesap menüsü/ }).click(); await page.getByRole('menuitem', { name: op.slice(5) }).click().catch(() => {}); await dialogOpen(page) }
        else if (op) { await openBtn(page, new RegExp(op), false) }
        await page.waitForTimeout(500)
        pair[tag] = await page.evaluate(finger)
        await shot(page, `D1440-${id.replace('e2e-', '')}-${route.replace(/\W+/g, '') || 'kok'}${op ? '-' + op.replace(/\W+/g, '') : ''}-${tag}`)
        if (op) await page.keyboard.press('Escape').catch(() => {})
      }
      const mo = new Map(pair.once.map((r) => [r[0], r])); const ms = new Map(pair.sonra.map((r) => [r[0], r]))
      const moved = []; const gone = []; const added = []
      for (const [k, r] of mo) { const s = ms.get(k); if (!s) gone.push(k); else if (Math.abs(r[1] - s[1]) > 1 || Math.abs(r[2] - s[2]) > 1 || Math.abs(r[3] - s[3]) > 1 || Math.abs(r[4] - s[4]) > 1) moved.push({ k, once: r.slice(1), sonra: s.slice(1) }) }
      for (const k of ms.keys()) if (!mo.has(k)) added.push(k)
      const row = { account: id, route, state: op ?? 'sayfa', elements: mo.size, moved: moved.length, gone: gone.length, added: added.length, sampleMoved: moved.slice(0, 6), sampleGone: gone.slice(0, 6), sampleAdded: added.slice(0, 6) }
      out.D1440.push(row); log('D1440', id, route, op ?? '', 'öğe', mo.size, 'kayan', moved.length, 'kayıp', gone.length, 'yeni', added.length)
    }
    for (const s of Object.values(sess)) await s.ctx.close()
    const keyOf = (r) => `${r.account}|${r.route}|${r.state}`
    const fresh = new Set(out.D1440.map(keyOf))
    out.D1440 = [...prevD.filter((r) => !fresh.has(keyOf(r))), ...out.D1440]
    flush()
  }
} finally {
  await browser.close()
  flush()
}
log('Yazıldı:', jsonFile)
