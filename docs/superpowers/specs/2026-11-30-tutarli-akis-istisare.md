# Tek dil, tek akış: tasarımın kopukluğu (istişare)

**Tarih:** 2026-11-30 · **Tür:** istişare → iş ("evet" ile başlar) · **Bağlam:** [DESIGN.md](../../../DESIGN.md), [eleştiri](../../design/2026-11-30-ekran-elestirisi.md), [prototip brifi](../../design/prototip-brifi.md) (§9 geçerlidir), [ADR-0006](../../decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md), tuval https://claude.ai/artifact/47zHvJqJZKHNTZvUMH3X1f

## 1. İstenen ve önerim

**Fatih (2026-11-30):** panolar tek tek "eh işte"; en büyük sorun **kopukluk**. Telefonda ve masaüstünde sayfadan sayfaya geçerken akış kopuyor; bir şey alttan, biri üstten, biri yandan çıkıyor; ekranlar aynı tasarım ailesinin, aynı hareket dilinin parçası değil. İstenen: bir tasarım seçilsin, her ekran, akış ve hareket ona bağlı tek bir bütün olsun.

**Haklı. Kanıt (benim tuvalim, kendi kendimle çeliştiğim yerler):**

| Konu | Pano A | Pano B | Çelişki |
|---|---|---|---|
| Görev kaydı, telefon | Q0-Gorev-390: tam sayfa | Q3-C-Onizleme: alttan çekmece | Aynı şey iki farklı kapta |
| Görev kaydı, masaüstü | Q0-Gorev-1440: ayrı sayfa | Q3-D-1440: sağ panel; Main: üzerine gelince kart | Üç farklı kap |
| Bildirim (toast) | Q0-Kabul-390: üstte | Q4-Onerilen: sağ altta | Yeri değişiyor |
| Toplu seçim çubuğu | Q4-Onerilen: üstte koyu şerit | Q4-390: altta beyaz çubuk | Biçimi ve yeri değişiyor |
| Üst çubuk, telefon | "GMİM Ar.Gör Portalı" | "GMİM" / yalnız geri bağlantısı | Kabuk aynı değil |
| Liste öğesi | Kart (Q1-ArGor-Telefon) | Satır (Q1-Temsilci-390), tablo (Q4) | Aynı "iş" üç biçimde |
| Taslak sayısı | Aynı ekranın birkaç taslağı yan yana | | Göz hangisinin yön olduğunu bilmiyor |

Kök neden: önce **gezinme ve hareket modeli** (her katman nereden gelir, nereye gider) yazılmadı; panolar tek tek çizildi. Kurallar yazılmadan her ekran ayrı çizildiği için ekranlar birbirine uymadı.

**Önerim (isteğin daha derin hâli):**
1. Tek yön: önerilen taslaklar (Ayarlar grubu, 2 satırlı görev satırı ve önizleme, Onaylar tablosu) tek yön olur; başka seçenek sunulmaz. Eski panolar silinmez, tuvalde "Eski taslaklar" sayfasına taşınır.
2. Önce **Mekân ve hareket kuralı** (aşağıda §7) DESIGN.md'ye girer: üç katman, her birinin tek kabı, tek giriş yönü, tek süresi.
3. Tuvalde **iki oynatılabilir prototip**: telefon (390) ve masaüstü (1440), aynı ortak parçalardan. Sıra: önce ortak parçalar (ayrı `.dc.html` dosyaları, prototiplerde `<dc-import>` ile kullanılır), sonra telefon, sonra masaüstü, sonra bağımsız kontrol; işler sırayla yürür (ADR-0006 madde 9). Her biri tek bir pano, içinde ekranlar arası gerçek geçişler (sağdan gelen sayfa, alttan çekmece, aynı yerde bildirim). Ar.Gör ve Temsilci akışları aynı kabukta. Statik pano değil; Fatih tıklayıp gezer.
4. **Tutarlılık denetimi:** her yüzey × kap × giriş yönü × süre tablosu; her hücre kurala uyuyor mu. Uymayan pano yayımlanmaz.

## 2. Tür

