# Değişmezler listesi (taslak)

Durum: **onaylı** (Fatih, 2026-12-04: "şimdilik ok"). Bütün öneriler kabul edildi. Yeni bir durum çıkarsa satır yeniden konuşulur. G1 ve G2 ADR-0006'ya işlendi; G3 ve G4 uygulamayla birlikte işlenecek. Ürün temeli haritasının "Değişmezler listesi" bileti.

Kaynaklar: `docs/decisions/` altındaki ADR-0001 ile ADR-0023 arası ve `DESIGN.md`. Her satır bir kaynağa bağlı.

Amaç: gezinme modeli ve ekran kararları yazılırken neyin sabit kalacağını, neyin yeniden karara açılacağını önceden belirlemek.

Sütunlar:
- **Öneri:** **D** değişmez · **A** açılabilir (gezinme modelinde yeniden karar verilir) · **G** güncellenmeli (bu haritanın bir kararıyla çelişiyor; metin düzeltilir).
- **Fatih:** işaret buraya yazılır.

## 1. Kurallar ve veri (D)

| # | Kural | Kaynak | Öneri | Fatih |
|---|---|---|---|---|
| K1 | Rol görünürlüğü API'de uygulanır; arayüzde gizlemek yetmez; her yeni uç Ar.Gör rolüyle negatif test alır | ADR-0002, ADR-0023 | D | |
| K2 | Bölüm sınırı: GMİM işi yalnız GMİM verisini değiştirir; Dekan iki bölümü görür | AGENTS.md, ADR-0002 | D | |
| K3 | Veritabanı yapısı değişikliği ayrı ve onaylı bir adımdır; canlıya repo sahibi uygular. Not: ürün temeli bu kuralla şema değişikliği isteyecek: yokluk, değişiklik kaydı, geri çevirme ile onaylanmamanın ayrılması | ADR-0003 madde 7 | D | |
| K4 | Sınav düzenleme kuralları: kabul eden gözetmen kalır, çıkarılınca puanı düşer, eşzamanlılık kilidi | ADR-0008 | D | |
| K5 | Barem teklifi yeniden onaylanır; temsilcinin girdiği 0 puan geçerlidir; görev yanıtı doğru bölümü yeniler | ADR-0014 | D | |
| K6 | Kullanıcıyla anket ya da test yapılmaz; başarı ölçümle kanıtlanır | ADR-0006 madde 5 | D | |

## 2. Görsel dil (D)

Bu haritanın kapsam dışı bölümünde de duruyor.

| # | Kural | Kaynak | Öneri | Fatih |
|---|---|---|---|---|
| V1 | Renk stili "Camgöbeği, tek aile"; koyu temada her token kendi değerinde; tema seçenekleri Sistem, Açık, Koyu | ADR-0018 | D | |
| V2 | Metin rolü boyutu, ağırlığı ve koyuluğu birlikte taşır; üç koyuluk basamağı; Inter yazı tipi | ADR-0012 madde 1–4 | D | |
| V3 | Köşe ölçeği 8, 12 ve tam yuvarlak | ADR-0013 madde 1 | D | |
| V4 | Tek yüzen yüzey: köşe, kıl çizgisi ve gölge | ADR-0016 madde 1 | D | |
| V5 | Hareket: süre token'ları; sık açılan yüzey animasyonsuz; hover vurgusu anında; giriş ekranındaki imza hareketi istisna | ADR-0011, ADR-0012 madde 6–8, ADR-0013 madde 5, ADR-0007 | D | |
| V6 | Durum gösterimi: işlem bekleyen durum kutulu etiket, biten durum renkli yazı | DESIGN.md, Status tag | D | |

## 3. Cihaz ve yerleşim ilkeleri (D)

| # | Kural | Kaynak | Öneri | Fatih |
|---|---|---|---|---|
| Y1 | Boyutu dokunmatik imleç belirler: dokunmatikte 44 px hedef ve 16 px giriş; klavye için tek kanca | ADR-0009 madde 1–3 | D | |
| Y2 | Masaüstü kabuğu: gömülü panel; kenar çubuğu başında hesap, zil ve kalem; ortak üst çubuk yok | ADR-0013 madde 2, ADR-0016 madde 4 | D | |
| Y3 | Her sayfada 44 px yapışkan başlık satırı; büyük başlık yalnız kayıt sayfasında | ADR-0013 madde 3–4 | D | |
| Y4 | Liste masaüstünde tam genişlik ve tek satır (44 px), telefonda iki satır; ana düğme her sayfada aynı yerde | ADR-0017 madde 1 | D | |
| Y5 | Kayıt anatomisi: tek özellik ızgarası, tek sol kenar, tek değer stili | ADR-0017 madde 3, DESIGN.md "Kayıt anatomisi" | D | |
| Y6 | Ad ve kayıt bağlantıdır; yetki yoksa düz metindir; önizleme yetkiyi aşmaz | ADR-0004 madde 5, DESIGN.md | D | |
| Y7 | E-posta ve bildirimdeki bağlantı kaydın kendisini açar | DESIGN.md "Gelen kutusu", ADR-0020 | D | |
| Y8 | Görevlendirme sırasının yönü her yerde aynı: 1 en düşük puan ve ilk görev; "sıralama" ya da "lider" dili yok | DESIGN.md Do/Don't, GLOSSARY.md | D (dil notu kapandı, E2 2026-12-05: ekran, menü, yardım, erişilebilir ad ve Excel "Görevlendirme sırası" diyor; "sıralama", "lider", "Puan Tablosu" kullanıcıya görünen metinde yok) | |
| Y9 | Bildirim satırı ve Hesap düzeni | ADR-0019, ADR-0020 | D | |

