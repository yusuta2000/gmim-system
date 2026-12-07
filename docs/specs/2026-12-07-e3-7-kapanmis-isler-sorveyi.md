# E3.7: Kapanmış işlerin yeni düzene göre sörveyi ve düzeltmesi

Durum: `ready-for-agent` · 2026-12-07 · Ekran listesinin E3.6 ile E4 arasındaki işi ([ekran-listesi.md](../design/urun-temeli/ekran-listesi.md)). Fatih'in anlaşması: "o zaman düzgünce yap" (2026-12-07).

Bağlı belgeler:
- istişare: [sözleşme](../istisare/2026-12-07-kapanmis-isler-sorveyi/sozlesme.md) (öneri, çıta, gerilim, §9 kararları);
- önceki iş: [E3.6 spec](2026-12-06-e3-6-tasarim-duzeni.md) (yeni düzen ve aletleri); [E3.5 spec](2026-12-06-e3-5-gezinme-kurali.md) ("önce bul, sonra toplu düzelt" yöntemi);
- kurallar: DESIGN.md "Kalıp kataloğu" ve "Ekran tipleri ve gezinme"; [ADR-0029](../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md), [ADR-0033](../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md), [ADR-0034](../decisions/ADR-0034-kanit-kapisi.md); [tasarım yönetişimi sözleşmesi](../istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md) v5 ("düzeltme, hatayı üreten işin içinde kapanır");
- ölçüm: [ikinci mutabakat](../istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md) (ilk koşunun kaçırdığı 13 satır); [düzeltme defteri](../status/duzeltme-defteri.md).

## Problem Statement

Fatih (portalı yöneten Ar.Gör Temsilcisi ve projenin karar sahibi) E3.6 ile arayüzün tek kural kitabını, kalıp kataloğunu ve "bitti"nin makine kontrollerini kurdu. Ama bu düzen yalnız bundan sonraki işlere bakıyor. E3.6'ya kadar kapanmış işler (E1 Onaylar, E2 Görevlendirme sırası, E3 Personel ve kişi kaydı, E3.5 gezinme ve daha önceki arayüz işleri) yeni düzene göre hiç denetlenmedi. E3.6 spec'i yalnız açık işlere "değişiklik bildirimi" yazdı.

Bugün bunun somut bir örneği var. Görevlendirme sırası açılışta tam genişlik bir tabloyla geliyor. Bir kişiye basınca bütün ekran yeniden diziliyor ve sağdan bir bölme açılıyor. Onaylar ve Personel ise baştan bölünmüş açılıyor, ilk kayıt seçili. E3.6 tam olarak bu farktan çıktı. Buna rağmen E3.6'nın kontrolleri farkı yakalamadı. Kalıp testi yalnız ekranın ortak parçayı kullanıp kullanmadığına bakıyor. Envanter ekranı yalnız bir kayıt açıldıktan sonra ölçüyor. İkisi de ekranın açılış hâlini ölçmüyor. İkinci mutabakat koşusu ayrıca, ilk koşunun kaçırdığı 13 "kodda tutmuyor" satırı buldu; çoğu kapanmış işlerden kalma.

Kapanmış ekranlardaki uyumsuzluklar bilinmezse iki şey olur. E4–E7'yi yazan oturumlar, kendi ekranlarında hangi eksiğin onları beklediğini bilmeden spec yazar. E4–E7'nin hiç açmayacağı ekranlarda (Onaylar, Sıra, Personel, Hesap, Raporlar, yönetim ekranları) ise eski uyumsuzluklar kalıcı olur. Yeni düzen "her ekran aynı işi aynı parçayla yapar" diyor; ama kimse bunun bugün doğru olup olmadığını ölçmedi.

## Solution

Yeni bir kural çıkınca mevcut gemiler de sörveyden geçer. Bulunan her eksik vadesiyle kayda girer ve vadesi, gemi zaten havuza gireceği tarihtir. E3.7 aynısını yapar.

Önce bir **sörvey** yapılır. Bütün ekranlar, her durumda (açılış, kayıt açık, kayıttan kayda yığın, telefon, koyu tema), Ar.Gör ve Temsilci rolleriyle, DESIGN.md'ye ve referans ekranlara (Onaylar, Personel) karşı ölçülür. Sörvey E3.6'nın aletleriyle yapılır. Bu aletler önce açılış hâlini de ölçecek biçimde düzelir (ön koşul).

