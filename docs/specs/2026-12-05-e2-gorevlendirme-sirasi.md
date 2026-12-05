# E2: Görevlendirme sırası

Durum: `ready-for-agent` · 2026-12-05 · Ekran listesinin ikinci işi ([ekran-listesi.md](../design/urun-temeli/ekran-listesi.md)). E1'e bağlı değil.

Bağlı belgeler:
- [ADR-0023](../decisions/ADR-0023-adalet-gorunurlugu.md): kim neyi görür; bu spec onun uygulamasıdır;
- [gezinme modeli](../design/urun-temeli/gezinme-modeli.md): "Sıra" ekran tipi (§1), sekmeler (§4), envanter (§5), görsel kalite kapısı (§8);
- [değişmezler](../design/urun-temeli/degismezler.md): Y8 (sıranın yönü ve dili) tutturulur, G3 düzelir;
- PRODUCT.md ölçütleri H1, D1; GLOSSARY.md "Görevlendirme sırası", "Adalet ölçüsü", "Eşit pay";
- yerel bilet takibi: `.scratch/e2-gorevlendirme-sirasi/`.

## Problem Statement

Bir Ar.Gör yeni bir görev alınca "neden yine ben?" diye soruyor. Bugün Puan Tablosu bu soruya yarım cevap veriyor:
- **Eşit paya göre yer yok.** Kişi kendi puanını (400) ve sırasını (6/10) görüyor. Bölüme düşen işin ne kadarını aldığını, payının altında mı üstünde mi olduğunu görmüyor.
- **Başkasının yükü yalnız tek sayı.** Ar.Gör başkalarının yalnız adını, puanını ve sırasını görüyor. "En son kime iş gitti?", "Bu dönem kim kaç iş aldı?" soruları cevapsız.
- **Dil sıranın yönünü bozuyor.** Ekranın adı "Puan Tablosu", indirme düğmesi "Sıralamayı Excel olarak indir". Bu, başarı sıralaması gibi okunuyor. Oysa başta olmak "en az iş almış" demek.

Bölüm Başkanı ve Dekan da dağılımı denetlemek için aynı eksikle karşılaşıyor: eşit paydan sapma hiçbir ekranda yok.

Yürüyüş ölçümü (2026-12-04): H1 üç parçanın ikisini tutuyor (kural ve kendi puanı var, eşit paya göre yer yok). D1 tutmuyor. Y8 ekran dilinde tutmuyor.

## Solution

Puan Tablosu **Görevlendirme sırası** olur. Adres aynı kalır (`/points`); e-posta bağlantıları ve yer imleri kırılmaz.

- **Ad ve dil.** Kenar çubuğunda "Görevlendirme sırası", telefon sekmesinde "Sıra". "Sıralama", "puan sıralaması", "lider" dili hiçbir yerde kalmaz.
- **Ekranın başında:** sıradaki kişi, yazılı sıra kuralı ve **eşit pay**. Kural iki cümledir: kimin başta durduğu ve eşit puanda ne olduğu. Eşit pay, nasıl hesaplandığıyla birlikte tek satırda yazar.
- **Sizin yeriniz.** Sırada yer alan kişi (Ar.Gör ya da Temsilci) kendi sırasını, puanını ve eşit paydan sapmasını ekranın başında görür. Bu, H1'in "kendi ekranında" şartıdır.
- **Her aktif kişinin satırında** (ADR-0023 madde 1): sıra, ad, puan, eşit paydan sapma, bu dönemki görev sayısı, son görev tarihi. Sapma işaretli sayıyla yazılır. Bölümün dağılımı tek ekranda okunur (D1); bunun görsel biçimi açıktır (aşağıda "Sapmanın görsel biçimi").
- **Telefonda** satır iki satıra iner: üstte sıra, ad, puan; altta sapma, görev sayısı, son görev.
- **Yönetici ek olarak** bugünkü gibi pasif kişileri ve herkesin barem dökümünü görür. Excel indirmesi yeni sütunları da verir; adı "Görevlendirme sırasını indir" olur.
- **Barem dökümü** yalnız kişinin kendisine ve yöneticilere açık kalır (ADR-0023 madde 2).

## User Stories

