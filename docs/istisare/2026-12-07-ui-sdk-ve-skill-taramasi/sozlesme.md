# ui-sdk kullanımı, Vercel React skill'leri ve UI/UX Pro Max: tarama (ambition Adım 2)

Tarih: 2026-12-07 · Ana oturum · Tür: istişare (derinlik: araç taraması)

**Sonuç satırı.** Hizmet ettiği sonuç: aynı parçayı ekran ekran yeniden yazmamak ve eksik kalan yerleri hazır, sınanmış parça ve kurallarla kapatmak. Ölçü: tarayıcının kendi denetimini kullanan alan sayısı (bugün tarih için 6) ve kalıp başına uygulama sayısı (envanter). Bu çıktıyla verilecek karar: hangi araç kurulur, hangisi yalnız okunur, hangisi alınmaz.

Tetikleyen: temsilci görüşmesinden sonra Fatih görev penceresindeki tarih seçiciyi beğenmedi ve sordu: ui-sdk'yı ne kadar kullanıyoruz, Vercel'in React iyi uygulamalar skill'i neden yok, UI/UX Pro Max eksiğimizi kapatır mı.

## 1. ui-sdk: ne kadar ve nerede

Yöntem: `src` içinde `@ui-sdk/` içe aktarmaları sayıldı; paketin dışa aktarımları `node_modules/@ui-sdk/react/package.json`'dan okundu.

- Sürüm `0.1.0-beta.23`, sabit (`package.json:55-56`, ADR-0004 3a).
- Pakette **68 parça** var (date-picker, calendar, date-input, time-input, number-input, select, combobox, segmented-control, tabs, toast, dialog, drawer …).
- Kullanılan **6 parça**, 11 dosyada: drawer (2), hover-card (1), menu (1), popover (3), select (3), switch (1). Dosyalar: `components/design-system/` (decision-dialog, hover-preview, menu, month-grid, property-select, record-container), `components/ui/hover-card.tsx`, `app-shell/notification-panel.tsx`, `calendar/components/supervisor-actions.tsx`, `tasks/components/task-compose.tsx`, `tasks/components/tasks-screen.tsx`.
- **Önemli:** ui-sdk parçaları **stilsizdir** (`docs/introduction.md`: "unstyled React components with keyboard, focus, and screen reader support built in"; `docs/styling-and-animation.md`: "Parts render without styles"). Yani hazır katalog **davranışı** verir (klavye, odak, ekran okuyucu, açılıp kapanma, tarih hesabı); **görünüşü** bizim DESIGN.md'miz verir. "Tak tak kullanmak" davranış için doğru, görünüş için bir kez kalıp yazmak gerekir; sonra her ekran o kalıbı kullanır.
- Tarih: 6 tarih alanının hepsi tarayıcının kendi seçicisi (`type="date"`). Fatih'in "kare kare" dediği Chrome'un kendi takvimi. ui-sdk Date Picker (`docs/components/date-picker.md`): yazarak ya da takvimden seçme, ISO tarih döner, aralık desteği. Bu, madde 21'in parçası.
- Süre: ui-sdk Select ya da Segmented Control (madde 20).
- Yan bulgu (silme önerisi değil, yalnız bilgi): `package.json`'da 24 Radix paketi var; `src` yalnız 5'ini içe aktarıyor (dialog, dropdown-menu, label, radio-group, slot). `react-day-picker` kodda kullanılmıyor. Temizlik Fatih'in kararı (bağımlılık değişikliği).

## 2. Vercel'in skill'leri (vercel-labs/agent-skills, `5a37a63`, 2026-11-20)

Okunan: `react-best-practices/SKILL.md`, `composition-patterns/SKILL.md`, `web-design-guidelines/SKILL.md` (birincil kaynak, kendim okudum).

| Skill | Ne verir | Bizim açığımız | Karar önerisi |
|---|---|---|---|
| `vercel-react-best-practices` | 70 kural, 8 küme, etkiye göre sıralı: istek şelalesi, paket boyutu, sunucu, istemci veri çekme, yeniden çizim … | PRODUCT.md ilkesi 1 "Hız hissi önce"; bugün bu ilkeyi denetleyen bir kural kaynağı yok. Kodda `next/dynamic` / `React.cache` / `Promise.all` toplam 19 yerde | **Kur** (yalnız markdown, MIT). `code-review` standartlarına ve kod yazan biletlerin skill sırasına girer |
| `vercel-composition-patterns` | Bileşen API'si: boolean prop çoğalması yerine bileşik bileşen, React 19 (`forwardRef` yok) | `components/design-system/` parçaları büyüdükçe | Kur, ama yalnız tasarım sistemi parçası yazan işlerde çağrılır |
| `web-design-guidelines` | Vercel Web Interface Guidelines'a göre dosya:satır denetimi (191 satırlık kural dosyası, sabit sürüm) | `better-interface` + `impeccable` + `hallmark` zaten var | Alma (üçüncü bir arayüz denetçisi çatışma doğurur) |

