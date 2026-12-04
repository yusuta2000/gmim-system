# E1: Onaylar kuyruğu

Durum: `ready-for-agent` · 2026-12-04 · Ekran listesinin ilk işi ([ekran-listesi.md](../design/urun-temeli/ekran-listesi.md)).

Bağlı belgeler:
- [gezinme modeli](../design/urun-temeli/gezinme-modeli.md): kuyruk tipi, §2 kayıt tablosu, §3 kurallar, §6 kişi–görev vakası, §8 görsel kalite kapısı;
- [nesne haritası](../design/urun-temeli/nesne-haritasi.md);
- [değişmezler](../design/urun-temeli/degismezler.md): A1 ve A3 açılıyor;
- PRODUCT.md ölçütü T2;
- yerel bilet takibi: `.scratch/e1-onaylar-kuyrugu/`.

## Problem Statement

Temsilci, Onaylar'da bir Ar.Gör'ün bildirimini onaylamadan önce "bu iş zaten girilmiş mi?" diye bakmak istiyor. Bugün bunu yapamıyor:
- **Bildirim kayboluyor.** Bildirimi yan panelde açıp kişinin adına basınca panel kişi önizlemesine dönüşüyor; bildirim ve Onayla düğmesi gözden kayboluyor.
- **Görevlerin çoğu görünmüyor.** Kişi önizlemesi son 5 görevi gösteriyor. Staging'deki örnek kişinin 80 görevinden 5'i görünüyor, yani %6.
- **Onayla yeniden aranıyor.** "Tüm görevleri gör" Görevler ekranına geçiyor. Onayla'ya dönmek için Onaylar'a geri gidip bildirimi yeniden bulmak gerekiyor.

Sonuç: mükerrer bildirimler onaylanıyor ve sonradan Düzeltme planında çift kayıt olarak çıkıyor. Yürüyüş ölçümünde T2 ölçütü tutmuyor: 3–4 tık, 2 ekran değişimi, 80 görevin 5'i.

## Solution

Onaylar bir **kuyruk** olur.
- **Masaüstü:** solda bildirim listesi (yaklaşık 400 px), sağda seçili bildirimin tam kaydı. Seçim değişince sağ taraf anında değişir. Liste hiç kaybolmaz.
- **Bildirim kaydının içinde:** kişinin bu dönemki görevleri listelenir. Bildirime **benzeyen** görevler en üstte ve işaretli durur.
  - İlk birkaç satır görünür. "Tümü (N)" aynı kaydın içinde açılır: arama ve sayfalar gelir, ekran değişmez.
  - Onayla ve Onaylama düğmeleri kaydın altında sabit kalır.
- **Kişi adına basınca** kişi kaydı açılır. Geri bağlantısı "‹ <Kişi> bildirimi" der. Dönünce aynı bildirim seçili kalır; girilen puan ve toplu seçim korunur.
- **Telefonda:** liste → bildirim kaydı tam sayfa → "‹ Onaylar" ile geri.
- **Toplu seçim ve toplu onay** bugünkü gibi listede kalır.
- **Daimi görev değişiklikleri** kuyruğun ayrı bir bölümünde kalır.

## User Stories

