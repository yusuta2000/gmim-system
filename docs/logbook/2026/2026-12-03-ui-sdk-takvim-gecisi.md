# 2026-12-03 — Takvimin üç parçası ui-sdk'ya geçti

## Context

ADR-0004 karar 8, ui-sdk'yı betadan iki hafta sonra kurmayı öneriyordu; paket hiç kurulmamıştı. Fatih bugün kurulmasını, sürümün sabitlenmesini ve takvimin üç parçasının geçirilmesini istedi: masaüstü etkinlik kartı, telefon alt kartı, gözetmen seçici. Önceki takvim işi: [2026-12-03 takvim kartı ve kişi takvimi](2026-12-03-takvim-kart-ve-kisi-takvimi.md).

## Objectives

- `@ui-sdk/core` ve `@ui-sdk/react` tam sürümle (0.1.0-beta.23) kurulu; ADR-0004'e ek madde.
- Kart → Popover, telefon kartı → Drawer, gözetmen seçici → Select; API ve görünürlük kuralları aynı.
- Spec önce, Codex dış gözü (spec ve kod), sonra uygulama; her parça testli.

## Starting state

`main`, d04942c; push edilmemiş önceki takvim commit'leri vardı. Dev sunucusu staging verisiyle açıktı.

## Work completed

