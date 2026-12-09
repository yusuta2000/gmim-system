# Amaç ve yol: E listesini iş akışına göre yeniden kesmek (2026-12-09)

Tür: istişare (ambition Adım 2). Yalnız kayıt dosyası; iş Fatih "yap" deyince başlar.

Fatih'in maddeleri (2026-12-09):
1. E'leri (E4, E5.5, E6, E7 …) uygulamanın esas amacına göre yeniden yerleştirmek.
2. Temsilcinin gerçek akışı: Takvim'e girer, kim boş görür, atar; sonra onaylar. Görevlendirme sırası onun için geride.
3. Ar.Gör'ün akışı: hangi görevi yaptığını, neyin atandığını söyler; takvimini görür.
4. İleride: Google/Apple takvimine gönderme; Temsilcinin hazır WhatsApp mesajı.
5. Linear ve Notion Calendar her yerde değil, uyan yerde örnek. Ajanlar (Claude, Neon) her yeri Linear'a uydurunca karışıyor.
6. Bütün site tek tasarım; sekmeler arasında kopukluk var, Notion'da yok.
7. Görünüş ve kullanım için istişare ve yol bulma.

## 1. İstenen ve önerim

İstenen: amaçtan bakıp yol haritasını yeniden düşünmek; kopukluğu gidermek; referans ürünleri doğru yerde kullanmak.

Alanın en iyisi ayrıca şunu yapardı: planı **ekrana göre değil, işe göre** keser. Bugünkü liste "Ekran yeniden tasarım listesi"dir (`docs/design/urun-temeli/ekran-listesi.md:1`): her E bir ekran. Temsilcinin tek bir işi (boşu gör → ata → onayla) üç E'ye bölünüyor: E5 Takvim, E6 görev penceresi, E1 Onaylar. Her E ayrı spec, ayrı oturum, çoğu zaman ayrı referansla yürüdü. Kopukluk buradan doğuyor: ekranlar tek tek iyi, aralarındaki geçiş kimsenin işi değil.