1. Temsilci olarak Onaylar'ı açınca bekleyen bildirimleri solda, ilkinin kaydını sağda görmek istiyorum; böylece tek tıkla çalışmaya başlarım.
2. Temsilci olarak listede bir bildirime basınca kaydının sağ tarafta anında değişmesini istiyorum; böylece listeden kopmadan sırayla ilerlerim.
3. Temsilci olarak bildirim kaydında kişinin bu dönemki görevlerini görmek istiyorum; böylece kişiye gitmeden mükerrer olup olmadığını anlarım.
4. Temsilci olarak bildirime benzeyen görevlerin en üstte ve işaretli olmasını istiyorum; böylece 80 görev arasında aramam gerekmez.
5. Temsilci olarak benzer görevin tarihini, barem adını, puanını ve durumunu görmek istiyorum; böylece gerçekten aynı iş mi karar verebilirim.
6. Temsilci olarak "Tümü (N)" ile kişinin bütün dönem görevlerini aynı kayıtta açmak istiyorum; böylece Onayla düğmesini kaybetmem.
7. Temsilci olarak açılan listede açıklamaya göre aramak istiyorum; böylece benzerlik kuralının kaçırdığı işi de bulurum.
8. Temsilci olarak açılan listede sayfalar arasında gezmek istiyorum; böylece 80'den fazla görevi olan kişide de sona ulaşırım.
9. Temsilci olarak listedeki bir göreve basınca o görevin kaydını açmak istiyorum; geri dönünce aynı bildirime dönmek istiyorum.
10. Temsilci olarak bildirimdeki kişi adına basınca kişi kaydına gitmek istiyorum; "‹ <Kişi> bildirimi" ile aynı bildirime dönmek istiyorum.
11. Temsilci olarak kişi kaydından dönünce satırda girdiğim puanın ve toplu seçimimin yerinde kalmasını istiyorum; böylece işimi baştan yapmam.
12. Temsilci olarak mükerrer bir bildirimi gerekçesiyle ("mükerrer") reddetmek istiyorum; böylece kayıtta neden yazılır. Geri çevirmeden ayrı durum Ş2'de.
13. Temsilci olarak Onayla ve Onaylama düğmelerinin uzun listede de görünür kalmasını istiyorum; böylece aşağı kaydırınca karar düğmesini aramam.
14. Temsilci olarak "puanı siz belirleyin" bildiriminde puanı kayıtta girmek istiyorum; böylece listeye dönmeden karar veririm.
15. Temsilci olarak listede birkaç bildirimi seçip toplu onaylamak istiyorum; bugünkü toplu onay kaybolmasın.
16. Temsilci olarak karar verince kuyruğun bir sonraki bildirimi seçmesini istiyorum; böylece sırayla ilerlerim.
17. Temsilci olarak bekleyen bildirim kalmayınca sağ tarafta "Onay bekleyen kayıt yok" görmek istiyorum.
18. Temsilci olarak daimi görev değişiklik isteklerini aynı kuyrukta ayrı bir bölümde görmek istiyorum.
19. Temsilci olarak telefonda listeden bildirime dokununca kaydın tam sayfa açılmasını istiyorum; "‹ Onaylar" ile aynı listeye dönmek istiyorum.
20. Temsilci olarak telefonda da kişinin dönem görevlerini ve benzerleri bildirim sayfasının içinde görmek istiyorum.
21. Temsilci olarak bildirim e-postasından ya da zil bildiriminden gelince Onaylar'da o bildirimin seçili açılmasını istiyorum (ADR-0020). Gelen kutusu kartı E7'de.
22. Temsilci olarak kişi, görev ya da sınav kaydından tarayıcının geri tuşuyla aynı bildirime dönmek istiyorum; liste içindeki seçimlerim geçmişi doldurmasın.
23. Dekan olarak DUİM'deki bir bildirimi açınca kişinin DUİM görevlerini görmek istiyorum; sorgu o bölümde kalsın.
24. Bölüm Başkanı olarak Onaylar'ı Temsilci gibi kullanabilmek istiyorum; yetkiler değişmesin.
25. Ar.Gör olarak başkasının görevlerini hiçbir uçtan görememek istiyorum; adres elle değiştirilse de (ADR-0002).
26. Temsilci olarak kendi bildirimimi de kuyrukta görmek istiyorum. Kendi bildirimini onaylama kuralı açık bir kapı, bu iş değiştirmiyor (CURRENT.md).
27. Temsilci olarak benzer görev bulunamadığında "Benzer görev yok" yazısını görmek istiyorum; boş bir alan görmek istemiyorum.
28. Temsilci olarak kişinin bu dönem hiç görevi yoksa bunu açıkça görmek istiyorum.

## Implementation Decisions

Dış göz incelemesinden (`local-artifacts/istisare/2026-12-04-e1-dis-goz.md`) sonra kesinleşti; madde başlarında bulgu numaraları var.

