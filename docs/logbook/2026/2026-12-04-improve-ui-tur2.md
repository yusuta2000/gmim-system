# 2026-12-04 — improve-ui tur 2: liste genişliği, kayıt paneli, takvim kartı

## Context

`/improve-ui` tam tur, yön verilmeden. 90 ölçüm satırı (8 rota × Temsilci/Ar.Gör × 5 cihaz + 4 açık durum) ve panel ölçümü. Fatih sağ paneli (Peek) kapsama ekledi. İlk rapor öneriyi sözle anlatıyordu; Fatih "önerini çizmemişsin" ve "neye karar veriyorum diye arada kaldım" dedi. Rapor seçenekleri çizilerek yeniden yazıldı. Skill bu iki düzeltmeyle güncellendi.

## Objectives

ADR-0017'nin dört kararı (1-A liste tam genişlik, 2-X Peek üstüne biner, 3-B kayıt değerleri tek stil, 4-K1 takvim kartı "Aç") ve karar istemeyen altı kart (2 görünüm satırı, 3 katman hareketi, 4 tek medya sorgusu, 5 kayıt bulunamadı, 6 rol ezmeleri, 8 sayfa boyu).

## Starting state

`201b4a4` (telefon üst çubuğu). Önce ölçümü: `local-artifacts/olcum/2026-12-03-tur2/once/`, `…/panel/panel.json`.

## Work completed

- P0 (ana oturum, `cbd2ff4`): kabuk dış kabı `flow-root` (sayfa 908 → 900); Peek itme kuralı kalktı; menü ve önizleme kartı masaüstünde animasyonsuz, azaltılmış hareket hareket eklemez; `focus-title` 18/500; `--read-w`, `--panel-shadow`, varsayılan geçiş token'ları; `design-system/media.ts`; `supervisorCount`; 11 gereksiz `text-ink`.
- W1 (Opus orta): satır geniş listede tek satır 44 px; listeler tam genişlik, okuma blokları `--read-w`; Görevler görünüm satırı (sekmeler, arama, Filtrele açılır yüzeyi); Raporlar `SegmentedSwitch`, `ui/tabs.tsx` silindi.
- W2 (Opus orta): kayıt ızgarası tek değer stili, saat tarihle aynı satırda; kayıt başı eylemleri (kalem, "•••", silme menüde); gözetmen menüleri çakışmıyor; `RecordMissing` dört kayıtta.
- W3 (Sonnet orta): takvim kartı masaüstünde anında, "Aç"; açık olay işaretli; araç satırı tek satır.
- İnceleme düzeltmeleri (`e0c1bcf`, `c9095d3`): ortak menü öğesi sınıfı; satır düzeni kap genişliğine (container query); görünüm satırlı sayfada Peek onun altından; takvim araç satırı başlığın görünüm satırında.

## Why these choices were made

Kararlar ADR-0017'de. Kart 4 uygulamada yeniden sınandı: ADR-0009 yerleşim / dokunma boyutu / Peek-sayfa sorularını bilerek ayırıyor; tabletteki "karışık katman" bulgusu yanlıştı. Kalan iş yalnız JS'teki sorguların tek dosyada toplanmasıydı.

## How it was implemented

Spec: `docs/superpowers/specs/2026-12-04-improve-ui-tur2-spec.md` (dosya sahipliği, etki alanı, hedefler). Ana oturum temel katmanı, üç alt ajan ayrık dosyaları paralel yaptı. Kod incelemesi iki eksende (Sonnet orta), görsel inceleme işi yapmamış ajanla (Sonnet orta, yalnız görüntüler).

## Verification and evidence

- 148 dosyada 2445 test, `tsc`, `eslint`, `next build`, `docs:check` geçti.
- Yeniden ölçüm `local-artifacts/olcum/2026-12-04-tur2-sonra/olcum/` (90 satır): axe 2 → 1, taşma 0 → 0, küçük hedef 15 → 15 (takvim, değişmedi), ekran başına yazı boyutu 3.43 → 3.29.
- 1440 px: ana düğme her sayfada sağ kenar 1399; Peek açılınca yerinde; sayfa boyu 900/900 (1280 ve 1024'te de); geniş liste satırı 44 px; takvim kartı açılışında `getAnimations()` boş; açık sınav işaretli; Peek görünüm satırının altında (top 104, satır alt kenarı 97); bildirim ve Peek içindeki satırlar iki satır.
- Sarsma (`--read-w` 60rem, `--peek-w` 30rem, `--shell-gap` 1.5rem): okuma bloğu, panel, liste, ana düğme, Peek, bildirim paneli ve sayfa boyu izledi (7/7).

## Data, security, and environment impact

Yalnız arayüz. Veri, API, şema yok. Ölçümler staging verisiyle, yerel geliştirme sunucusunda; production'a dokunulmadı.

## Commits and deployments

`0b2e33a` (ADR, spec), `cbd2ff4` (temel), `e05e5a1` (alt ajanlar), `e0c1bcf` (kod incelemesi), `c9095d3` (görsel inceleme), kayıt commit'i. Push Fatih'in onayıyla iş sonunda.

## Decisions created or superseded

ADR-0017 (yeni). DESIGN.md: 720 px liste sınırı, `key-value` kayıt kullanımı ve `focus-title` 20/600 değerleri değişti; brief §9.3 "anahtar değer" stili kayıt ızgarasında kalktı.

## Remaining work and explicit blockers

- Görevler'de ilk satır 131 px (hedef ≤ 110); bölüm etiketi ile görünüm satırı arasındaki boşluk küçültülürse tutar.
- axe `page-has-heading-one` Görevler 390 Temsilci'de iki ölçümde çıktı; elle iki genişlik ve iki zamanlamada üretilemedi. Açık.
- Takvimde 4–5 küçük hedef (24 px altı), değişmedi.
- Sınav görünümünün iki ayrı alan kararı (`ExamCardBody` / `ExamRecordBody`): `/mattpocock-skills:improve-codebase-architecture` ile ayrı iş.
- Telefonda kayıt "•••" menüsü (ui-sdk) hareketsiz açılıyor; telefondaki öteki açılır yüzeylerle eşitlemek isteğe bağlı.
- `@radix-ui/react-tabs` artık kullanılmıyor; paketten kaldırmak Fatih'in onayı.
- Görsel incelemenin LOW bulguları: büyük yazıda alt sekme etiketleri kesiliyor, yeni görev penceresinde telefonda "Süre" ipucu kesiliyor, takvim altında boşluk, Onaylar satırında puan alanı.
- Google Calendar çıtası ölçülmedi.

## Instructions for the next session

Bileşenin kendi düzenini pencere genişliğine değil kabına bağla (`@container`). Görünüm satırı olan yeni bir sayfa `PageHeader`'ın `view` alanını kullanır; Peek onun altından otomatik başlar. Liste sayfasına genişlik sınırı yazma (`page-width.test.ts` yakalar); okuma bloğu `max-w-(--read-w)`.

## Addenda
