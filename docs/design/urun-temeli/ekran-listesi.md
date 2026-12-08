# Ekran yeniden tasarım listesi ve sırası (taslak)

Durum: **onaylı** (Fatih, 2026-12-04). Ürün temeli haritasının son bileti ve varış noktası. Her satır ayrı bir spec ile yürür; uygulama bu haritanın dışında kalır.

Dayandığı belgeler:
- [amaçlar ve ölçütler](../../../PRODUCT.md#amaçlar-ve-ölçütler) (T1–S1);
- [iş envanteri](isler.md);
- [nesne haritası](nesne-haritasi.md);
- [değişmezler](degismezler.md);
- [gezinme modeli](gezinme-modeli.md), görsel kalite kapısı §8'de;
- [ADR-0023](../../decisions/ADR-0023-adalet-gorunurlugu.md);
- yürüyüş ölçümü: `local-artifacts/olcum/urun-temeli/bulgular.md`.

Sıralama ölçütleri:
1. **Ölçüt kazancı:** yürüyüşte tutmayan ölçütü tutar hâle getiriyor mu?
2. **İşin sıklığı:** iş envanterine göre.
3. **Şemaya bağımlılık:** veritabanı değişikliği gerektiren iş repo sahibini bekler, o yüzden ayrı hatta yürür.
4. **Küçük ve geri alınabilir adım:** ADR-0003; her satır tek başına yayına çıkabilir.

## 1. Şema gerektirmeyen ekran işleri (hemen başlayabilir)

| Sıra | İş | Ekran tipi | Ölçüt (bugün → hedef) | Bağımlılık | Büyüklük |
|---|---|---|---|---|---|
| **E1** | **Onaylar kuyruk olur.** Bildirim kaydında kişinin bu dönem görevleri durur, benzer olan üstte. "Tümü" yerinde açılır. Kişi adından kişi kaydına geçilir, geri dönülür. Peek kalkar | Kuyruk | T2: 5/80 görev ve 2 ekran değişimi → 80/80 görev ve 0 ekran değişimi | Paralel oturumun D bölümü (görev geçmişinin ortak ve sayfalı okuması) | Orta |
| **E2** | **Görevlendirme sırası.** Puan Tablosu'nun adı ve dili değişir. ADR-0023 sütunları gelir: paydan sapma, görev sayısı, son görev. Yazılı sıra kuralı durur. Yöneticiye ek sütunlar | Sıra | H1 2/3 → 3/3; D1 hayır → evet; Y8 dil uyumu | Eşit pay ilk sürümde dönem puanı ÷ aktif kişi sayısı; süre düzeltmesi Ş3 ile gelir | Küçük–orta |
| **E3** | **Tek kişi kaydı ve Personel rehberi.** Personel'de solda kişiler, sağda kayıt. Puan Tablosu, Onaylar ve görevden açılan kayıt bu kayıttır. Bütün görevler kaydın içinde. ADR-0022'nin yerine geçer | Rehber | T2, D2'nin kişi tarafı; "kişi kaydı dört biçimde" bulgusu → tek biçim | E1 ile aynı görev listesi parçası | Orta–büyük |
| **E3.5** | **Gezinme denetimi ve kuralı.** Önce bul, sonra toplu düzelt: koddaki bütün geçişler (ekran → kayıt/ekran, menü işleri dahil) rol bazında haritalanır; her geçiş tarayıcıda sınanır (kaynak yerinde kalıyor mu, dönüş bağlantısı var mı, dönünce seçim/kaydırma/arama korunuyor mu, kaç ekran değişiyor); kopukluklar iş envanteri sıklığına göre sıralanır. Tek spec ve biletler: gezinme kuralı (ADR; örn. "liste ekranında kayıt yerinde açılır, liste olmayan ekranda sayfa geçişi ve dönüş") ve yapılmış ekranlardaki (E1–E3, Görevler, Takvim) kopuklukların düzeltmesi. E4–E7 kendi spec'lerinde bu kurala uyar | Tüm ekran tipleri | "Kişi kaydı tek adres" ile doğan kopukluk: Görevlendirme sırası → kişi ve Personel → "Takvimini gör" kaynaktan koparıyor (Fatih, 2026-12-05) → 0 kopuk geçiş | E3'ün birleşmesi | Orta |
| **E3.6** | **Tasarım düzeni.** DESIGN.md tek güncel kural kitabı ve kalıp kataloğu; karar yazarken etki taraması; kalıp uygunluk testi, envanter ve skill kanıtıyla "bitti"; bilet ve brif şablonunda kalıp ve kanıt; düzeltme defteri. [Spec](../../specs/2026-12-06-e3-6-tasarim-duzeni.md) | Bütün ekran tipleri | DESIGN.md güncel olmayan satır 32 → 0; liste + kayıt masaüstü kap 4 → 1 + adlı istisna; tekrar eden düzeltme %72 → E4 sonunda < %30 | E3.5 bilet 10–12 (kabul sınavı) | Orta |
| **E3.7** | **Kapanmış işlerin sörveyi.** E3.6'ya kadar kapanmış ekranlar her durumda (açılış, kayıt açık, yığın, telefon, koyu) yeni düzene göre ölçülür; her bulgu yerine dağıtılır (E3.5, E4–E7 ya da E3.7); başka işin açmayacağı ekranlarda toplu düzeltme. [Spec](../../specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md) | Hepsi (sörvey) | Ölçülen durum 1 → 5; yeri dolu bulgu %100; E3.7 kapsamında bulgu → 0 | E3.5 kapanışı; ilk bileti açılış hâli ölçümü (E3.6'dan devir) | Orta |
| **E4** | **Görevler: liste ve kayıt sayfası.** Peek kalkar. Kayıt tam sayfada açılır ve "3 / 25" ile gezilir. Telefonda arama sayfanın üstünde durur. Açılış biçimi ADR-0029 tablosundan [Sörvey girdisi](../../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#e4-görevler) | Liste ve kayıt sayfası | A3 telefonda 3 → 0 dokunuş; kapanışta Fatih düzeltmelerinin tekrar oranı iki okurla yeniden ölçülür (uyum ve kappa raporlanır): %72 → hedef < %30, kabul < %40 ([düzeltme defteri](../../status/duzeltme-defteri.md) "E4 kapanışı") | E3'ün kişi bağlantısı; E3.6 | Orta |
| **E5** | **Takvim ve sekmeler.** Takvim açılışta gün gün çizelge gösterir, iki cihazda da. Yöneticinin telefonuna Takvim sekmesi gelir. Açılış biçimi ADR-0029 tablosundan [Sörvey girdisi](../../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#e5-takvim) | Takvim | A1 masaüstünde 2, telefonda yok → 1 dokunuş, ikisinde de | — | Küçük–orta |
| **E5.5** | **Form parçaları.** Tarayıcıya bırakılmış denetimler tek kalıba iner: tarih (6 yer), saat (4 yer: sınav ve haftalık program formlarında Başlangıç/Bitiş), sayı, açılır liste, arama, açılır bölüm, ipucu. Temsilci görüşmesi madde 4 ("program eklerken saat hatası", Fatih 2026-12-07): kişi saat alanına "2" gibi kısa yazıyor, alan bunu anlamıyordu; saat artık eklenebiliyor ama yazım sorunu kısmen duruyor. Saat kalıbı kısa yazımı ("2", "14", "1430", "14:30") anlamalı. [ADR-0036](../../decisions/ADR-0036-react-kural-skilleri.md) madde 4 | Hepsi (form) | Tarayıcıya bırakılmış denetim 33 → 0; DESIGN.md kataloğunda tarih ve saat kalıbı 0 → 1 | E6'dan önce | Orta |
| **E6** | **Görev penceresinde "kim uygun".** Kişi listesine o gün sınav ya da ders çakışması ve son görev tarihi eklenir. Gözetmen seçici ve "Uygun gözetmenleri ata" aynı ölçütü kullanır. Açılış biçimi ADR-0029 tablosundan Fatih kararları (2026-12-07, [temsilci görüşmesi](../../istisare/2026-12-07-sinan-gorusmesi/sozlesme.md) madde 19–20): görev başlığı baremden gelir, "Not ekleyin" nottur; süre serbest metin değil, yarım saat aralıklı listeden seçilir (0, 0,5, 1, 1,5 …) [Sörvey girdisi](../../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#e6-görev-penceresi-ve-gözetmen-seçimi) | Pencere | T1 0/10 satırda → 10/10 satırda; "üç yerde üç ölçüt" → tek ölçüt | Paralel oturumun B bölümü (aynı gün gözetmenliği tek yerde) | Orta |
| E7 | Gelen kutusu kuyruk biçiminde; Ayarlar tek grupta toplanır. Açılış biçimi ADR-0029 tablosundan [Sörvey girdisi](../../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#e7-gelen-kutusu-ve-ayarlar) | Kuyruk, Ayarlar | A2 korunur; seyrek işler toplanır | E1'in kuyruk parçası | Küçük |

E4 gezinme girdisi (E3.5-15, 2026-12-07). Görevler'in yan panelinde başka görev seçilince tarayıcı geçmişi büyümez. Bu davranışı `useRecordLink` içindeki `besideOwn` sağlar. E4 paneli kaldırdığında aynı test, yeni tasarımın seçim ve tarayıcı geri davranışını sınar. Dal yalnız çağıranı kalmadığı kanıtlandığında kaldırılır. [Kanıt](../../logbook/2026/2026-12-06-e3-5-gezinme-uygulama.md#2026-12-07--e35-15-yeniden-kabul)


## 2. Şema gerektiren işler (repo sahibiyle, ayrı hat)

| Sıra | İş | Ölçüt | Not |
|---|---|---|---|
| **Ş1** | **Değişiklik kaydı:** atayan, onaylayan, onay tarihi, puan değişikliği ayrı satırlarda | D2, S1 | Bugün onayda atayanın adı siliniyor. Başkan ve kurul sunumu için en değerli kayıt |
| **Ş2** | **Geri çevirme ile onaylanmama ayrı durum; neden bir seçenekten seçilir.** Temsilci telefondaki kabulü ve geri çevirmeyi kaydeder | T-17, ADR-0023 madde 5 | Durum bugün metin alanı. Neden için yeni alan gerekiyor |
| **Ş3** | **Yokluk:** Ar.Gör girer, takvimde görünür, eşit payı uzun yoklukta düzeltir; Yurtdışı Telafisi'ne bağlanır | A-8, T-16, eşit pay | Görünürlük ADR-0023'te |

Üç şema değişikliği repo sahibine tek bir pakette sunulur; böylece tek inceleme ve tek geçiş yapılır.

**E3.6 değişiklik bildirimi (2026-12-07):** Ş1–Ş3 yeni düzene göre gözden geçirildi, değişiklik yok: şema hattı ve kapsamı aynı. Ekran tarafı (Ş2'de neden seçimi, Ş3'te yokluğun takvimde görünmesi) spec'i yazılınca kalıbı DESIGN.md kataloğundan alır, Etki tablosu ([ADR-0032](../../decisions/ADR-0032-etki-taramasi.md)) ve kanıt kapısı ([ADR-0034](../../decisions/ADR-0034-kanit-kapisi.md)) taşır.

## 3. Hangi karar kayıtları değişecek

Her spec, değiştirdiği kararın yerine yeni bir ADR yazar:
- **E1 ve E4:** Peek paneli kalkar. ADR-0016 madde 2, ADR-0017 madde 2 ve ADR-0009 madde 5'in yerine geçer.
- **E3:** ADR-0022'nin yerine geçer.
- **E6:** ADR-0021 madde 1 genişler; sıraya göre dizilme ilkesi kalır.
- **E5:** takvim kartından "Aç" yerine tıkla kayıt açılır (ADR-0017 madde 4).
- **G3 ve G4** (DESIGN.md'deki Ar.Gör görünümü ve ret alanı) E2 ve Ş2 ile birlikte düzelir.

## 4. Her spec'in ortak kapısı

- **Kanıt kapısı** ([ADR-0034](../../decisions/ADR-0034-kanit-kapisi.md)), önce makine: kalıp uygunluk testi ve `bun run docs:check` çıktısı; envanter karşılaştırması ([runbook](../../runbooks/arayuz-envanteri.md)); 1440, 1280 ve 390 px ekran görüntüleri; skill listesi ([runbook](../../runbooks/skill-kaniti.md)); geçiş değiştiyse gezinme yürüyüşü ([runbook](../../runbooks/gezinme-yuruyusu.md)). Her bilet bunları "Kanıt" bölümünde taşır ([bilet şablonu](../../agents/issue-tracker.md)); alt ajan brifi [şablondan](../../agents/brif.md) yazılır.
- Görsel kalite kapısı (gezinme modeli §8): makine kapısı geçtikten sonra; bağımsız görsel inceleme ve Fatih'in gözü yalnız görünüşün kalitesine bakar.
- Yürüyüş betiği (`local-artifacts/olcum/urun-temeli/walk.mjs`) ilgili işte yeniden koşar. Ölçüt hedefe ulaşmadan iş bitmiş sayılmaz.
- AGENTS.md "Sonda" listesi: değişiklik günlüğü, logbook, belge kontrolü. Commit ve push Fatih'in.

## 5. Fatih'e sorular

Cevaplar bu belgeye ve bilete işlenir.

Cevaplar (Fatih, 2026-12-04):
- **S1, sıra:** evet. E1 → E2 → E3 → E4 → E5 → E6 → E7.
- **Ek (Fatih, 2026-12-05):** E3 ile E4 arasına E3.5 (gezinme denetimi ve kuralı) girer. Gerekçe: E4–E7'nin hepsi gezinmeye dokunuyor; kural bugünkü hâliyle kalırsa aynı kopukluğu dördü de üretir. Yöntem: önce bütün kopukluklar bulunur, sonra tek spec ve toplu bilet; tek tek yama yapılmaz.
- **Ek (2026-12-06):** E3.5 denetimi yapıldı: 42 geçiş, 35'i ölçüldü, 24'ü kopuk; üç kök neden. Fatih'in kararıyla kural [ADR-0029](../../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md): kayıt kaynak ekranda açılır, menü değişmez. Uygulama [E3.5 spec'i](../../specs/2026-12-06-e3-5-gezinme-kurali.md). E4–E7 spec'leri açılış biçimini ADR-0029 tablosundan alır.
- **Ek (2026-12-06, E3.6):** E3.5 ile E4 arasına E3.6 (tasarım düzeni) girer. Gerekçe: 82 düzeltmenin %72'si tekrar; aynı iş ekranlar arasında 4 ayrı kapla yapılıyor; E4–E7 bugünkü kaynaklardan yazılırsa aynı hatayı üretir. [İstişare](../../istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md).
- **Ek (2026-12-07, E3.7):** E3.6 ile E4 arasına E3.7 (kapanmış işlerin sörveyi) girer. Gerekçe: E3.6 yeni düzeni yalnız sonraki işlere uyguladı; kapanmış işler denetlenmedi (Görevlendirme sırası açılışta hâlâ farklı). E4'ün spec'i E3.7 sörveyinin Görevler girdisini bekler; E3.7 düzeltmeleri E4 ile dosya çakışması yoksa paralel. [İstişare](../../istisare/2026-12-07-kapanmis-isler-sorveyi/sozlesme.md).
- **Ek (Fatih, 2026-12-07, E5 öne):** E5 (Takvim) E4'ün önüne alınır; sıra E3.7 → E5 → E4 → E6 → E7. Gerekçe: temsilci görüşmesi takvimin yöneticideki işini değiştirdi (dağıtım panosu); temsilcinin ana çalışma yüzeyi takvim. [Temsilci görüşmesi §18](../../istisare/2026-12-07-sinan-gorusmesi/sozlesme.md). E4 istişaresi beklemede: [E4 sözleşmesi](../../istisare/2026-12-07-e4-gorevler/sozlesme.md).
- **Ek (Fatih, 2026-12-08, E5 sonrası sıra):** E5 kapanışı (kapı, değişiklik günlüğü, takvimin durum sözlüğü hatası) → toplu karar oturumu (kayıt nerede açılır: Takvim, Görevler, Gelen kutusu; bölme aç/kapa; ders kartı; ipucu görünüşü; E4 sözleşmesinin Q2 ve Q5'i) → Kabuk + Takvim ikinci tur (ilk bilet Next.js 16.2.11) → E4 → E5.5 → E6 → E7. Paralel: veri bakımı (Fizik 1, tam adlar, eski ders programı; E5 kapanışından sonra, dry-run önce), şema paketi Ş1–Ş6 (migration, kod ve staging denemesi bu oturumlarda; canlıya uygulama repo sahibinde; E6'dan önce canlıda). E4 ve E7 spec'leri karar oturumundan sonra yeniden okunur; görev düzenleme (açıklama, tarih, barem) E4 kapsamında; uygulayıcılar ve canlı veritabanı erişimi [ADR-0044](../../decisions/ADR-0044-canli-veritabani-erisimi-ve-uygulayici-dagilimi.md). [Envanter ve gerekçe](../../istisare/2026-12-08-takvim-ikinci-tur/envanter.md).
- **S2, şema işleri:** evet. Ş1, Ş2 ve Ş3 repo sahibine tek pakette, ayrı bir hatta sunulur.
- **S3, kurul sunumu:** bir tarih yok, yalnız bir ihtimal. Sıra değişmez.

## 6. Spec yazımı için (yeni oturum)

Her ekran işinin spec'i ayrı bir oturumda yazılabilir. Bağlam bu belgelerde duruyor; konuşmayı bilmek gerekmez.

**Oturumu başlatma.** Fatih yeni oturumda şunu yazar:

```
/mattpocock-skills:to-spec <Ex>: docs/design/urun-temeli/ekran-listesi.md
```

`<Ex>` yerine ekranın kodu yazılır, örneğin E2.

**Oturumun okuyacakları** (`docs/agents/domain.md` sırasıyla):
1. Bu belgede ilgili satır ve §3–4.
2. `gezinme-modeli.md`: ekran tipi, §2 kayıt tablosu, §3 gezinme kuralları, §8 görsel kalite kapısı.
3. `nesne-haritasi.md`: ilgili nesneler ve durumlar.
4. `degismezler.md`: değişmezler ve açılan karar.
5. PRODUCT.md'de ilgili ölçütler. Yürüyüşteki bugünkü değerler: `local-artifacts/olcum/urun-temeli/bulgular.md` (yerel).
6. İlgili ADR'ler ve `docs/agents/issue-tracker.md` (spec'e eklenecek bölümler).

**Spec'te mutlaka bulunacaklar:**
- ölçütün bugünkü değeri ve hedefi;
- etki alanı: aynı ekran tipindeki bütün ekranlar;
- "Skill sırası";
- dosya sahipliği;
- **etki taraması** ([ADR-0032](../../decisions/ADR-0032-etki-taramasi.md)): `## Etki` bölümünde beş satırlık tablo (ekran tipleri, kalıplar, ortak parçalar, değişen kararlar madde düzeyinde, DESIGN.md bölümleri); biçim [karar kaydı şablonunda](../../decisions/TEMPLATE.md). Değişecek ADR'ler bu tablodadır. `bun run docs:check` bölümü arar;
- yürüyüş betiğiyle yeniden ölçüm;
- **kalıp ve parça ([ADR-0033](../../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md) madde 2):** biçimin DESIGN.md "Kalıp kataloğu"nda karşılığı varsa spec kalıbı ve parçayı adıyla yazar; "açık bırakır" yolu yalnız karşılığı olmayan biçim içindir;
- **görsel biçim kuralı (ADR-0027), katalogda karşılığı olmayan biçim için:** spec, bir bilginin ekranda nasıl görüneceğini (grafik, çubuk, yerleşim, bileşen seçimi) iki yoldan biriyle yazar:
  - **açık bırakır:** ihtiyacı ve ölçütü yazar; "biçimi `impeccable` seçer, sayı görseli gerekiyorsa `dataviz` çizer, seçim ve gerekçe bilete yazılır" der;
  - **karar olarak yazar:** yalnız spec yazılmadan önce `impeccable` (`shape` ya da `critique`) ve gerekiyorsa `dataviz` çalıştıysa; çıta örnekleri kaynağından açılıp bakıldıysa; gerekçe ve elenen seçenekler spec'te duruyorsa.

**Sıra kuralı.** Bir sonraki ekranın spec'i, öncekinin uygulaması bitince yazılır. Uygulamadan öğrenilen spec'e girer.

**E4–E7 sörvey devri.** İşin satırındaki sörvey girdisini aç. Spec'te o işe atanmış her bulguyu kimliğiyle an ve her biri için tarayıcıda ya da testte sınanabilir bir kabul maddesi yaz. Bulgusu olmayan işte koşu bağlantısını ver. E4 spec'i devir provasını geçti: bağımsız okur ekran listesindeki bağlantıyla G03'ü yeniden üretti ve sınanabilir kabul maddesini yazdı ([Devir provası](../../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#devir-provası-e37-04)); E4 spec yazımı açık. Sörvey komutlarını ilgili dal veya worktree kökünden, yerel sunucu adresini ve çıktı yolunu `BASE`, `OLCUM_ARACLARI` ve `OLCUM_CIKTI` değişkenleriyle vererek koş. [E3.7 spec'i](../../specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md#implementation-decisions).

**İstisna:** E2 (Görevlendirme sırası) E1'e bağlı değil. Spec'i E1 ile aynı anda yazılabilir.
