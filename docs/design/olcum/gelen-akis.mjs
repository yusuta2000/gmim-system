// Gelen görev akışı ölçümü (ADR-0006 madde 4): e-posta bağlantısından "kabul edildi"ye.
// 390x844, e2e-user-gmim. Yalnız staging: bu betik görev oluşturabilir (--hazirla) ve kabul edebilir (--kabul).
//
//   bun local-artifacts/olcum-araclari/gelen-akis.mjs --base http://localhost:3000 --creds local-e2e-credentials.json \
//     --yol acik [--hazirla] [--kabul] [--gorev <id>] [--kaynak bildirim]
//   --kaynak bildirim: kayda e-posta adresiyle değil, Bildirimler listesindeki ilk "Aç" bağlantısıyla gidilir
//     (dokunuş 1: zil, dokunuş 2: bağlantı; kayıt adresi ya /tasks/<görevId> ya da eski bildirimlerde /tasks/<sınavId>).
//   bun ... gelen-akis.mjs --base ... --creds ... --yol kapali [--hazirla]
//
// Çıktı (tek JSON satırı): { taskId, path, taps, landedOnLogin, nextKept, returnedToRecord,
//   visibleWithoutScroll, maxBottom, scrollY, notice, serverStatusAfter } (kapali yolda ek: finalPath)
// Parola ve e-posta çıktıya yazılmaz.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : 'true']] : acc), []),
)
const base = (args.base ?? '').replace(/\/$/, '')
const yol = args.yol
if (!base || !args.creds || !['acik', 'kapali'].includes(yol)) {
  console.error('Kullanım: --base <url> --creds <dosya> --yol acik|kapali [--hazirla] [--kabul]')
  process.exit(2)
}
const creds = JSON.parse(fs.readFileSync(args.creds, 'utf8')).accounts
const user = creds.find((a) => a.id === 'e2e-user-gmim')
const admin = creds.find((a) => a.id === 'e2e-admin-gmim')
const exe = path.join(process.env.HOME, 'Library/Caches/ms-playwright/chromium-1248/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing')
const viewport = { width: 390, height: 844 }

const browser = await chromium.launch({ executablePath: exe, headless: true })
const result = { taskId: null, path: null, taps: null, landedOnLogin: null, nextKept: null, returnedToRecord: null, visibleWithoutScroll: {}, maxBottom: null, scrollY: null, notice: null, serverStatusAfter: null }

// Not: Bun'da playwright APIRequestContext çalışmıyor (Set-Cookie ayrıştırma hatası); istekler sayfa içinden fetch ile yapılır.
async function api(page, method, url, body) {
  return page.evaluate(
    async ([m, u, b]) => {
      const r = await fetch(u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined })
      let json = null
      try { json = await r.json() } catch {}
      return { status: r.status, json }
    },
    [method, url, body ?? null],
  )
}

// Yeni bağlam açar, API ile giriş yapar; { ctx, page, user } döner.
async function login(acc, opts = {}) {
  const ctx = await browser.newContext({ viewport, locale: 'tr-TR' })
  const page = await ctx.newPage()
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' })
  const res = await api(page, 'POST', '/api/login', { email: acc.email, password: acc.password, department: acc.department })
  if (res.status !== 200) throw new Error(`Giriş başarısız (${acc.id}): ${res.status}`)
  if (opts.rememberDept) await ctx.addInitScript((d) => { try { localStorage.setItem('gmim_selected_dept', d) } catch {} }, acc.department)
  return { ctx, page, user: res.json.user }
}

// Görevin sunucudaki durumu: önce kayıt ucu, yoksa liste.
async function serverStatus(page, id) {
  const one = await api(page, 'GET', `/api/tasks/${id}`)
  if (one.status === 200) return one.json?.status ?? null
  const list = await api(page, 'GET', '/api/tasks?pageSize=50')
  return list.status === 200 ? (list.json.items?.find((t) => t.id === id)?.status ?? null) : null
}