1. Ar.Gör olarak ekranın adında "Görevlendirme sırası" görmek istiyorum; böylece bunun bir başarı listesi değil, iş sırası olduğunu anlarım.
2. Ar.Gör olarak sıradaki kişiyi ekranın başında görmek istiyorum; böylece yeni görevin kime gideceğini bilirim.
3. Ar.Gör olarak sıra kuralını iki açık cümleyle okumak istiyorum; böylece neden o sırada durduğumu kendim anlarım.
4. Ar.Gör olarak eşit payı ve nasıl hesaplandığını görmek istiyorum; böylece "bana düşen" işin ne kadar olduğunu bilirim.
5. Ar.Gör olarak kendi sıramı, puanımı ve eşit paydan sapmamı ekranın başında görmek istiyorum; böylece listeyi taramadan yerimi bilirim.
6. Ar.Gör olarak eşit payın üstündeysem bunu artı, altındaysam eksi işaretle görmek istiyorum; böylece "çok mu az mı aldım" sorusunu tek bakışta cevaplarım.
7. Ar.Gör olarak her aktif kişinin sapmasını adıyla görmek istiyorum; böylece "başkası da az almış mı?" sorusunu cevaplayabilirim.
8. Ar.Gör olarak her aktif kişinin bu dönemki görev sayısını görmek istiyorum; böylece yükün yalnız puanla değil, iş adediyle de nasıl dağıldığını görürüm.
9. Ar.Gör olarak her aktif kişinin son görev tarihini görmek istiyorum; böylece en son kime iş gittiğini bilirim.
10. Ar.Gör olarak kendi satırımı listede ayırt edilmiş görmek istiyorum; böylece kendimi diğerleriyle hızla karşılaştırırım.
11. Ar.Gör olarak başkasının barem dökümünü görmemek istiyorum; böylece tartışma barem seçimine değil puana dayanır (ADR-0023 madde 2).
12. Ar.Gör olarak kendi satırıma basınca kendi barem dökümümü görmek istiyorum; böylece puanımın nereden geldiğini bilirim.
13. Ar.Gör olarak başkasının satırına basınca yalnız ADR-0023'ün açtığı bilgileri görmek istiyorum; iletişim bilgisi, yokluk ya da geri çevirme görmem.
14. Ar.Gör olarak pasif kişileri listede görmemek istiyorum (ADR-0023 madde 6).
15. Ar.Gör olarak telefonda aynı bilgileri iki satırlık satırlarda, yatay kaydırma olmadan görmek istiyorum.
16. Ar.Gör olarak telefon sekmesinde "Sıra" yazısını görmek istiyorum; böylece sekmenin ne olduğunu bilirim.
17. Ar.Gör olarak bu dönem hiç görev almamış bir kişide görev sayısının 0, son görevin "—" yazmasını istiyorum; böylece boş alanı hata sanmam.
18. Ar.Gör olarak eşit puandaki iki kişinin bugünkü kuralla (listedeki sıra) dizilmesini istiyorum; böylece sıra yeni ekranda değişmez.
19. Ar.Gör olarak sırada 1. olan kişinin sapmasının en düşük olmasını istiyorum; böylece sıra ile sapma birbiriyle hiç çelişmez.
20. Temsilci olarak kendi sırama, puanıma ve sapmama Ar.Gör gibi bakmak istiyorum; çünkü ben de görevlendirme sırasındayım.
21. Temsilci olarak sıradaki kişiyi ve yanında son görev tarihini görmek istiyorum; böylece görevi verirken "en son kime gitti?" diye ayrıca bakmam.
22. Temsilci olarak herkesin barem dökümünü görmeye devam etmek istiyorum; böylece bir puanın nereden geldiğini açıklayabilirim.
23. Temsilci olarak pasif kişileri ayrı bölümde, sırasız görmeye devam etmek istiyorum.
24. Temsilci olarak Excel indirmesinde sıra, puan, eşit paydan sapma, görev sayısı ve son görevi görmek istiyorum; böylece toplantıya dosya götürebilirim.
25. Temsilci olarak indirme düğmesinde "sıralama" yerine "görevlendirme sırası" yazmasını istiyorum.
26. Bölüm Başkanı olarak bölümün dönem puanını, kişi sayısını ve eşit payı ekranın başında görmek istiyorum; böylece dağılımı bir bakışta denetlerim (D1).
27. Bölüm Başkanı olarak her kişinin sapmasını bir bakışta görmek istiyorum; böylece uçtaki kişileri saymadan fark ederim (D1).
28. Bölüm Başkanı olarak görevlendirme sırasında yer almadığım için "Sizin yeriniz" alanını görmemek istiyorum.
29. Dekan olarak aynı görünümü GMİM ve DUİM için bölüm seçiciyle açmak istiyorum (D3); her bölümün eşit payı kendi kişileriyle hesaplanır.
30. Dekan olarak bir bölümün sayılarına öbür bölümün kişilerinin karışmamasını istiyorum (Altın kural 1).
31. Yönetici olarak sapmanın da sıra gibi toplam puandan hesaplanmasını istiyorum; böylece taşınan puanlar sırayı ve sapmayı aynı biçimde etkiler.
32. Yönetici olarak "bu dönem"in, son Dönem Yönetimi işleminden (sıfırla ya da taşı) bu yana demek olmasını istiyorum; böylece görev sayısı dönem başında sıfırdan başlar.
33. Yönetici olarak yardım ("?") metninde yeni sütunların ve eşit payın anlamını okumak istiyorum.
34. Yönetici olarak Raporlar → Değişiklikler'de bu değişikliğin günlük Türkçeyle yazılmasını istiyorum.
35. Yeni Temsilci olarak sıra kuralını ve eşit payı portalda yazılı bulmak istiyorum; böylece önceki Temsilci'ye sormam (S1).
36. Ekran okuyucu kullanan kişi olarak sapmanın sayısını ve yönünü metin olarak duymak istiyorum; görsel gösterim varsa yalnız destek olmalı.
37. Klavye kullanan kişi olarak satırlar arasında bugünkü gibi gezinip satırı Enter ile açmak istiyorum.
38. Koyu temada da sapmayı ve işaretleri okunur görmek istiyorum.
39. Aktif kişisi olmayan bir bölümde "Aktif araştırma görevlisi bulunmuyor" yazısını görmek ve eşit payın gösterilmemesini istiyorum.
40. Ana sayfadaki ve görev penceresindeki sıra gösteriminin bu ekranla aynı yönde ve aynı dilde kalmasını istiyorum (Y8).

