// Ekran kontrolü: her rota x hesap x genişlik için PNG ve ölçü satırı.
// Kurulum ve kullanım: docs/superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md bölüm 3.2 (b).
//
//   bun local-artifacts/olcum-araclari/ekran.mjs --base http://localhost:3000 --creds local-e2e-credentials.json \
//     --out local-artifacts/olcum/<FAZ> --accounts e2e-user-gmim,e2e-admin-gmim \
//     --routes /dashboard,/tasks --widths 390x844,1440x900
//   bun ... ekran.mjs --base ... --creds ... --out ... --senaryo giris-hatasi
//
// Parola ve e-posta hiçbir çıktıya (konsol, PNG adı, olcum.json) yazılmaz.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']] : acc), []),
)
const need = (k) => { if (!args[k]) { console.error(`Eksik argüman: --${k}`); process.exit(2) } return args[k] }
const base = need('base').replace(/\/$/, '')
const creds = JSON.parse(fs.readFileSync(need('creds'), 'utf8')).accounts
const outDir = need('out')
const widths = (args.widths ?? '390x844,1440x900').split(',').map((w) => { const [width, height] = w.split('x').map(Number); return { name: String(width), width, height } })
const accountIds = (args.accounts ?? 'e2e-user-gmim,e2e-admin-gmim').split(',')
const routes = (args.routes ?? '/dashboard,/tasks,/calendar,/points,/announcements,/people,/management/approvals,/management/reports').split(',')
const scenario = args.senaryo
const axeSrc = fs.readFileSync(new URL('./node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
fs.mkdirSync(outDir, { recursive: true })

const slug = (r) => r.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/-$/, '') || 'kok'
const accountOf = (id) => { const a = creds.find((x) => x.id === id); if (!a) throw new Error(`Hesap yok: ${id}`); return a }

// Sayfa içinde çalışır: ölçüler (arayüz ölçüsü, kaynak koduna bakmaz).
function measure() {
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return false
    const s = getComputedStyle(el)
    return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) !== 0
  }
  // Metin taşıyan görünür elemanların hesaplanmış yazı boyutları (px) kümesi.
  const sizesIn = (root) => {
    const set = new Set()
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue.trim()) continue
      const el = n.parentElement
      if (!el || !visible(el) || el.closest('script,style,[aria-hidden="true"]')) continue
      set.add(parseFloat(getComputedStyle(el).fontSize))
    }
    return [...set].sort((a, b) => a - b)
  }
  const main = document.querySelector('main') ?? document.body
  // Yüzen katmanlar: açık pencere, menü, açılır kart. Her biri ayrı sayılır.
  const layers = [...document.querySelectorAll('[role="dialog"],[role="menu"],[role="listbox"],[data-radix-popper-content-wrapper],[data-sonner-toast]')]
    .filter(visible)
    .map(sizesIn)
  // Ana düğme: zemini bölüm rengi olan görünür düğme. Token adı C1'den önce --department, sonra --dept.
  const probe = document.createElement('span')
  document.body.appendChild(probe)
  const resolveBg = (name) => { probe.style.backgroundColor = ''; probe.style.backgroundColor = `var(${name})`; const c = getComputedStyle(probe).backgroundColor; return c === 'rgba(0, 0, 0, 0)' ? null : c }
  const deptColor = resolveBg('--dept') ?? resolveBg('--department') ?? resolveBg('--primary')
  probe.remove()
  const primaryButtons = deptColor ? [...main.querySelectorAll('button, a[role="button"], a')].filter((b) => visible(b) && getComputedStyle(b).backgroundColor === deptColor).length : 0
  const targets = [...main.querySelectorAll('a, button, input, [role="checkbox"]')].filter(visible).map((el) => el.getBoundingClientRect().height)
  return {
    overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    fontSizes: sizesIn(main),
    floatingFontSizes: layers,
    primaryButtons,
    statusTags: [...document.querySelectorAll('[data-tag]')].filter(visible).length,
    minTargetPx: targets.length ? Math.round(Math.min(...targets) * 10) / 10 : null,
  }
}

