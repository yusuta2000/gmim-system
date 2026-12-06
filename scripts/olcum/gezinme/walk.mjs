// Gezinme yürüyüşü: gecisler.json'daki her geçişi bir rolde, iki genişlikte ölçer. Yalnız okur ve gezinir:
// GET/HEAD dışındaki her istek ağ katmanında engellenir (giriş hariç), sayısı sonuçta yazılır.
// Koşu: node walk.mjs <rol> [G18,G19]   → <çıktı>/sonuc-<rol>.json   (rol: user | admin | baskan | dekan)
// Tek komutla hepsi: ./kosu.sh · Runbook: docs/runbooks/gezinme-yuruyusu.md
import fs from 'node:fs'
import path from 'node:path'
import { launch, login, settle, acc, BASE, HERE, OUT } from './lib.mjs'

const SHOTS = path.join(OUT, 'ekran')
fs.mkdirSync(SHOTS, { recursive: true })
const ROL = process.argv[2]
const ONLY = process.argv[3] ? process.argv[3].split(',') : null
const ACCOUNT = { user: 'e2e-user-gmim', admin: 'e2e-admin-gmim', baskan: 'e2e-baskan-gmim', dekan: 'e2e-dekan' }[ROL]
if (!ACCOUNT) throw new Error('rol: user | admin | baskan | dekan')
const { gecisler } = JSON.parse(fs.readFileSync(path.join(HERE, 'gecisler.json'), 'utf8'))
const EMAIL = /[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
const clean = (s) => String(s ?? '').replace(EMAIL, '[e-posta]').replace(/\s+/g, ' ').trim()
const OP = 15000
const NAV_LABELS = { '/dashboard': ['Gelen kutusu', 'Gelen'], '/tasks': ['Görevler'], '/management/approvals': ['Onaylar'], '/calendar': ['Takvim'], '/points': ['Görevlendirme sırası', 'Sıra'], '/announcements': ['Duyurular'], '/people': ['Personel'], '/more': ['Diğer'] }
const tr = (s) => clean(s).toLocaleLowerCase('tr')

// Sayfa içi yardımcılar (her sayfaya yüklenir).
const HELPERS = () => {
  const vis = (e, all) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && (all || !e.closest('[inert], [aria-hidden="true"]'))
  const name = (e) => (e.getAttribute('aria-label') || e.innerText || '').replace(/[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[e-posta]').replace(/\s+/g, ' ').trim().slice(0, 80)
  const key = (e) => (e.dataset.recordFocus ? 'F:' + e.dataset.recordFocus : e.getAttribute('href') ? 'H:' + e.getAttribute('href') : 'T:' + name(e))
  const panel = () => [...document.querySelectorAll('aside')].find((a) => vis(a) && a.querySelector('button[aria-label^="Paneli kapat"]'))
  // Next.js geliştirme rozeti (yalnız dev) telefonda ilk alt sekmenin üstüne biniyor; ölçümü bozmasın diye gizlenir.
  document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'nextjs-portal{display:none!important}'; document.head.appendChild(st) })
  window.__olc = {
    key,
    navCur: () => [...document.querySelectorAll('nav [aria-current="page"]')].filter((e) => e.getClientRects().length > 0).map((e) => (e.getAttribute('href') || '').split('?')[0]).join(','),
    find(k, all) {
      const t = k.slice(0, 1), v = k.slice(2)
      const c = t === 'F' ? [...document.querySelectorAll('[data-record-focus]')].filter((e) => e.dataset.recordFocus === v)
        : t === 'H' ? [...document.querySelectorAll('a[href]')].filter((e) => e.getAttribute('href') === v)
          : [...document.querySelectorAll('a, button, [role=menuitem]')].filter((e) => name(e) === v)
      return c.find((e) => vis(e, all)) || null
    },
    top(k, all) { const e = this.find(k, all); return e ? Math.round(e.getBoundingClientRect().top) : null },
    scrollTotal() { let s = window.scrollY; for (const e of document.querySelectorAll('*')) if (e.scrollTop > 0) s += e.scrollTop; return Math.round(s) },
    panelTitle() { const p = panel(); return p ? name(p.querySelector('h1, h2') || p) : null },
    headings: () => [...document.querySelectorAll('h1, h2')].filter((e) => vis(e) && !e.closest('nav')).map(name).filter(Boolean).slice(0, 8),
    back() {
      const a = [...document.querySelectorAll('a')].find((e) => vis(e) && !e.closest('nav') && e.querySelector('svg.lucide-chevron-left'))
      return a ? { text: name(a), href: a.getAttribute('href') } : null
    },
    hasClose: () => [...document.querySelectorAll('button[aria-label^="Paneli kapat"]')].some(vis),
    dialog: () => [...document.querySelectorAll('[role=dialog], [role=alertdialog], dialog[open], [role=menu]')].some(vis),
    snap(all) {
      const u = new URL(location.href)
      const inputs = [...document.querySelectorAll('main input, header input, main select, header select')].filter((e) => vis(e, all))
        .filter((i) => i.type !== 'checkbox' && i.value).map((i) => (i.getAttribute('aria-label') || i.name || i.type) + '=' + i.value)
      const secili = [...document.querySelectorAll('main [aria-pressed="true"], header [aria-pressed="true"], main [aria-selected="true"], main [aria-current]:not(nav *), main [data-open="true"]')]
        .filter((e) => vis(e, all)).map((e) => name(e).slice(0, 40))
      return { sorgu: u.search, girdiler: inputs, secili, panel: this.panelTitle() }
    },
    active() {
      const e = document.activeElement
      if (!e || e === document.body) return { key: null, desc: 'body' }
      return { key: key(e), desc: `<${e.tagName.toLowerCase()}> ${name(e).slice(0, 50)}` }
    },
  }
}

const browser = await launch()
const results = []
const ctxs = {}
let blocked = 0
async function session(cihaz) {
  if (ctxs[cihaz]) return ctxs[cihaz]
  const page = await login(browser, ACCOUNT, cihaz === 'telefon')
  const ctx = page.context()
  ctx.setDefaultTimeout(OP); ctx.setDefaultNavigationTimeout(OP)
  await ctx.addInitScript(HELPERS)
  await ctx.route('**/*', (route) => {
    const r = route.request()
    if (['GET', 'HEAD', 'OPTIONS'].includes(r.method())) return route.continue()
    blocked++
    return route.abort()
  })
  await page.close()
  ctxs[cihaz] = ctx
  return ctx
}
const rel = (u) => u.replace(BASE, '')
const ev = (page, fn, arg) => page.evaluate(fn, arg)
async function waitUrlChange(page, from, ms = 4000) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms && page.url() === from) await page.waitForTimeout(150)
  await settle(page, 900)
}
function loc(page, spec) {
  if (typeof spec === 'string') return page.locator(spec).locator('visible=true')
  const l = spec.secici ? page.locator(spec.secici) : page.getByRole(spec.rol, { name: new RegExp(spec.ad) })
  return l.locator('visible=true')
}
async function pick(page, spec, wait = 5000) {
  const l = loc(page, spec)
  let n = await l.count()
  for (const t0 = Date.now(); !n && Date.now() - t0 < wait; n = await l.count()) await page.waitForTimeout(250)
  if (!n) return null
  const i = spec.sira === undefined ? 0 : spec.sira < 0 ? Math.max(0, n + spec.sira) : Math.min(spec.sira, n - 1)
  return { l: l.nth(i), n, i }
}
async function press(page, l, cihaz) { if (cihaz === 'telefon') await l.tap({ timeout: OP }); else await l.click({ timeout: OP }) }
async function shot(page, name) {
  const file = `${name}.png`
  // Yalnız e-postayı taşıyan yaprak öğeler maskelenir (kapsayıcılar değil).
  await page.screenshot({ path: path.join(SHOTS, file), mask: [page.locator(':not(:has(*))', { hasText: EMAIL }), page.locator('input[type=email]')], maskColor: '#888', timeout: OP }).catch(() => {})
  return file
}
const withDept = (p) => (ROL === 'dekan' && !/department=/.test(p) && !/^\/(account)?$/.test(p) ? p + (p.includes('?') ? '&' : '?') + 'department=GMIM' : p)
async function goto(page, p) { await page.goto(BASE + withDept(p), { waitUntil: 'domcontentloaded' }); await settle(page, 1400) }
async function prepare(page, t, cihaz, log) {
  let anchor = null
  for (const h of t.hazirlik ?? []) {
    try {
      if (h.tikla) { const k = await pick(page, typeof h.tikla === 'string' ? { secici: h.tikla } : h.tikla); if (!k) throw new Error('bulunamadı ' + JSON.stringify(h.tikla)); anchor = await k.l.evaluate((e) => window.__olc.key(e)); await press(page, k.l, cihaz); await settle(page, 900); log.push('tıkla ' + JSON.stringify(h.tikla)) }
      if (h.bul) { const k = await pick(page, h.bul); if (!k) throw new Error('bulunamadı ' + JSON.stringify(h.bul)); anchor = await k.l.evaluate((e) => window.__olc.key(e)); log.push('bul ' + JSON.stringify(h.bul)) }
      if (h.yaz) { await loc(page, h.yaz).first().fill(h.deger, { timeout: 5000 }); await settle(page, 1200); log.push(`yaz "${h.deger}"`) }
      if (h.bekle) await page.waitForTimeout(h.bekle)
    } catch (e) { log.push('hazırlık uygulanamadı: ' + clean(e.message).slice(0, 80)) }
  }
  return anchor
}
const sourceOf = (t) => (typeof t.kaynak === 'object' && t.kaynak ? t.kaynak[ROL] ?? t.kaynak.varsayilan : t.kaynak)
const V = (durum, kanit) => ({ durum, kanit: clean(typeof kanit === 'string' ? kanit : JSON.stringify(kanit)).slice(0, 300) })
const navName = (href, cihaz) => (href ? (NAV_LABELS[href] ?? [href]).join('/') : '(yok)')
// ADR-0029 madde 2: on a settings screen the record is the whole page at every width, under the source screen's menu,
// with "‹ kaynak". There the source list is not drawn beside it; the screen keeps its identity through the menu and the
// way back. Görevler and Duyurular keep today's Peek beside the list until E4 (madde 9), so their list stays visible.
const wholePageScreen = (url) => !/^\/(management\/approvals|people|points|calendar|dashboard|tasks|announcements)(\/|$|\?)/.test(url)
// Görevler's and Duyurular's Peek (madde 9): a record pressed in it is a step that closes the record under it, so the
// trigger leaves with it; the screen's own list beside the Peek is the source that stays visible.
const peekListScreen = (url) => /^\/(tasks|announcements)(\/|$|\?)/.test(url)

