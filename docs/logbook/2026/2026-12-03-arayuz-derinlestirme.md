# 2026-12-03 — Arayüz derinleştirme ve Linear hizası

## Context

Fatih `improve-codebase-architecture` skill'ini UI/UX, erişilebilirlik, kullanılabilirlik, hiyerarşi, tipografi, estetik ve hareket ekseninde çalıştırmak istedi; çıta Linear (ADR-0006 madde 6). "Bizimki kaba, bazı yerler yapay görünüyor."

## Objectives

- Linear'ı gerçek uygulamasından ölçmek ve aynı tarifle bizim ekranları ölçmek.
- Tasarım kuralının tek yerde tutulmadığı modülleri bulup derinleştirmek (altı aday).
- Linear tarzına hizalama kararlarını vermek, uygulamak, review ve önce/sonra ölçümle doğrulamak.

## Starting state

`main` = `3ab994f`, çalışma ağacı temiz (yalnız başka oturumun ADR-0011 ve istişare dosyası untracked). Yerel dev sunucusu staging veritabanına bağlı.

## Work completed

- **Ölçüm:** Linear (Chrome, Fatih'in hesabı; yalnız okuma) yazı, renk, hareket, sayfa iskeleti ve açılan katmanlar: [Linear referansı](../../design/linear-referans/README.md) + 10 ekran görüntüsü. Bizim 8 ekran × 2 rol × 2 genişlik: `local-artifacts/olcum-araclari/arayuz-katman.mjs` (gitignored), çıktılar `local-artifacts/olcum/arayuz-katman{,-sonra}/`.
- **Rapor:** dokuz katman + altı aday HTML raporu (geçici klasör, `arayuz-mimari-inceleme-20261203.html`).
- **Kararlar:** [ADR-0010](../../decisions/ADR-0010-krehel-arayuz-skilleri.md) (Krehel skill seti kuruldu), [ADR-0012](../../decisions/ADR-0012-linear-olculerine-hizalama.md) (metin rolü, üç koyuluk basamağı, değişken Inter, süre token'ı, animasyonsuz masaüstü Peek, anında hover).
- **Spec:** [arayüz derinleştirme](../../superpowers/specs/2026-12-03-arayuz-derinlestirme-spec.md).
- **Uygulama:** T (token, ana oturum), A (Alan modülü, Opus orta efor), B (Durum modülü + ortak görünüm değiştirici, Sonnet orta efor), C (başlık ve rol temizliği, Sonnet orta efor), D (silme, Fatih onayıyla).
- **Silinen:** 38 kullanılmayan `src/components/ui/` dosyası, `sonner.test.tsx`, `status-badge.tsx` (+ testi), pasif kart CSS kuralı, kullanımı 0 kalan "geçiş: E4" takma adları, `framer-motion` bağımlılığı.

## Why these choices were made

- Linear tahminle değil tarayıcının hesapladığı stil değerleriyle ölçüldü; her değer "ölçülen" etiketli.
- Rol yardımcısı renk de taşır: aynı etiket dizesi 16 yerde kopyalanmıştı; renk ezmeleri Tailwind çıktısında rol yardımcısından sonra geldiği için ezme kazanır (derlenip doğrulandı).
- Süre değerleri değişmedi, yalnız token oldu: hareketin sahibi Emil seti (ADR-0011); Linear'dan yalnız ölçülen iki davranış (Peek ve hover) alındı.
- Bölüm etiketi 13/500 denendi, bağımsız görsel inceleme meta satırından ayırt edilemediğini gösterdi; 600'e geri alındı (ADR-0012 madde 4 düzeltmesi).
- Alan modülü ui-sdk `Field` yerine düz React: formlar `noValidate` ile kendi hatalarını üretiyor, kontrollerin çoğu tarayıcının kendi alanı.

## How it was implemented

- `globals.css`: rol yardımcıları (`text-body` 450 `ink-secondary`, `text-meta` 450 `ink-muted`, `text-section-label` 600 `ink-muted`, yeni `text-label`), `--ink-secondary`, masaüstü `list-title`/`section-label` 13 px, `--dur-*` token'ları, `pressable` anında hover, yeni `hover-instant`, masaüstü `.ds-peek` animasyonsuz.
- `layout.tsx`: Inter ağırlık listesi kaldırıldı (değişken yüz yükleniyor: tarayıcıda `Inter 100 900 loaded`).
- `lib/utils.ts`: `cn()` `text-label`'ı yazı boyutu sayar.
- Yeni modüller: `design-system/field.tsx` (`Field`, `FormError`, `fieldControl`, `fieldTextarea`), `design-system/segmented-switch.tsx`; `status.tsx` tek `Status` modülü (`StatusTag`/`StatusText` geriye uyumlu).
- Ekranlar: elle etiket (27), kontrol dizesi (5 + ~16 ui Input/Textarea), hata satırı (~31), sayfa başlığı (4), bölüm başlığı (10), elle ağırlık/renk (~70) modüllere ve rollere geçti; gövde metnini zorla koyu yapan 22 ezme kaldırıldı.

## Verification and evidence

- `bun run test`: 141 dosya, 2360 test geçti (silinen `ui/` testleri düştü). `bun run lint` temiz. `bunx tsc --noEmit` temiz. `bun run build` başarılı. `bun run docs:check` 0 hata.
- Önce/sonra ölçüm (32 ölçüm): metin koyuluk basamağı 2 → 3 (LAB L 8.3 · 21.1 · 36.2; Linear 9.8 · 19.6 · 38); normal ağırlık 400 → 450; ekran başına en çok yazı boyutu 7 → 6; axe 0 → 0 ihlal; yatay taşma 0 → 0; 24 px altı düğme 15 → 9.
- Kontrast (hesaplandı): `ink-secondary` 10.9–12.6:1, `ink-muted` 6.4–7.4:1, `danger` hata metni 4.6–5.3:1; koyu tema `dark-ink-secondary` 11.0–11.7:1.
- Review: iki eksenli `code-review` (standartlar + spec, Sonnet alt ajanlar) ve bağımsız görsel inceleme (`better-interface`, Sonnet). Bulunanlar düzeltildi: gezinme öğesinde masaüstü renk ezilmesi (`lg:text-inherit`), puan satırında vurgu kaybı, tekrar eden hover kalıbı (`hover-instant`), kalan sabit süreler, rolün rengini tekrarlayan 25 sınıf, elle hata satırları, bölüm etiketi ağırlığı.
- Tarayıcıda görülmedi: hover ve Peek hareketinin gözle izlenmesi; ekran okuyucuyla hata duyurusu.

## Data, security, and environment impact

Veri, API ve şema değişmedi. Staging'e veri yazılmadı. Linear'da yalnız okuma yapıldı (hoş geldin bildirimi açılıp "okundu" oldu). Sır yazdırılmadı; ölçüm betiği giriş bilgisini dosyadan kodla okur.

## Commits and deployments

Henüz commit yok; commit ve push Fatih'in onayıyla. Silinen dosyalar `git add -u` ile stage'de (docs:check izlenen dosya listesini okuduğu için).

## Decisions created or superseded

ADR-0010 (yeni), ADR-0012 (yeni, madde 4 aynı gün düzeltildi). ADR-0011 başka oturumda (hareketin sahibi Emil).

## Remaining work and explicit blockers

- **Faz 2 — Linear sayfa düzeni:** gömülü panel, ortak üst çubuğun kalkması, konum satırı, görünüm satırı, iki sütunlu gelen kutusu, sağ tık menüsü. Fatih: telefon da değişir. Ayrı spec.
- Alan modülünde hata hem `role="alert"` hem `aria-describedby`: ekran okuyucu iki kez okuyabilir; VoiceOver ile denenmeli.
- Silinen `ui/` dosyalarının bağımlılıkları (Radix paketleri, vaul, cmdk vb.) `package.json`'da duruyor; kaldırmak ayrı onay.
- `supervisor-actions.tsx` ui-sdk `Field` adını kullanıyor; design-system `Field` ile ad çakışması (yeniden adlandırma önerisi).
- Arayüz metni envanteri ve kullanılabilirlik yürüyüşü bu turda yapılmadı.

## Instructions for the next session

Rol yardımcılarına renk ya da ağırlık tekrar yazma; farklı anlam yoksa ezme yok. Yeni form alanı `Field` ile, yeni durum `Status` ile. Linear değerleri için önce [Linear referansı](../../design/linear-referans/README.md). Ölçüm: dev sunucusu açıkken `bun local-artifacts/olcum-araclari/arayuz-katman.mjs http://localhost:3000 local-e2e-credentials.json <çıktı>`.

## Addenda

### 2026-12-03 gece — Faz 2 kabuk sonrası kırıklar ve kök neden

Fatih'in ekran görüntüleri: üçlü katman (zemin, kenar çubuğu, panel, kayıt paneli) kırık; bildirim paneli zilden uzakta; bildirim ve kayıt panelinin kenarları farklı; Temmuz'dan kalma bildirimler; kenar çubuğu başında ad yok; Linear'daki kalem/New issue karşılığı yok.

Kök neden (koddan doğrulandı): yüzen katmanlar eski kabuğun geometrisini elle yazıyordu (`record-container.tsx:149` `fixed top-12 right-0 bottom-0 border-l`, `notification-panel.tsx:35` `lg:top-14 lg:right-3`, `record-container.tsx:228` `lg:left-60 lg:bottom-0`); "yüzen yüzey" beş ayrı biçimde çiziliyordu (`menu.tsx:24`, `hover-preview.tsx:30`, `decision-dialog.tsx:67`, `notification-panel.tsx:35`, Peek); bildirim API'si son 50 kaydı yaşa bakmadan döndürüyor (`api/notifications/route.ts:22-24`). Kenar çubuğu başı ölçülmeden tasarlanmıştı (benim hatam). Kararlar: [ADR-0016](../../decisions/ADR-0016-yuzen-yuzey-ve-kenar-cubugu-basi.md). Uygulama ana oturum (yüzey kuralı) + üç alt ajan (kenar çubuğu başı ve bildirim; Peek ve yüzeyler; yeni görev penceresi).

### 2026-12-03 gece — ADR-0013/0014 uygulaması ve doğrulama

- **Köşe (ADR-0013 K):** `--radius-tag` kalktı; shadcn ölçüleri 8/12'ye eşlendi; kodda yalnız `rounded-control`, `rounded-panel`, `rounded-full`. Test: `globals.test.ts` "keeps every corner on the 8 / 12 / full scale". Köşe denetimi (`kose-denetimi.mjs`): ekranda yalnız 8 ve 12 px.
- **Masaüstü kabuk (ADR-0013 S):** üst bant kalktı, içerik gömülü ve kendi içinde kayan panelde, sayfa başlığı 44 px yapışkan satır (`-top-6`: sticky, kayan panelin iç boşluğunun altında kalıyordu; ölçüm betiğiyle bulundu).
- **ADR-0016:** `surface-float` tek yüzen yüzey; `--shell-gap`, `--panel-head`, `--sidebar-w` token'ları; Peek yüzer (`.ds-peek` konumu token'dan); kayıt alt çubuğu panel içinde yapışkan (W2, Sonnet); kenar çubuğu başı ad + zil + kalem, bildirim paneli zile bağlı açılır yüzey, gruplu ve 30 günlük liste, cümle düzeni (W1, Opus); Linear "New issue" düzeninde yeni görev penceresi, gönderim mantığı `useTaskForm` kancasına çıkarıldı (W3, Opus). `Menu`'ye `align` eklendi (hesap menüsü sola hizalı).
- **Komşu taraması (yeni kural):** `globals.test.ts` "lets no component spell the shell geometry as numbers" eklenince Onaylar'ın toplu işlem çubuğu (`approvals-screen.tsx:220` `lg:left-60`) ve vitrin sayfası da bulundu ve düzeltildi; bildirim ortalaması `globals.css` `calc(50% + 7.5rem)` → `var(--sidebar-w) / 2`.
- **Durum matrisi:** `local-artifacts/olcum-araclari/durum-matrisi.mjs` sayfaları katman açıkken görüntüler ve ölçer (Peek, takvim kartı, bildirim, hesap menüsü, yeni görev, kayıt sayfası; 1440 ve 390). 1440 sonuçları: Peek 1004,60 420×824, takvim kartı, bildirim (164,54), menü, yeni görev penceresi — hepsi 12 px köşe, 1 px çizgi, gölge.
- **Doğrulama:** 144 dosyada 2388 test, lint ve tip kontrolü temiz (son eklemelerden sonra `src/app` 1484 test).
- **Açık:** telefon kabuğu (ADR-0013 madde 4, paket T) henüz eski düzende; Linear iOS görüntüleri bekleniyor. Bağımsız görsel inceleme sürüyor.
- **Bağımsız inceleme (açık katmanlar, Sonnet):** üç kademe, ortak yüzey, tetikleyicinin yanında açılma ve panel içi eylem çubuğu tuttu. Düzeltilen: Peek artık içeriği kadar uzun (Linear; `.ds-peek` `bottom: auto` + `max-height`, gövde `flex-auto`). Kalan HIGH: telefon kabuğu masaüstü dilinde değil (paket T). "N" düğmesi Next.js geliştirme göstergesi, üretimde yok.
- **Ders:** dev sunucusu alt ajanların yarım anındaki derleme hatasında takılıp eski CSS sundu; ilk ölçüm eski değeri gösterdi. Paralel iş bitince sunucu yeniden başlatılır (gerekirse `.next` temizlenir), stil `document.styleSheets`'ten doğrulanır.
- **Son doğrulama:** 144 dosyada 2389 test, lint, tip, build ve docs:check geçti.

### 2026-12-03 gece — Faz 2 kod incelemesi (iki eksen, Sonnet orta efor)

İlk aşamadan sonraki işler (köşe, kabuk, yüzen yüzey, kenar çubuğu başı, bildirim, yeni görev penceresi) yalnız görsel incelemeden geçmişti; `code-review` (standartlar + spec) çalıştırıldı. Düzeltilen gerçek bulgular:
- Yeni görev penceresinde başlık/not alanının odak çerçevesi kaldırılmıştı (WCAG 2.4.7): odakta 2 px bölüm renkli alt çizgi.
- Bildirim paneli genişliğe bakan ikinci bir anahtar kullanıyordu (`useDesktop`); tek anahtar `useDesktopPointer`'a bağlandı (ADR-0009: 1024 px dokunmatik tablet alttan sayfa alır), `useDesktop` silindi.
- Pencere odak mantığı iki yerde kopyaydı: `useDialogFocus` (decision-dialog.tsx) ortak kanca oldu, yeni görev penceresi onu kullanıyor.
- Kalem her sayfada görev ve kişi listelerini yüklüyordu: pencere ilk açılışta bağlanıyor (test: açılmadan istek yok).
- Görev türü açıklaması kaybolmuştu ("Yapılacak iş; kişi kabul edince puan eklenir."): ipucu satırına geri geldi.
- Kayıt paneli genişliği iki yerde sayıydı: `--peek-w` token'ı.
- Anahtar geçişleri süre token'ına bağlandı; vitrin sayfasının başlık yüksekliği token'a.
- DESIGN.md Kabuk ve Triage satırları, spec'teki `--chrome` notu, ADR-0016'te dekan istisnası ve "Bu hafta" tanımı güncellendi.
Bulgu sayılmayanlar: `framer-motion`, `status-badge.tsx` ve kullanılmayan eski renk adlarının silinmesi Fatih'in onayladığı listedeydi. Not edilip bırakılanlar: araç çubuğunda bölüm bağlantısı iki yerde kuruluyor; "Bir tane daha" durumu hem ref hem state'te; menü ve önizleme kartı masaüstünde hâlâ hareketli (paket M).
Doğrulama: 144 dosyada 2391 test, lint, tip kontrolü, build ve docs:check geçti.

### 2026-12-03 gece — Yayın ve telefon kabuğu (paket T)

- **Yayın:** Fatih onayıyla 7 commit (`d1295a2`…`839acef`) + upstream birleştirmesi (`33f7fad`, çakışma CURRENT ve değişiklik günlüğünde, iki taraf korundu) push edildi. Upstream ADR-0014'ü aldığı için bu işin ADR'si 0016 oldu. Vercel: canlı ve staging "Deployment has completed".
- **Telefon:** üst çubukta solda avatar, ortada sayfa başlığı, sağda zil ve kalem; bölüm adı ve dekanın iki bölüm bağlantısı kalktı (dekan hesap sayfasından değiştirir); içerikte büyük başlık yok. Testler: `portal-toolbar.test.tsx` "phone bar", `page-header.test.tsx` "puts the title in the phone bar". Ölçüm: 16 telefon ekranında axe 0, taşma 0.
- **Bağımsız telefon incelemesi (Sonnet):** çubuk başlığı hizalı ve sığıyor, alttan sayfalar tutarlı. Düzeltilen: kayıt sayfasında çubuğun ortası boştu → "‹ Görevler" geri bağlantısı çubuğa yerleşir (ortak `phoneBarSlot`, `design-system/phone-bar.ts`); telefonda "Görev oluştur" kalemle aynı işi yaptığı için gizlendi; eylem satırı sola hizalandı (başlık sarmalayıcısı telefonda `contents`). Bulgu sayılmayan: kalemin gri zemini ölçüm betiğinin farenin üstünde bıraktığı hover; Raporlar'da "Diğer" sekmesinin seçili olması doğru (Raporlar Diğer altında).
- **Doğrulama:** 144 dosyada 2413 test, lint, tip kontrolü, build ve docs:check geçti.
