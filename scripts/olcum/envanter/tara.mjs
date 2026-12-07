// Arayüz envanterinin sörvey koşusu. Oturumu, ağ korumasını ve ekran ölçümünü envanter.mjs sağlar.
import { settle } from '../gezinme/lib.mjs'
import { YERLESIM } from './sayim.mjs'
import { YUZEYLER } from './sorvey-kapsami.mjs'
import { kapsamHucreleri } from './sorvey.mjs'

const TIMEOUT = 6500
const KAYIT = '[data-slot="queue-record"], [data-part="record-panel"], [data-part="record-page"]'
const YIGIN = '[data-part="stack-step"]'
const EMAIL = /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g
const temiz = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, '').replace(EMAIL, '[e-posta]').replace(/\s+/g, ' ').slice(0, 180)

const gorunen = (page, secici) => page.locator(secici).filter({ visible: true }).first()

function alanlariOku({ acilis, kayit, ilkSecili, yatayTasma, cihaz, w, secim, kapat }) {
  return {
    yerlesim: kayit.yerlesim.tur,
    ilkSecili,
    bolmeSabit: !!(acilis && acilis.yerlesim.tur === YERLESIM.kuyruk && kayit.yerlesim.tur === YERLESIM.kuyruk &&
      acilis.yerlesim.liste === kayit.yerlesim.liste && acilis.yerlesim.kayit === kayit.yerlesim.kayit),
    kayitSecili: secim,
    kapat,
    yatayTasma,
    bugunKosesiz: cihaz.bugunKosesiz,
    takvimSeciciOlculeri: cihaz.takvimSeciciOlculeri,
    genislik: w,
  }
}

async function gozlem(hedef) {
  return hedef.evaluate((e) => {
    const visible = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
    const root = document.documentElement
    const list = document.querySelector('[data-slot="queue-list"]')
    const rows = list ? [...list.querySelectorAll('a[data-record-focus]')].filter(visible) : []
    const today = [...document.querySelectorAll('[data-layout="desktop"] [data-cell]')].find((el) =>
      visible(el) && getComputedStyle(el).outlineStyle !== 'none',
    )
    const select = [...document.querySelectorAll('select')].find((el) =>
      visible(el) && [...el.labels].some((label) => label.textContent?.trim() === 'Kimin takvimi'),
    )
    let selectFits
    if (select) {
      const probe = document.createElement('span')
      probe.style.cssText = 'position:absolute;height:var(--control-h);border:1px solid var(--control-border)'
      document.body.append(probe)
      selectFits = Math.round(select.getBoundingClientRect().height) === Math.round(probe.getBoundingClientRect().height) &&
        getComputedStyle(select).borderTopColor === getComputedStyle(probe).borderTopColor
      probe.remove()
    }
    const clip = e.getBoundingClientRect()
    return {
      rect: { x: Math.round(clip.x), y: Math.round(clip.y), w: Math.round(clip.width), h: Math.round(clip.height) },
      tema: root.classList.contains('dark') ? 'koyu' : 'acik',
      ilkSecili: !!(rows[0]?.getAttribute('aria-current') === 'true' && document.querySelector('[data-slot="queue-record"] h2')),
      // A row may extend into the record inset. Count only overflow past the viewport.
      yatayTasma: root.scrollWidth > root.clientWidth + 1,
      secim: !!document.querySelector('li:is([data-part="row"],[data-part="point-row"]) a[aria-current]'),
      kapat: [...document.querySelectorAll('button[aria-label^="Paneli kapat"]')].some(visible),
      cihaz: {
        bugunKosesiz: today ? parseFloat(getComputedStyle(today).borderTopLeftRadius) === 0 : undefined,
        takvimSeciciOlculeri: selectFits,
      },
    }
  })
}

async function git(page, base, url) {
  await page.goto(base + url, { waitUntil: 'domcontentloaded' })
  await settle(page, 500)
}