## Implementation Decisions

**Ölçüt kararı (K1, Fatih onaylı, 2026-12-05).** Fatih anlaşmayı onaylayıp spec'i istedi.
- **Paydan sapma** kişinin toplam puanı eksi eşit paydır. Toplam puan, görevlendirme sırasının bugün kullandığı sayıdır. Böylece sıra ile sapma aynı sayıdan okunur: sırada daha önde olan kişinin sapması hiçbir zaman daha yüksek olmaz.
- **Eşit pay**, sırada yer alan aktif kişilerin (Ar.Gör ve Temsilci) toplam puanlarının toplamı bölü bu kişilerin sayısıdır. Bölüm Başkanı ve Dekan sayılmaz; pasif kişiler sayılmaz.
- Süreye göre düzeltme (ADR-0023 madde 3) yokluk kaydına bağlıdır, Ş3 ile gelir. O zamana kadar ekran ve yardım metni eşit payı "toplam puan ÷ kişi sayısı" olarak açıkça yazar.
- **"Bu dönem"** (görev sayısı ve son görev) dönem başından bugüne kadar olan onaylı görevlerdir.
  - **Dönem başı**, iki kaynaktan hangisi daha yeniyse odur: bölümün açık döneminin başlangıcı ve bölümün son Dönem Yönetimi işleminin (sıfırla ya da taşı) işlem günlüğündeki tarihi. İkisi de yoksa sınır yoktur, bütün onaylı görevler sayılır. Gerekçe: dönem tablosu canlıda henüz yok (migration taslakta); canlıya geçince de günlükteki son işlem açık dönemden yeni olabilir.
  - **Karşılaştırma gün bazındadır.** Görevin iş tarihi, dönem başının İstanbul saatine göre günüyle karşılaştırılır; o gün dahil. Böylece sıfırlamanın yapıldığı gün tarihli görevler yeni döneme girer. Görevde onay zamanı tutulmuyor (Ş1). Bu yüzden sıfırlamadan sonra geriye dönük tarihle girilen görev sayıya girmez, puanı ise toplama girer. Bu bilinen ve kabul edilen bir sapmadır; Ş1 ile kapanır.
  - **Yurtdışı Telafisi kayıtları** görev sayısına ve son göreve girmez; puanları toplam puana girmeye devam eder. Gerekçe: telafi yapılmış bir iş değil, yokluğun karşılığıdır.