- Kurulum ve sürüm sabitleme (dbb1cd6); ADR-0004 madde 3a.
- Spec: [`2026-12-03-ui-sdk-takvim-gecis-spec.md`](../../superpowers/specs/2026-12-03-ui-sdk-takvim-gecis-spec.md), Codex spec incelemesi sonrası §11 (318f9d9).
- Ortak altyapı: `@layer ui-sdk;`, jsdom eklemeleri, `press()` test yardımcısı (dd7f663, 318f9d9).
- Kart Popover ve telefon Drawer (e838fd8): tetikleyiciden büyüyen kart, Esc/dışarı tık/Kapat, odak geri dönüşü, Düzenle'de anında çıkış; telefonda sürükleyerek kapanma.
- Gözetmen seçici Select (fe684ed): ad ve neden iki satır, arama, boş/meşgul grupları; bir Esc bir katman kapatır (liste → Peek/pencere).
- Codex kod incelemesi ("fix then ship") düzeltmeleri, bu oturumun son commit'i:
  - P1: ay hücresinin ilk üç bloğundan düşen etkinliğin kartı kapanır ve geri gelmez; odak o günün düğmesine gider.
  - P2: Ekle seçicisinin adı yine "<kod> için gözetmen seç" (FieldLabel'ın `aria-labelledby`'ı `aria-label`'ı eziyordu); test yardımcısı `nameOf` öncelik sırası düzeltildi (accname: labelledby önce).
  - P2: seçim özeti canlı bölgesi baştan sayfada, ilk seçim de okunur.
  - P2: telefon kartı kapanırken odak görünür öğeye gider (1024 px geçişinde gizli açan düğme atlanır); kart gövdesi çıkış bitene dek saklanır, kayıt silinse de boşalmaz.
  - P3: azaltılmış harekette kartın solması korunur (genel 0.01ms kuralına kart istisnası).
  - P3: testler güçlendi (odak `body`'ye düşmeyi kabul etmez; çıkış testi animasyonu tutarak kesin ölçer; liste yoksa seçenek yardımcıları hata verir); `takvim-denetim.mjs` ve `ui-sdk-gecis.mjs` yeni seçiciyi rolüyle arar.
- changelog: "Takvim kartı, telefon kartı ve gözetmen seçimi daha rahat".

## Why these choices were made

- Escape sahipliği: spec §11.1'deki `details.event.preventDefault` yolu Peek dinleyicisinden sonra çalıştığı için tutmadı; seçicinin `Field` `onKeyDown`'u (React kökü, belge dinleyicisinden önce) kullanıldı. Codex ve spec incelemesi bunu sağlam buldu.
- Ekle seçicisinin uzun adı için gizli bir `span` ve `aria-labelledby`: ui-sdk kullanıcının verdiği `aria-labelledby`'ı koruyor; görünür "Gözetmen" etiketi aynı kalıyor.
- Kartın açık kalması çizilen bloğa bağlandı (yalnız `events` değil): blok kalkınca Popover kapanış bildirimi vermeden kaldırılıyor.

## How it was implemented

`src/components/design-system/month-grid.tsx` (kart anahtarı, çizilen etkinlikler, `focusTarget`/`onScreen`, saklanan `{event, card}`), `src/features/calendar/components/supervisor-actions.tsx` (`CandidatePicker` iç açık durumu ve adı), `supervisor-form.tsx` (canlı bölge), `src/app/globals.css` (azaltılmış hareket istisnası), `src/test/screen.tsx` (`nameOf`), testler.

## Verification and evidence

- Yeni üç month-grid testi eski kodda kırmızı, yenide yeşil; `nameOf` düzeltmesi Ekle seçicisinin 11 testini kırmızıya çevirdi, ad düzeltmesiyle yeşil.
- `bun run test`: 141 dosya / 2294 test geçti; `tsc --noEmit`, `bun run lint`, `bun run build`, `bun run docs:check` (0 hata) geçti.
- Tarayıcı (`local-artifacts/olcum-araclari/ui-sdk-gecis.mjs`, yerel dev + staging verisi, yazma engelli): Temsilci 1440'ta kart açılır ve adlanır, Esc kapatıp odağı etkinliğe verir, Düzenle'den 150 ms sonra kart yok ve odak Peek başlığında; seçicide ilk Esc yalnız listeyi kapatır; Değiştir penceresinde ilk Esc liste, ikinci Esc pencere, odak satır düğmesine. Temsilci ve Ar.Gör 390'da telefon kartı açılır, Kapat ve sürükleme kapatır, odak etkinliğe döner. Taşma yok, konsol hatası yok. Ekran görüntüleri `local-artifacts/olcum/ui-sdk-gecis/`.

## Data, security, and environment impact

Veritabanı, API ve şema değişmedi. Tarayıcı denemesi staging verisiyle, yazma istekleri engellenerek yapıldı. Sır yazılmadı.

## Commits and deployments

dbb1cd6, cb5d682, dd7f663, 318f9d9, e838fd8, fe684ed ve bu oturumun düzeltme commit'i. Push Fatih'in onayını bekliyor.

## Decisions created or superseded

ADR-0004 madde 3a (karar 8'in iki hafta beklemesini geçersiz kılar).

## Remaining work and explicit blockers

- `/review-animations` model tarafından çağrılamıyor (disable-model-invocation); Fatih'in kendisinin çalıştırması gerekiyor.
- `stash@{0}` (alt ajanların bıraktığı eski WIP; çalışma ağacı onun üst kümesi) silinmesi Fatih onayında.
- Açık ürün soruları (bu işin dışı): görevlerin "Herkes"te görünüşü, seçici sıralama kuralı, kartta kabul/ret düğmeleri.

## Instructions for the next session

Spec §11 ve bu logbook okunmadan kart/seçici Escape ve odak düzenine dokunma. Yeni ui-sdk parçası eklerken `src/test/setup.ts` eklemelerini ve `press()` yardımcısını kullan.

## Addenda

- 2026-12-03: f82b478 dahil 16 commit `git push origin main` ile yayımlandı; Vercel canlı ve staging başarılı. `stash@{0}` Fatih onayıyla silindi. `/review-animations`: onay; azaltılmış harekette telefon kartı (ui-sdk Drawer, `scroll-snap` sürücüsü) belgesinin aksine 498 ms kayıyor, `pointer` sürücüsünde kaymıyor (ölçüm `local-artifacts/olcum/azaltilmis-hareket/rapor.json`).
- 2026-12-03: Azaltılmış harekette telefon kartı düzeltildi: `prefers-reduced-motion: reduce` iken Drawer `driver="pointer"` (ui-sdk 0.1.0-beta.23 `scroll-snap` sürücüsü bu ayarda da kayıyor). Test önce kırmızı (`scroll-snap`), sonra yeşil; `src/test/setup.ts`e `IntersectionObserver` eklendi. Tarayıcı (`local-artifacts/olcum-araclari/azaltilmis-hareket.mjs`): azaltılmışta kart ~180 ms solar, `translate` hep 0px; normal harekette sürücü yine `scroll-snap`; iki durumda da Kapat, sürükleme ve odak dönüşü çalışıyor, konsol temiz. 141 dosya / 2295 test, lint geçti. ui-sdk hata kaydı taslağı hazır, Fatih onayı bekliyor (yalnız ui-sdk parçalarıyla tekrar testi).