// ---------------------------------------------------------------- kayıt geçişi (ana ölçüm)
async function measureRecord(t, cihaz) {
  const ctx = await session(cihaz)
  const page = await ctx.newPage()
  const r = { gecis: t.id, ad: t.ad, rol: ROL, cihaz, muaf: !!t.muaf, hazirlik: [], olcutler: {}, kanit: {}, ekran: [] }
  const base = `${t.id}-${ROL}-${cihaz}`
  try {
    let src = sourceOf(t)
    if (t.kaynakBul) {
      await goto(page, t.kaynakBul.git)
      const el = await pick(page, { secici: t.kaynakBul.secici })
      src = el ? rel(await el.l.getAttribute(t.kaynakBul.attr)) : null
      if (!src) { r.durum = 'olculemedi'; r.neden = 'kaynak bulunamadı: ' + t.kaynakBul.secici; return r }
    }
    await goto(page, src)
    const base0 = await ev(page, () => ({ nav: __olc.navCur(), headings: __olc.headings(), panel: __olc.panelTitle() }))
    const anchor = await prepare(page, t, cihaz, r.hazirlik)
    // hazirlikYalnizGorunurluk: the prepared element only proves the source list is visible; focus and scroll still need the trigger itself (madde 6).
    const odakAnchor = t.hazirlikYalnizGorunurluk ? null : anchor
    const trig = await pick(page, t.tetik)
    if (!trig) { r.durum = 'olculemedi'; r.neden = `tetik bu rolde/ekranda yok (${JSON.stringify(t.tetik)})`; r.kanit.kaynak = rel(page.url()); r.ekran.push(await shot(page, base + '-tetik-yok')); return r }
    await trig.l.evaluate((e) => e.scrollIntoView({ block: 'center' })).catch(() => {})
    await page.waitForTimeout(400)
    const key = await trig.l.evaluate((e) => window.__olc.key(e))
    const pre = await ev(page, ([k, a]) => ({ nav: __olc.navCur(), snap: __olc.snap(), top: __olc.top(k), atop: a ? __olc.top(a) : null, scroll: __olc.scrollTotal(), panel: __olc.panelTitle(), headings: __olc.headings() }), [key, anchor])
    // A trigger inside a sheet or panel (the calendar card, the bell's list): the screen under a modal one is aria-hidden,
    // so its selection and the opener's place are read through the sheet.
    const underSheet = await trig.l.evaluate((e) => !!e.closest('[role=dialog]'))
    if (underSheet) { Object.assign(pre, await ev(page, (a) => ({ snap: __olc.snap(true), atop: a ? __olc.top(a, true) : null }), anchor)); r.kanit.kaynak_olcumu = 'pencerenin altındaki ekran' }
    if (anchor) r.kanit.acan_oge = clean(anchor)
    const U0 = rel(page.url())
    r.kanit.kaynak = U0; r.kanit.tetik = clean(key); r.kanit.tetik_sayisi = trig.n
    // `satirSecer` (G36b): a command in a row that is not the selection first selects that row, then leaves (bilet 07,
    // "dönüşte Personel'de o kişi seçili"). The source to return to is that selection, named after the row's person. On a
    // phone the list has no selection beside it: the way back is the list itself.
    const rowId = t.satirSecer && cihaz === 'masaustu' ? /^F:personnel-menu:(.+)$/.exec(anchor ?? '')?.[1] : undefined
    const SRC = rowId ? withDept(`/people/${rowId}`) : U0
    const rowName = rowId ? await ev(page, (a) => (__olc.find(a)?.getAttribute('aria-label') ?? '').replace(/ için işlemler$/, ''), anchor) : null
    if (rowId) r.kanit.satir_secimi = `${SRC} (${clean(rowName)})`
    await press(page, trig.l, cihaz)
    await waitUrlChange(page, BASE + U0)
    for (const t1 = Date.now(); Date.now() - t1 < 4000 && !(await ev(page, () => __olc.headings().length)); ) await page.waitForTimeout(250)
    await settle(page, 700) // kayıt verisi geç gelir: iskelet (aria-busy) bitene kadar bekle
    const post = await ev(page, ([k, a]) => ({ nav: __olc.navCur(), back: __olc.back(), close: __olc.hasClose(), dialog: __olc.dialog(), srcVisible: !!__olc.find(k) || (!!a && !!__olc.find(a)), top: __olc.top(k), panel: __olc.panelTitle(), headings: __olc.headings() }), [key, anchor])
    if (cihaz === 'masaustu' && !post.srcVisible && peekListScreen(U0)) post.srcVisible = await ev(page, () => [...document.querySelectorAll('main a[href^="/tasks/"], main a[href^="/announcements/"]')].some((e) => e.checkVisibility()))
    const U1 = rel(page.url())
    let backName = null
    if (post.back) backName = clean(await page.locator('a:has(svg.lucide-chevron-left)').locator('visible=true').filter({ hasNot: page.locator('nav') }).first().ariaSnapshot({ timeout: 5000 }).catch(() => ''))
    const sameScreen = U1 !== U0 && post.nav === pre.nav && (cihaz === 'telefon' ? U1.split('?')[0] === U0.split('?')[0] : post.srcVisible)
    const acilis = U1 === U0 ? (post.dialog ? 'pencere' : 'degismedi') : /[?&]peek=/.test(U1) && post.close ? 'peek' : sameScreen && !post.back ? (post.close ? 'panel' : 'secim') : 'sayfa'
    r.kanit.hedef = U1; r.kanit.acilis = acilis; r.kanit.hedef_basliklar = post.headings
    r.kanit.geri_metni = post.back?.text ?? null; r.kanit.geri_erisilebilir_ad = backName; r.kanit.geri_href = post.back?.href ?? null; r.kanit.kapat_dugmesi = post.close
    const targetShot = await shot(page, base + '-hedef')
    const navWords = Object.values(NAV_LABELS).flat()
    const hedefBaslik = post.panel ?? (cihaz === 'telefon' ? post.headings.find((h) => !navWords.includes(h)) : post.headings.filter((h) => !navWords.includes(h)).slice(-1)[0]) ?? post.headings.slice(-1)[0] ?? null

    // 1 ekran kimliği
    const wholePage = cihaz === 'masaustu' && !post.srcVisible && wholePageScreen(U0) && !!post.back
    // ADR-0029 madde 5: an explicit command ("Takvimini gör", "Gözetmen ekle", "Puan ver", Reddet, Hesap, "tümü") changes
    // the screen on purpose; so does an announcement, the open exception of madde 1. There criteria 1 and 9 measure only
    // the return: the target must name the source (2) and the way back must land on it (3, 9).
    // Duyuru istisnası ADR-0029 madde 1'den gelir; duyuru kapta açılabilir olunca (E4) bu kol kalkar.
    const command = !!t.komut || (/^\/announcements\/[^/]+$/.test(U1.split('?')[0]) && !U0.startsWith('/announcements'))
    if (command) r.kanit.komut = t.komut ? 'açık komut (madde 5)' : 'duyuru istisnası (madde 1)'
    r.olcutler.ekran_kimligi = command
      ? V('uygulanamaz', `${r.kanit.komut}: menü ${navName(pre.nav)} → ${navName(post.nav)}`)
      : post.nav === pre.nav && (cihaz === 'telefon' || post.srcVisible || wholePage)
      ? V('gecti', `menü ${navName(pre.nav)} → ${navName(post.nav)}${cihaz === 'masaustu' ? (wholePage ? ', tam sayfa, geri bağlantısı var (madde 2)' : ', kaynak listesi görünür') : ''}`)
      : V('kaldi', `menü ${navName(pre.nav)} → ${navName(post.nav)}${cihaz === 'masaustu' ? `, kaynak listesi ${post.srcVisible ? 'görünür' : 'görünmüyor'}` : ''}`)

    if (acilis === 'degismedi') {
      for (const k of ['geri_baglantisi', 'geri_donus_adresi', 'secim_korundu', 'kaydirma_korundu', 'odak_donusu', 'tarayici_geri', 'derin_baglanti']) r.olcutler[k] = V('kaldi', 'tetik bir şey açmadı; adres ' + U1)
      r.olcutler.ekran_degisimi = V('gecti', '0')
      r.ekran.push(targetShot)
      r.durum = 'olculdu'
      return r
    }
    if (acilis === 'pencere') {
      await page.keyboard.press('Escape'); await settle(page, 700)
      const a = await ev(page, () => __olc.active())
      for (const k of ['geri_baglantisi', 'geri_donus_adresi', 'tarayici_geri', 'derin_baglanti']) r.olcutler[k] = V('uygulanamaz', 'yerinde pencere açıldı, adres değişmedi')
      r.olcutler.secim_korundu = V(rel(page.url()) === U0 ? 'gecti' : 'kaldi', 'Escape sonrası ' + rel(page.url()))
      r.olcutler.kaydirma_korundu = V('uygulanamaz', 'sayfa değişmedi')
      r.olcutler.odak_donusu = V(a.key === key || (odakAnchor && a.key === odakAnchor) ? 'gecti' : 'kaldi', a.desc)
      r.olcutler.ekran_degisimi = V('gecti', '0')
      if (Object.values(r.olcutler).some((o) => o.durum === 'kaldi')) r.ekran.push(targetShot)
      r.durum = 'olculdu'
      return r
    }

    // 2 geri bağlantısı
    const candidates = [rowName, ...(NAV_LABELS[pre.nav] ?? []), ...(NAV_LABELS[base0.nav] ?? []), pre.panel, base0.panel, ...base0.headings, ...pre.headings.filter((h) => !/^(Yönetim)$/.test(h))].filter((c) => c && c.length >= 3).map(tr)
    const backTxt = post.back ? tr(post.back.text) : ''
    const namesSource = post.back && candidates.some((c) => backTxt.includes(c) || (c.includes(backTxt) && backTxt.length >= 4)) || (post.back && /bildirimi/.test(backTxt) && pre.nav.includes('approvals'))
    if (post.back) r.olcutler.geri_baglantisi = V(namesSource ? 'gecti' : 'kaldi', `"${post.back.text}" (ad: ${backName}); kaynak adları: ${candidates.slice(0, 3).join(' | ')}`)
    else if (acilis === 'peek' || acilis === 'secim' || acilis === 'panel') r.olcutler.geri_baglantisi = V('uygulanamaz', `${acilis}: kaynak aynı ekranda görünür${post.close ? ', "Paneli kapat" düğmesi var' : ''}`)
    else r.olcutler.geri_baglantisi = V('kaldi', `geri bağlantısı yok${post.close ? ' (yalnız "Paneli kapat")' : ''}`)

    // 3 geri dönüş: geri bağlantısı > Paneli kapat > (yoksa) tarayıcı geri
    let yol = null
    if (post.back) { await press(page, page.locator('a:has(svg.lucide-chevron-left)').locator('visible=true').first(), cihaz); yol = 'geri_baglantisi' }
    else if (post.close) {
      const closes = page.locator('button[aria-label^="Paneli kapat"]').locator('visible=true')
      r.kanit.kapat_sayisi = await closes.count()
      try { await press(page, closes.last(), cihaz); yol = 'kapat' } catch { await page.keyboard.press('Escape'); yol = 'kapat(Esc)' }
    }
    else if (acilis !== 'secim') { await page.goBack({ waitUntil: 'domcontentloaded' }); yol = 'tarayici_geri' }
    let ret = null, U2 = null
    if (yol) {
      await waitUrlChange(page, BASE + U1); await page.waitForTimeout(500)
      U2 = rel(page.url())
      ret = await ev(page, ([k, a]) => ({ nav: __olc.navCur(), snap: __olc.snap(), top: __olc.top(k), atop: a ? __olc.top(a) : null, active: __olc.active() }), [key, anchor])
      r.kanit.donus_yolu = yol; r.kanit.donus = U2
    }
    if (!yol) r.olcutler.geri_donus_adresi = V('uygulanamaz', 'seçim aynı ekranda; geri yolu gerekmez')
    else r.olcutler.geri_donus_adresi = V(U2 === SRC ? 'gecti' : 'kaldi', `${yol}: ${U2} ${U2 === SRC ? '=' : '≠'} ${SRC}`)

    // 4 seçim / süzgeç / arama
    const preSnapEmpty = !pre.snap.sorgu && !pre.snap.girdiler.length && !pre.snap.secili.length && !pre.snap.panel
    if (!ret) r.olcutler.secim_korundu = V('uygulanamaz', 'dönüş yok (yerinde seçim)')
    else if (preSnapEmpty) r.olcutler.secim_korundu = V('uygulanamaz', 'kaynakta seçim/süzgeç/arama yok')
    else if (rowName) r.olcutler.secim_korundu = V(ret.snap.secili.some((n) => n.startsWith(rowName)) ? 'gecti' : 'kaldi', { beklenen: rowName, sonra: ret.snap })
    else r.olcutler.secim_korundu = V(JSON.stringify(pre.snap) === JSON.stringify(ret.snap) ? 'gecti' : 'kaldi', { once: pre.snap, sonra: ret.snap })

    // 5 kaydırma (tetiğin ekrandaki yeri; seçimde açılış anı)
    // A trigger inside a closed sheet is gone on return: its place is the opener's (the bell, the calendar event).
    const useAnchor = odakAnchor && ret && (underSheet || ret.top === null || ret.top === undefined) && ret.atop !== null
    const topAfter = useAnchor ? ret.atop : ret ? ret.top : post.top
    if (useAnchor) pre.top = pre.atop
    if (pre.scroll <= 0) r.olcutler.kaydirma_korundu = V('uygulanamaz', 'kaynak kaydırılmadı (liste kısa ya da tetik üstte)')
    else if (topAfter === null || topAfter === undefined) r.olcutler.kaydirma_korundu = V('kaldi', `kaydırma ${pre.scroll}px; dönüşte tetik görünmüyor`)
    else r.olcutler.kaydirma_korundu = V(Math.abs(topAfter - pre.top) <= 20 ? 'gecti' : 'kaldi', `tetik y ${pre.top} → ${topAfter} (kaydırma ${pre.scroll}px)`)

    // 6 odak dönüşü
    if (!ret) r.olcutler.odak_donusu = V('uygulanamaz', 'dönüş yok')
    else r.olcutler.odak_donusu = V(ret.active.key === key || (odakAnchor && ret.active.key === odakAnchor) ? 'gecti' : 'kaldi', ret.active.desc + (odakAnchor && ret.active.key === odakAnchor ? ' (tetiği açan öğe)' : ''))

    // 9 ekran değişimi
    const changes = (pre.nav !== post.nav ? 1 : 0) + (ret && post.nav !== ret.nav ? 1 : 0)
    if (command) r.olcutler.ekran_degisimi = !ret ? V('uygulanamaz', `${r.kanit.komut}: dönüş yok`)
      : V(ret.nav === pre.nav ? 'gecti' : 'kaldi', `${r.kanit.komut}: dönüşte ${navName(ret.nav)} ${ret.nav === pre.nav ? '=' : '≠'} ${navName(pre.nav)}`)
    else r.olcutler.ekran_degisimi = V(changes === 0 ? 'gecti' : 'kaldi', `${changes} (${navName(pre.nav)} → ${navName(post.nav)}${ret ? ' → ' + navName(ret.nav) : ''})`)

    // 7 tarayıcı geri
    if (yol === 'tarayici_geri') r.olcutler.tarayici_geri = V(U2 === SRC ? 'gecti' : 'kaldi', U2)
    else if (acilis === 'secim') {
      await page.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {}); await settle(page, 800)
      const U3 = rel(page.url())
      r.olcutler.tarayici_geri = V(U3 === U0 ? 'gecti' : 'uygulanamaz', `yerinde seçim (replace): tarayıcı geri ${U3 === U0 ? 'kaynağa döndü' : 'ekrandan çıkar → ' + (U3 || '(önceki sayfa)')}`)
    } else {
      if (U2 !== U0) await goto(page, U0)
      await prepare(page, t, cihaz, [])
      const again = await ev(page, (k) => !!__olc.find(k), key)
      if (!again) r.olcutler.tarayici_geri = V('uygulanamaz', 'ikinci denemede tetik bulunamadı')
      else {
        const before = page.url()
        await page.evaluate((k) => __olc.find(k).scrollIntoView({ block: 'center' }), key)
        const el = page.locator(`[data-record-focus="${key.slice(2)}"]`).locator('visible=true').first()
        // The tetik itself: a focus key may be shared with the opener (the bell and its notification rows).
        const again2 = await pick(page, t.tetik)
        await press(page, again2 ? again2.l : el, cihaz)
        await waitUrlChange(page, before)
        await page.goBack({ waitUntil: 'domcontentloaded' }); await waitUrlChange(page, BASE + U1); await page.waitForTimeout(300)
        const U3 = rel(page.url())
        const backTo = rowId ? SRC : rel(before)
        r.olcutler.tarayici_geri = V(U3 === backTo ? 'gecti' : 'kaldi', `${U3} ${U3 === backTo ? '=' : '≠'} ${backTo}`)
      }
    }

    // 8 derin bağlantı
    const deep = await ctx.newPage()
    try {
      await goto(deep, U1)
      const d = await ev(deep, () => ({ headings: __olc.headings(), back: __olc.back(), panel: __olc.panelTitle(), nav: __olc.navCur() }))
      const same = hedefBaslik ? d.headings.includes(hedefBaslik) || d.panel === hedefBaslik : JSON.stringify(d.headings) === JSON.stringify(post.headings)
      r.olcutler.derin_baglanti = V(same ? 'gecti' : 'kaldi', `başlık "${hedefBaslik}" ${same ? 'var' : 'yok'}; geri: ${d.back ? '"' + d.back.text + '"' : 'yok'}; menü ${navName(d.nav)}`)
      r.kanit.derin_geri = d.back?.text ?? null
    } finally { await deep.close() }

    if (Object.values(r.olcutler).some((o) => o.durum === 'kaldi')) r.ekran.push(targetShot)
    else fs.rmSync(path.join(SHOTS, targetShot), { force: true })
    r.durum = 'olculdu'
  } catch (e) {
    r.durum = r.durum ?? 'hata'; r.hata = clean(e.message).slice(0, 240)
    r.ekran.push(await shot(page, base + '-hata'))
  } finally { await page.close() }
  return r
}

