# Dış göz: Codex (gpt-6.2-sol, high), 2026-12-08

İstem: [dis-goz-codex-istemi.md](dis-goz-codex-istemi.md). Salt okuma; işlenişi spec ve biletlerin `## Comments` bölümünde ve aşağıdaki "İşleniş" tablosunda.

**Hüküm: 04 ve 08 netleşmeden planı uygulamaya almazdım.** 04’te tarih ve gezinme sahipliği, 08’de çakışan işlerin gösterimi açık kalıyor.  
Fatih’in ilk altı gözlemi spec ve biletlerde karşılık buluyor. Kullanım sırasında beliren sorunların ve bağımsız inceleme bulgularının bir kısmı açık.  
En olası tekrar şikâyeti, Bölüm · Hafta ölçüleri düzelirken yüz değişiminin ve gün panelinin hâlâ ayrı bir ritimde çalışması.  
İnceleme dosya ve kod okumaya dayanıyor. Önerilen değişikliklerin tarayıcıdaki sonucu doğrulanamadı.

1. **HIGH — 08’in `colSpan` modeli çakışan işleri kaybedebilir.** 10:00–12:00 sınavı 11:00 hücresini kaplarsa, 11:00’de başlayan ders ve o saate ait ekleme düğmesi için yer kalmaz. Mevcut pano her saat için işleri ve çakışmayı ayrı hesaplıyor. `colSpan` yapışkan başlıkla kullanılabilir, fakat yarım saatleri tek başına gösteremez. Saat hücrelerini koruyup işleri dakikaya göre ayrı şeritlerde çizme seçeneğini plana alın. Çakışma, kırpma, saatlik ekleme ve kaydırmada başlık hizasını sınayın. `src/features/calendar/calendar-board.ts:616`, `src/features/calendar/components/department-calendar-face.tsx:336`, `src/app/globals.css:578`, `.scratch/takvim-uyum/issues/08-cok-saatli-is.md:17`

2. **HIGH — 04’te araç satırının taşıma ve sığma kuralı eksik.** `PageHeader` ikinci bir 44 px satır sunuyor. Mevcut portal yalnız görünüm seçicisini taşıyor. Benim/Kişi’de dönem ve ok davranışı `MonthGrid`’de, seçili tarih ise filtrelenmiş sınav verisinden gelebiliyor. Kişi seçicisi de aynı satırda yer kaplıyor. Aktif yüzün mevcut dönem grubunu taşıyın, yükleme ve portala erişilememe halini tarif edin. 1024 ve 1279 px’te uzun tarih ve kişi adıyla taşma, klavye sırası ve `Bugün` konumunu sınayın. `src/components/design-system/page-header.tsx:27`, `src/features/calendar/components/calendar-screen.tsx:116`, `src/components/design-system/month-grid.tsx:221`, `src/features/calendar/queries/use-calendar.ts:42`

3. **HIGH — 01’in satır eşitliği ve 04’ün görünürlük vaadi birbiriyle bağlı.** Meta satırını tek satıra indirmek, iki iş ve `+N` içeren hücrenin satırı büyütmesini önlemiyor. Mevcut en kötü veri testi DOM içeriğini ölçüyor, tarayıcı yüksekliğini ölçmüyor. 1366 px için viewport yüksekliğini ve veri setini sabitleyin. Yoğun satır için içerik kesmeden uygulanabilir bir yükseklik kuralı tanımlayın. 04’ün 10 kişi kabulünü 01 sonrasına bağlayın. `src/components/design-system/roster-grid.tsx:289`, `src/features/calendar/components/calendar-worst-case.test.tsx:214`, `.scratch/takvim-uyum/issues/04-tek-arac-satiri.md:19`

