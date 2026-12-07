// Arayüz envanteri (Brad Frost): her ekranda liste+kayıt yerleşimi, satır, hover/seçili zemin, geri bağlantısı,
// bölüm etiketi, sayfa başı ölçülür. Yalnız okur: GET/HEAD/OPTIONS dışı her istek engellenir (giriş hariç).
// Tek rol ve genişlik: OLCUM_CIKTI=<klasör> [BASE=<dev sunucusu>] node envanter.mjs <admin|user> <1440|1280|390>
// (BASE varsayılanı gezinme/lib.mjs'te: http://localhost:3002)
// Hepsi ve karşılaştırma: kosu.sh. Runbook: docs/runbooks/arayuz-envanteri.md
import fs from 'node:fs'
import path from 'node:path'
import { launch, login, settle, BASE, OUT } from '../gezinme/lib.mjs'
import { YERLESIM } from './sayim.mjs'
import { tara } from './tara.mjs'
import { saltOkunurOnizleme } from './sorvey.mjs'

const ROL = process.argv[2]
const GENISLIK = Number(process.argv[3])
const ACCOUNT = { admin: 'e2e-admin-gmim', user: 'e2e-user-gmim' }[ROL]
if (!ACCOUNT || ![1440, 1280, 390].includes(GENISLIK)) throw new Error('kullanım: <admin|user> <1440|1280|390>')
const SHOTS = path.join(OUT, 'ekran')
fs.mkdirSync(SHOTS, { recursive: true })
const OP = 15000
const sorvey = process.env.SORVEY === '1'
if (sorvey && !['localhost', '127.0.0.1', '[::1]'].includes(new URL(BASE).hostname)) {
  throw new Error('Sörvey yalnız yerel staging sunucusunda koşar')
}
const tema = process.env.TEMA === 'koyu' ? 'koyu' : 'acik'
const kuyruklar = ['onaylar', 'sira', 'personel']

const SCREENS = [
  ['gelen', '/dashboard'],
  ['onaylar', '/management/approvals', 'admin'],
  ['gorevler', '/tasks'],
  ['takvim', '/calendar'],
  ['sira', '/points'],
  ['personel', '/people', 'admin'],
  ['duyurular', '/announcements'],
  ['hesap', '/account'],
].filter(([, , only]) => !only || only === ROL).filter(([e]) => !process.env.SADECE || process.env.SADECE.split(',').includes(e))

