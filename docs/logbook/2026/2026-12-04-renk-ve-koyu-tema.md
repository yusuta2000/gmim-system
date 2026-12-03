# 2026-12-04 — Renk stili A, tam koyu tema, Sistem teması (ADR-0018)

## Context

Fatih `/improve-ui` ile "farklı renk stilleri öner, dark mode iyileştir" istedi. Koyu tema daha önce hiç ölçülmemişti; `globals.css` `.dark` bloğunda 18 token "koyu karşılık yok" notuyla başka bir değere bağlıydı. Rapor dört stil (A Camgöbeği tek aile, B Sıcak kâğıt-petrol, C Lacivert, D Mürekkep; D Fatih'in isteğiyle eklendi) ve koyu temada beş bulgu (K1–K5) gösterdi. Fatih: "bütün kararlar önerilerin gibi olsun K5 dahil spec - implement - review - commit - push"; alt ajan seçimi ajana bırakıldı, kararlar ajanın önerisiyle verilip kaydedilir.

## Objectives

- Koyu temada her rolün kendi değeri; durum, bölüm tonu, üzerine gelme, katman sırası, yüzen katman (K1–K5).
- Renk stili A: gri tonlar vurgu tonuna (195), bütün renkler sRGB içinde.
- Tema Sistem (varsayılan) / Açık / Koyu.
- Ölçüt: koyu temada hiçbir ekran açıktakinden az yazı rengi taşımaz; axe ve taşma kötüleşmez.

## Starting state

`main` = `3503bd4`, çalışma ağacında önceden duran izlenmeyen üç belge (ADR-0011, ADR-0015, 2026-12-03 istişare; dokunulmadı). Yerel dev sunucusu (3000) başka bir oturuma aitti.

## Work completed

- **Token (`globals.css`, `DESIGN.md`):** açık tema gri tonları ton 195'e çekildi, açıklık ve kroma bugünküyle aynı, yalnız sRGB dışında kalan 8 rengin kroması sığana kadar düşürüldü. Koyu tema: 29 rolün her biri kendi `dark-*` değeriyle (durumlar, bölüm tonlu zemin, üzerine gelme, güçlü çizgi, vurgu üzerine gelme, karartma). Koyu katman sırası çerçeve 0.150 < panel 0.175 < kart/yüzen 0.205 < seçili 0.245 < üzerine gelme 0.255 < çizgi 0.290 < güçlü çizgi 0.360. Koyu yüzen katman gölgesi (1 px %10 beyaz kenar + siyah gölge) ve panel gölgesi.
- **Yeni rol `surface-selected`:** seçili menü öğesi ve takvim etiketinin üzerine gelme zemini çizgi token'ını (`hairline`) ödünç alıyordu; koyuda ağırlaşıyordu. Açık temada değeri eski çizgi rengiyle aynı (görünüş değişmez).
- **Tema seçimi:** `src/lib/theme.ts` (`system | light | dark`, kayıt yoksa sistem, sistem değişince canlı izler, depolama kapalıysa seçim sayfada kalır), `src/lib/theme-script.ts` (ilk boyamadan önce aynı kural), hesap menüsünde "Tema" radyo grubu, telefonda aynı üç satır, Hesap ekranında mevcut `SegmentedSwitch`.
- **İnceleme düzeltmeleri:** koyu giriş ekranında kapak ile form arasında ince çizgi; koyu karartma %60 siyah; form alanlarının koyudaki saydam dolgusu kaldırıldı; görev penceresindeki anahtarın kapalı izi `control-border` (3:1 kenar rolü).
- **Belgeler:** ADR-0018, spec, istişare notu, Linear koyu tema ölçümü (`docs/design/linear-referans/README.md`), GLOSSARY (Tema seçimi, Koyu katman sırası, Seçili zemin), değişiklik günlüğü, INDEX, CURRENT.
- **improve-ui skill'i (yerel git):** ölçüm betiğine `THEME`, SKILL adım 3'e koyu ölçüm, iki tuzak.

## Why these choices were made

- Stil A: kimlik (ADR-0006 madde 6) korunur; Linear gri tonlarını kendi vurgusunun tonundan alır. B denemeye değer, C ve D ADR-0006'yı geri alırdı (ayrıntı ADR-0018).
- Koyu değerler Linear koyu ölçümüne göre (çerçeve 0.144 / panel 0.177 / yüzen 0.204); bizimki 0.150 / 0.175 / 0.205.
- Tema varsayılanı Sistem: DESIGN.md zaten "Varsayılan sistem tercihi" diyordu, uygulanmamıştı.
- Hesap ekranında yeni bir bileşen yerine projenin tek görünüm anahtarı (`SegmentedSwitch`) kullanıldı; alt ajanın ilk sürümündeki el yapımı radyo grubu klavye sözleşmesini (ok tuşları) karşılamıyordu, kaldırıldı.
- İlk sürümde açık temanın açıklık değerleri öneri paletinden istemeden kaymıştı (ink 0.210→0.215 vb.); spec incelemesi yakaladı, bugünkü değerlere geri alındı.

## How it was implemented

Sıra: token testi kırmızı (3 test) → değerler → yeşil; tema işi paralel bir alt ajanda (Sonnet, orta efor; ayrık dosyalar). İnceleme: standart (Sonnet) ve spec (Opus) alt ajanları, ardından görsel inceleme (Opus; yalnız önce/sonra görüntüleri). Her bulgunun düzeltmesi önce testle (depolama kapalı testi, rozet ve seçili zemin kontrastları, karartma rolü).

## Verification and evidence

- Ölçüm (`.claude/skills/improve-ui/scripts/arayuz-katman.mjs`, 8 rota × 2 rol × 5 cihaz + 6 açık durum): koyu önce `local-artifacts/olcum/2026-12-04-renk-koyu/`, sonra `…/2026-12-04-renk-sonra-koyu/` ve `…/2026-12-04-renk-sonra-acik/` (94'er satır). Aynı 80 ekranda koyu temadaki yazı rengi sayısı **289 → 380** (açık tema 380); koyuda açıktan az renk taşıyan ekran **36 → 0**. Taşma 0. axe: 2 bulgu, ikisi de bu işten bağımsız: `gorevler-peek` 390'da `page-has-heading-one` (tur 2'den beri), hesap menüsü açıkken Radix açılır menü sarmalayıcısı için `region` (en iyi uygulama kuralı, WCAG değil; ilk kez ölçülen durum).
- Ölçüm taze build üzerinde (`gmim-prod`, 3001) yapıldı: 3000'deki dev sunucusu yeni CSS'i yansıtmıyordu (sarsma testi "seçili menü 0 izledi" ile yakaladı).
- Sarsma testi (koyu, 7 token macentaya): durum yazısı 5/5, odak kartı 1/1, seçili menü 2/2, kabuk zemini 1/1, bildirim paneli gölgesi 1/1, durum etiketi 3/3, takvimde kendi sınavı 4/4.
- Giriş ekranı açık / koyu / sistem-koyu, 1440 ve 390: `local-artifacts/olcum/2026-12-04-renk-giris/`; kayıt yokken cihaz koyuysa sayfa koyu açılıyor.
- Görsel inceleme: 46 görüntü, 27 temiz, HIGH yok; düzeltilenler yukarıda, kalanlar "Remaining work"te.
- Testler, lint, tip, build: son durum "Commits and deployments" altındaki ekte.

## Data, security, and environment impact

Veri, API ve şema değişmedi. Staging yalnız okundu (ölçüm hesapları). Sır yazılmadı.

## Commits and deployments

Ek olarak aşağıya yazılır.

## Decisions created or superseded

ADR-0018 (Accepted). ADR-0006 "açık tema birincil" maddesi "açık tema tasarımın ilk ölçüsü" anlamına daralır.

## Remaining work and explicit blockers

Görsel incelemenin bu işten önce de var olan bulguları (yapılmadı):
- Hesap menüsü (208 px) seçili kenar çubuğu satırından (216 px) dar; satırın ucu menünün sağında 8 px görünüyor.
- Önizleme paneli ana panel kenarına 8 px yakın, iki paralel çizgi.
- Takvimde bugünün yuvarlak çerçevesi kare hücrede ızgara çizgisini örtüyor.
- Telefonda alttan sayfalarda tutma çubuğu yalnız takvim kartında var.
- Telefonda görev penceresinde "Süre, ör. 3 saat" yer tutucusu kesiliyor.
- Ölçüm betiği önizleme panelini içerik yüklenmeden fotoğraflıyor (`gorevler-peek`); senaryoya bekleme adımı eklenmeli.
Reddedilen: "Onay bekliyor kutulu, diğer durumlar düz yazı" bulgusu; bilerek böyle (DESIGN.md: işlem bekleyen durum kutulu).
Diğer: DUİM'de "atanmış" durum rengi (ton 258) bölüm vurgusuyla (255) aynı. `ui/toast.tsx` ve `hooks/use-toast.ts` kullanılmıyor (silme onayı). iOS/Android öykünücüde koyu tema bakışı yapılmadı.

## Instructions for the next session

Renk ya da temaya dokunan turda iki tema da ölçülür (`THEME=dark`), ölçüm taze build üzerinde. Yeni bir renk rolü gerekiyorsa başka rolün token'ını ödünç alma; DESIGN.md + `:root` + `.dark` üçlüsüne ekle, token testi gerisini denetler.

## Addenda

- 2026-12-04 · Commit'ler: `6864006` (renk ve koyu tema), `d4ac381` (tema seçimi), `63ca955` (belgeler). Push öncesi `git pull` (güncel), 149 dosyada 2460 test, build, docs:check geçti. `git push origin main` → `3503bd4..63ca955`. Vercel: `itudfportal-staging` success, canlı proje success. Bu ek yerel commit'tir; bir sonraki push'la gider (Vercel yayın sınırı için tek docs push'u yapılmadı).
