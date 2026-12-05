# E3: Tek kişi kaydı ve Personel rehberi

Durum: `ready-for-agent` · 2026-12-05 · Ekran listesinin üçüncü işi ([ekran-listesi.md](../design/urun-temeli/ekran-listesi.md)). E1 ve E2 main'de.

Bağlı belgeler:
- [gezinme modeli](../design/urun-temeli/gezinme-modeli.md): "Rehber" ekran tipi (§1), §2 kişi kaydı satırı, §3 gezinme kuralları, §8 görsel kalite kapısı;
- [nesne haritası](../design/urun-temeli/nesne-haritasi.md): Kişi ve ilişkileri (§3), rol × eylem (§4);
- [ADR-0022](../decisions/ADR-0022-personel-kaydi-ve-bagli-gorev.md): bu işin yerine geçtiği karar;
- [ADR-0023](../decisions/ADR-0023-adalet-gorunurlugu.md), [ADR-0024](../decisions/ADR-0024-onaylar-kuyruk-tipi.md), [ADR-0027](../decisions/ADR-0027-gorsel-bicim-karari-tasarim-skilleriyle.md);
- PRODUCT.md ölçütleri T2 ve D2 (kişi tarafı); GLOSSARY.md "Kişi", "Eşit pay", "Görevlendirme sırası";
- yerel bilet takibi: `.scratch/e3-kisi-kaydi-ve-rehber/`.

## Problem Statement

Bir kişinin kaydı bugün nereden açıldığına göre farklı bir yerde ve farklı bir kapta görünüyor. Yürüyüş ölçümü bunu "kişi kaydı dört biçimde" diye kaydetti.

Kaydın açıldığı yerler:
- Görevlendirme sırasında masaüstünde sağdan açılan önizleme paneli, telefonda Sıra'nın altındaki ayrı bir sayfa;
- Personel'de ayrı bir sayfa;
- görev kaydındaki kişi adında yine önizleme paneli;
- Temsilci'nin gelen kutusunda yine önizleme paneli.

Sonuçlar:
- **Temsilci bir kişinin bütün görevlerini kişi kaydında göremiyor.** Kayıt son 5 görevi gösteriyor. "Tümü" Görevler ekranına geçiyor ve kayıttan kopuyor.
- **Ar.Gör başka birinin kaydını açınca yalnız ad, puan ve sıra görüyor.** E2'nin Görevlendirme sırasında gördüğü sapma, bu dönemki görev sayısı ve son görev kayıtta yok. Aynı kişi iki yerde iki farklı ölçüyle görünüyor.
- **Ar.Gör Personel sayfasına giremiyor.** Kişi sayfası Ar.Gör'ü Görevler'e yönlendiriyor. Bu yüzden Ar.Gör kaydı yalnız Sıra'nın altında görebiliyor.
- **Personel'de liste ve kayıt yan yana değil.** Temsilci başka bir kişiye geçmek için listeye dönüp yeniden arıyor.

## Solution

Her kişinin **tek bir kaydı ve tek bir adresi** olur: Personel'deki kişi sayfası. Kayıt nereden açılırsa açılsın içerik aynıdır. Yalnız okuyucunun yetkisi neyin görüneceğini süzer (ADR-0002, ADR-0023).

- **Personel bir rehber olur** (yalnız yöneticiler). Geniş pencerede ve farede solda kişi listesi, sağda seçili kişinin kaydı durur. Seçim değişince sağ taraf anında değişir, liste kaybolmaz. Dar pencerede ve dokunmatikte liste ve kayıt ayrı sayfalardır.
- **Kişi adına basmak her yerde aynı kaydı açar.** Görevlendirme sırası, görev kaydı (Kişi ve Atayan), Onaylar'daki bildirim, sınav kaydı, takvim kartı ve gelen kutusu bu kurala uyar. Kişi için önizleme paneli kalkar; ad üzerine gelince açılan önizleme kartı kalır (gezinme modeli §1, Y6). Açılış bir sayfa geçişidir. Geri bağlantısı geldiği yerin adını taşır, örneğin "‹ Görevlendirme sırası" ya da "‹ Burak'ın bildirimi". Dönünce kaynak ekranda seçim ve kaydırma yerinde kalır.
- **Ar.Gör de aynı adresi açar.** Personel listesi Ar.Gör'e gösterilmez; kayıt tam sayfa açılır.
- **Kaydın içinde bu dönemin bütün görevleri** durur (yönetici ve kişinin kendisi için). İlk birkaç satır görünür. "Tümü (N)" aynı kaydın içinde arama ve sayfalarla açılır, ekran değişmez. Bu liste Onaylar'daki listeyle aynı parçadır.
- **Başkasının kaydında adalet bilgisi** (ADR-0023 madde 1) görünür: puan, sıra, eşit paydan sapma, bu dönemki görev sayısı ve son görev tarihi. Değerler Görevlendirme sırasındakiyle aynıdır.
- **Yönetim işleri** (parola sıfırla, pasife al, rol ver, daimi görevler, takvimini gör, kaldır) rehberde kişinin kaydından ve listedeki satırın menüsünden yapılır.

