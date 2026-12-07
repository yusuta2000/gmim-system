# E3.7 sörvey ölçümü

## Kendini doğrulama örnekleri

Bu liste `6a8860d` üzerindeki tarayıcı koşusundan önce yazıldı. [İkinci mutabakatın](../2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md) yalnız kod değişikliğiyle kapatılan ve tarayıcıda ölçülebilen örnekleri seçildi.

| Beklenen bulgu | Ölçülen ağaç | Sapmanın kaynağı | Gözlem |
|---|---|---|---|
| `sira-ilk-secim` | `6a8860d` | Sıra kişi seçilince bölünüyor | Temsilci, 1440, açık tema, daha kişi seçmeden liste ve kayıt yan yana mı? |
| `gorevler-secili-satir` | `6a8860d` | İkinci mutabakat #36. `124cba2` açık göreve seçili görünüm ekledi | Kaydı aç, liste satırında `aria-current` var mı? |
| `takvim-bugun-kosesi` | `6a8860d` | İkinci mutabakat #46. `75803f6` gün ızgarasının köşesini düzeltti | Geniş görünümde bugünün ızgara hücresinin köşesi 0 px mi? |
| `takvim-takvim-secici` | `6a8860d` | İkinci mutabakat #75. `773aadd` “Kimin takvimi” alanına ortak ölçüleri verdi | Kenar rengi ve yükseklik ortak giriş alanıyla aynı mı? |

Kısmi koşu için `SADECE=sira,gorevler,takvim OLCUM_DILIMI=admin:1440:acik` kullanılır. Alet ve ölçülen kod sürümü ayrı yazılır.


## İlk karşılaştırma sonucu

| Alet | Ölçülen kod | Kapsam | Sonuç |
|---|---|---|---|
| `19636a9` | `6a8860d` | Temsilci, 1440 px, açık, üç yüzey × üç durum | 9 ölçüldü, 0 ölçülemedi, 6 bulgu. Önceden seçilen 4 bulgunun tamamı yakalandı. Ek iki bulgu Sıra'nın yerleşim kayması ve kapat düğmesiydi. |
| `19636a9` | `19636a9` | Aynı dilim | 9 ölçüldü, 0 ölçülemedi, 0 bulgu. |
| `19636a9` | `19636a9` | Temsilci, 1440 px, koyu, giriş, kabuk, görev penceresi, üç yönetim ekranı ve dönem onayı | 9 ölçüldü, 0 ölçülemedi, 0 bulgu, 18 gerekçeli uygulanmaz. |

Üç koşuda giriş sonrası engellenen yazma isteği 0. Yerel raporlar `local-artifacts/olcum/e3-7/{sorvey-ornek-6a8860d,sorvey-ornek-uc,sorvey-ornek-kabuk}/sorvey.md`. Kısmi koşular tam sörvey kabul kanıtı değildir.


## E3.7-03 sörvey sonucu

| Ölçüt | Sonuç |
|---|---:|
| Yüzey | 58 |
| Kapsam hücresi | 2.088 |
| Ölçüldü | 580 |
| Uygulanmaz, gerekçeli | 1.508 |
| Ölçülemedi | 0 |
| Otomatik kontrollerde bulgu | 0 |
| Engellenen yazma isteği | 0 |

GMİM Ar.Gör ve Temsilci, 1440/1280/390 px, açık ve koyu. Ölçülen uygulama `1044b36`. İlk alet `1044b36`, düzeltilen ölçüm adımları `884055a`. Her hücre, kaynak koşusu ve alet sürümüyle birlikte birleşik raporda durur. İlk koşu 512 ölçüm, 56 ölçülemeyen hücre ve iki taşma uyarısı verdi. Pencere adımları ve Görevler yığını gerçek erişim yollarıyla tekrar ölçüldü. 390 px Sıra ve Personel kişi kayıtlarında görülen uyarı, ölçümün iç boşluğa uzanan satırı taşma saymasından kaynaklandı. Dış genişlik 390/390 px, satırın sağ ucu 382 px. Düzeltilen ölçüm aynı ekranları yeniden koştu.

[Kapsam manifestosu ve kural tablosu](../../../scripts/olcum/envanter/sorvey-kapsami.mjs) her yüzeyi, durumunu, ölçülen davranışı ve bulgunun yerini tanımlar. `sorvey.json` hücre sonuçlarını ve gerekçeleri içerir. Bulgular kural, davranış veya parça ve yüzey başına sayılır. Aynı bulgunun farklı rol, genişlik ve tema görüntüleri kanıt olarak eklenir.