// ---------------------------------------------------------------- muaf / özel türler
async function measureTop(t, cihaz) {
  const ctx = await session(cihaz); const page = await ctx.newPage()
  const r = { gecis: t.id, ad: t.ad, rol: ROL, cihaz, muaf: true, olcutler: {}, kanit: { ekranlar: [] }, ekran: [] }
  try {
    await goto(page, '/dashboard')
    const hrefs = (await page.locator('nav a[href]').locator('visible=true').evaluateAll((as) => as.map((a) => a.getAttribute('href')))).filter((h) => h.split('?')[0] !== '/dashboard')
    hrefs.push(hrefs.length ? '/dashboard' + (ROL === 'dekan' ? '?department=GMIM' : '') : '/dashboard')
    let ok = 0
    for (const h of hrefs) {
      const l = page.locator(`nav a[href="${h}"]`).locator('visible=true').first()
      const from = page.url()
      try { await press(page, l, cihaz).catch(() => l.click({ timeout: OP })) } catch (e) { r.kanit.ekranlar.push(`${h} → basılamadı: ${clean(e.message).slice(0, 60)}`); continue }
      await waitUrlChange(page, from, 3000)
      const cur = await ev(page, () => __olc.navCur())
      const good = cur === h.split('?')[0]
      ok += good ? 1 : 0
      r.kanit.ekranlar.push(`${h} → ${rel(page.url())} seçili ${cur}${good ? '' : ' (UYUMSUZ)'}`)
    }
    r.olcutler.ekran_kimligi = V(ok === hrefs.length ? 'gecti' : 'kaldi', `${ok}/${hrefs.length} menü öğesinde seçili öğe hedefle aynı`)
    r.durum = 'olculdu'
  } catch (e) { r.durum = 'hata'; r.hata = clean(e.message).slice(0, 240) } finally { await page.close() }
  return r
}
async function measureInPlace(t, cihaz) {
  const ctx = await session(cihaz); const page = await ctx.newPage()
  const r = { gecis: t.id, ad: t.ad, rol: ROL, cihaz, muaf: true, hazirlik: [], olcutler: {}, kanit: {}, ekran: [] }
  try {
    await goto(page, sourceOf(t)); await prepare(page, t, cihaz, r.hazirlik)
    const U0 = rel(page.url()); const nav0 = await ev(page, () => __olc.navCur())
    const trig = await pick(page, t.tetik)
    if (!trig) { r.durum = 'olculemedi'; r.neden = 'tetik yok'; return r }
    if (t.tetik.sec !== undefined) await trig.l.selectOption({ index: t.tetik.sec }); else await press(page, trig.l, cihaz)
    await waitUrlChange(page, BASE + U0)
    const U1 = rel(page.url()); const nav1 = await ev(page, () => __olc.navCur())
    r.kanit = { kaynak: U0, hedef: U1 }
    r.olcutler.ekran_kimligi = V(nav0 === nav1 && U1.split('?')[0] === U0.split('?')[0] ? 'gecti' : 'kaldi', `${navName(nav0)} → ${navName(nav1)}, ${U0} → ${U1}`)
    await page.goBack({ waitUntil: 'domcontentloaded' }).catch(() => {}); await settle(page, 800)
    const UB = rel(page.url())
    r.olcutler.tarayici_geri = V(UB === U0 ? 'gecti' : 'uygulanamaz', UB === U0 ? `geri kaynağa döndü` : `yerinde değişim adresi değiştiriyor (replace): tarayıcı geri ekrandan çıkar → ${UB || '(önceki sayfa)'}`)
    r.olcutler.ekran_degisimi = V(nav0 === nav1 ? 'gecti' : 'kaldi', nav0 === nav1 ? '0' : '1')
    if (Object.values(r.olcutler).some((o) => o.durum === 'kaldi')) r.ekran.push(await shot(page, `${t.id}-${ROL}-${cihaz}`))
    r.durum = 'olculdu'
  } catch (e) { r.durum = 'hata'; r.hata = clean(e.message).slice(0, 240) } finally { await page.close() }
  return r
}
async function measureDeep(t, cihaz) {
  const ctx = await session(cihaz)
  const r = { gecis: t.id, ad: t.ad, rol: ROL, cihaz, olcutler: {}, kanit: { adresler: [] }, ekran: [] }
  let pass = 0
  for (const a of t.adresler) {
    const page = await ctx.newPage()
    try {
      await goto(page, a)
      const d = await ev(page, () => ({ headings: __olc.headings(), back: __olc.back(), nav: __olc.navCur(), panel: __olc.panelTitle() }))
      const url = rel(page.url())
      const missing = d.headings.some((h) => /bulunamadı|alınamadı|erişim/i.test(h))
      // `beklenen` may differ per role ({ user: …, varsayilan: … }): an Ar.Gör's person is in the Sıra (ADR-0029 madde 4).
      const beklenen = t.beklenen && typeof t.beklenen === 'object' ? t.beklenen[ROL] ?? t.beklenen.varsayilan : t.beklenen
      const ok = !missing && (!beklenen || url.split('?')[0] === beklenen)
      pass += ok ? 1 : 0
      r.kanit.adresler.push(`${a} → ${url}; menü ${navName(d.nav)}; geri ${d.back ? '"' + d.back.text + '"' : 'yok'}; başlık ${clean(d.panel ?? d.headings.slice(-1)[0])}${missing ? ' (KAYIT YOK)' : ''}`)
      if (!ok) r.ekran.push(await shot(page, `${t.id}-${ROL}-${cihaz}-${r.kanit.adresler.length}`))
    } catch (e) { r.kanit.adresler.push(`${a} → hata ${clean(e.message).slice(0, 80)}`) } finally { await page.close() }
  }
  r.olcutler.derin_baglanti = V(pass === t.adresler.length ? 'gecti' : 'kaldi', r.kanit.adresler.join(' || '))
  r.olcutler.geri_baglantisi = V('uygulanamaz', 'derin bağlantıda kaynak yok; geri metni kanıtta')
  r.durum = 'olculdu'
  return r
}
async function measureLogin(t, cihaz) {
  // Oturumsuz yeni bağlam; test hesabı yalnız koddan okunur, hiçbir yere yazılmaz.
  const ctx = await browser.newContext(cihaz === 'telefon' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } })
  ctx.setDefaultTimeout(OP)
  const page = await ctx.newPage()
  const r = { gecis: t.id, ad: t.ad, rol: ROL, cihaz, muaf: true, olcutler: {}, kanit: {}, ekran: [] }
  try {
    await goto(page, t.hedef)
    r.kanit.oturumsuz = rel(page.url())
    const a = acc(ACCOUNT)
    const dept = page.getByRole('link', { name: /^GMİM/ }).locator('visible=true').first()
    if (await dept.isVisible().catch(() => false)) { await press(page, dept, cihaz); await settle(page, 500) }
    await page.locator('input[name=email]').fill(a.email)
    await page.locator('input[name=password]').fill(a.password)
    await page.locator('input[name=password]').press('Enter')
    await page.waitForURL((u) => !u.pathname.match(/^\/$/), { timeout: OP }).catch(() => {})
    await settle(page, 1000)
    const U = rel(page.url())
    r.kanit.giris_sonrasi = U
    r.olcutler.derin_baglanti = V(U.split('?')[0] === t.hedef ? 'gecti' : 'kaldi', `${r.kanit.oturumsuz} → giriş → ${U}`)
    r.durum = 'olculdu'
  } catch (e) { r.durum = 'hata'; r.hata = clean(e.message).slice(0, 200) } finally { await ctx.close() }
  return r
}