4. **MEDIUM — Rozet için üç farklı başlık yapısı var.** Bölüm · Gün’de tarih başlığı yerine saatler var. `MonthGrid` haftasında başlık statik ve seçili günü almıyor. Ayda haftanın gün adları ile tarih düğmeleri ayrı. Bölüm hafta/ayda seçili zemini kaldırmak, bağımsız iç gölgeyle çizilen bugün çerçevesini bozmaz. Yapışkan başlığın opak zeminini koruyun. Üç yapıda rozetin yerini, bugünle birleşimini ve hangi öğenin `aria-pressed` taşıyacağını ayrı yazın. `src/features/calendar/components/department-calendar-face.tsx:248`, `src/components/design-system/month-grid.tsx:327`, `src/components/design-system/month-grid.tsx:642`, `src/app/globals.css:461`

5. **MEDIUM — Açık ızgarada yapışkan sütun korunabilir, hizayı CSS geçersiz kılabilir.** Köşe ve kişi hücresi `left-0` ve opak `bg-canvas` taşıyor. Dış çizgiyi kaldırmak bunları etkilemez. 1280–1439 kuralı sol dolguyu yeniden yazıyor. `MonthGrid` ayın dış çizgisi de spec’in hafta/gün talimatı dışında kalmış. Dolguyu aralık kuralında düzeltin, ayı açıkça sahiplenin ve iki yönde kaydırırken üst köşeyi ölçün. `src/components/design-system/roster-grid.tsx:126`, `src/components/design-system/roster-grid.tsx:245`, `src/app/globals.css:511`, `src/components/design-system/month-grid.tsx:327`

6. **MEDIUM — Boş hücre menüsü aynı düğmeye bağlanır, çapanın kutusu büyür.** `Menu` düğmeyi `asChild` ile çapa yapıyor. `td` göreli konumlu ve dolu hücre zaten tam boy düğme kullanıyor. Boş düğmede `h-full`, `w-full` ve `min-h-11` kalırsa `inset-0` tek başına tam kaplamayı garanti etmez. Açılışı hücre köşelerinden ve klavyeyle sınayın. Kenardaki menü konumunu, iç odak halkasını ve Esc sonrası odağı doğrulayın. `src/components/design-system/menu.tsx:22`, `src/components/design-system/roster-grid.tsx:289`, `src/components/design-system/roster-grid.tsx:417`, `src/features/calendar/components/department-calendar-face.tsx:459`

7. **MEDIUM — 02’nin biçim sahipliği eksik.** `formatDay('weekday')` istenen tek günü veriyor, `short` ayı kısaltıyor. `formatWeekRange`, `formatMonth` ve U+2013 kullanan `timeRange` zaten var. Olay kartı kendi dönüşümünü, `MonthGrid` kendi eksik metnini kullanıyor. Raporda doğrulanmayan #11 kodda mevcut. 02’ye bu tüketicileri ekleyin. Görsel biçimi sesli biçimden ayırın ve `MonthGrid`’in ortak biçimleyiciye erişim yolunu belirleyin. `src/lib/format.ts:9`, `src/lib/format.ts:38`, `src/components/design-system/record-grid.tsx:28`, `src/features/calendar/components/event-card.tsx:28`, `src/components/design-system/month-grid.tsx:112`

8. **MEDIUM — Dosya sahipliği ve `Blocked by` aynı sırayı tarif etmiyor.** 03, 01 ile aynı dosyalara girebilir. 06, 05/07/08 ile `roster-grid.tsx`’i paylaşır. 08, 07 ile aynı parçaya ve 04 ile `department-calendar-face.tsx`’e dokunur. 05’in ay lejantı da bugün aralıksız çağrılan `Legend` için çağıran dosyada değişiklik ister. 04 dönem biçimleyicisini 02’den almalı. Gerçek bağımlılıkları biletlere yazın ve ortak dosyalara tek uygulama sırası verin. `docs/specs/2026-12-08-takvim-uyum.md:66`, `src/features/calendar/components/department-calendar-face.tsx:542`