**Derinlik** (ana): iş çok iyi yapılsın; ölçüsü tutarlılık tablosu ve bizim ölçebildiğimiz kontroller (dokunuş sayısı, kaydırmasız görünürlük, Playwright süreleri, dedektör ve Hallmark kapıları; gerçek kullanıcıyla test yok, ADR-0006 madde 5).
**Menzil:** önce tek ortak kurallar ve parçalar (bileşen kaynağı, yazı rolleri, kap tablosu), sonra her ekran onlardan kurulur; bir ekran kuralı bozuyorsa yayımlanmaz.
**Yükseklik:** kısmen. Tutarlılık tablosu ve kurallar DESIGN.md'de kalıcı olur; her yeni ekran o tabloya bir satır ekler.

## 3. Çıta

- **Tek referans Linear** (ADR-0006 madde 6): Inbox, Triage, Peek ve mobil uygulama kalıpları; görünüş ve kalite çıtası. Things 3, Material ve Notion referans değildir.
- **iOS İnsan Arayüzü Kılavuzu (HIG)** yalnız platformun gezinme kuralı olarak: hiyerarşide ileri = sağdan itme, geri = sağa çekilme; kendi içinde biten küçük görev = alttan sayfa; bildirim hep aynı yerde. Kullanıcı nerede olduğunu hareketin yönünden bilir.
- **Bizim farkımız:** model bir rolün akışına bağlı. Ar.Gör'ün tek işi (e-postadan göreve, kabul) ve Temsilci'nin tek işi (onay, gözetmen ekleme) aynı üç katmanda, aynı kurallarla çalışır; görünürlük (ADR-0002) aynı kapta role göre süzülür.

## 4. Ekip ve gerilim

- **Etkileşim tasarımcısı:** gezinme modeli, katman kuralları, akış haritası.
- **Hareket tasarımcısı:** yön ve süre tablosu; sık iş animasyonsuz.
- **Ön yüz mühendisi:** bir bileşen bir kez yazılır (satır, kayıt, eylem çubuğu, bildirim); ekranlar onları dizer.
- **Ölçüm:** akış başına dokunuş sayısı, 390 px'te kaydırmasız görünürlük, Playwright süreleri (gerçek kullanıcıyla test yok, ADR-0006 madde 5).

Gerilimler: hareket tasarımcısı akıcılık ister; mühendis "her geçiş bir hata yeri" der → yalnız üç geçiş tipi. Fatih "seçenek kafa karıştırdı" dedi → tek yön, eski taslaklar arşivde.

**Hasımın sorusu: "Başarısız oldu. Neden?"** (1) Prototip yine panolar arası atlama oldu, geçişler görünmedi. (2) Kurallar DESIGN.md'de kaldı ama prototip onlara uymadı. (3) Telefon ve masaüstü ayrı mantıkta kaldı. Önlem: geçişler tek pano içinde gerçek CSS geçişi; tutarlılık tablosu yayından önce doldurulur; iki prototip aynı ortak parçaları kullanır (kopyalamaz).

## 5. Ham madde, yöntem, alet

- Tuval biçimi tek pano içinde durum (state) ve olay (onClick) destekliyor; ekranlar `<sc-if>` ile, geçişler CSS `transform`/`opacity` ile (tuvalin biçim belgesi, format.md "Links between artboards": paylaşılan durum gerekiyorsa tek pano).
- Kanıt: §1 tablosundaki pano adları (tuvalin dosya listesi, 2026-11-30 sürüm 23).
- Kaynaklar: Linear (awesome-design-md `design-md/linear.app/DESIGN.md`); iOS HIG "Navigation" ve "Sheets" (yalnız gezinme kuralı); Emil Kowalski süre/eğri tabloları (DESIGN.md Motion).

## 6. Yeni bilgi hipotezi (tahmin)

Kopukluğun çoğu renk ya da yazıdan değil, **kayıtların farklı kaplarda açılmasından** geliyor. Tek kural (telefonda sağdan sayfa, masaüstünde sağ panel) uygulanınca Fatih'in "kopuk" hissi büyük ölçüde gider; renk değişmese bile.

## 7. Tasarım: Mekân ve hareket kuralı (taslak)

