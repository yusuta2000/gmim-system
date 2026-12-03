# Takvimin üç parçası ui-sdk'ya geçer (2026-12-03)

Durum: taslak, Codex dış gözü bekliyor. Karar: ADR-0004 madde 3a (Fatih, 2026-12-03: "bugün kur, sürümü sabitle, takvimin üç parçasını geçir"). Kaynak: takvim tasarım denetimi (`.impeccable/critique/2026-12-03T06-48-36Z__src-features-calendar.md`, `.impeccable/audit/2026-12-03T06-49-02Z__src-features-calendar.md`), review-animations bulguları (§5), ui-sdk belge özeti (`node_modules/@ui-sdk/react/docs/`, sürüm `0.1.0-beta.23`).

## 1. Sözleşme

- **İstenen.** Takvimin masaüstü kartı (bugün Radix Popover), telefon kartı (bugün Radix Dialog üstündeki DecisionDialog) ve gözetmen seçicisi (bugün tarayıcının kendi `<select>`'i) `@ui-sdk/react` parçalarına geçer. Ekranda görünen içerik, adresler ve yetki kuralları değişmez.
- **Önerim (isteğin derin hâli).** Geçiş, denetimde çıkan davranış eksiklerini de kapatır, çünkü onları ui-sdk parçası zaten çözer: telefonda aşağı sürükleyerek kapatma, kartta kesintisiz (transition) açılış/kapanış, seçicide kişi başına iki satır (ad, altında neden) ve yazarak arama. Sıralama kuralı, görev gösterimi ve kartta Kabul/Reddet bu işin dışındadır (§10).
- **Tür: derinlik.** Yeni sonuç yok; mevcut üç parça daha iyi davranır.
- **Çıta.** Google Takvim'in etkinlik kartı (tetikleyiciden açılır, Esc ve dışarı tıklama kapatır, odak etkinliğe döner) ve iOS Takvim'in alttan çıkan sayfası (tutamaç, sürükleyerek kapatma). Çıtayı aştığımız yer: seçicide neden satırı ve gruplar; Google Takvim'in kişi seçicisinde neden yazmaz.
- **Ekip ve gerilim.** Erişilebilirlik (klavye, odak, ekran okuyucu adı) ile hareket (kısa, kesintisiz) aynı parçada buluşur; ui-sdk ikisini birlikte verir. Test tarafı itiraz eder: jsdom üst katmanı (top layer) ve sürüklemeyi göremez; bu yüzden tarayıcı doğrulaması zorunlu (§8). Hasımın sorusu: "Geçiş bitti, Temsilci sınav kaydında gözetmen değiştirirken Esc'e bastı, liste yerine bütün pencere kapandı." Cevap §6 risk 1.
- **Doğrulanan iddialar.** `viewportFit: "cover"` zaten açık (`src/app/layout.tsx:25`), güvenli alan değeri sıfır gelmez. `src/app/globals.css` ilk satırı Hallmark damgası, ikincisi `@import "tailwindcss"`; ui-sdk katman bildirimi bu ikisinin arasına girer. `@types/react` 19.3.3 (paket şartı ≥19.2.10), `tsc` temiz.
- **Yeni bilgi hipotezi.** ui-sdk Select, Radix Dialog içinde (Değiştir penceresi) Esc'i kendi tüketir ve pencereyi kapatmaz; tahmin: tüketmez, ek bir `onKeyDown` gerekir. Test bunu gösterecek.
- **Ölçü ve dış hakem.** Bütün test paketi, `tsc`, `eslint`, `bun run build`, Playwright ile 390 ve 1440 genişlikte iki rol (yazma isteği engelli), Codex (gpt-6.2) spec ve kod incelemesi.
- **Fatih'e kalan karar.** Yok; bağımlılık kararı verildi. `web.css` (ui-sdk'nın hazır görünüşü) kullanılmaz: proje kendi tasarım sistemini taşır (DESIGN.md), parçalar mevcut token'larla çizilir.

## 2. Değişmezler