9. **MEDIUM — ADR ve DESIGN kapanışının sahibi eksik.** ADR-0042’nin 5 ve 8 işareti var. Durum sözcüğünü İşler ve kayıtta görünür yapan ADR-0043 madde 4, ADR-0042 madde 2’yi de genişletiyor. Madde 4’ün mevcut açık kayıt ve bugün kuralları korunabilir. 03/04/10 belge kutuları arasında açık ızgara, panel/biçim, lejant ve ortak hafta sonu zemininin açık sahibi yok. `figure` için telefon başlığının kapsamını da belirleyin. `docs/decisions/ADR-0042-takvim-turleri-ve-cizelge-kararlari.md:3`, `docs/decisions/ADR-0042-takvim-turleri-ve-cizelge-kararlari.md:18`, `docs/decisions/ADR-0043-takvim-gorsel-uyum.md:25`, `DESIGN.md:458`, `.scratch/takvim-uyum/issues/10-kapanis.md:17`

10. **MEDIUM — Doğrulanan bulguların bazıları kısmen kapanıyor.** #2’de lejant `S`’yi açıklıyor, aynı sınavın farklı adla görünmesini sürdürüyor. #8–10’da biçim düzeliyor, iki “Ay” farklı aralık göstermeye devam ediyor. #16’da 1440 px ve üzeri ad kesilmesi kabul ediliyor. #23 açıkça kapsam dışı, #15’teki `20:00` için 07’de kabul kutusu yok. 10’un karşılık tablosunda bunları ayrı belirtin. Hareket, kullanıcı görev testi ve ürün kıyası da açık kalıyor. `local-artifacts/olcum/takvim-uyum-rapor.html:55`, `local-artifacts/olcum/takvim-uyum-rapor.html:265`, `docs/specs/2026-12-08-takvim-uyum.md:52`, `.scratch/takvim-uyum/issues/07-ortak-gun-basligi.md:17`

11. **MEDIUM — 09’un açık tarih testi varsayılan seçimi kapsamıyor.** Bölüm geçersiz veya eksik tarihte bugüne, Benim/Kişi en yakın görünür sınava düşüyor. Form `initial.date` ve boş saatleri destekliyor. Açılışta aktif yüzün çözdüğü tarihi alın. Tarihsiz adresi, gün değiştirdikten sonra yeniden açmayı ve hücre menüsünün saatini sınayın. `src/features/calendar/components/department-calendar-face.tsx:73`, `src/features/calendar/calendar-period.ts:13`, `src/features/calendar/components/exam-form.tsx:90`, `.scratch/takvim-uyum/issues/09-sinav-ekle-secili-gun.md:17`

12. **MEDIUM — Telefon ve Ar.Gör regresyonları mevcut testlere çarpıyor.** İki gün şeridinde de seçili durum bütün düğmeyi boyuyor ve bugün halkasına öncelik veriyor. “Zaten aynı” varsayımı bu birleşik durumu kaçırıyor. Telefon en kötü veri testi `8 Ara` menü başlığını bekliyor. Beklenen metni bilinçli güncelleyin. 390 px’te yedi hedefi, ok tuşlarını ve taşmayı sınayın. Ortak eksik/durum metninde Ar.Gör’e ait veri sınırını koruyun. `src/components/design-system/roster-grid.tsx:559`, `src/components/design-system/month-grid.tsx:264`, `src/features/calendar/components/calendar-worst-case.test.tsx:325`, `src/features/calendar/components/calendar-month.tsx:37`

13. **MEDIUM — Kanıt kutuları sonucu garanti etmiyor.** 06 ayırıcı değerlerini istiyor, geçme eşiği vermiyor. 07’de “çukur görünmez” öznel. Seçili hafta sonu kendi hafta sonu zeminiyle karşılaştırılmalı. 08/09’un kanıtı ekran işi kapısından kısa. 10 matrisin beklenen hücrelerini listelemiyor. 1366 ölçüm tarifinin rapordaki komutu doğrulanamadı. Sabit veri, komut, karşılaştırma öğesi ve geçme eşiği yazın. `.scratch/takvim-uyum/issues/06-gun-paneli-kenari.md:17`, `docs/specs/2026-12-08-takvim-uyum.md:88`, `.scratch/takvim-uyum/issues/10-kapanis.md:18`, `docs/agents/issue-tracker.md:55`