## User Stories

1. Temsilci olarak Personel'i açınca solda kişileri, sağda ilk kişinin kaydını görmek istiyorum; böylece tek tıkla incelemeye başlarım.
2. Temsilci olarak listede başka bir kişiye basınca sağ tarafın anında o kişiye geçmesini istiyorum; böylece listeye dönüp yeniden aramam.
3. Temsilci olarak listede ok tuşlarıyla kişiden kişiye geçmek istiyorum; böylece fareye dokunmadan gezerim.
4. Temsilci olarak listede adla aramak istiyorum; böylece kalabalık bölümde kişiyi hızla bulurum.
5. Temsilci olarak aktif ve pasif kişileri listede ayrı görmek istiyorum; böylece pasifleri aktiflerle karıştırmam.
6. Temsilci olarak Başkan ve Dekan'ı listede ayrı bir grupta görmek istiyorum; çünkü onlar görevlendirme sırasında değil.
7. Temsilci olarak seçili kişinin adresini paylaşmak istiyorum; böylece bağlantıyı açan aynı kişiyi seçili görür.
8. Temsilci olarak tarayıcının geri tuşunun beni önceki ekrana döndürmesini istiyorum; seçim değişiklikleri geçmişi doldurmamalı.
9. Temsilci olarak kişinin kaydında bu dönemki bütün görevlerini görmek istiyorum; böylece "bu iş zaten girilmiş mi?" sorusunu kayıttan cevaplarım (T2).
10. Temsilci olarak "Tümü (N)" ile bütün görevleri kaydın içinde, arama ve sayfalarla açmak istiyorum; böylece ekran değiştirmem.
11. Temsilci olarak görev listesinde bir göreve basınca görev kaydını açmak, geri dönünce aynı kişiyi ve aynı sayfayı bulmak istiyorum.
12. Temsilci olarak kişinin yaklaşan gözetmenliklerini kayıtta görmek istiyorum; böylece yükünü önceden bilirim.
13. Temsilci olarak kişinin iletişim bilgilerini kayıtta görmek istiyorum.
14. Temsilci olarak kişinin barem dökümünü kayıtta görmek istiyorum; böylece bir puanın nereden geldiğini açıklarım.
15. Temsilci olarak kişinin eşit paydan sapmasını, bu dönemki görev sayısını ve son görevini kayıtta görmek istiyorum; böylece Görevlendirme sırasına geçmeden adaleti değerlendiririm.
16. Temsilci olarak parola sıfırlama, pasife alma, rol verme ve daimi görevler işlerini kişinin kaydından yapmak istiyorum.
17. Temsilci olarak aynı işleri listedeki satırın menüsünden de yapabilmek istiyorum; böylece kaydı açmadan hızlı iş görürüm.
18. Temsilci olarak "Kaldır" işinin bugünkü gibi en sonda ve tehlike onayıyla gelmesini istiyorum.
19. Temsilci olarak bir yönetim işinden sonra listenin ve kaydın birlikte yenilenmesini istiyorum; böylece eski bilgi görmem.
20. Temsilci olarak "Takvimini gör" ile kişinin takvimine geçmek istiyorum.
21. Temsilci olarak yeni araştırma görevlisi eklemeyi rehberden yapmaya devam etmek istiyorum.
22. Temsilci olarak Onaylar'da bildirimdeki kişi adına basınca o kişinin kaydını açmak, "‹ <Kişi>'nin bildirimi" ile aynı bildirime dönmek istiyorum.
23. Temsilci olarak görev kaydındaki kişi adına basınca kişinin kaydını açmak ve görev kaydına geri dönmek istiyorum.
24. Temsilci olarak gelen kutusundaki kişi adına basınca aynı kaydı açmak istiyorum.
25. Temsilci olarak Görevlendirme sırasında bir satıra basınca kişinin kaydını açmak ve geri dönünce sırada aynı yeri görmek istiyorum.
26. Ar.Gör olarak Görevlendirme sırasında başka bir kişiye basınca onun kaydını açmak istiyorum.
27. Ar.Gör olarak başka birinin kaydında puanını, sırasını, sapmasını, bu dönemki görev sayısını ve son görev tarihini görmek istiyorum (ADR-0023); görevin adını görmem.
28. Ar.Gör olarak başka birinin barem dökümünü, görevlerini, iletişim bilgisini, yokluğunu ve geri çevirmelerini görmemek istiyorum (ADR-0002, ADR-0023).
29. Ar.Gör olarak kendi kaydımda kendi barem dökümümü ve bu dönemki bütün görevlerimi görmek istiyorum.
30. Ar.Gör olarak pasif bir kişinin kaydını açmaya çalışınca "bulunamadı" görmek istiyorum; pasif kişiler yalnız yöneticiye görünür.
31. Ar.Gör olarak Personel listesini görmemek istiyorum; o liste yönetici ekranıdır.
32. Ar.Gör olarak kaydın geri bağlantısının beni geldiğim ekrana döndürmesini istiyorum.
33. Bölüm Başkanı olarak Personel rehberini görmek ve kişi kayıtlarını incelemek istiyorum (D2'nin kişi tarafı).
34. Bölüm Başkanı olarak yalnız yetkim olan yönetim işlerini görmek istiyorum; rol kuralları bugünkü gibi kalır.
35. Dekan olarak rehberi bölüm seçiciyle GMİM ve DUİM için açmak istiyorum; adres bölümü taşır.
36. Dekan olarak bir bölümün kişisini açınca kaydın o bölümün verisiyle gelmesini istiyorum (Altın kural 1).
37. Yönetici olarak eski bir paylaşılmış kişi bağlantısının (Görevlendirme sırası altındaki adres ya da önizleme adresi) yeni kayda yönlenmesini istiyorum; böylece eski e-postalar ve yer imleri kırılmaz.
38. Telefon kullanan kişi olarak Personel'de listeye dokununca kaydın tam sayfa açılmasını ve "‹ Personel" ile listeye dönmeyi istiyorum.
39. Telefon kullanan kişi olarak kayıttaki görev listesinin "Tümü"nü aynı sayfada açmak istiyorum.
40. Klavye kullanan kişi olarak kayıt açılınca odağın kaydın başlığına gitmesini, kapatınca geldiğim satıra dönmesini istiyorum.
41. Ekran okuyucu kullanan kişi olarak liste ve kayıt bölmelerini adıyla duymak istiyorum.
42. Koyu temada rehberin ve kaydın okunur olmasını istiyorum.
43. Kayıt yüklenirken iskelet, bulunamazsa açık bir "bulunamadı" ve geri yolu görmek istiyorum.
44. Hesap ekranında kendi puan özetimin kişi kaydımdakiyle aynı görünmesini istiyorum (aynı görsel parça; Hesap'ın veri kaynağı değişmez).

## Implementation Decisions

**Tek adres ve önizleme panelinin kalkması (K1).** Fatih'in onayıyla, 2026-12-05.
- Kişi kaydının tek adresi Personel'deki kişi sayfasıdır. Kişi kaydı bağlantısı üreten ortak yardımcı bu adresi verir.
- **Yönlenmeler.** Görevlendirme sırası altındaki eski kişi adresi yeni adrese yönlenir. Kişi önizleme adresi (`peek=person:`) bugün yalnız Personel listesinde yönleniyor, ama her ekranın adresinde durabilir; yönlenme her ekran için genel yazılır. Bölüm parametresi korunur. Eski e-posta ve yer imleri böylece kırılmaz.
- **Kaynaklar.** Kişi adı bağlantısı şu yerlerin hepsinde sayfa geçişidir: Görevlendirme sırası, görev kaydındaki Kişi ve Atayan, Onaylar'daki bildirim, sınav kaydındaki gözetmenler, takvim kartı, Temsilci gelen kutusu. Zil bildiriminin hedefi değişmez: kişi bağlantısı üretmiyor, yöneticiyi Personel listesine götürüyor.
- **Önizleme.** Kişi için önizleme paneli kalkar. Ad üzerine gelince açılan önizleme kartı kalır (gezinme modeli §1, Y6). Görev ve sınav önizlemeleri E4'e kadar kalır (ADR-0024 madde 2).
- **Kaynağa dönüş.** Bugünkü kaynağa dönüş yapısı Onaylar dışında yalnız izlenen bağlantılarda çalışıyor. Kişi bağlantıları kaynağa dönüş kaydı taşıyacak biçimde açılır. Geri bağlantısı kaynağın adını taşır ("‹ Görevlendirme sırası", "‹ Burak'ın bildirimi", görev adı). Dönünce kaynakta seçim, kaydırma, Onaylar'daki puan taslağı ve toplu seçim korunur.
- **Kaynaksız açılış** (yeni sekme, e-posta, yer imi): varsayılan geri yolu role göre. Yönetici için "‹ Personel", Ar.Gör için "‹ Görevlendirme sırası".
- **Ar.Gör.** Kişi sayfası rotası bugün Ar.Gör'ü Görevler'e yönlendiriyor; bu yönlendirme kalkar. Ar.Gör kaydı tam sayfa görür, Personel listesi ona çizilmez. Personel liste rotası yönetici kuralını korur. Ar.Gör'ün gezinmesinde kişi sayfası Görevlendirme sırasının kalemine bağlanır (o kalem seçili görünür); yöneticide Personel'e.
- Başkasının kaydındaki "Başka bir kişinin yalnız puanını ve sırasını görürsünüz" notu ADR-0023'e göre yeniden yazılır.
- Bu karar ADR-0028 olarak ilk bilette, uygulamadan önce yazılır; ADR-0022'nin yerine geçer. ADR-0024 madde 2'ye "kişi için ADR-0028 ile kapandı" notu düşülür.

**Rehber yerleşimi.** E1'in kuyruk yerleşimi parçası ve yan yana kuralı yeniden kullanılır (ADR-0024 madde 1 ve 8).
- Yan yana düzen ≥ 1280 px ve farede açılır; altında liste ve kayıt ayrı sayfalardır.
- **Seçim adres yolundadır** (kişi sayfası adresi), sorguda değil. Liste, Personel sayfaları için ortak bir yerleşimde durur ve kişi değişince yeniden kurulmaz. Yan yana düzende seçim değiştirilerek yazılır (geçmişe eklenmez). Dar pencerede listeden kayda geçiş geçmişe eklenir; "‹ Personel" ve geri tuşu aynı listeye döner.
- Liste sırası: aktif Ar.Gör ve Temsilci; sonra Bölüm yönetimi (Başkan, Dekan); sonra pasif kişiler. Personel bir kişiyle açılmadıysa ilk aktif kişi seçilir.
- Kişi değişince kayıttaki görev görünümü (Tümü, sayfa, arama) sıfırlanır.
- Seçili kişi kaldırılırsa listede bir sonraki kişi seçilir; yoksa ilk kişi.
- Kişi kaydındaki bir görev ya da sınav satırı, rehberde de, sayfa geçişidir. Geri bağlantısı "‹ <Kişi>" der ve aynı kişiye, aynı görünüme döner (E1'in Onaylar davranışı).

**Kişi özeti ucu genişler.** Aynı uç, okuyucuya göre süzülmüş tek yanıt. Bugünkü alanlar ve anlamları değişmez.
- Başkasının kaydında (Ar.Gör okuyucu, aktif ve sırada olan kişi): ad, puan, sıra, toplam kişi, **eşit paydan sapma, bu dönemki görev sayısı, son görev tarihi**. Yalnız tarih; görevin adı ya da kimliği gelmez. Alan listesi testte sabitlenir.
- Kişinin kendisi: yukarıdakiler ve barem dökümü.
- Yönetici: hepsi, iletişim, rol, aktiflik, yaklaşan gözetmenlikler ve **daimi görevler** (bugün yalnız Personel listesi ucundan geliyor; kayıt da göstereceği için özete eklenir).
- Başkan ve Dekan sırada değildir: kayıtlarında adalet bilgisi ve görev bölümü yoktur. Uç bunu rolle bildirir.
- Sapma, görev sayısı ve son görev tarihi E2'nin eşit pay fonksiyonundan ve dönem görevleri sayımından gelir. Görevlendirme sırasındaki değerlerle birebir aynıdır. Yeniden hesap yazılmaz.
- Dekan başka bölümün kişisine bölüm parametresi olmadan gelirse, kayıt ve görev listesi kişinin kendi bölümüyle okunur.
- Uçtaki "son 5 görev" alanını kayıt artık kullanmaz. Başka okuyanı yoksa alan silme listesine girer (Fatih'e önerilir).

**Kayıttaki görev listesi E1'in parçasıdır.**
- E1'in dönem görevleri okuması iki kipte çalışır:
  - **Bildirim kipi (Onaylar, bugünkü):** aralık, dönem başı ile bildirimden 30 gün öncesinden erken olanından bugüne. Dönem başı artık E2'nin dönem başı fonksiyonundan gelir (bugün yalnız açık döneme bakıyor; açık dönem canlıda olmadığı için pratikte son 30 günü gösteriyor). Dönem başı yoksa 30 gün kalır.
  - **Kişi kipi (kişi kaydı, yeni):** bildirim yok. Aralık dönem başından başlar, üst sınırı yoktur. Dönem başı yoksa bütün kayıtlar. 30 günlük taban uygulanmaz.
- **Sayı tanımı tek:** "bu dönemki görev sayısı" = dönem başından beri onaylı, Yurtdışı Telafisi hariç görevler (E2 kuralı). Kişi kipindeki liste bütün durumları gösterir; listenin söylediği onaylı sayı bu tanımla Görevlendirme sırasındaki sayıya eşittir. Telafi satırları listede etiketiyle durur, sayıya girmez.
- **Yetki değişikliği:** Bugün okuma, Ar.Gör başkasının kimliğini isterse onu yok sayıp Ar.Gör'ün kendi görevlerini 200 ile döndürüyor. Yeni kural: Ar.Gör başka bir kişinin kimliğini isterse 404 (kişinin varlığı sızmaz). Görünürlük matrisine satır eklenir; `user` rolüyle negatif test (ADR-0002).
- **Parça genelleştirilir.** E1'in görev listesi parçası ve "Tümü" görünüm adresi bugün bildirime bağlı (görünüm adresi bildirim kaydını, okuma bildirim kimliğini taşıyor). Kişiye de bağlanabilecek biçimde genelleştirilir; Onaylar'ın davranışı değişmez.
- İlk görünümde birkaç satır, "Tümü (N)" ile yerinde arama ve sayfalar (gezinme modeli §3 kural 1). Görünüm adreste durur ve değiştirilerek yazılır.
- Okumanın önbellek anahtarı bölümün görev anahtarının altındadır; böylece görev ve yönetim işlerinden sonra mevcut yenileme olayları onu da yeniler.

**Kayıttaki bölümlerin görsel biçimi açıktır (ADR-0027).**
- Spec yalnız içeriği ve sırayı koyar: kimlik ve rol; puan özeti ve adalet bilgisi; barem dökümü; bu dönemin görevleri; yaklaşan gözetmenlikler; daimi görevler; iletişim; yönetim işleri.
- Bölümlerin yerleşimini, yönetim işlerinin yerini (kayıt başı, menü, alt çubuk) ve adalet bilgisinin gösterimini `impeccable` seçer. Bir sayı görseli seçilirse çizimini `dataviz` belirler. Seçim, gerekçe ve elenen seçenekler bilete yazılır. Bu madde için "spec ile çelişirse dur" kuralı geçerli değildir.
- Sabit şartlar:
  - kayıt tek bir parçadır; rehberde, sayfada ve Hesap'taki puan özetinde aynı parçalar kullanılır;
  - gizli veri hiç çizilmez; bölüm, veri uçtan gelmediyse yoktur;
  - adalet bilgisi Görevlendirme sırasındaki dil ve biçimle aynıdır (E2'de sapma işaretli sayıdır);
  - kişi adları bağlantıdır, ink renkli, alt çizgi yalnız üzerine gelince (DESIGN.md).

**Yönetim işleri.** Bugünkü uçlar değişmez. Onay pencereleri (parola, rol, kaldır, daimi görevler) bugün Personel listesinin içine gömülü; hem listeden hem kayıttan açılabilecek ayrı parçalara çıkarılır, davranışları aynı kalır. Rol ve hesap yetki kuralları aynı yardımcılardan gelir. Bir işten sonra liste ve açık kayıt birlikte yenilenir (mevcut yenileme olayları).

**Değişen kaplar.** Görevlendirme sırasının kişi sayfası, Personel kişi sayfası, önizleme panelindeki kişi gövdesi ve gelen kutusundaki kişi bağlantısı tek kayıt parçasına ve tek adrese iner. Kullanılmayan kaplar ve uçtaki son 5 görev alanı silinmez; silme listesi Fatih'e önerilir (Çalışma Kodu madde 3).

## Testing Decisions

İyi test dışarıdan görüneni sınar: uç ne döndürüyor, ekranda ne yazıyor, adres nereye gidiyor. İç durumu ya da sınıf adlarını sınamaz.

**Sınama sınırları (iki):**
1. **Kişi özeti ucu ve görev listesi okuması**, sahte veritabanıyla. Örnek: mevcut kişi özeti uç testi, dönem görevleri uç testi ve görünürlük matrisi testi. Sınananlar:
   - Ar.Gör başkasının kaydında sapma, dönem görev sayısı ve son görevi alıyor; barem dökümünü, görevleri, iletişimi almıyor;
   - Ar.Gör pasif kişide ve başka bölümde 404 alıyor; yönetici başka bölümde 403 alıyor (bugünkü kural);
   - Ar.Gör kendi kaydında dökümü ve kendi görev listesini alıyor; başkasının görev listesinde 404 (bugün kendi görevlerini 200 ile alıyor);
   - başkasının kaydında alan listesi sabit: son görev yalnız tarih;
   - sapma, sayı ve son görev Görevlendirme sırası ucunun aynı kişi için verdiği değerlerle aynı;
   - kişi kipi: dönem başından, üst sınırsız; dönem başı yoksa bütün kayıtlar; onaylı ve telafi hariç sayı Sıra'dakiyle aynı;
   - bildirim kipi: dönem başı ile bildirimden 30 gün öncesinden erken olanı; dönem başı yoksa 30 gün;
   - Dekan'da bölüm parametresine göre doğru veri.
2. **Personel rehberi ve kişi kaydı ekranı**, sahte API ile. Örnek: mevcut Personel karakterizasyon testi, kişi kaydı sayfası testi, Onaylar ekran testi (kuyruk davranışı). Sınananlar:
   - geniş pencerede liste ve kayıt yan yana, ilk kişi seçili; seçim adresi değiştirerek yazıyor;
   - dar pencerede listeden kayda sayfa geçişi ve "‹ Personel";
   - Ar.Gör aynı adreste kaydı tam sayfa görüyor, listeyi görmüyor;
   - eski kişi adresleri yeni adrese yönleniyor;
   - Görevlendirme sırası, görev kaydı, bildirim ve gelen kutusundaki kişi adı aynı adresi veriyor; geri bağlantısı kaynağın adını taşıyor;
   - "Tümü (N)" yerinde açılıyor, arama ve sayfa adreste;
   - yönetim işi sonrası liste ve kayıt yenileniyor.

**Ölçüm ve kabul.**
- **Önce ölçümü** ilk bilette, kod değişmeden: improve-ui ölçümü ve görüntüler; Personel, Görevlendirme sırası, Onaylar'dan kişiye geçiş; Temsilci, Ar.Gör, Başkan; masaüstü ve telefon; açık ve koyu tema.
- **Yürüyüş betiği:** kişi kaydına giden her yol sayılır (Sıra, Personel, görev kaydı, bildirim, gelen kutusu, takvim). Hedefler:
  - her yol aynı adres ve aynı bölümler ("dört biçim" → tek biçim);
  - Onaylar → kişi → bütün görevler: 0 ekran değişimi, dönem görevlerinin tamamına "Tümü"nden ulaşılıyor (T2 kişi tarafı);
  - kaynağa dönüşte bağlam kaybı 0.
- **Görsel kalite kapısı** (gezinme modeli §8):
  - eklenen satırlarda elle yazı boyutu, ağırlık ya da renk yok; kod taramasıyla denetlenir;
  - improve-ui sayıları bugünkünden kötü değil;
  - taşma 0 (320–1440 px), koyu tema dahil;
  - işi yapmamış bir alt ajanla bağımsız görsel inceleme; modeli ve eforu Fatih'e önceden yazılır;
  - son söz Fatih'in gözü.
- AGENTS.md "Sonda" listesi: test, build, docs:check, değişiklik günlüğü, logbook.

## Out of Scope

- Yokluk, ders programı ve geri çevirmeler bölümleri: Ş3, Ş2.
- Değişiklik kaydı (atayan, onaylayan): Ş1.
- Görev ve sınav önizleme panelinin kalkması, görev kaydının tam sayfası: E4.
- Takvimin kişi görünümünün yeniden tasarımı: E5. "Takvimini gör" bağlantısı bugünkü gibi kalır.
- Görev penceresinde "kim uygun": E6.
- Kişinin önceki dönemlerini görmesi (ADR-0023 madde 1 ikinci cümle): dönem tablosu canlıya geçince.
- Kullanılmayan kapların silinmesi: listesi önerilir, Fatih onaylarsa ayrı adım.
- Personel'deki yönetim uçlarının davranışı.

## Further Notes

- **Ölçüt (bugün → hedef):** "kişi kaydı dört biçimde" → tek adres, tek biçim; T2 kişi tarafı: 5 görev ve 1 ekran değişimi → dönem görevlerinin tamamı, 0 ekran değişimi; D2 kişi tarafı: Başkan rehberden kişinin puan kaynağına (döküm ve görevler) tek ekranda ulaşır.
- **Etki alanı:**
  - Personel, masaüstü ve telefon, açık ve koyu tema;
  - kişi kaydının açıldığı her yer: Görevlendirme sırası, görev kaydı, Onaylar, zil bildirimi, Temsilci gelen kutusu;
  - kişi özeti ucu, dönem görevleri okuması, görünürlük matrisi;
  - kişi kaydı bağlantısı üreten ortak yardımcılar ve eski adreslerin yönlenmesi;
  - Hesap'taki puan özeti (aynı parçalar);
  - yardım metinleri (Personel, Görevlendirme sırası);
  - takvim kartı ve sınav kaydındaki kişi adları;
  - DESIGN.md'de Personel, kişi kaydı, önizleme, kayıt tablosu ve "Bağlantılı içerik" satırları; GLOSSARY'de "Kişi kaydından görev önizlemesi".
- **Dosya sahipliği:** Personel özelliği (ekran, sorgular, kişi sayfası); kişi kaydı parçası; kayıt gövdeleri ve kişi bağlantısı; kişi kaydı adresi yardımcıları; kişi özeti ucu; dönem görevleri okumasının aralık hesabı; Görevlendirme sırasının kişi sayfası. Onaylar ekranına yalnız kişi bağlantısının hedefi için dokunulur.
- **Değişecek ADR:** yeni ADR-0028 (tek kişi kaydı ve rehber; ADR-0022'nin yerine). ADR-0024 madde 2 kişi için kapanır; ADR-0022'nin Status satırı "Superseded by ADR-0028" olur.
- **Skill sırası** (her bilet kendi bölümünü taşır): `tdd` (önce uç ve yönlendirme testleri) → `codebase-design` (tek kayıt parçası, kapların inmesi, dönem aralığının tek kaynağı) → `domain-modeling` (ADR-0028) → `impeccable` (rehber ve kayıt bölümlerinin biçimi, ADR-0027) → `dataviz` (yalnız sayı görseli seçilirse) → `ui-sdk` (liste klavyesi, odak dönüşü) → `better-accessibility` → `better-writing` (geri bağlantıları, boş durumlar, yardım) → `improve-ui doğrula` → `code-review`.
- **Dikişler:** to-spec dikişlerin kullanıcıya teyit ettirilmesini istiyor. Anlaşma metninde gösterildi; Fatih "spec yap" diyerek ilerletti (2026-12-05).
- **Bulgu:** E1'in bildirimdeki dönem görevleri canlıda pratikte son 30 günü gösteriyor (açık dönem tablosu yok). Bu spec onu E2'nin dönem başına bağlıyor.