// Sayfada çalışır: modül sabitine erişemez, yerleşim etiketlerini argüman olarak alır (sayim.mjs YERLESIM).
const HELPERS = (ETIKET) => {
  document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = 'nextjs-portal{display:none!important}'; document.head.appendChild(st) })
  const EMAIL = /[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g
  const metni = (e) => (e?.innerText || e?.getAttribute?.('aria-label') || '').replace(EMAIL, '[e-posta]').replace(/\s+/g, ' ').trim().slice(0, 70)
  const gorunur = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[inert], [aria-hidden="true"]')
  const kutu = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } }
  const font = (e) => { const s = getComputedStyle(e); return `${parseFloat(s.fontSize)}/${s.fontWeight}` }
  let tokens
  const tokenOf = (color) => {
    if (!tokens) {
      tokens = {}
      for (const t of ['surface-hover', 'surface-selected', 'surface', 'canvas', 'surface-sunken', 'accent-gmim-soft', 'ink', 'ink-secondary', 'ink-muted', 'accent-gmim-ink', 'hairline', 'hairline-strong']) {
        const p = document.createElement('div'); p.style.background = `var(--${t})`; document.body.appendChild(p)
        const c = getComputedStyle(p).backgroundColor; tokens[c] = tokens[c] ? tokens[c] + '|' + t : t; p.remove()
      }
    }
    return tokens[color] ?? color
  }
  const where = (e) => {
    const out = []
    for (let n = e; n && n !== document.body && out.length < 4; n = n.parentElement) {
      const k = n.dataset?.part ? `part=${n.dataset.part}` : n.dataset?.slot ? `slot=${n.dataset.slot}` : n.tagName === 'HEADER' || n.tagName === 'MAIN' || n.tagName === 'ASIDE' ? n.tagName.toLowerCase() : null
      if (k) out.push(k)
    }
    return out.join(' < ')
  }
  const rowEls = () => [...document.querySelectorAll('li[data-part="row"], li[data-part="point-row"]:not([aria-hidden="true"]), [data-part="account-row"]')].filter(gorunur).filter((e) => !e.closest('nav, [data-part="notification-panel"]'))
  window.__inv = {
    rowCount: () => rowEls().length,
    rowLink(i) { const r = rowEls()[i]; const a = r?.querySelector('a[href]'); return a ? a.getAttribute('href') : null },
    rowRect(i) { const r = rowEls()[i]; return r ? kutu(r) : null },
    titleCenter(i) {
      const r = rowEls()[i]; if (!r) return null
      const t = r.querySelector('[data-slot="title"], [data-slot="name"]') || r
      const b = t.getBoundingClientRect(); return { x: Math.round(b.left + Math.min(40, b.width / 2)), y: Math.round(b.top + b.height / 2) }
    },
    selectedIndex() { return rowEls().findIndex((r) => r.querySelector('[aria-current], [aria-selected="true"]') || r.matches('[aria-current]') || [...r.querySelectorAll('*')].some((e) => tokenOf(getComputedStyle(e).backgroundColor).split('|').includes('surface-selected'))) },
    snapBg(i) {
      const r = rowEls()[i]
      if (!r) return false
      this._snap = [r, ...r.querySelectorAll('*')].map((e) => [e, getComputedStyle(e).backgroundColor])
      this._row = r
      return true
    },
    diffBg() {
      const li = this._row, lr = li.getBoundingClientRect()
      const pane = li.closest('[data-slot="queue-list"], [data-part="side-layout"] > div, ul, ol') || li.parentElement
      const changed = this._snap.filter(([e, c]) => getComputedStyle(e).backgroundColor !== c)
      return changed.map(([e]) => zone(e, li, lr, pane))
    },
    selectedZone() {
      const rows = rowEls()
      for (const li of rows) {
        const e = [li, ...li.querySelectorAll('*')].find((x) => tokenOf(getComputedStyle(x).backgroundColor).split('|').includes('surface-selected'))
        if (e) return zone(e, li, li.getBoundingClientRect(), li.closest('ul, ol') || li.parentElement)
      }
      return null
    },
    measure() {
      const main = document.querySelector('main')
      const ms = getComputedStyle(main)
      const content = { left: Math.round(main.getBoundingClientRect().left + parseFloat(ms.paddingLeft)), right: Math.round(main.getBoundingClientRect().right - parseFloat(ms.paddingRight)) }
      // 1. Yerleşim
      const q = document.querySelector('[data-part="queue-layout"]')
      const side = document.querySelector('[data-part="side-layout"]')
      const panel = [...document.querySelectorAll('[data-part="record-panel"]')].find(gorunur)
      const page = [...document.querySelectorAll('[data-part="record-page"]')].find(gorunur)
      const sheet = [...document.querySelectorAll('[role="dialog"]')].find((e) => gorunur(e) && e.querySelector('[data-part="record-page"], h2'))
      let layout = { tur: ETIKET.liste, parca: null }
      if (q && gorunur(q)) {
        const l = q.querySelector('[data-slot="queue-list"]'), rr = q.querySelector('[data-slot="queue-record"]'), ls = getComputedStyle(l)
        layout = { tur: ETIKET.kuyruk, parca: 'QueueLayout (src/components/design-system/queue-layout.tsx)', liste: kutu(l).w, kayit: kutu(rr).w, ayrac: `border-right ${ls.borderRightWidth} ${tokenOf(ls.borderRightColor)}`, kayitOkumaGenisligi: kutu(rr.querySelector('.max-w-\\(--read-w\\)') || rr).w }
      } else if (side && gorunur(side) && panel) {
        const ps = getComputedStyle(panel)
        layout = { tur: ETIKET.yanKap, parca: 'RecordNavigation yan-kap + RecordContainer mode="side" (src/components/entity/record-navigation.tsx, record-container.tsx)', liste: kutu(side.firstElementChild).w, kayit: kutu(panel).w, ayrac: `border-left ${ps.borderLeftWidth} ${tokenOf(ps.borderLeftColor)} + gap ${getComputedStyle(side).columnGap}`, zemin: tokenOf(ps.backgroundColor) }
      } else if (panel) {
        const ps = getComputedStyle(panel)
        layout = { tur: ETIKET.peek, parca: 'RecordContainer mode="panel" (record-container.tsx)', liste: content.right - content.left, kayit: kutu(panel).w, ayrac: `gölge ${ps.boxShadow === 'none' ? 'yok' : 'var'}; liste daralmaz (üstüne biner)`, zemin: tokenOf(ps.backgroundColor) }
      } else if (page) {
        layout = { tur: ETIKET.tamSayfa, parca: 'RecordContainer mode="page" (record-container.tsx)', kayit: kutu(page).w, liste: 0, ayrac: 'yok' }
      } else if ([...document.querySelectorAll('[data-part="event-card"]')].some(gorunur)) {
        const kart = [...document.querySelectorAll('[data-part="event-card"]')].find(gorunur), cs = getComputedStyle(kart)
        layout = { tur: ETIKET.olayKarti, parca: 'event-card (src/features/calendar/components/event-card.tsx)', liste: content.right - content.left, kayit: kutu(kart).w, ayrac: `gölge ${cs.boxShadow === 'none' ? 'yok' : 'var'}; takvimin üstüne biner`, zemin: tokenOf(cs.backgroundColor) }
      } else if (sheet) {
        layout = { tur: ETIKET.alttanSayfa, parca: 'RecordContainer mode="sheet"', kayit: kutu(sheet).w }
      }
      layout.panel = kutu(main)
      // 6. Sayfa başı
      const h1s = [...document.querySelectorAll('h1')].filter((e) => gorunur(e) && !e.classList.contains('sr-only'))
      const h1 = h1s[0]
      const header = main.querySelector('header')
      let bas = null
      if (h1) {
        const hr = kutu(h1)
        const meta = header && gorunur(header) ? [...header.querySelectorAll('p')].find(gorunur) : null
        const acts = header && gorunur(header) ? [...header.querySelectorAll('button, a')].filter((e) => gorunur(e) && !h1.contains(e) && !e.closest('[data-part="view-row"], [data-part="screen-back"]') && !e.querySelector('svg.lucide-chevron-left')) : []
        bas = {
          baslik: metni(h1), font: font(h1), x: hr.x, y: hr.y, solKenarFarki: hr.x - content.left, yer: where(h1),
          aciklama: meta ? { metin: metni(meta), font: font(meta), ayniSatir: Math.abs(kutu(meta).y - hr.y) < 8 } : null,
          eylemler: acts.map((a) => { const ar = kutu(a); const s = getComputedStyle(a); return { metin: metni(a).slice(0, 30), x: ar.x, sagBosluk: content.right - (ar.x + ar.w), h: ar.h, zemin: tokenOf(s.backgroundColor), ayniSatir: Math.abs((ar.y + ar.h / 2) - (hr.y + hr.h / 2)) < 12 } }),
          gorunumSatiri: !!main.querySelector('[data-part="view-row"]'),
          yapiskan: header ? getComputedStyle(header).position : null, yukseklik: header ? kutu(header).h : null,
        }
      }
      // 5. Bölüm etiketleri ve bölüm başı eylemleri
      const labels = [...document.querySelectorAll('h2, h3, span, p, div')].filter((e) => gorunur(e) && e.classList.contains('text-section-label') && e.childElementCount <= 1 && metni(e).length < 60).filter((e) => !e.closest('nav'))
      const bolum = labels.slice(0, 8).map((e) => {
        const s = getComputedStyle(e), er = kutu(e)
        const sec = e.closest('section') || e.parentElement
        const tumu = [...sec.querySelectorAll('a, button')].filter((b) => gorunur(b) && /^(Tümü|Tümünü|Hepsi)|daha$|Tümü \(/.test(metni(b)))
        return {
          metin: metni(e), etiket: e.tagName.toLowerCase(), font: font(e), renk: tokenOf(s.color), altBosluk: s.marginBottom, x: er.x, solKenarFarki: er.x - content.left, yer: where(e),
          eylem: tumu.slice(0, 2).map((b) => { const br = kutu(b); return { metin: metni(b).slice(0, 30), konum: Math.abs(br.y - er.y) < 10 ? 'etiket satırında sağda' : br.y > er.y ? 'listenin altında' : 'üstte', x: br.x, font: font(b), renk: tokenOf(getComputedStyle(b).color) } }),
        }
      })
      // 2. Liste satırı
      const rows = rowEls()
      const satir = rows.slice(0, 3).map((li) => {
        const lr = kutu(li)
        const body = li.querySelector('[data-slot="body"]') || li.querySelector(':scope > span, :scope > a > span, :scope > div')
        const bs = body ? getComputedStyle(body) : null
        const title = li.querySelector('[data-slot="title"], [data-slot="name"]')
        const meta = li.querySelector('[data-slot="meta"], [data-slot="role"], [data-slot="queue"]')
        const lh = title ? parseFloat(getComputedStyle(title).lineHeight) : 0
        return {
          parca: li.dataset.part, h: lr.h, w: lr.w, dolgu: bs ? `${bs.paddingTop}/${bs.paddingBottom}` : null,
          baslik: title ? { font: font(title), renk: tokenOf(getComputedStyle(title).color), satir: lh ? Math.round(kutu(title).h / lh) : null } : null,
          meta: meta ? { font: font(meta), renk: tokenOf(getComputedStyle(meta).color), baslikla: title ? (Math.abs(kutu(meta).y + kutu(meta).h / 2 - (kutu(title).y + kutu(title).h / 2)) < 6 ? 'aynı satır' : 'alt satır') : null } : null,
          deger: !!li.querySelector('[data-slot="value"], [data-slot="points"]'), yan: !!li.querySelector('[data-slot="aside"]'), secim: !!li.querySelector('input[type=checkbox]'),
          gorselSatir: title && meta ? (Math.abs(kutu(meta).y - kutu(title).y) < 6 ? 1 : 2) : 1,
          solKenarFarki: (title ? kutu(title).x : lr.x) - content.left,
        }
      })
      // 4. Geri bağlantısı ve kayıt başı
      const backs = [...document.querySelectorAll('a')].filter((a) => gorunur(a) && !a.closest('nav') && a.querySelector('svg.lucide-chevron-left'))
      const geri = backs.slice(0, 3).map((a) => {
        const ar = kutu(a), s = getComputedStyle(a)
        const box = a.closest('[data-part="record-panel"], [data-part="record-page"], [data-slot="queue-record"], header, main') || main
        const hs = [...box.querySelectorAll('h1, h2')].filter((h) => gorunur(h) && !h.classList.contains('sr-only') && !a.contains(h))
        const h = hs[0] || h1
        const hr = h ? kutu(h) : null
        return {
          metin: metni(a), font: font(a), renk: tokenOf(s.color), x: ar.x, y: ar.y, h: ar.h, yer: where(a),
          baslik: h ? metni(h).slice(0, 40) : null,
          konum: hr ? (Math.abs((ar.y + ar.h / 2) - (hr.y + hr.h / 2)) < 12 ? 'başlık satırında' : ar.y < hr.y ? 'başlığın üstünde' : 'başlığın altında') : 'başlık yok',
          metinX: Math.round((a.querySelector('span') || a).getBoundingClientRect().left), ikonX: Math.round(a.querySelector('svg').getBoundingClientRect().left),
          baslikX: hr?.x ?? null, solHizaFarki: hr ? Math.round(a.querySelector('svg').getBoundingClientRect().left) - hr.x : null, icerikSolFarki: ar.x - content.left,
          ustBar: a.closest('.max-lg\\:fixed') ? 'telefon üst çubuğu' : null,
        }
      })
      const head = [...document.querySelectorAll('[data-slot="record-head"]')].find(gorunur)
      const kayitBasi = head ? { yer: where(head), h: kutu(head).h, x: kutu(head).x, cocuklar: [...head.children].filter(gorunur).map((c) => c.dataset.slot || c.tagName.toLowerCase() + (c.getAttribute('aria-label') ? `[${c.getAttribute('aria-label').slice(0, 20)}]` : '')) } : null
      const recHeading = (() => { const c = panel || page || q?.querySelector('[data-slot="queue-record"]'); const h = c && [...c.querySelectorAll('h1, h2')].find((x) => gorunur(x) && !x.classList.contains('sr-only')); return h ? { metin: metni(h).slice(0, 40), font: font(h), x: kutu(h).x } : null })()
      return { adres: location.pathname + location.search, icerik: content, yerlesim: layout, bas, bolum, satirSayisi: rows.length, satir, secili: this.selectedZone(), geri, kayitBasi, kayitBasligi: recHeading }
    },
    regions() {
      const main = document.querySelector('main')
      const pick = (sel) => { const e = [...document.querySelectorAll(sel)].find(gorunur); return e ? kutu(e) : null }
      const rows = rowEls().slice(0, 3)
      const rr = rows.length ? (() => { const a = kutu(rows[0]), b = kutu(rows[rows.length - 1]); return { x: a.x, y: a.y, w: Math.max(a.w, b.w), h: b.y + b.h - a.y } })() : null
      const back = [...document.querySelectorAll('a')].find((a) => gorunur(a) && !a.closest('nav') && a.querySelector('svg.lucide-chevron-left'))
      const label = [...document.querySelectorAll('.text-section-label')].find((e) => gorunur(e) && !e.closest('nav'))
      const h1 = [...document.querySelectorAll('h1')].find((e) => gorunur(e) && !e.classList.contains('sr-only'))
      return {
        yerlesim: kutu(main), bas: pick('main header') || (h1 ? kutu(h1) : null), satir: rr,
        geri: back ? (() => { const b = kutu(back); const c = back.closest('[data-slot="record-head"], [data-part="record-page"], header, main') || main; const cr = kutu(c); return { x: cr.x, y: b.y - 12, w: Math.min(cr.w, 700), h: b.h + 90 } })() : null,
        bolum: label ? (() => { const b = kutu(label); const s = label.closest('section') || label.parentElement; const sr = kutu(s); return { x: sr.x, y: b.y, w: sr.w, h: Math.min(sr.h - (b.y - sr.y), 260) } })() : null,
      }
    },
  }
  function zone(e, li, lr, pane) {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e)
    const pr = pane.getBoundingClientRect()
    return {
      eleman: e.tagName.toLowerCase() + (e.dataset.slot ? `[slot=${e.dataset.slot}]` : ''), zemin: tokenOf(s.backgroundColor), kose: s.borderTopLeftRadius,
      x: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), satirW: Math.round(lr.width), satirOrani: +(r.width / lr.width).toFixed(2),
      solTasma: Math.round(lr.left - r.left), sagEksik: Math.round(lr.right - r.right), bolmeW: Math.round(pr.width),
    }
  }
}