14. **LOW — Seçici değeri belli.** Görevler `compact={true}` kullanıyor. Takvim’in görünüm seçicileri de öyle, yüz ve veri alanı seçicileri varsayılan `false`. Masaüstünde soldakileri `compact` yapın. İnce imleçte düğme 24 px ve kap 32 px. Dokunmatikte düğme 44 px. `src/features/tasks/components/tasks-screen.tsx:75`, `src/features/calendar/components/calendar-screen.tsx:97`, `src/components/design-system/segmented-switch.tsx:15`

15. **LOW — Hasım senaryosu ölçümde kaçabilir.** “Hepsi birlikte” tek Bölüm senaryosunu gösteriyor. Benim önerisi çizilmemiş ve sağ panel seçili sütunu tekrar ediyor. Aynı kişi ve sınavla Bölüm → Benim → kayıt → geri akışını Görevler ve Sıra ile yan yana değerlendirin. Geçişte başlık ritmini, bilginin yerini ve odağın dönüşünü inceleyin. `local-artifacts/olcum/takvim-uyum-rapor.html:196`, `local-artifacts/olcum/takvim-uyum-rapor.html:244`, `local-artifacts/olcum/takvim-uyum-rapor.html:292`

## İşleniş (Claude, 2026-12-08)

Örneklem doğrulaması: `src/lib/format.ts` biçimleyicileri (madde 7), Görevler `compact` seçici (`tasks-screen.tsx:77`, madde 14), MonthGrid "gözetmen eksik" metni (`month-grid.tsx:113`, madde 7/10) koddan okundu.

| # | İşleniş |
|---|---|
| 1 | ADR-0043 madde 8 ve bilet 08: `colSpan` yerine saat hücreleri korunur, devam parçası; çakışan iş ve ekleme düğmesi testte |
| 2 | ADR-0043 madde 2, spec "Sayfa başı", bilet 04: MonthGrid dönem yuvası, Kişi seçicisi, 1024–1279 kuralı, yükleme ve yuvasız hâl, klavye sırası |
| 3 | Spec satır kuralı ve ölçüm koşulu (1366 × 860, staging), bilet 01 ve 04 (10 kişi 01'den sonra) |
| 4 | ADR-0043 madde 1, spec "Seçili gün", bilet 03: üç başlık yapısı ayrı; `aria-pressed`; yapışkan başlık zemini |
| 5 | Spec "Açık ızgara", bilet 05: 1280–1439 dolgu kuralı, MonthGrid ay, iki yönde kaydırma ölçümü |
| 6 | Spec "Kişi hücresi ve boş hücre", bilet 01: sınıflar kalkar, menü çapası/odak testleri |
| 7 | ADR-0043 madde 4, spec "Tek biçim", bilet 02: `src/lib/format.ts`; olay kartı, MonthGrid, kayıt tüketicileri; görsel/sesli ayrımı |
| 8 | Spec "Dosya sahipliği ve sıra" tablosu ve biletlerin `Blocked by` satırları: 01∥02 → 03 → 04 → 05 → 06 → 07 → 08; 09 04'ten sonra; 10 en son |
| 9 | ADR-0042 Status'a madde 2; her bilet kendi DESIGN.md cümlesini taşır; telefonda dönem adı `list-title` |
| 10 | Bilet 10 kapanış raporunda kısmen kapananlar ayrı satır; 07'de `20:00` kutusu |
| 11 | ADR-0043 madde 9, bilet 09: etkin yüzün çözdüğü gün; tarihsiz adres, gün değişimi, Benim |
| 12 | Bilet 03 telefon regresyonu (birleşik durum, 44 px, ok tuşları, taşma); bilet 02 `8 Ara` beklentisi bilerek güncellenir |
| 13 | Spec ölçüm hedeflerinde geçme eşikleri; ölçüm betikleri kalıcı yerde (`local-artifacts/olcum-araclari/takvim/`); 08/09 kanıt kapısı; 10 durum matrisi hücreleri |
| 14 | Spec ve bilet 04: iki seçici `compact` |
| 15 | Bilet 10: Bölüm → Benim → kayıt → geri akış değerlendirmesi, Görevler ve Sıra yan yana |