Not: UI/UX Pro Max'in `react-performance.csv` dosyası (44 satır) aynı kümeleri taşıyor; Vercel'in seti kaynağın kendisi ve daha geniş.

## 3. UI/UX Pro Max (nextlevelbuilder, `ad81b31`, 2026-12-07, v2.15.0, MIT)

Okunan: `.claude/skills/ui-ux-pro-max/SKILL.md` (243 satır, tamamı), veri dosyalarının satır sayıları, bizim açıklarımızla ilgili sözcüklerin veri içinde aranması.

Ne: yerel, aranabilir bir veritabanı + Python arama betiği. 141 UX kuralı, 194 ürün paleti ve gerekçe profili, 74 yazı tipi eşleşmesi, 80 stil, 23 teknoloji için kural dosyası, 25 grafik türü; `--design-system` yeni ürüne `MASTER.md` tasarım sistemi üretir. Paket ayrıca 6 yan skill getirir (design, design-system, ui-styling, brand, banner-design, slides).

2026-12-03 değerlendirmesi ("kural kaynağı olarak okunur, kurulmaz", `docs/superpowers/plans/2026-12-03-ui-iyilestirme-skill-istisare.md:100`) bugünkü sürümle yeniden sınandı:

**Bizim somut açıklarımızda veri var mı** (`ux-guidelines.csv`, `app-interface.csv`, stack dosyaları):

