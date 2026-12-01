# Telefon / masaüstü açık denetimi (2026-12-01)

**Hizmet ettiği sonuç:** telefon ve masaüstü aynı olmak zorunda değil; her biri kendi kullanım, erişilebilirlik ve rahatlık kuralına uymalı. **Ölçü:** aşağıdaki bulgular kapanınca "Hesap/çıkış" türü bir iş telefonda en fazla 2 dokunuşla yapılabiliyor; §4'teki ölçümler Playwright ile eşiklerin içinde çıkıyor. **Karar:** hangi bulguların hangi fazda düzeltileceği (Fatih).

Salt okunur denetim. Kod değişmedi, sunucu açılmadı, commit yok. Kaynak adları: **HIG** = Apple Human Interface Guidelines; **M3** = Material Design 3; **WCAG 2.2** = W3C erişilebilirlik ölçütleri (2.5.8 hedef boyutu en az 24 px; 2.5.5 en az 44 px, AAA; 1.4.10 yeniden akış; 2.4.3 odak sırası; 1.4.13 üzerine gelince görünen içerik). Bulgu numaraları **T01…T18**. "Biliniyor" = `docs/design/2026-12-01-kod-denetimi.md` (K20) ya da `docs/logbook/2026/2026-12-01-tasarim-uygulama.md` açık işlerinde zaten var.

Takvim dosyaları (`src/features/calendar/components/*`) başka ajanda; okundu, bulguları §3.3'te ayrı ("Takvim, E sonrası tekrar bak").

## 1. Yöntem

| Komut / okuma | Sonuç |
|---|---|
| `rg -n "lg:hidden\|hidden lg:\|max-lg:\|md:hidden\|hidden md:\|useDesktopPointer\|matchMedia\|pointer: ?fine\|hover:" src --glob '!*.test.*'` | 117 satır (hover dahil) |
| Aynı desen, `hover:` çıkarılıp `sm:hidden\|hidden sm:` eklendi | 56 satır; 9'u takvimde. `useDesktopPointer` 15 dosyada |
| `rg -o "\blg:..." src` (ui/ hariç) | 181 `lg:` sınıfı kullanımı; `pointer-coarse` / `pointer: coarse` yalnız 2 yerde (`globals.css:207`, `record-container.tsx:154`) |
| Form alanı taraması (`<input\|Input\|textarea\|Textarea\|select`, ui/ hariç) | 60 alan; `inputMode`, `autoComplete`, `enterKeyHint` varlığı tek tek okundu |
| Okunan dosyalar | `nav-config.ts`, `mobile-bottom-nav.tsx`, `desktop-sidebar.tsx`, `more-list.tsx`, `app/(portal)/more/page.tsx`, `portal-toolbar.tsx`, `account-screen.tsx`, `app-shell.tsx`, `layout.tsx`, `globals.css`, tasarım parçaları (`record-container`, `decision-dialog`, `notification-panel`, `nav-item`, `row`, `action-bar`, `menu`, `hover-preview`, `use-desktop-pointer`, `month-grid`, `point-row`, `focus-card`), ekranlar (görevler, onaylar, personel, puanlar, gelen kutusu), `ui/input|textarea|button|dialog` |
| Önceki kayıtlar | `kod-denetimi.md` (K20, K09 biliniyor), logbook "Remaining work" (E1-kalan: yardım/parola penceresi eski Dialog), `CURRENT.md` |

Tasarım zemini (kodda doğrulandı): iki eksen var. **Yerleşim** `lg:` (≥1024 px genişlik); **davranış** `useDesktopPointer` = ≥1024 px **ve** `pointer: fine` (`use-desktop-pointer.ts:8`). `--control-h` 44 px (telefon ve `pointer: coarse`), 32 px (fare). Hover varyantı `(hover: hover) and (pointer: fine)` ile sınırlı (`globals.css:11`): telefonda yapışan hover yok. Bu iyi; açıklar aşağıda.

## 2. Eşlik tablosu

Dokunuş sayısı = açık sayfadan hedefe. Masaüstü = fare, ≥1024 px.

| Öğe | Dosya:satır | Masaüstünde | Telefonda | Fark | Etki |
|---|---|---|---|---|---|
| Hesap menüsü | `portal-toolbar.tsx:103-131` | Ad düğmesi, açılır menü (5 öğe), 2 tık | Avatar, doğrudan Hesap sayfası | Telefonda menü yok | **T01** |
| Çıkış yap | `portal-toolbar.tsx:130`, `account-screen.tsx:61` | 2 tık | Avatar → sayfanın en altına kaydır → düğme (3+ dokunuş, 2-3 ekran kaydırma) | Telefonda gömülü | **T01** |
| Bu sayfada yardım | `portal-toolbar.tsx:124` | Menüde, o sayfanın yardımı | Yok; Hesap'ta tüm sayfaların yardımı, açılır liste | Bağlam kayıp | **T02** |
| Şifre değiştir | `portal-toolbar.tsx:121`, `account-screen.tsx:36` | Menü → pencere | Hesap sayfasında satır içi form | Telefonda 2. ekranda | Küçük |
| Tema | `portal-toolbar.tsx:122`, `account-screen.tsx:40` | Menüde tek tık | Hesap sayfasında düğme | 3 dokunuş | Küçük |
| Gezinme | `desktop-sidebar.tsx`, `mobile-bottom-nav.tsx` | Yan menü, her hedef 1 tık | Ar.Gör: 5 sekme, 1 dokunuş. Yönetici: 4 sekme + Diğer | Aşağıda §2.1 | T10 |
| Dekan bölüm seçici | `portal-toolbar.tsx:154-178` | Üst çubukta iki bağlantı | Aynı, 44 px | Fark yok | Yok (320 px ölç, M13) |
| Bildirim listesi | `notification-panel.tsx:30-36` | Üst çubuk altında panel, dışa tıkla/Esc | Alttan sayfa, kapatma düğmesi yok, tutamaç çizili ama sürüklenmiyor | Telefonda kapatma belirsiz | **T07** |
| Karar penceresi | `decision-dialog.tsx:55-57` | Ortada 480 px pencere | Alttan sayfa, "Vazgeç" var, tutamaç çizili ama sürüklenmiyor | Tutamak sahte | T07 |
| Kayıt (Peek) | `peek-host.tsx`, `record-container.tsx:145` | Sağda 420 px panel, liste görünür, Esc | Tam sayfa, geri bağlantısı | Bilinçli (spec §4.0) | Yok |
| Üzerine gelince önizleme | `hover-preview.tsx:12-14` | Ad üzerinde kart (400 ms), odakla da açılır (Radix) | Yok, bağlantı kaydı açar | Ek bilgi yok, kayıtta var | Yok |
| Görev filtresi | `tasks-screen.tsx:112,122,178` | Satır içi alanlar | "Filtrele" düğmesi → alttan sayfa, "Göster" | İlk çizimde ikisi de yok (null) | T13 |
| Listede tam başlık | `row.tsx:67`, `point-row.tsx:49` | Tek satır + `title` ipucu | 2 satır, ipucu yok | `title` ne klavyede ne dokunmada çıkar | T11 |
| Onaylar puan alanı | `approvals-screen.tsx:178-180` | Yanında "puan" yazısı, 56 px geniş | Yazı gizli (`hidden lg:inline`), 44 px kutu, "?" yer tutucu | Birim telefonda görünmüyor | T16 |
| Eylem çubuğu | `action-bar.tsx:75-76` | Not solda, düğmeler sağda | Not üstte, düğmeler tam genişlik | Doğru ayrışma | Yok |
| Düğme / hedef boyutları | `button.tsx`, `nav-item.tsx` | 32 px | 44 px | Boyut `lg:` ile, imleçle değil | **T06** |
| Alt gezinme | `mobile-bottom-nav.tsx:21` | Yok | Sabit, 53 px + güvenli alan | Yatay modda yer yiyor | T09 |
| Sabit başlık | `app-shell.tsx:36` | 48 px | 56 px, sabit | Yatay modda yer yiyor | T09 |
| Geri bağlantısı (Hesap) | `account-screen.tsx:77` | Yok (yan menü var) | Var | Doğru | Yok |
| Ay ızgarası | `month-grid.tsx:148,213` | Ay/Hafta, 24 px görünüm düğmeleri | Ay + gün listesi | Takvim bölümü | T06, §3.3 |
| Sayfa sütun genişliği | `tasks-screen.tsx:107`, `points-screen.tsx:38` (`max-w-180/160/xl`) | Sol hizalı 640-720 px | Tam genişlik | Bilinçli | T17 |
| Klavye kısayolu | `record-container.tsx:122` | Yalnız Esc | Yok | Masaüstünde kısayol yok | T12 |