- **ADR-0023 ile fark.** ADR-0023 madde 1 "dönem puanı" diyor. Bu ilk sürüm toplam puanı gösteriyor; "Taşı" ile taşınan puan da içinde. Sıra zaten bu puanla kurulduğu için sapma da onunla okunur. Fark ADR-0025'te açıkça yazılır.
- Bu kararlar ADR-0025 olarak yazılır (`domain-modeling` adımı). ADR-0024 numarası E1'e ait.

**Eşit pay tek yerde hesaplanır.** Hesap, görevlendirme sırasını hesaplayan modülün içinde, onun yanında bir saf fonksiyondur.
- Girdi: sırayı hesaplayan fonksiyonun girdisiyle aynı kişiler.
- Çıktı: eşit pay; bölümün toplam puanı; kişi sayısı; her sırada olan kişi için sapma.
- Pasif kişinin sapması yoktur. Aktif kişi yoksa eşit pay yoktur.
- Sapma ve eşit pay bir ondalığa yuvarlanır. Ekran ve Excel aynı yuvarlanmış değeri gösterir. Tam sayı olan değer ondalıksız yazılır ("12", "12,5").
- Ekran ve Excel indirmesi bu fonksiyonu çağırır. Başka yerde yeniden hesap yazılmaz (ADR-0023, Consequences).

**Dönem başını bulan fonksiyon** dönem modülünün sunucu tarafındadır. Girdisi bölüm, çıktısı tarih ya da "sınır yok"tur.
- Dönem tablosu yoksa hata vermez.
- "Tablo yok" tanıma kuralı bugün yalnız dönem işlemi ucunun içinde ve dışa açık değil. Kural dönem modülüne taşınır; dönem işlemi ucu ve yeni fonksiyon onu oradan alır.
- İşlem günlüğünde dönem işlemi iki biçimde yazılıyor: dönem servisi ve tablo yokken çalışan eski yol. İkisi de aynı bölüm ön ekini taşır; okuma ikisini de bulur.

**Puan ucu (GET, aynı adres) yanıtı genişler.** Bugünkü alanlar ve anlamları değişmez. Eklenenler:
- yanıtın kendisinde `fairShare`: eşit pay, bölümün toplam puanı, kişi sayısı, dönem başı (tarih ya da boş). Aktif kişi yoksa boş.
- her aktif kişide: `deviation` (sapma), `periodTaskCount` (bu dönem onaylı görev sayısı), `lastTaskDate` (bu dönem son onaylı görevin tarihi ya da boş). Pasif kişide bu alanlar yoktur.
- Görünürlük: bu üç alan, her okuyucuya, bölümdeki her aktif kişi için gelir (ADR-0023 madde 1). Barem dökümü (`details`) bugünkü kuralla yalnız yöneticiye ve kişinin kendisine gelir. Pasif kişiler bugünkü gibi yalnız yöneticiye gelir.
- Görev sayısı ve son tarih tek bir gruplu okumayla gelir (kişi başına bir satır). Kişi başına ayrı sorgu atılmaz. Bu okuma barem dökümünün okumasından ayrıdır.
- Pasif Ar.Gör kendi satırını bugünkü gibi görür. Satırında sapma, görev sayısı ve son görev yoktur. "Sizin yeriniz" alanı ona çıkmaz, çünkü sırada değildir.
- Barem dökümü bugünkü gibi bütün kayıtları sayar. Kişi kaydında döküm sayısı ile satırdaki dönem sayısı yan yana gelirse döküm etiketi aralığını söyler ("tüm kayıtlar"). Dökümün döneme göre süzülmesi bu işin dışında.

