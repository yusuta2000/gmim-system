# 2026-12-01 — Sınav/gözetmen düzenleme ve telefon/masaüstü uyumu

## Context

Fatih, Takvim'de tarihi değişen sınavı ve gözetmeni düzenleyemediğini, silip yeniden açmak zorunda kaldığını buldu; ardından telefonda avatarın uzun Hesap sayfasına gittiğini ve çıkışın bulunamadığını gösterdi. İki iş: [`sınav ve gözetmen düzenleme spec`](../../superpowers/specs/2026-12-01-sinav-gozetmen-duzenleme-spec.md) (ADR-0008) ve [`telefon-masaüstü düzeltme spec`](../../superpowers/specs/2026-12-01-telefon-masaustu-duzeltme-spec.md) (ADR-0009). Arka plan: [`düzenleme açığı istişaresi`](../../superpowers/specs/2026-12-01-duzenleme-acigi-istisare.md), [`telefon-masaüstü denetimi`](../../design/2026-12-01-telefon-masaustu-denetimi.md).

## Objectives

- Sınav yerinde düzenlenir; bağlı gözetmenlik görevleri ve puanlar tutarlı kalır; gözetmen panelden değiştirilir/çıkarılır.
- Telefon ve masaüstü kendi kurallarıyla: telefonda çıkış 2 dokunuş, kaydet düğmesi görünür, klavye örtmez, dokunmatikte 44 px / 16 px.

## Starting state