Önerim üç parça:
1. **İş akışı haritası (user story map, Jeff Patton):** üstte rolün adımları (Temsilci: gör → ata → takip et → onayla; Ar.Gör: gör → yanıtla → bildir → takvimine ekle), altında her adımın bugünkü ekranı, düğmesi, tık ve ekran değişimi. E'ler bu haritanın üstüne dilim (slice) olarak yeniden kesilir: "Dilim 1: Temsilci Takvim'den atar" baştan sona tek iş olur.
2. **Nesne başına tek görünüm (OOUX, Sophia Prater'in ORCA yöntemi):** Kişi, Görev, Sınav her ekranda aynı satır/çip/kayıt biçimiyle görünür. Nesne haritası zaten var (`docs/design/urun-temeli/nesne-haritasi.md`); eksik olan "bu nesne nerede, hangi biçimde" tablosu.
3. **Referans tablosu:** alan → örnek ürün → neyi alıyoruz → neyi almıyoruz. Tek referans kuralı kalkar.

## 2. Tür

Yükseklik: sonuç Temsilcinin dağıtım işini portalda bitirmesi (PRODUCT.md T1, T2) ve Ar.Gör'ün kendi işini görmesi (A1–A3). Plan bu sonuca bağlanır, ekran sayısına değil.
Menzil: story map ve OOUX başka alanın aletleri; planı ve tasarım bütünlüğünü onlar taşır.

## 3. Çıta

- **Notion:** sayfa, veritabanı, takvim aynı nesnenin görünümleri; kayıt her görünümde aynı biçimde açılır (açılış biçimi veritabanı başına seçilir, ekran başına değil). Fatih'in "kopukluk yok" dediği his budur (bildiğim).
- **Deputy / When I Work:** yöneticinin çizelge panosundan boş vardiyaya doğrudan kişi atanır; atama ayrı ekrana gitmez (E5 çıta araştırması, `docs/istisare/2026-12-07-e5-takvim/`).
- Aştığımız yer: sıra (puan adaleti) atamanın içinde görünür; Deputy'de yok.

## 4. Ekip ve gerilim

- **Ürün (sonuç):** dilimler kullanıcı işini bitirir; ekran bazlı E'ler bitmiş ekran üretir, bitmiş iş üretmez.
- **Tasarım sistemi:** tek görünüm kuralı her dilimde aynı parçaları zorlar. İtiraz: Takvim ızgarası ile liste aynı kalıba sığmaz. Cevap: nesnenin satırı/çipi ortak, yerleşim ekrana göre.
- **Teslim (iki kişi, gönüllü):** yeniden planlama işi durdurabilir. E3.5, E3.6, E3.7 zaten araya girmiş meta işler.
- Hasım sorusu: "Yeni harita da başarısız oldu. Neden?" → (a) yine ekran ekran yazıldı; (b) harita bir gün sürecekken bir haftaya yayıldı, uygulama durdu; (c) tek referans kalktı ama yerine kural gelmedi, ajanlar yine tahmin etti. Önlem: harita tek oturum; ilk dilim hemen başlar (Takvim kenar bölmesi zaten karar, dilim 1'in parçası); referans tablosu PRODUCT.md, DESIGN.md ve AGENTS.md'de aynı anda değişir.

## 5. Ham madde ve yoklama

Ölçüm (2026-12-09, Temsilci hesabı, 1440×900, yerel sunucu, staging verisi; betik `.scratch/istisare-amac/sekme.mjs`, görüntüler `.scratch/istisare-amac/cikti/`):

| Sekme | Sayfa iskeleti | Başlık alanı | Açılışta seçili kayıt | Atama düğmesi |
|---|---|---|---|---|
| Gelen kutusu | tek sütun: eksik gözetmen kartı, son güncellemeler, sıradaki 5 kişi | 44 px | yok | "Gözetmen ekle" |
| Görevler | tam genişlik liste | 88 px (süzgeç satırı) | yok | "Görev oluştur" |
| Onaylar | liste + kayıt yan yana | başlık yok (h1 yok) | ilk bildirim | — |
| Takvim | kişi × gün ızgarası + gün paneli | 88 px (araç satırı) | bugün | "Sınav ekle" |
| Görevlendirme sırası | liste + kişi kaydı yan yana | 44 px | ilk kişi (adres `/points/demo-gmim-8` olur) | — |
| Personel | liste + kayıt yan yana | başlık yok (h1 yok) | ilk kişi | — |

Bulgular:
- Kabuk tutarlı: sol menü, başlık yeri ve yazı boyu (13 px, 273,22) her sekmede aynı. Kopukluk kabukta değil.
- **Dört ayrı sayfa iskeleti** ve **üç ayrı açılış davranışı** (seçili yok / ilk kayıt seçili / bugün seçili).
- **Aynı bilgi üç biçimde:** görevlendirme sırası Gelen kutusu'nda 5 satırlık liste, Takvim'in sol sütununda "puan + kaç gün önce", Sıra ekranında "sapma + görev + son tarih". Kişi üç farklı satırla görünüyor.
- **Atama üç yerden üç düğmeyle başlıyor:** Gelen kutusu "Gözetmen ekle", Görevler "Görev oluştur", Takvim "Sınav ekle". Takvim'de kim boş görünüyor ama görev ataması oradan başlamıyor.
- Sekmeye basınca 120 ms sonra ekran ya eski sekmeyi gösteriyor ya boş (7 sekmenin 7'sinde). Yerel sunucu süreleri gürültülü (aynı sekme iki koşuda 0,8–11 s), hız sonucu çıkarılmaz; hız ADR-0037'de.

Belgelerde referans çelişkisi:
- PRODUCT.md "Brand Commitments": "tek tasarım referansı Linear", "Linear'ın Peek kalıbı" (ADR-0006 madde 6).
- AGENTS.md (2026-12-09, `2a969a9`): Linear yalnız görünüş ve kabukta; kayıt açılışında ve Takvim'de değil.
- DESIGN.md'de 14 Linear anılması, 0 Notion. Neon ve Claude ilk okuduklarına göre davranıyor; çelişki "her yeri Linear'a uydurma"nın kaynağı.

Bildiğim (bu oturumda yeniden açılmadı): takvime gönderme (.ics) şema ister (CURRENT.md); WhatsApp `wa.me` taslağı `docs/istisare/2026-12-07-whatsapp-bildirim/sozlesme.md`.

## 6. Yeni bilgi hipotezi

Tahmin: Temsilcinin "Takvim'de boşu gör → görev ata" işi bugün en az 2 sekme değişimi ve 6+ tık; "ata → onayla" arası başka 1 sekme. Dilim 1 bunu 0 sekme değişimine indirir. Ayrıca: kopukluk hissinin çoğu iskelet ve açılış farkından gelir, görsel stilden değil (kabuk ölçümde tutarlı çıktı).

## 7. Tasarım

1. **Akış haritası** (`docs/design/urun-temeli/akis-haritasi.md`): Temsilci ve Ar.Gör, adım × bugünkü ekran/düğme/tık/ekran değişimi. Ölçü yürüyüş betiğiyle. Bitti: iki rolün her adımında sayı var.
2. **Nesne × yer tablosu** (nesne haritasına ek): Kişi, Görev, Sınav, Ders, Gün; her yerdeki bugünkü biçim → hedef tek biçim. Bitti: her satırda DESIGN.md kataloğundan parça adı ya da "yeni kalıp gerek".
3. **Referans tablosu** (DESIGN.md'ye bölüm; PRODUCT.md ve AGENTS.md aynı commit'te): kabuk ve görünüş Linear; kayıt açılışı ve takvim Notion Calendar / Notion; dağıtım panosu Deputy; her satırda "almıyoruz" sütunu. Bitti: üç belgede çelişki 0.
4. **E listesi v2** (`ekran-listesi.md` yerine `yol-haritasi.md`): dilimler. Taslak:
   - Dilim 1 · Temsilci Takvim'den atar: kenar bölmesi (bugün karar), boş kişiye "Ata", görev penceresinde "kim uygun" (eski E6), form parçaları yalnız bu dilimin formlarında (eski E5.5'ten pay).
   - Dilim 2 · Temsilci takip eder ve onaylar: Gelen kutusu + Onaylar tek kuyruk dili (eski E7), Görevler listesi (eski E4).
   - Dilim 3 · Ar.Gör çizelgem ve yanıt: Benim takvimim, e-postadan iki dokunuşla kabul/ret, takvimine ekle (.ics, şema).
   - Dilim 4 · Bildirim: WhatsApp hazır mesaj.
   - Şema hattı (Ş1–Ş6) paralel, değişmez.
   Bitti: her dilimin ölçütü PRODUCT.md'deki bir koda bağlı (T1, T2, A1–A3).
5. **Grilling turu**: harita ve dilimler Fatih'e tek tek soruyla sınanır (`mattpocock-skills:grilling`, bir mesajda bir soru).

## 8. Ölçü

- Tahmin (sonuçtan önce): 1–4 tek oturum, yaklaşık 3–4 saat; 5 ayrı kısa tur.
- Hedef: Dilim 1 sonunda Temsilci atamasında sekme değişimi 0; sekme iskeleti 4 → 2 (liste+kayıt, ızgara+bölme); açılış davranışı 3 → 1 kural; aynı nesnenin biçim sayısı (Kişi satırı) 3 → 1; referans çelişkisi 3 belge → 0.
- Dış hakem: yürüyüş betiği (sayılar), bağlamı bilmeyen bir ajanın ekran görüntülerinden "neredeyim, nasıl dönerim" sınaması (PRODUCT.md Ölçüm), Fatih'in gözü.

## 9. Önerdiğim kararlar (Fatih'in)

1. **E listesi ekrana göre değil, iş akışı dilimlerine göre yeniden kesilir.** Öneri: evet.
2. Tek referans (Linear) kuralı kalkar, yerine alan başına referans tablosu gelir; PRODUCT.md, DESIGN.md, AGENTS.md birlikte değişir. Öneri: evet.
3. Takvim kenar bölmesi Dilim 1'in ilk işi olarak hemen başlar, harita onu beklemez. Öneri: evet.

## 9b. Karar (Fatih, 2026-12-09)

"Evet": E listesi iş akışı dilimlerine göre yeniden kesilir (madde 1). Sıra: önce §7 adım 1–4'ün ölçüm ve taslağı (Claude), sonra grilling turu (Fatih, bir mesajda bir soru), sonra yol haritası ve ADR.

## 10. Çerçeve dışı

- Hız (sekme geçişinde 120 ms'de eski ya da boş ekran): ADR-0037 hattı.
- Hesap devri (GitHub, Vercel, Neon): ayrı iş, `docs/istisare/2026-12-09-hesap-devri/`.
- Başkan ve Dekan ekranları (D1–D3): dilim listesinde sona.

## 12. Yön düzeltmesi (Fatih, 2026-12-09)

"Genişletiyorsun ama derinlik yok. Ana işimizi hâlâ bitirmedik." Dilim sırası (taslak §4) kenara kondu: E4–E7 gibi dilimler de ana iş olmadıkları için gelmez. Odak tek iş: sistemi en çok ve en aktif kullanan **Temsilcinin dağıtım işi** (Takvim'de gör → ata → onayla), tasarım, bileşen, renk, kullanılabilirlik ve erişilebilirlik dahil doğru ve kolay; abartısız. Taslaktaki S2–S4 cevapsız; sorular bu odağa göre yeniden kurulur. Ar.Gör tarafındaki iki olası hata (taslak §6) çerçeve dışı: kayıtta kalır, bu işe girmez.

## 13. Grilling 1. tur (Fatih, 2026-12-09)

- **S1 kabul, eksik:** iş dört adım (gör, görev ata, sınav ve gözetmen ata, onayla), ama her adımın içi derinleşmeli; görev atama bileşeninin kendisi bile eksik.
- **Görev tek nesne:** sınav gözetmenliği de bir görevdir, yalnız alt türünün düzeni farklıdır. Bugün "görev" ve "sınav" yolları ayrı duruyor; Ar.Gör kendi gözetmenliğini bildiremiyor. Model kararı zaten var (`docs/design/urun-temeli/nesne-haritasi.md:115-121`, Q6), arayüz uymuyor. Ar.Gör'ün "sınav + kendim gözetmen" bildirimi yalnız çerçeve dışı satırında (`docs/istisare/2026-12-08-takvim-ikinci-tur/sozlesme.md` §10).
- **S2 reddedildi:** ölçütler skill adlarından derlenmişti, tasarım anlayışımızdan değil. Önce Temsilcinin işi için tasarım anlayışı kesinleşir, çıta ondan çıkar.
- **Açık uçlar:** tek defter yok; CURRENT.md "Açık kapılar", `docs/istisare/2026-12-08-takvim-ikinci-tur/envanter.md` ve istişarelerin "çerçeve dışı" satırlarına dağılmış.

## 14. Grilling 2. tur (Fatih, 2026-12-09: "1 2 3 ok")

1. İlk iş görev atama penceresi.
2. Bir iş bitmeden (tasarım kesin, gerçek ekranda, Fatih'in gözünden geçti) yenisi açılmaz; arada çıkan iş açık uç listesine yazılır.
3. Tasarım sırası: eksik listesi (Fatih + yürüyüş + `21st-ui-review` + kod) → canvas'ta 21st'ten en az 3 gerçek örnek → Fatih seçer → DESIGN.md kalıbı → gerçek ekranda kendi parçalarımızla.

## 15. S4 ve çalışma biçimi (Fatih, 2026-12-09)

- **Tek görev penceresi:** Temsilcinin görev ataması, Ar.Gör'ün görev bildirmesi ve sınav gözetmenliği tek bir görev penceresidir; türe ve role göre düzeni değişir. "Sınav ekle, görev ekle, şunu ekle" ayrı ayrı değil.
- **Tek kaynak:** pencere tek ortak bileşen olur; bütün girişler (Takvim hücresi, Görevler, Görevlendirme sırası, kişi kaydı, sınav kaydı, Ar.Gör bildirimi) onu açar. Bir yerde değişen her yerde değişir; eski kopyalar silme listesiyle (Fatih onayı) kalkar. Kalıp uygunluk testi ikinci bir görev penceresini yakalar.
- **Gösterek ilerlemek:** pencere açılır, her adımda ekran gösterilir, Fatih yönlendirir.

## 16. Kap kararı (Fatih, 2026-12-09)

Görev penceresi **ortada modal pencere** olarak açılır (Fatih: "Bu pencerenin nasıl açılacağı belli. Modal, ortada pencere olarak."). Kenar bölmesi Claude'un, kayıt açılışı kararını (`docs/istisare/2026-12-08-karar-oturumu/degerlendirme.md` §3) oluşturma penceresine kendi genişletmesiydi; geri alındı. Modal ızgarayı örttüğü için "o gün kim boş" bilgisi pencerenin kişi listesinde taşınır. Prototip seçenekleri yalnız pencerenin içinde ayrışır.

## 17. Prototip 1. tur geri bildirimi (Fatih, 2026-12-09)

1. Önce iş: barem seçilir, barem görevin adı olur; ayrı "Görev adı" alanı kalkar. Baremi olmayan iş için "Barem dışı"/"Diğer" seçeneği.
2. Süre listeden seçilir: 0, 0,5, 1, 2, 3, 5, 7, 10 saat.
3. Tek form (C) doğru yön; başlık baremden gelir.
4. Not alanı kalır (Temsilci ve Ar.Gör için aynı).
5. Kişi seçici kötü: iki kaydırma çubuğu, aşağı kayınca boş kalıyor, kaba. Eski kişi seçici daha iyiydi; 21st'ten örnek bakılır.
6. Barem araması ve sınav seçimi ekran genişliğinde açılıyor: alanın genişliğinde açılmalı.
7. Saat seçilemiyor: saat alanı gelir.
8. Tarih ve saat alanının her yerine basınca seçici açılır (yalnız simgeye değil); tarayıcının kendi takvimi kalkar, tasarıma uyan seçici gelir.
9. "Görev / Sınav gözetmenliği" ayrımı sorgulandı: gerek var mı? (Öneri: ayrım kalkar; gözetmenlik baremi seçilince sınav alanı gelir.)
10. yusuta'nın 3 commit'i (`origin/main`, görev süresi satırı ve "ra8" rolü) prototip dosyalarına dokunmuyor; yerel `main` ile `origin/main` ayrışmış (bizde `aa05374`, onda 3 commit): push'tan önce `git pull`.
11. **Görev / sınav gözetmenliği ayrımı kalkar** (Fatih, "evet"): pencerede tür düğmesi yok; gözetmenlik baremi seçilince "Sınav" alanı açılır. Barem görevin hem adını hem türünü belirler.
12. **Sözlük:** bilinen terimlerin çoğu şimdi sektör adıyla eklenir (sonraki oturumların zemini); yeni terim çıktıkça eklenir, kural AGENTS.md "Alan belgeleri"nde.

## 18. Açık uç: yusuta'nın "ra8" çözümü (Fatih, 2026-12-09)

- **Amaç (doğru):** Yusuf tam yetkili (admin) kalsın ama portalda Temsilci olarak görünmesin. Aynı ihtiyaç "Admin hesap oluşturma" oturumunda da çıktı (ortak hesap sistemin anahtarı olsun, günlük iş kişisel Temsilci hesaplarında).
- **Yapılış (`origin/main` `60f66f9`, `317f9d0`):** koda tek hesap kimliği gömüldü: `src/lib/authorization/roles.ts` içinde `UNLISTED_TEMSILCI = {'ra8'}`, etiketi gösteren 8 yer buna bağlandı. Kendi kaydının bildirdiği yan etki: Temsilcilere giden onay e-postaları ve bildirimleri bu hesaba da gider.
- **Fatih'in değerlendirmesi:** küçük bir meseleyi çözüyor ama siteyi bozuyor. Kural kişiye değil role/ayara bağlı olmalı; kodda hesap kimliği tutmak, kişi değişince sessizce kırılır ve "tek kaynak" ilkesine aykırı.
- **Test sonucu (2026-12-09 22:10, `git pull` sonrası `ee91816`, `bun run test`):** 3108 geçti, 1 kırık, 7 atlandı. Tek kırık `src/test/gezinme-kurali.test.ts`: git dışı eski prototip klasörleri (`src/app/(portal)/calendar/prototip/`, `src/app/(portal)/tasks/prototip/`, yalnız Fatih'in bilgisayarında) `router.replace` kullanıyor. yusuta'nın değişikliğinden gelen kırık yok; onun kaydındaki 7 kırık bizde görülmedi (npm ile koşmuştu). "Bozuyor" değerlendirmesi testten değil tasarımdan: kişiye bağlı kural.
- **Yer:** doğru çözüm (rol/ayarla görünmeyen yönetici ya da ortak anahtar hesap) ayrı bir iş; görev penceresi bitmeden açılmaz (§14 madde 2).

## 19. Prototip 2. tur: Hydrogen denemesi (2026-12-09)

Sonnet'e verilecek brifin aynısı T3'te `gemini-4-hydrogen` (medium) ile koştu (`.scratch/prototip-gorev/tur2-brif.md`, thread `mcp:cafe2bb7`, 126 adım, commit `f43ffa4`). Denetim (Claude): Antigravity kaydında `prototype`, `impeccable`, `ui-sdk` SKILL.md okundu; `tsc --noEmit` ve değişen dosyalarda `eslint` temiz; beş ekran görüntüsü var; brifin 8 maddesinin hepsi ekranda görünüyor (barem önce ve başlık, gözetmenlik baremi → Sınav alanı, süre listesi, saat alanı, Türkçe ui-sdk takvimi, alan genişliğinde listeler, üç kişi seçici). Doğrulanmayan: takvimin alanın her yerine basınca açılması (Fatih'in denemesinde), telefon. Sonuç: bu boyutta bir prototip işini Hydrogen Sonnet düzeyinde yaptı; tek gözlem, raporunda dosyaları bitmeden "var" saydı (`tarih.png` birkaç saniye sonra yazıldı).

## 20. Prototip 2. tur geri bildirimi (Fatih, 2026-12-09)

1. Başlık sabit "GMİM › Yeni görev" kalır (barem seçilince değişmez). Sektör: Linear "New issue", GitHub "New issue", Jira "Create issue": pencere başlığı eylemi söyler, seçilen tür alanda görünür.
2. "Barem dışı" eski terim (GLOSSARY "Barem seçimi"). Puan alanı her baremde görünür: baremde baremin puanı, gözetmenlikte sınavın baremi, "Barem dışı"nda elle yazılır.
3. Kişi seçici: **1 · Dar liste** seçildi. Ama alan yarım genişlikte, yanında boşluk kalıyor; düzen düzelecek (yarım genişlikte tek başına kalan alan yok).
4. Tarih seçici iyi.
5. Saat: dakika seçilemiyor (ör. 50); tarih gibi tıklayınca açılan seçici + yazarak giriş. Ad "Başlangıç saati"; süre ayrı kalır.
6. Sınav seçimi eksik: eskiden "Sınav ekle"de ders kataloğundan (kod ya da ad) ders seçilip sınav kuruluyordu (`src/features/calendar/components/exam-form.tsx:187`). Yeni pencerede var olan sınav seçilir ya da dersten yeni sınav kurulur.
7. 3. tur Hydrogen ile.

## 21. Prototip 3. tur geri bildirimi ve nedenleri (2026-12-09)

- **Sınav alanı "E2E Sınav Görevi" baremiyle açılmadı.** Neden: prototip kendi denetimini yazdı (`isSupervision`: adında yalnız "gözetmen"), projede hazır olan ortak denetimi (`src/features/calendar/barem.ts:13` `isExamRelated`: "sınav" ya da "gözetmen", Türkçe harf düzeltmeli) kullanmadı. Kalıcı çözüm: baremin türü ad tahmininden değil bir alandan gelmeli (şema; Ş paketi adayı).
- **Görünüş tasarıma uymuyor** (yazı boyu, kalınlık, kutu kenarı, renk, iç boşluk; "Barem dışı" puanında tarayıcının +/- oku). Neden: DESIGN.md kalıp kataloğu pencere için `DecisionDialog`, form alanı için `Field`, seçici için `PropertySelect` diyor (`DESIGN.md:615`, `:639`, `:640`); prototip kendi `Labeled`, `SearchableSelect` ve Radix penceresini yazdı, sayı alanında tarayıcının `type="number"` okunu bıraktı. Brif bu parçaları adıyla vermemişti (2. ve 3. tur).
- **Ders:** prototip de gerçek ekran gibi değerlendirildiği için katalog parçalarıyla kurulur; yeni parça gerekiyorsa (saat seçici) prototipte kurulur, gerçek koda geçerken `src/components/design-system/` + DESIGN.md kalıp kataloğu + ADR (ADR-0033) ile girer. Ortak denetimler (`isExamRelated`, `supervisorConflicts`) yeniden yazılmaz.
- Açık uç (iş bitince): "kendi parçasını yazma" kalıp testine girer: ekranda `Field` dışında etiket bileşeni, `DecisionDialog` dışında pencere kabı yakalanır.

## 22. Prototip 4. tur (Hydrogen, commit `e7c687c`)

Pencere katalog parçalarıyla kuruldu: `DecisionDialog`, `Field`, `fieldControl`, `PropertySelect`; ortak `isExamRelated`, `supervisorConflicts`, `normalizeTr`, `formatDay`. Kodda kendi `Labeled`, `SearchableSelect`, Radix penceresi ve `type="number"` yok (grep 0); `tsc` ve `eslint` temiz (Claude yeniden koştu). "E2E Sınav Görevi" Sınav alanını açıyor; dolu sınavlar "Gözetmeni dolu" grubunda, seçilemez. Bugünkü gerçek pencere (`gercek.png`) prototipten farklı görünüyor çünkü kendisi kataloğa aykırı (`DESIGN.md:602`: `TaskCompose` `DecisionDialog` yerine kendi penceresini kuruyor). Hydrogen'in "katalogda eksik" listesi: `PropertyItem`'da `disabled` yok; arama kutusuz düz seçici yok; tarih ve saat seçici yok; `DecisionDialog`'un geniş biçimi yok. Doğrulanmayan: sınav seçilince görevin Tarih/Saat/Süre alanlarının gizlenmesi (ekran görüntüsünde sınav seçili değil), telefon.

## 23. Prototip 5. tur (aynı Hydrogen sohbeti, commit `8e7c7df`)

4. turdaki kap değişikliği geri alındı (Fatih: "doğru olanı bozdun"). 3. turun dosyasından (`535a604`) başlandı; kap, başlık ("GMİM" kutusu › "Yeni görev"), düzen aynı. Yalnız: alanlar `Field` / `fieldControl`, seçiciler `PropertySelect`, puan oksuz, `isExamRelated`, sınav seçilince görevin Tarih/Saat/Süre satırı gizli, dolu sınav seçilemez. Claude denetimi: ekran görüntüleri 3. turla yan yana okundu (kap ve düzen aynı), `tsc` ve `eslint` temiz, kodda `DecisionDialog`/`Labeled`/`isSupervision`/`type="number"` yok.

## 24. Prototip 5. tur geri bildirimi: Sınav alanı (Fatih, 2026-12-09) ve 6. tur sözleşmesi

**Fatih'in gördüğü (kodla doğrulandı):**
1. Eski "Sınav ekle" dersle başlıyordu (`src/features/calendar/components/exam-form.tsx:184`, ilk alan "Ders"). Yeni pencerede ilk görünen var olan sınav listesi; ders seçimi gizli.
2. "Yeni sınav: ders ara" listenin en altında, küçük, ayrı renkte (`text-dept-ink`, `text-label`; prototip satır ~478). Kalıba uymuyor, göz kaçırır.
3. 9 Aralık'a tıklandı, listenin başında 12 Aralık MAT 103 duruyor. Neden: o günün tek sınavı (E2E257) dolu olduğu için "Gözetmeni dolu" grubuna düşüyor; "Seçilen gün" grubu yalnız boş yeri olanları alıyor (satır 434–436), sıralama dolu olanı sona atıyor (satır 218).
4. Yeni sınav alt formu: sol çizgili iç blok (`border-l-2`), Ders + Ders kodu + Ders adı üç kez ders soruyor; "hoş görünmüyor".
5. Sınav saati başlangıç + bitiş ile seçiliyor; görevdeki gibi **Başlangıç saati + Süre** olmalı.

**Önerim (isteğin derin hâli):** Sınav alanı bir "ders ara" kutusudur (sektör: combobox with inline create; Linear etiket seçicisi, Notion select "Create …"). Açılınca yalnız seçilen günün sınavları (dolu olan da, "Dolu" yazılı, seçilemez). Yazınca bütün yaklaşan sınavlar ve ders kataloğu aranır: dersin yaklaşan sınavı varsa o sınav satırı, yoksa "GMI 305 Gemi Dizel Motorları · yeni sınav" satırı; katalogda olmayan yazıya "“…” ile yeni sınav". Yeni sınav seçilince ayrı tarih/saat sorulmaz: pencerenin Tarih · Başlangıç saati · Süre satırı sınavın kendisi olur (tek satır, iki kez sorulmaz). Ek alanlar aynı ızgarada, çizgisiz: Sınıf, Öğretim üyesi, Gerekli gözetmen. Ders kodu/adı kutuları yalnız katalog dışı yazıda.

**Tür:** derinlik (aynı alan, daha doğru). **Çıta:** Linear etiket/proje seçicisi (ara + yerinde oluştur), Google Takvim etkinlik oluşturma (başlangıç + süre, bitiş hesaplanır). Aştığımız yer: seçilen günü ve gözetmen doluluğunu ilk bakışta göstermesi.

**Ekip ve gerilim:** Temsilci işi (hız: 9 Aralık'a sınav eklemek 3 tık) ↔ veri bütünlüğü (aynı dersin aynı gün iki sınavı açılmasın: yazınca var olan sınav önce gelir). Hasım sorusu: "Başarısız oldu, neden?" → Temsilci var olan sınavı görmeden çift sınav kurdu; ya da süre listesi gerçek sınav sürelerini kapsamadı.

**Ham madde:** `exam-form.tsx` (ders önce, başlangıç/bitiş, `timeSlot` "HH:MM-HH:MM"); veri biçimi değişmez, bitiş = başlangıç + süre hesaplanır. Staging'de 5 sınav, hepsi 2 saat (komutla sayıldı); süre dağılımı için yetersiz, production'a bakılmaz.

**Yeni bilgi hipotezi:** sınav listesi varsayılan olarak "yalnız seçilen gün" olunca başka günün sınavına yanlış atama kaybolur; diğer günler yalnız aranınca gerekir.

**Tasarım (6. tur, aynı Hydrogen sohbeti):** (a) Sınav alanı = ders ara, açılış yalnız seçilen gün; (b) yerinde oluştur satırları sıradan `PropertyItem` görünüşünde (renk/boy ayrı değil); (c) yeni sınavda görev Tarih·Saat·Süre satırı sınavın saati, Süre zorunlu, sınav süre listesi; (d) alt form çizgisiz, aynı ızgara, ders üç kez sorulmaz. Bitti ölçütü: 9 Aralık tıklanınca açılan listede yalnız 9 Aralık; "GMI" yazınca ders satırları; ekran görüntüleri 5. turla yan yana (kap, yazı, kenar aynı); `tsc`, `eslint` temiz; grep `border-l-2`, `Sınav bitiş` 0.

**Ölçü / hakem:** Fatih'in elle denemesi; ekran görüntüsü karşılaştırması; grep.

**Karar (Fatih, 2026-12-09):** sınav süre listesi 0,5 · 1 · 1,5 · 2 · 2,5 · 3 saat, listede yoksa yazılır ("bazı sınavlar 0,5 saat"). 6. turda `improve-ui` de çalışır, Fatih'e soru kapısı olmadan (brif: `.scratch/prototip-gorev/tur6-mesaj.md`).

**Çerçeve dışı:** gerçek koda geçişte Takvim'deki "Sınav ekle" (`exam-form.tsx`) de aynı parçayı ve Başlangıç + Süre'yi kullanır (bir yerde değişen her yerde değişir); bu 6. turda değil, birleştirme adımında.

## 25. Prototip 6. tur (Hydrogen, `c0338ff` + `da45af5`) ve 6b düzeltmesi

6. tur: Sınav alanı ders araması, seçilen günün sınavları, yeni sınavda Tarih · Başlangıç saati · Süre, çizgisiz ek alanlar; `improve-ui` soru kapısız koştu (salt okunur Puan kontrastı, telefonda 44 px hedef ve 16 px giriş). Fatih: "Sınav giremediğim bir alanda nasıl sınav ekleyebilirim?" Neden brifteydi (Claude): "açılışta yalnız seçilen gün, dersler yazınca" dendi; seçilen günün tek sınavı dolu olunca liste yeni sınav yolunu hiç göstermedi (keşfedilebilirlik). 6b: açılışta "9 Aralık sınavları" + "Dersler" (katalog, "Yeni sınav") birlikte; yazınca ikisi daralır. Brif: `.scratch/prototip-gorev/tur6b-mesaj.md`.

## 26. Prototip 7. tur (Hydrogen, `b8992c5` + `cc6cfe1`), ADR-0050 taslağı

Fatih düzeltmesi: canlı ders seçicisinin iyi olmasının nedeni kataloğa uyması; "yeni sınav ayrı pencerede" önerisi §15 ve §20 kararlarını çiğniyordu. 7. tur: Sınav alanı yalnız `PropertyItem` (sınav: kod, ad, tarih-saat, "1 eksik"/"Dolu"; ders: canlıdakinin aynısı), iki grup ("9 Aralık sınavları", "Dersler"), ortak parçaya `PropertyItem disabled` ve `PropertyGroup` (başlık `section-label`). Claude denetimi: `sinav-acik.png` ile aynı sunucudaki "Sınav ekle" ders seçicisi (`canli-ders.png`) yan yana okundu; ders satırları aynı (Hydrogen ölçümü: 30 px satır, 13 px kod `ink-muted`, ad `ink`). Açık nokta: yeni sınavda sınavın ek alanları Sınav'ın altında, zamanı ise Kişi'nin altındaki Tarih satırında; sınavın bilgisi iki yere bölünüyor.

## 27. 7. tur geri bildirimi: şube ve dolu sınav (Fatih, 2026-12-09)

**Kararlar ve nedenleri:**
1. **Bir derse birden çok sınav kurulabilir.** Neden (Fatih): bir ders 3–5 şubeye açılır; aynı dersin farklı hocaları aynı gün aynı ya da farklı saatte sınav yapar, her biri farklı sayıda gözetmen ister. 7. turda yaklaşan sınavı olan ders, ders satırı yerine sınav satırı olarak duruyordu; o derse yeni sınav kurulamıyordu. Elenen: "aynı derse ikinci sınav kurulmasın" (ADR-0050 taslağı madde 3); varsayımı yanlıştı.
2. **Ders listesi katalog sırasında, sınav satırı dersin yerini almaz.** Neden (Fatih): 9 Aralık'tan açınca MAT 103 12 Aralık sınavı olarak en üstte göründü, "MAT 103 hangi sırada gelecekse orada gelsin". Kanıt: MAT 103 katalogda zaten ilk ders (`courses.ts:10`); göze batan, ders satırının yerine iki satırlı sınav satırının (seçili zeminle) gelmesiydi.
3. **Dolu sınav kapatılmaz.** Neden (Fatih): "Dolu deyip niye kapatıyorsun?"; Temsilci hangi sınavın ne olduğunu bilir. Kanıt: bugün sunucu dolu sınava gözetmen eklemeyi 409 ile reddeder (`src/app/api/exam-supervisors/route.ts:62`); gözetmen sayısı sınavın alanıdır ve artırılabilir (`src/features/calendar/server/exam-duties.ts:154`). Claude'un seçimi (Fatih yönlendirebilir): dolu sınav seçilebilir; seçilince "Gerekli gözetmen" alanı sınavın bugünkü sayısıyla açılır, atama sayıyı bir artırır, özet bunu söyler. Elenen: seçilemez satır (Temsilci'nin bildiği durumu yasaklıyor).
4. **Prototip turu = tasarım kararı + ADR + kütüphane parçası** (Fatih'in tespiti, doğru): tur bir tasarım kararını dener, kararın nedeni ADR'ye, ortak parçadaki ek kütüphaneye gider. Prototip dalı atılır; kütüphane eki ana koda yalnız birleştirme adımında, ADR Accepted + DESIGN.md katalog satırı + test ile girer.
5. **Her karar nedeniyle kaydedilir** (Fatih): kural `AGENTS.md` "Kim karar verir".

## 28. Prototip 8. tur (Hydrogen, `de43ef6`) ve 8b

- **Karar:** "Dersler" katalog sırasında, her ders satırı duruyor; dersin yaklaşan sınavları altında, öğretim üyesiyle. Neden: şubeler (Fatih, §27 madde 1–2). Claude denetimi: `ekran-tur8/sinav-acik.png` MAT 103 ders satırı + altında 12 Aralık sınavı (Test HOCA); ders satırları `ekran-tur7/canli-ders.png` ile aynı.
- **Karar:** dolu sınav seçilebilir, "Gerekli gözetmen" bir artırılmış açılır, özet "gözetmen sayısı 1 → 2" der. Neden: §27 madde 3. Claude denetimi: `ekran-tur8/dolu-secili.png`.
- **Karar (8b):** "Gerekli gözetmen" Sınav'ın sağında, Barem + Puan düzeninde. Neden: 8. turda yarım genişlikte tek başına kaldı; kayıtlı karar §20 madde 3 ("yarım genişlikte tek başına kalan alan yok"). Elenen: tam genişlik (tek sayı için geniş kutu, Puan alanıyla tutarsız).
- **Kural kaydı (Fatih: "eksik"):** ilk hâli AGENTS.md'de tek cümleydi. Tamamlandı: [ADR-0051](../../decisions/ADR-0051-her-karar-nedeniyle-kaydedilir.md), `docs/decisions/TEMPLATE.md`, belge denetimi (`decision_reason_missing`, `decision_alternatives_missing`, test), AGENTS.md, ADR-0050 maddelerine neden.
- **8b sonucu (`95cd0cd`) ve 8c:** Hydrogen "kutu kenarları birebir hizalı" raporladı; ekran görüntüsünde açıklama 7.5rem sütunda üç satıra bölünmüş, Sınav aşağı itilmiş. **Karar (8c):** açıklama Sınav alanının `hint`'i olur, Gerekli gözetmen yalnız etiket + kutu. Neden: dar sütunda açıklama satırı bozuyor; açıklama sınavın durumunu anlatıyor, sınavın alanına ait. Elenen: açıklamayı kaldırıp yalnız alt özete bırakmak (özet pencerenin altında, karar anında görünmüyor). Ders: Hydrogen'in hiza raporu ekran görüntüsüyle doğrulanmadan kabul edilmez; 8c brifi hizayı `getBoundingClientRect` sayısıyla istiyor.

## 29. 8c geri bildirimi (Fatih, 2026-12-09)

1. **Karar: Sınav listesinde yalnız seçilen günün sınavları bilgi olarak görünür; başka günün sınavı listelenmez.** Neden (Fatih): "12 Aralık sınavını, 9 Aralık'a tıkladığım halde, onun bilgilendirmesinin geçilmesine gerek yoktur; sadece o günün sınavı varsa bilgisi verilir." Elenen: 8. turdaki "dersin yaklaşan sınavları ders satırının altında" (Claude'un §27 madde 2 yorumu; Fatih'in istediği değildi).
2. **Karar: dolu sınav seçilmez, gözetmen sayısını artırma akışı kalkar.** Neden (Fatih): "dolu diyoruz hâlâ seçiyoruz, o oluyor bu oluyor, olmadı." Düzeltilen yanlış okuma: 7. turdaki "Dolu deyip niye kapatıyorsun" sınav için değil **ders** içindi: GMI 305'in 10 Aralık sınavı dolu olduğu için ders satırı "Dolu" yazılı sınav satırına dönmüş, o derse yeni sınav (başka şube) kurulamıyordu. Kural: ders satırı her zaman açık (yeni sınav, şube); dolu sınav yalnız bilgi. Elenen: dolu sınavı seçip "Gerekli gözetmen"i artırmak (§27 madde 3, Claude'un seçimi; Fatih reddetti).
3. **Karar: alanlar arası boşluk her yerde aynı.** Neden (Fatih): Sınav alanı ile önceki ve sonraki alan arasındaki boşluk farklı, "göze batıyor"; dolu sınav açıklaması etiketle kutu arasına girince de batıyor.
4. **Karar: "Kişinin yanıtını bekle / Kişi kabul etti" yazısı öteki alan yazılarıyla aynı.** Neden (Fatih): "yazıları diğer yazılardan farklı mı? göze batıyor."
5. **Karar: kalan küçük düzeltmeleri Claude kendisi yapar, Hydrogen'e vermez.** Neden (Fatih): bu turların çoğu tasarım hassasiyeti isteyen işin Hydrogen'e verilmesinden çıktı; karar Claude'a bırakıldı. Claude'un nedeni: kalan iş birkaç cerrahi düzeltme ve ölçüm; 8b'de Hydrogen'in hiza raporu ekranla tutmadı (§28).

**9. tur (Claude, prototip dalı):**
- Liste: "9 Aralık sınavları" (bilgi; dolu olan "Dolu", seçilemez) + "Dersler" (katalog, her ders yeni sınav). Başka günün sınavı yok. Dolu sınavı artırma akışı, açıklaması ve "Gerekli gözetmen" eki kalktı. Sınav satırının `hint`'i yalnız saat ve öğretim üyesi (gün grup başlığında).
- **Karar: pencerede tek sütun düzeni** `[1fr | 1fr | 7.5rem]`: Puan, Gerekli gözetmen ve Süre aynı sağ sütunda; Sınıf ile Tarih, Öğretim üyesi ile Başlangıç saati aynı kenarlarda. Neden: ölçüm (`ekran-tur9/masa-olcum.json`): alanlar arası dikey boşluk masaüstünde ve telefonda her yerde 12 px (sorun değil); göze batan, üç ayrı sütun düzeniydi: Barem+Puan `[1fr 7.5rem]`, sınav ek alanları üç eşit sütun, Tarih satırı `1.1/1.1/0.9`; kenarlar satırdan satıra kayıyordu. Elenen: yalnız boşluk değerini değiştirmek (ölçüm boşluğu zaten eşit gösterdi).
- **Karar: "Atama biçimi" görünür etiket alır, seçenek yazısı telefonda kutu yazısıyla aynı (16 px).** Neden: ölçüm: pencerede etiketsiz tek alan buydu (öteki her alan etiket + kutu); telefonda seçenek 14 px, kutu yazısı 16 px, etiket 13 px, üç ayrı boy. Masaüstünde seçenek yazısı kutu yazısıyla aynı (13/450). Gerçek `TaskCompose` aynı biçimi taşıyor (`task-compose.tsx:247-268`); birleştirmede o da düzelir.

## 30. Dolu sınav, son hâli (Fatih, 2026-12-09)

**Karar: dolu sınav seçilebilir, başka hiçbir şey eklenmez** (gözetmen sayısı alanı, açıklama, özette sayı yok); listede "Dolu" yalnız bilgi. Neden (Fatih): "ben sana dedim ki istediği kadar dolu olabilir … sen bu sınavı tamamen eklenemez hâle getirmişsin." §29'daki "olmadı" sözü artırma akışının kalabalığına yönelikti, seçilebilirliğe değil; Claude ikinci kez yanlış okudu ve §27 madde 3'teki kayıtlı kararı (dolu sınav kapatılmaz) sormadan geri aldı. Elenen: seçilemez dolu sınav (§29 madde 2, geri alındı); seçilince gözetmen sayısını artıran alan (§27 madde 3'ün Claude ekiydi, Fatih reddetti). Birleştirmede: sunucu bugün dolu sınava eklemeyi 409 ile reddediyor (`src/app/api/exam-supervisors/route.ts:62`); bu karar o denetimin kalkmasını ya da sayının kendiliğinden artmasını ister; hangisi, birleştirme adımında Fatih'e sorulur. Doğrulama: `ekran-tur9/masa-dolu-secili.png`, "Görev oluştur" etkin (9b, `prototip/gorev-penceresi`).

## 31. Sınav satırı ve seçenek yazısı (Fatih, 2026-12-09; 9c)

1. **Karar: sınav satırı gözetmen durumunu portalın kendi biçimiyle söyler:** alt satırda "10:00–12:00, E2E, 1 atandı · 1 gerekli" (`src/features/calendar/supervisor-count.ts`, gün panelindeki aynı söz), eksikse sağda "{n} eksik" (`formatMissing`). "Dolu" sözü kalkar. Neden (Fatih): "Normal sınav seçmeyi nasıl yapıyoruz? … dolunun yeri de çok kötü." Kanıt: portal sınavı her yerde "{n} atandı · {n} gerekli" ve "{n} eksik" ile söyler (DESIGN.md Takvim, ADR-0043 madde 4); "Dolu" katalogda olmayan uydurma bir sözdü ve onay işaretinin yanına, bilgiden kopuk sağ kenara düşüyordu. Elenen: "Dolu"yu başka yere taşımak (söz zaten portalın değil).
2. **Karar: "Kişinin yanıtını bekle / Kişi kabul etti" yazısı kutu yazısıyla aynı rol (`text-body`, masaüstünde 14 px).** Neden: tam yazı envanteri (her metin öğesi tek tek ölçüldü): kutu yazıları 14 px, seçenek yazısı 13 px. Claude §29'da "masaüstünde aynı (13/450)" demişti; ölçüm ilk bulduğu girdiye (gizli alan) bakıyordu, yanlıştı.

## 32. better-layout turu (Fatih: "/better-layout görev atama penceresi", 2026-12-10; tur 10)

1. **Karar: etiket, ipucu ve hata satırı kutunun içindeki yazıyla aynı sol kenarda** (`Field`, `fieldTextInset` = kenarlık 1 px + iç boşluk 12 px); "Atama biçimi"nde seçenek yuvarlağı aynı kenarda. Neden (Fatih): "üstteki 'Not (isteğe bağlı)' ile kutunun içindeki 'Not ekleyin' arka arkaya gelince üstteki yazı sola kaymış gibi oluyor"; Linear'dan üç örnek: kutunun üstündeki başlık kutunun kenarına değil içindeki içeriğe hizalı (ör. "Get started with some examples" kartın içindeki başlıkla aynı kenarda). Ölçüm önce: etiket kutu içi yazıdan 13 px, seçenek yazısı 24 px solda (üç kenar); sonra: 0 px, 1280 ve 390 px'te (`.scratch/prototip-gorev/olc-layout.mjs`). Elenen: etiketi kutunun kenarında bırakmak (Claude'un "Linear böyle" iddiası; Fatih'in örnekleri benzer kullanımda tersini gösterdi). Yan etki ve düzeltmesi: etiket 13 px daralınca "Gerekli gözetmen" 7.5rem sütunda iki satıra kırıldı; sağ sütun 9rem oldu, bütün etiketler tek satır (18 px). Birleştirmede: `Field` ortak parça, bütün portal formları değişir; ADR ve DESIGN.md "Field" satırı gerekir.
2. **Karar: yeni sınavın Tarih · Başlangıç saati · Süre satırı sınav alanlarıyla birlikte, Kişi'den önce.** Neden: better-layout gruplama kuralı; sınavın bilgisi araya giren Kişi alanıyla bölünüyordu (§26 açık nokta). Sıradan görevde sıra değişmez.
3. **Karar: pencere genişliği 20rem'in altına inince Barem ve Puan alt alta; üç sütunlu satırlar 30rem'in altında tek sütun** (ekran değil pencere genişliğine göre, `@container`). Neden: 320 px'te barem adı kesiliyordu ("E2E Sın…"); better-layout "düzen sığmadığı yerde katlanır".
4. **Karar: alt özet iki satıra kadar.** Neden: 320–390 px'te özet kesiliyordu ("Emre AY…").

## 33. Şube ve var olan sınav (Fatih, 2026-12-10; tur 11)

1. **Karar: var olan sınavı seçmek yeni sınav kurmakla aynı çalışır.** Aynı alanlar (Sınıf, Öğretim üyesi, Gerekli gözetmen, Tarih, Başlangıç saati, Süre) açılır, o sınavın değerleriyle dolu gelir ve değiştirilebilir. Neden (Fatih): "hem görmek hem değiştirebilmek, normal ders sınav seçimi gibi aynı şeyi yapacağız"; önceki hâlde sınav seçilince alanlar kapanıyor, hangi şubenin seçildiği görünmüyordu. Elenen: §(5. tur) "sınav seçilince görevin Tarih/Saat/Süre satırı gizlenir" (Fatih reddetti). Birleştirmede: değiştirilen değer sınavın kendisini günceller (`exam-duties.ts` yaması), gözetmenlere haber gider.
2. **Karar: Şube kavramı** (GLOSSARY "Şube"): aynı ders kodunun ayrı sınavları; hoca aynı ya da farklı, saat aynı ya da farklı, sınıf ve gözetmen sayısı farklı. Neden (Fatih): "GMI 312 kodunda 3 tane ders olabilir ama şubeleri farklı; 2'sinin hocası aynı, birininki farklı." Sınav satırı şubeyi ayırt etsin diye sınıfı da gösterir (saat, sınıf, öğretim üyesi, gözetmen sayısı).
3. **Karar: sınavı olan her ders "Dersler"de durur, katalogda olmasa da.** Neden: GMI 305 ders kataloğunda yok (`courses.ts`'te 301, 313, 320, 333 var); bu yüzden 10 Aralık'ta GMI 305'e yeni şube kurulamıyordu (Fatih: "GMI 305'in başka sınavını göremiyorum"). Açık: katalogda ve sınavda olmayan bir ders için elle yazma yolu yok (7. turda kalktı); gerekirse ayrıca.
4. **Karar: Puan ve Gerekli gözetmen sayıları soldan başlar.** Neden (Fatih): "her şey sol tarafa yaslıyken puan sağa yaslı"; better-layout: sayı yalnız tablo sütununda sağa yaslanır, tek kutuda yazı gibi soldan.
5. Açık: "pencere her şeyiyle büyük" (Fatih) bu turda yapılmadı; `better-interface` ile bakılacak.

## 34. better-interface turu (Fatih: "/better-interface görev penceresi", "hepsini düzelt"; 2026-12-10; tur 12)

İnceleme kararı Block'tu (iki HIGH). Yedi bulgunun hepsi düzeltildi; aynı betikle yeniden ölçüldü (`.scratch/prototip-gorev/olc-interface.mjs`, 1280/390/320 px).
1. **Karar: Tab bütün alanlardan geçer.** Neden: ölçüm, Tab "Başlangıç saati"nden sonra pencerenin kabına dönüyordu; Süre, Kişi, Not, Atama biçimi ve Görev oluştur klavyeyle ulaşılamazdı (HIGH). Kök neden (deneyle bulundu): saat/süre kutusu odaktan çıkarken (`onBlur`) pencere durumunu güncelliyordu, odak geçiş sırasında kaybolup kaba düşüyordu; güncelleme odak yerine oturduktan sonraya ertelendi. Sonra: 16 durak, Görev oluştur dahil. Birleştirmede: gerçek saat seçicide aynı kalıp aranır.
2. **Karar: tarih, saat ve süre çerçevesi içteki kutunun klavye odağında portalın odak halkasını taşır** (`has-[input:focus-visible]`, global `:focus-visible` ile aynı 2 px halka). Neden: iç kutu `outline-none`, çerçevede işaret yoktu (HIGH). Sonra: çerçevede 2 px halka ölçüldü.
3. **Karar: masaüstünde pencere 40rem** (704 → 640 px). Neden: gerçek görev penceresi 40rem (`task-compose.tsx:119`); aynı pencere iki genişlikteydi; Fatih "her şeyiyle büyük".
4. **Karar: telefonda alttan sayfa** (gerçek görev penceresiyle aynı kap sınıfları). Neden: katalog, telefonda pencere alttan sayfadır (`DESIGN.md:641`); "ortada modal" kararı (§16) masaüstü içindi.
5. **Karar: "Görev oluştur" hep açık; eksik alanla basılınca her eksik alanın altında ne yapılacağı yazar ve odak ilk eksik alana gider.** Neden: düğme sessizce kapalıydı, neyin eksik olduğu söylenmiyordu (better-accessibility "validate on submit", better-writing "hata nasıl düzeltileceğini söyler"). Sonra: boş pencerede "Barem seçin.", odak Barem'de.
6. **Karar: özette saat aralığı uzun çizgiyle** ("18:00–20:00"). Neden: portalın biçimi `formatTimeSlot` uzun çizgi; aynı bilgi iki biçimdeydi.
7. **Karar: Not boşken tek satır, yazdıkça büyür.** Neden: seyrek alan 64 px yer kaplıyordu.

## 35. Seçici: çift kaydırma, arama kenarı, yakınlaştırma (Fatih, 2026-12-10; ortak parça `PropertySelect`)

1. **Karar: açılır listede tek kaydırma çubuğu; açılır kutu kaymaz, yalnız liste kayar** (`pickerContent` `overflow-hidden`; boş "bulunamadı" satırı sonuç varken yer kaplamaz). Neden (Fatih): "seçicide niye iki tane çubuk çıkıyor … neredeyse her yerde yaşıyorsun." Ölçüm önce: 720 px'te kutu 256/303 ve liste 188/265 ikisi de kayıyordu; sonra yalnız liste. Ortak parça olduğu için onu kullanan her seçicide düzelir (gerçek kodda `TaskCompose`, `exam-form`, `supervisor-actions`); ana koda birleştirmede girer.
2. **Karar: arama yazısı, sıra/kod ve ad aynı sol kenarda.** Sıra ve kod (`lead`) sola yaslı; `lead` yoksa onun boşluğu da yok. Neden (Fatih): "Barem ara en sola kaymış … Kişi ara da en solda kalıyor." Ölçüm önce: Barem'de arama 350, satır adı 358 (boş `lead` sütununun 8 px boşluğu); Kişi'de sıra sağa yaslı olduğu için "1" içeride. Sonra: Barem arama 350 = ad 350; Kişi arama 350 = sıra 350.
3. **Yakınlaştırmada kayma: değiştirilmedi, Fatih'e soruldu.** Ölçüm: tarayıcı yakınlaştırması (sayfa 720 px'e iner) liste tetikleyiciyle tam hizalı (16–548 = 16–548). Parmakla/izleme yüzeyiyle yakınlaştırma (sayfa ölçeği 2) listeyi 8 px sola kaydırıyor; tetikleyici görünen alandan genişse ui-sdk listeyi görünür alanın içinde tutmak için kaydırıyor (`@ui-sdk/core` `platform/position.js`, `computePlacement` yan eksen sınırlaması, `collisionPadding` 8). Tarih ve Süre seçicileri dar olduğu için sığıyor, kaymıyor.
   - **Karar (2026-12-10): olduğu gibi kalır.** Fatih iki parmakla yakınlaştırdığını söyledi. Neden: iki parmak yakınlaştırması geçici bir büyüteç; görünür alandan geniş bir listeyi tetikleyiciye hizalı tutmak listenin bir kısmını ekran dışında bırakır, kütüphane okunabilirlik için kaydırıyor. Kalıcı büyütmeyle (⌘ +, az gören kullanıcının ayarı) liste hizalı kalıyor (ölçüldü). Elenen: listeyi tetikleyiciden dar yapmak (her açılışta normal görünümü bozar, yalnız büyüteç anını düzeltir). Fatih isterse geri açılır.

## 36. Birleştirme kararları (Fatih, 2026-12-10)

1. **Reddedildi: dolu sınava atamada gerekli gözetmen sayısını kendiliğinden artırmak.** Neden (Fatih): "sloppy, düşünülmemiş." Kayıtlı karar §30 geçerli: sınav istediği kadar dolu olabilir; atama gözetmen sayısını değiştirmez, yalnız sunucunun dolu sınavı reddetmesi (`src/app/api/exam-supervisors/route.ts:62`, 409) kalkar.
2. **Reddedildi: "Barem dışı" seçilince ayrı "Görev adı" alanı.** Neden (Fatih): barem dışı tek seferlik iştir; tekrarlanan iş için Temsilci Puan Baremleri sayfasından yeni barem ekler; önerilen alan gereksiz bir ekleme. Açık soru: barem dışı bir görevin kayıtta görünen adı (Fatih'e soruldu).
3. **Açık iş: gözetmenlik sunucuda hâlâ ayrı bir yoldan atanıyor.** Pencerede sınav gözetmenliği bir görev (§15), ama sunucuda `exam-supervisors` ucu `supervision.ts:113-119` ile ayrı bir kayıt (`ExamSupervisor`) ve hep "yanıt bekliyor" durumunda bir görev açıyor; sıradan görevdeki "Kişi kabul etti, puanı ekle" gözetmenlikte yok. Fatih: "puan baremindeki her şey görevdir; koddan kaynaklıysa düzeltilmesi gereken açık iş." Ön yüz birleşti, arka yüz birleşmedi.
4. Açık işler tek defterde toplanır (Fatih: E'ler ve öteki kalanlar); Sonnet alt ajanı derliyor.
5. **Karar (Fatih, 2026-12-10, madde 2'nin yerine): "Barem dışı" seçilince "Görev başlığı" alanı açılır ve zorunludur; başlık Görevler listesinde ve Onaylar'da görevin adı olarak görünür.** Neden (Fatih): barem görevin adı olduğu için barem dışı görev başlıksız kalıyordu; "insanın alışık olduğundan farklı bir form gelecek, yazılacak yer Not'tan iki yere çıkacak" bedeli kabul edildi, çünkü başlıksız görev listede ve onayda tanınmaz. İleride Temsilci ve Ar.Gör kullanımına bakılıp yeniden değerlendirilir (açık işler defterine). Elenen: başlıksız bırakmak; Not'u başlık saymak.