**Yerleşim (O9)**
- Tek kural: ≥ 1280 px genişlikte ve ince imleçte liste ve kayıt yan yana durur. Bunun altında ve dokunmatikte liste ile kayıt ayrı sayfalardır.
- Masaüstünde liste yaklaşık 400 px.
- Onaylar'da Peek paneli kalkar. Diğer ekranlarda E4'e kadar kalır.
- Tasarım sistemine iki yeni parça eklenir ve E3'te yeniden kullanılır:
  - **kuyruk yerleşimi:** liste ve kayıt bölmesi;
  - **ilişkili görev bölümü:** başlık, satırlar, "Tümü (N)", arama, sayfa.

  Kayıt düzeni, satır, metin rolleri ve durum gösterimi mevcut parçalardır.

**Adres ve geçmiş (O1, O2, D8)**
- Seçili bildirim `?kayit=task:<id>` parametresinde tutulur. Liste içinde seçim değişince adres **değiştirilir (replace)**; geçmişe adım eklenmez. Kişi, görev ya da sınav kaydına geçiş geçmişe **yeni adım ekler (push)**.
- Tarayıcının geri tuşu açılan kayıttan aynı bildirime döner; liste içindeki seçimleri tek tek geri almaz.
- Açılışta ilk bildirim seçili gösterilir, ama adrese yazılmaz. Telefonda liste açılır.
- `kayit` parametresi kaynağa dönüş yapısının adres tanıma ve kanonik adres kurallarına eklenir.
- Listede olmayan `kayit` iki durumda ele alınır:
  - **Bildirim işlenmişse:** sağda salt okunur kayıt ve "Bu bildirim işlendi" notu çıkar; karar çubuğu çıkmaz.
  - **Kayıt hiç yoksa ya da başka bölümdeyse:** adres değiştirilerek ilk bildirime geçilir.
- Bölüm değişince `kayit` silinir.

**Karar ve toplu seçim (Y1, O2)**
- Kaydın altındaki yapışkan karar çubuğu **yalnız açık bildirimi** karara bağlar. Bugünkü tekli karar yolu kullanılır.
- Toplu eylem çubuğu yalnız onay kutusu seçiliyken çıkar ve masaüstünde **listenin altında** durur, kaydın içinde değil.
- Puanın tek kaynağı satırdaki taslaktır. Karar çubuğu aynı taslağı okur ve düzenler: tek etiket, tek değer.
- Toplu seçimdeki bir bildirim tek başına karara bağlanınca seçimden düşer.
- Karardan sonra listede aynı sıradaki bir sonraki bildirim seçilir; o yoksa bir önceki. Bekleyen kalmazsa "Onay bekleyen kayıt yok" yazar.
- Bildirim başkası tarafından işlenmişse (409, iki Temsilci aynı anda çalışabiliyor) hata çubukta görünür ve liste yenilenir.

**Ad ve durum (O11)**
- Düğme adları bugünkü gibi kalır: "Onayla" ve "Reddet". Gerekçe penceresi de bugünkü gibi kalır.
- Durum `rejected` olarak yazılır. Kayıtta gerekçe notu durur. Arayüz bunu "geri çevirme"den ayırt edemez; ayrım Ş2'de gelir.
- Bu iş mükerrer bildirimleri `rejected` olarak yazdığı için, Ş2 gelene kadar ret sayıları mükerrerleri de içerir.

**Kişinin dönem görevleri: uç sözleşmesi (O3, O4, O5, Y2)**
- Görev geçmişi ucu iki parametre alır:
  - `donem=acik`: kişinin dönem görevleri;
  - `benzer=<görev kimliği>`: o bildirime benzeyenler önce.