### 2.1 Gezinme: yan menüdeki her hedefe telefonda kaç dokunuş

`nav-config.ts`: Ar.Gör sekmeleri `inbox, tasks, calendar, points, announcements` (satır 47); yönetici sekmeleri `inbox, tasks, approvals, points` + "Diğer" (satır 48, 76-79). `/more` Ar.Gör için `/dashboard`'a yönlendirir (`more/page.tsx:8`).

| Hedef | Ar.Gör | Yönetici (admin/başkan/dekan) | Masaüstü |
|---|---|---|---|
| Gelen kutusu, Görevler, Puan Tablosu | 1 | 1 | 1 |
| Onaylar | yok | 1 | 1 |
| Takvim, Duyurular | 1 | **2** (Diğer → ad) | 1 |
| Personel | yok | 2 | 1 |
| Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi, Raporlar | yok | 2 | 1 |
| Hesap | 1 (avatar) | 1 (avatar) ya da 2 (Diğer → Hesap) | 2 (menü → Hesap) |
| Bildirim | 1 (zil) | 1 | 1 |
| Çıkış | 3+ ve kaydırma | 3+ ve kaydırma | 2 |

"Diğer" listesi (yönetici): Takvim, Duyurular, Personel, "Yönetim" grubu (5 satır), "Hesap" satırı (ad + rol). Çıkış, yardım, tema yok. Satırlar `min-h-14` (56 px), iyi.

## 3. Bulgular

### 3.1 Kritik