// Sayfada iskelet, dönen çark, aria-busy ya da "yükleniyor" yazısı kalmayana dek 50 ms aralıkla bakar (en çok 20 sn).
async function settle(page) {
  const t0 = Date.now()
  let ready = null
  while (Date.now() - t0 < 20000) {
    const busy = await page.evaluate(() => {
      const sel = '[data-slot="skeleton"], .animate-pulse, .animate-spin, [aria-busy="true"]'
      return [...document.querySelectorAll(sel)].some((el) => el.getClientRects().length) || /yükleniyor/i.test(document.body?.innerText ?? '')
    }).catch(() => true)
    if (!busy) { ready = Date.now(); break }
    await page.waitForTimeout(50)
  }
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {})
  return ready
}

const browser = await chromium.launch({ executablePath: exe, headless: true })
const rows = []
try {
  if (scenario === 'giris-hatasi') {
    // K01: yanlış parolayla giriş; hata alanın altında görünmeli (form içinde), yalnız toast yetmez.
    const acc = accountOf(accountIds[0])
    for (const w of widths) {
      const ctx = await browser.newContext({ viewport: { width: w.width, height: w.height }, locale: 'tr-TR' })
      const page = await ctx.newPage()
      await page.goto(base + '/', { waitUntil: 'networkidle' })
      await page.locator(`button[data-department="${acc.department}"]`).click()
      await page.fill('#login-email', acc.email)
      await page.fill('#login-password', 'yanlis-parola-denemesi')
      await page.locator('form button[type="submit"]').click()
      await page.waitForTimeout(1500)
      const r = await page.evaluate(() => {
        const vis = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
        const form = document.querySelector('form')
        const inForm = form ? [...form.querySelectorAll('[role="alert"], [aria-live="assertive"], [data-error], [aria-invalid="true"] ~ *')].filter((e) => vis(e) && e.textContent.trim()) : []
        const toast = [...document.querySelectorAll('[data-sonner-toast]')].some(vis)
        return { errorVisible: inForm.length > 0, toastShown: toast }
      })
      const file = `giris-hatasi-${w.name}.png`
      await page.screenshot({ path: path.join(outDir, file), fullPage: true })
      rows.push({ scenario, width: w.name, file, ...r })
      console.log(scenario, w.name, 'errorVisible', r.errorVisible, 'toastShown', r.toastShown)
      await ctx.close()
    }
  } else {
    for (const id of accountIds) {
      const acc = accountOf(id)
      for (const w of widths) {
        const ctx = await browser.newContext({ viewport: { width: w.width, height: w.height }, locale: 'tr-TR' })
        const page = await ctx.newPage()
        let consoleErrors = 0
        page.on('console', (m) => { if (m.type() === 'error') consoleErrors++ })
        page.on('pageerror', () => { consoleErrors++ })
        await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
        const status = await page.evaluate(
          async (b) => (await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).status,
          { email: acc.email, password: acc.password, department: acc.department },
        )
        if (status !== 200) throw new Error(`Giriş başarısız (${id}): ${status}`)
        await page.addInitScript((d) => { try { localStorage.setItem('gmim_selected_dept', d) } catch {} }, acc.department)
        for (const route of routes) {
          consoleErrors = 0
          const t0 = Date.now()
          await page.goto(base + route, { waitUntil: 'commit' })
          await page.waitForLoadState('domcontentloaded')
          const ready = await settle(page)
          const file = `${slug(route)}-${id}-${w.name}.png`
          await page.screenshot({ path: path.join(outDir, file), fullPage: true })
          await page.addScriptTag({ content: axeSrc })
          const axe = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => v.id))
          const m = await page.evaluate(measure)
          const row = { route, account: id, width: w.name, finalPath: new URL(page.url()).pathname, file, ...m, axe, contentReadyMs: ready ? ready - t0 : null, consoleErrors }
          rows.push(row)
          console.log(id, w.name, route, 'overflowX', m.overflowX, 'sizes', m.fontSizes.length, 'primary', m.primaryButtons, 'tags', m.statusTags, 'minTarget', m.minTargetPx, 'axe', axe.length, 'console', consoleErrors)
        }
        await ctx.close()
      }
    }
  }
} finally {
  await browser.close()
}
const outFile = path.join(outDir, scenario ? `olcum-${scenario}.json` : 'olcum.json')
fs.writeFileSync(outFile, JSON.stringify(rows, null, 2))
console.log('Yazıldı:', outFile, rows.length, 'satır')