**Ekran (Sıra tipi, gezinme modeli §1).**
- Sayfa başlığı "Görevlendirme sırası". Kişi kaydının geri bağlantısı ve sayfa adı da aynı adı alır.
- Başta üç parça: sıradaki kişi; "Sizin yeriniz" (yalnız sırada yer alan okuyucuya); eşit pay ve hesabı. Sıra kuralı metni iki cümledir: "Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur."
- Liste sütunları: sıra, ad, puan, sapma (işaretli sayı; görsel biçimi aşağıda), görev sayısı, son görev. Sayı sütunları tabular rakamla yazılır (DESIGN.md Typography).
- **Sapmanın görsel biçimi açıktır (ADR-0027).** Spec yalnız ihtiyacı koyar: D1, yani bölümün dağılımı ve herkesin sapması tek ekranda bir bakışta okunur.
  - Biçimi `impeccable` seçer (`critique`, gerekirse `shape`). Sade sayı sütunu, satırda görsel, ekranın başında tek bir dağılım görseli ya da başka bir biçim olabilir.
  - Görsel seçilirse çizimini `dataviz` belirler: biçim, ölçek, renk, koyu tema.
  - Çıta örnekleri kaynağından açılıp bakılır; bellekten yazılmaz.
  - Seçim ve gerekçe, karşılaştırılan seçeneklerle birlikte bilete yazılır.
  - Bu madde için "spec ile çelişirse dur" kuralı geçerli değildir; biçim kararı uygulayan oturumundur.
  - Sabit şartlar: sayı ve yön metin olarak okunur ("eşit payın 12 puan üstünde"); görsel varsa ekran okuyucudan gizlenir; payın üstü ya da altı ceza gibi gösterilmez, çünkü sapmayı sıradaki konum ve iş yükü açıklar.
- Satırı tasarım sistemindeki puan satırı parçası çizer. Parça yeni sütunları isteğe bağlı alır. Ana sayfadaki Temsilci gelen kutusu ve parça vitrini bu sütunları vermez ve bugünkü gibi görünür.
- Masaüstünde satır tek satırdır, panelin tam genişliğini kullanır (DESIGN.md Layout). Puan satırı parçası zaten paneli dolduruyor. Ekran bileşenindeki "en fazla 640 px" yorumu eskidir ve güncellenir.
- Telefonda iki satır: üstte sıra, ad, puan; altta sapma, görev sayısı, son görev. Meta parçaları orta noktayla birleştirilmez (DESIGN.md "Bırakılanlar"); ayrımı tasarım sisteminin meta düzeni verir. Telefonda satır en az 56 px, dokunma hedefi 44 px.
- **DESIGN.md istisnası.** "Satır en fazla üç parça" kuralı liste satırları içindir. Sıra satırı karşılaştırılan sayı sütunları taşıyan bir tablodur. DESIGN.md'ye bu istisna yazılır.
- Sütun başlığı ekran okuyucudan gizli olduğu için her sayı hücresi görünmez bir etiket taşır ("görev sayısı 3", "son görev 3 Aralık 2026").
- Satıra basınca bugünkü kişi kaydı açılır (masaüstünde önizleme, telefonda sayfa). Kaydın yeniden tasarımı E3'ün işi.
- Tarih biçimi DESIGN.md'deki liste biçimidir ("3 Ara 2026").

**Dil (Y8).** Değişen metinler:
- kenar çubuğu ve sekme adı ("Görevlendirme sırası" / "Sıra");
- indirme menüsü ve Excel sayfa adı;
- erişilebilir bölge adları ("Puan listesi", "Puan sıralaması" → "Görevlendirme sırası");
- yardım ("?") metinleri: yönetici ve Ar.Gör sürümü;
- testlerin ortak metin sabitleri;
- "Puan Tablosuna dön" gibi geri bağlantılar.

"Sıralamaya dahil değil" → "Sırada değil" (pasif kişi satırıyla aynı söz).

Tarama kapsamı kullanıcıya görünen metinlerdir: ekran, yardım, menü, erişilebilir ad, Excel çıktısı. Dışarıda kalanlar:
- kod yorumları;
- dışarıdan gelen ana takip Excel'inin sayfa ve sütun adları (veri aktarımı onları okur, değiştirilmez);
- değişiklik günlüğünün eski kayıtları.

"Sıralama" ve "lider" Y8'den gelir; "Puan Tablosu" bu işin ad kararıdır.