1. Kartın ve telefon sayfasının içeriği aynı: `ExamCardBody`, `TaskCardBody`, `LessonCardBody` dokunulmaz.
2. Test ve ölçüm kancaları korunur: `data-part="event-block"`, `data-part="event-card"`, `data-kind`, `data-tone`, düğme adları ("Kapat", "Düzenle", "Ayrıntılar"), seçicinin adı `"<ders kodu> için gözetmen seç"`.
3. Kartın eylemi aynı adrese gider (masaüstünde Peek adresi, telefonda kayıt sayfası) ve kartı kapatır.
4. Seçicinin sırası ve grupları aynı (`rankCandidates`, "O saatte boş" / "Meşgul ya da aynı gün sınavı var"); "Yine de ata" onayı aynı yerde çıkar. Hiçbir aday devre dışı bırakılmaz.
5. Seçilen kişinin kimliği formla aynı biçimde gönderilir; API değişmez, yetki kuralları (ADR-0002) değişmez.
6. `src/components/ui/popover.tsx` ve `DecisionDialog` başka ekranlarda kullanılıyor; onlara dokunulmaz. Geçiş yalnız takvimin üç kullanım yerinde olur.

## 3. Ortak altyapı

- `src/app/globals.css`: Hallmark damgasından hemen sonra, `@import "tailwindcss"` üstüne `@layer ui-sdk;`. `web.css` eklenmez.
- `src/test/setup.ts`: jsdom eklemeleri atama ile (`??=` değil; ui-sdk skill'i testing.md): `HTMLElement.prototype.showPopover/hidePopover`, `Element.prototype.getAnimations = () => []`, `scrollIntoView`, `checkVisibility = () => true`, `getClientRects = () => []`, `document.elementFromPoint/elementsFromPoint`, `ResizeObserver`, `<style>[popover]{display:block !important}</style>`, `globalThis.__UI_SDK_STRICT__ = true` (geliştirici uyarıları testi düşürür). Mevcut `matchMedia` taklidi kalır.
- Bileşen dosyaları zaten `'use client'`; ui-sdk modülleri de taşıyor.

## 4. Parçalar

### 4.1 Masaüstü kartı: `@ui-sdk/react/popover`

Yer: `src/components/design-system/month-grid.tsx` (`EventTarget`, `EventCardPopover`).

- Her etkinlik kendi `Popover`'ı; `open={cardKey === key}`, `onOpenChange={(open) => setCardKey(open ? key : null)}`. Tetikleyici `PopoverTrigger render={<button type="button" {...common} />}`.
- `PopoverContent side="right" align="start" sideOffset={8} collisionPadding={16}`; `data-part="event-card"`, sınıflar bugünkü kart (genişlik `w-90`, `rounded-overlay`, `border-hairline`, `bg-surface`, `shadow-float`).
- Başlık `PopoverTitle` (h2) olur; içerik onunla adlanır, `aria-label` kalkar.
- "Kapat" `PopoverClose`; eylem `PopoverClose render={<Link href scroll={false} />}`. Next `Link`'in `render` ile çalışıp kartı kapattığı testle gösterilir; çalışmazsa düz `<a>` yerine `onClick` ile `setCardKey(null)` + `Link` kullanılır.
- `initialFocus`: fare ve klavyede ilk odaklanabilir öğe (eylem ya da Kapat); bugünkü Radix davranışıyla aynı. Kapanınca odak etkinliğe döner (`finalFocus` varsayılan).
- Başka bir etkinliğe tıklamak önce açık kartı `outside-press` ile kapatır, sonra yenisini açar; tek tıkta, titreşmeden. Testle gösterilir.
- Hareket §5.

### 4.2 Telefon kartı: `@ui-sdk/react/drawer`

Yer: `month-grid.tsx`, bugünkü `DecisionDialog` kullanımı ve `EventCardBody`.

- `Drawer open={!!phoneCard} onOpenChange={(open) => { if (!open) setCardKey(null) }}`, varsayılan taraf alt. `DrawerBackdrop` (`bg-scrim`), `DrawerContent` (`rounded-t-panel bg-surface shadow-float`, flex sütun, içerik `min-h-0 flex-1 overflow-y-auto`, alt dolgu `calc(1rem + env(safe-area-inset-bottom))`).
- Üstte süs çubuğu (tutamaç görünüşü, `aria-hidden`; tek durak olduğu için `DrawerHandle` düğmesi değil), sonra `DrawerTitle` ve metin düğmesi "Kapat" (`DrawerClose`).
- Eylem en altta, başparmak erişiminde: `DrawerClose render={<Link … />}` (4.1'deki aynı Link kuralı), `Button` görünüşüyle (secondary).
- Aşağı sürükleme ya da hızlı fiske kapatır (`details.reason === 'swipe'`); Esc, arka plana dokunma ve "Kapat" da kapatır. Odak, açılmadan önce odaklı olan etkinlik düğmesine döner (tetikleyici yok; belgedeki geri dönüş kuralı).
- Taşıma ve arka plan saydamlığı Drawer'ındır; bunlara sınıf yazılmaz. Azaltılmış harekette Drawer kendisi kaymak yerine solar.

### 4.3 Gözetmen seçici: `@ui-sdk/react/select` + `field`

Yer: `src/features/calendar/components/supervisor-actions.tsx` (`CandidateOptions` → yeni `CandidatePicker`), `supervisor-form.tsx` (Gözetmen ekle), aynı dosyadaki Değiştir penceresi (`SupervisorRowMenu`).

- `CandidatePicker({ ranked, value, onValueChange, label, name })`: `Field` + `FieldLabel` (görünür etiket; bugünkü `aria-label` adıyla aynı metin erişilebilir adı verir), `Select name value onValueChange placeholder="Kişi seçin"`, `SelectTrigger` + `SelectValue`, `SelectContent` (`w-(--anchor-width) max-h-(--available-height)`, kendi kenarlığı, dolgusu ve zemini: ui-sdk katmanı Select'te bunları silmez), en üstte `SelectInput aria-label="Kişi ara"` (yazı 16px, iOS yakınlaştırmasın), `SelectEmpty` "Kimse bulunamadı", iki `SelectGroup` + `SelectGroupLabel`.
- `SelectItem value={person.id} label={person.name}`; içinde iki satır: ad (`text-body`), altında neden (`text-meta text-ink-muted`, `availabilityLabel` ile bugünkü metin). `label` sayesinde düğmede yalnız ad görünür, arama yalnız adda eşleşir. `SelectItemIndicator` seçiliyi işaretler.
- Seçili kişinin "aria-live" satırı (`supervisor-form.tsx:107`) kalır.
- Değiştir penceresi Radix Dialog içinde: Select açıkken Esc yalnız listeyi kapatır (risk 1).

## 5. Hareket (review-animations, 2026-12-03)

| Şimdi | Sonra | Neden |
|---|---|---|
| Kart `@keyframes ds-pop-in` 200ms (`globals.css:548`) | `transition-[opacity,scale] duration-150 ease-(--ease-out)`, `origin-(--transform-origin)`, `data-starting-style` ve `data-ending-style` `scale-97 opacity-0` | Günde onlarca kez açılır, 150ms yeter; transition yarıda dönebilir, keyframe baştan başlar |
| Kart kapanışı 150ms | Kapanış 120ms (açılıştan kısa) | Sistem yanıtı hızlı olmalı |
| "Düzenle"ye basınca kart 150ms'de kapanırken Peek kayar | Eylemle kapanırken kart beklemeden kalkar (`data-instant` ile `transition-none`) | İki hareket üst üste binmez; göz Peek'e gider |
| Telefon sayfası `ds-sheet-in/out` keyframe, sürüklenmez | Drawer'ın kendi hareketi ve sürükleyerek kapatma | Alt sayfanın beklenen davranışı; hareket kesintisiz |
| Azaltılmış hareket: kartta 150ms solma | Kartta `motion-reduce:` ile yalnız opaklık, 150ms | Hareket kalkar, durum değişimi görünür kalır |

Etkinlik bloklarının `pressable` (0.97, 120ms) ve renk geçişleri değişmez. `.ds-event-card` keyframe kuralları ve azaltılmış hareket listesindeki satırları kalkar.

## 6. Riskler

1. **Esc iki katmanda.** Radix Dialog belgeye bağlı Esc dinleyicisiyle kapanır; ui-sdk Select Esc'i durdurmazsa Değiştir penceresi de kapanır. Önce test; gerekirse `SelectContent onKeyDown` içinde Esc yayılımı durdurulur.
2. **Radix odak tuzağı ile üst katman.** Select içeriği DOM'da pencerenin içinde durur; odak tuzağı onu dışarı saymamalı. Testle ve tarayıcıda gösterilir.
3. **Next `Link` ile `render`.** 4.1'deki geri dönüş yolu hazır.
4. **Beta.** Sürüm sabit; davranış belgeyle çelişirse işi bitiren bir çevre yol yazılır ve Fatih'e hata bildirimi önerilir (ui-sdk skill'i), kendiliğinden bildirilmez.
5. **jsdom sınırı.** Üst katman yerleşimi, sürükleme, güvenli alan ve renk karşıtlığı yalnız tarayıcıda görülür (§8).

## 7. Testler (önce kırmızı)

- `month-grid.test.tsx`: kart tıklayınca `dialog` rolüyle ve başlık adıyla açılır; Esc kapatır ve odak etkinliğe döner; "Kapat" kapatır; eylem bağlantısı doğru adrese gider ve kartı kapatır; başka etkinliğe tıklamak kartı ona taşır; telefon düzeninde `dialog` (Drawer) başlıkla açılır, "Kapat" ve eylem kapatır, odak etkinliğe döner.
- `calendar-screen.characterization.test.tsx`: mevcut kart testleri yeni parçalarla geçer.
- `exam-record.test.tsx`, `exam-record-edit.test.tsx`: `byLabel<HTMLSelectElement>` ve `fill` yerine seçicinin rolüyle (`combobox`/`button` adı "<kod> için gözetmen seç") aç, seçeneği adıyla seç; grup başlıkları ve neden satırı görünür; arama süzer; Değiştir penceresinde Esc yalnız listeyi kapatır; gönderilen istek gövdesindeki kimlik aynı.
- Görünürlük ve yazma matrisleri değişmez ve geçer.

## 8. Tarayıcı doğrulaması

`local-artifacts/olcum-araclari/` altında Playwright betiği (yazma istekleri engelli, kimlik dosyadan kodla): Temsilci 1440 (kart açılır, yerleşim, Esc, Düzenle → Peek, kartın beklemeden kalkması; Değiştir penceresinde seçici açık, Esc), Temsilci ve Ar.Gör 390 (alt sayfa, sürükleyerek kapatma, güvenli alan, yatay taşma yok), koyu tema (`.dark` sınıfıyla), konsol hatası 0. Ekran görüntüleri `local-artifacts/olcum/ui-sdk-gecis/`.

## 9. Adımlar

| # | Adım | Bitti ölçütü | Kim |
|---|---|---|---|
| 1 | Ortak altyapı (§3) | Tüm test paketi eskisi gibi geçer | ana oturum |
| 2 | Kart + telefon sayfası (4.1, 4.2, §5) | §7 ilk iki madde kırmızıdan yeşile; `month-grid.tsx` ve `globals.css` dışında dosya değişmez | Sonnet alt ajan, orta efor |
| 3 | Seçici (4.3) | §7 üçüncü madde kırmızıdan yeşile; yalnız `supervisor-*.tsx` ve testleri | Sonnet alt ajan, orta efor (2 ile paralel; dosyalar ayrık) |
| 4 | Bütün doğrulama | `bun run test`, `tsc`, `eslint`, `bun run build`, §8 betiği, `impeccable detect`, `sloplint` | ana oturum |
| 5 | Kod incelemesi | Codex (gpt-6.2) ve `code-review` bulguları kapandı | Codex + ana oturum |
| 6 | Kayıt | changelog, logbook, CURRENT.md, INDEX.md; adım adım commit | ana oturum |

## 10. Çerçeve dışı

- Seçicinin sırası (toplam puan mı, bu ayki gözetmenlik mi), çakışanların seçilemez olması, "Herkes" görünümünde görevlerin gösterimi, kartta Kabul/Reddet: denetimin açık soruları, Fatih'in kararını bekler.
- `DecisionDialog`, `Menu`, `HoverPreview` ve öteki Radix parçalarının geçişi: sonraki adım.
- Denetimin öteki bulguları (seçili gün görünmüyor, "Kimin takvimi" satırı, boş kare işareti, satır kırılmaları).

## Skill sırası

1. `mattpocock-skills:tdd`: her parçada önce kırmızı test (adım 2 ve 3).
2. `ui-sdk`: parça seçimi, bileşim ve test kuralları (adım 2 ve 3; alt ajanlar `node_modules/@ui-sdk/react/docs/` sayfalarını okur).
3. `modern-web-guidance`: üst katman, popover ve alt sayfa davranışı (adım 2 öncesi).
4. `impeccable` (craft-floor): her arayüz düzenlemesinden hemen önce (adım 2 ve 3).
5. `review-animations`: hareket değişikliğinden sonra (adım 4).
6. `mattpocock-skills:code-review` ve Codex: adım 5.

## 11. Dış göz sonrası (Codex gpt-6.2, 2026-12-03, karar: "implement after fixes")

Bu bölüm yukarıdakilerle çelişirse bu bölüm geçerlidir. Tam metin: `local-artifacts/inceleme/2026-12-03-codex-ui-sdk-spec.md`.

1. **Esc sahipliği (P0).** Radix Dialog Esc'i belgenin yakalama evresinde dinler, ui-sdk'dan önce çalışır; `SelectContent onKeyDown` geç kalır.
   - Seçicinin açık durumu denetimli olur (`open`, `onOpenChange`). `CandidatePicker` bunu dışarı verir (`onOpenChange`).
   - `DecisionDialog`'a geriye uyumlu, isteğe bağlı `onEscapeKeyDown` eklenir (Radix Content'e geçer). Değiştir penceresi seçici açıkken `event.preventDefault()` çağırır ve seçiciyi kendisi kapatır; odak seçici düğmesine döner. İkinci Esc pencereyi, üçüncüsü Peek'i kapatır.
   - Peek (sınav kaydındaki "Gözetmen ekle") belgenin kabarma evresinde dinler ve `defaultPrevented` Esc'i geçer: seçici `onOpenChange` ile `details.reason === 'escape-key'` gelince `details.event?.preventDefault()` çağırır. Böylece bir Esc bir katman kapatır.
   - Liste pencerenin DOM'u içinde kalır (`container` verilmez).
2. **Kart → Peek geçişi (P1).** Eylemle ya da gövdedeki bir kişi bağlantısıyla (EntityLink) çıkılınca kart beklemeden kapanır (uygulamanın kendi `leaving` durumu, `data-instant` → `transition-none`) ve `finalFocus` odağı etkinliğe geri çekmez (Peek başlığı odağı alır). Kapanış geri çağrısı anahtarla korunur: `setCardKey((now) => (now === key ? null : now))`; eski kart yeniyi kapatamaz. Peek'e gerçek geçiş tarayıcıda gösterilir.
3. **Drawer açanı ve çıkışı (P1).** Dokunulan etkinlik düğmesi bir ref'te tutulur; `finalFocus` o düğme (bağlıysa), yoksa günün düğmesi. Kapanırken başlık ve gövde kaybolmaz: gösterilen kayıt `onOpenChangeComplete(false)` gelene dek tutulur. Uzun içerik kendi alanında kayar; alt ve yan güvenli alanlar (`env(safe-area-inset-*)`). `NoticeHost` sayfayı görsün diye `DrawerContent` `data-sheet` ve `data-state={open ? 'open' : 'closed'}` taşır.
4. **Düzen ve yönlendirme ayrı (P1).** Kart düzeni 1024 px'e göre (masaüstü/telefon), eylemin hedefi ince imleçe göre (Peek/kayıt sayfası) seçilir; ikisi bugünkü gibi ayrı kalır. Genişlik 1024'ü geçerse, görünüm ya da tarih değişirse ya da etkinlik listeden düşerse açık kart kapanır. Sunucu ve ilk istemci çizimi kapalı kartla aynıdır. `/parcalar` vitrinindeki doğrudan bağlantılı MonthGrid yolu (`eventCard` yok) değişmez ve testi geçer.
5. **Seçicinin iki kullanıcısı (P2).** `SelectList` aramanın altında kayan grupları taşır. Değiştir'deki "Yeni gözetmen" etiketi ve aday yoksa açıklaması, Ekle'deki derse özgü ad ve canlı özet satırı korunur. Seçim yokken değer `null`; iki yerdeki sıfırlama korunur. İstekler JSON ile denetimli kimlik gönderir, `name` verilmez. Testler seçeneği liste kutusu içinde adla arar, neden satırını ayrıca doğrular; POST/PUT gövdeleri ve "Yine de ata" yeniden denemesi aynı kalır.
6. **İş bölümü (P2, §9'u değiştirir).**
   - Kart ajanı: `month-grid.tsx`, `month-grid.test.tsx`, `calendar-screen.characterization.test.tsx`, `globals.css` (yalnız `.ds-event-card` kuralları; `ds-pop-in/out` keyframe'leri önizleme kartında kullanıldığı için kalır).
   - Seçici ajanı: `supervisor-actions.tsx`, `supervisor-form.tsx`, `exam-record.test.tsx`, `exam-record-edit.test.tsx`, `decision-dialog.tsx` (yalnız yeni prop) ve testi.
   - Testler kaybolmayı ve gerçek odağı doğrular, Radix'in `data-state` özniteliğine bakmaz; yardımcı `press()` (`src/test/render.tsx`) tam imleç basışı gönderir. Rol yardımcısının gizli düğümleri de bulduğu unutulmaz: görünürlüğü ayrıca doğrula.
7. **Ölçüm betiği (P3).** `local-artifacts/olcum-araclari/takvim-denetim.mjs` yeni seçicilere ve ui-sdk durum özniteliklerine (`data-open`) güncellenir.