Sonra her bulgu **yerine** dağıtılır. Bulgunun ekranını zaten açacak bir E-işi varsa (E4 Görevler, E5 Takvim, E6 görev penceresi, E7 Gelen kutusu ve Ayarlar grubu), bulgu o işin spec girdisi olur ve E3.7'de düzeltilmez. Bulgu açık bir işin artığıysa (E3.5) o işte kapanır. Kalanlar, yani başka işin açmayacağı ekranlardakiler, E3.7'nin toplu düzeltme biletlerine girer.

Kabul kendini doğrulamaz. Sörvey, Sıra'nın açılış hâli düzelmeden önceki kodda bu sapmayı ve ikinci mutabakatın listelediği bilinen sapmaları kırmızı vermelidir. E3.7'nin düzeltmeleri birleştikten sonra aynı sörvey, E3.7 kapsamındaki ekranlarda sıfır bulgu verir.

## User Stories

1. Temsilci olarak Onaylar, Personel ve Görevlendirme sırasını açtığımda üçünün aynı yerleşimle açılmasını istiyorum; böylece her ekranda yeniden öğrenmem.
2. Temsilci olarak Görevlendirme sırasında bir kişiye bastığımda ekranın yeniden dizilmemesini istiyorum; sağdan beklenmedik bir bölme açılmasın.
3. Ar.Gör olarak telefonda ve masaüstünde aynı ekranın aynı işi aynı parçayla yapmasını istiyorum.
4. Fatih olarak E3.6'ya kadar kapanmış her ekranın yeni düzene göre ölçülmesini istiyorum; "kapandı" demek "düzene uyuyor" demek olmasın.
5. Fatih olarak sörvey sonunda tek bir bulgu tablosu görmek istiyorum: ekran, durum, rol, genişlik, çiğnenen kural, kanıt, yer.
6. Fatih olarak her bulgunun yanında nerede düzeltileceğini görmek istiyorum (E3.5, E3.7, E4, E5, E6, E7); yeri boş bulgu olmasın.
7. Fatih olarak E4–E7'nin açacağı ekranlardaki bulguların o işin spec girdisi olmasını istiyorum; aynı ekran iki kez yapılmasın.
8. Fatih olarak E3.5'in açık kalan kutularının ve Sıra'nın açılış hâlinin E3.5'in içinde kapanmasını istiyorum; düzeltme hatayı üreten işte kapansın.
9. Fatih olarak E3.6'nın kontrollerinin ekranın açılış hâlini de ölçmesini istiyorum; kör aletle sörvey yapılmasın.
10. Fatih olarak sörveyin Sıra'nın açılış hâlini, düzelmeden önceki kodda kırmızı vermesini istiyorum; vermiyorsa sörvey bitmiş sayılmasın.
11. Fatih olarak ikinci mutabakatın ilk koşuda kaçırıldığını gösterdiği satırlardan makinenin ölçebildiklerinin sörveyde yakalanmasını istiyorum.
12. Fatih olarak sörveyin makine tarafının her kural değişikliğinden sonra tek komutla yeniden koşabilmesini istiyorum.
13. Fatih olarak sörveyin önce makineyle, sonra yalnız makinenin göremediği yerde insan okurla yapılmasını istiyorum.
14. Fatih olarak insan okurun işi yapmamış biri olmasını ve okurların uyumunun raporlanmasını istiyorum.
15. Fatih olarak E3.7'nin düzeltme biletlerinin her birinin kalıbını, parçasını ve kanıt listesini taşımasını istiyorum (bilet şablonu).
16. Fatih olarak E3.7'nin hiçbir düzeltmesinin yeni kalıp ya da ortak parçaya yeni kip eklememesini istiyorum; gerekiyorsa iş durup yazsın.
17. Fatih olarak bir bulgu DESIGN.md'nin kendisinin yanlış olduğunu gösteriyorsa düzeltmenin DESIGN.md'de, mutabakat yöntemiyle yapılmasını istiyorum.
18. Fatih olarak bir bulgu kayıtlı bir kararla çelişiyorsa değişikliğin yeni bir karar kaydıyla ve etki taramasıyla yapılmasını istiyorum.
19. Fatih olarak E3.7'nin kabulünde spec'in Problem Statement'ındaki somut durumun tarayıcıda yeniden üretilip referans ekranla yan yana gösterilmesini istiyorum.
20. Fatih olarak "bilet çözüldü" kaydının kabul kanıtı sayılmamasını istiyorum; amaç tarayıcıda gösterilsin.
21. Fatih olarak sörvey kapsamının yalnız GMİM, Ar.Gör ve Temsilci olmasını istiyorum (ilk koşu); Bölüm Başkanı, Dekan ve DUİM sonra.
22. Fatih olarak sörveyde koyu temanın da ölçülmesini istiyorum; seçili ve üzerine gelme zemini gibi koyu tema hataları yakalansın.
23. Fatih olarak telefonda 390, masaüstünde 1440 ve 1280 genişliklerin ölçülmesini istiyorum (kanıt kapısı).
24. Fatih olarak kabuğun (kenar çubuğu, üst çubuk, telefon sekmeleri, hesap menüsü) da sörveye girmesini istiyorum.
25. Fatih olarak giriş ekranının da sörveye girmesini istiyorum.
26. Fatih olarak yönetim ekranlarının (Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi, Raporlar) içinin de sörveye girmesini istiyorum; E7 yalnız gruplamayı değiştiriyor.
27. Fatih olarak sörveyde veri yazan hiçbir isteğin gönderilmemesini istiyorum.
28. Fatih olarak düzeltme defterinde bu işin derslerinin bir kontrole bağlı olmasını istiyorum.
29. E4 spec'ini yazan oturum olarak ekran listesindeki E4 satırında sörveyin Görevler bulgularını hazır bulmak istiyorum.
30. E5, E6 ve E7 spec'lerini yazan oturumlar olarak kendi satırlarımda sörvey bulgularını hazır bulmak istiyorum.
31. Uygulayıcı ajan olarak E3.7 biletimde bulgunun ekranını, durumunu, kuralını ve kanıtını hazır bulmak istiyorum; yeniden aramayayım.
32. İnceleme ajanı olarak sörvey raporunu DESIGN.md kataloğuna karşı denetleyebilmek istiyorum.
33. Orkestratör olarak E3.7'nin hangi ön koşullara bağlı olduğunu ve bunların hangi işte kapanacağını spec'te görmek istiyorum.
34. Repo sahibi olarak sörvey raporunu ve bulguların yerini git içinde görmek istiyorum.
35. Fatih olarak sörveyin tahmininin sonuçtan önce yazılmasını ve sonuçla karşılaştırılmasını istiyorum.