| Katman | Ne | Telefon (390) | Masaüstü (1440) | Giriş / çıkış |
|---|---|---|---|---|
| 0 Kabuk | Üst çubuk, alt gezinme / kenar çubuğu | Hep aynı; sekme değişimi **anında** | Hep aynı | Animasyon yok |
| 1 Kayıt | Görev, sınav, kişi, duyuru | **Tam sayfa, sağdan gelir**; geri sağa gider | **Sağ panel (420 px)**, liste yerinde kalır; e-postadan gelince liste + panel açık | 260 ms, `--ease-drawer`; çıkış 200 ms |
| 2 Küçük karar | Reddet gerekçesi, silme onayı, filtreler | **Alttan çekmece** | **Ortada pencere** | 240 ms; çıkış 180 ms |
| — Geri bildirim | "Kabul edildi · Geri al" | **Alt gezinmenin hemen üstünde** | **İçeriğin altında ortada** | 200 ms alttan; 5 sn kalır |
| — Toplu seçim | Onaylar | **Altta sabit eylem çubuğu** | **Altta sabit eylem çubuğu** (aynı biçim) | Seçimle belirir, 200 ms |

Ortak bileşenler (her ekran bunları dizer; anatomileri prototip brifi §9'da): **Odak kartı** (Gelen kutusunda yanıt bekleyen en acil iş), **Satır** (başlık tek satır, meta satırı, sağda tek değer; etiket kutusu yalnız işlem bekleyen durumda), **Kayıt** (başlık, tek özellik ızgarası, eylem çubuğu; "Ne zaman / Nerede" kutusu yok), **Ay ızgarası**, **Puan satırı**, **Eylem çubuğu** (ikincil + tek ana), **Bildirim**. Zemin kutusu yalnız odak kartında ve yüzen katmanlarda.

Adımlar ve bitti ölçütleri:

| # | Adım | Bitti ölçütü |
|---|---|---|
| 1 | §7'yi DESIGN.md'ye "Mekân ve hareket kuralı" olarak yaz | DESIGN.md'de tablo; Motion bölümü bununla çelişmiyor |
| 2 | Tuvalde eski panoları "Eski taslaklar" sayfasına taşı | Ana sayfada yalnız yeni prototipler |
| 3 | Ortak parçalar: her biri ayrı `.dc.html`, `cihaz` özelliğiyle ölçek değişir | Parçalar brifteki §9 anatomisine uyar |
| 4 | Telefon prototipi (tek pano, oynatılabilir, parçaları `<dc-import>` ile kullanır): Ar.Gör e-posta → görev → kabul → geri al; Gelen ↔ Görevler ↔ Puanlar; Temsilci Onaylar → toplu onay → bildirim | Tüm geçişler §7'ye uyar; dedektör + Hallmark 0 bulgu |
| 5 | Masaüstü prototipi, aynı parçalar, aynı akışlar | Aynı |
| 6 | Bağımsız kontrol: tutarlılık denetimi tablosu (yüzey × kap × yön × süre) eleştiri belgesine | Her hücre "uyar" |

## 8. Ölçü

- **Tahmin:** prototipte e-postadan kabule 2 dokunuş; Temsilci 3 kaydı 3 dokunuşla onaylar; Fatih'in "kopuk" dediği yer sayısı 0–1.
- **Hedef (çıtanın ötesi):** tutarlılık tablosunda 0 istisna; iki prototip aynı bileşen kurallarıyla.
- **Dış hakem:** Fatih tuvale bakar (tek insan kontrolü). Makine hakemi: akış başına dokunuş sayısı, 390 px'te kaydırmasız görünürlük, tutarlılık tablosu, impeccable dedektörü + Hallmark sloplint.

## 9. Önerdiğim kararlar (Fatih'e)

1. **Önerilen yön tek yön olsun** (Ayarlar grubu, 2 satır + önizleme, Onaylar tablosu); diğer taslaklar arşive. → öneri: evet.
2. §7'deki kap seçimleri (telefonda kayıt tam sayfa, masaüstünde sağ panel). → öneri: evet (iOS gezinme kuralı ve Linear mobil ile aynı alışkanlık).

## 10. Çerçeve dışı

- Kod uygulaması (`src/`): bu iş tasarım ve prototip; uygulama planı fazları değişmez, Faz 2–4'e kural tablosu eklenir.
- Koyu tema prototipi: kurallar onaylanınca.