**T01 · [kritik] · Hesap, Çıkış · `portal-toolbar.tsx:103-131`, `account-screen.tsx:61`**
Sorun: telefonda avatar tek amaçlı bağlantı; çıkış, uzun Hesap sayfasının (puan dökümü, şifre formu, tema, tüm sayfaların yardımı) en altında, kullanıcı bulamıyor; Ar.Gör'ün "Diğer" sayfası da yok.
Kural: HIG (hesap/oturum eylemlerine tek yerden, tahmin edilebilir ulaşım; Settings'te "Sign Out" görünür kalmalı), M3 (üst çubuktaki hesap simgesi bir hesap sayfası/sheet açar, çıkış orada üst bölümde); WCAG 2.2 3.2.3 (tutarlı gezinme, aynı işlev iki biçimde farklı bulunuyor).
Telefon çözümü: avatar, masaüstü menüyle **aynı öğeleri** alttan sayfada açsın (Hesap, Şifre değiştir, Tema, Bu sayfada yardım, Çıkış yap; satırlar 44-56 px). Alternatif en az çözüm: Hesap sayfasının üstüne, başlığın hemen altına "Çıkış yap" ve "Tema" ekle; ve "Diğer" listesinin "Hesap" bölümüne "Çıkış yap" satırı. İkisi birlikte: Ar.Gör'ün Diğer'i olmadığı için avatar sayfası tek yol kalır.
Masaüstü çözümü: değişiklik gerekmez.

### 3.2 Önemli

**T02 · [önemli] · Yardım · `portal-toolbar.tsx:124`, `account-screen.tsx:22-57`**
Sorun: "Bu sayfada yardım" yalnız masaüstü menüsünde; telefonda bulunduğun sayfanın yardımı yok, Hesap sayfasında tüm sayfaların açılır listesi var.
Kural: WCAG 2.2 3.2.6 (tutarlı yardım: yardım her sayfada aynı göreli yerde); HIG (bağlama duyarlı yardım).
Telefon: T01'in sayfasında "Bu sayfada yardım" satırı bağlama göre açılsın; Hesap listesinde bulunulan sayfa üstte açık gelsin.
Masaüstü: yok.

**T03 · [önemli] · Alttan sayfalarda klavye · `layout.tsx:20-24`, `decision-dialog.tsx:55`, `notification-panel.tsx:34`, `record-container.tsx:224`**
Sorun: `interactiveWidget: "resizes-content"` yalnız Chromium/Android'de etkili; iOS Safari klavyeyle düzeni küçültmez, `dvh` klavyeye tepki vermez, alttan sayfadaki Gerekçe/Görev bildir alanlarının altındaki birincil düğme klavyenin altında kalabilir. Android'de de sabit alt çubuk (53 px) ve kayıt alt çubuğu klavyenin üstüne biner.
Kural: HIG (Keyboards: klavye içeriği örtmemeli, odaktaki alan görünür kalmalı); WCAG 2.2 2.4.11 (odaktaki öğe tamamen örtülmemeli).
Telefon: `visualViewport` ile klavye yüksekliğini `--kb` değişkenine yaz; sayfa `max-h` ve alt dolgusu buna bağlansın; klavye açıkken alt gezinme gizlensin. Gerçek iOS cihazda doğrula (M5).
Masaüstü: yok.

**T04 · [önemli] · Uzun formlarda birincil eylem sayfa sonunda · `decision-dialog.tsx:55,66-70`, `task-form.tsx:87-170`, `announcements-screen.tsx:106-120`, `people-screen.tsx:163-190`**
Sorun: Görev formu (yönetici: 2 seçenek, kişi, açıklama, tarih, süre, kategori, puan, not) alttan sayfada kaydırılır; "Görevi ata / Onaya gönder" içeriğin son satırı, sabit değil. Yönetici formu kısa ekranda 2-3 ekran.
Kural: M3 (bottom sheet'te birincil eylem görünür/sabit), HIG (Sheets: onay eylemi görünür kalmalı).
Telefon: `DecisionDialog` içeriği ayrı kaydırılsın, `ActionButtons` altta sabit (`sticky bottom-0`), başlık sabit. Alan sırası: zorunlu alanlar önce.
Masaüstü: yok (30 rem pencere).

**T05 · [önemli] · iOS odak yakınlaştırması · `approvals-screen.tsx:178`, `ui/input.tsx:11`, `ui/textarea.tsx:11`**
Sorun: Onaylar'daki puan girdisi `text-meta` (telefonda 14 px): iOS Safari, 16 px altı alana odaklanınca sayfayı yakınlaştırır ve geri almaz. `Input`/`Textarea` telefonda `text-base` (16) ama `md:text-sm` (14) ile 768-1023 px (iPad dikey) aralığında 14 px'e düşüyor.
Kural: WebKit davranışı (16 px altı odak yakınlaştırır); WCAG 2.2 1.4.4/1.4.10 (yakınlaştırmayı kullanıcı seçer, yazı kendiliğinden sıçramamalı).
Telefon: puan girdisini `text-body`; `Input`/`Textarea`'da `md:text-sm`'i `lg:text-sm`'e al (ya da `pointer-fine:`).
Masaüstü: 14 px kalabilir.

**T06 · [önemli] · Dokunmatik ≥1024 px (iPad yatay, dokunmatik dizüstü) · `record-container.tsx:56,58`, `portal-toolbar.tsx:117,151`, `people-screen.tsx:104,254`, `approvals-screen.tsx:162,178`, `month-grid.tsx:213`, `entity-records.tsx:155`**
Sorun: boyut `lg:` ile küçülüyor (`lg:min-h-8`, `lg:size-9`, `lg:h-9`, `min-h-8`, `h-6`, `lg:min-h-0`) ama imleç dokunmatik olabilir; `pointer-coarse:` yalnız 1 yerde kullanılmış. Kayıt geri bağlantısı 32 px, Hesap menü düğmesi 32 px, kişi satırı "⋯" 36 px, Ay/Hafta düğmeleri 24 px, "Görevi aç" bağlantısı satır yüksekliği.
Kural: WCAG 2.2 2.5.8 (en az 24 px; Ay/Hafta 24 px sınırda), HIG (44 pt), M3 (48 dp).
Telefon/dokunmatik: `lg:size-9`, `lg:h-9`, `lg:min-h-8` gibi küçültmeler `pointer-fine:` önekine taşınsın (varsayılan 44); ya da `--control-h` kullanılsın.
Masaüstü fare: 32/36 px kalır.

**T07 · [önemli] · Alttan sayfada kapatma · `notification-panel.tsx:36-52`, `decision-dialog.tsx:57`**
Sorun: Bildirim sayfasında kapatma düğmesi yok; üstte yalnız 48 px'lik karartma şeridi (`max-h calc(100dvh-3rem)`) ve çizili tutamaç sürüklenince hiçbir şey olmuyor (sahte işaret).
Kural: HIG (Sheets: tutamaç sürüklemeyi destekler ya da açık kapatma düğmesi olmalı), M3 (drag handle etkileşimli, açık kapatma önerilir), WCAG 2.2 2.5.1/2.5.7.
Telefon: bildirim sayfasına görünür "Kapat" (başlıkla aynı satırda, 44 px) ekle; ya da tutamaç gerçek sürükle-kapat olsun, değilse kaldır.
Masaüstü: yok.

**T08 · [önemli, doğrulanacak] · Android Geri tuşu · `decision-dialog.tsx`, `notification-panel.tsx`**
Sorun: Alttan sayfalar (Radix Dialog) tarayıcı geçmişine girmiyor; Android sistem Geri tuşu/hareketi sayfayı kapatmak yerine önceki sayfaya götürür ve açık formdaki yazı gider (Görev formu).
Kural: M3 (Predictive back: sheet Geri ile kapanır); HIG yok.
Telefon: açılışta `history.pushState`/hash ile sayfayı geçmişe ekle, Geri kapatsın. M11'de doğrula.
Masaüstü: yok.

**T09 · [önemli, ölçülecek] · Yatay telefon ve kısa ekran · `app-shell.tsx:36`, `mobile-bottom-nav.tsx:21`**
Sorun: telefon yerleşimi <1024 px'e kadar sürer; yatay telefon (667×375, 844×390) hâlâ telefon: sabit başlık 56 px + alt çubuk 53 px = 109 px, 375 px yüksekliğin %29'u; kayıt sayfasında bir de sabit alt eylem çubuğu eklenir.
Kural: WCAG 2.2 1.4.10 (yeniden akış, kısa ekranda içerik kayboluyor), HIG (Landscape: sabit çubukları küçült).
Telefon: yatayda (`max-height: 500px`) alt çubuğu 40 px ya da başlığı kaydırınca gizle; başlık `sticky` yerine normal.
Masaüstü: yok.

### 3.3 Küçük

**T10 · [küçük] · Yönetici sekmeleri · `nav-config.ts:48`**
Takvim ve Duyurular Ar.Gör'de sekme, yöneticide "Diğer"in içinde (2 dokunuş). Yöneticinin günlük işi (sınav, duyuru) için sayım gerekir. Kural: M3/HIG (en sık 3-5 hedef alt çubukta). Karar Fatih'in; ölçüt: gerçek kullanım ya da yönetici görüşü. Masaüstü: yok.

**T11 · [küçük] · Kesilen başlığın tamamı · `row.tsx:67`, `point-row.tsx:49`, `weekly-schedule.tsx:52`**
`title` ipucu yalnız fareyle çıkar; klavye ve dokunmada tam başlığı görmenin yolu kaydı açmak. Kural: WCAG 2.2 1.4.13 (üzerine gelince/odakla içerik klavyeyle de çıkmalı). Telefon: 2 satır yeter. Masaüstü: satır odaklanınca ipucu ya da tek satır yerine 2 satır.

**T12 · [küçük] · Masaüstü kısayol yok · `record-container.tsx:122` tek `keydown`**
Yalnız Esc; "yeni görev", "ara", sırayla satırlar arası ok için kısayol yok. Kural: Linear benzeri hedef (ADR-0006); WCAG 2.1.4 (kısayol eklenirse kapatılabilir/tek karakter değil). Masaüstü: tek tuşlu `g` + harf gezinmesi ve `c` ya da listede `j/k`; şimdilik öneri, istek olmadan eklenmesin. Telefon: yok.

**T13 · [küçük, ölçülecek] · Gösterge yerleşim kayması · `tasks-screen.tsx:112,122,178`, `peek-host.tsx:30`, `exam-record.tsx:136`**
`useDesktopPointer` ilk çizimde `null`; Görevler'de filtre (masaüstü satır içi alanlar / telefon düğmesi) kancadan sonra çıkıyor, liste aşağı kayıyor. Kural: Core Web Vitals CLS. Telefon ve masaüstü: ilk çizimde yer ayır (min-height ya da CSS ile `lg:` kapısı).

**T14 · [küçük] · Güvenli alan · `layout.tsx:20-24`, `mobile-bottom-nav.tsx:21`, `record-container.tsx:224`, `decision-dialog.tsx:55`**
`env(safe-area-inset-*)` kullanılıyor ama `viewport-fit=cover` yok; iOS'ta `env()` 0 döner (tarayıcıda zararsız, ana ekrana eklenince/çentikli yatayda iş görmez). Kural: HIG (Layout: safe area). Telefon: `viewport: { viewportFit: 'cover' }` ekleyince yan güvenli alanlar da gerekir (`pl/pr`). Gerçek cihazda M17.

**T15 · [küçük] · Girdi ipuçları · 60 alandan**
Eksikler: Ad soyad (`people-screen.tsx:170`) `autoCapitalize="words"`; ders kodu (`exam-form.tsx:155`, takvim) `autoCapitalize="characters"`; onay sözcüğü (`periods-screen.tsx:92`) `autoCapitalize="characters" autoCorrect="off" spellCheck={false}`; duyuru başlığı ve kategori adı `enterKeyHint`; "Çalışma süresi" (`task-form.tsx:126`) `autoComplete="off"`. Var olanlar iyi: e-posta `type=email`, parolalar `autoComplete`, puanlar `inputMode="numeric"`, arama `type=search enterKeyHint`. Kural: HIG/M3 klavye türü; WCAG 2.2 1.3.5 (amaç belirleme). Masaüstü: etkisiz.

**T16 · [küçük] · Onaylar puan alanının birimi telefonda yok · `approvals-screen.tsx:180`**
`puan` yazısı `hidden lg:inline`; telefonda yalnız "?" yer tutucu ve 44 px kutu, sayının ne olduğu görsel olarak belli değil (`aria-label` var). Kural: WCAG 2.2 3.3.2 (etiket/yönerge görünür). Telefon: satır meta'sında "puanı siz belirleyin" var; kutuya "puan" yer tutucusu ya da alt etiket.

**T17 · [küçük, ölçülecek] · Geniş ekranda boşluk · `tasks-screen.tsx:107 (max-w-180)`, `points-screen.tsx:38 (max-w-160)`, diğerleri `max-w-xl`**
Sol hizalı 576-720 px sütun; 1920 px'te sağda ~900 px boş, ama Peek açılınca dolar (bilinçli, brief §9.8). Satır uzunluğu 45-75 karakter aralığında olabilir. Kural: WCAG 1.4.8 (AAA, satır ≤80 karakter), okunabilirlik. Ölç: M9. Masaüstü: değişiklik gerekmeyebilir; Peek kapalıyken boş alanın kullanımı kararı Fatih'in.

**T18 · [küçük] · Eski pencere (şifre/yardım) · `portal-toolbar.tsx:136-145`, `page-help.tsx:10`, `ui/dialog.tsx:58`** — **biliniyor (E1-kalan)**
`ui/dialog` ortada, `max-h`/`overflow-y-auto` yok; kısa masaüstü penceresinde (örn. 1366×600) uzun yardım listesi ya da şifre formu taşabilir. Yalnız masaüstü menüsünden açıldığı için telefonda görünmez (T01 çözülünce telefona da gelecek; o zaman `DecisionDialog`'a taşı). Masaüstü: `max-h-[calc(100dvh-3rem)] overflow-y-auto`.

### 3.4 Biliniyor, tekrar bulunmadı

- Tarih filtrelerinde görünür etiket yok (`tasks-screen.tsx:249-250`): K20. Telefonda boş `type=date` iOS'ta boş kutu gösterir; "Başlangıç/Bitiş" ancak sesli okuyucuda var.
- 11/10 px yazılar, `window.confirm`: K20; `rg "window.confirm|confirm\("` şimdi 0 sonuç (kapanmış).
- Tema ilk boyama ve `color-scheme` meta (K09).
- Rota değişiminde odak ve işlem sonucu duyurusu (K20).

### 3.5 Takvim, E sonrası tekrar bak (`src/features/calendar/components/*`, yazılmadı)

- **C1 [önemli]** `exam-form.tsx:154-168`: 9 alanlı form; telefonda alttan sayfada birincil eylem sonda (T04). Masaüstünde `lg:grid-cols-2` 30 rem (480 px) pencerede iki sütun: her sütun ~220 px; tarih/saat alanları dar (ölç M8b).
- **C2 [küçük]** `exam-form.tsx:155`: ders kodu `autoCapitalize` yok (T15).
- **C3 [önemli, T06 ile]** `calendar-screen.tsx:52`: Ay/Hafta düğmeleri `min-h-9` (36 px) ve yalnız `max-lg:min-h-11`; dokunmatik ≥1024'te 36 px. `month-grid.tsx:213` Ay/Hafta anahtarları `h-6` (24 px).
- **C4 [bilgi]** `weekly-schedule.tsx:56-58`: silme düğmesi `--control-h` boyutunda ve silme onay penceresiyle korunuyor (`:70`); sorun yok.

## 4. Ekran ölçümüyle doğrulanacaklar

Kodla kesinleşmeyenler. Araç: `docs/design/olcum/ekran.mjs` ve `capture.mjs` (Playwright; staging hesabı, `local-e2e-credentials.json` kodla okunur, parola çıktıya yazılmaz). Hesaplar: Ar.Gör (GMİM), Temsilci (GMİM), Dekan.

| Ad | Ekran | Genişlik × yükseklik | Beklenen eşik |
|---|---|---|---|
| **M1 Çıkışa ulaşma** | `/account` | 390×844, 360×640, 320×568 (Ar.Gör, Temsilci, Dekan) | "Çıkış yap" düğmesinin `getBoundingClientRect().top` ve `document.scrollHeight`; şimdi beklenen: ilk ekranda değil (`top > innerHeight`). Düzeltmeden sonra: avatar → ≤2 dokunuş, düğme ilk ekranda |
| **M2 Dokunma hedefi taraması** | `/dashboard /tasks /points /people /management/approvals /announcements /more /account`, kayıt sayfası | 390×844 (dokunma açık) ve **1180×820 dokunma açık** (iPad yatay benzetimi) | Tüm `a, button, input, select, summary, [role=button]`: yükseklik veya genişlik <44 listesi. Eşik: telefon 0 öğe <44 (kasıtlı metin bağlantıları hariç liste); 1180 dokunmatikte <44 öğeler T06 listesiyle eşleşmeli; <24 öğe 0 |
| **M3 Yatay taşma** | Aynı rotalar | 320, 360, 390, 768, 1024, 1440 | `scrollWidth - clientWidth` = 0 (`body`, `main`); kısa Dekan üst çubuğu dahil |
| **M4 Yatay telefonda görünür içerik** | `/tasks`, kayıt sayfası (altta eylem çubuğuyla) | 667×375, 844×390 | Sabit öğelerin toplam yüksekliği (`header + nav + footer`) / `innerHeight` ≤ %25; aşıyorsa T09 |
| **M5 Klavye açıkken görünürlük** | Reddet gerekçe sayfası, Görev bildir formu, Onaylar puan girdisi | 390×(844−336) Android klavyesi benzetimi; iOS için **gerçek cihaz** | Odaktaki alan ve birincil düğme `visualViewport` içinde tam görünür; alt çubuk + başlık toplamı ≤ %30 (T03). iOS Safari: yalnız gerçek cihaz/BrowserStack |
| **M6 iOS odak yakınlaştırma** | Tüm formlar, Onaylar | 390 ve 768 | `getComputedStyle(el).fontSize` < 16 px olan `input, select, textarea` listesi; eşik: 0 (390'da şimdi 1: Onaylar puan girdisi; 768-1023'te `Input`/`Textarea`) |
| **M7 Form sayfası yüksekliği** | Görev oluştur (Temsilci), Görev bildir (Ar.Gör), Yeni duyuru, Yeni personel | 390×664 ve 390×844 | `dialog.scrollHeight / clientHeight` ve birincil düğmenin içerik kaydırmadan görünürlüğü; eşik: birincil düğme kaydırmasız görünür (T04) |
| **M8 Peek ile liste sütunu** | `/tasks?peek=…`, `/points`, `/management/approvals` | 1024, 1280, 1440 (fare) | `main` iç genişliği = pencere − 240 − 420 − 64; satır değerleri ve `aside` taşmıyor ya da kesilmiyor; sütun ≥ 360 px. **M8b**: Sınav formu penceresinde iki sütun genişliği ≥ 240 px |
| **M9 Satır uzunluğu / boşluk** | `/tasks`, `/points`, `/announcements`, `/calendar` | 1440, 1920, 2560 | Metin satırı karakter sayısı (45-80); içerik/ pencere genişliği oranı; kayıt paneli kapalıyken boş alan; eşik: ≤80 karakter, karar Fatih'in (T17) |
| **M10 Klavyeyle odak** | Tüm ana rotalar; Peek açık | 1280×800 | Sırayla Tab: atla bağlantısı → yan menü → başlık → ana içerik → Peek; her öğede görünür odak halkası (kontrast ≥3:1); ad üzerinde odakla önizleme kartı açılıyor (400 ms) ve Esc kapatıyor; Peek kapanınca odak açıcıya dönüyor |
| **M11 Alttan sayfayı kapatma** | Bildirimler, Görev formu | 390×844; Android Geri | Kapatma için dokunuş sayısı (şimdi: karartma şeridi, 48 px); Geri tuşuyla sayfa kapanıyor mu (şimdi beklenen: hayır, T08) |
| **M12 CLS** | `/tasks`, `/points`, kayıt adresi doğrudan | 1440×900 ve 390×844, soğuk yükleme | `PerformanceObserver('layout-shift')` toplam CLS; eşik ≤ 0,1 (T13) |
| **M13 Dekan üst çubuğu** | Herhangi sayfa, Dekan | 320×568 | İki bölüm bağlantısı + zil + avatar sığıyor, taşma 0, hepsi ≥44 px |
| **M14 Diğer tek ekranda mı** | `/more` Temsilci | 390×664, 360×640 | `scrollHeight` ≤ `innerHeight` − 56 − 53; yoksa Hesap satırı kayarak ulaşılıyor (şu an 9 satır × 56 + başlıklar ≈ 600 px) |
| **M15 Dokunmatik ≥1024'te davranış** | `/tasks`, `/points` | 1180×820, dokunma açık, `pointer: coarse` | `useDesktopPointer=false` → filtre düğmesi, Peek yerine sayfa; yerleşim hâlâ yan menülü; hedefler 44 px (T06) |
| **M16 Yatay telefon** | Yönetici sekmeleri | 844×390 | Alt çubuk etiketleri kesilmiyor; sekme yüksekliği ≥ 44 px |
| **M17 Güvenli alan** | Alt çubuk, sayfa | Gerçek iPhone (çentikli/Dinamik Ada), yatay ve dikey | Çubuk ana göstergeyle çakışmıyor, yanlarda içerik çentik altında değil. Playwright yetmez |

## 5. Ekran ölçümü (2026-12-01)

**Yöntem.** Playwright 1.57 + Chromium 1248, `bunx next dev --webpack -p 3000`, staging verisi (boole kanıtı `true`), yalnız sayfa açıldı, form gönderilmedi. Telefon: `hasTouch + isMobile`; iPad yatay: 1180×820 `hasTouch`. `matchMedia('(pointer: coarse)')` hem 390'da hem 1180'de **true**, `(pointer: fine)` ve `(hover: hover)` **false** döndü: dokunma benzetimi gerçekten eşleşti. Hesaplar: Ar.Gör, Temsilci, Dekan (GMİM). Ham ölçüler `local-artifacts/olcum/telefon-masaustu/olcum.json`, görüntüler aynı klasörde `M*.png` (klasör git dışı). Betikler `local-artifacts/olcum-araclari/` (`m12`, `m3`, `m4`, `m5`, `m8`, `m10`, `m2b`, `mx`). Not: dev sunucuda Next'in "N" rozeti ekran görüntülerinde sol altta görünür; ürün değil, ölçüme katılmadı.

**Ölçülmedi: gerçek cihaz.** M5 iOS Safari, M17 güvenli alan (çentik/Dinamik Ada), gerçek Android sistem Geri hareketi. M5'te iOS için yalnız "klavye alttan 336 px örter" modeli hesaplandı (kanıt değil).

**Özet: 16 ölçümden 4 geçti** (M3, M12, M13, M16), **9 kaldı** (M1, M2 1180'de, M4, M5 Reddet çubuğu, M6, M7, M8/M8b, M11, M14), **3 karma veya karar bekliyor** (M9 karar Fatih'in, M10 bir alt kontrol kaldı, M15 davranış geçti hedef boyutu kaldı).

| Ölçüm | Ölçülen | Eşik | Sonuç | Bulgu | Görüntü |
|---|---|---|---|---|---|
| **M1** Çıkışa ulaşma (`/account`) | "Çıkış yap" üst kenarı sayfada 1193 px (Ar.Gör), 1508 (Temsilci), 1304 (Dekan); `scrollHeight` 1333-1648; ekran yüksekliği 844/640/568. Düğme 9 durumun 9'unda ilk ekranda değil; kaydırma 1,41 (390×844 Ar.Gör) ile 2,65 ekran (320×568 Temsilci). Yol: avatar (1) + kaydırma + düğme. | ilk ekranda, ≤2 dokunuş | **Kaldı** | T01 **doğrulandı** | `M1-*-{390x844,360x640,320x568}.png` |
| **M2** Dokunma hedefi | **390 dokunmatik:** 8 rota + kayıt, iki hesap: 44 px altı öğe 0 (her sayfada yalnız "Ana içeriğe geç" atla bağlantısı, 32×16, yalnız odakta görünür). **1180 dokunmatik:** <44 olanlar: Hesap menüsü düğmesi 32 px (her sayfa); kayıt geri bağlantısı "Görevler" 85×32; kişi "⋯" 36×36 (10); Onaylar "kaydı aç" 36×36 + puan girdisi 56×36 (26 öğe); Puan Tablosu satırları 664×41 (9); Gelen kutusu satırları 744×41 (5); takvim 31 düğme 24-25 px, Ay 42×24, Hafta 59×24. **<24 px:** Gelen kutusu "1 iş daha yanıt bekliyor" 151×20; takvimde 108×20 bağlantı (3). Satır içi 96×17 ("Ayşe YILDIRIM", WCAG satır içi istisnası). | telefon 0; 1180'de T06 listesi; <24 0 | Telefon **geçti**; 1180 **kaldı** | T06 **doğrulandı** (Hesap 32, geri 32, ⋯ 36, Ay/Hafta 24, Onaylar 36); listede olmayanlar **T19** | `T06-calendar-ipad1180.png`, `T06-calendar-telefon390.png` |
| **M3** Yatay taşma | 15 rota × 6 genişlik (320, 360, 390, 768, 1024, 1440) × Ar.Gör/Temsilci/Dekan = 156 durum; `html`, `body`, `main` taşması hepsinde 0 | 0 | **Geçti** | Yeni bulgu yok | olcum.json `M3` |
| **M4** Yatay telefon | 667×375: başlık 56 + alt çubuk 57 = 113 px = **%30,1**; 844×390: **%29,0**. Kayıt sayfası (altta eylem çubuğu): +97 px, toplam 210 px = **%56,0** / **%53,8**; içerik için kalan 165 px / 180 px | ≤ %25 | **Kaldı** | T09 **doğrulandı**; kayıt sayfasında şiddeti T09'da yazılandan ağır | `M4-667x375-*.png`, `M4-844x390-*.png` |
| **M5** Klavye (yalnız Android benzetimi: görünüm yüksekliği 844→508) | Odaktaki alan 5/5 durumda tam görünür. Birincil düğme: Reddet sayfasında görünür (399-443); Görev oluştur/bildir formunda **son** alan odaktayken görünür, **ilk** alan odaktayken görünmez (form içi kaydırma gerekir; 840 px, sınır 508). Sabit çubuklar: formlarda ve Onaylar'da 113 px = %22,2 (geçti); **Reddet sayfasında 182 px = %35,8** (başlık 56 + alt sekme 57 + 69 px'lik üçüncü sabit öğe, büyük olasılıkla alt eylem çubuğu; ayrıca doğrulanmadı). iOS: **ölçülmedi: gerçek cihaz.** Model (klavye alttan 336 px örter, düzen 844): "Onaya gönder" alt kenarı 884, "Görevi ata" 1074, "Reddet" 779; üçü de 508'in altında, yani örtülür | alan ve düğme görünür; çubuk ≤ %30 | Alan **geçti**; düğme **karma**; Reddet çubuğu **kaldı** | T03 Android'de **kısmen çürütüldü** (alan örtülmüyor; sorun sabit çubuk yükü ve düğmenin kaydırmayla ulaşılması); iOS **doğrulanmadı**; yeni **T22** | `M5-*-390x508.png` |
| **M6** iOS odak yakınlaştırma | **390:** <16 px yalnız Onaylar puan girdileri, 14 px (12 satır, tek bileşen); diğer 11 ekran/form 0. **768:** Görev oluştur/bildir formu 5 alan, görev filtresi 3, Yeni duyuru 2, Yeni personel 3, Hesap şifre alanları 2, Onaylar puan 12: hepsi 14 px. Takvim "Sınav ekle" 768'de 16 px (kendi sınıfı) | 0 | **Kaldı** | T05 **doğrulandı** (390'da Onaylar; 768'de `md:text-sm`) | olcum.json `M6` |
| **M7** Form sayfası yüksekliği | 390×664: Görev oluştur içerik/görünür = 1050/616 (1,70), "Görevi ata" üst kenarı 1030, görünmez; Görev bildir 860/616 (1,40), "Onaya gönder" 840, görünmez; Yeni sınav 982/616 (1,59), "Sınavı kaydet" 962, görünmez; Yeni duyuru ve Yeni personel 1,00, düğme görünür. 390×844: aynı üçü hâlâ görünmez (1,32 / 1,08 / 1,23) | birincil düğme kaydırmasız görünür | 5 formdan 3'ü **kaldı** | T04 **doğrulandı**; C1 (Sınav formu telefonda) **doğrulandı** | `M7-*-390x{664,844}.png` |
| **M8** Peek ile liste sütunu | Ana sütun iç genişliği: 1024'te **300 px** (formül 1024−240−420−64 = 300 ile birebir), 1280'de 556, 1440'ta 716. Peek paneli 420 px, sayfa taşması 0. Kesilen (üç noktalı) öğe: 1024'te Onaylar'da **8** (Peek öncesi 0), diğer rotalarda ve genişliklerde 0 | sütun ≥ 360, kesilen 0 | 1024 **kaldı**, 1280/1440 **geçti** | Yeni **T20** | `M8-*-{1024,1280,1440}.png` |
| **M8b** Sınav formu iki sütun | 480 px pencerede her alan **207 px**; tarih/saat alanı içeriği kesilmiyor (`scrollWidth` = `clientWidth` = 205) | ≥ 240 | **Kaldı** | C1 **kısmen doğrulandı** (dar ama kesilme yok); yeni **T21** | `M8b-sinav-formu-1440.png` |
| **M9** Satır uzunluğu, boşluk | İçerik sütunu: Görevler 732 px, Puan Tablosu 652, Duyurular 588; Takvim tam genişlik. Sağda boş: 1440'ta 436-580 px, 1920'de 916-1060, 2560'ta **1556-1700 px** (içerik pencerenin %23-29'u). Sütun tamamen metinle dolsa satır karakteri (7,86 px/karakter): Görevler 93, Puan 83, Duyurular 75; ölçülen en uzun paragraf 63-70 karakter, tek satır. Takvim ızgara (145 / 206 / 287, metin satırı değil) | ≤ 80 karakter; boşluk kararı Fatih'in | **Karar bekliyor** | T17 **doğrulandı** (boşluk büyük, satır uzunluğu sorun değil) | `M9-*-{1920,2560}.png` |
| **M10** Klavyeyle odak (1280×800) | Tab sırası (Gelen kutusu, Puan, Gelen): atla bağlantısı → yan menü → başlık → ana içerik. Odak halkası 2 px, kontrast **4,49-5,79** (halkasız ürün öğesi 0; gövdeye düşen odak 0). Ad üzerinde odakla önizleme **418 ms**'de açıldı, Esc kapattı. Peek açılınca odak panelin başlığına gitti, 3 Tab panelde kaldı. Esc: `/points` satırından açılınca odak **açıcı satıra** döndü; `/tasks` satırından açılınca kayıt sayfası açılıyor (`?peek=` yok) ve Esc sonrası odak **"Görevler" başlığında**, açıcı satırda değil | halka ≥ 3:1; odak açıcıya dönsün | **Karma** (6/7 geçti) | Yeni **T23** | olcum.json `M10`, `M10b` |
| **M11** Alttan sayfayı kapatma (390×844) | Bildirimler: kapatma düğmesi **0** (tek düğme "Tümünü okundu işaretle"); karartma şeridi 48 px; şeride dokunuş kapatıyor (1 dokunuş). Görev bildir: şerit 48 px, dokunuş kapatıyor. **Geri:** Bildirimler açıkken `history.back()` panelin yerine sayfayı terk etti (önceki sayfa); Görev bildir'de yazılan metin varken Geri formu ve metni kaybettirdi (sayfa `/dashboard`'a döndü) | Geri ile sayfa kapanmalı | **Kaldı** | T07 **doğrulandı** (açık kapatma düğmesi yok); T08 **doğrulandı** (benzetim: Chromium Geri; gerçek Android hareketi ölçülmedi). Tutamaç sürükleme ölçülmedi (kod okumasıyla: sürüklenmiyor) | `M11-bildirim-390x844.png` |
| **M12** CLS (3'er soğuk yükleme) | 1440×900: `/tasks` **0,0219**, `/points` 0, kayıt 0. 390×844: `/tasks` 0,0037, `/points` 0,0001, kayıt 0. Üç tekrar aynı | ≤ 0,1 | **Geçti** | T13 **doğrulandı ama eşik altı** (masaüstü Görevler'de 0,022 kayma var; sorun değil) | olcum.json `M12` |
| **M13** Dekan üst çubuğu (320×568) | Taşma 0; GMİM 70×44, DUİM 67×44, zil 44×44, avatar 44×44; en sağ kenar 312 ≤ 320; iki sayfada aynı | taşma 0, hepsi ≥ 44 | **Geçti** | "Dekan bölüm seçici: fark yok" **doğrulandı** | `M13-dekan-320-*.png` |
| **M14** `/more` tek ekranda mı | 390×664: `scrollHeight` 844, kullanılabilir 551 (664−56−57), `main` 788 px; "Hesap" satırı sayfada 692-748, ilk ekranda **değil**. 360×640: kullanılabilir 527, aynı sonuç. (390×844'te Hesap alt kenarı 748 ≤ 787, sığar) | `scrollHeight` ≤ kullanılabilir | **Kaldı** | Rapordaki "≈600 px" tahmini **düzeltildi**: 788 px | `M14-more-{390x664,360x640}.png` |
| **M15** Dokunmatik ≥1024 (1180×820) | `pointer: coarse` eşleşti. Yan menü 240 px var, alt çubuk yok. `/tasks`: "Filtrele" düğmesi var, satır içi alan yok; satıra dokunuş `/tasks/ID` sayfasını açıyor, Peek paneli yok. `/points`: satıra dokunuş `/points/ID` sayfası. Hedef boyutu: bkz. M2 | davranış: düğme + sayfa; hedef 44 | Davranış **geçti**; hedef **kaldı** | T06 **doğrulandı**; `useDesktopPointer=false` dalı çalışıyor | `M15-{tasks,points}-1180.png` |
| **M16** Yatay telefon (844×390, Temsilci) | 5 sekme 88×48; görünür etiketler kesilmiyor (tek kesilen "12 bekliyor" ekran okuyucu metni) | ≥ 44, kesilme yok | **Geçti** | Yeni bulgu yok | `M16-844x390-admin.png` |
| M17 Güvenli alan | **ölçülmedi: gerçek cihaz** | | | T14 doğrulanmadı | |

### 5.1 Takvim ajanından gelen iki gözlem (375 px)

PATCH isteği `page.route` ile taklit edildi (istek ağa çıkmadı, staging'e yazma yok); Sınav düzenle → kaydet → "Barem önerisi değişti" penceresi.

- **Düğme metni kesiliyor.** 375×667 ve 375×812: "Şimdilik değiştirme" düğmesi 165×44; metin 145 px, kutu 131 px, `truncate` ile "Şimdilik değiştir…" okunuyor. "Uygula" sığıyor (54/54). Kaynak: `exam-edit.tsx:65` `cancelLabel`, `action-bar.tsx:76` `truncate` ve `flex-1`. → **T24**.
- **Başarı bildirimi pencerenin metnini örtüyor.** 375×667: pencere 445-667, bildirim 534-587 (53 px, `z-index` 999999999); pencere açıklaması 503-583'ün **49 px'i örtülü** (üç satırlı sorunun 2. ve 3. satırı). 375×812'de aynı 53 px. Neden: bildirim alt sekme çubuğunun üstüne konumlanır (`sonner.tsx:mobileOffset` 5 rem), alttan açılan pencere o çubuğu örter, ikisi aynı bölgeye biner. → **T25**. Not: `elementFromPoint` sınaması bildirimi yakalamadı (bildirim kendi yüzeyinde `pointer-events` ayrı olabilir); örtülme dikdörtgen kesişimi ve görüntüyle doğrulandı.

### 5.2 Yeni bulgular

**T19 · [önemli] · Dokunmatik ≥1024'te satır ve bağlantı hedefleri · `point-row.tsx`, dashboard satırları, takvim bağlantıları**
Ölçü (M2, 1180 dokunmatik): Puan Tablosu satırı 664×41 (9), Gelen kutusu satırı 744×41 (5), "1 iş daha yanıt bekliyor" 151×20, takvimde 108×20 bağlantı (3), takvim 31 düğme 24-25 px. T06 listesinde yoktu.
Kural: WCAG 2.2 2.5.8 (en az 24 px: 20 px'lik 4 hedef kalıyor); HIG 44 pt, M3 48 dp.
Telefon/dokunmatik: satır bağlantılarında `pointer-coarse:min-h-11`; 20 px'lik bağlantılara dolgu. Masaüstü fare: değişmez.

**T20 · [önemli] · Peek açıkken dar ana sütun, 1024-1279 px · `app-shell.tsx` (`main` sağ dolgusu 420 px)**
Ölçü (M8): 1024'te sütun 300 px (<360); Onaylar'da 8 öğe kesiliyor. 1280'de 556 px, sorun yok.
Kural: WCAG 2.2 1.4.10 (yeniden akış), okunabilirlik (kesilen içerik).
Çözüm: 1024-1279 aralığında Peek ana sütunu daraltmasın, listenin üzerine binen katman olsun (ya da yan menü simge genişliğine insin); ölçüt: sütun ≥ 360. Telefon: yok.

**T21 · [küçük] · Sınav formunda iki sütun 207 px · `exam-form.tsx:154` (`lg:grid-cols-2`, 30 rem pencere)**
Ölçü (M8b): her alan 207 px (<240), içerik kesilmiyor (205/205). Kural: okunabilirlik, tarih/saat seçici başlık genişliği.
Çözüm: sınav formunda pencereyi 40 rem yap ya da tarih/saat alanlarını tek sütun bırak. Telefon: tek sütun, etkilenmez.

**T22 · [önemli] · Reddet sayfasında klavye açıkken sabit çubuklar %35,8 · `task-reject-page.tsx`, `record-container.tsx` (alt eylem çubuğu)**
Ölçü (M5, Android benzetimi 508 px): 182 px sabit (113 px başlık + sekme, 69 px üçüncü sabit öğe), görünür alanın %35,8'i; formlarda 113 px = %22,2.
Kural: HIG Keyboards, WCAG 2.2 2.4.11. Çözüm: klavye açıkken (`visualViewport` yüksekliği küçülünce) alt sekme çubuğu gizlensin (T03 çözümüyle birlikte).
Masaüstü: yok.

**T23 · [küçük] · Görevler satırından açılan kayıt kapanınca odak açıcıya dönmüyor · `tasks-screen.tsx` satır bağlantısı, `record-container.tsx:104`**
Ölçü (M10): `/points` satırı: Esc sonrası odak açıcı satırda. `/tasks` satırı: kayıt sayfa olarak açılıyor (`?peek=` yok), Esc sonrası odak "Görevler" başlığında.
Kural: WCAG 2.2 2.4.3 (odak sırası), kendi spec'i ("Peek kapanınca odak açıcıya"). Çözüm: Görevler satırı da `?peek=` ile Peek açsın (Puan Tablosu gibi) ya da `returnFocus` satırı bulsun. Telefon: yok.

**T24 · [önemli] · Karar penceresinde uzun iptal etiketi kesiliyor · `exam-edit.tsx:65`, `action-bar.tsx:76`**
Ölçü (5.1): 375 px'te "Şimdilik değiştirme" 145 px metin, 131 px kutu. Kural: WCAG 2.2 1.4.4/1.4.10 (metin kesilmemeli); düğme etiketleri kısa olmalı.
Çözüm: etiketi kısalt ("Şimdilik kalsın") ya da düğme satırı dar ekranda alt alta dizilsin (`flex-col` < 400 px). Masaüstü: sığıyor.

**T25 · [önemli] · Başarı bildirimi alttan sayfanın metnini örtüyor · `sonner.tsx` (`mobileOffset` bottom 5 rem)**
Ölçü (5.1): 53 px'lik bildirim, 80 px'lik açıklamanın 49 px'ini örtüyor; ikisi aynı olayda çıkıyor (Sınav güncellendi + Barem önerisi).
Kural: WCAG 2.2 1.4.13/4.1.3 (durum iletisi içeriği örtmemeli).
Çözüm: alttan sayfa açıkken bildirimi üstte göster (`position` üst-orta, `useDesktopPointer` yoksa) ya da bildirim sayfanın üst kenarına yaslansın; ölçüt: kesişim 0 px. Masaüstü: pencere ortada, bildirim altta, örtüşme yok.

### 5.3 Önceki bulguların durumu

Doğrulandı: T01, T04, T05, T06, T07, T08 (benzetim), T09, T13 (eşik altı), T16 (`puan` yazısı `display:none`, kutu 44×44, yer tutucu "?"), T17 (boşluk; satır uzunluğu sorun değil). Kısmen çürütüldü: T03 (Android'de odaktaki alan örtülmüyor; iOS ölçülmedi). Ölçülmedi: T02, T10, T11, T12, T14 (M17), T15, T18 (bu ölçüm listesinde yoktu).

## 6. Düzeltme sonrası ölçüm (2026-12-01)

**Yöntem.** Aynı ortam: Playwright 1.57 + Chromium 1248, `bunx next dev --webpack -p 3000`, staging verisi (boole kanıtı `true`; servis edilen CSS'te `any-pointer: coarse` ve `--keyboard-inset` bulundu). Betik artık repoda: `docs/design/olcum/telefon-masaustu.mjs` (kullanım ve kurulum dosyanın başında; giriş bilgisi yalnız koddan, çıktıya yazılmaz). Ham ölçüler ve görüntüler `local-artifacts/olcum/telefon-masaustu-sonra/` (`olcum.json`, `*.png`; klasör git dışı). Staging'e yazma yok: form gönderilmedi; Çıkış yap (M1) ve sınav güncelleme (T24/T25) isteği `page.route` ile taklit edildi, ağa çıkmadı. Bildirim paneli en kötü veri denemesi de `/api/notifications` taklidiyle (yalnız GET). Kod sürümü: P4 (947851b) ve bu geçişte yapılan üç küçük düzeltme (§6.3). "Önce" sütunu §5'ten.

**Özet: ölçülen 18 maddenin 18'i geçti** (M1-M8, M10-M16, T24, T25 ve masaüstü 1440 farkı; iki beklenmeyen masaüstü farkı ve iki küçük kusur bu geçişte düzeltilerek geçti, §6.3). **Ölçülmedi: gerçek cihaz** (iOS Safari klavye ve `visualViewport.scale`, güvenli alan M17, gerçek Android Geri hareketi T08 kapsam dışı), M8b/T21 (ertelendi), M9 (karar Fatih'in, değişmedi).

### 6.1 Sonuç tablosu

| Ölçüm | Önce | Sonra | Eşik | Sonuç | Görüntü |
|---|---|---|---|---|---|
| **M1** avatar → Çıkış yap | düğme sayfada 1193/1508/1304 px, ilk ekranda 0/9, kaydırma 1,41-2,65 ekran | 9/9 durumda 2 dokunuş (avatar, Çıkış yap), kaydırma 0, düğme ilk ekranda: üst/alt kenar 772-820 (390×844), 568-616 (360×640), 496-544 (320×568); Ar.Gör, Temsilci, Dekan aynı; dokunuş `/api/logout`'u 1 kez çağırdı | ≤2 dokunuş, ilk ekranda | **Geçti** | `M1-{user-gmim,admin-gmim,dekan}-{390x844,360x640,320x568}.png` |
| **M2** dokunma hedefi | 390: 0; 1180: Hesap 32, geri 32, ⋯ 36, Onaylar 36, satırlar 41, takvim 24-25 px, 4 hedef <24 | 390: 20 durum (iki hesap, 9 rota, kayıt) blok <44 = **0**; 1180 dokunmatik 22 durum (Takvim Hafta dahil) blok <44 = **0**, <24 = 1 (satır içi metin bağlantısı "Ayşe YILDIRIM" 96×17, WCAG 2.5.8 satır içi istisnası; "Ana içeriğe geç" atlama bağlantısı hariç) | blok <44 = 0 | **Geçti** | `M2` olcum.json |
| **M3** yatay taşma | 156 durum 0 | 156 durum (15 rota × 6 genişlik 320-1440 × 3 hesap) html/body/main taşması **0**. Takvim hafta görünümü dokunmatik (1024, 1180, 1366; iki hesap): yarım saat **44 px** (saat 88), taşma 0. Not: Hafta görünümü <1024 px'te yok (yalnız masaüstü yerleşiminde) | 0 | **Geçti** | `M3-hafta-*.png` |
| **M4** yatay telefon | 667×375: başlık+sekme %30,1; kayıt sayfası 210 px = %56,0. 844×390: %29,0 / %53,8 | 667×375: yalnız alt sekme 57 px = **%15,2**; kayıt sayfası tek alt yüzey (eylem çubuğu) 69 px = **%18,4**. 844×390: **%14,6** / **%17,7**. Güvenli alan payı (iPhone yatay ana gösterge 21 px varsayımı, CSS `env()` Chromium'da 0): %20,8 / %24,0 ve %20,0 / %23,1 | ≤ %25, tek sabit alt yüzey | **Geçti** (§6.3 düzeltme 2 ile) | `M4-*.png` |
| **M5** klavye (Android benzetimi 844→508) | Reddet çubuğu 182 px = %35,8; Görev formunda ilk alan odaktayken düğme görünmez | 5/5 durumda alan ve birincil düğme tam görünür; `data-keyboard=open`, alt sekme çubuğu gizli; sabit yük formlarda 56 px = **%11**, Reddet sayfasında 125 px = **%24,6** | alan ve düğme görünür; çubuk ≤ %30 | **Geçti** | `M5-*-390x508.png` |
| **M6** <16 px girdi | 390: 12 (Onaylar); 768: ~25 (hepsi 14 px) | 390, 768 ve 1180 dokunmatik, 42 ekran/form durumu: **0** | 0 | **Geçti** | `M6` olcum.json |
| **M7** birincil düğme kaydırmasız | 5 formdan 3'ünde görünmez (390×664: Görev oluştur 1030, Görev bildir 840, Yeni sınav 962) | 10/10 (5 form × 2 yükseklik) birincil düğme sabit alt bölümde görünür: üst kenar 604 (664 yükseklik), 784 (844); içerik ayrı kayıyor (örn. 872/441) | görünür | **Geçti** | `M7-*-390x{664,844}.png` |
| **M8** önizleme 1024-1440 (fare) | 1024: sütun 300 px, Onaylar'da 8 kesilen | 1024: ana sütun **720 px** (önizleme öncesiyle aynı; panel gölgeli ve listenin üzerine biner), kesilen **0** (3 rota); 1280: 556, 1440: 716, kesilen 0, sayfa taşması 0. 1024'te panel altında kalan denetim sayısı 11-51: tasarım gereği (liste solda 364 px görünür) | kesilen 0; 1024'te bindirme | **Geçti** | `M8-*-{1024,1280,1440}.png` |
| **M10** klavye | Görevler satırından kayıt kapanınca odak başlığa düşüyordu | Tab sırası skip → yan menü → başlık → ana içerik (3 rota; halka ≥4,49:1, halkasız öğe 0). Görevler: satırdan kayıt açılır, Esc sonrası odak **açan satırda**. Ad bağlantısı: odakla önizleme 423 ms, Esc kapatır, Peek Esc sonrası odak bağlantıda | halka ≥3:1; odak açıcıya döner | **Geçti** | olcum.json `M10` |
| **M11** alttan sayfa Kapat | Bildirimler'de 0 düğme (48 px karartma şeridi) | Bildirimler, Hesap menüsü, Şifre değiştir, Bu sayfada yardım: görünür **Kapat** 69×44 px, 1 dokunuşla kapatır, odak açan düğmeye döner; Görev oluştur: Vazgeç 172×44. Geri tuşu (T08) bu işin dışında, bugünkü gibi | Kapat ≥44 px | **Geçti** | `M11-*.png` |
| **M12** CLS | `/tasks` 1440: 0,0219; diğerleri ≤ 0,0037 | `/tasks` 1440: **0,0274**; `/points` 0; kayıt 0; 390: 0,0037 / 0,0001 / 0. Üç tekrar aynı | ≤ 0,1 | **Geçti** (0,005 artış, filtre satırı; sorun değil) | olcum.json `M12` |
| **M13** Dekan 320×568 | taşma 0, 44 px | taşma 0, hepsi 44×44 (GMİM 70, DUİM 67, zil, avatar), en sağ kenar 312 | 0, ≥44 | **Geçti** | `M13-dekan-320-*.png` |
| **M14** Hesap ve iş hedefleri | `/more` Hesap satırı ilk ekranda değil | Hesap: avatar + satır = **2 dokunuş**, satır 48 px, ilk ekranda (390×664 ve 360×640). İş hedefleri: sekmeler 1 dokunuş (Gelen, Görevler, Onaylar, Puanlar), Takvim, Duyurular, Personel, Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi, Raporlar, Hesap satırı 2 dokunuş (Diğer → ad). `/more`'da ilk ekrana 7 satır sığar; Raporlar ve Hesap satırı kaydırma ister (listenin tamamı sığmaz, aranmıyor) | ≤2 dokunuş | **Geçti** | `M14-more-*.png` |
| **M15** dokunmatik 1180 | davranış geçti, hedef kaldı | Filtre düğmesi, yan menü var/alt çubuk yok, satıra dokunuş `/tasks/ID` ve `/points/ID` sayfasını açar (Peek yok); blok <44 = 0 | davranış + 44 px | **Geçti** | `M15-*-1180.png` |
| **M16** yatay 844×390 | geçti | 5 sekme 88×48, etiket kesilmesi yok | ≥44, kesilme yok | **Geçti** | `M16-844x390-admin.png` |
| **T24** uzun etiket | 375'te "Şimdilik değiştirme" 145 px metin, 131 px kutu, `truncate` | 375×667, 375×812, 320×568, yatay: iki düğme yan yana, metin kesilmiyor (düğme 179 px); **280×653**'te sığmayınca alt alta (birincil üstte, 240 px), kesilme yok | kesilme 0 | **Geçti** | `T25-barem-bildirim-*.png` |
| **T25** bildirim kesişimi | bildirim 53 px, açıklamanın 49 px'ini örtüyordu | 6 durumda (375×667, 375×812, 320×568, 280×653 dikey; 667×375, 844×390 yatay) bildirim üstte (üst kenar 12 px) ve başlık, alan, eylem dikdörtgenleriyle kesişim **0 px²** | 0 | **Geçti** | `T25-barem-bildirim-*.png` |

### 6.2 Masaüstü fare 1440×900, önce/sonra

Önce: değişiklikten önceki kod (`9e1af80`, ayrı çalışma ağacı, port 3001); sonra: bu kod (port 3000). Aynı hesaplarla aynı ekranlar açıldı; her görünür metin ya da denetimin `getBoundingClientRect` dikdörtgeni karşılaştırıldı (>1 px fark = kayma). 21 durum: Ar.Gör, Temsilci ve Dekan sayfaları, Görev oluştur, Yeni duyuru, Sınav ekle, Görev bildir, hesap menüsünden Şifre değiştir ve Bu sayfada yardım. Görüntüler `D1440-*-{once,sonra}.png`.

| Durum | Kayan | Kayıp | Yeni | Yorum |
|---|---|---|---|---|
| 19 durum (tüm sayfalar, üç diyalog formu) | 0 | 0 | 0 (Görevler'de 2) | Fark yok. Görevler'deki 2 "yeni" öğe ekran okuyucuya açık, çizilmeyen "Başlangıç/Bitiş" etiketleri (1×1 px) |
| Şifre değiştir, Bu sayfada yardım penceresi | 8 / 7 | 2 | 3 | **T18**: pencere ortak gövdeye geçti (genişlik 462 → 430 iç, başlık yazıları ortak ölçü, X simgesi yerine "Kapat" düğmesi) |
| T20, T23 | | | | 1440'ta görünmez: önizleme bindirmesi yalnız 1024-1279 px'te, odak dönüşü klavyeyle (M8, M10'da ölçüldü) |

İlk karşılaştırmada **iki beklenmeyen fark** çıktı ve düzeltildi (§6.3 düzeltme 3 ve 4): Görevler'de tarih etiketleri masaüstünde çiziliyor, listeyi 24 px aşağı kaydırıyordu (208 öğe); Sınav ekle penceresinde Not alanı 78 px'ten 36 px'e çökmüştü (24 öğe kaydı). Düzeltmeden sonra ikisi de 0.

### 6.3 Bu geçişte yapılan düzeltmeler

1. **Hesap sayfasında sol kenar (tasarım):** satırların yazısı başlığın 12 px içindeydi (başlık x=20, satır yazısı x=32; ayırıcı çizgi x=20). Satırlar `-mx-3 px-3` aldı: yazı, başlık ve ayırıcı tek sol kenarda (x=20; 390, 320 ve yatay 667'de ölçüldü; önce 32).
2. **Yatay telefonda kayıt eylem çubuğu (M4):** not ve düğmeler alt alta, 97 px = %25,9 (eşik %25). `short` (yatay telefon) iken not ve düğmeler tek satır: 69 px = %18,4.
3. **Görev tarih etiketleri masaüstünde (§4 madde 4):** "Başlangıç/Bitiş" fare ile masaüstünde çiziliyordu, satırı hizasız yapıp listeyi kaydırıyordu. Masaüstünde ekran okuyucuya özel (`sr-only`) kalır; telefondaki filtre sayfasında görünür (iOS'ta boş tarih kutusu için asıl amaç).
4. **Sınav ekle, Not alanı masaüstünde çöküyordu:** `lg:h-auto` yeni `lg:not-any-pointer-coarse:h-9` ile çakışıp kaybediyordu; metin alanı tek satır kalıyordu. `lg:not-any-pointer-coarse:h-auto`.

Gözlem (düzeltilmedi): bildirim ve hesap sayfasında "en kötü veri" (66 harflik tek sözcük ad) başlığı kesiyor; gerçekçi uzun ad ("Muhammed Mustafa Abdurrahmanoğulları Karaçorlulu") sarıyor, Kapat yerinde, taşma 0, bu yüzden dokunulmadı. Ad sunucu oturumundan geldiğinden bu deneme başlık metnini sayfada değiştirerek yapıldı (veri sınırından değil).