| Açık | Sonuç |
|---|---|
| Tarih seçici (madde 21) | "picker" 0 kural; "calendar" 0; yalnız tarih biçimi kuralı (#85) |
| Takvim / dağıtım panosu (E5) | "schedul" 0, "calendar" 0 |
| Aynı bilgiyi iki kez isteyen form (madde 19) | doğrudan kural yok |
| Süre seçimi (madde 20) | yok |
| Form doğrulama | **var ve iyi:** #131–137 (düzeltince hatayı kaldır, erken doğrulama, gönder düğmesini önceden kapatma, yapıştırmayı engelleme, esnek giriş biçimi) |
| Next.js 16 | **var ve güncel:** Cache Components, `updateTag`, `revalidateTag(..., "max")` (`stacks/nextjs.csv`) |

**Çatışma:** `--design-system` ikinci bir tasarım kaynağı (`design-system/<proje>/MASTER.md`) yazar. DESIGN.md tek kaynak kuralıyla (ADR-0031, ADR-0033) çatışır. Yan skill'lerin (brand, banner, slides) bu projede işi yok.

**Örtüşme:** erişilebilirlik ve dokunma (better-accessibility, impeccable), hareket (Emil seti), tipografi ve renk (better-typography, better-colors), React başarımı (Vercel seti).

**Sonuç:** Fatih'in sezdiği açık gerçek, ama Pro Max'in kapattığı yer değil. Açık **bileşen düzeyinde kalıp**: tarih alanı, süre seçici, takvim panosu DESIGN.md kataloğunda yok; bu yüzden her ekran tarayıcının kendi denetimine ya da elle yazılmış parçaya düşüyor. Bunu ui-sdk (davranış) + DESIGN.md kalıp satırı (görünüş) + `impeccable`/`better-ui`/`emil-design-eng` (biçim ve dokunuş) kapatır. Pro Max'ten değerli olan iki küçük parça (form kuralları #131–137, Next.js 16 önbellek kuralları) kurulmadan okunur.

## 4. Çıta

- shadcn/ui + Radix, React Aria (Adobe): davranışı hazır parça, görünüşü proje kalıbı; bir tarih alanı tek bileşen olarak bütün uygulamada kullanılır (bildiğim).
- Linear: tarih seçimi yazarak ("next fri") ve küçük açılır takvimle; tarayıcının kendi seçicisi hiç kullanılmaz (bildiğim).
- Aştığımız yer olabilecek: kalıp testi (`src/test/kalip-uygunlugu.test.ts`) `type="date"` kullanımını yasaklarsa yedinci tarih alanı da yanlış yazılamaz.

## 5. Ekip ve gerilim

- **Tasarım sistemi mühendisi:** önce tek tarih kalıbı, altı yeri birden çevir.
- **Bakım:** ui-sdk beta; her yeni parça beta bağımlılığını derinleştirir. Sürüm sabit, ADR-0004 bunu kabul etti.
- **Ürün:** Fatih'in görünüş itirazı E6'nın içinde; tarih kalıbı E6'yı beklerse Personel/Takvim/Telafi ekranları da bekler.
- Hasımın sorusu: "Bu iş başarısız oldu. Neden?" — kalıp yine "kare kare" çıkar, çünkü ui-sdk görünüş vermez. Önlem: kalıbı `impeccable` biçimlendirir, Fatih telefonda ve masaüstünde dokunarak onaylar (ADR-0034 madde 5).

## 6. Yeni bilgi hipotezi

Tahmin: E4–E7'de elle yazılan ya da tarayıcıya bırakılan denetimlerin çoğu (tarih, süre, sayı, arama kutusu) ui-sdk'da hazır parçası olan şeyler; kalıp kataloğuna 3–4 satır eklemek E4–E7'deki yeni parça sayısını yarıya indirir.

## 7. Tasarım (Fatih "başlat" derse)

1. Envanter: `type="date"`, `type="number"`, `type="time"`, serbest metin süre ve elle yazılmış açılır listeler sayılır (`docs/runbooks/arayuz-envanteri.md`). Bitti: tablo.
2. Kalıp kararı: "Tarih alanı" ve "Süre seçimi" katalog satırları, ADR (ADR-0033 yolu, etki taraması ADR-0032). `impeccable` biçimi seçer; ui-sdk Date Picker davranışı verir.
3. Uygulama: altı tarih alanı tek kalıba; kalıp testi `type="date"`'yi yakalar. Bitti: envanterde 6 → 0, test yeşil, 390 ve 1440 px görüntü, Fatih'in dokunuşu.
4. Kurulum: `vercel-react-best-practices` ve `vercel-composition-patterns` `.claude/skills/` altına, `KAYNAKLAR.md`'ye commit kaydıyla; `docs/agents/code-review.md` makine kapısına "React başarım kuralları" satırı.

Yer önerisi: 1–3 E6'nın önünde küçük bir iş ("Form parçaları"), çünkü tarih alanı E6 dışında üç ekranda daha var. Ya da E6'nın ilk bileti. Fatih seçer.

## 8. Ölçü

- Önceden tahmin: envanterde tarayıcı denetimine bırakılmış alan ≥ 8 (6 tarih + sayı/süre).
- Dış hakem: kalıp testi; envanter betiği; Fatih'in telefonda dokunuşu.

## 9. Önerdiğim kararlar (Fatih'in)

1. Vercel `react-best-practices` ve `composition-patterns` kurulsun (yeni araç = Fatih kararı). Öneri: evet.
2. UI/UX Pro Max kurulmasın; form ve Next.js 16 kuralları gerektiğinde okunsun. Öneri: evet.
3. "Form parçaları" (tarih + süre kalıbı) E6'dan önce ayrı küçük iş olsun. Öneri: evet.
4. Kullanılmayan Radix paketleri ve `react-day-picker` temizliği ayrı küçük iş olarak listeye girsin (silme Fatih onayıyla). Öneri: listeye gir, şimdi yapma.

## 10. Çerçeve dışı

- `web-design-guidelines`: üçüncü denetçi, alınmadı.
- Pro Max'in yan skill'leri (brand, banner, slides).
- Tarama yöntemi: bu tur iki aday Fatih'ten geldi; 2026-12-03'teki gibi geniş skills.sh taraması yapılmadı (bilinçli: soru bu iki adayın değeriydi).

---

## 11. İkinci tur (2026-12-07): tarayıcıya bırakılmış başka denetimler ve tarayıcı farkı

### Fatih'in kararları

1. Vercel'in iki skill'i kuruldu **ve işe bağlandı** (bilet skill seçimi, kod incelemesi, AGENTS.md). [ADR-0036](../../decisions/ADR-0036-react-kural-skilleri.md).
2. UI/UX Pro Max hiç alınmaz; ileride ayrı denetim aracı olarak yeniden bakılabilir.
3. "Form parçaları" E6'dan önce ayrı iş.

### Envanter: tasarım sistemine girmemiş, tarayıcının kendi denetimi (src, test hariç, `grep`)

| Denetim | Sayı | Yerler | Tarayıcıya göre fark |
|---|---|---|---|
| Tarih (`type="date"`) | 6 | görev penceresi, Görevler süzgeci (2), sınav formu, Telafi (2) | Chrome: açılır ızgara takvim ("kare kare"); Safari macOS: kendi açılır takvimi, başka görünüm; iPhone Safari: alttan iOS seçici |
| Saat (`type="time"`) | 4 | sınav formu başlangıç/bitiş, haftalık program başlangıç/bitiş | Chrome: saat/dakika kutuları + açılır liste; Safari: kutular, seçici yok; iPhone: tekerlek. **Madde 4'teki "program eklerken saat hatası" bu alanda olabilir (hipotez)** |
| Sayı (`type="number"`) | 4 | görev penceresi puanı, sınav gözetmen sayısı, barem puanı, Onaylar puanı | Ok düğmeleri Chrome'da var, Safari'de yok/farklı; fare tekerleği değeri değiştirebilir |
| Açılır liste (`<select>`) | 7 | Görevler süzgeci (3), gözetmen formu barem, Telafi kişi, haftalık program kişi ve gün | İşletim sisteminin listesi; aynı uygulamada 3 yerde ui-sdk Select, 7 yerde tarayıcı listesi: **iki ayrı görünüş**. Biçimlenebilir `<select>` (`appearance: base-select`): Chrome 135+, Safari 27 (Eyl 2026), Firefox yok (Modern Web Guidance `branded-select-styling`) |
| Arama (`type="search"`) | 4 | liste süzgeçleri | Safari kendi yuvarlak kutusunu ve temizle düğmesini, Chrome kendi "x"ini ekler |
| Onay kutusu | 3 | | İşaret biçimi tarayıcıya göre; `accent-color` ile renk tek yerden |
| Açılır bölüm (`<details>`) | 2 | | Üçgen işaret tarayıcıya göre |
| İpucu (`title`) | ~7 | Görevler, haftalık program, satır, puan satırı, ay ızgarası | Gecikmeli, biçimsiz; **telefonda hiç görünmez**; ekran okuyucu tutarsız (Modern Web Guidance `tooltip`) |
| Dosya seçici | 1 | Veri aktarımı | Kabul edilebilir (seyrek, yönetici) |
| Tarayıcı doğrulama balonu | 0 | `required` taşıyan formların hepsi `noValidate` | — iyi |
| `window.confirm/alert` | 0 | | — iyi |

Toplam ~33 denetim. Sayılar `grep` ile; `title` sayısı yaklaşık (bileşen prop'u olan `title` sayılmadı).

### Chrome ile Safari farklı mı

Evet, ama yalnız bu denetimlerde. Bizim CSS'imizle çizilen her şey (satırlar, kayıtlar, düğmeler, ui-sdk parçaları) iki tarayıcıda aynıdır. Tarayıcının kendi denetimi ise her tarayıcıda ve her cihazda kendi biçimini çizer. Ar.Gör'lerin çoğu telefondan girdiği için (PRODUCT.md) iPhone Safari görünüşü en sık görünüş olabilir; bugün bu ekranlar Safari'de hiç ölçülmedi (iPhone simülatörü `safaridriver` iznini bekliyor, CURRENT).

### Gerilim (Form parçaları işinin kararı)

Telefonda tarayıcının kendi tarih ve liste seçicisi çoğu zaman en iyisidir: alttan açılır, büyük, tanıdık, erişilebilir. Masaüstünde tarayıcının seçicisi tasarımla uyuşmaz. Kalıp kararı iki seçenek tartmalı: (a) her yerde ui-sdk parçası; (b) masaüstünde ui-sdk, telefonda tarayıcının kendi seçicisi. Biçimi `impeccable` seçer, Fatih iPhone'da dokunarak karar verir. Linear masaüstünde hiç tarayıcı seçicisi kullanmaz (bildiğim).

### Form parçaları işinin taslak kapsamı

1. Envanter betiğine bu tablo; kalıp testi tarayıcı denetimlerini yakalasın (yeni ekleme kırmızı).
2. Kalıp satırları: Tarih alanı, Saat alanı (ya da süre seçimiyle birlikte), Sayı alanı, Açılır liste (tek: ui-sdk Select), Arama kutusu, İpucu (ui-sdk Tooltip; telefonda karşılığı).
3. Geçiş: önce 6 tarih + 4 saat (Fatih'in itirazı ve madde 4), sonra 7 açılır liste, sonra kalanlar.
4. Kanıt: Chrome ve Safari (macOS) görüntüsü, iPhone simülatörü izni gelirse iPhone.

Skill sırası (taslak): `modern-web-guidance` → `ui-sdk` → `impeccable` → `tdd` → `vercel-react-best-practices` → `better-accessibility` → `hallmark` → `code-review`.