- Yanıttaki her satırda `benzer: boolean` alanı olur. `total`, bildirimin kendisini saymaz.
- **Bildirim görevi** geçmişin bugünkü kapsamıyla okunur: Ar.Gör yalnız kendi görevini okur, bölüm kaydın bölümüdür. Bildirim bu kapsamın dışındaysa ya da kişisi `assistantId` ile eşleşmiyorsa uç 404 döner ve hiçbir sıralama yapmaz.
- **Dönem aralığı:** başlangıç, açık dönemin başlangıcı ile bildirim tarihinden 30 gün öncesinin erken olanıdır. Böylece geçen dönemin işini geç bildiren kişinin mükerreri gizlenmez. Bitiş bugündür. Karşılaştırma İstanbul takvim gününe göre yapılır. Açık dönem yoksa başlangıç bildirim tarihinden 30 gün öncesidir. Başlık bu durumda "<Kişi>'nin son görevleri" olur, "bu dönem" yazmaz.
- **Sıralama ve sayfalama** tek bir saf fonksiyondur. Sunucu kişinin aralıktaki görevlerini çeker (bir kişide dönemde 150'nin altında görev var), benzerleri önce koyar, sonra tarihe göre en yeni önce dizer, sonra sayfalar.
- **Benzerlik kuralı.** Normalleştirme: `toLocaleLowerCase('tr')`, aksanlar katlanır, noktalama atılır, en az 3 harfli sözcükler alınır. Bir görev şu koşullardan biri tutarsa benzerdir:
  - (a) bildirimin normalleşmiş sözcüklerinin en az yarısı görevin açıklamasında geçer;
  - (b) iki görevin baremi aynıdır, barem boş değildir ve tarih farkı en çok 3 gündür.

  Örnekler (testin örnek verisi):

  | Bildirim | Görev | Benzer mi | Neden |
  |---|---|---|---|
  | "Malzeme dersi asistesi" | "Malzeme dersi asistesi" | evet | (a) 3/3 |
  | "Malzeme dersi asistesi" | "MALZEME Dersi Asisteliği" | evet | (a) 2/3: "malzeme" ve "dersi" geçiyor, "asistesi" geçmiyor |
  | "İTÜ tanıtım günü" | "itu tanitim gunu (Maslak)" | evet | (a) aksan katlanınca 3/3 |
  | "Toplantı tutanağı" | "Bölüm toplantısı" | hayır | (a) 0/2 |
  | baremsiz bildirim | baremsiz görev, 1 gün arayla | hayır | boş barem eşleşmez |
  | Gözetmenlik, 10 Ara | Gözetmenlik, 13 Ara | evet | (b) |
  | Gözetmenlik, 10 Ara | Gözetmenlik, 14 Ara | hayır | 4 gün |

- **İlk görünüm:** benzerlerin hepsi ve onlara ek olarak en yeni görevlerden toplam 5 satıra kadar gösterilir. 5'ten fazla benzer varsa ilk 5 benzer gösterilir, altında "N benzer daha" yazar.

**Kayıttan çıkan bağlantılar (O12, O8)**
- Kişi, görev ve sınav bağlantıları kayıt sayfasına gider. Geri bağlantısı "‹ <Kişi> bildirimi" yazar.
- "Tümü" açık mı, sayfa, arama: bunlar adreste tutulur (`?gorevler=ac&sayfa=2&ara=...`). Dönüşte aynen gelir.

**Girişler (O7)**
- Zil bildirimi ve e-posta bağlantısı Onaylar'ı `kayit` ile açar. Zil panelinin "kaydı açar" denetimi yeni parametreyi de tanır.
- **Gelen kutusundaki onay kartı bu işin kapsamı dışında**; bugünkü gibi kalır (E7).

**Kayıt ve karar dosyaları (D5)**
- ADR-0024, "Onaylar kuyruk tipi", kuyruk yerleşimi bileti içinde yazılır, kararla birlikte. ADR-0016 madde 2, ADR-0017 madde 2 ve ADR-0009 madde 5, Onaylar için onun yerine geçer.
- DESIGN.md'de güncellenecek bölümler: Onaylar, tek odak, Peek, kayıt tablosu. Bir de değişiklik günlüğü kaydı yazılır.
- Şema değişikliği yok.

## Testing Decisions

İyi test, dışarıdan görülen davranışı sınar: ekranda ne görünüyor, hangi adres, uç ne döndürüyor. İç durumu ya da sınıf adlarını sınamaz.

**Sınama sınırları:**
1. **Onaylar ekranı**, sahte API ile. Örnek: `approvals-screen.characterization.test.tsx`. Bugün Peek'i sınayan testler yeni yapıya uyarlanır; satır 88'deki sınav testi buna dahil.
2. **Sıralama ve sayfalama fonksiyonu** (Y2), doğrudan tablo testleriyle: yukarıdaki örnekler, 4. sayfadaki benzerin başa gelmesi, bildirimin dışarıda kalması.

   Uç testleri yalnız sözleşmeyi ve yetkiyi sınar:
   - parametreler;
   - 404;
   - Ar.Gör başkasının görev kimliğiyle istek atıyor;
   - diğer bölümdeki Temsilci;
   - farklı kişinin kimliği;
   - Dekan için bölüm.

   Örnek: `task-routes.test.ts`, `visibility-matrix.test.ts`.

**Görsel kalite kapısı (O10)**
- Her arayüz biletinde, eklenen satırlarda yazı boyutu, ağırlık ya da renk elle verilmez. Bunlar yalnız metin rolleri, durum ve tasarım sistemi parçalarıyla gelir; kod taramasıyla denetlenir.
- **Kabul ölçümü (Y3, Y4):**
  - **"Önce" ölçümü** ilk bilette, kod değişmeden alınır: improve-ui ölçümü ve görüntüler. Kapsam: Onaylar, Görevler, Personel; masaüstü ve telefon.
  - **T-5 betiği yeni yapıya göre yeniden yazılır.** Payda, kişinin dönem aralığındaki görev sayısıdır. "Ulaşılabilir", "Tümü"nden sayfa sayfa erişilebilen demektir.
  - **Hedefler:** 0 ekran değişimi; dönem görevlerinin tamamına ulaşılıyor; karar çubuğu her adımda görünür; bağlam kaybı 0.
- Bağımsız görsel inceleme işi yapmamış bir alt ajanla yapılır. Modeli ve eforu Fatih'e önceden yazılır. Son söz Fatih'in gözü.

## Out of Scope

- Görevler, Personel ve Takvim'deki Peek: E3 ve E4.
- Kişi kaydının yeniden tasarımı: E3.
- Gelen kutusundaki onay kartı: E7.
- Geri çevirme ile onaylanmamanın ayrı durumları: Ş2. Bu yüzden ret sayıları Ş2'ye kadar mükerrerleri içerir.
- Değişiklik kaydı: Ş1.
- Temsilcinin kendi bildirimini onaylama kuralı.
- Otomatik mükerrer engeli; karar Temsilci'de kalır.
- PostgreSQL yarış testi: araç yok, Fatih'in kararı.

## Further Notes

- **Bağımlılık:** Codex oturumunun D (görev geçmişi) ve E (kaynağa dönüş) bölümleri doğrulandı (`docs/logbook/2026/2026-12-04-mimari-inceleme.md`). İlk bilette yerel olarak commit'lenir.
- **Etki alanı (D4):**
  - Onaylar, masaüstü ve telefon;
  - zil bildirim bağlantısı ve paneli, testleriyle;
  - bağlantılı adın Onaylar'a özel kişi kolu;
  - Onaylar yardım metni;
  - rota ön yüklemesi;
  - kişi kaydının geri bağlantısı;
  - görev geçmişi ucunu kullanan Görevler ve kişi özeti; yeni parametreler verilmeyince bugünkü gibi çalışmalılar;
  - DESIGN.md'de Peek, Onaylar, tek odak ve kayıt tablosu satırları.
- **Dosya sahipliği:** Onaylar ekranı ve sorguları; görev geçmişi okuması ve ucu; kaynağa dönüş yapısı; tasarım sistemine eklenecek iki parça; bildirim bağlantısı ve paneli. Kişi kaydına yalnız geri bağlantı metni için dokunulur.
- **Skill sırası (D3):** `tdd` → `codebase-design` (sıralama fonksiyonu ve parçaların yeri) → `impeccable` (kuyruk yerleşimi) → `modern-web-guidance` (yapışkan çubuk, kaydırma) → `ui-sdk` (odak ve klavye) → `domain-modeling` (ADR-0024, "kuyruk" ve "benzer" terimleri) → `improve-ui doğrula` → `code-review`.
- **Sınama sınırları:** to-spec bu sınırların kullanıcıya teyit ettirilmesini istiyor. Fatih'e inceleme raporuyla birlikte gösterildi.
