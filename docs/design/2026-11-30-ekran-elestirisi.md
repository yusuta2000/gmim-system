# Ekran eleştirisi ve tasarım yönü (2026-11-30)

**Hizmet ettiği sonuç:** portalın yeniden tasarımı (ADR-0004). **Ölçü:** sayfa geçişinde içeriğe kadar geçen süre, işlem sonrası geri bildirim, Nielsen puanı (20/40 → hedef ≥ 32/40), axe ihlali 0, 320–1440 px taşma 0. **Bu belgeyle verilecek karar:** hangi aşamanın hangi sırayla yapılacağı.

Kaynaklar: [PRODUCT.md](../../PRODUCT.md), [DESIGN.md](../../DESIGN.md), [ADR-0006](../decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md). Ekran görüntüleri `docs/design/screens/` (adlandırma `<ekran>-<rol>-<genişlik>`), worst-case görüntüleri `docs/design/screens/break-ui/`, ölçümler `docs/design/metrics-dev.json` ve `docs/design/metrics-prod-nav.json`, ölçüm betikleri `docs/design/olcum/`.

## 1. Nasıl yapıldı

| Adım | Alet | Çıktı |
|---|---|---|
| Ekran görüntüsü | Playwright (`olcum/capture.mjs`), staging demo verisi, yerel dev sunucu | 8 ekran × 2 rol (Temsilci `admin`, Ar.Gör `user`) × 1440/390 px + giriş = 38 görüntü |
| Algılanan hız | `olcum/navtiming.mjs`, **production build** (`next build` + `next start`), kenar çubuğundan tıklayıp içeriğe kadar | `metrics-prod-nav.json` |
| Erişilebilirlik | axe-core 4.10 (1440 px tüm ekranlar, 390 px Ana Sayfa/Görevler) | `metrics-dev.json` |
| Tasarım eleştirisi | `impeccable critique`: A (bağımsız tasarım incelemesi, alt ajan) + B (dedektör, alt ajan) | Bölüm 3 |
| Teknik denetim | `impeccable audit` (5 boyut) | Bölüm 4 |
| İkinci görüş | `hallmark audit` (sloplint `--scope app` + yargı kapıları) | Bölüm 5 |
| Platform rehberi | Modern Web Guidance (`search`/`retrieve` + salt okunur `legacy-scan`) | Bölüm 5b |
| Hareket | `emil-design-eng` ilkeleri + `find-animation-opportunities` | Bölüm 6, DESIGN.md Motion |
| Worst-case veri | `break-ui` (yalnız analiz): API yanıtı ağ sınırında değiştirildi, bileşene dokunulmadı (`olcum/breakui.mjs`) | Bölüm 7 |
| Hata geri bildirimi | `olcum/toastcheck.mjs`: olmayan test e-postasıyla giriş | `screens/giris-hatali-sifre-1440.webp` |