**Excel indirmesi.** Mevcut sütunlara eşit paydan sapma, bu dönem görev sayısı ve son görev eklenir; değerler aynı saf fonksiyondan ve aynı dönem başından gelir. Yalnız yöneticiye açık kalır.

**Belgeler.**
- DESIGN.md: Puan Tablosu bölümü, önizlemede ne görünür (G3), telefon sekme adları, imza nesnesi cümlesi, Sıra satırının üç parça istisnası.
- Görünürlük matrisi: üç yeni alan ve kimin gördüğü.
- ADR-0002 madde 2 zaten ADR-0023'e bağlantı veriyor; değişmez.
- `degismezler.md`: G3 "düzeldi", Y8 dil notu kapanır.

## Testing Decisions

İyi test dışarıdan görüneni sınar: uç ne döndürüyor, ekranda ne yazıyor. İç değişken adlarını, sorgu biçimini ya da sınıf adlarını sınamaz.

**Sınama sınırları (iki):**
1. **Puan ucu**, sahte veritabanıyla. Örnek: mevcut puan ucu testi ve görünürlük matrisi testi. Sınananlar:
   - Ar.Gör her aktif kişinin sapma, görev sayısı ve son görevini alıyor; başkasının barem dökümünü almıyor; pasif kişiyi almıyor (`user` rolüyle negatif test, ADR-0002);
   - yönetici aynı alanları, herkesin dökümünü ve pasif kişileri alıyor;
   - eşit pay ve sapma: örnek kişilerle elle hesaplanmış değerler; sıra ile sapmanın tutarlılığı (sırada önde olanın sapması daha yüksek değil); eşit puanda bugünkü dizilme;
   - Başkan, Dekan ve pasif kişiler eşit paya katılmıyor; Dekan'da bölüm parametresine göre ayrı hesap;
   - dönem başı: açık dönem ile son dönem işleminden yeni olanı; tablo yoksa son dönem işlemi; hiçbiri yoksa bütün kayıtlar; diğer bölümün dönem işlemi sayılmıyor; iki günlük biçimi de bulunuyor;
   - sıfırlamanın yapıldığı gün tarihli görev sayılıyor (İstanbul günü);
   - Yurtdışı Telafisi kaydı görev sayısına ve son göreve girmiyor;
   - aktif kişi yokken eşit pay boş.

   Puan ucu testinin sahte veritabanı ve görünürlük matrisi testinin fikstürü bugün dönem tablosunu ve işlem günlüğünü tanımıyor; ikisine de eklenir. Görev sayısı okuması barem dökümünden ayrı bir gruplu okuma olduğu için sahte yanıtı da ayrı verilir.
2. **Görevlendirme sırası ekranı**, sahte API ile. Örnek: mevcut puan ekranı karakterizasyon testi. Sınananlar:
   - başlık ve dil (hiçbir yerde "sıralama" yok);
   - sıra kuralı, eşit pay satırı;
   - "Sizin yeriniz" Ar.Gör ve Temsilci'de var, Başkan ve Dekan'da yok;
   - sütunlar ve boş değerler (0 görev, "—");
   - sapmanın işaretli metni ve erişilebilir adı;
   - yönetici indirme menüsünün yeni adı.

Saf eşit pay fonksiyonu ayrıca tablo testleriyle sınanmaz; sınır 1 onu uç üzerinden kapsar. Uygulayan kişi hata ayıklarken sıra modülünün mevcut test dosyasına küçük tablo testi ekleyebilir (örnek: mevcut sıra testleri).

**Ölçüm ve kabul.**
- **Önce ölçümü** ilk bilette, kod değişmeden alınır: improve-ui ölçümü ve görüntüler, masaüstü ve telefon, Ar.Gör, Temsilci ve Başkan.
- **Yürüyüş betiği** A-4 (H1) ve D-1 (D1) bölümleriyle yeniden koşar. Hedef: H1 3/3, D1 evet.
- **Y8 taraması:** kullanıcıya görünen metinlerde "sıralama", "Puan Tablosu" ve "lider" geçmez. Kapsam ve istisnalar "Dil (Y8)" bölümünde. Ana sayfadaki sıra gösterimi ve görev penceresi de aynı dili kullanır.
- **Klavye:** satırlar arasında gezinme ve Enter ile açma bugünkü gibi çalışır.
- **Görsel kalite kapısı** (gezinme modeli §8):
  - eklenen satırlarda elle yazı boyutu, ağırlık ya da renk yok; kod taramasıyla denetlenir;
  - improve-ui sayıları bugünkünden kötü değil;
  - taşma 0 (320–1440 px), koyu tema dahil;
  - işi yapmamış bir alt ajanla bağımsız görsel inceleme; modeli ve eforu Fatih'e önceden yazılır;
  - son söz Fatih'in gözü.
