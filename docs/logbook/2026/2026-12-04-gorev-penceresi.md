# 2026-12-04 — Görev penceresi: sıra kişi listesinde, puan tek soru

## Context

Fatih `/improve-ui` ile "yeni görev atama ve onaya gönderme ekranları ve içindeki özellikler"i istedi. Aynı gün iki önceki deneme reddedildi; bu tur sıfırdan ölçüldü. Karar: [ADR-0021](../../decisions/ADR-0021-gorev-penceresi-sira-ve-puan-sorusu.md). Spec: [2026-12-04-gorev-penceresi-spec.md](../../superpowers/specs/2026-12-04-gorev-penceresi-spec.md).

## Objectives

Kişi listesinde görevlendirme sırası; puanın tek "Barem" sorusu ve sessiz 0 puanın kapanması; hata hâlinde pencerenin yerinde kalması; telefonda kesik/taşan öğelerin giderilmesi; açılan listelerin düğmeye bağlı açılması.

## Starting state

`main` `3014bc3`. Bugünkü pencere: yerel `<select>`'ler, kişi listesi sırasız (Puan Tablosu 1./2./3. sıradakiler listede 2./8./10. ad), puan dört kontrolde, hiçbir seçimde 0 puan gidiyor (`task-form.tsx:62`), pencere ekran ortasında.

## Work completed

- Ölçüm (bugün): `local-artifacts/olcum/2026-12-04-gorev-pencere-tur3-once/`.
- Prototip (atılacak, `../gmim-tur3-prototip`, commit yok) ve 48 durumluk ölçüm: `…-tur3-prototip/proto.json`. Rapor bu prototipin ekran görüntüleriyle.
- Uygulama (alt ajan, Opus orta): `task-compose.tsx`, yeni `task-property-select.tsx`, `task-form.tsx`, `schemas.ts`, testler. Ana oturum: `DESIGN.md` (Sıra şeridi maddesi), `GLOSSARY.md`, changelog.
- İnceleme: kod incelemesi iki eksende (Sonnet orta, standartlar ve spec); bulguların 7'si düzeltildi (adlar, arama kutusu yüksekliği token'ı, tür listesinde ortak öğe ve soluk açıklama, "Barem dışı" kısa etiket, sıra yüklenmeden kişi listesi kapalı, yeniden seçimde odak, `z-50`). Görsel inceleme (Sonnet orta, niyet verilmeden yalnız önce/sonra görüntüleri): 36 durumun 15'i temiz; 4 bulgu düzeltildi (büyük yazıda liste adlarının kesilmesi, hatalı başlığın altındaki çizginin rengi, puan kutusu hizası, arama kutusunun yarım çerçevesi). Reddedilenler gerekçesiyle: büyük yazıda alt satırın iki satıra inmesi (tek satırda kenardan taşıyordu), hataların satır altında toplanması (ADR-0021 madde 5), seçim yapınca düğmelerin yeniden dizilmesi (önceden de vardı; sabit genişlik adları keserdi), listenin altında yarım görünen satır (kaydırma işareti).

## Why these choices were made

Seçenekler gerçek bileşenle kurulan prototipte ölçüldü (kişi listesi pencerede ayrı blok olunca pencere 289 → 419 px). Önceki raporda elle çizilen açılır listeler düğmeye bağlı değildi; bu turda öneri resmi yalnız çalışan koddan alındı.

## How it was implemented

