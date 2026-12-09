# İTÜ DF Ar.Gör Portalı sözlüğü

Portalda sınav, görev ve puan kayıtları için kullanılan terimler.

_Sektör adı_ satırı terimin sektördeki İngilizce karşılığıdır: dış skill'ler, örnek kitaplıkları ve ajanlarla aynı şeyi konuşmak için. Arayüz metninde ve belgelerde Türkçe terim kullanılır.

## Roller

**Ar.Gör**

Bölümün araştırma görevlisi. Angarya işleri yapar, her iş barem puanı getirir ve görevlendirme sırasında yer alır.
_Sektör adı_: research assistant (RA)

**Temsilci**

Ar.Gör'lerden biri; kendi işlerini yapıp puan almaya devam eder, ayrıca bölümdeki görevleri dağıtır ve bildirimleri onaylar. Temsilcilik işi puan getirmez.
_Avoid_: admin, yönetici (yönetici Temsilci, Bölüm Başkanı ve Dekan'ın üçü birden)
_Sektör adı_: yok (yerel kavram)

**Bölüm Başkanı**

Dağıtımı denetleyen kişi: kimin ne aldığını ve puanların nereden geldiğini izler. Görevlendirme sırasında yer almaz.
_Sektör adı_: department head (department chair)

**Dekan**

İki bölümün dağıtımını denetleyen kişi. Görevlendirme sırasında yer almaz.
_Sektör adı_: dean

## Nesneler

**Kişi**

Ar.Gör ya da Temsilci; Bölüm Başkanı ve Dekan da kişidir ama görevlendirme sırasında yer almaz. Puan özeti, sıra ve eşit pay kişinin dönemdeki görünümüdür, ayrı nesne değildir.
_Sektör adı_: person (member)

**Görev**

Puan getiren tek iş. Bildirilen, atanan ve gözetmenlik hep görevdir; yalnız durumu farklıdır. Gözetmenlik, sınava bağlı bir görev türüdür: puanı sınavın yerine, gününe ve saatine göre gözetmenlik bareminden gelir.
_Avoid_: talep (görevin *bildirildi* durumudur, ayrı nesne değil)
_Sektör adı_: task (Linear'da issue)

**Sınav**

Gözetmen isteyen sınav; bir şubenin sınavı. Kendi tarihi, saati, sınıfı, öğretim üyesi ve gerekli gözetmen sayısı vardır.
_Sektör adı_: exam

**Şube**

Aynı dersin ayrı bir grubu. Bir ders üç-beş şubeye açılabilir; şubelerin hocası aynı ya da farklı olur, sınavları aynı gün aynı ya da farklı saatte, farklı sınıfta ve farklı sayıda gözetmenle yapılır. Her şubenin sınavı ayrı bir Sınav'dır; bir dersin bir sınavı olması o derse yeni sınav kurmayı kapatmaz.
_Avoid_: grup, bölüm (Bölüm GMİM/DUİM'dir)
_Sektör adı_: section

**Barem**

Bir iş türünün puanı. Herkes okur; görev kaydında adıyla görünür.
_Sektör adı_: yok (yerel kavram)

**Dönem**

Puanın sayıldığı aralık. Eşit pay dönem başına hesaplanır.
_Sektör adı_: academic term (period)

**Ders programı**

Kişinin her hafta tekrarlanan dolu saatleri. Atama anında yoklukla birlikte "uygun değil" nedenidir.
_Sektör adı_: weekly timetable (class schedule)

**Daimi görev**

Kişinin süregelen görevi: komisyon, temsilcilik. Puan getirmez; değişiklik isteği onun *bekliyor* durumudur.
_Sektör adı_: yok (yerel kavram)

**Duyuru**

Bölüme giden yazı ve yorumları.
_Sektör adı_: announcement

## Adalet

**Görevlendirme sırası**

Bir sonraki görevin kime verileceğini gösteren sıra. Puanı en düşük kişi başta durur ve yeni görev ilk ona verilir; en çok çalışan sondadır. Başarı sıralaması değildir: başta olmak "en az iş almış" demektir.
_Avoid_: sıralama, "1. sıra", rank, "sıranın arkasına almak" (ters anlaşılır: sonda olmak daha az görev demektir)
_Sektör adı_: fair rotation (puanı en düşük olan önce)

**Adalet ölçüsü**

Dağıtımın adil olup olmadığına dönem puanıyla bakılır. Zor işler baremde daha çok puan getirdiği için ayrıca sayılmaz; görev sayısı yanında destek bilgidir.
_Avoid_: iş yükü (belirsiz), görev sayısı (tek başına)
_Sektör adı_: workload balancing; Türkçe metinde "iş yükü" denmez

**Eşit pay**

Bir kişiye dönemde düşmesi gereken puan: bölümün dönem puanının, kişinin dönemde bulunduğu süreye göre bölünmüş payı. Kişinin **adalet ölçüsü** bu paydan sapmasıdır.
İlk sürümde süre henüz hesaba katılmaz: eşit pay, sırada yer alan kişilerin toplam puanı ÷ kişi sayısıdır; sapma da toplam puandan okunur (ADR-0025).
_Sektör adı_: yok (yerel kavram)

**Yokluk**

Kişinin bölümde olmadığı zaman: tarih ve saat aralığı, yer ve neden. Yöneticiler görür; kısa yokluk **eşit payı** değiştirmez, uzun yokluk (Yurtdışı Telafisi kuralı) değiştirir.
_Avoid_: izin (resmî izinle karışır), müsait değil, okul dışı
_Sektör adı_: absence (time off, out of office)

## Gözetmenlik

**Gözetmen ataması**

Bir kişinin belirli bir sınavda gözetmen olarak görevlendirilmesi.
_Sektör adı_: proctor assignment (UK: invigilator)

**Sınava bağlı görev**

Portalın bir **gözetmen ataması** için oluşturduğu ve o sınavla ilişkilendirdiği görev. Takvimde sınavın içinde görünür.
_Sektör adı_: linked task (task linked to an exam)

**Eski gözetmen ataması**

Karşılığında bir **sınava bağlı görev** kaydı bulunmayan eski **gözetmen ataması**. Sınav kaydında ve kişi özetinde kabul edilmiş görünür.
_Sektör adı_: legacy record

**Barem teklifi**

Sınav bilgisi değiştiğinde temsilciye sunulan öneri. Yeni baremi, etkilenen **sınava bağlı görevleri** ve puan etkisini gösterir. Temsilci onaylarsa uygulanır.
_Sektör adı_: proposed change (suggestion awaiting approval)

**Gözetmen uygunluğu**

Bir kişinin belirli bir sınava göre durumu. O saatteki ders veya gözetmenlik çakışmasını ve aynı gündeki diğer gözetmenlikleri kapsar.
_Sektör adı_: availability check (conflict detection)

**Düzeltme planı**

Raporlar’da geçmiş gözetmenlik kayıtları için sunulan öneriler. Her öneri ilgili görevi, çift kayıt veya barem sorununu ve düzeltmenin puan etkisini gösterir.
_Sektör adı_: data remediation suggestions

## Görevler

**Görev geçmişi**

Bir kişinin portalda kayıtlı ve bakan kişinin görmeye yetkili olduğu görevler. Açıklama, barem, tarih ve duruma göre aranabilir.
_Sektör adı_: task history (searchable activity list)

**Bildirim (görev)**

Ar.Gör'ün yaptığı bir işi portala girmesi. Görev, Temsilci onaylayana kadar *bildirildi* durumunda bekler.
_Avoid_: talep (ayrı bir şey gibi okunur), kayıt bildir (düğme adı)
_Sektör adı_: self-report

**Görev atama**

Temsilcinin bir görevi bir kişiye vermesi; kişinin yanıtı beklenir ya da kişi kabul ettiyse puan hemen eklenir. Sınav gözetmenliği de bir görevdir ve aynı yolla atanır.
_Avoid_: görev ekle, sınav ekle (atamanın adı değil)
_Sektör adı_: task assignment

**Görev penceresi**

Görev atamanın ve görev bildiriminin yapıldığı tek pencere. Türe (görev, sınav gözetmenliği) ve role (Temsilci, Ar.Gör) göre alanları değişir.
_Avoid_: Yeni görev ekranı, gözetmen ekle penceresi (ayrı yol değil)
_Sektör adı_: form dialog, create dialog

**Geri çevirme**

Kişinin kendisine sorulan ya da atanan işi almaması. Portalda ya da telefonda olabilir; telefondakini Temsilci kaydeder. Bir nedenle birlikte tutulur ve kişinin ret oranına sayılır.
_Avoid_: ret (tek başına; onaylanmamayla karışır)
_Sektör adı_: decline

**Onaylanmama**

Temsilci'nin bir bildirimi kabul etmemesi, örneğin mükerrer olduğu için. Geri çevirme değildir; kişinin ret oranına sayılmaz.
_Sektör adı_: reject (approval rejected)

**Benzer görev**

Bir bildirime göre, aynı kişinin aynı dönemdeki görevlerinden aynı işi anlatıyor olabilecek olan: açıklaması bildirimle büyük ölçüde örtüşür ya da aynı baremle birkaç gün arayla yapılmıştır. Mükerrer olabileceğinin işaretidir; mükerrer olup olmadığına Temsilci karar verir.
_Avoid_: mükerrer (karar verilmeden önce), kopya, eşleşen
_Sektör adı_: possible duplicate (duplicate detection)

## Arayüz

**Puan özeti**

Kişinin kayıtlı toplam puanı ve görevlendirme sırası. Hesap’ta ve kişi kaydında aynı biçimde gösterilir.
_Sektör adı_: yok (yerel kavram)

**Özellik seçicisi**

Görev penceresinde kişi, barem ve iş türü için açılan liste. Düğmenin hemen altında açılır, telefonda alttan tam genişlik çıkar; uzun listede arama kutusu vardır.
_Sektör adı_: combobox (kişi için people picker)

**Barem seçimi**

Görevin puanının nereden geldiğini söyleyen tek seçim: bir barem, "Barem dışı" (puan elle yazılır) ya da kayıt bildirirken "Puanı temsilci belirlesin". Seçim yapılmadan görev gönderilmez.
_Sektör adı_: category picker (select field)

**Döküm toplamı**

Onaylı görevlerin sayısı ve puan toplamı. Kayıtlı toplam puandan farklı olabilir.
_Sektör adı_: yok (yerel kavram); genel: approved total

**Metin rolü**

Bir yazının ekrandaki görevi (sayfa başlığı, satır başlığı, gövde, meta, bölüm adı, alan etiketi). Rol yazının boyutunu, kalınlığını ve koyuluğunu birlikte belirler.
_Sektör adı_: text style (typography role)

**Koyuluk basamağı**

Metnin üç tonundan biri: başlık en koyu, gövde bir ton açık, meta ve etiket gri. Göz önce başlığa, sonra gövdeye gider.
_Sektör adı_: text emphasis levels (primary, secondary, tertiary text)

**Alan**

Formdaki tek bir giriş: etiketi, isteğe bağlı ipucu, kutusu ve hata mesajı birlikte.
_Sektör adı_: form field

**Durum gösterimi**

Bir işin durumunun ("bekliyor", "onaylandı", "reddedildi") ekranda gösterilişi. İşlem bekleyen durum kutulu etiketle, biten durum renkli yazıyla gösterilir; renk her zaman durum adıyla birliktedir.
_Sektör adı_: status indicator

**Okuma genişliği**

Paragraf, form ve odak kartının en fazla uzanabildiği genişlik. Listeler, tablolar ve takvim bundan bağımsız olarak panelin tamamını kullanır.
_Sektör adı_: measure (maximum line length)

**Pencere**

Ekranın ortasında açılan, kapanana kadar arkadaki ekranı kilitleyen kutu. Tek bir işi bitirmek içindir; kayıt açmaz.
_Avoid_: modal, popup (Türkçe metinde)
_Sektör adı_: modal dialog

**Bölme**

Ekranın kenarında açılan, arkadaki ekranı kilitlemeyen alan; kaynak ekran görünür kalır.
_Avoid_: çekmece, panel (tek başına)
_Sektör adı_: side panel, side sheet

**Alttan sayfa**

Telefonda pencerenin ve seçicinin alttan tam genişlik açılan biçimi.
_Sektör adı_: bottom sheet

**Kuyruk**

Karar bekleyen kayıtların tek tek bitirildiği ekran: solda kayıtların listesi, yanında seçili kaydın tamamı. Seçim değişince yalnız kayıt değişir, liste yerinde kalır. Onaylar bir kuyruktur.
_Avoid_: gelen kutusu (Ar.Gör'ün kendi ekranı), panel, önizleme
_Sektör adı_: triage queue; master-detail (list-detail) layout

**Peek**

Masaüstünde bir kayda tıklanınca sağda yüzen kayıt kabı. Sayfayı itmez, listenin üstüne biner; telefonda aynı kayıt tam sayfa açılır. Hedef kap değildir: yalnız adlı istisna olarak, kendi ekran işine kadar yaşar.
_Avoid_: önizleme paneli, yan panel, önizleme (önizleme kartı ayrı bir şeydir: adın üzerine gelince açılan küçük kart)
_Sektör adı_: peek, side peek

**Kişi kaydı**

Bir kişinin tek kaydı: puanı ve sırası, eşit paya göre durumu, barem dökümü, bu dönemin görevleri, yaklaşan gözetmenlikleri, daimi görevleri ve iletişimi. Nereden açılırsa açılsın aynı yerdedir ve aynı içeriktir; okuyan kişinin yetkisi neyin görüneceğini süzer. Kayıttaki bir görev ayrı bir sayfada açılır, geri dönüş aynı kişiye ve aynı görünüme olur.
_Avoid_: profil, kişi önizlemesi
_Sektör adı_: record detail view (detail page)

**Rehber**

Personel ekranı: yöneticinin kişileri bulup kayıtlarını incelediği yer. Geniş ekranda solda kişiler, sağda seçili kişinin kaydı; telefonda liste ve kayıt ayrı sayfalar.
_Avoid_: personel listesi (yalnız sol bölme)
_Sektör adı_: people directory (master-detail)

**Kaynak ekran**

Bir kaydın açıldığı ekran. Kayıt bu ekranın içinde açılır, menüde bu ekran seçili kalır; geri yolu kaynak ekranın adını taşır ve oraya, bırakılan seçim ve kaydırmayla döner.
_Avoid_: önceki sayfa, geri sayfası
_Sektör adı_: origin view (back target)

**Açık kayıt**

Kaynak ekranın içinde açık duran kayıt. Ekranın kendi seçiminden ayrı durur ve adreste taşınır; geri, ileri, yeniden yükleme ve paylaşılan bağlantı aynı ekranı aynı kayıtla açar.
_Avoid_: peek, önizleme (Peek kayıt kaplarından yalnız biri)
_Sektör adı_: URL-synced selection (deep-linkable open record)

**Yığın**

Bir kapta kayıttan kayda geçişlerin sırası. Açık kayıttaki bir ada, göreve ya da sınava basınca yeni kayıt aynı kapta, öncekinin üstünde açılır; başında önceki kaydın adı durur. Esc ve kapat bir basamak geri gider; yığında zaten olan bir kayda basmak yığını o basamağa kısaltır.
_Avoid_: zincir, chain
_Sektör adı_: navigation stack (drill-down)

**Kopuk geçiş**

Bir kayda ya da ekrana geçişte kaynak ekranın kaybolması: menü başka ekrana geçer, geri yolu yoktur ya da kaynağa değil başka bir listeye döner, dönünce seçim, kaydırma ya da odak yerinde değildir.
_Avoid_: kırık bağlantı (adres çalışıyor olabilir)
_Sektör adı_: lost navigation context

**Kayıt başı eylemleri**

Peek'in ya da kayıt sayfasının başında, kapatma düğmesinin yanında duran düzenle düğmesi ve "•••" menüsü. Silme her zaman bu menüdedir.
_Sektör adı_: record header actions (edit button, overflow menu)

**Masaüstü katmanı**

Peek, açılır menü ve önizleme kartı gibi yalnız geniş ekranda ve fareyle açılan yüzeyler. Dokunmatik geniş ekranda bunların yerine telefon biçimi (tam sayfa ya da alttan sayfa) kullanılır.
_Sektör adı_: yok (yerel kavram); içindekiler: popover, hover card, dropdown menu

**Tema seçimi**

Kişinin görünüm tercihi: Sistem (cihazın açık/koyu ayarını izler, varsayılan), Açık ya da Koyu. Hesap menüsünde ve Hesap ekranında seçilir, o cihazda hatırlanır.
_Sektör adı_: theme switcher (system, light, dark)

**Koyu katman sırası**

Koyu temada yüzeylerin açıklık sırası: çerçeve (kenar çubuğu) en koyu, ana panel bir ton açık, kart ve yüzen katman bir ton daha açık, üzerine gelme ve çizgiler onların üstünde. Açık temadaki "panel öne çıkar" duygusunu koyuda da korur.
_Sektör adı_: surface elevation (dark mode)

**Seçili zemin**

Seçili gezinme öğesinin, seçili liste satırının ve takvimde açık kaydın iş kutusunun zemini. Çizgi renginden ayrı bir roldür; çizgiler değişince seçim değişmez. Takvimde seçili gün sütununda kullanılmaz.
_Sektör adı_: selected state (selected row or item background)

**Kişi × gün çizelgesi**

Yöneticinin Bölüm takviminde satırlarda görevlendirme sırasındaki kişileri, sütunlarda gün ya da saatleri gösteren çizelge. Her hücrede o kişinin o zamandaki işleri ya da boş saat ekleme düğmesi yer alır.
_Avoid_: personel takvimi, matris
_Sektör adı_: roster view (resource calendar, people × day grid)

**Gün paneli**

Bölüm takviminde seçili günün işlerini ve görevlendirme sırasındaki kişilerin o günkü durumunu gösteren bölme. Geniş ekranda çizelgenin sağında, telefonda gün şeridinin altında durur.
_Sektör adı_: day agenda panel (side panel)

**Seçili gün rozeti**

Takvim başlığında seçili günün numarasını dolu daire içinde gösteren işaret. Sütun boyanmaz; bugün işaretiyle birlikte görünebilir.
_Sektör adı_: selected-day indicator (date badge)

**Devam parçası**

Bölüm · Gün görünümünde birden çok saate yayılan bir işin sonraki saat hücrelerinde adsız, aynı tür renginde ve aradaki çizgiyi kapatarak görünen parçası.
_Sektör adı_: continuation segment (event spanning time slots)

**Ekran tipi**

Bir ekranın bağlı olduğu tip (Kuyruk, Rehber, Sıra, Takvim, Liste ve kayıt sayfası, Ayarlar). Kaydın kabı, geri yolu ve adresi tipten gelir; ekran bunları kendisi seçmez.
_Sektör adı_: page template (screen archetype)

**Kayıt kabı**

Bir kaydın içinde açıldığı yüzey: tam sayfa, sağ bölme ya da alttan sayfa.
_Sektör adı_: yok (yerel kavram); kipleri: full page, side panel, bottom sheet

**Liste ve kayıt sayfası**

Çok satırı süzmek, aramak ve sırayla gezmek için ekran tipi (Görevler, Duyurular). Kayıt tam sayfa açılır.
_Sektör adı_: list-detail pages (index and detail pages)

**Tam sayfa kayıt**

Kaydın kendi sayfasında açılması. Telefonda ve eşik altında her ekranda, masaüstünde liste ve ayarlar tipinde böyledir.
_Sektör adı_: full-page detail view

**Liste satırı**

Bir kaydı listede tanımak ve açmak için satır: başlık, meta satırı, sağda tek değer.
_Sektör adı_: list row (list item)

**Sıra satırı**

Kişileri eşit paya göre karşılaştıran satır: sıra, ad, puan, paydan sapma, görev sayısı. Sayı sütunları taşıdığı için liste satırı değildir.
_Sektör adı_: table row (comparison table)

**Sıra şeridi**

Sıradaki 3–5 kişiyi sıra numarası, ad ve puanla gösteren şerit.
_Sektör adı_: yok (yerel kavram)

**Bağlantılı ad**

Kişi, görev, sınav, duyuru ve barem adının kayda bağlantı olması. Görme yetkisi olmayan kayıt düz metin kalır.
_Sektör adı_: entity link (mention link)

**Önizleme kartı**

Masaüstünde bağlantılı adın üzerine gelince açılan küçük kart; tam bilgi değil, tamamlayıcı bilgi taşır.
_Sektör adı_: hover card

**Açılır menü**

Satırdaki ya da sayfa başındaki ikincil işlemlerin menüsü.
_Sektör adı_: dropdown menu (menu button)

**Sayfa başı**

Liste ekranının başında nerede olunduğunu söyleyen ve ekranın ana işini başlatan satır.
_Sektör adı_: page header

**Kayıt başı**

Açık kaydın ne olduğunu, nereden gelindiğini ve geri dönüşü gösteren baş satırı.
_Sektör adı_: record header (detail header)

**Bölüm başı**

Bir ekranı ya da kaydı anlamlı parçalara bölen küçük başlık.
_Sektör adı_: section header (section label)

**Odak kartı**

Gelen kutusunun en üstünde, bekleyen en acil işi tek bakışta gösteren ve yanıtlatan kart. Ekranda tek odak vardır.
_Sektör adı_: yok (yerel kavram); yakın: callout card

**Olay kartı**

Takvimdeki bir olayın özetini gösteren ve kayda geçiren kart (masaüstü).
_Sektör adı_: event popover

**Boş durum**

Bir listede ya da bölümde henüz bir şey olmadığını söyleyen satır.
_Sektör adı_: empty state

**Bulunamadı**

Açılan kaydın bulunamadığını söyleyen durum.
_Sektör adı_: not-found state

**İskelet ve hata bloğu**

Yüklenirken ekranın şeklini gösteren iskelet ve hata olunca ne yapılacağını söyleyen blok.
_Sektör adı_: skeleton loader; error state

**Etiket kutusu**

İşlem bekleyen durumun açık zeminli kutulu etiketi. Bitmiş durum kutusuz renkli metindir; bir ekranda en fazla iki etiket kutusu görünür.
_Sektör adı_: status badge (status tag)

**Gün şeridi**

Telefonda ve dar ekranda seçili haftanın 7 günlük düğme sırası; olaylı günün altında işaret durur.
_Sektör adı_: day strip (week strip, date strip)

**Görünüm seçici**

Bir ekranın yüzünü ya da görünümünü seçen tek seçimli düğme sırası (Bölüm / Benim; Gün / Hafta / Ay).
_Sektör adı_: segmented control

**Karar çubuğu**

Kaydın altında duran, yalnız açık bildirimi karara bağlayan Reddet ve Onayla çubuğu.
_Sektör adı_: sticky action bar

**Özellik ızgarası**

Kaydın özelliklerini etiket ve değer çiftleriyle gösteren alan.
_Sektör adı_: property list (description list)

**Ay ızgarası**

Olay odaklı ay görünümü; Benim ve Kişi yüzlerinde kullanılır.
_Sektör adı_: month grid (calendar month view)

**İlişkili görevler**

Kayıtta ilgili görevlerin ilk satırları ve "Tümü (N)" bağlantısı.
_Sektör adı_: related items (linked items list)

**Geri bildirim**

İşlem sonrası görünür kısa ileti ve ekran okuyucu için canlı bölge. Form hataları alanın altında kalır.
_Sektör adı_: toast notification (live region)

## Çalışma düzeni

**Etki taraması**

Bir karar ya da spec yazılırken neye dokunduğunun beş satırlık tablosu: ekran tipleri, kalıplar, ortak parçalar, değiştirdiği önceki kararlar (madde düzeyinde), DESIGN.md'de değişen bölümler. Değişen kararın durum satırına "Değişti" diye karşı işaret konur.
_Avoid_: etki analizi, değişiklik listesi
_Sektör adı_: impact assessment

**Kalıp**

Bir kullanıcı niyetine (ör. listeden kaydı açmak) verilen tek, adlı çözüm biçimi. Aynı niyet her ekranda aynı kalıpla karşılanır.
_Avoid_: şablon, düzen (ekran düzeniyle karışır)
_Sektör adı_: UI pattern

**Kalıp kataloğu**

DESIGN.md'deki niyet → ekran tipi → kalıp → parça listesi; kalıp kimliklerini taşıyan tek liste, kalıp testindeki manifestoyla aynıdır. Yeni ekran işi niyetini önce burada arar.
_Avoid_: bileşen listesi, desen kütüphanesi
_Sektör adı_: pattern library (pattern catalog)

**Adlı istisna**

Bir kalıbın hedef dışı, geçici kullanımı: bitiş işi ve gerekçesi yazılıdır. Hedefe ulaşmanın yolu olarak kullanılamaz.
_Avoid_: geçici çözüm, özel durum
_Sektör adı_: documented exception (deviation)

**Var olanı kullan**

Yeni ekran işinin önce var olan kalıbı ve parçayı kullanması kuralı; yeni görünüş yalnız karşılığı olmayan niyet için seçilir.
_Sektör adı_: yok (yerel kavram)

**Bağlam paketi**

Bir bileti uygulamak için gereken her şeyin bilette ve brifte işaretli durması: işaret edilen spec, kalıp kataloğu satırı ve parçalar, ortak kurallar, model ve efor, kanıt listesi. Uygulayıcı konuşmadan bir şey çıkarmak zorunda kalmaz.
_Avoid_: bağlam, ön bilgi
_Sektör adı_: context pack (ticket brief)

**Kanıt kapısı**

Bir ekran işinin "bitti" sayılmadan önce gösterdiği çıktılar: önce makine (kalıp testi, belge denetimi, envanter karşılaştırması, üç genişlikte ekran görüntüsü, skill listesi), sonra yalnız görünüşün kalitesi için insan gözü.
_Avoid_: kontrol listesi, kabul kriteri, "testler yeşil"
_Sektör adı_: quality gate (definition of done)

**Düzeltme defteri**

Fatih'in her düzeltmesinin bir satır olduğu kayıt: ders, kaçtığı halka, bağlandığı kontrol ya da kabul edilen risk, sahip, vade, etkinlik ölçüsü. Kontrolsüz düzeltme satırı açık sayılır.
_Avoid_: hata listesi, ders notu, bellek notu (bellek notu kontrolün yerine geçmez)
_Sektör adı_: corrections log (lessons-learned log)

**Tekrar oranı**

Bir işteki Fatih düzeltmelerinden, defterde zaten satırı olan bir derse düşenlerin payı. İki okurla ölçülür; kontrollerin tutup tutmadığını gösterir.
_Avoid_: hata oranı
_Sektör adı_: recurrence rate (repeat-defect rate)

**Skill haritası**

Hangi iş adımında hangi skill'in çağrılacağını, ne zaman yeniden çağrılacağını ve Fatih'in hangi sözünün hangi katman sahibine gittiğini gösteren tek tablo. Biletin "Skill sırası" ondan yazılır; tasarım kapısı onu okur.
_Avoid_: skill listesi, skill sırası (o, tek biletin satırıdır)
_Sektör adı_: control plan (process map)

**Tasarım kapısı**

Ekran dosyasına yazılmadan önce oturumda skill haritasının ekran skill'lerinden birinin çağrılıp çağrılmadığına bakan ve çağrılmadıysa yazmayı durduran makine denetimi.
_Avoid_: impeccable kapısı, tasarım kontrolü
_Sektör adı_: pre-commit gate (poka-yoke)
