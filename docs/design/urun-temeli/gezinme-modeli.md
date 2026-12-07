# Gezinme modeli ve ekran envanteri (taslak)

Durum: **onaylı, işlev olarak** (Fatih, 2026-12-04). Q1–Q6 kabul edildi. Görsel kalite ayrı bir kapıdan geçer (§8). Ürün temeli haritasının son bileti.

Dayandığı belgeler:
- [amaçlar ve ölçütler](../../../PRODUCT.md#amaçlar-ve-ölçütler);
- [iş envanteri](isler.md);
- [nesne haritası](nesne-haritasi.md);
- [değişmezler](degismezler.md): bu model yalnız A1–A8 satırlarını değiştirir;
- yürüyüş ölçümü: `local-artifacts/olcum/urun-temeli/bulgular.md`.

Çıta:
- Linear Inbox: 400 px liste, ayrıntı sağda.
- Linear issue sayfası: "1 / 4" ile önceki ve sonraki kayıt.
- Planning Center "My Schedule": kişinin çizelgesi ilk ekranda.
- OOUX iç içe nesne: ilişki, nesnenin kaydında liste olarak durur.

## 1. Ekran tipleri

Peek paneli (listenin üstüne binen yan panel) kalkar. Ad üzerine gelince açılan önizleme kartı kalır (Y6).

| Tip | Ne için | Masaüstü | Telefon | Ölçüt |
|---|---|---|---|---|
| **Kuyruk** | Karar bekleyen işleri tek tek bitirmek | Solda 400 px liste, sağda seçili kaydın tamamı. Seçim değişince sağ taraf anında değişir. Kuyruk hiç kaybolmaz | Liste → kayıt tam sayfa, "‹ Onaylar" ile geri | T2, A2 |
| **Rehber** | Bir kişiyi bulup bütün kaydını incelemek | Solda kişi listesi, sağda kişi kaydı | Liste → kişi kaydı tam sayfa | T2, D2 |
| **Liste ve kayıt sayfası** | Çok satırlı kayıtları süzmek, aramak, sırayla gezmek | Tam genişlik liste. Kayıt tam sayfa açılır; üstte "3 / 25" ile süzülmüş listede önceki ve sonraki kayıt; geri dönüşte süzgeç ve kaydırma yerinde kalır | Aynı | A3, S1 |
| **Takvim** | Gün gün kim nerede, ne var | Açılışta kişinin kendi çizelgesi gün gün listelenir; Ay ve Hafta görünümleri ikinci seçenek. Sınav, görev ve yokluk birlikte; yönetici için "Kimin takvimi" | Gün gün liste varsayılan; ay ızgarası üstte | A1, T1 |
| **Sıra** | "Sıradaki kim, neden?" ve adalet | ADR-0023 sütunları: puan, paydan sapma, görev sayısı, son görev; yazılı sıra kuralı. Yöneticide ek olarak dağılım, geri çevirme ve yokluk | Aynı, iki satırlı | H1, D1, S1 |
| **Ayarlar** | Seyrek yönetim işleri | Barem, dönem, veri aktarımı, telafi, raporlar | "Diğer" içinde | — |

Ekran değil pencere olarak kalanlar:
- **Görev penceresi.** Kişi listesi "kim uygun" sorusunu cevaplar: sıra, puan, o gün çakışma ya da yokluk, son görev tarihi. Sıraya göre dizilme ilkesi kalır (ADR-0021); içerik genişler.
- **Gerekçe ve onay pencereleri.**

## 2. Nesne başına tek kayıt görünümü

Her nesnenin tek bir kaydı vardır. Nereden açılırsa açılsın içerik aynıdır; yalnız açılış yeri ekran tipine göre değişir. Yetki kaydın içeriğini süzer (ADR-0002, ADR-0023).

| Kayıt | İçinde iç içe duran ilişkiler | Nereden açılır |
|---|---|---|
| **Kişi** | Puan özeti ve sıra; bu dönemin **bütün** görevleri (arama, durum ve barem süzgeci); yokluklar; ders programı; daimi görevler; geri çevirmeler (yönetici) | Personel (rehberin sağı), Sıra, görev ve bildirim kaydındaki ad |
| **Görev** | Kişi, barem, sınav bağlantısı; değişiklik kaydı (atayan, onaylayan, puan değişikliği); geri çevirme nedeni; **bildirimse** kişinin bu dönem görevleri, benzer olanlar üstte | Kuyruk (Gelen kutusu, Onaylar), Görevler (sayfa), kişi kaydı, takvim, e-posta bağlantısı |
| **Sınav** | Gözetmenler ve durumları (yönetici); kendi durumu (Ar.Gör); önerilen barem | Takvim, gözetmenlik görevi, kontrol listesi |
| **Barem** | Puan, kural; bu dönem kullanıldığı görevler (yönetici) | Görev kaydı, görev penceresi, Ayarlar |
| **Duyuru** | Metin, yorumlar | Duyurular, bildirim |

## 3. Üç gezinme kuralı

1. **Kesilmiş liste yerinde genişler.** Bir kayıttaki ilişkili liste ilk birkaç satırı gösterir; altında "Tümü (80)" yazar. Buna basınca liste aynı kaydın içinde arama ve sayfalarla açılır; ekran değişmez.
2. **Değişti (2026-12-06, [ADR-0029](../../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md)):** başka nesneye geçiş kaynak ekranın içinde açılır, menü değişmez; açılış biçimi ADR-0029 madde 2 tablosundan, kayıttan kayda geçiş aynı kapta yığılır (madde 3), geri, kapat ve Esc kaynağa döner. Geri bağlantısı yine kaynağın adını taşır ("‹ Burak'ın bildirimi"); dönünce kuyrukta aynı bildirim seçili kalır; adres seçimi ve açık kaydı taşır, tarayıcının geri tuşu da çalışır. Eski kural: ~~Başka nesneye geçiş sayfa geçişidir, kaynak adıyla geri döner.~~
3. **Telefonda yan yana bölme yoktur.** Her ekran tipi telefonda "liste → tam sayfa kayıt → geri" olur. Bugünkü alttan açılan kayıt sayfası yalnız pencereler için kalır.

## 4. Sekmeler (telefon)

| Rol | Sekmeler |
|---|---|
| Ar.Gör | Gelen · Takvim · Görevler · Sıra · Duyurular (bugünkü gibi; Puanlar → Sıra) |
| Temsilci, Başkan, Dekan | Gelen · Onaylar · Takvim · Görevler · Diğer. "Diğer"in içinde: Sıra, Personel, Duyurular, Ayarlar |

Bugün yöneticinin telefonunda Takvim sekmesi yok; Temsilci kendi işi için de Ar.Gör'dür (A6).

## 5. Ekran envanteri: bugün → model

| Bugünkü adres | Model | Değişen |
|---|---|---|
| `/dashboard` Gelen kutusu | Kuyruk | Yanıt bekleyen işler listede; seçili iş sağda tam kayıt (Ar.Gör'de odak kartı korunur) |
| `/management/approvals` Onaylar | Kuyruk | Bildirim kaydında kişinin dönem görevleri iç içe; Peek kalkar |
| `/tasks`, `/tasks/[id]` | Liste ve kayıt sayfası | Peek kalkar; kayıt "3 / 25" ile gezilir; telefonda arama sayfada |
| `/tasks/[id]/reddet` | Gerekçe penceresi | Aynı |
| `/people`, `/people/[id]` Personel | Rehber | Kişi kaydı tek; bütün görevler iç içe (ADR-0022 yerine) |
| `/points`, `/points/[id]` Puan Tablosu | Sıra | Ad "Görevlendirme sırası"; ADR-0023 sütunları; kişi kaydı Personel'deki kayıtla aynı |
| `/calendar`, `/calendar/exams/[id]` | Takvim ve sınav kaydı | Gün gün liste varsayılan; yokluk görünür; kart yerine tıkta kayıt (A8), üzerine gelince kart |
| `/announcements`, `/announcements/[id]` | Liste ve kayıt sayfası | Aynı |
| `/management/categories`, `/periods`, `/import`, `/absence`, `/reports` | Ayarlar | Telafi, yokluğun uzun türü olarak kişi kaydına da bağlanır; Raporlar'a dağılım ve değişiklik kaydı (D1, D2) |
| `/account`, `/more` | Hesap, Diğer | Aynı |

20 sayfa adresi 6 ekran tipine ve 2 pencereye iner.

## 6. Kişi–görev vakası modelin üstünde

Burak 25 Eylül tarihli "Malzeme dersi asistesi" işini bildiriyor. Bu iş kayıtta zaten var.

| Adım | Bugün (yürüyüş) | Model |
|---|---|---|
| 1 | Onaylar → bildirim (1 tık, Peek açılır) | Onaylar → bildirim (1 tık, sağda bildirim kaydı) |
| 2 | Kişi adı (2. tık): bildirim kaybolur, 80 görevden 5'i | Aynı kayıtta "Burak'ın bu dönem görevleri": benzer olan üstte (25 Eyl, puanlandı). Tık yok, ekran değişimi yok |
| 3 | "Tüm görevleri gör" (3. tık): Görevler'e geçer, Onayla yok | Gerekirse "Tümü (80)": aynı kayıtta açılır, Onayla yerinde |
| 4 | Onaylar'a geri dön, bildirimi yeniden bul | "Onaylama (mükerrer)" |
| Sonuç | 3–4 tık, 2 ekran değişimi, 5/80 görev | 1–2 tık, 0 ekran değişimi, 80/80 görev |

Telefonda: Onaylar → bildirim sayfası (1 dokunuş), aynı bölüm sayfanın içinde.

## 7. Fatih'e sorular

Cevaplar bu belgeye ve bilete işlenir.

Fatih'in cevabı (2026-12-04), karşılaştırmalı prototipe baktıktan sonra:
- "Hepsi güzel." İşlev olarak yeni ekranlar daha iyi; Q1–Q6 kabul edildi.
- Çekince: yazı hiyerarşisi ve benzeri ayrıntılar özensiz ("slop") yapılabilir.

## 8. Görsel kalite kapısı (Fatih'in çekincesi üzerine)

Prototip yalnız işlevi gösteriyor; görsel karar değil. Elle yazılmış CSS ile yapıldığı için DESIGN.md'deki üç kuralı çiğniyor:
- meta satırları orta noktayla birleştirilmiş ("Burak · 25 Eyl"), oysa DESIGN.md bunu bırakılan eski görünüş sayıyor;
- kişi adının altı her zaman çizili, oysa bağlantılı ad ink renkli ve alt çizgisiz olmalı, alt çizgi yalnız üzerine gelince çıkmalı;
- kayıt başlığı 18/600, oysa `focus-title` 18/500.

Haritanın kendi kuralı ("taslaklar portalın gerçek parçalarıyla kurulur") bu prototipte uygulanmadı. Bu yüzden her ekran spec'i şu kapıdan geçmeden bitmiş sayılmaz. 1–3 makine kapısıdır ([ADR-0034](../../decisions/ADR-0034-kanit-kapisi.md)); 4 ve 5 yalnız onlar geçtikten sonra çağrılır ve yalnız makinenin göremediğine, görünüşün kalitesine bakar. Kanıtın biçimi bilet şablonunun "Kanıt" bölümündedir ([bilet şablonu](../../agents/issue-tracker.md)).
1. **Yalnız tasarım sistemi parçaları.** Satır, kayıt düzeni, metin rolü, durum gösterimi ve bağlantılı ad DESIGN.md kalıp kataloğunun parçalarından gelir. Ekranda elle yazı boyutu, ağırlık ya da renk olmaz. Denetim: kalıp uygunluk testi (`src/test/kalip-uygunlugu.test.ts`, kalıp ve ham değer taraması) ve `bun run docs:check`; testin kapsamadığı yer elle taranır.
2. **Ölçüm.** improve-ui ölçüm betiği ekran başına yazı boyutu, ağırlık ve renk sayısını sayar; sayılar bugünkü değerden ve Linear çıtasından kötü olamaz. Envanter karşılaştırması ([runbook](../../runbooks/arayuz-envanteri.md)) kalıp başına uygulama sayısının artmadığını gösterir.
3. **Kanıt.** 1440, 1280 ve 390 px ekran görüntüleri (Ar.Gör ve Temsilci); biletin skill listesi ([runbook](../../runbooks/skill-kaniti.md)), eksik yok; geçiş değiştiyse gezinme yürüyüşü ([runbook](../../runbooks/gezinme-yuruyusu.md)).
4. **Bağımsız görsel inceleme.** İşi yapmamış bir alt ajan, impeccable ve hallmark ölçütleriyle önce ve sonra görüntülerine bakar.
5. **Fatih'in gözü,** son karar.