ui-sdk Select (`presentation="auto"`: masaüstünde düğmenin 4 px altında, telefonda alttan tam genişlik). Sıra `usePoints` (Puan Tablosu'yla aynı sorgu), pencere açılınca yüklenir. Barem seçimi `OWN_POINTS` / `REVIEWER_POINTS` özel değerleriyle tek durumda. API ve istek gövdesi değişmedi.

## Verification and evidence

- Ana oturumda yeniden koşuldu: 150 dosyada 2481 test geçti, `tsc` temiz, `eslint src/features/tasks src/features/reports` temiz. Tam `bun run lint` aynı klasörde paralel çalışan başka bir işin dosyasında (`src/components/entity/peek-host.tsx`, 2 `react-hooks/refs` hatası) duruyor; bu işin dosyası değil. Build alt ajanda temiz (54/54 sayfa).
- Tarayıcı ölçümü (`…-tur3-sonra/`, 36 durum, 1440 · 390 · 360-yazı130): masaüstünde pencere üst kenarı boş ve hata hâlinde aynı (y 108), yalnız aşağı uzuyor (289 → 357); açılan her liste düğmenin 4 px altında, ekranın içinde; kişi listesinde 10/10 kişi Puan Tablosu sırasıyla; telefonda listeler alttan açılıyor; "Barem dışı" seçilince odak puan kutusuna geçiyor (masaüstü anında, telefon sayfa kapanınca ~0,5 s).
- axe: 36 durumun 33'ünde 0. Masaüstünde kişi listesi açıkken 1 kontrast uyarısı yanlış alarm (yazının arkası liste zemini, `elementsFromPoint`; axe en üst katmanı okuyamıyor). Telefonda tür menüsü açıkken 2 durumda "kaydırılan alan klavyeyle odaklanamıyor": gerçek uyarı, nedeni doğrulanmadı, düzeltilmedi (Remaining work).

## Data, security, and environment impact

Yalnız staging verisi okundu; görev, kişi ya da puan yazılmadı. Şema, migration ve sır değişikliği yok. API ve istek gövdesi aynı.

## Commits and deployments

`9ca7d14` (görev penceresi kodu) ve bu kaydın belgeleri; Fatih'in onayıyla `main`'e push edildi. Vercel sonucu GitHub commit durumundan izlenir.

## Decisions created or superseded

[ADR-0021](../../decisions/ADR-0021-gorev-penceresi-sira-ve-puan-sorusu.md) eklendi; `DESIGN.md` "Sıra şeridi" maddesi buna göre değişti.

## Remaining work and explicit blockers

- Kişi seçimi iki uygulamada (görev penceresi, takvim gözetmen seçicisi); tek modül için `improve-codebase-architecture`.
- Bu turda bakılmadı: tipografi, renk, hareket, koyu tema.
- Telefonda tür menüsü açıkken axe "scrollable-region-focusable" (2 durum).
- iOS Safari ve Android'de tarih kutusuna tıklayınca takvimin açılması denenmedi.
- Prototip çalışma kopyası (`../gmim-tur3-prototip`) ve 3003 sunucusu Fatih'in onayıyla kaldırılacak.

## Instructions for the next session

Görev penceresinde öneriyi elle çizme; projenin bileşeniyle kur ve aynı ölçümü koş (`local-artifacts/olcum/2026-12-04-gorev-pencere-tur3-sonra/`). Kişi seçicisini birleştirmek için `improve-codebase-architecture`.

## Addenda

### 2026-12-04 — Açık kalan iki maddenin kontrolü

- **Telefonda "kaydırılan alan odaklanamıyor" uyarısı:** işaretlenen öğe bizim kodumuz değil, ui-sdk'nin alttan açılan liste kabı (`select-viewport`). Yalnız arama kutusu olmayan iki seçenekli tür menüsünde çıkıyor; menü açıkken odak zaten seçeneğin üstünde ve oklarla geziliyor. Klavyeyle ulaşılamayan bir şey yok; yanlış alarm olarak kapatıldı, kod değişmedi.
- **Takvim gözetmen listesi** (`local-artifacts/olcum/2026-12-04-takvim-gozetmen-secici/`, 1440 · 390 · 360-yazı130): üç boyutta da düğmenin üstüne açılıyor (altta yer yok); telefonda alttan sayfa olarak açılmıyor, sınav bilgisini örtüyor, büyük yazıda ekranın üst kenarına dayanıp 8 kişiden 3'ünü gösteriyor (gerisi kaydırınca). Taşma ve ad kesilmesi yok.
