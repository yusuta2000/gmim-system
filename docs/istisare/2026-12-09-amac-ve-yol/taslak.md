# Taslak: akış haritası, nesne ve referans özeti, yeni iş sırası (2026-12-09)

Grilling turunun girdisi. Kaynaklar bu klasörde: `yuruyus-temsilci.md`, `yuruyus-argor.md` (tarayıcı yürüyüşü, yerel sunucu, staging verisi, son düğmeye basılmadan), `nesne-yer.md` (kod taraması), `referans-taslak.md` (belge envanteri). Ekran görüntüleri yerel: `.scratch/istisare-amac/`.

## 1. Akış haritası

### Temsilci (masaüstü)

| Adım | Bugün nerede | Tık | Karar bilgisi görünmeyen adım | Not |
|---|---|---|---|---|
| Kim boş, kimin sırası | Takvim (Bölüm · Hafta): kişi × gün ızgarası, gün paneli "Boş" | 1 | 0 | Sıra da Takvim'in sol sütununda |
| Ata (görev) | Takvim hücresi → menü → "Yeni görev" penceresi (kişi, tarih dolu) | 5 | 4 | Pencere ızgarayı örtüyor; açıkken kim boş, sıra görünmüyor; kişi listesinde çakışma ve son görev yok |
| Ata (sınav + gözetmen) | Takvim → Sınav ekle (gözetmen alanı yok) → kayıt → Gözetmen ekle | ~7 | — | Sınav ekleme ve gözetmen atama iki ayrı adım |
| Eksik gözetmen | Gelen kutusu kartı → Takvim gün görünümü (sınavı açmaz) / Takvim → sınav | 3 / 4 | 2 / 0 | Kart sınava değil güne götürüyor |
| Sıradan ata | Görevlendirme sırası → Yeni görev (kişi boş gelir) | 6 | 5 | Sıradaki kişi pencereye taşınmıyor; kişi menüsünde "Görev ver" yok |
| Onayla | Onaylar: ilk kayıt açık, kişinin görevleri yerinde | 3 | 0 | 2026-12-04'te bağlam kaybı 2 → bugün 0 |

Ana bulgu: Temsilcinin işi Takvim'de başlıyor ve yol Takvim'de var. Kopukluk atamanın kendisinde: pencere bilgiyi örtüyor, sıradan başlayınca kişi taşınmıyor, atama üç ekrandan üç düğmeyle başlıyor.

### Ar.Gör (telefon)

| Adım | Bugün nerede | Dokunuş | Not |
|---|---|---|---|
| Önümdeki hafta | Takvim sekmesi | 1 | Yalnız sınavlar; kabul edilmiş gözetmenlik görevleri Takvim'de görünmüyor (Görevler'de var; doğrulanacak) |
| Yanıtla | Gelen kutusu ilk kart / kaydın adresi | 0 / 1 | Sınav kaydında "Yanıtınızı bekliyor" yazıyor ama Kabul/Reddet yok; düğme yalnız görev kaydında |
| Bildirmeden önce ara | Görevler → Filtrele → ara | 3 | Bildirim formunda benzer kayıt uyarısı yok |
| Sıram, neden ben | Sıra sekmesi | 1 | Masaüstünde kendi satırı yerine ilk kişiyi açıyor |
| Takvimime ekle | — | yol yok | Şema ister |

## 2. Nesne özeti (`nesne-yer.md`)

| Nesne | Ayrı biçim | Ayrı açılış |
|---|---|---|
| Kişi | 20 (6 ekranda 6 farklı satır) | 6 |
| Görev | 14 | 9 (aynı kayıt 5 kapta) |
| Sınav | 12 | 8 |
| Gün | 8 + 6 tarih yazımı | 3 |

Hedef: nesne başına bir satır, bir çip, bir kayıt; açılış bir kural.

## 3. Referans özeti (`referans-taslak.md`)

9 çelişki. Linear 29 yerde, Notion 9. En ağırı: PRODUCT.md:80 ve DESIGN.md "tek referans Linear, Peek bağlayıcı" diyor; AGENTS.md ve ADR-0029/0042 bunu daraltmış ya da kaldırmış. 8 alanda kayıtlı referans yok (Takvim kayıt açılışı, Ar.Gör çizelgesi, dağıtım panosu, formlar, renk ve hareket, zil paneli, Görevler/Duyurular açılışı, Notion).