const browser = await launch()
const out = {
  rol: ROL, genislik: GENISLIK, tema, sadece: process.env.SADECE?.split(','),
  kosuKimligi: process.env.OLCUM_KOSU_KIMLIGI,
  tarih: new Date().toISOString(), engellenen: 0, olcumler: [], hatalar: [],
}
try {
  const page = await login(browser, ACCOUNT, GENISLIK === 390)
  const ctx = page.context()
  await page.emulateMedia({ colorScheme: tema === 'koyu' ? 'dark' : 'light' })
  ctx.setDefaultTimeout(OP); ctx.setDefaultNavigationTimeout(OP)
  if (GENISLIK === 1280) await page.setViewportSize({ width: 1280, height: 900 })
  await ctx.addInitScript(HELPERS, YERLESIM)
  await ctx.route('**/*', async (route) => {
    const req = route.request()
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method())) return route.continue()
    if (sorvey && await saltOkunurOnizleme(req.method(), req.url(), BASE, req.headers()['content-type'], req.postDataBuffer())) {
      return route.continue()
    }
    out.engellenen++
    return route.abort()
  })

  async function shot(name, r, pad = 12) {
    if (!r || r.w < 4 || r.h < 4) return null
    const vp = page.viewportSize()
    const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad)
    const clip = { x, y, width: Math.min(vp.width - x, r.w + pad * 2), height: Math.min(vp.height - y, r.h + pad * 2) }
    if (clip.width < 4 || clip.height < 4) return null
    const f = `${name}.png`
    try {
      await page.screenshot({ path: path.join(SHOTS, f), clip, timeout: OP, mask: [page.getByText(/[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/).filter({ visible: true })], maskColor: '#64748b' })
      return f
    } catch (e) {
      out.hatalar.push(`${f}: ${e.message.slice(0, 80)}`)
      return null
    }
  }

  async function record(ekran, durum) {
    await page.mouse.move(1, 1)
    await page.waitForTimeout(150)
    if (GENISLIK >= 1280 && kuyruklar.includes(ekran)) {
      const bolme = page.locator('[data-slot="queue-record"]:visible')
      if (await bolme.count()) {
        const yigin = durum === 'ic-kayit' ? '[data-part="stack-step"] ' : ''
        await bolme.locator(`${yigin}:is(h1, h2):not(.sr-only):visible`).first().waitFor()
      }
    }
    const m = await page.evaluate(() => window.__inv.measure())
    const base = `${ekran}-${durum}-${ROL}-${GENISLIK}${tema === 'koyu' ? '-koyu' : ''}`
    if (kuyruklar.includes(ekran)) {
      const scope = m.yerlesim.tur === YERLESIM.kuyruk ? '[data-slot="queue-list"]' : 'main'
      m.seciliSatir = await page.locator(`${scope} a[data-record-focus]:visible`).evaluateAll((links) => links.findIndex((link) => link.getAttribute('aria-current') === 'true'))
      m.tema = await page.locator('html').evaluate((html) => html.classList.contains('dark') ? 'koyu' : 'acik')
      if (m.tema !== tema) out.hatalar.push(`${base}: ${tema} tema yüklenmedi`)
      m.kapat = await page.getByRole('button', { name: 'Paneli kapat (Esc)', exact: true }).count() > 0
    }
    const reg = await page.evaluate(() => window.__inv.regions())
    m.goruntu = {
      yerlesim: await shot(`yerlesim-${base}`, reg.yerlesim, 0),
      bas: await shot(`bas-${base}`, reg.bas),
      satir: await shot(`satir-${base}`, reg.satir),
      geri: await shot(`geri-${base}`, reg.geri, 4),
      bolum: await shot(`bolum-${base}`, reg.bolum),
    }
    if (m.secili) {
      const idx = await page.evaluate(() => window.__inv.selectedIndex())
      if (idx >= 0) m.goruntu.secili = await shot(`secili-${base}`, await page.evaluate((i) => window.__inv.rowRect(i), idx), 16)
    }
    // 3. Üzerine gelme: seçili olmayan ilk satır; dokunmatikte yok.
    if (GENISLIK !== 390 && m.satirSayisi > 0) {
      const sel = await page.evaluate(() => window.__inv.selectedIndex())
      const i = sel === 0 ? (m.satirSayisi > 1 ? 1 : -1) : 0
      if (i >= 0) {
        const merkez = await page.evaluate((sira) => window.__inv.titleCenter(sira), i)
        if (merkez && await page.evaluate((sira) => window.__inv.snapBg(sira), i)) {
          await page.mouse.move(merkez.x, merkez.y)
          await page.waitForTimeout(350)
          m.hover = await page.evaluate(() => window.__inv.diffBg())
          m.goruntu.hover = await shot(`hover-${base}`, await page.evaluate((sira) => window.__inv.rowRect(sira), i), 16)
          await page.mouse.move(1, 1)
        }
      }
    }
    out.olcumler.push({ ekran, durum, ...m })
    console.log(ekran, durum, m.yerlesim.tur, m.satirSayisi, (m.geri[0]?.metin) ?? '-')
  }

  async function openFirst(scopeSel, ekran, envantereEkle = true) {
    // İlk satır bağlantısı; yoksa kayıt açan ilk öğe.
    if (ekran === 'takvim') {
      await page.locator('main [data-record-focus^="event:"]:visible').first().click({ timeout: OP })
      await settle(page, 700)
      if (envantereEkle) await record(ekran, 'kart')
      const secici = envantereEkle ? '[data-part="event-card"] a[href]:visible' : '[data-part="event-card"] a[href]:visible, [role="dialog"] a[href]:visible'
      const link = page.locator(secici).first()
      if (!(await link.count())) return false
      await link.click({ timeout: OP })
      await page.waitForTimeout(400); await settle(page, 700)
      return true
    }
    const loc = page.locator(`${scopeSel} li[data-part="row"] a[href], ${scopeSel} li[data-part="point-row"] a[href], ${scopeSel} [data-record-focus]:not([data-record-focus=""]):not(nav *)`)
    const n = await loc.count()
    const ilk = GENISLIK >= 1280 && kuyruklar.includes(ekran) ? 1 : 0
    for (let i = ilk; i < Math.min(n, 6); i++) {
      const el = loc.nth(i)
      if (!(await el.isVisible())) continue
      const cur = await el.getAttribute('aria-current')
      if (cur) continue
      const before = page.url()
      await el.click({ timeout: OP })
      await page.waitForTimeout(400)
      await settle(page, 700)
      if (page.url() !== before || (await page.evaluate(() => !!document.querySelector('[data-part="record-panel"], [data-part="record-page"]')))) return true
    }
    return false
  }

  if (sorvey) {
    out.hucreler = await tara({ page, base: BASE, rol: ROL, w: GENISLIK, tema, openFirst, shot, sadece: out.sadece })
  }
  for (const [ekran, url] of sorvey ? [] : SCREENS) {
    try {
      await page.goto(BASE + url, { waitUntil: 'domcontentloaded' })
      await settle(page, 900)
      await record(ekran, 'liste')
      if (ekran === 'hesap') continue
      const liste = GENISLIK >= 1280 && kuyruklar.includes(ekran) && await page.locator('[data-slot="queue-list"]:visible').count()
      if (await openFirst(liste ? '[data-slot="queue-list"]' : 'main', ekran)) {
        await settle(page, 900)
        await record(ekran, 'kayit')
        // Kaydın içinden bir kişi kaydına geçiş (geri bağlantısı "‹ kaynak").
        const inner = page.locator('[data-part="record-panel"] a[href*="person"], [data-part="record-panel"] a[href*="/people/"], [data-slot="queue-record"] a[href*="/people/"], [data-slot="queue-record"] a[href*="person"], [data-part="record-page"] a[href*="/people/"], [data-part="record-page"] a[href*="person"]')
        const kisiBaglantisi = await inner.count()
        for (let i = 0; i < kisiBaglantisi; i++) {
          const el = inner.nth(i)
          if (!(await el.isVisible())) continue
          await el.click({ timeout: OP })
          await page.waitForTimeout(400)
          await settle(page, 700)
          await record(ekran, 'ic-kayit')
          break
        }
      } else out.hatalar.push(`${ekran}: kayıt açılamadı`)
    } catch (e) {
      out.hatalar.push(`${ekran}: ${e.message.slice(0, 120)}`)
    }
  }
  // Doğrudan kayıt adresleri (kaynaksız açılış).
  for (const [ekran, sel] of sorvey || process.env.SADECE ? [] : [['gorev-sayfasi', '/tasks'], ['duyuru-sayfasi', '/announcements']]) {
    try {
      await page.goto(BASE + sel, { waitUntil: 'domcontentloaded' }); await settle(page, 700)
      const href = await page.evaluate(() => window.__inv.rowCount() ? window.__inv.rowLink(0) : null)
      if (!href) { out.hatalar.push(`${ekran}: satır yok`); continue }
      const id = href.split('?')[0].split('/').pop()
      const direct = href.startsWith('/tasks/') || href.startsWith('/announcements/') ? href.split('?')[0] : `${sel}/${id}`
      await page.goto(BASE + direct, { waitUntil: 'domcontentloaded' }); await settle(page, 900)
      await record(ekran, 'dogrudan')
    } catch (e) { out.hatalar.push(`${ekran}: ${e.message.slice(0, 120)}`) }
  }
} finally {
  fs.writeFileSync(path.join(OUT, `${sorvey ? 'sorvey' : 'sonuc'}-${ROL}-${GENISLIK}${tema === 'koyu' ? '-koyu' : ''}${process.env.SADECE ? "-" + process.env.SADECE : ""}.json`), JSON.stringify(out, null, 1))
  await browser.close()
}