## Implementation Decisions

**Ön koşullar:**
- **İlk bilet — açılış hâli ölçümü (E3.6'dan devir).** Fatih E3.6'yı 2026-12-07'de kapattı ve main'e birleştirdi; bu ölçüm E3.7'nin ilk bileti olur ve sörveyden önce biter. Kalıp uygunluk testi ve envanter, ekranın açılış hâlini de ölçer. Kural Fatih'in kararından (aşağıda) ve DESIGN.md "Ekran tipleri ve gezinme"den yazılır: kuyruk, rehber ve Sıra tipindeki ekran açılışta bölünmüş gelir, ilk kaydı seçili tutar, kapat düğmesi taşımaz ve seçimle yeniden dizilmez. Bugünkü main'de Görevlendirme sırası bu kontrolde kırmızı verir. Bu bilet E3.5-14 ile birlikte birleşir: kırmızı kanıtı 01 üretir, yeşili 14 getirir. E3.6'nın kabul sınavı bu kontrolle yeniden koşar ve sonucu E3.6 logbook'una ek olarak yazılır (E3.6 hikâye 30).
- **Fatih'in kararı (2026-12-07): Sıra'nın "seçim yokken tam genişlik" istisnası kalkar.** ADR-0029 madde 2 ve DESIGN.md bugün bu farkı kural olarak yazıyor ("Personel'den tek farkı: seçim yokken liste tam genişliktedir"; E3.5 bilet 10'dan). Fatih: "kalksın, zaten tüm şey onun üzerinden çıkıyor." Sıra açılışta Personel gibi gelir: solda liste, sağda ilk kişi (sıradaki kişi) seçili; kapat düğmesi yok; seçimle ekran yeniden dizilmez. Sapma, görev sayısı ve son görev satırın ikinci satırında ve kişi kaydında kalır; bütün sütunlar Excel indirmesinde. Yeni karar kaydı (ADR-0029 madde 2'yi değiştirir, etki taramasıyla) ve DESIGN.md aynı commit'te, E3.5-14'te yazılır.
- **E3.5 içinde — açık kutular.** Sıra'nın açılış hâli (yukarıdaki karar) bilet 10 ve 13'ün artığı olarak E3.5-14'te kapanır. Bilet 09'un bağımsız görsel incelemesi, `useRecordLink` içindeki ölü dal (Fatih silmeyi onayladı, 2026-12-07) ve Fatih'in gözü E3.5-15'te, E3.5'in yeniden kabulü olarak kapanır.
- **E3.5-15 kararı (2026-12-07).** Fatih `besideOwn` dalının E4'e devrini ve E3.5'in iki bağımsız görsel okumasının ertelenmesini onayladı. Silme denemesi Görevler'in mevcut panelinde tarayıcı geçmişini değiştirdi. E3.5'in makine kontrolleri ve Fatih'in gözü kabulde yerini korur. [Deneme ve karar](../logbook/2026/2026-12-06-e3-5-gezinme-uygulama.md#2026-12-07--e35-15-yeniden-kabul).
- **Sörvey E3.5-15'ten sonra.** E3.5'in kapanışı main'e birleşince tam sörvey koşar; E3.6 main'de (2026-12-07).

**Sörvey aleti (E3.6 aletlerinin genişlemesi; yeni alet yok):**
- **Kapsam manifestosu önceden yazılır.** Boyutlar: yüzey (her rota; pencereler ve yüzen katmanlar ayrı yüzey) × durum (açılış, kayıt açık, kayıttan kayda yığın) × rol (Ar.Gör, Temsilci) × genişlik (1440, 1280, 390) × tema (açık, koyu). Telefon bir genişlik, koyu bir temadır; durum sayılmaz. Giriş ekranı, kabuk (kenar çubuğu, üst çubuk, telefon sekmeleri, hesap menüsü), yönetim ekranları ve pencereler listededir.
- Her hücre üç sonuçtan birini alır: **ölçüldü**, **uygulanmaz** (gerekçesi yazılı; ör. Ar.Gör'de Onaylar yok) ya da **ölçülemedi**. Ölçülemeyen tek hücre koşuyu kırmızıya çevirir; eksik koşu "0 bulgu" veremez. Kapsam, önceki koşunun kapsamına göre değil manifestoya göre denetlenir.
- Her durumun beklentisi DESIGN.md'den yazılan bir **kural tablosundan** gelir, ölçümden gelmez. Örnek: kuyruk ve rehber ekranında açılışta bölünmüş yerleşim ve seçili ilk kayıt; liste ve ayarlar ekranında tam sayfa; Peek yalnız adlı istisnalarında. Bu tablo kalıp kataloğu kimliklerini kullanır, kalıp testindeki manifestoyla eşleşir.
- Sörvey bulgusu ölçüm ile kural tablosunun farkıdır. **Sayım birimi:** bir bulgu = kural × davranış ya da parça × yüzey. Aynı sapmanın rol, genişlik ve temadaki görünümleri o bulgunun kanıtlarıdır, ayrı bulgu sayılmaz.
- Bulgu satırı: bulgu kimliği, yüzey, durum, kural (DESIGN.md bölümü ve kalıp kimliği), beklenen davranış, kanıt (ekran görüntüleri ve ölçülen değerler, rol/genişlik/tema ile), yeniden koşma komutu, kapanış ölçütü, **yer**, sahip, vade.
- **Yer davranışa ya da parçaya göre atanır, ekrana göre değil.** Kural tablosu: bulgunun davranışını ya da parçasını E4–E7'den biri spec'inde açıkça değiştiriyorsa o iş (ör. Takvim olay kartı E5, alttan sayfa E6; E7 yalnız Ayarlar gruplamasını alır, ekran içlerini almaz); bir işin bileti sapmayı üretmişse o iş (E3.5); değilse E3.7. Karar bekleyen ya da kapsam dışı bulgu da sahibi ve vadesiyle kayda girer. Yer boş kalırsa sörvey kırmızıdır.
- **Alet sürümü ile ölçülen kodun sürümü ayrı sabitlenir.** Sörvey eski bir commit'te koşacaksa alet o ağaca kopyalanır; raporda iki sürüm de yazılır.
- Makinenin göremediği yerler (görünüş kalitesi, boşluk ritmi, hiyerarşi) **iki** işi yapmamış okurun **aynı örneklem** üzerindeki bağımsız kararlarıyla kapanır. Uyum (yüzde ve kappa) raporlanır; ayrılıklar üçüncü bir okumayla değil, DESIGN.md kuralına bağlanarak çözülür, bağlanamayan ayrılık Fatih'e yazılır. Okurlar yalnız makine kapısından sonra çağrılır (ADR-0034). Görsel bulgular kapanışta aynı örneklemle yeniden sınanır.
- Veri yazan istekler engellenir; giriş bilgisi yalnız koddan okunur. Kapsam: GMİM, Ar.Gör ve Temsilci.

**Sörvey raporu ve dağıtım:**
- Rapor git içinde, istişare klasöründe durur: yöntem, kural tablosu, bulgu tablosu, tahmin ile sonuç, okur uyumu.
- E4–E7'ye düşen bulgular ekran listesindeki ilgili satıra "sörvey girdisi" olarak bağlanır; ekran listesi §6'ya her iş için doğrulanabilir bir **devir koşulu** girer: o işin spec'i kendi bulgularını kimlikleriyle anar ve her birine sınanabilir bir kabul maddesi yazar. Bulgusu olmayan iş için de "ölçüldü, bulgu yok" kaydı ve koşu bağlantısı durur.
- **Devir provası:** işi yapmamış bir okur, yalnız ekran listesindeki bağlantıyla bir bulguyu yeniden üretir ve onun için sınanabilir bir kabul maddesi yazar. Prova geçmeden E4 spec'inin yazımı açılmaz.
- E3.5'e düşen bulgular E3.5'in bilet klasörüne yazılır ve E3.7'nin kabulüne açık bağımlılık olur.
- E3.7'ye kalanlar toplu biletlere ayrılır: aynı kalıp ve aynı parçaya dokunan bulgular tek bilette toplanır. Bilet sayısı bulgu sayısından değil, parça sayısından çıkar.

**E3.7 düzeltmeleri:**
- Yalnız başka işin açmayacağı ekranlarda: Onaylar, Görevlendirme sırası (açılış hâli hariç; o E3.5'te), Personel ve kişi kaydı, Duyurular (Peek istisnası hariç; o E4'te), Hesap, Raporlar, yönetim ekranları, giriş ekranı, kabuk.
- "Var olanı kullan" (ADR-0033): düzeltme katalogdaki kalıbı ve parçayı kullanır. Yeni kalıp, ortak parçaya yeni kip ya da yeni görsel biçim yoktur. Gerekirse iş durur ve yazar.
- Bulgu DESIGN.md'nin yanlışını gösteriyorsa DESIGN.md mutabakat yöntemiyle düzelir. Kayıtlı kararla çelişiyorsa yeni karar kaydı yazılır (etki taramasıyla, ADR-0032).
- Her düzeltme, sörvey satırını kapatan commit kimliğiyle rapora yazılır.

**Kalıp ve parça (ADR-0033 madde 2):** E3.7 yeni biçim seçmez. Her düzeltme, bulgunun kural sütunundaki katalog kalıbını ve parçasını adıyla kullanır. Katalogda karşılığı olmayan bir bulgu çıkarsa E3.7 onu düzeltmez; yeni kalıp kararı olarak Fatih'e yazılır.

**Ölçütler (bugün → hedef):**
- Ölçülen boyut: durum 1 (yalnız kayıt açık) → 3; genişlik ve tema ayrı boyut; kapsam manifestosu yok → var, "ölçülemedi" hücresi 0.
- Kapanmış ekranlarda bilinen uyumsuzluk: ölçülmedi → ilk koşu temel çizgi; E3.7 kapsamındaki ekranlarda kabulde 0.
- Yeri dolu bulgu: — → %100.
- Sörvey girdisi taşıyan E4–E7 satırı: 0 → bulgusu olan her satır.
- Kendini doğrulamama: `6a8860d`'de Sıra açılış hâli → kırmızı. Kırmızı vermesi beklenen öteki örnekler (ikinci mutabakatın ilk koşuda kaçırıldığını gösterdiği satırlardan makinenin ölçebildikleri) **koşudan önce** seçilir ve her biri sapmanın gerçekten bulunduğu commit'e bağlanır; belge değişikliğiyle kapanmış olanlar seçilmez.
- Okur uyumu: iki okur, aynı örneklem; yüzde ve kappa raporlanır.
- Devir provası: geçti → E4 spec'i açılır.

## Etki

Etki taraması ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Sörvey: hepsi. Düzeltme: kuyruk (Onaylar), Sıra, rehber (Personel), liste ve ayarlar (Hesap, Raporlar, yönetim ekranları), giriş ve kabuk; Duyurular yalnız Peek istisnası dışında |
| Kalıplar | Sörvey: kataloğun bütün kalıpları. Düzeltme: bulguların kalıpları; yeni kalıp yok |
| Ortak parçalar | Bulgulara göre, yalnız katalogdaki parçalar; ortak parçaya yeni kip yok |
| Değişen kararlar | ADR-0029 madde 2 (Sıra'nın "seçim yokken tam genişlik" istisnası kalkar; Fatih 2026-12-07) — yeni karar kaydı E3.5-14'te yazılır ve ADR-0029'un durum satırına karşı işaret konur. Başka bulgu kararla çelişirse yeni karar kaydı etki taramasıyla yazılır |
| DESIGN.md | "Ekran tipleri ve gezinme" tablosunun Sıra satırı ve "Görevlendirme sırası" bölümü (E3.5-14, karar kaydıyla aynı commit). Başka bulgu DESIGN.md'nin yanlışını gösterirse ilgili bölüm mutabakat yöntemiyle düzelir |

## Testing Decisions

- İyi test dış davranışı sınar. Sörvey "bu ekran bu durumda hangi kalıpla görünüyor" sorusuna tarayıcıda bakar; bileşenin iç yapısına bakmaz. Kalıp testi ise hızlı regresyon için statik kalır.
- **Kural tablosu ve bulgu çıkarma:** saf işlevler olarak birim testli. Ölçüm satırı ile kural tablosundan bulgu üretilir; yer atanır; yeri boş bulgu hata verir; bilinmeyen kalıp kimliği hata verir. Prior art: envanter sayım testleri, kanıt betiği testleri.
- **Kalıp testine açılış hâli kuralı** (ilk bilet, E3.6'dan devir): önce kırmızı; bugünkü uçta Görevlendirme sırası düşer. Prior art: kalıp uygunluk testi, gezinme kural testi (SERBEST/IZIN).
- **Kabul kendini doğrulamaz:** sörvey (alet bugünkü sürümüyle, kod `6a8860d`) Sıra açılış hâlini ve önceden seçilmiş örnekleri kırmızı verir. Vermiyorsa E3.7 sörveyi bitmemiştir.
- **Kapsam manifestosu:** bir hücre ölçülemeyince koşu kırmızı verir (denenir); "uygulanmaz" hücresi gerekçesiz kalırsa kırmızı.
- **E3.7 kabulü:** düzeltmeler birleştikten sonra sörvey, E3.7 kapsamındaki ekranlarda 0 bulgu verir. Kalıp testi, belge denetimi, gezinme yürüyüşü yeşil; taşma 0 (320–1440, açık/koyu).
- **Problem Statement tarayıcıda:** kabul raporu Görevlendirme sırası, Onaylar ve Personel'in açılış ve kayıt açık hâllerini 1440 ve 1280'de yan yana gösterir.

## Out of Scope

- E4–E7'nin açacağı ekranlardaki bulguların düzeltmesi: o işlerin spec girdisi olur.
- E3.5'in açık kutuları ve Görevlendirme sırasının açılış hâli: E3.5'te kapanır (E3.5-14, E3.5-15).
- Bölüm Başkanı, Dekan, DUİM sörveyi: ilk koşu GMİM, Ar.Gör ve Temsilci; genişletme ayrı karar.
- Sörveyin CI'a alınması: yeni araç kararı (Fatih).
- Şema işleri (Ş1–Ş3).
- Yeni kalıp, yeni görsel biçim, yeni özellik (ör. önizleme kartına rol tablosundaki eksik içerik): bulgu olarak yazılır, düzeltilmez.

## Further Notes

- **Skill sırası:**
  - Sörvey aleti: `codebase-design` (durum boyutu ve kural tablosunun dikişi) → `tdd` (kural tablosu, bulgu çıkarma, yer ataması önce kırmızı) → `writing-for-agents` (runbook).
  - Sörvey ve dağıtım: `impeccable` (critique; yalnız makinenin göremediği görünüş yargısı, katalog içinde) → `better-writing` (rapor).
  - Düzeltme biletleri: `impeccable` → `tdd` → ilgili `better-*` skill'i (erişilebilirlik, düzen, yazı) → `code-review` (üç eksen: standartlar, spec, tasarım uyumu; `docs/agents/code-review.md`).
  - Kapanış: `better-writing` (değişiklik günlüğü), `domain-modeling` (sözlüğe "sörvey" ve "durum" gerekiyorsa).
- **Dosya sahipliği:** envanter betiği, kural tablosu ve runbook'u; kalıp testinin manifestosu (durum alanı); sörvey raporu (istişare klasörü); ekran listesinin E4–E7 satırlarındaki "sörvey girdisi" ve E3.7 satırı; düzeltme defteri; E3.7 kapsamındaki ekran dosyaları. E4–E7'nin ekran dosyalarına (Görevler, Takvim, görev penceresi, Gelen kutusu) dokunulmaz.
- **Etki alanı:** sörvey bütün ekranlar; düzeltme yalnız E3.7 kapsamındaki ekranlar.
- **Görsel kalite kapısı** (gezinme modeli §8, ADR-0034): her düzeltme bileti kalıp testi ve belge denetimi çıktısı, envanter karşılaştırması, 1440/1280/390 görüntüleri (koyu tema dahil), skill listesi ve gezinme yürüyüşünü kanıt olarak taşır. İşi yapmamış okur ve Fatih'in gözü yalnız makine kapısından sonra gelir.
- **Yürüyüş:** düzeltmeler bir geçişe dokunursa gezinme yürüyüşü yeniden koşar ve geçer (AGENTS.md altın kural 8).
- **Sıra:** E3.7-01 (açılış hâli ölçümü) → E3.5-14 (Sıra Personel gibi; 01 ile birlikte birleşir) → E3.5-15 (E3.5 yeniden kabul) ; E3.7-02 (alet, 01'den sonra) → E3.7-03 (tam sörvey, 15'ten sonra) → E3.7-04 (devir ve prova; E4 spec'ini açar) ‖ E3.7-05 (düzeltme biletlerinin yazımı) → düzeltme biletleri → E3.7 kabul. E3.7 düzeltmeleri E4 ile dosya çakışması yoksa paralel yürüyebilir.
- **Dış göz:** Codex (gpt-6.2-sol, high) spec ve bölünmeyi inceledi ([rapor](../istisare/2026-12-07-kapanmis-isler-sorveyi/dis-goz-codex.md)); üç engelleyici bulgu işlendi: Sıra kararı (Fatih), kapsam manifestosu ve ölçülemeyen hücre, davranış/parça üzerinden yer ve devir koşulu; önemli ve küçük bulgular (alet/kod sürümü, iki okur, sayım birimi, devir provası, 04'ün bölünmesi) işlendi.
- **Tahmin** (sonuçtan önce; sözleşme §6): E4–E7'nin açmayacağı ekranlarda 15–30 bulgu; yarıdan fazlası durum türünden (açılış, yığın, telefon, koyu). Doğrulanırsa ders: kalıp uygunluğu parça düzeyinde değil, durum düzeyinde tanımlanmalı.
- **Düzeltme defteri:** 2026-12-07'deki iki Fatih düzeltmesi defterde. Biri amacın tarayıcıda yeniden üretilmesi, öbürü yeni işin Fatih'in "yap"ını beklemesi. Bu spec ikisinin kontrolünü taşır (hikâye 19–20, ön koşullar).