**Sınırlar:** yerel makine → Neon (us-east-1) gecikmesi her sorguya eklenir, bu yüzden yerel API süreleri canlıdan yüksek olabilir; canlıda gerçek hesapla ölçüm yapılmadı (production'a test hesabı açılmaz). DUİM, `baskan`, `dekan` rolleri ve koyu tema görüntülenmedi.

## 2. En önemli 10 bulgu (sıralı)

| # | Önem | Ekran | Bulgu | Kanıt | Düzeltme yönü |
|---|---|---|---|---|---|
| 1 | **P0** | Tümü + giriş | **İşlem geri bildirimi görünmüyor.** 11 ekran `sonner` toast'u çağırıyor ama `<Toaster>` hiç bağlanmamış (yalnız Radix toaster var). Yanlış şifrede sunucu 401 dönüyor, ekranda **hiçbir mesaj yok**; onay/ret/kaydet sonuçları da sessiz. | `src/app/layout.tsx:45`, `src/components/ui/sonner.tsx` hiç import edilmiyor; `screens/giris-hatali-sifre-1440.webp`, `olcum/toastcheck.mjs` çıktısı `login status 401 … sonner:false, anyErrorText:false` | Sonner `<Toaster>`'ı kökte bağla, Radix toaster'ı kaldır; giriş hatasını alan altında göster; canlı bölge |
| 2 | **P1** | Tümü (ilk ziyaret) | **Sayfa geçişi 1,1–2,1 sn.** Production build'de kenar çubuğundan tıklayınca başlık ~350 ms'de, içerik 1,1–2,1 sn'de geliyor; Puan Tablosu ve Raporlar'da başlık bile 0,9–1,9 sn boş. Zincir: RSC ~50 ms → JS/bağlama ~300 ms → API 0,5–1,8 sn. 30 sn içinde ikinci ziyaret 65 ms (önbellek). İlk açılış (Ana Sayfa) Temsilci 4,9 sn, Ar.Gör 2,6 sn. | `metrics-prod-nav.json`; ör. Takvim: `/api/exams 355→2144 ms` | Kenar çubuğu bağlantısında hover/odak ile veri ön-yükleme (`prefetchQuery`), `staleTime` 5 dk + önceki veriyi tutma, sayfa başlığını veri beklemeden çiz, iskeleti içeriğin şeklinde yap |
| 3 | **P1** | Altyapı | **Sunucu ABD'de, kullanıcı İstanbul'da.** Staging'de istek `fra1` kenarından `iad1` fonksiyonuna gidiyor; oturumsuz `/api/session` bile İstanbul'dan 0,47–1,57 sn. Staging veritabanı us-east-1. Production bölgesi doğrulanmadı. | `curl` x-vercel-id `fra1::iad1`, TTFB 0,47/0,62/1,57 sn | Vercel fonksiyon bölgesi `fra1` + Neon `eu-central-1` (birlikte taşınmalı; veritabanı taşıma repo sahibinin kararı) |
| 4 | **P1** | Ana Sayfa (yönetici) | **Sıra ters gösteriliyor.** Kupa ikonlu "Puan sıralaması" en yüksek puanı 1. yazıyor; Puan Tablosu'nda 1 = en düşük puan = ilk görev. Ürünün çekirdek kavramı kendi içinde çelişiyor, yanlış kişiye görev verdirebilir. | `api/dashboard/route.ts:134` (`desc`), `dashboard-screen.tsx:125`; `screens/ana-sayfa-admin-1440.webp` vs `puan-tablosu-admin-1440.webp` | "Sıradaki görevliler" (Sıra şeridi), artan sıra, kupa yok (DESIGN.md imza bileşeni) |
| 5 | **P1** | Onaylar | **Tek tıkla geri alınamaz ret, toplu işlem yok, seyrek kartlar.** Reddet gerekçe sormuyor; 10 kayıt ~2500 px; her kart tek satır bilgi için ~155 px. Onaylayan kişinin sırası/geçmişi görünmüyor. | `approvals-screen.tsx:37`; `screens/onaylar-admin-1440.webp` | Yoğun tablo, çoklu seçim + yapışkan eylem çubuğu, ret gerekçesi, "Geri al" toast'ı, kişi adı önizleme |
| 6 | **P1** | Ana Sayfa / Görevler (Ar.Gör) | **Kabul akışı bağlamsız (Fatih: en üst öncelik, ADR-0006 madde 4).** E-postadaki tek bağlantı sitenin kökü (`email.ts:3,18`), bildirimler genel listeye gidiyor (`notification-link.ts:12-15`). Girişten sonra Ar.Gör Ana Sayfa'ya değil Görevler'e düşüyor; banner sayısı koda `1` yazılmış; "Görevi incele" süzülmemiş listeye gidiyor; satırda sınavın saati/yeri yok; kabul sonrası mesaj yok. | `portal-client.tsx:37`, `api/dashboard/route.ts:113`; `screens/gorevler-user-390.webp` | Gelen kutusunda odak kartı (en acil yanıt bekleyen iş: tarih, saat, yer, Kabul et / Reddet), gerçek sayı, "Geri al" (prototip brifi §9.4) |
| 7 | **P2** | Tümü | **Ad ve kayıtlar bağlantı değil, önizleme yok** (ADR-0004'ün ana kararı henüz yok). Kesilmiş görev açıklamalarını ve uzun adları okumanın yolu yok. | Tüm ekranlar; `break-ui/break-worst-ana-sayfa-1440.webp` | DESIGN.md "Bağlantılı içerik ve önizleme"; rol bilinçli özet API uçları |
| 8 | **P2** | Tümü + giriş | **Bölüm rengi kırık, kimlik dağınık.** `--primary` `:root`'ta çözüldüğü için uygulama lacivert, giriş ve mobil alt gezinme camgöbeği. Ürünün üç adı var ("GMİM Ar.Gör Yönetim", "İTÜ Denizcilik Ar.Gör Portalı", "İTÜ DF Ar.Gör Yönetim Sistemi"). Hitap karışık ("oluşturabilirsin" / "görün"). | `globals.css:82`, `:171`; `screens/giris-form-1440.webp` vs `ana-sayfa-admin-1440.webp`; `api/dashboard/route.ts:116` | Token'ları `[data-department]` kapsamında yeniden tanımla; tek ad "İTÜ DF Ar.Gör Portalı"; her yerde "siz" |
| 9 | **P2** | Personel | **Aşırı kalabalık ve taşma.** 10 kartta ~50 düğme; "Kaldır" "Parola sıfırla"nın yanında; mobilde ~8800 px. Uzun e-postada sayfa 390 px'te 113 px, 1440 px'te 92 px yatay taşıyor. | `screens/personel-admin-1440.webp`, `break-ui/break-worst-personel-390.webp` | Tablo + satır başına "⋯" menüsü, kişi paneli; e-postaya `overflow-wrap:anywhere` + `min-width:0` |
| 10 | **P2** | Takvim | **Boş ayla açılıyor, Ar.Gör'e yetkisiz öneri.** Sınavlar 8–12 Aralık'ta ama Takvim boş Kasım'ı gösteriyor; Ar.Gör'e "yeni sınav ekleyin" deniyor (ekleme yetkisi yok). | `calendar-screen.tsx:204`; `screens/takvim-user-1440.webp`, `break-ui/break-empty-takvim-390.webp` | Telefonda ve masaüstünde ay ızgarası; açılışta en yakın olaylı ay ve gün seçili; role göre boş durum metni (prototip brifi §9.6) |

## 3. Eleştiri (impeccable critique)

Yöntem: dual-agent (A: tasarım incelemesi, Opus 5.5 · B: dedektör, Sonnet 5.5). A, dedektör çıktısını görmeden puanladı.

### Nielsen puanları (A)

| # | Sezgisel | Puan | Ana sorun |
|---|---|---|---|
| 1 | Sistem durumunun görünürlüğü | 2 | Toast'lar görünmüyor (bulgu 1); banner sayısı sabit 1 |
| 2 | Gerçek dünyayla uyum | 2 | Sıra iki yerde ters; "#2000", "DZ · GMIM", Ar.Gör'e "1 eksik" açıklamasız |
| 3 | Kullanıcı kontrolü | 2 | Onaylar'da gerekçesiz ret, hiçbir yerde geri alma |
| 4 | Tutarlılık | 2 | Ret akışı iki yerde farklı; `window.confirm` ve AlertDialog karışık; "11 Ara 2026" / "24.09.2026" |
| 5 | Hata önleme | 2 | Kabul/Reddet onaysız ve geri alınamaz; "Kaldır" sıfırlamanın yanında |
| 6 | Hatırlamak yerine tanıma | 2 | Şifre için `Settings2` ikonu; tarih alanlarında görünür etiket yok |
| 7 | Esneklik ve verimlilik | 1 | Toplu onay yok; filtrelerin URL'de olması tek artı |
| 8 | Sade ve estetik tasarım | 2 | Seyrek onay kartları, 50 düğmeli Personel, düz metin Raporlar |
| 9 | Hatadan kurtarma | 2 | Hatalar genel ifade ve (görünmeyen) toast; Ana Sayfa hata ekranı iyi örnek |
| 10 | Yardım | 2 | "?" yardımı yalnız yöneticide, Ar.Gör'de yok |
| | **Toplam** | **20/40** | **Kabul edilebilir** (kullanıcı memnuniyeti için ciddi iyileştirme gerekir) |

**Tasarım özgüllüğü:** düzgün ama kimliksiz bir shadcn paneli; gemi ikonu dışında ürüne özgü bir şey yok. Ürünün kendine has nesnesi (görevlendirme sırası) Puan Tablosu'nda dürüstçe anlatılmış ("Bu bir başarı sıralaması değildir"), ama ana sayfada tersine çevrilmiş.

**Bilişsel yük: yüksek** (8 maddeden 4'ü başarısız). 4'ten fazla seçenekli karar noktaları: Personel (kart başına 5, toplam ~50 düğme), Görevler filtresi (yöneticide 7 kontrol, aramada ayrıca "Ara"), kenar çubuğu Yönetim grubu (7 öğe), mobil üst çubuk (5 ikon + kesilmiş "Gemi ...").

**Duygusal yolculuk:** zirve = Ar.Gör ana sayfasındaki tek mesajlı "Yanıtını bekleyen bir görev var" kartı ve Puan Tablosu'nda "Siz" satırı; çukur = Temsilci'nin 10 kartlık Onaylar duvarı ve boş Kasım takvimi.

**Güçlü yanlar:** öncelik mantığı Puan Tablosu'nda açıkça anlatılıyor (`points-screen.tsx:32,57`); erişilebilirlik temeli sağlam (içeriğe atla, odak halkası, 44 px hedef, `prefers-reduced-motion`, `aria-label`); her ekranda iskelet ve "yeniden dene" durumları; filtreler URL'de.

### Persona kırmızı bayrakları

- **Temsilci, dizüstünde 10 onay:** 10 kez kaydır-tıkla; klavye ve toplu seçim yok; her onaydan sonra 3 sorgu yeniden çekiliyor ve liste kayıyor; kişinin sırası görünmüyor; yanlış "Reddet" geri alınamıyor; sonuç mesajı görünmüyor.
- **Ar.Gör, telefonda gözetmenlik kabulü:** girişte Görevler'e düşüyor; 6 filtre ~400 px yer kaplıyor; saat ve yeri görmeden Kabul'e basıyor; sonra mesaj yok; sırası "2/10" ama 10 puanlı 5 kişide eşitliğin nasıl bozulduğu gizli (`api/dashboard/route.ts:92-93`); Puan Tablosu "Daha" menüsünde; yardım yok.
- **Ekran okuyucu / klavye kullanıcısı:** temel iyi; alt gezinme yazıları 11 px (`mobile-bottom-nav.tsx:39`); silme onayı `window.confirm`; Kabul/Ret sonucu duyurulmuyor.

### Dedektör (B)

- `impeccable detect` kaynak taraması (`src/components`, `src/features`, `src/app`): **0 bulgu**. (Dedektör yerleşimi yargılamaz; temiz demek değildir.)
- Giriş ekranı URL taraması (1440 ve 390): 3 × `icon-tile-stack` (başlık üstünde ikon kutusu). Bölüm seçim kartlarındaki ikisi tartışmalı; sayfa başındaki 64 px gemi kutusu gerçek.
- axe: yalnız 1 ihlal, `heading-order` (Raporlar, `section > h3`). 390 px'te yalnız 2 ekran tarandı; mobil erişilebilirlik tam ölçülmedi.
- Yatay taşma: gerçek veriyle 0 px; worst-case veriyle Personel ve Duyurular'da var (Bölüm 7).
- Tekrarlanan istek: `/api/notifications` her sayfada yeniden çekiliyor.
- En büyük yanıt: `/api/assistants` 23 KB (yönetici Görevler).
- A ile B'nin örtüştüğü yer: toast eksikliği (A: "Kabul sonrası geri bildirim yok"; B: Sonner bağlı değil) ve koyu tema. B'nin yakalayıp A'nın kaçırdığı: kullanılmayan 27 `ui` bileşeni, `transition-all` (8 yer), koyu tema flaşı.

## 4. Teknik denetim (impeccable audit)

| # | Boyut | Puan | Ana bulgu |
|---|---|---|---|
| 1 | Erişilebilirlik | 3 | axe yalnız 1 orta ihlal; ama işlem sonuçları duyurulmuyor (toast yok), `window.confirm`, 11 px alt gezinme yazısı, tarih alanlarında görünür etiket yok |
| 2 | Performans | 1 | İlk ziyarette 1,1–2,1 sn, ilk açılış 2,6–4,9 sn; API'ler paralel ama tek çağrı 0,5–1,8 sn; fonksiyonlar `iad1` |
| 3 | Tema | 2 | Token sistemi var ve feature kodunda sabit renk yok (B grep), ama `--primary` bölüm kapsamını kaçırıyor; koyu tema ilk boyamadan sonra uygulanıyor (flaş: `portal-toolbar.tsx:41-43,88`) |
| 4 | Duyarlılık | 3 | Gerçek veriyle 0 taşma, 44 px hedefler; worst-case'de Personel/Duyurular taşıyor, mobil filtreler listeyi itiyor |
| 5 | Uygulama bütünlüğü | 2 | İki toast sistemi (biri bağlı değil), iki onay deseni, 27 kullanılmayan `ui` bileşeni, `framer-motion` kurulu ama kullanılmıyor, `button.tsx:8` `transition-all` |
| | **Toplam** | **11/20** | **Kabul edilebilir** (ciddi iş gerekli) |

**Bütünlük kararı: geçmedi (kısmen).** Token ve bileşen temeli tutarlı, ama aynı iş için iki sistem (toast, onay) ve bölüm renginin kabuğa ulaşmaması ürüne özgü bir sistem olmadığını gösteriyor.

Ayrıntılı ek bulgular (P2–P3):
- [P2] Koyu tema flaşı: `layout.tsx`'te ilk boyamadan önce çalışan tema betiği yok.
- [P2] Ar.Gör ana sayfasında "Yaklaşan sınavlar … 1 eksik": başkalarının gözetmenlik açığı Ar.Gör'e görünüyor (ADR-0002 madde 1 ile çelişiyor; API oturumuna iletildi, bkz. Bölüm 9).
- [P3] `button.tsx:8` `transition-all`, basma geri bildirimi (`:active`) yok.
- [P3] 27 kullanılmayan `src/components/ui` dosyası (silme önerisi, onayla): accordion, aspect-ratio, avatar, breadcrumb, calendar, carousel, checkbox, collapsible, command, context-menu, drawer, dropdown-menu, form, hover-card, input-otp, menubar, navigation-menu, pagination, popover, progress, resizable, sidebar, slider, sonner (bağlanacak), switch, table, toggle-group. Not: hover-card, popover, drawer, dropdown-menu önizleme/menü için yeniden gerekebilir; ui-sdk kararına göre.
- [P3] "#2000/#2001" kimlik numaraları farklı kişilerde tekrarlanıyor, kullanıcıya anlamsız.
- [P3] Raporlar → Değişiklikler düz metin duvarı; `heading-order` ihlali.

## 5. İkinci görüş (hallmark audit)

**Okuma (4 satır):** (1) Ekranlar bir iş aracı: kitle Ar.Gör ve temsilci, tek eylem "sıradaki işi gör ve yanıtla". (2) Çalışan ve kalması gereken: sakin nötr zemin, odak ve dokunma hedefleri, Puan Tablosu'nun dürüst metni. (3) Üretilmiş görünenler: her sayfa başında renkli üst etiket ("GMIM çalışma alanı", kapı 54/Floor 9), orta noktayla birleştirilmiş meta dizileri ("#2002 · E2E GMİM Temsilci · 11 Ara 2026 · Gözetmenlik", kapı 63/Floor 10), başlık üstünde ikon kutusu (giriş), selamlama + dört sayaç kartı düzeni ("imza nesnesi" yerine). (4) Bozuk olan: görünmeyen toast'lar, ters sıra.

**sloplint** (`--scope app`, dashboard/tasks/calendar + `globals.css` + kabuk, 15 dosya):
- 42 × kapı 48 "oklch literal outside tokens": **yanlış pozitif**, hepsi `.dark` ve `[data-department]` tema bloklarında (beyan edilmiş tema bloğu).
- Kapı 20 (Hallmark damgası yok): uygulanamaz, sayfa Hallmark ile yapılmadı.
- REFLEX 26b: hiçbir yerde `:active` ve `:disabled` biçimi yok (dashboard): basma geri bildirimi eksik. **Gerçek.**
- F16: `::selection` ve `scrollbar-color` temalanmamış. **Gerçek, küçük.**

**Yapısal (yeniden çizilmeden yazdırılan):** ana sayfanın "selam + 4 sayaç + iki liste" düzeni bir imza nesnesi taşımıyor; Hallmark'ın uygulama ekranı kuralı "imza, aracın bilindiği nesne olmalı (defter, kuyruk), dört sayaç kartının üstünde bir selam değil" der. DESIGN.md'deki Sıra şeridi ve Ar.Gör gelen kutusu bunun cevabı. Derinlik: **full** (yalnız cila yetmez).

## 5b. Platform rehberi (Modern Web Guidance)

İş bölümü (ADR-0004 #7): bileşen davranışı `ui-sdk`'dan; platform özelliği, CSS, performans ve tarayıcı desteği kararları Modern Web Guidance'tan. Aranan/okunan rehberler: `hovercard`, `dark-mode`, `interaction-paint-timing` (aramada ayrıca `improve-next-page-load-performance`, `viewport-aware-dropdowns`, `natural-interactions` çıktı).

**legacy-scan** (`npx -y modern-web-guidance@latest legacy-scan src --json`, salt okunur; 168 dosya, 52 kural, katalogun ~%20'si): **3 bulgu**, üçü de doğrulandı:
- `components/app-shell/portal-toolbar.tsx:88` koyu tema düğmesi `localStorage` + `.dark` sınıfı kullanıyor ama `<meta name="color-scheme">` ve CSS `color-scheme` güncellenmiyor (Bölüm 4'teki tema flaşıyla aynı kök).
- `features/calendar/components/calendar-screen.tsx:334` ve `features/reports/exam-supervision-report.ts:87`: `[...dizi].sort()` yerine `toSorted()` (küçük, görünmez; tasarım işinin parçası değil).

**Tasarıma etkisi:**
1. **Önizleme kartı (hovercard):** platformun yerel çözümü `popover="hint"` + `interestfor` + CSS anchor positioning, ama 2026-11 itibarıyla `interestfor` Safari ve Firefox'ta yok, anchor positioning Firefox'ta yok, `popover="hint"` Safari'de yok. Ar.Gör'lerin önemli kısmı iPhone/Safari'de → **davranış `@ui-sdk/react` (JS konumlandırma) ile**, platform kuralları korunarak: kart yalnız tamamlayıcı bilgi taşır (aynı bilgi tıklanınca da ulaşılır); bağlantıya `aria-describedby` + karta `role="tooltip"`, **bağlantıda `aria-expanded` yok** (Enter gezinir); hover/odakla açılınca odak karta taşınmaz (WCAG 3.2.1); açılış gecikmesi 400 ms, kapanış 100–150 ms, bir kart açıkken komşuya gecikmesiz; giriş animasyonu `prefers-reduced-motion: no-preference` arkasında. Mobilde hover yok → dokunma panel/çekmece açar.
2. **Koyu tema:** `<meta name="color-scheme" content="light dark">` + `:root { color-scheme: light dark }`; token'lar `light-dark()` ile (ham açık/koyu değerler ayrı değişkenlerde); varsayılan sistem tercihi, elle seçim hesap menüsünde ve ilk boyamadan önce uygulanır; `scrollbar-color` ve `::selection` token'dan (Hallmark F16 ile aynı bulgu); `accent-color` bölüm rengi.
3. **Hız ölçümü:** Faz 1'in hedefi "sayfa geçişinde içeriğe kadar" olduğu için ölçü SPA yumuşak geçişlerinde etkileşim→boyama süresi (`interaction-paint-timing`, `web-vitals` ile soft navigation LCP/INP). `olcum/navtiming.mjs` bunun laboratuvar karşılığı; canlıda gerçek kullanıcı ölçümü için aynı rehber.

## 6. Hareket (emil-design-eng + find-animation-opportunities)

Bugün: `framer-motion` kurulu ama hiçbir dosyada yok; hareket yalnız renk geçişleri ve shadcn dialog/sheet animasyonları. Ürün sakin bir iş aracı; az ve hızlı hareket. Değerler DESIGN.md "Motion" bölümünde.

| # | Yer | Bugün | Amaç | Sıklık | Önerilen hareket |
|---|---|---|---|---|---|
| 1 | Tüm toast'lar (`layout.tsx`) | Görünmüyor | Ani değişimi önleme + geri bildirim | Ara sıra | Sonner varsayılanı: aynı kenardan gir/çık, `400ms ease`, kaydırarak kapat |
| 2 | Onaylanan/reddedilen satır (`approvals-screen.tsx`, `tasks-screen.tsx`) | Liste yeniden çekilince satır birden kayboluyor, alttakiler zıplıyor | Ani değişimi önleme | Günde onlarca (temsilci) | Satır `opacity 1→0` + yükseklik kapanışı `220ms var(--ease-out)`; azaltılmış harekette yalnız 150 ms opaklık |
| 3 | Önizleme kartı / paneli (yeni) | Yok | Mekânsal süreklilik | Ara sıra | Kart: `scale(0.97)+opacity:0` → yerinde, `200ms var(--ease-out)`, `transform-origin` tetikleyici; açıkken komşu kart gecikmesiz/animasyonsuz. Panel: `translateX(100%)` → 0, `260ms var(--ease-drawer)`; mobil alt çekmece `vaul` |
| 4 | Düğmeler (`components/ui/button.tsx:8`) | `transition-all`, `:active` yok | Geri bildirim | Günde onlarca | `:active{transform:scale(0.97)}`, `transition: transform 120ms var(--ease-out), background-color 150ms ease`; hover yalnız `@media (hover:hover) and (pointer:fine)` |
| 5 | Kabul/Reddet sonrası durum etiketi (`tasks-screen.tsx`, gelen kutusu) | Liste yenilenene kadar eski durum | Durum göstergesi | Ar.Gör'de haftada birkaç | İyimser güncelleme; etiket rengi `150ms ease`, metin değişimi anında; hata olursa geri döner + toast |

**Reddedilenler:**
- Kenar çubuğu/alt gezinme sayfa geçişi animasyonu. *Sıklık: günde onlarca, çekirdek gezinme; animasyon yavaşlık hissini artırır.*
- Puan Tablosu'nda sayı sayma / liste dizilme animasyonu. *İşlev: okunan veri; süs engeller.*
- Ana sayfa kartlarının sırayla belirmesi (stagger). *Sıklık: her girişte; orkestre yükleme yasak (operate modu).*
- Takvim ay/hafta geçişinde kaydırma. *Sıklık + işlev: tarihi okumak için; anında değişim daha hızlı.*
- İskelet `animate-pulse` yerine shimmer. *Amaç yok; asıl çözüm iskeleti az göstermek (ön-yükleme).*

**Hüküm:** portal çok az harekete ihtiyaç duyuyor. En yüksek kaldıraç 1 numara (toast'ları görünür yapmak); ardından 2 (onay satırı çıkışı). Uygulama planı: `improve-animations plan <öneri>` veya Faz 5.

## 7. Worst-case veri (break-ui, yalnız analiz)

Yöntem: API JSON yanıtları tarayıcıda ağ sınırında değiştirildi (adlar "Muhammed Mustafa Abdurrahmanoğulları", "İ. Ç.", "Ali Su"; 150 karakterlik görev açıklaması; uzun İTÜ e-postası; ders kodu "GEM 312E/GEM 314E (Ortak)"), ayrıca tüm listeler boşaltıldı. 7 ekran × 2 genişlik × 2 durum. `src/` değişmedi.

| # | Önem | Ekran | Değer | Ne oluyor | Düzeltme |
|---|---|---|---|---|---|
| 1 | Bozuk | Personel | `muhammed.mustafa.abdurrahmanogullari@itudf.test` | Sayfa 390 px'te 113 px, 1440 px'te 92 px yatay taşıyor; kart sağ kenarı ve "Aktif" etiketi kayıyor | E-postaya `overflow-wrap:anywhere`, metin sütununa `min-width:0` (`people-screen.tsx`) |
| 2 | Bozuk | Duyurular (390) | Uzun bağlantı içeren duyuru metni | 15 px yatay taşma | Duyuru gövdesine `overflow-wrap:anywhere` (`announcements-screen.tsx`) |
| 3 | Çirkin | Görevler (390) | 150 karakterlik açıklama | Başlık 4–5 satıra sarıyor, durum etiketi alta düşüyor, satır ~300 px; 20 satır ~5800 px | Mobilde açıklamayı 2 satıra kıs (`line-clamp-2`), tam metin önizlemede |
| 4 | Çirkin | Ana Sayfa | Uzun ad ve açıklama | Uzun adlar "…" ile kesiliyor, tam hâli görülemiyor (`title` yok) | Ad bağlantı + önizleme; kesilen her metne tam hâline yol |
| 5 | Kırılgan | Görevler, Ana Sayfa | Açıklama | Şemada uzunluk sınırı yok (`prisma/schema.prisma` `description String`) | Form ve API'de makul sınır (ör. 300) |
| 6 | Kırılgan | Takvim | Boş liste | "Yeni sınav ekleyin" Ar.Gör'e de gösteriliyor | Role göre boş durum |

**Senin kararın:** uzun görev açıklaması listede kısılsın mı (öneri: masaüstünde 1, mobilde 2 satır; tam metin önizlemede) yoksa tamamen sarılsın mı.

**Dayananlar:** "İ. Ç." gibi çok kısa adlar, Türkçe karakterler (İ, Ş, Ğ, Ö) ve boş listeler (Ana Sayfa, Görevler, Onaylar boş durum metinleri) düzgün görünüyor; Türkçede çoğul eki sorunu yok.

## 8. Aşamalı uygulama planı

Her faz ayrı commit/push ile canlıya çıkabilir (ADR-0003). Sıra ADR-0006'daki hız önceliğini izler. Dosya listesi "dokunulacak" dosyalardır; **paralel oturumun alanı** (API uçları, Takvim, Puan Tablosu) işaretli: o oturum birleştikten sonra başlanır.

| Faz | İş | Dokunulan dosyalar | Bitti ölçütü |
|---|---|---|---|
| **0a. Gelen görev akışı (en üst öncelik, ADR-0006 madde 4)** — kullanılabilirlik: mobil yön bulma / bilgi hiyerarşisi | E-posta ve bildirim bağlantısı kaydın kendisine (`/tasks/<id>`; oturum yoksa girişten sonra oraya dönüş); 390 px'te kaydırmadan ne/ne zaman/nerede/atayan/puan + Kabul et / Reddet (DESIGN.md "Gelen görev ekranı"); e-posta konu ve gövdesi aynı bilgilerle, tek "Görevi aç" bağlantısı | `src/components/app-shell/notification-link.ts`, `src/lib/email.ts` ve görev e-postası çağıranlar ⚠ (API oturumu), `src/app/(portal)/tasks/[id]/page.tsx` (yeni), `src/features/tasks/components/task-detail.tsx` (yeni), `src/app/portal-client.tsx` (girişten sonra `next` adresine dönüş), ⚠ `src/app/api/tasks/[id]/route.ts` (yeni, rol bilinçli) | E-postadan "kabul edildi"ye ≤ 2 dokunuş (oturum açıkken); 390 px'te temel bilgiler ilk ekranda (Playwright ile kaydırmasız ölçüm) |
| **0. Acil düzeltmeler** (yarım gün) | Sonner'ı bağla, Radix toaster'ı kaldır; giriş hatasını alan altında göster; Ar.Gör girişte Ana Sayfa'ya; ana sayfa sıralamasını artan + "Sıradaki görevliler" + kupa yok; banner gerçek sayı; `--primary` bölüm kapsamında; koyu tema ilk boyamadan önce; tek ürün adı, "siz" hitabı | `src/app/layout.tsx`, `src/components/ui/sonner.tsx`, `src/app/portal-client.tsx`, `src/features/dashboard/components/dashboard-screen.tsx`, `src/app/globals.css`, `src/components/app-shell/portal-toolbar.tsx`; ⚠ `src/app/api/dashboard/route.ts` (API oturumu) | `olcum/toastcheck.mjs` → hata metni görünür; Temsilci ana sayfasında 1. = en düşük puan; vitest + `next build` |
| **1. Algılanan hız** | Kenar çubuğu/alt gezinme bağlantısında hover/odak/görünürlükte `prefetchQuery`; `staleTime` 5 dk, `placeholderData: keepPreviousData`; başlık ve sayfa kabuğu veri beklemeden; içerik şeklinde iskelet; işlemlerde iyimser güncelleme; `/api/notifications` yoklamasını sayfa başına değil aralıkla | `src/components/navigation/desktop-sidebar.tsx`, `mobile-bottom-nav.tsx`, `src/components/app-shell/query-provider.tsx`, `src/features/*/queries/*.ts`, `src/features/points/components/points-screen.tsx` ⚠, `src/features/reports/reports-screen.tsx`, `src/features/tasks/components/tasks-screen.tsx`, `src/features/approvals/components/approvals-screen.tsx`, `portal-toolbar.tsx` | `olcum/navtiming.mjs` (prod build): ilk ziyarette içerik ≤ 400 ms (hover ön-yüklemeli), başlık ≤ 100 ms |
| **1b. Altyapı (karar: repo sahibi)** | Vercel fonksiyon bölgesi `fra1`; Neon'u `eu-central-1`'e taşıma (yeni proje + veri taşıma, ayrı runbook ve onay) | `vercel.json` (yeni), Neon/Vercel paneli | İstanbul'dan `/api/session` TTFB < 150 ms |
| **2. Token ve kabuk** | DESIGN.md token'ları `globals.css`'e; açık kenar çubuğu; mobil üst çubukta tek hesap menüsü; düğme basma durumu, `transition-all` yok; durum etiketi bileşeni (kutu yalnız işlem bekleyen durumda, bitmiş durum renkli metin); üst etiketlerin ve orta noktalı meta dizilerinin kaldırılması; tarih biçimi yardımcıları | `src/app/globals.css`, `src/components/app-shell/app-shell.tsx`, `portal-toolbar.tsx`, `src/components/navigation/*`, `src/components/ui/button.tsx`, `src/components/design-system/status-badge.tsx`, `src/lib/format-date.ts` (yeni) | Kontrast tablosu (DESIGN.md) korunur; axe 0; 6 genişlikte taşma 0; görsel karşılaştırma (`olcum/capture.mjs`) |
| **3. Bağlantılı içerik + önizleme** | `EntityLink`, `PeekCard` (hover), `PeekPanel` (tık, `?peek=`), mobil alt çekmece; rol bilinçli özet uçları (kişi, görev, sınav) ve `user` negatif testleri; `@ui-sdk/react` sürümü sabit | `src/components/entity/entity-link.tsx`, `peek-card.tsx`, `peek-panel.tsx` (yeni), `src/features/*/components/*` (adları bağlantıya çevirme), ⚠ `src/app/api/people/[id]/summary/route.ts`, `src/app/api/tasks/[id]/route.ts`, `src/app/api/exams/[id]/route.ts` (yeni, API oturumuyla) | Ar.Gör başkasının adına gelince yalnız ad/puan/sıra (ağ yanıtında başka alan yok, vitest); Esc odağı geri verir; klavyeyle açılır |
| **4. Ekranlar** | Ar.Gör gelen kutusu (Ana Sayfa, odak kartı); kayıt sayfası (tek özellik ızgarası); Onaylar tablosu + çoklu seçim + gerekçe + geri al; Görevler mobil filtre çekmecesi ve 2 satır açıklama; Personel tablosu + "⋯"; Sıra şeridi (Puan Tablosu, ana sayfa, atama penceresi); Takvim ay ızgarası (iki cihazda); Puan Tablosu en fazla 640 px, yönetici için kişi kaydı; Raporlar değişiklik notları açılır-kapanır; yardım "?" Ar.Gör'e de | `dashboard-screen.tsx`, `approvals-screen.tsx`, `tasks-screen.tsx`, `task-form.tsx`, `people-screen.tsx`, `reports-screen.tsx`, `page-help.tsx`, `page-help-content.ts`; ⚠ `points-screen.tsx`, `calendar-screen.tsx`, `src/app/api/approve-task/route.ts` (toplu onay) | Nielsen yeniden puanlama ≥ 32/40; Temsilci 10 onayı tek ekranda, ≤ 3 tıkla; Ar.Gör kabulü ana sayfadan tek dokunuş |
| **5. Hareket ve cila** | Bölüm 6 tablosu; `review-animations`; azaltılmış hareket karşılıkları; break-ui düzeltmeleri; kullanılmayan `ui` bileşenlerinin silinmesi (liste onayla) | `globals.css`, `button.tsx`, önizleme bileşenleri, `approvals-screen.tsx`, `people-screen.tsx`, `announcements-screen.tsx` | Tüm ölçüm betikleri yeniden: worst-case taşma 0, hız hedefleri tutar |

## 9. Açık kararlar ve devirler

- **Kenar çubuğu sadeleştirme:** Yönetim grubundaki az kullanılan dört öğe (Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi) tek "Ayarlar" altında toplansın mı? Öneri: evet (12 → 9 öğe). Fatih kararı bekliyor.
- **Onaylar ayrı ekran mı, Görevler'de "Onay bekliyor" görünümü mü?** Öneri: ayrı kalsın (temsilcinin günlük işi), ama aynı tablo bileşeni.
- **Bölge taşıma (Faz 1b):** repo sahibinin (yusuta2000) kararı; production bölgesi doğrulanmalı.
- **API oturumuna iletilecek:** Ar.Gör ana sayfasındaki "1 eksik" (başkalarının gözetmenlik açığı) ADR-0002 madde 1'e aykırı; `api/dashboard/route.ts` sıralama yönü ve sabit `count: 1`.

## 10. Tasarım tuvali

Tuval: https://claude.ai/artifact/47zHvJqJZKHNTZvUMH3X1f (özel; paylaşım Fatih'te). Üç sayfa:

- **Tasarım dili** (onaylı, ADR-0006 madde 7): Linear tabanlı tek sayfa; renk, yazı, köşe/yükseklik, düğmeler, durum etiketleri, bileşenler, Linear kalıpları (Inbox, Triage, Peek, mobil), "her şey nereden açılır" tablosu, hareket. Kaynak kopya: `docs/design/tuval/Dil.dc.html`.
- **Prototip** (oynatılabilir): telefon, Ar.Gör (`docs/design/tuval/Prototip-Telefon.dc.html`): e-postadan kabule 2 dokunuş, ret 3 dokunuş + gerekçe, gelen kutusundan ikinci göreve 2, Puanlar'dan kişi kaydına 2; kayıt ekranında temel bilgiler kaydırmasız (son satır ≈ y 562 / 844). Masaüstü, Temsilci (`docs/design/tuval/Prototip-Masaustu.dc.html`): 3 görevi onaylama 4 tık, gelen kutusundan kayda 2, sınava gözetmen ekleme 4. İki prototipte de "nereden açılır" tablosunun her satırı uyuyor (masaüstünde e-postadan açılış modellenmedi). Ortak kurallar: `docs/design/prototip-brifi.md`. **Durum:** Fatih'in geri bildirimi (hiyerarşi, renk, yazı ve boşluk yapay görünüyor; telefon ve masaüstü ayrı uygulama gibi) ADR-0006 madde 8 ile bağlayıcı kural oldu; prototipler brifin §9'una göre yeniden yapılıyor (tek odak, kutusuz kayıt ve tek ızgara, renk görevleri, ay ızgaralı Takvim, 640 px Puan Tablosu, ortak parçalar `<dc-import>` ile) ve işler sırayla yürüyor (madde 9: ortak parçalar, telefon, masaüstü, bağımsız kontrol). Bu bölümdeki dokunuş sayıları ve kaydırmasız ölçüler eski sürümün ölçümleridir; yeniden yapılan prototiplerle yeniden ölçülecek.
- **Eski taslaklar:** ilk 20 pano (arşiv; kopuk bulundu, bkz. `docs/superpowers/specs/2026-11-30-tutarli-akis-istisare.md`).

Kapılar: üç dosyada Hallmark sloplint temiz; impeccable dedektöründe yalnız Inter "aşırı kullanılan yazı tipi" uyarısı (Linear'ın yedek yüzü, bilerek kabul). Sınır: prototipler gerçek tuval çalışma ortamında değil, ajanların geçici düzeneklerinde çalıştırıldı; kayma animasyonları gözle izlenmedi.

## Dışarıda kalan

- Canlı (production) ölçüm gerçek hesapla yapılmadı; en iyi sonuç için Fatih'in kendi tarayıcısında DevTools Network kaydı veya Vercel Speed Insights (bedeli: bir paket + panel açma).
- DUİM, `baskan`, `dekan` rolleri, koyu tema ve 768/1024 px ekranları görüntülenmedi; Faz 2 sonunda `olcum/capture.mjs` ile eklenmeli.
- Klavye-yalnız ve ekran okuyucu derin testi (CURRENT.md açık kapısı) yapılmadı.
- Gerçek kullanıcıyla deneme yapılmaz (ADR-0006 madde 5); önce/sonra karşılaştırması akış başına dokunuş sayısı, kaydırmasız görünürlük, Playwright süreleri, axe ve impeccable/Hallmark kapılarıyla yapılır; tek insan kontrolü Fatih'in tuvale bakması.