Yerel sonuç `local-artifacts/olcum/e3-7/sorvey-03-sonuc/sorvey.md`; hücre, ölçüm, görüntü ve sürüm ayrıntıları aynı klasörün `sorvey.json`, `ekran/` dosyalarında. İlk koşu `sorvey-03/`, düzeltme koşuları `sorvey-tekrar/` ve `sorvey-tasma-tekrar/` altında. Aynı kapsamı tek çalıştırmada üretmek için [runbook](../../runbooks/arayuz-envanteri.md#sörvey).

| Bulgu | Ekran, durum, rol, genişlik ve tema | Kural | Kanıt | Yer |
|---|---|---|---|---|
| Otomatik kontrollerde bulgu çıkmadı | 580 ölçüm | Sörvey kural tablosu | Birleşik rapor ve ekran görüntüleri | — |

Gelen kutusu ret penceresinde mevcut bir bekleyen görevin tarayıcı yanıtındaki odak kartı ölçüldü. Haftalık program boşken yalnız tarayıcı yanıtında bir örnek satır kullanıldı. Çıktıda bu iki hazırlık hücre başına yazılıdır. Görev ve program verisi sunucuda değişmedi.

## Kayıt durumlarıyla tam tekrar

İlk raporun kural tablosu yatay taşmayı yalnız açılışta değerlendiriyordu. Birleştirilmiş ham veride açık kayıt ve yığında altı yüzeye yayılan 18 taşma işareti vardı. İşaretli hücreler önceki tarayıcı ölçümlerinden ve pencere adımı denemesinden geliyordu. `413b71d` kuralı üç duruma da uyguladı. Regresyon testi kayıt ve yığın taşması girildiğinde aynı yüzey için iki kanıtlı tek bulgu bekler. Test değişiklikten önce kırmızı, sonra yeşildi.

GMİM Ar.Gör ve Temsilci için 12 dilimin tümü yeniden ölçüldü. Uygulama `ab6eb9c`, sörvey kuralları ve özet `413b71d`. 58 yüzey ve 2.088 kapsam hücresinde 580 ölçüm, 580 doğrulanmış PNG, 1.508 gerekçeli uygulanmaz, 0 ölçülemedi, 0 otomatik bulgu ve 0 engellenen yazma isteği. Yeniden ölçümde açık kayıt ve yığın dahil sayfa genişliğini aşan hücre çıkmadı.

Yerel çıktı ana checkout'taki `local-artifacts/olcum/e3-7/sorvey-03-tek-kosu-ab6eb9c/` altında. `sorvey.md` özeti, `sorvey.json` ve 12 dilim dosyası hücre kanıtını, `ekran/` görüntüleri içerir. İlk koşunun kalibrasyon ve örneklem kayıtları yukarıda durur.

Görüntü alımı başarısızsa ya da rapor hazırlanırken görüntü dosyası eksik veya boşsa hücre “ölçülemedi” olur. Regresyon testinde eksik dosya önce çıkış 0, düzeltmeden sonra çıkış 1 verdi. Giriş yüzeyinde tarayıcıyla yapılan denemede görüntü yazılamadığında 1 ölçülemedi, görüntü yazıldığında 1 ölçüldü sonucu alındı. Tam tekrarın 580 ölçümü yeni denetimle de yeşil. Tarayıcı denemesinin yerel çıktısı `local-artifacts/olcum/e3-7/sorvey-goruntu-Ri3dN2/`.

## Bağımsız görsel okuma

Fatih 2026-12-07'de iki bağımsız görsel okumayı sırayla onayladı. İki okur da GPT-6.2 Sol ve orta eforla, ayrı bağlamda çalıştı. Her biri aynı 12 PNG'yi ve DESIGN.md'yi gördü. Örneklem `sorvey-03-sonuc` klasöründe, ölçülen kod `1044b36`. Önceki koşudaki hücre kaynakları `sorvey.json` dosyasında kayıtlı.

İşi yapmamış iki okur aşağıdaki 12 görüntüyü ayrı ayrı değerlendirir. Her okura aynı görüntüler, aşağıdaki brif ve [DESIGN.md](../../../DESIGN.md) verilir. Önceki bulgular ve diğer okurun değerlendirmesi, iki yanıt da teslim edilene kadar paylaşılmaz.

**Okur brifi.** Her görüntü için `kimlik | uygun/sapma | DESIGN.md kuralı ve varsa kalıp kimliği | görüntüdeki gözlem` biçiminde bir satır yaz. Görsel hiyerarşi, boşluklar, durumların okunabilirliği ve eylemlerin görünürlüğünü değerlendir. Birden çok sapma görürsen her birini aynı görüntü kimliğiyle belirt.

Görüntüler ana checkout'taki `local-artifacts/olcum/e3-7/sorvey-03-sonuc/ekran/` klasöründe. Yanıtları aşağıdaki görüntü kimlikleriyle eşleştir.

| Kimlik | Görüntü dosyası |
|---|---|
| 01 | `sorvey-sira-acilis-admin-1440-acik.png` |
| 02 | `sorvey-onaylar-acilis-admin-1280-koyu.png` |
| 03 | `sorvey-personel-yigin-admin-390-koyu.png` |
| 04 | `sorvey-gorevler-kayit-user-1440-koyu.png` |
| 05 | `sorvey-takvim-acilis-user-390-acik.png` |
| 06 | `sorvey-gelen-acilis-user-1280-acik.png` |
| 07 | `sorvey-veri-aktarimi-acilis-admin-390-koyu.png` |
| 08 | `sorvey-giris-acilis-user-390-acik.png` |
| 09 | `sorvey-gorev-penceresi-acilis-admin-1280-koyu.png` |
| 10 | `sorvey-hesap-acilis-user-390-koyu.png` |
| 11 | `sorvey-bagli-ad-onizleme-acilis-admin-1440-acik.png` |
| 12 | `sorvey-program-ekle-acilis-admin-390-acik.png` |

Yerel görüntülere erişim yoksa [runbook](../../runbooks/arayuz-envanteri.md#sörvey) ile aynı 12 hücreyi yeniden üret. İki okur aynı koşunun görüntülerini kullanır ve koşu sürümleri yanıtlara eklenir.

İki yanıt geldiğinde görüntü kimliğine göre eşleştir. Bir görüntüde en az bir sapma işaretlendiyse o görüntünün kararı “sapma”dır. Görüntü bazında aynı kararların oranını ve Cohen kappa'yı yaz. İki okur da tüm görüntülere aynı tek etiketi verirse anlaşma %100 ve kappa tanımsızdır. Görüş ayrılıklarını DESIGN.md kuralına bağla. Kurala bağlanamayan ayrılıkları karar için Fatih'e ilet.

### Okur kararları

| Görüntü | Birinci okur | İkinci okur |
|---|---|---|
| 01 Sıra | Sapma. Temsilci rolü dar liste satırını üçe çıkarıyor. | Sapma. Rol ayrı satırda. İlk kayıt seçili ve puanlar hizalı. |
| 02 Onaylar | Sapma. Liste tarihleri yılı göstermiyor. Seçim ve karar eylemleri belirgin. | Sapma. Liste tarihleri yılı göstermiyor. Onayla tek dolu vurgu. |
| 03 Personel yığını | Uygun. Görünen görev gövdesi düzenli. Geri satırı ve kaynak kap kadraj dışında. | Uygun. Gövde ve durum okunuyor. Yığın başı kadraj dışında. |
| 04 Görev kaydı | Uygun. Peek, kutusuz özellik ızgarası ve kabul eylemi görünür. | Uygun. Kapatma ve kabul eylemleri görünür. Kaynak liste kadraj dışında. |
| 05 Telefon Takvimi | Sapma. Seçili gün hücresinin zemini yuvarlatılmış. | Uygun. Bugün ve seçili gün ayrışıyor. |
| 06 Gelen kutusu | Sapma. Son güncellemeler takvim tarihi yerine göreli zaman gösteriyor. | Sapma. Aynı göreli tarih biçimi. Odak kartı ve ana eylem belirgin. |
| 07 Veri Aktarımı | Uygun. Açıklama ve dosya alanı ayrışıyor. Önizleme durumu belirgin. | Uygun. Dosya alanı etiketli ve boş durum okunuyor. |
| 08 Giriş | Sapma. Kapak başlığı bölüm seçimi başlığının yaklaşık iki katı ve daha baskın. | Sapma. Büyük kapak başlığı seçimi geri plana itiyor. Motif rengini de işaretledi. |
| 09 Görev penceresi | Sapma. Noktalı tarih, kalıcı etiketi görünmeyen başlık ve not, halka yerine alt çizgi. | Sapma. Aynı üç gözlem. Tek dolu gönderim düğmesi görünür. |
| 10 Hesap | Sapma. Şifre formu sayfa içinde. Katalogda şifre, pencere örneği olarak geçiyor. | Uygun. Kimlik, Görünüm ve Şifre değiştir, görev tablosundan önce. |
| 11 Kişi önizlemesi | Sapma. Kart kısa puan/sıra özetinde kalıyor. Rol tablosundaki alanlar eksik. | Uygun. Kartın eni, yüzeyi ve yazı sırası tutarlı. Tetikleyici kadraj dışında. |
| 12 Program ekle | Uygun. Alanlar etiketli, odak halkası belirgin ve Kaydet tek dolu vurgu. | Uygun. Başlık ve alanlar düzenli, Vazgeç ve Kaydet ayrışıyor. |

Görüntü düzeyinde 12 kararın 9'u aynıydı (%75). Ortak kararlar 5 sapma ve 4 uygun. Birinci okur 3 ek görüntüyü sapma olarak işaretledi. Beklenen rastlantısal uyum %47,22, Cohen κ **0,526**. Hesap, aşağıdaki uzlaştırmadan önceki bağımsız kararları kullanır.

05'te DESIGN.md'nin köşesiz ızgara kuralı ve `MonthGrid` üzerindeki `rounded-control` sınıfı sapmayı doğruluyor. 10'da DESIGN.md, Hesap'ta görünüm ve şifrenin onaylı görevler tablosundan önce geldiğini açıkça yazıyor. Hesap menüsündeki şifre penceresiyle sayfa içi form farklı giriş yolları. 11'de ikinci okurun uygun kararı kartın kabıyla ilgili. Birinci okurun işaretlediği içerik eksiği rol tablosunda tanımlanıyor ve E3.7 spec'i bu örneği kapsam dışında sayıyor. 08'de motifin bölüm rengini taşıması ADR-0007'de açıkça tanımlı. Başlık ölçeği ayrı bulgudur.

### Görsel bulgular ve yerleri

Kanıt sütunundaki sayılar yukarıdaki **görüntü kimlikleri**. Yeniden görmek için [sörvey komutunda](../../runbooks/arayuz-envanteri.md#sörvey) ilgili `SADECE` ve `OLCUM_DILIMI` değerlerini kullan. Örneğin 01 için `SADECE=sira OLCUM_DILIMI=admin:1440:acik`. Bulgular, aynı kuralı ve davranışı paylaşan görüntüleri bir kez sayar.

| Kimlik | Ekran ve durum | Kural ve beklenen davranış | Kanıt ve yeniden koşma | Yer | Sahip | Vade |
|---|---|---|---|---|---|---|
| G01 | Sıra, dar listeyle açılış | DESIGN.md Görevlendirme sırası ve Satır yüksekliği, `sira-satiri`. Rol görünürken dar liste satırı iki satırda kalır. | 01, `sira`, `admin:1440:acik`. Rol, ad ve meta ayrı satırlarda. | E3.7 | E3.7 uygulayıcısı | E3.7 kabulü |
| G02 | Onaylar, açılış | DESIGN.md Tarih tek biçim, `liste-satiri`. Sol listedeki tarihte yıl görünür. | 02, `onaylar`, `admin:1280:koyu`. Kuyruk yılı göstermeyen `short` biçimini kullanıyor. | E3.7 | E3.7 uygulayıcısı | E3.7 kabulü |
| G03 | Takvim, telefonda seçili gün | DESIGN.md Shapes. Seçili gün hücresi köşesiz. | 05, `takvim`, `user:390:acik`. Seçili düğmede `rounded-control` var. | E5 | Takvim uygulayıcısı | E5 kabulü |
| G04 | Gelen kutusu, son güncellemeler | DESIGN.md Gelen kutusu ve odak kartı, `liste-satiri`. Satırda takvim tarihi görünür. | 06, `gelen`, `user:1280:acik`. Göreli zaman kullanılıyor. | E7 | Gelen kutusu uygulayıcısı | E7 kabulü |
| G05 | Giriş, telefonda bölüm seçimi | DESIGN.md Typography, `page-title`. 28 px giriş başlığı ile onaylı editoryal kapakta ayrı ölçek arasında karar gerekliydi. | 08, `giris`, `user:390:acik`. Kapak başlığı 28 px bölüm seçiminin yaklaşık iki katı. | E3.7-09 · `8cd6888` · [ADR-0038](../../decisions/ADR-0038-giris-kapagi-baslik-olcegi.md) ile kapandı | Fatih | E3.7 kabulü |
| G06 | Görev penceresi, açılış | DESIGN.md Tarih tek biçim. Tarih alanı yerel tarayıcıda noktalı değer gösteriyor. E6, tarih biçimi kararını mevcut giriş ve klavye kullanımıyla birlikte sınar. | 09, `gorev-penceresi`, `admin:1280:koyu`. Yerel tarih alanında noktalı tarih. | E6 | Görev penceresi uygulayıcısı | E6 kabulü |
| G07 | Görev penceresi, açılış | DESIGN.md Inputs, `gorev-penceresi`. Başlık ve notun etiketleri yazarken de görünür. | 09, `gorev-penceresi`, `admin:1280:koyu`. Başlık ve notta `hideLabel` kullanılıyor. | E6 | Görev penceresi uygulayıcısı | E6 kabulü |
| G08 | Görev penceresi, ilk odak | DESIGN.md Inputs, `gorev-penceresi`. Başlık alanında odakta 2 px vurgu halkası görünür. | 09, `gorev-penceresi`, `admin:1280:koyu`. Odak alt çizgiyle gösteriliyor. | E6 | Görev penceresi uygulayıcısı | E6 kabulü |
| G09 | Bağlantılı ad, kişi önizlemesi | DESIGN.md Önizlemede ne görünür, `onizleme-karti`. Yetki tablosundaki içerik kapsamı ile kompakt özet arasında ürün kararı gerekli. | 11, `bagli-ad-onizleme`, `admin:1440:acik`. Kart yalnız ad, puan ve sırayı gösteriyor. | Kapsam dışı · önizleme kararı | Fatih | Önizleme işinin spec'inden önce |

[Sözleşme §6'daki](sozlesme.md#6-yeni-bilgi-hipotezi) tahmin E4–E7'nin açmayacağı ekranlarda 15–30 bulgu ve yarıdan fazlasının durum türünde olmasıydı. 12 görüntüde 9 görsel bulgu var. E3.7'ye düşen 3 bulgunun biri dar liste yerleşimine bağlı. Bir önizleme bulgusu kapsam dışında. Bu örneklem tahmin edilen sayı ve dağılıma ulaşmadı. Otomatik kontrollerde 0 bulgu vardı.

03'ün bağımsız okumaları tamamlandı. 05, G01'i 07 numaralı Sıra biletine, G02'yi 08 numaralı Onaylar biletine ve G05'i 09 numaralı giriş kararına bağladı. E3.5'e ayrılan bulgu çıkmadı. 04'ün bağımsız provası ve 06'nın son kabulü açık.

## Sonraki işler için sörvey girdileri

Aşağıdaki sayılar [tam tekrarın](#kayıt-durumlarıyla-tam-tekrar) ilgili yüzeylerindeki ölçümlerdir. Kabuğun bazı ölçümleri birden çok işi ilgilendirir. Görsel bulgular aşağıda kendi işlerine bağlı. Bağımsız devir provası açık.

### E4 Görevler

96 ölçüm, 0 otomatik bulgu. Görevler, görev sayfası, görev filtreleri ve Duyurular'ın kayıt açılışı için `gorevler`, `gorev-sayfasi`, `gorev-filtreleri`, `duyurular`, `duyuru-sayfasi` yüzeylerine bak.

E4'e ayrılan görsel bulgu çıkmadı.

Devir provası için kaydı bulunan geçmiş örnek `gorevler-secili-satir`. `6a8860d` yerel staging sunucusunda çalışırken `SADECE=gorevler OLCUM_DILIMI=admin:1440:acik OLCUM_KOD_COMMIT=6a8860d` ile [sörvey komutunu](../../runbooks/arayuz-envanteri.md#sörvey) koş. [İlk karşılaştırma](#ilk-karşılaştırma-sonucu) `6a8860d` üzerinde bu bulguyu yakaladı ve `19636a9` üzerinde aynı dilimde yeşil verdi.

### E5 Takvim

76 ölçüm, 0 otomatik bulgu. Takvim, haftalık program, sınav sayfası, olay kartı ve telefon sekmeleri için `takvim`, `haftalik-program`, `sinav-sayfasi`, `sinav-karti`, `telefon-sekmeleri` yüzeylerine bak.

**G03.** Telefon ızgarasında seçili gün düğmesinin zemini köşesiz olmalı. Bugünün ve seçili günün ayırt edilebilirliğini koru. [Görsel kanıt](#görsel-bulgular-ve-yerleri).

### E6 Görev penceresi ve gözetmen seçimi

24 ölçüm, 0 otomatik bulgu. Görev penceresi ve gözetmen seçimi için `gorev-penceresi`, `gozetmen-secici`, `gozetmen-degistir` yüzeylerine bak.

**G06, G07 ve G08.** Tarihin gösterim biçimini, başlık ve notun kalıcı etiketlerini ve klavye odağındaki 2 px vurgu halkasını pencere spec'inde kabul maddelerine bağla. [Görsel kanıt](#görsel-bulgular-ve-yerleri).

### E7 Gelen kutusu ve Ayarlar

52 ölçüm, 0 otomatik bulgu. Gelen kutusu ve yönetim gezinmesi için `gelen`, `diger`, `kenar-cubugu`, `telefon-sekmeleri` yüzeylerine bak. Yönetim ekranlarının içi E3.7 kapsamındadır.

**G04.** Son güncellemeler satırındaki tarih biçimini Gelen kutusu spec'inde kabul maddesine bağla. [Görsel kanıt](#görsel-bulgular-ve-yerleri).

## Düzeltme kanıtları

| Bulgu | Commit ve doğrulama |
|---|---|
| G01 · Sıra | `7ffac4f`. 1440 px'te Temsilci satırı üç satırdan ikiye ve 81 px'ten 61 px'e indi. 1280 ve 390 px'te meta ikinci satırda kaldı. 320 px'te 243 px genişliğindeki meta hücreler 252 px alana sığdı. Tarayıcıda uzun ad kısalırken rol ve “(siz)” görünür kaldı. 1279 px'te geniş liste satırı 44 px. |
| G02 · Onaylar | `a376fe9`. Tam tarih dar ekranda kesilmesin diye meta satırının başına alındı. Tarayıcıda 320, 390, 1280 ve 1440 px'te 12 örnek bildirimin tamamında yıl görünür kaldı. Normal ve puan belirleme uyarılı satır Onaylar ekran testinde doğrulandı. |
| G05 · Giriş | Fatih mevcut editoryal kapağı seçti. [ADR-0038](../../decisions/ADR-0038-giris-kapagi-baslik-olcegi.md) ve DESIGN.md kapak ile form başlıklarının ölçeklerini tanımlar. 08 numaralı örneğin tarayıcı ölçüsü 390 × 844 px, açık tema, 59,08/28 px. İki bölüm seçeneği ilk görünümde. |

G05 karar öncesi ölçüm, `1bbea83`. Bölüm seçimi ve giriş formu aynı `page-title` rolünü kullanır. Kapak kendi akışkan ölçeğini kullanır. Açık ve koyu temada ölçüler aynıydı.

| Görünüm (px) | Kapak başlığı (px) | Bölüm seçimi ve giriş formu başlığı (px) |
|---|---:|---:|
| 320 × 667 | 46,69 | 28 |
| 390 × 844 | 59,08 | 28 |
| 1280 × 900 | 97,68 | 24 |
| 1440 × 900 | 110,88 | 24 |

Sekiz koşuda da iki bölüm seçeneği ilk görünümde, yatay taşma 0. Her koşuda GMİM bağlantısı giriş formunu açtı. Yerel ölçüm ve sekiz görüntü `local-artifacts/olcum/e3-7/giris-09-baslangic-yaONYr/` altında. 390 × 844 açık tema görüntüsü, 08 numaralı örnekle aynı ekranı ve durumu gösterir.

07 ve 08 sonrası yerel çıktı `local-artifacts/olcum/e3-7/duzeltme-07-08-8sroeq_p/`. `envanter/` ve `koyu-dogrulanmis/` içindeki yan yana raporlarda 48/48 görüntü bulundu. Koyu 1440 px ilk ölçümünde Sıra'nın ilk kaydının başlığı yüklenmemişti. Tek başına tekrar koşusunda başlık ve ilk seçim ölçüldü. Koyu açılış karşılaştırması yeşil.

Tam envanter, `3863fd7` temel çizgisine göre iki artış gösterdi. Personel yığın başı, ilk ölçümde iç kayıt başlığı yüklenmeden sayfa başlığına göre sınıflandırıldı. Aynı iç kayıt adresi yerleşince, `810cc4a` ve `a376fe9` sürümlerinin ikisinde de geri bağlantısı kayıt başlığının 48 px üstündeydi. Telefonda Görevler'deki ölçüm açık kişi yığınına denk geldi. Aynı adres `810cc4a` ve `a376fe9` sürümlerinde beş `h3` bölüm başı gösterdi. Tam envanter raporu bu iki farkla kırmızı. 06 kabul koşusunda envanterin iki sürümde aynı kayıt durumunu ölçtüğü doğrulanır.

## E3.7-06 için doğrulanan kanıtlar

Yerel dosyalar ana checkout'taki `local-artifacts/olcum/e3-7/` altında. Bu kanıtlar kabul öncesi durumu gösterir. 03–05 tamamlanınca 06'nın son koşusu ve değerlendirmesi aynı ölçütlerle kaydedilir.

| Kontrol | Doğrulanan sonuç | Yerel dosya |
|---|---|---|
| Üç ekran yan yana | Açılış ve kayıt açık hâli, 12 rol/genişlik/tema koşusu ve 48 görüntü. Temsilcide 1280 px için liste/kayıt genişliği 400/630 px, 1440 px için 400/790 px. Seçimle genişlik farkı 0 px. Açılış özeti yeniden yeşil. | `acilis-sonra/acilis-yan-yana.html` |
| Açılışta yatay taşma | 320–1440 px arasında yedi genişlik, iki tema ve 56 ölçüm. Sayfa düzeyinde taşma 0. | `acilis-tasma.json` |
| Envanter karşılaştırması | `3863fd7` temel çizgisine göre kalıp artışı yok. Masaüstünde liste ve açık kayıt biçimi 2 → 2. Telefon Takvimi'nde temel çizginin kapsamadığı kayıt açma adımı iki rolde ölçülemedi. | `envanter-sonra/tablolar.md` |
| Gezinme yürüyüşü | 39 geçiş, 103 ölçülen satır, 0 kopuk. 16 satır ölçülemedi ve yürüyüş raporunda gerekçeleri var. | `gezinme-14-yesil/ozet.md` |
| Tam sörvey | 580 ölçüm, 0 ölçülemedi, otomatik kontrollerde 0 bulgu. Önceki dilimin başarısız tekrarda kullanılamadığı, 1 ölçüldü → 1 ölçülemedi denemesiyle doğrulandı. | `sorvey-03-tek-kosu-ab6eb9c/sorvey.md`, `sorvey-yeniden-WapCK9/` |

Devir provası, E3.7 düzeltmeleri, son kod incelemesi ve Fatih'in kabulü açık.

### 06 envanter ön kontrolü

`1bbea83` uygulama koduyla açık temada altı rol ve genişlik koşusu yapıldı. 110 ölçüm, 0 engellenen yazma isteği. Temel çizgideki bütün durumlar ölçüldü. Telefonda Görevler bölüm başı önceki artışı tekrarlamadı. Telefon Takvimi'ndeki iki kayıt açma eksiği temel çizginin kapsamı dışında.

Tam envanter kırmızı. Temsilci, 1440 px Personel iç kaydında ölçüm sayfa başlığına düştü. Geri bağlantısı “başlığın altında” sayıldı. Önceki kırmızı ölçüm 1280 px'teydi. Ar.Gör, 1440 px Sıra açılışında ilk satır seçiliydi ve bölme açıktı. Kayıt başlığı ölçümde eksikti.

Aynı iki dilim tek başına tekrarlandığında Sıra'nın ilk kayıt başlığı ölçüldü ve Personel'de geri bağlantısı iç kayıt başlığının üstündeydi. İki dilimin açılış karşılaştırması yeşil. 06'nın tam envanter koşulu açık. Kabul öncesi ölçümün kayıt başlığını beklediği doğrulanacak.

Yerel çıktılar `local-artifacts/olcum/e3-7/e3-7-06-on-kontrol-eo9F0t/` ve `local-artifacts/olcum/e3-7/e3-7-06-kayit-tekrar-JIQ21x/`.

### 06 kayıt başlığı bekleme doğrulaması

Tarayıcıda masaüstü kayıt başlığının görünmesi üç saniye geciktirildi. Önceki envanter Sıra'nın açılışında ve ikinci seçiminde kayıt başlığını kaçırdı. Envanter ölçmeden önce görünür başlığı bekleyince aynı deneme yeşil verdi. Gecikmeli Onaylar ve Personel iç kayıtlarında geri bağlantısı iç başlığın üstünde ölçüldü. Denemede değişen yalnız tarayıcıda başlığın görünme anıydı.

Yerel kırmızı ve yeşil kanıt `local-artifacts/olcum/e3-7/e3-7-06-gec-baslik-oPAEfx/` ve `local-artifacts/olcum/e3-7/e3-7-06-gec-baslik-yesil-LSGLgx/` altında.

Tam envanter tekrarında altı dilimde 110 ölçüm ve 0 engellenen yazma isteği. Karşılaştırma yeşil. Masaüstü liste + kayıt biçimi 2 → 2, geri bağlantısı ve kayıt başı 2 → 2, liste satırı 4 → 3. Temel çizgiden eksik durum 0. Telefon Takvimi'nde iki kaydın açılamaması, temel çizginin kapsamı dışındaki bilinen eksik. Yerel çıktı `local-artifacts/olcum/e3-7/e3-7-06-envanter-EA76X6/`. Açık tema açılış karşılaştırmasındaki 24 PNG bağlantısı doğrulandı.

## Devir provası (E3.7-04)

- **Okur:** İşi yapmamış bağımsız okur (`Claude Sonnet 5.5 (Medium)`). Yalnız [ekran listesi](../../design/urun-temeli/ekran-listesi.md) içindeki bağlantıları izleyerek salt okunur ölçüm ve okuma yaptı.
- **İzlenen yol ve G03 yeniden üretimi (E5):** Ekran listesi §1 E5 satırı → Sörvey girdisi → [E5 Takvim](#e5-takvim) → G03 (`05, takvim, user:390:acik`). Worktree kökünden `SADECE=takvim OLCUM_DILIMI=user:390:acik` ve `BASE`, `OLCUM_ARACLARI`, `OLCUM_CIKTI` değişkenleriyle `scripts/olcum/envanter/kosu.sh --sorvey` koşuldu. Sonuç `KISMİ YEŞİL · 3 ölçüldü · 0 ölçülemedi · 0 bulgu` (otomatik kontrolün bu kuralı kapsamadığı belgedeki kayıtla tutarlı).
- **Üreme kanıtı:** `local-artifacts/olcum/e3-7/devir-provasi-04/ekran/sorvey-takvim-acilis-user-390-acik.png` görüntüsünde seçili gün (8) yuvarlatılmış köşeli koyu kutu olarak göründü; [month-grid.tsx](../../../src/components/design-system/month-grid.tsx#L258) seçili gün düğmesinde `rounded-control` sınıfı doğrulandı.
- **Sınanabilir kabul maddesi (E5 / G03):** Kullanıcı rolüyle 390 px genişlikte Takvim → Sınavlar ayında bir gün seçildiğinde seçili gün hücresinin zemini köşesiz (`border-radius: 0`) olmalı; bugün (renkli rakam) ile seçili gün (dolu zemin) yine ayırt edilmelidir. Doğrulama: `month-grid.test.tsx` içinde seçili gün düğmesinin sınıf listesinde `rounded-control` bulunmaz; tarayıcıda `getComputedStyle(seçiliDüğme).borderRadius === '0px'` ve aynı dilimde yeniden koşuda görüntü köşesi düz olur.
- **E4 girdisi doğrulaması:** Bağlantı çözülüyor; 96 ölçüm, 0 otomatik bulgu, yüzey adları (`gorevler`, `gorev-sayfasi`, `gorev-filtreleri`, `duyurular`, `duyuru-sayfasi`), görsel bulgu çıkmadığı bilgisi, geçmiş örnek `gorevler-secili-satir` ile `6a8860d` komutu ve `19636a9` yeşil sonucu eksiksiz. Not: Geçmiş örneği koşmak için sunucunun `6a8860d` ağacından açılması gerekir (runbook'ta yazılı).
- **Belge notları (düzeltildi):** Komutların ilgili dal/worktree kökünden `BASE`, `OLCUM_ARACLARI` ve `OLCUM_CIKTI` verilerek koşulacağı ve provanın geçtiği ekran listesi §6'ya eklendi; G03 satırındaki `05` numaralı görüntü kimliğinin `sorvey-03-sonuc` örneklemi için olduğu, tekil yeniden koşuda dosya adının `sorvey-takvim-acilis-user-390-acik.png` olduğu not edildi.

## E3.7-06 son kabul koşusu

- **Son tam sörvey (`sorvey-06-kabul-2`, Turbopack, alet ve ölçülen kod `63e5445`):** 58 yüzey, 2.088 kapsam hücresi, **580 ölçüldü**, 1.508 uygulanmaz, **0 ölçülemedi**, **0 otomatik bulgu**, **0 engellenen yazma isteği**, **580/580 PNG** (hepsi boş değil). İlk `--webpack` denemesindeki (`sorvey-06-kabul`) 5 ölçülemedi ve 1 engellenen yazma isteğinin worktree'deki symlink `node_modules` kaynaklı olduğu; `node_modules` APFS copy-on-write klonu sonrası Turbopack tanı koşusunda (`sorvey-06-tani`, `user:1280:acik` ve `user:390:acik`: 5+5 ölçüldü, 0 ölçülemedi, 0 bulgu, 0 engellenen) ve tam kabul koşusunda 0'a düştüğü doğrulandı. Yerel çıktı: `local-artifacts/olcum/e3-7/sorvey-06-kabul-2/sorvey.md`.
- **Taze yan yana açılış (`acilis-06-kabul`):** Temsilci (Sıra, Onaylar, Personel) ve Ar.Gör (Sıra) için 1440 ve 1280 px, açık ve koyu temada açılış ve kayıt açık hâli ölçüldü: **YEŞİL**, çıkış 0, seçimle genişlik farkı **0 px** (1280 px'te liste 400 / kayıt 630 px; 1440 px'te liste 400 / kayıt 790 px). Yerel çıktı: `local-artifacts/olcum/e3-7/acilis-06-kabul/acilis-yan-yana.html`.
- **Gezinme:** `1044b36..HEAD -- src/` farkı 6 dosya (`point-row.tsx`/test, `approvals-screen.tsx`/test, `changelog.ts`, `envanter-sorvey.test.ts`); gezinme geçiş dosyası değişmedi. `local-artifacts/olcum/e3-7/gezinme-14-yesil/ozet.md` (39 geçiş, 103 ölçülen satır, 0 kopuk) geçerli.

### Bağımsız görsel yeniden sınama

`sorvey-06-kabul-2/ekran/` altındaki aynı 12 PNG (`01`–`12`, tümü mevcut ve boş değil) ve güncel `DESIGN.md` ile işi yapmamış iki bağımsız okur (`2× Claude Sonnet 5.5 (Medium)`, birbirinin yanıtını ve önceki `olcum.md` bulgularını görmeden) kör yeniden okuma yaptı.

- **E3.7 bulgularının kapanışı:** **G01** (`01 Sıra`, `7ffac4f`), **G02** (`02 Onaylar`, `a376fe9`) ve **G05** (`08 Giriş`, `8cd6888` / [ADR-0038](../../decisions/ADR-0038-giris-kapagi-baslik-olcegi.md)) iki okurda da kapandı; **E3.7 kapsamında 0 görsel bulgu.**
- **Uyum:** Katı `sapma` etiketleri (küçük notlar hariç) bazında 5/12 (%41,7, Cohen κ = 0,00; `gorsel-2` tüm görüntülere küçük/kırpım/fixture notu düştü); tüm notlar dahil 12/12 (%100, κ tanımsız).
- **Ayrılık çözümü ve Fatih'e açık notlar:**
  - *Kırpım / kadraj kaynaklı notlar (`03, 07, 11`):* Envanter ekran görüntüsü kırpımı nedeniyle yığın/sayfa başı veya tetikleyici kadraj dışında.
  - *Fixture verisi (`02, 06`):* `H1 …1796109…` gibi test başlıkları staging demo/test verisi artığıdır.
  - *E4–E7 ve kapsam dışı (`04, 05, 06, 09, 11`):* Görevler Peek (`04`), Takvim segmanı/boşluk (`05`), Gelen kutusu (`06`), Görev penceresi etiket/kontrast (`09`), Kişi önizlemesi kapsamı (`11`) ilgili sonraki işlere/karara bağlıdır.
  - *İki okurun ortak işaretlediği yeni karar gerektiren gözlemler ([ADR-0033](../../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md) gereği E3.7'de dokunulmadı, Fatih'e not):* koyuda devre dışı ana düğme kontrastı (`07, 10`), `07` Veri Aktarımı silme uyarısı vurgusu ve yerel dosya seçici (`ADR-0036` Form parçaları), `01` dar sol bölmede üç bloklu baş sıkışması, `08` Giriş bölüm satırı ok/ipucu ve kapak çizgi-metin çakışması ([ADR-0007](../../decisions/ADR-0007-giris-ekrani-imza-hareketi.md)).

### Üç eksenli code-review (`573fc57...HEAD`)

Üç bağımsız okur (`3× Claude Sonnet 5.5 (Medium)`) tarafından yürütüldü.

### Standards

- **Kesin ihlal:** (1) **ADR numarası çakışması:** Bu daldaki `docs/decisions/ADR-0036-sira-ilk-kisiyle-acilir.md` ile `main` dalındaki `ADR-0036-react-kural-skilleri.md` çakışıyor (ayrıca `main`'de `ADR-0037` ve `ADR-0038` dolu, bu dalda `ADR-0038-giris-kapagi-baslik-olcegi.md` var); `main`'e birleştirmeden önce bu daldaki ADR'ler `ADR-0039+` olarak numaralanıp atıflar hizalanmalı. (2) **Changelog dili:** `src/features/reports/changelog.ts` içindeki `2026-12-07-sira-satiri` ("dar listede", "ibaresi") ve `2026-12-07-sira-acilisi` (`added` boş) günlük Türkçe kuralı açısından işaretlendi → **`9829fec` ile düzeltildi**.
- **Yargı çağrıları:** `points-screen.tsx` içinde `useMemo`/kararlı referanslar, `point-row.tsx` içinde `queue`/`embedded` boolean dallanması (4. varyantta bölünmeli), `record-stack-step.tsx` export kapsamı, `kalip-uygunlugu.test.ts` regex kırılganlığı ve isimlendirme (`selectedInPane`, `scrollPage`). E3.7 kapsamında davranış bozan hata yok.

### Spec

- Önceki `olcum.md` ara durumunda okunan 03 okur uyumu ve 04/06 kapanış eksikleri bu kapanış koşusu ve belgeleriyle giderildi; G05 kapatan commit (`8cd6888`) yukarıdaki tabloya işlendi.
- Yargı/kapsam notları: [ADR-0038](../../decisions/ADR-0038-giris-kapagi-baslik-olcegi.md) ile giriş kapağına eklenen akışkan ölçek Fatih onayıyla istisna kararı olarak kaydedildi; `point-row.tsx` içinde Sıra satırına eklenen dar sütun yerleşimi (`24px`/`gap-1`) ve `app-shell.tsx` kaydırma sıfırlaması (`E3.5-14`) belgelendi.

### Tasarım uyumu

- Değişen ekran dosyalarının (`points-screen.tsx`, `personnel-record-page.tsx`, `approvals-screen.tsx`, `point-row.tsx`) `DESIGN.md` kalıp eşlemesi doğrulandı; adlı kurallara (`Kopuk geçiş yok`, `Adlı istisna`, `Don't` listesi) aykırılık yok.
- **Bulgu:** `DESIGN.md` "Görevlendirme sırası" dar satır açıklamasında Temsilci rolünün adın yanında birinci satırda durduğu ve satırın iki satırda kaldığı yazılı değildi → **`9829fec` ile `DESIGN.md`'ye eklendi**. `point-row.tsx`'teki `24px`/`gap-1` ve `approvals-screen.tsx` meta sırası düşük/bilgi notu olarak kaydedildi.