try {
  // 1) Yanıt bekleyen görevi bul ya da (--hazirla) staging'de oluştur.
  const me = await login(user)
  const list = await api(me.page, 'GET', '/api/tasks?status=assigned&pageSize=50')
  // --gorev <id>: ölçülecek görevi seç (ör. gerçek bir gözetmen atamasıyla oluşan, atayanı ve yeri olan görev).
  let task = args.gorev ? list.json?.items?.find((t) => t.id === args.gorev) : list.json?.items?.find((t) => t.assistantId === me.user.id)
  if (!task && args.hazirla) {
    const adm = await login(admin)
    const today = new Date().toISOString().slice(0, 10)
    const created = await api(adm.page, 'POST', '/api/tasks', { description: `E2E gelen görev ${Date.now()}`, date: today, assistantId: me.user.id, points: 5, kind: 'assign' })
    if (created.status !== 201) throw new Error(`Görev oluşturulamadı: ${created.status}`)
    task = created.json
    await adm.ctx.close()
  }
  await me.ctx.close()
  if (!task) throw new Error('Yanıt bekleyen görev yok; --hazirla ile koş.')
  result.taskId = task.id
  result.path = `/tasks/${task.id}`

  // 2) Kaydırmadan görünürlük: ekran içinde ve ilk kaydırma konumunda.
  const probes = {
    baslik: (p) => p.getByRole('heading', { level: 1 }).filter({ hasNotText: /^404$/ }),
    neZaman: (p) => p.getByText('Ne zaman', { exact: true }),
    nerede: (p) => p.getByText('Nerede', { exact: true }),
    atayan: (p) => p.getByText('Atayan', { exact: true }),
    puan: (p) => p.getByText('Puan', { exact: true }),
    kabulEt: (p) => p.getByRole('button', { name: 'Kabul et' }),
    reddet: (p) => p.getByRole('button', { name: 'Reddet' }),
  }
  async function visibility(page) {
    const out = {}
    let maxBottom = 0
    for (const [k, f] of Object.entries(probes)) {
      const loc = f(page).first()
      const box = (await loc.count()) ? await loc.boundingBox() : null
      const ok = !!box && box.y >= 0 && box.y + box.height <= viewport.height
      out[k] = ok
      if (box) maxBottom = Math.max(maxBottom, box.y + box.height)
    }
    result.visibleWithoutScroll = out
    result.maxBottom = Math.round(maxBottom)
    result.scrollY = await page.evaluate(() => window.scrollY)
  }
  async function notice(page) {
    const t = page.locator('[data-sonner-toast]').first()
    try { await t.waitFor({ timeout: 6000 }); result.notice = (await t.innerText()).trim() } catch { result.notice = null }
  }
  const onRecord = async (page) => (await probes.baslik(page).count()) > 0 && new URL(page.url()).pathname === result.path

  if (yol === 'acik') {
    const { ctx } = await login(user, { rememberDept: true })
    const page = await ctx.newPage()
    let landed
    if (args.kaynak === 'bildirim') {
      await page.goto(base + '/dashboard', { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: 'Bildirimler' }).click()
      await page.getByRole('button', { name: /Aç$/ }).first().click()
      await page.waitForURL((url) => url.pathname.startsWith('/tasks/'), { timeout: 8000 }).catch(() => {})
      await probes.baslik(page).first().waitFor({ timeout: 8000 }).catch(() => {})
      result.landedOnLogin = new URL(page.url()).pathname === '/'
      result.path = new URL(page.url()).pathname
      landed = result.path.startsWith('/tasks/') && (await probes.baslik(page).count()) > 0
      result.taps = landed ? 2 : null // dokunuş 1: zil, dokunuş 2: bildirim bağlantısı
    } else {
      const res = await page.goto(base + result.path, { waitUntil: 'networkidle' })
      result.landedOnLogin = new URL(page.url()).pathname === '/'
      landed = res && res.status() === 200 && (await onRecord(page))
      result.taps = landed ? 1 : null // dokunuş 1: e-postadaki bağlantı
    }
    await visibility(page)
    if (args.kabul && landed) {
      const btn = probes.kabulEt(page).first()
      if (await btn.count()) {
        await btn.click()
        result.taps = (result.taps ?? 1) + 1
        await notice(page)
        await page.waitForTimeout(1500)
        result.serverStatusAfter = await serverStatus(page, task.id)
      }
    }
    await ctx.close()
  } else {
    const ctx = await browser.newContext({ viewport, locale: 'tr-TR' }) // çerezsiz
    const page = await ctx.newPage()
    await page.goto(base + result.path, { waitUntil: 'networkidle' })
    const u = new URL(page.url())
    result.landedOnLogin = u.pathname === '/'
    result.nextKept = u.pathname === '/' && u.searchParams.get('next') === result.path
    // Giriş sayfasına inilmediyse (bugün 404) elle kök sayfaya git; amaç girişten sonra kayda dönülüp dönülmediğini ölçmek.
    if (!result.landedOnLogin) await page.goto(base + '/', { waitUntil: 'networkidle' })
    // Bölüm seçimi: eski ekranda düğme, D14'ten sonra satır bağlantısı (next korunur).
    const deptBtn = page.locator(`button[data-department="${user.department}"], main a[href*="department=${user.department}"]`)
    if (await deptBtn.count()) {
      await deptBtn.first().click()
      await page.locator('#login-email').waitFor({ timeout: 8000 })
    }
    await page.fill('#login-email', user.email)
    await page.fill('#login-password', user.password)
    await page.locator('form button[type="submit"]').click()
    await page.waitForURL((url) => url.pathname === result.path, { timeout: 8000 }).catch(() => {})
    await page.waitForLoadState('networkidle').catch(() => {})
    // İstemci tarafı geçişte networkidle hemen döner; kayıt verisi gelene dek başlığı bekle.
    await probes.baslik(page).first().waitFor({ timeout: 8000 }).catch(() => {})
    result.returnedToRecord = await onRecord(page)
    result.finalPath = new URL(page.url()).pathname
    if (result.returnedToRecord) await visibility(page)
    await ctx.close()
  }
} finally {
  await browser.close()
}
console.log(JSON.stringify(result))
