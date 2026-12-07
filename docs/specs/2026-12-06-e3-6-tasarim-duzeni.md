# E3.6: Tasarım düzeni — tek kural kitabı, kalıp kataloğu ve kanıtlı "bitti"

Durum: `ready-for-agent` · 2026-12-06 · Ekran listesinin E3.5 ile E4 arasındaki işi ([ekran-listesi.md](../design/urun-temeli/ekran-listesi.md)). E3.5 kapanırken paralel yazıldı; E3.5'in tasarım düzeltmeleri (bilet 10–13) bu spec'in ilk kabul sınavıdır.

Bağlı belgeler:
- istişare: [sözleşme](../istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md) v1–v5 (yedi + bir halka, yayılım, düzeltmelerin yeri); [kaçış analizi](../istisare/2026-12-06-tasarim-yonetisimi/kacis-analizi.md) (82 düzeltme, %72 tekrar) ve [ikinci okur](../istisare/2026-12-06-tasarim-yonetisimi/kacis-ikinci-okur.md) (uyum %70, kappa 0,64); [arayüz envanteri](../istisare/2026-12-06-tasarim-yonetisimi/envanter.md) (6 kalıbın 5'inde birden fazla uygulama); [mutabakat](../istisare/2026-12-06-tasarim-yonetisimi/mutabakat.md) (DESIGN.md 100 satır, 32 güncel değil); [kalıp kataloğu taslağı](../istisare/2026-12-06-tasarim-yonetisimi/kalip-katalogu-taslak.md) (24 kalıp);
- [ADR-0027](../decisions/ADR-0027-gorsel-bicim-karari-tasarim-skilleriyle.md) (daralır), [ADR-0029](../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md), [ADR-0030](../decisions/ADR-0030-istisare-kaydi-git-icinde.md), [ADR-0006](../decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md) madde 7 (tuval otoritesi);
- [gezinme modeli](../design/urun-temeli/gezinme-modeli.md) §1 ekran tipleri, §8 görsel kalite kapısı; `docs/agents/` (alan belgeleri, bilet takibi);
- dış göz (Sonnet orta efor, spec ve bilet taslağı birlikte): `.scratch/e3-6-tasarim-duzeni/dis-goz.md`; bulguların işlenişi Further Notes'ta;
- ölçüm (yerel): `local-artifacts/olcum/envanter/2026-12-06/` (`sonuc.json`, `yan-yana.html`), betik `local-artifacts/olcum/envanter/betik/`.

## Problem Statement

Fatih (portalı yöneten Ar.Gör Temsilcisi ve projenin karar sahibi) aynı işin ekrandan ekrana farklı yapıldığını görüyor: Onaylar ve Personel'de liste solda, kayıt sağda; Görevlendirme sırasında aynı iş başka bir yan kapla, Görevler'de tam sayfayla, Gelen kutusu ve Duyurular'da Peek ile yapılıyor. Fareyle satırın üzerine gelince zemin Onaylar'da satırın %68'ini, Personel'de %93'ünü kaplıyor; seçili satır ise tam. Bunlar tek tek renk ya da ton hatası değil: projede "nerede ne yapılacağı" tek bir güncel yerde yazılı değil, yazılı olan kullanılmıyor, kullanılıp kullanılmadığı kontrol edilmiyor.

Ölçüm bunu doğruluyor. 30 Kasım–6 Aralık arasında Fatih 82 düzeltme yaptı; 59'u (%72) daha önce verilmiş bir dersin tekrarı. Düzeltmeler en çok şu yerlerden kaçıyor: karar yazılırken etkisinin taranmaması (18), "bitti" denmeden yeterli doğrulama yapılmaması (11–15), isteğin geri okunmaması ve teslimin görünmemesi (13–15), ajanlara eksik bağlam verilmesi (12–13), tek güncel kural metninin ve ekran tipi modelinin eksikliği (16–21). DESIGN.md'nin 100 satırının 32'si güncel değil; en üst otorite saydığı tuval erişilemiyor; 8 karar kaydı başka kararla değişmiş ama "Accepted" duruyor. Kontrol olmadığı için düzeltmeler kalıcı olmuyor; E4–E7'nin spec'leri bugünkü kaynaklardan yazılırsa aynı hataları üretecek ve her ekran, her ajan kendi kafasına göre gidecek.

## Solution

Kurallar tek bir güncel kitapta (DESIGN.md) durur ve içinde "hangi iş için hangi kalıp, hangi parça" kataloğu vardır. Yeni bir karar yazılırken neye dokunduğu bir tabloyla taranır. Bir ekran işi, kullanacağı kalıbı ve parçayı biletinde hazır bulur; parça yoksa durur. "Bitti" kanıtla söylenir: kalıp testi ve belge denetimi geçer, envanter yeniden ölçülür, çağrılan skill'lerin listesi konuşma kaydından çıkarılır. Her Fatih düzeltmesi bir düzeltme defterine girer ve bir kontrole bağlanır; kontrolün işe yarayıp yaramadığı sonraki işte ölçülür.

Bu kurallar, sonraki işlerin okuduğu kaynaklara yazılır (ekran listesinin spec kapısı, alan belgeleri, bilet ve karar kaydı şablonları, AGENTS.md). Böylece E4–E7'yi yazan oturum yeni düzenle düşünür. Açık işlere birer satırlık değişiklik bildirimi gider.

## User Stories

1. Temsilci olarak listeden bir kayıt açtığımda her ekranda aynı yerleşimi görmek istiyorum; böylece her ekranda yeniden öğrenmem.
2. Temsilci olarak Görevlendirme sırasında bir kişiyi açtığımda Onaylar ve Personel'deki gibi solda liste, sağda kaydı görmek istiyorum.
3. Temsilci olarak fareyle bir satırın üzerine geldiğimde zeminin bütün satırı kaplamasını istiyorum; seçili satırla aynı genişlikte olsun.
4. Ar.Gör olarak telefonda ve masaüstünde aynı işin aynı parçayla yapıldığını görmek istiyorum.
5. Fatih olarak arayüz ve kullanım kurallarının tek güncel kaynağı olmasını istiyorum; çelişki olduğunda hangi metnin geçerli olduğunu aramayayım.
6. Fatih olarak DESIGN.md'nin güncel olmayan satır sayısının sıfır olmasını istiyorum.
7. Fatih olarak bir karar kaydı başka bir kararla değiştiğinde eski kaydın durum satırında bunun görünmesini istiyorum.
8. Fatih olarak bir karar kaydı yazılırken hangi ekran tipine, kalıba, parçaya ve önceki karara dokunduğunun tablo olarak yazılmasını istiyorum; tek ekran merceğiyle karar yazılmasın.
9. Fatih olarak etki tablosu olmayan yeni bir karar kaydının ya da spec'in belge denetiminden geçmemesini istiyorum.
10. Fatih olarak kalıp kataloğunda her kalıbın "ne zaman kullanılır, ne zaman kullanılmaz" bilgisini ve kullanan ekranları görmek istiyorum.
11. Fatih olarak yeni bir kalıbın yalnız bir karar kaydıyla ve "var olan neden yetmiyor" gerekçesiyle eklenmesini istiyorum.
12. Fatih olarak bir ekran kataloğun söylediği parça yerine başka bir yerleşim kullanınca testin düşmesini istiyorum.
13. Fatih olarak bir ortak tasarım parçasına yeni bir kip ya da yuva eklenince bunun bir tasarım kararı olarak görünmesini istiyorum; ajan kendi başına eklemesin.
14. Fatih olarak bir ajan "bitti" dediğinde kanıtları görmek istiyorum: test ve belge denetimi çıktısı, envanter karşılaştırması, ekran görüntüleri, çağırdığı skill'lerin listesi.
15. Fatih olarak bir biletin skill sırasındaki bir skill çağrılmadıysa bunun makineyle görünmesini istiyorum.
16. Fatih olarak aynı işin uygulama sayısının arttığını bir ölçümün söylemesini istiyorum; ben ekran ekran bakmayayım.
17. Fatih olarak her düzeltmemin hangi kontrolden kaçtığını ve hangi kontrolün eklendiğini bir defterde görmek istiyorum.
18. Fatih olarak bir sonraki işte (E4) tekrar oranının düşüp düşmediğini görmek istiyorum.
19. Fatih olarak çok maddeli bir isteğim, işe başlanmadan bana madde madde geri okunsun istiyorum.
20. Fatih olarak teslim edilen işin her zaman git içinde, tıklanabilir bir yolda durmasını istiyorum.
21. Spec yazan oturum olarak ekran listesinin spec kapısında kalıp kataloğu ve etki taramasını görmek istiyorum; eski düzenle yazmayayım.
22. Bilet yazan oturum olarak bilet şablonunda "Kalıp" ve "Kanıt" bölümlerini görmek istiyorum.
23. Uygulayıcı ajan olarak biletimde kullanacağım kalıbı ve parçayı hazır bulmak istiyorum; parça yoksa durup sormak istiyorum.
24. Uygulayıcı ajan olarak DESIGN.md'nin tek güncel kaynak olduğunu alan belgelerinden öğrenmek istiyorum.
25. İnceleme ajanı olarak tasarım uyumunu DESIGN.md kataloğuna karşı denetleyen ayrı bir ölçüt istiyorum; işi bana çerçeveleyen yönlendirme olmadan.
26. Orkestratör olarak alt ajan brifini, ekranın kalıbını ve kanıt listesini kendiliğinden taşıyan bir şablondan yazmak istiyorum.
27. Repo sahibi olarak istişareleri, kararları ve düzeltme defterini git içinde görmek istiyorum.
28. Codex ile çalışan oturum olarak aynı kuralları AGENTS.md'den okumak istiyorum.
29. Fatih olarak açık işlerin (E3.5, güvenlik ve görünürlük spec'i, mimari derinleştirme spec'i, portal yenileme istişaresi, şema paketi) yeni düzene göre gözden geçirildiğini birer satırla görmek istiyorum.
30. Fatih olarak E3.5'in tasarım sapmalarının bu kontrollerle yakalandığını görmek istiyorum; kontroller yakalamıyorsa E3.6 bitmiş sayılmasın.
31. Fatih olarak ölçümlerin de ikinci bir okurla ya da makineyle kontrol edilmesini istiyorum (envanter Takvim kartında yanıldı).
32. Fatih olarak kontrol eklemenin "bir göz daha" demek olmamasını istiyorum; makine kontrolü önce gelsin, insan okur yalnız makinenin göremediği yerde.

## Implementation Decisions

**Yayılım: kontrol → yazıldığı yer.** Her kontrol, sonraki işlerin okuduğu kaynağa yazılır (sözleşme v4 tablosu):

| Kontrol | Halka | Yazıldığı yer |
|---|---|---|
| K1 Etki taraması | 3 (+2) | karar kaydı şablonu "Etki" bölümü; ekran listesi §6 "spec'te mutlaka bulunacaklar"; bilet takibi belgesinin spec bölümleri; belge denetimi |
| K2 Tek kural kitabı ve kalıp kataloğu | 1, 2 | DESIGN.md; alan belgeleri okuma sırası; AGENTS.md "Tasarım işi" |
| K3 Kalıp uygunluğu ve kanıt | 6 | kalıp uygunluk testi; envanter betiği ve temel çizgi; kanıt betiği; ekran listesi §4 ortak kapı; gezinme modeli §8 |
| K4 Bağlam paketi | 4 | bilet şablonunda "Kalıp" ve "Kanıt" bölümleri; alt ajan brif şablonu |
| K5 Geri okuma ve teslim | 8 | AGENTS.md (Codex da okur) |
| K6 Düzeltme defteri | 7 | defter dosyası; AGENTS.md "Sonda" maddesi |

**K2 — DESIGN.md tek güncel kaynak.**
- DESIGN.md arayüz ve kullanım (UI + UX) için tek güncel kaynaktır. Karar kaydı gerekçedir; DESIGN.md sonucudur; ikisi aynı commit'te değişir. Tuval otoritesi kalkar (ADR-0006 madde 7 değişir); tuvalin yerel kopyası tarihsel kalır.
- Mutabakatın 32 satırı düzeltilir (21 eski, 6 çelişen, 5 iç çelişki); 13 "kodda tutmuyor" satırı için ya kod düzeltilir ya metin, mutabakattaki önerilen metne göre. Mutabakatın "DESIGN.md'de olmayıp olması gereken UX kuralları" (ekran tipleri, nesne başına tek kayıt görünümü, kaynak ekranda açılış, yığın, geri = kapat = Esc, adresin iki katmanı, bölüm değişimi) DESIGN.md'ye girer.
- **Kalıp kataloğu** DESIGN.md'de bir bölümdür: niyet → ekran tipi → kalıp → parça → kullanan ekranlar → ne zaman kullanılmaz → kaynak karar. Başlangıç: 24 kalıplık taslak. Liste + kayıt için hedef: tek kuyruk bölmesi parçası + iki adlı istisna (Peek: Takvim, Gelen kutusu, Görevler ve Duyurular E4'e kadar; tam sayfa: liste ve kayıt sayfası E4'ten sonra). *Güncelleme (ana oturum, 2026-12-07, code-review):* tam sayfa istisna değil, liste ve ayarlar tipinin kendi kalıbıdır; ailede tek adlı istisna Peek (DESIGN.md katalog). **Adlı istisna kuralı:** her istisnanın bitiş işi (Peek: Görevler ve Duyurular → E4, Takvim → E5, Gelen kutusu → E7) ve gerekçesi yazılıdır; kalıp başına en çok iki istisna; yeni istisna yeni kalıp gibi karar kaydı ister. İstisna, hedefe ulaşmanın yolu olarak kullanılamaz. Katalogdaki kalıp kimlikleri kalıp testindeki manifestoyla aynıdır; test eşleşmeyi denetler.
- **Var olanı kullan** varsayılandır. ADR-0027 daralır: tasarım skill'leri yalnız katalogda karşılığı olmayan biçimi seçer; karşılığı varsa parça kullanılır. Yeni kalıp yalnız yeni bir karar kaydıyla, "var olan neden yetmiyor" gerekçesiyle.
- 8 işaretsiz karar kaydının durum satırı "Değişti: ADR-…, madde …" biçimini alır (0004, 0006, 0009, 0012, 0016, 0017, 0024, 0028).
- Mutabakattaki **Fatih kararları**: mutabakat 9 karar sayar; ikisi verildi (aşağıda), kalan 7 bilette `ready-for-human` olarak açılır: tuval otoritesinin kalkması (öneri: evet); telefon üst çubuğunda sayfa başlığının rolü; kuyruk satırı 61 px iki satır mı, 44 px tek satır mı; Takvim'de iki ana eylem; içerik panelinin gölgesi; takvimde liste görünümü; kenar çubuğunda seçili öğenin zemini. Görevlendirme sırasının kuyruk yerleşimine geçmesi ve Görevler'in E4'e kadar Peek'te kalması verilmiş kararlardır (E3.5 bilet 10, 11).

**K1 — Etki taraması.**
- Karar kaydı şablonuna "Etki" bölümü eklenir: dokunduğu ekran tipleri, kalıplar, ortak parçalar, değiştirdiği önceki kararlar (madde düzeyinde), DESIGN.md'de değişen bölümler.
- Spec'lerin zorunlu bölümlerine aynı tablo girer (ekran listesi §6, bilet takibi belgesi).
- Belge denetimi bu spec'ten sonra yazılan karar kayıtlarında ve spec'lerde: "Etki" bölümünün varlığını; "değiştirdiği karar" olarak anılan her kaydın durum satırında karşı işaretin bulunduğunu; "DESIGN.md" anan etkide DESIGN.md'nin aynı değişiklikte bu kaydı anmasını denetler. Eski kayıtlar bu denetimden muaftır (geriye dönük yalnız durum satırları düzelir).

**K3 — Kalıp uygunluğu ve kanıtlı "bitti".**
- **Kalıp uygunluk testi** (statik, kod taraması): bir ekran manifestosu her ekran adresini ekran tipine ve kalıba bağlar; ekran dosyasının kalıbın parçasını kullandığını ve ortak tasarım parçalarına manifestoda olmayan bir yerleşim kipi eklenmediğini denetler. Manifesto ve izin listesi **kurallardan** (katalog, Fatih'in mutabakat kararları) yazılır, ölçümden değil. İzin listesi yalnız E3.5'ten önceki main'de (46d0d56) bulunan sapmalarla başlar; E3.5'in getirdiği sapmalar izinli değildir (Sıra yan kabı ve Görevler tam sayfası 46d0d56'da yoktu: `side` kipi orada 0 kez geçer, `7aa8c85` main'de değil; ikisi de E3.5'te geldi, bu yüzden izin listesine giremez ve kabul sınavında kırmızı kalır). Kalıp testi ekran dosyalarında ham değeri (elle piksel, yazı boyutu, renk) de tarar; gezinme modeli §8.1'in elle taraması makineye geçer. Liste yalnız küçülür (gezinme kural testinin SERBEST/IZIN düzeni).
- **Envanter betiği** repoya girer (ölçüm betikleri klasörü, gezinme yürüyüşünün yanına) ve tarayıcıda kalıp başına uygulama sayısını ölçer; sonuç temel çizgiyle karşılaştırılır, artış kırmızıdır. Runbook'u yazılır.
- **Kanıt betiği:** bir biletin ajan konuşma kaydından çağrılan skill'leri çıkarır ve biletin "Skill sırası"yla karşılaştırır; eksik skill'i listeler. Konuşma kaydının biçimi değişirse betik sessizce boş dönmez, açıkça düşer.
- Ekran işi kapısı (ekran listesi §4, gezinme modeli §8) bu üçünü kanıt listesine ekler: test ve belge denetimi çıktısı, envanter karşılaştırması, masaüstü (1440, 1280) ve telefon (390) ekran görüntüleri, skill listesi. Elle yazı boyutu/ağırlık/renk taraması (§8.1) yerinde kalır.
- İnsan okur (bağımsız görsel inceleme, Fatih'in gözü) yalnız makinenin göremediği yerde kalır: görünüşün kalitesi; ve yalnız makine kapısı (kalıp testi, belge denetimi, envanter, kanıt betiği) geçtikten sonra çağrılır. Code-review'a üçüncü eksen "tasarım uyumu" eklenir; kaynağı DESIGN.md kataloğu ve adlı kurallar, çerçeveleme olmadan; o da makine kapısından sonra.

**K4 — Bağlam paketi.**
- Bilet şablonuna iki bölüm: **Kalıp** (katalog satırı, kullanılacak parçalar, "parça yetmiyorsa dur ve yaz; parçaya kip ekleme") ve **Kanıt** (biletin "bitti" demek için göstereceği çıktılar).
- Alt ajan brif şablonu alan belgelerine girer: işaret edilen bilet, spec, DESIGN.md katalog satırı, ortak kurallar, kanıt listesi. E3.5 boyunca kullanılan ortak brif bu şablonun ilk hâlidir.

**K5 — Geri okuma ve teslim (AGENTS.md).** Çok maddeli istekte işe başlamadan madde madde geri okunur. Teslim git içinde tıklanabilir bir yoldadır; yerel, git dışı yol yalnız ek olarak verilir.

**K6 — Düzeltme defteri (DÖF).** Kaçış analizinin 16 ders kümesiyle başlar: her ders → kaçtığı halka → eklenen kontrol (K1–K5) ya da "kabul edilen risk" ve gerekçesi → sahip → vade → etkinlik ölçüsü ve doğrulama tarihi → sonraki işte gözlenen. Kontrolsüz kalan altı küme (dış göz) şöyle bağlanır: L (iş bölümü, model, alt ajan) → brif şablonunda model ve efor; J (ambition ile skill akışı) → AGENTS.md kuralı; M (sözlük) → alan belgelerinin sözlük kuralı ve code-review standartları; N (doğrulanmamış iddia) → kanıt kapısı; P (görsel biçim niyetsiz) → daraltılmış ADR-0027 ve bilet "Kalıp" bölümü; I2 (proje ölçeği, risk iştahı) → kabul edilen risk (PRODUCT.md ve bellek). B (sığ öneri) ve E (özensiz görsel) dolaylı karşılanır: B → ambition skill'i ve etki taraması, E → kalıp testi ve görsel kapı. **Sona erme ölçütü:** E7 sonunda hiç düzeltme yakalamamış kontrol gözden geçirilir; gereksizse kaldırılır (kontroller de sediment olmasın). Her yeni Fatih düzeltmesi bir satır ekler. Bellek notları ilgili defter satırına bağlanır; bellek notu kontrolün yerine geçmez. E4 bitince tekrar oranı yeniden ölçülür.

**Değişiklik bildirimi.** E3.6 kapanırken her açık iş için tek satır: "yeni düzene göre gözden geçirildi: değişiklik yok / şu değişti" (E3.5, güvenlik ve görünürlük spec'i, mimari derinleştirme spec'i, portal yenileme istişaresi, Ş1–Ş3). Ekran listesinde E4'ün bağımlılığı E3.6 olur.

**Ön kod düzeltmesi (envanterin kesin sapması).** Satırın üzerine gelme zemini seçili zeminle aynı genişliğe çekilir (bugün zemin satırın içindeki bağlantıda, seçili zemin satırı saran kutuda). Diğer "kodda tutmuyor" satırları Fatih kararlarından sonra ya koda ya metne uygulanır.

**Etki taraması (K1'in bu spec'e uygulanması):**

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | hepsi (katalog); kod: liste satırı (bilet 07), sayfa başı, Takvim, kayıt ve önizleme kartı (bilet 15, mutabakatın kod satırları) |
| Kalıplar | liste + kayıt, satır ve seçim (bilet 07); sayfa başı, önizleme kartı, açılır menü, olay kartı ve kayıt gövdesi (bilet 15); diğerleri metin |
| Ortak parçalar | satır parçası (üzerine gelme zemini, bilet 07); bilet 15: önizleme kartı (360 px, `@ui-sdk/react`), sayfa başı (telefon çubuk başlığı), Takvim (görünüm seçici, sayfa başı "⋯"), ilişkili görevler, özellik ızgarası (token), azaltılmış hareket (`globals.css`) |
| Değişen kararlar | ADR-0006 m7, ADR-0027 m1–2; 8 kaydın durum satırı; yeni karar kayıtları: tek kaynak ve katalog, etki taraması, kanıt kapısı |
| DESIGN.md | mutabakatın 32 + 13 satırı, yeni katalog bölümü, yeni UX kuralları |

## Testing Decisions

- İyi test dış davranışı sınar: kalıp testi "bu ekran hangi parçayla kayıt açıyor"a bakar, bileşenin iç yapısına bakmaz; belge denetimi testi gerçek repo belgeleri üzerinde koşar.
- **Kalıp uygunluk testi:** önce kırmızı — manifestoya aykırı bir deneme ekranı (ya da Görevlendirme sırasının bilet 10 öncesi hâli) testi düşürür, deneme geri alınır. Prior art: gezinme kural testi (statik tarama, SERBEST/IZIN).
- **Belge denetimi:** "Etki" bölümü olmayan yeni karar kaydı, karşı işareti olmayan değişen karar, DESIGN.md'yi anıp DESIGN.md'de anılmayan karar için kırmızı örnekler; prior art: belge denetimi testleri.
- **Envanter:** E3.5 bilet 10–11'den önceki ve sonraki koşular karşılaştırılır; liste + kayıt kalıbında masaüstü kap sayısının düştüğü ve üzerine gelme genişliğinin teke indiği görülür. Envanterin kendi yanılgısı (Takvim kartı) ikinci okurla ya da kural tablosuyla kapatılır.
- **Kanıt betiği:** E3.5 biletlerinin konuşma kayıtları üzerinde koşar; skill sırası ile gerçek çağrıların farkını listeler (bugünkü değer bilinmiyor; ilk koşu temel çizgi).
- Ölçütler (bugün → hedef): DESIGN.md güncel olmayan satır 32 → 0 (hakem: mutabakat tablosunun her satırında "çözüldü: commit" sütunu ve aynı yöntemle işi yapmamış bir ajanın ikinci mutabakat koşusu; envanterin Takvim yanılgısı gibi ölçüm hataları bu koşuda ayıklanır); işaretsiz değişmiş karar kaydı 8 → 0; liste + kayıt masaüstü kap 4 + kart → 1 + adlı istisnalar; üzerine gelme genişliği 3 → 1; kalıp testi yok → var ve kırmızı denendi; skill kanıtı olmayan bilet ölçülmedi → 0 (E3.6 biletlerinde); tekrar oranı %72 → E4 sonunda yeniden ölçülür; iki okurla (uyum ve kappa raporlanır) ve tek işten ölçüldüğü için hedef aralıktır: < %30 hedef, < %40 kabul, üstü "kontroller tutmadı" sayılır ve defterde kök nedene döner.
- Kabul sınavı kendini doğrulamamalı: kalıp testi ve envanter, kurallardan yazılmış hâlleriyle E3.5 bilet 10 öncesi commit'te (`e2ce3d4`) koşturulur ve Sıra yan kabını ve Görevler tam sayfasını **kırmızı** vermelidir; E3.5 bilet 10–13 birleştikten sonra yeşil. Kırmızı vermiyorsa E3.6 bitmemiştir.

## Out of Scope

- E3.5'in kendi düzeltmeleri (bilet 10–13) ve kabulü (bilet 09): E3.5'te.
- Liste + kayıt dışındaki kalıp birleştirmeleri (alttan sayfanın üç parçası, görev penceresinin ayrı yapısı, açılır kart genişlikleri): katalogda adlı istisna olarak yazılır, birleştirme ilgili ekran işinde (E4–E7).
- Duyurunun kaynak ekranda açılması (ADR-0029 istisnası): E4/E5.
- Görsel regresyon (ekran görüntüsü karşılaştırma testi) CI'da: envanter yerel ölçüm olarak kalır; CI'ya alınması ayrı karar (yeni araç = Fatih).
- Eski üç istişarenin `docs/istisare/`ye taşınması: ayrı karar.
- Bölüm Başkanı, Dekan ve koyu temada envanter: ilk koşuda Temsilci ve Ar.Gör; diğerleri E3.6 bileti içinde genişletilebilir.

## Further Notes

- **Skill sırası:** `codebase-design` (manifestonun ve testin dikişi) → `tdd` (kalıp testi ve belge denetimi önce kırmızı) → `domain-modeling` (GLOSSARY: kalıp, ekran tipi, açık kayıt, yığın, düzeltme defteri; yeni karar kayıtları) → `writing-for-agents` (AGENTS.md, alan belgeleri, bilet ve brif şablonları, runbook) → `impeccable` (yalnız mutabakat kararlarının görünüşe dokunanları, katalog içinde) → `better-writing` (DESIGN.md metni) → `code-review` (üç eksen: standartlar, spec, tasarım uyumu).
- **Dosya sahipliği:** DESIGN.md; `docs/decisions/` (şablon, durum satırları, yeni kayıtlar); `docs/agents/`; `docs/design/urun-temeli/ekran-listesi.md` §4, §6 ve E3.6 satırı; gezinme modeli §8; AGENTS.md; GLOSSARY.md; belge denetimi betiği ve testi; yeni kalıp testi; ölçüm betikleri klasörüne envanter ve kanıt betikleri; satır parçası (yalnız üzerine gelme zemini); düzeltme defteri. E3.5 bilet 10–12'nin dosyalarına (Görevlendirme sırası, Görevler, kayıt kabı) dokunulmaz; birleşme E3.5'ten sonra.
- **Etki alanı:** bütün ekranlar (katalog ve kalıp testi); kod değişikliği satır parçası (bilet 07) ve mutabakatın kod satırları (bilet 15; parçalar Etki tablosunda).
- **Görsel biçim kuralı (ADR-0027):** bu spec yeni bir görsel biçim seçmez; mutabakat kararlarında görünüşe dokunanlar katalog içinde `impeccable` ile, gerekçesi bilete yazılarak.
- **Görsel kalite kapısı:** satır parçası değişikliği için taşma 0 (320–1440, açık/koyu), envanter karşılaştırması, işi yapmamış ajanla görsel inceleme (model ve efor Fatih'e önceden yazılır), Fatih'in gözü.
- **Kaçış analizinden ders:** "bir göz daha" eklemek kontrol değildir (kayıt 51); bu yüzden K1–K6'da makine denetimi önce, insan okur yalnız görünüş kalitesinde.
- Bilet haritası (to-tickets, dış göz ve kapanış kontrolü sonrası, Fatih onayı 2026-12-06): `.scratch/e3-6-tasarim-duzeni/issues/` (15 bilet; ön cephe 01–06; AGENTS.md'ye yazan biletler sıralı: 06 → 11 → 13; bilet 15 mutabakatın kod satırları, ana oturum 2026-12-07, 09'un bilinçli dışarıda bıraktığı kod).
- Kapanış kontrolü (Sonnet orta efor, ikinci okur): 7 kapandı, 5 kısmen, 1 bilinçli red; kısmen ve yeni bulgular bilet haritası v3'te kapatıldı (izin listesi çelişkisi kanıtla giderildi, ikinci mutabakat koşusu ve E4 tekrar ölçümünün sahibi, J ve M'nin bileti, 09'un bölünmesi, AGENTS.md sırası, karar kaydı sahipleri, ham değer taraması).
- **Dış gözün işlenişi:** kontrolsüz 6 ders kümesi K6'da bağlandı; kabul sınavı E3.5 öncesi commit'te kırmızı şartı; izin listesi E3.5 öncesi temel çizgi; adlı istisna üst sınırı ve bitiş işi; "32 → 0" hakemi; tekrar oranı aralıkla; telefon kanıt listesinde; insan okur makine kapısından sonra; DÖF'te sahip, vade, etkinlik tarihi; sona erme ölçütü; kanıt betiği biçim değişince düşer; katalog kimlikleri testte eşleşir. Ham değer lint'i: §8.1 elle CSS taraması zaten var.