## 4. Yeni iş sırası (taslak)

| Dilim | İş (baştan sona) | Ölçüt | İçine giren eski işler |
|---|---|---|---|
| **1** | **Temsilci Takvim'den atar.** Kayıt ve "Yeni görev" kenar bölmesinde açılır, ızgara görünür kalır; bölmedeki kişi listesinde o gün çakışma ve son görev; sıradan ya da kişiden başlayınca kişi taşınır; eksik gözetmen kartı sınavı açar | T1; atamada karar bilgisi görünmeyen adım 4 → 0 | Takvim kenar bölmesi (A), E6, E5.5'in görev ve sınav formları |
| **2** | **Nesne başına tek görünüm.** Kişi satırı, görev satırı, sınav çipi, açılış kuralı tek | Kişi biçimi 20 → hedef grilling'de; görev açılışı 9 → 1 | E3.7 artıkları, E4 (Görevler açılışı), E7 (Gelen kutusu) |
| **3** | **Ar.Gör çizelgem ve yanıt.** Takvim'de kabul edilmiş görevler de görünür; sınav kaydında Kabul/Reddet; bildirimde benzer kayıt uyarısı | A1, A2, A3 | E4'ün Ar.Gör tarafı |
| **4** | **Dışarıya:** WhatsApp hazır mesaj; telefon takvimine ekleme (.ics) | — | WhatsApp istişaresi; .ics (şema) |
| paralel | Şema paketi Ş1–Ş6 | — | değişmez |

Referans tablosu Dilim 1'den önce PRODUCT.md, DESIGN.md ve AGENTS.md'de birlikte düzelir; yoksa Dilim 1 yine Linear'a uydurulur.

## 5. Grilling soruları (Fatih'e, sırayla, birer birer)

Soru ölçütü: yalnız Fatih'e ayrılmış (AGENTS.md "Kim karar verir", tasarım yönü, süreç kuralı) ve kayıtlarla karara bağlanmamış konular. Kayıtlı karar sorulmaz: atamanın kenar bölmesinde açılması karar oturumunda seçildi (A); nesne birleştirmenin hangi dilimde yapılacağı uygulama ayrıntısı, oturum karar verir.

1. Dilim sırası: 1 → 2 → 3 → 4 mü, yoksa Ar.Gör'ün çizelgesi (3) atamadan önce mi?
2. Referans tablosu: Takvim ve kayıt açılışında örnek Notion Calendar mı, örnek yok mu?
3. Ölçüm kuralı: her değişiklik yalnız dokunduğu işin yolunu ölçer; bütün yürüyüş kendiliğinden tetiklenmez, Fatih isteyince yapılır.

Görsel kararlar soruyla değil, gerçek ekranda `?variant=` prototipiyle sorulur; yalnız kayıtlı kararı olmayan görsel soru için.

## 6. Ar.Gör'deki iki olası hata: kod doğrulaması (2026-12-09)

- **Kabul edilmiş gözetmenlik Takvim'de yok:** kod görevi elemiyor (`src/app/api/calendar/tasks/route.ts:20-37`). Olası neden tarih penceresi: görev isteği Ar.Gör'ün sınav günlerinden ya da bugünden hesaplanan pencereyle yapılıyor (`src/features/calendar/queries/use-calendar.ts:37-48`, `calendar-period.ts`). Tarayıcıda `/api/calendar/tasks` aralığıyla görev tarihi karşılaştırılarak doğrulanacak.
- **Sınav kaydında Kabul/Reddet yok:** doğrulandı. `src/features/calendar/components/exam-record.tsx:100` "Yanıtınızı bekliyor" yazıyor; dosyada yanıt düğmesi ya da göreve bağlantı yok. Düğmeler yalnız `src/features/tasks/components/task-record.tsx:169-170`. ADR-0008'de sınav kaydından yanıt kararı yok. Ar.Gör'ün sınav kaydından yanıt yolu kapalı.