- AGENTS.md "Sonda" listesi: `bun run test`, `bun run build`, `bun run docs:check`, değişiklik günlüğü kaydı, logbook.

## Out of Scope

- Süreye göre eşit pay düzeltmesi ve yokluk sütunu: Ş3.
- Geri çevirme sayısı ve kabul oranı: Ş2.
- Değişiklik kaydı (atayan, onaylayan): Ş1.
- Kişi kaydında ve Hesap'ta sapma; kişi kaydının yeniden tasarımı; Peek'in kalkması: E3 ve E4.
- Görev penceresinde son görev tarihi ve "kim uygun": E6.
- Barem dökümünün döneme göre süzülmesi ve kişinin önceki dönemlerini görmesi (ADR-0023 madde 1'in ikinci cümlesi): dönem tablosu canlıya geçince ayrı iş.
- Dönem tablosu migration'ı: repo sahibinin şema hattı.
- Dağılım grafiği için ayrı bir rapor sayfası: D1 bu ekranda karşılanır.
- Adresin `/points`'ten değişmesi.

## Further Notes

- **Ölçüt (bugün → hedef):** H1 2/3 → 3/3; D1 hayır → evet; Y8 ekran dili uymuyor → uyuyor.
- **Etki alanı:**
  - Görevlendirme sırası ekranı, masaüstü ve telefon, açık ve koyu tema;
  - puan ucu ve görünürlük matrisi;
  - Excel indirmesi (sıra türü);
  - puan satırı parçası ve onu kullanan Temsilci gelen kutusu ile parça vitrini (görünüm değişmemeli);
  - kenar çubuğu, telefon sekmesi, yardım metinleri, kişi kaydının geri bağlantısı;
  - DESIGN.md, görünürlük matrisi, değişmezler, değişiklik günlüğü.
- **Dosya sahipliği:** puan özelliği (ekran, sorgu, uç, sunucu okuması, sıra modülü); dönem modülünün sunucu tarafı (tek okuma fonksiyonu ve oraya taşınan "tablo yok" kuralı) ve kuralı bugün taşıyan dönem işlemi ucu; görünürlük testinin fikstürü; puan satırı parçası; Excel indirmesinin sıra dalı; gezinme ayarı ve yardım metinleri. E1'in dokunduğu Onaylar, görev geçmişi ve bildirim dosyalarına dokunulmaz; bu yüzden E1 ile paralel yürüyebilir. Çakışma riski: yardım metni dosyası, değişiklik günlüğü ve görünürlük matrisi testi; birleştirmede elle çözülür.
- **Değişecek ADR:** yeni ADR-0025 (K1: sapmanın puanı, dönem başı, gün bazında karşılaştırma, telafinin sayılmaması, ADR-0023 madde 1 ile fark). DESIGN.md G3 maddesi değişir. ADR-0023'ün kararları değişmez; yalnız Status satırı "kısmen uygulandı (E2: madde 1 sütunları, 2, 6; madde 3 ve önceki dönemler ertelendi)" olur.
- **Skill sırası:** `tdd` (önce uç testi) → `codebase-design` (eşit pay fonksiyonu ve dönem başının yeri) → `domain-modeling` (ADR-0025; GLOSSARY'de "Eşit pay" satırına ilk sürüm hesabı) → `impeccable` (Sıra ekranı yerleşimi, başlık alanı ve sapmanın görsel biçimi) → `dataviz` (yalnız görsel seçilirse: çizim, ölçek, renk, koyu tema) → `better-accessibility` (sapmanın metin karşılığı) → `better-writing` (kural, eşit pay ve yardım metni) → `improve-ui doğrula` → `code-review`.
- **Dikişler:** to-spec dikişlerin kullanıcıya teyit ettirilmesini istiyor. Fatih'e 2026-12-05 anlaşmasında gösterildi ve onaylandı.