`main` @ `0c174b5` (giriş ekranı AB2 commit'leri yerel, push edilmemiş). Çalışma ağacı temiz.

## Work completed

- Sunucu: `PATCH /api/exams/[id]`, `POST /api/exams/[id]/barem`, `DELETE`/`PUT /api/exam-supervisors`; sınava yazan her yolda satır kilidi; koşullu silme; tek aktif bağ; sıfır puanlı barem düzeltmesi.
- Arayüz: sınav kaydında "Düzenle", gözetmen menüsü (Değiştir/Çıkar), barem penceresi, 409 akışı.
- Telefon/masaüstü: P2 alttan sayfa altyapısı ve klavye kancası, P1 telefonda hesap menüsü, P3 dokunmatik boyutlar ve girdi ipuçları, P4 1024–1279 px önizleme bindirmesi ve odak dönüşü; ölçüm sonrası dört düzeltme.
- Ölçüm betiği repoda: `docs/design/olcum/telefon-masaustu.mjs`.
- Kod incelemesi (iki eksen + Codex) bulguları kapatıldı (aşağıda).
- Changelog'a iki kayıt, Takvim yardım metni.

## Why these choices were made

- Sil-yeniden-yap veri bozuyordu (kabul edilmiş görevin sınav bağı kopuyor, çift puan riski); düzenleme bu yüzden bütünlük kurallarıyla (kilit, koşullu yazma) birlikte yazıldı. Kararlar ADR-0008'de (K1 kabul korunur, K2 çıkarılan kabul edenin puanı düşer, K3 kapsam).
- Boyut kararı genişliğe değil dokunmatik imlece bağlandı (iPad/dokunmatik dizüstü). Android geri hareketi gerçek cihaz testi olmadan güvenli kurulamadığı için dışarıda (ADR-0009 madde 7).
- Alt ajanlar sırayla (ADR-0006 madde 9); P3, P4 ve inceleme düzeltmeleri Codex CLI'da (Fatih: Codex kotası kullanılabilir).

## How it was implemented

Spec → Codex dış göz denetimi → alt ajan/Codex paketleri, her biri önce kırmızı test → ana oturum testleri koşup commit → ölçüm yeniden koşumu → `code-review` (standart + spec ekseni, Opus orta) ve Codex incelemesi → düzeltme.

## Verification and evidence

- Tarayıcı (staging verisi, yerel dev): temsilci sınavı 8 → 16 Aralık taşıdı, gözetmen sayısı aynı kaldı; Ar.Gör'ün görevi yeni tarihte ve "Sınav Bilgisi Değişti" bildirimi geldi. PNG: `local-artifacts/olcum/sinav-duzenleme/`.
- Telefon/masaüstü ölçümü önce → sonra (denetim §5, §6): çıkış 0/9 → 9/9 ilk ekranda (2 dokunuş); yatay kayıt sayfası sabit çubuk %56 → %18,4; klavyede Reddet %35,8 → %24,6; 16 px altı girdi 12/~25 → 0; kaydet düğmesi görünür 2/5 → 5/5; 1024 önizleme sütunu 300 → 720 px, kesilen 8 → 0. PNG: `local-artifacts/olcum/telefon-masaustu-sonra/`.
- Testler: oturum başında 1930 → inceleme öncesi 2202 (tamamı yeşil); typecheck, lint, docs:check geçti. Son sayı ve build aşağıda Addenda'da.

## Data, security, and environment impact

- Şema değişmedi. Production'a bağlanılmadı.
- Staging'e tek yazma: demo sınav (GMI 211) 8 → 16 Aralık taşındı (geri alınmadı).
- Giriş bilgisi yalnız koddan okundu; hiçbir çıktıya yazılmadı. Ölçüm betiği parola/e-posta yazdırmıyor.

## Commits and deployments

`23674c2`, `27d3b08`, `9ad14ae`, `9e1af80`, `763215c`, `77ef82a`, `c533ca0`, `947851b`, `d2ad35c` ve inceleme düzeltmeleri. Push en sonda toplu (Vercel yayın sınırı).

## Decisions created or superseded

- [ADR-0008](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) Sınav ve gözetmen yerinde düzenlenir.
- [ADR-0009](../../decisions/ADR-0009-telefon-masaustu-ayri-kurallar.md) Telefon ve masaüstü kendi kurallarıyla.

## Remaining work and explicit blockers

- iPhone simülatörü doğrulaması (spec §4 madde 3) **yapılamadı**: iOS 27.2 paketi indirildi (7,7 GB), iPhone 17 ekransız açıldı (bu Xcode kurulumunda Simulator.app yok), yazılım klavyesi açık ayarlandı; Fatih `sudo safaridriver --enable` ile izni açtı; buna rağmen `safaridriver` (Safari 26.6.2) simülatörde oturum kuramadı ("Could not find any session hosts"). Simülatör içi "Remote Automation" ayarı komutla açılamadı (denenen alanlar: `com.apple.WebInspector`, `com.apple.webinspectord`, `com.apple.mobilesafari`); olası neden Safari 26 sürücüsü ile iOS 27.2 simülatörü arasındaki sürüm farkı. iOS klavye, yakınlaşma ve güvenli alan davranışı yalnız Chromium benzetimiyle ölçüldü; gerçek iOS'ta doğrulanmadı. Sonraki yol: Simulator.app'li bir Xcode ile elle deneme, gerçek bir iPhone ya da bulut cihaz denemesi.
- Android geri hareketiyle alttan sayfayı kapatma (T08): Android Studio emülatörüyle ayrı iş.
- Gerçek PostgreSQL'de eşzamanlılık testi; sil-yeniden-yap ile oluşmuş yetim gözetmenlik görevi sorgusu; Ar.Gör'ün kabul ettiği gözetmenlikten çıkma yolu; takvim aboneliği (.ics) ve tanıtımı; diğer düzenleme açıkları (istişare §5b–5c). Ayrıntı `docs/status/CURRENT.md`.
- Görev kaydı açılıp kapanınca liste filtresi/sayfası korunmuyor (mevcut davranış; Codex incelemesi madde 8).
- Spec sapmaları (bilerek): Çıkar penceresi düşecek puan sayısını yazmıyor (istemcide yok); "N gözetmene haber verilecek" notu görev bağı olmayan eski gözetmen kayıtlarını da sayar.

## Instructions for the next session

Bu iki spec tamamlandı; tekrar uygulanmaz. Telefon/masaüstü ölçümü için `docs/design/olcum/telefon-masaustu.mjs` (kurulum betiğin başında). Sıradaki iş seçilirken `CURRENT.md` açık işler listesine bakılır.

## Addenda

### 2026-12-01 — İnceleme düzeltmeleri ve son doğrulama

- İnceleme: `code-review` (standart ekseni 2 ihlal + yargı kokuları; spec ekseni 6 bulgu) ve Codex (13 bulgu, 1 kritik). Codex 12 bulguyu test önce kapattı: kabul/barem yarışında sınav kilidi ve puan koşulu, dolu sınava elle ekleme 409, görev bağı olan kişiye ikinci aktif görev 409 (elle, değiştirme, otomatik), PATCH yanıtında transaction içi sürüm, sınav silmede koşullu silme ve kapalı dönem 409, sunucuda saat aralığı doğrulaması, değiştirmede çıkan kişiye e-posta, aynı 404 metni, değiştirmede "zaten gözetmen" 409, yakınlaştırmada yanlış klavye algısı, Enter ile çift gönderim, barem tekrar testi.
- Bilerek bırakılanlar: liste filtresi/sayfa korunması (mevcut davranış), tekrar eden hata eşleme ve rol listesi kokuları, Çıkar penceresinde puan sayısı, "N gözetmene haber verilecek" sayısının eski görevsiz kayıtları da sayması.
- Son doğrulama: `bun run test` 140 dosya / 2224 test, `typecheck`, `lint`, `docs:check` (0 hata), `bun run build` geçti.

### 2026-12-01 — Yayın

- `git push origin main` (Fatih): `0c174b5..d767881`. Vercel bu commit için 15 dakikada durum bildirmedi, yayın başlamadı (olası neden yayın sınırı; panel görülmedi).
- Boş commit `08ac473` ile yeniden tetiklendi: "Vercel – my-project" ve "Vercel – itudfportal-staging" success; canlı ve staging giriş sayfası yeni `viewport-fit=cover` ayarını sunuyor.