async function excelDosyasiHazirla(page) {
  const response = await page.request.get(new URL('/api/people?department=GMIM', page.url()).href)
  if (!response.ok()) throw new Error('GMİM listesi önizleme için okunamadı')
  const people = await response.json()
  const { utils, write } = (await import('xlsx')).default
  const wb = utils.book_new()
  for (const person of people) {
    const sheet = utils.aoa_to_sheet([['Sayı', 'Görev', 'Saat', 'Tarih', 'Puan']])
    utils.book_append_sheet(wb, sheet, person.name.slice(0, 31))
  }
  const buffer = write(wb, { type: 'buffer', bookType: 'xlsx' })
  await page.locator('input[type="file"]').setInputFiles({ name: 'sorvey-onizleme.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer })
}

// Keep a form-only example in one browser page. The guarded browser context blocks submissions.
async function tarayiciGetYaniti(page, url, yanit) {
  const handler = async (route) => {
    if (route.request().method() !== 'GET') return route.fallback()
    const result = await route.fetch()
    if (!result.ok()) return route.fulfill({ response: result })
    return route.fulfill({ status: 200, json: yanit(await result.json()) })
  }
  await page.route(url, handler)
  return () => page.unroute(url, handler)
}

// The manager's exam focus hides approval actions on staging. Show an existing pending approval in this page.
async function onayOdaginiHazirla(page, base) {
  const response = await page.request.get(new URL('/api/approve-task?department=GMIM', base).href)
  if (!response.ok()) throw new Error('Bekleyen onaylar okunamadı')
  const tasks = await response.json()
  const task = tasks.find((t) => t.points > 0 || t.category)
  if (!task) throw new Error('Gerekçe penceresi için puanı belli bir bekleyen görev yok.')
  const url = new URL('/api/dashboard?department=GMIM', base).href
  return tarayiciGetYaniti(page, url, (dashboard) => dashboard.kind === 'manager' ? {
    ...dashboard,
    focus: { kind: 'approval', id: task.id, description: task.description, points: task.points, category: task.category?.name ?? null, date: task.date, assistant: task.assistant, reviewerSetsPoints: false },
    moreCount: tasks.length - 1,
  } : dashboard)
}

function programOrneginiHazirla(page, base) {
  const url = new URL('/api/weekly-schedule?department=GMIM', base).href
  return tarayiciGetYaniti(page, url, (rows) => rows.length ? rows : [
    { id: 'sorvey-ornek-program', assistantId: 'sorvey-ornek-kisi', dayOfWeek: 1, timeSlot: '09:00-10:00', description: 'Laboratuvar programı', assistant: { id: 'sorvey-ornek-kisi', name: 'Örnek kişi' } },
  ])
}

export async function tara({ page, base, rol, w, tema, openFirst, shot, sadece }) {
  const yuzeyler = YUZEYLER.filter((y) => !sadece || sadece.includes(y.kimlik))
  const kapsam = kapsamHucreleri(yuzeyler).filter((h) => h.rol === rol && h.w === w && h.tema === tema && !h.uygulanmaz)
  const kayitlar = []
  // Girişi oturum çerezleri temizlenince ölç. Yeni giriş isteği ya da çıkış yazısı gönderilmez.
  const sirali = [...yuzeyler.filter((y) => y.kimlik !== 'giris'), ...yuzeyler.filter((y) => y.kimlik === 'giris')]
  for (const yuzey of sirali) {
    const hucreler = kapsam.filter((h) => h.yuzey === yuzey.kimlik)
    if (!hucreler.length) continue
    if (yuzey.kimlik === 'giris') await page.context().clearCookies()
    let acilis
    for (const h of hucreler) {
      let ornekKapat
      let hazirlik
      try {
        let hedef = yuzey.hedef ?? 'main'
        let secim = false
        if (h.durum === 'acilis') {
          if (yuzey.onayOdagi && rol === 'admin') {
            ornekKapat = await onayOdaginiHazirla(page, base)
            hazirlik = 'Mevcut onay kaydı test tarayıcısında odak kartında gösterildi.'
          }
          if (yuzey.programOrnegi) {
            ornekKapat = await programOrneginiHazirla(page, base)
            hazirlik = 'Program boşsa test tarayıcısında bir örnek satır gösterildi.'
          }
          await git(page, base, yuzey.url)
          if (yuzey.hedefAdres) {
            const link = await gorunen(page, yuzey.secici).getAttribute('href', { timeout: TIMEOUT })
            const url = new URL(link, base)
            if (url.origin !== new URL(base).origin || !url.pathname.startsWith(yuzey.hedefAdres)) throw new Error('Kayıt adresi bulunamadı')
            await git(page, base, url.pathname + (yuzey.sonEk ?? '') + url.search)
          }
          if (yuzey.excelOnizleme) await excelDosyasiHazirla(page)
          for (const adim of yuzey.hazirlik ?? []) {
            const alan = gorunen(page, adim.secici)
            if ('sec' in adim) await alan.selectOption({ index: adim.sec }, { timeout: TIMEOUT })
            else await alan.fill(adim.deger, { timeout: TIMEOUT })
          }
          const tetikler = [...(w === 390 ? yuzey.telefonTetikleri ?? [] : []), ...(yuzey.tetikler ?? [])]
          for (const tetik of tetikler) {
            await gorunen(page, tetik).click({ timeout: TIMEOUT })
            await settle(page, 250)
          }
          if (yuzey.hover) await gorunen(page, yuzey.hover).hover({ timeout: TIMEOUT })
        } else if (h.durum === 'kayit') {
          const scope = await gorunen(page, '[data-slot="queue-list"]').count() ? '[data-slot="queue-list"]' : 'main'
          if (!await openFirst(scope, yuzey.kimlik, false)) throw new Error('Kayıt açılmadı')
          hedef = KAYIT
          secim = true
        } else {
          if (yuzey.yiginKaynak?.[rol]) await git(page, base, yuzey.yiginKaynak[rol])
          if (yuzey.yiginAdaylari && !await gorunen(page, yuzey.yigin).count()) {
            await git(page, base, yuzey.url)
            const adaylar = await page.locator(yuzey.yiginAdaylari).evaluateAll((links) => {
              const hrefs = [...new Set(links.map((link) => link.getAttribute('href')))]
              return [...new Set([...hrefs.slice(0, 4), ...hrefs.slice(-4)])]
            })
            for (const aday of adaylar) {
              await git(page, base, aday)
              if (await gorunen(page, yuzey.yigin).count()) break
            }
          }
          const once = new URL(page.url()).searchParams.get('acik')
          await gorunen(page, yuzey.yigin).click({ timeout: TIMEOUT })
          await page.waitForURL((url) => url.searchParams.has('acik') && url.searchParams.get('acik') !== once, { timeout: TIMEOUT })
          hedef = await gorunen(page, YIGIN).count() ? YIGIN : KAYIT
        }

        const loc = gorunen(page, hedef)
        await loc.waitFor({ timeout: TIMEOUT })
        await settle(page, 500)
        const gorunenAlan = await gozlem(loc)
        if (gorunenAlan.tema !== tema) throw new Error(`Beklenen ${tema} tema etkinleşmedi`)
        const m = await page.evaluate(() => window.__inv.measure())
        if (h.durum === 'acilis') acilis = m
        const goruntu = await shot(`sorvey-${yuzey.kimlik}-${h.durum}-${rol}-${w}-${tema}`, gorunenAlan.rect, 0)
        if (!goruntu) throw new Error('Görüntü alınamadı')
        const komut = `SADECE=${h.yuzey} scripts/olcum/envanter/kosu.sh --sorvey`
        kayitlar.push({
          ...h, sonuc: 'ölçüldü', degerler: alanlariOku({ ...gorunenAlan, acilis, kayit: m, w, secim: secim && gorunenAlan.secim }),
          iz: { goruntu, komut, adres: m.adres.split('?')[0], ...(hazirlik && { hazirlik }) },
          olcum: {
            yerlesim: m.yerlesim,
            satir: m.satir,
            sayfaBasi: m.bas,
            kayitBasi: m.kayitBasi,
            bolumBasi: m.bolum,
            geri: m.geri,
            seciliZemin: m.secili,
          },
        })
        console.log(h.yuzey, h.durum, 'ölçüldü')
      } catch (error) {
        kayitlar.push({ ...h, sonuc: 'ölçülemedi', neden: temiz(error.message) })
        console.error(h.yuzey, h.durum, 'ölçülemedi', temiz(error.message))
      } finally {
        await ornekKapat?.()
      }
    }
  }
  return kayitlar
}