## 4. Açılabilir: gezinme modeli yeniden karar verecek (A)

Kişi–görev vakası ve yürüyüş bulguları bu kararlara dayanıyor.

| # | Bugünkü karar | Kaynak | Neden açılmalı | Öneri | Fatih |
|---|---|---|---|---|---|
| A1 | Kayıt paneli listenin üstüne biner; 1024–1279 px'te üstte, 1280 px'ten itibaren yanında | ADR-0017 madde 2, ADR-0016 madde 2, ADR-0009 madde 5 | Onaylar'da kişiye geçince bildirim kayboluyor (T2). Panel her ekranda aynı rolü oynamıyor | A | |
| A2 | Personel'de kişi kaydı ana alanda, görev önizlemesi onun üstünde | ADR-0022 | Kişi kaydı dört farklı biçimde açılıyor (yürüyüş: yamalı birleşim) | A | |
| A3 | Kişi kaydında son 5 görev | DESIGN.md "Puan Tablosu", kişi özeti | T2 ölçütü bütün görevleri istiyor; ilişki "Kişi → Görevler" | A | |
| A4 | "Bağlantılı içerik" tablosu: nereden nereye, "Sayfayı aç" adresleri | DESIGN.md | Gezinme modeli bunu nesne başına tek görünümle yeniden yazacak | A | |
| A5 | "Her ekranda tek odak" tablosu | DESIGN.md | Ekran envanteri değişince odaklar da değişecek | A | |
| A6 | Telefon sekmeleri: yöneticide Takvim yok; yönetim öğeleri "Diğer"de | nav-config, DESIGN.md "Navigation" | A1 ölçütü (çizelgem) Temsilci'nin kendi işi için de geçerli | A | |
| A7 | Görev penceresinde kişi listesi: sıra, ad, puan | ADR-0021 madde 1 | T1 ölçütü çakışma ve son görev tarihi istiyor. Üç yerde üç ayrı ölçüt var. İlke kalır, içerik genişler | A (ilke D) | |
| A8 | Takvim kartından "Aç" ile kayda geçiş | ADR-0017 madde 4 | Sınav açma iki adım; gezinme modeli kayıt türlerini birleştirince yeniden bakılır | A | |

## 5. Güncellenmeli: bu haritanın kararıyla çelişiyor (G)

| # | Metin | Kaynak | Çelişki | Öneri | Fatih |
|---|---|---|---|---|---|
| G1 | "Ar.Gör ve yöneticiler eşit öncelikli" | ADR-0006 madde 1 | PRODUCT.md'deki yeni öncelik: dağıtım ve herkesin kendi işi birinci; adalet ve denetim ikinci. Temsilci de Ar.Gör | G | |
| G2 | "Tek tasarım referansı Linear" | ADR-0006 madde 6 | Linear etkileşim kalitesinin çıtası olarak kalıyor. Alan modelinin çıtası nöbet ve görev dağıtımı ürünleri (alan araştırması) | G | |
| G3 | Ar.Gör başkasına dokununca yalnız ad, puan, sıra görür | DESIGN.md "Puan Tablosu" ve "Önizlemede ne görünür" | ADR-0023: paydan sapma, görev sayısı ve son görev tarihi de görünür | **Düzeldi** (E2, 2026-12-05): Görevlendirme sırası listesinde her aktif kişi için sapma, bu dönem görev sayısı ve son görev; DESIGN.md "Görevlendirme sırası" ve "Önizlemede ne görünür" güncel. Kişi kaydının kendisi E3'te | |
| G4 | Görev önizlemesinde "ret gerekçesi" tek alan | DESIGN.md "Önizlemede ne görünür" | Nesne haritası: geri çevirme ile onaylanmama ayrı | G (uygulamayla birlikte) | |

## 6. Bu listenin dışında: çalışma biçimi

Ürün kararı değil, ekranları etkilemez:
- ADR-0001: proje belgeleri;
- ADR-0003 madde 1–6: yayın ve paralel çalışma;
- ADR-0004 madde 2–4, 6–7: skill ve araç seçimi;
- ADR-0005: tek ajan rehberi;
- ADR-0006 madde 9: alt ajanlarla çalışma biçimi;
- ADR-0010 ve ADR-0015: inceleme skill'leri.
