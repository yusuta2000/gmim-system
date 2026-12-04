# 2026-12-04 — E1: Onaylar kuyruğu

## Context

Ekran listesinin ilk işi. Temsilci, bildirimi onaylamadan önce "bu iş zaten girilmiş mi?" diye bakamıyordu: kişi önizlemesi bildirimi ve Onayla düğmesini gizliyor, kişinin son 5 görevini gösteriyordu. Spec: [`docs/specs/2026-12-04-e1-onaylar-kuyrugu.md`](../../specs/2026-12-04-e1-onaylar-kuyrugu.md). Biletler yerel: `.scratch/e1-onaylar-kuyrugu/issues/01–10`.

## Objectives

T-5 yürüyüşünde: 0 ekran değişimi; kişinin dönem görevlerinin tamamına Onaylar'dan çıkmadan ulaşılır; karar çubuğu her adımda görünür; bağlam kaybı 0. improve-ui ölçümü öncekinden kötü değil.

## Starting state

`main` bf017f1, temiz ağaç. Entegrasyon dalı `e1-onaylar-kuyrugu` (worktree `../gmim-system-e1`). Staging'de `AcademicPeriod` tablosu yok (migration yalnız taslakta).

## Work completed

- Görev geçmişi ucu `donem=acik` ve `benzer=<görev>` alır; benzerler önce, bildirim hariç, `total` bildirimi saymaz; Ar.Gör yalnız kendini, bölüm kaydın bölümü; dönem tablosu yoksa "açık dönem yok" (bilet 02).
- Onaylar ≥ 1280 px ve ince imleçte kuyruk: solda liste, sağda kayıt; `?kayit=task:<id>` (liste içi replace, kayda geçiş push); Peek Onaylar'da kalktı; tasarım sistemine "kuyruk yerleşimi" (bilet 03, ADR-0024).
- Karar çubuğu yalnız açık bildirimi bağlar; toplu çubuk listenin altında; karar sonrası sonraki/önceki; 409'da kayıt salt okunur ve hata görünür (bilet 04).
- Kaydın içinde kişinin dönem görevleri, "Benzer" işareti, ilk görünüm 5 satır ve "N benzer daha"; tasarım sistemine "ilişkili görev bölümü" (bilet 05). "Tümü (N)" aynı kayıtta 20'lik sayfa ve arama, durum adreste (bilet 06).
- Kişi ve sınav kaydına gidiş, "‹ <Kişi>'nin bildirimi" ile dönüş; taslak, toplu seçim ve odak korunur (bilet 07).
- Zil bildirimi ve onay e-postası Onaylar'ı `kayit` ile açar; eski `peek=task:` adresi çevrilir (bilet 08).
- Telefonda liste → tam sayfa kayıt → "‹ Onaylar" (bilet 09).
- Kod incelemesi (standart + spec) ve bağımsız görsel inceleme bulguları düzeltildi; DESIGN.md, yardım metni, değişiklik günlüğü güncellendi (bilet 10).

## Why these choices were made

Kararlar ADR-0024'te. `benzer`/`donemAcik`/`aralik` yalnız `donem=acik` kipinde döner ki Görevler ve kişi özeti değişmesin. Dönem görevleri isteği kayıtla aynı anda başlar (telefonda iskelet ~2,1 sn → ~1,2 sn). Onayla dönem görevleri yüklenirken kilitlenmez: görevler karar koşulu değil, yardım; çubukta "Kişinin görevleri yükleniyor." yazar.

## How it was implemented

Alt ajanlar (Sonnet ve Opus, orta efor) bilet başına ayrı worktree ve dalda TDD ile çalıştı; ana oturum her dalı `e1-onaylar-kuyrugu`'na `--no-ff` birleştirdi. Paylaşılan notlar oturum scratchpad'inde kaldı.

## Verification and evidence

- T-5 (`local-artifacts/olcum/e1-once/t5.mjs`, sonuç `local-artifacts/olcum/e1-sonra/KARSILASTIRMA.md`), masaüstü ve telefon aynı: ekran değişimi 2 → 0; ulaşılabilir 1/30 → 30/30; karar çubuğu her adımda hayır → evet; bağlam kaybı 2 → 0.
- improve-ui (Onaylar, Görevler, Personel × 5 profil): 15 satırın 14'ü aynı; hepsinde axe 0, taşma 0, küçük hedef 0. Onaylar 1440'ta boyut 3 → 4 ve renk 3 → 8 arttı; kaynak sağda açık kayıt (`focus-title` 18/500, durum token'ları), rol dışı değer yok (bağımsız görsel inceleme doğruladı).
- Entegrasyon dalında tüm testler, `typecheck`, `lint`, `docs:check`, `build` (sayılar commit mesajında ve CURRENT.md'de).

## Data, security, and environment impact

Veri yazılmadı (staging'de de Onayla/Reddet'e basılmadı). Şema değişikliği yok. `GET /api/tasks/[id]` yanıtına okuyanın zaten gördüğü görevin `department` alanı eklendi (Fatih onayı bekliyor). Görünürlük matrisi dönem kipini kapsıyor.

## Commits and deployments

Dal `e1-onaylar-kuyrugu`; push yok, main'e birleştirme Fatih onayıyla.

## Decisions created or superseded

ADR-0024 "Onaylar kuyruk tipi": Onaylar için ADR-0016 madde 2, ADR-0017 madde 2, ADR-0009 madde 5'in yerine geçer.

## Remaining work and explicit blockers

- Kuyruk satırı 61 px (DESIGN.md tek satır 44 px); 400 px listede başlık ve meta tek satıra sığmıyor. Ayrı tasarım kararı.
- Çıta farkları (ertelendi): klavyeyle karar (j/k, onay/red kısayolu), kuyruk sayacı ve bekleme yaşı, "Benzer"in nedenini göstermesi.
- Toplu karar 409'unda bütün seçili satırlar düşerse hata kaybolur; telefonda 409'un ayrı testi yok.
- Görevler ekranı arama kutularında tarayıcı varsayılan temizleme çarpısı.
- Klavye açıkken karar çubuğu gerçek iOS/Android cihazda denenmedi (taklitle ölçüldü); ADR-0009 madde 7 emülatör işine eklenmeli.
- `AcademicPeriod` tablosu staging'de yok; dönem başlığı gerçek ortamda "son görevleri" yolunda çalışıyor.

## Instructions for the next session

E3 kişi kaydı "ilişkili görev bölümü" parçasını (`src/components/design-system/related-tasks.tsx`) ve kuyruk yerleşimini yeniden kullanır. T-5 ve improve-ui ölçümü yukarıdaki betiklerle tekrar koşar.

## Addenda
