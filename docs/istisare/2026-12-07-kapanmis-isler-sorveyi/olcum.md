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

Fatih 2026-12-07'de iki bağımsız değerlendirmenin şimdilik açık kalmasını istedi.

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

[Sözleşme §6'daki](sozlesme.md#6-yeni-bilgi-hipotezi) tahmin, E4–E7'nin açmayacağı ekranlarda 15–30 bulgu ve yarıdan fazlasının durum türünde olmasıydı. Otomatik kontrollerde 0 bulgu çıktı. Tahminin son karşılaştırması, iki okurun bulguları aynı sayım kuralıyla rapora işlendiğinde yapılır.

E3.7-03'ün görsel okuması tamamlanınca bilet 04 devir ve 05 düzeltme biletleri açılır. Ardından düzeltmeler ve 06 kabulü gelir.

## Sonraki işler için sörvey girdileri

Aşağıdaki sayılar [tam tekrarın](#kayıt-durumlarıyla-tam-tekrar) ilgili yüzeylerindeki ölçümlerdir. Kabuğun bazı ölçümleri birden çok işi ilgilendirir. Görsel okuma ve devir provası açık. Görsel okumalar tamamlanınca her bulgu, değişmesi gereken davranışın veya parçanın işine yazılır.

### E4 Görevler

96 ölçüm, 0 otomatik bulgu. Görevler, görev sayfası, görev filtreleri ve Duyurular'ın kayıt açılışı için `gorevler`, `gorev-sayfasi`, `gorev-filtreleri`, `duyurular`, `duyuru-sayfasi` yüzeylerine bak.

Devir provası için kaydı bulunan geçmiş örnek `gorevler-secili-satir`. `6a8860d` yerel staging sunucusunda çalışırken `SADECE=gorevler OLCUM_DILIMI=admin:1440:acik OLCUM_KOD_COMMIT=6a8860d` ile [sörvey komutunu](../../runbooks/arayuz-envanteri.md#sörvey) koş. [İlk karşılaştırma](#ilk-karşılaştırma-sonucu) `6a8860d` üzerinde bu bulguyu yakaladı ve `19636a9` üzerinde aynı dilimde yeşil verdi.

### E5 Takvim

76 ölçüm, 0 otomatik bulgu. Takvim, haftalık program, sınav sayfası, olay kartı ve telefon sekmeleri için `takvim`, `haftalik-program`, `sinav-sayfasi`, `sinav-karti`, `telefon-sekmeleri` yüzeylerine bak.

### E6 Görev penceresi ve gözetmen seçimi

24 ölçüm, 0 otomatik bulgu. Görev penceresi ve gözetmen seçimi için `gorev-penceresi`, `gozetmen-secici`, `gozetmen-degistir` yüzeylerine bak.

### E7 Gelen kutusu ve Ayarlar

52 ölçüm, 0 otomatik bulgu. Gelen kutusu ve yönetim gezinmesi için `gelen`, `diger`, `kenar-cubugu`, `telefon-sekmeleri` yüzeylerine bak. Yönetim ekranlarının içi E3.7 kapsamındadır.

## E3.7-06 için doğrulanan kanıtlar

Yerel dosyalar ana checkout'taki `local-artifacts/olcum/e3-7/` altında. Bu kanıtlar kabul öncesi durumu gösterir. 03–05 tamamlanınca 06'nın son koşusu ve değerlendirmesi aynı ölçütlerle kaydedilir.

| Kontrol | Doğrulanan sonuç | Yerel dosya |
|---|---|---|
| Üç ekran yan yana | Açılış ve kayıt açık hâli, 12 rol/genişlik/tema koşusu ve 48 görüntü. Temsilcide 1280 px için liste/kayıt genişliği 400/630 px, 1440 px için 400/790 px. Seçimle genişlik farkı 0 px. Açılış özeti yeniden yeşil. | `acilis-sonra/acilis-yan-yana.html` |
| Açılışta yatay taşma | 320–1440 px arasında yedi genişlik, iki tema ve 56 ölçüm. Sayfa düzeyinde taşma 0. | `acilis-tasma.json` |
| Envanter karşılaştırması | `3863fd7` temel çizgisine göre kalıp artışı yok. Masaüstünde liste ve açık kayıt biçimi 2 → 2. Telefon Takvimi'nde kayıt açmanın iki ölçüm eksiği önceki temel çizgide de kayıtlı. | `envanter-sonra/tablolar.md` |
| Gezinme yürüyüşü | 39 geçiş, 103 ölçülen satır, 0 kopuk. 16 satır ölçülemedi ve yürüyüş raporunda gerekçeleri var. | `gezinme-14-yesil/ozet.md` |
| Tam sörvey | 580 ölçüm, 0 ölçülemedi, otomatik kontrollerde 0 bulgu. Önceki dilimin başarısız tekrarda kullanılamadığı, 1 ölçüldü → 1 ölçülemedi denemesiyle doğrulandı. | `sorvey-03-tek-kosu-ab6eb9c/sorvey.md`, `sorvey-yeniden-WapCK9/` |

İki bağımsız görsel okuma, devir provası, son kod incelemesi ve Fatih'in kabulü açık.