const t0 = Date.now()
try {
  for (const t of gecisler) {
    if (ONLY && !ONLY.includes(t.id)) continue
    for (const cihaz of t.cihazlar ?? ['masaustu', 'telefon']) {
      let r
      if (!t.roller.includes(ROL)) continue
      if (t.tur === 'olculemez') r = { gecis: t.id, ad: t.ad, rol: ROL, cihaz, durum: 'olculemedi', neden: t.neden, olcutler: {} }
      else if (t.tur === 'ust') r = await measureTop(t, cihaz)
      else if (t.tur === 'yerinde') r = await measureInPlace(t, cihaz)
      else if (t.tur === 'derin') r = await measureDeep(t, cihaz)
      else if (t.tur === 'giris') r = await measureLogin(t, cihaz)
      else r = await measureRecord(t, cihaz)
      if (t.not) r.not = t.not
      results.push(r)
      const k = Object.values(r.olcutler ?? {}).filter((o) => o.durum === 'kaldi').length
      console.log(`${((Date.now() - t0) / 1000).toFixed(0)}s ${t.id} ${ROL} ${cihaz} ${r.durum}${r.neden ? ' (' + r.neden.slice(0, 60) + ')' : ''}${r.hata ? ' HATA ' + r.hata.slice(0, 80) : ''} kaldı=${k}`)
      fs.writeFileSync(path.join(OUT, `sonuc-${ROL}.json`), JSON.stringify({ rol: ROL, engellenen_yazma_istegi: blocked, sonuclar: results }, null, 1))
    }
  }
} finally {
  for (const c of Object.values(ctxs)) await c.close().catch(() => {})
  await browser.close()
}
console.log('bitti', ROL, results.length, 'satır; engellenen yazma isteği', blocked)
