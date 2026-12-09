# Sınav bir görevdir: tek görev modeli (2026-12-10)

Status: ready-for-agent (şema ve canlı veri taşıması Fatih onayından sonra)

## Problem Statement

Portalda puan getiren her iş bir görevdir; puan baremindeki her şey görevdir ve her baremin kendi tanımı ve işi vardır. Sınav da bir görevdir; her görev gibi bir görevdir. Ama kod sınavı eskiden ayrı bir şey olarak kurdu: sınav ayrı bir kayıt, gözetmenler ayrı bir liste, gözetmenin görevi sınava yalnız görev notuna yazılan bir işaretle ("[SINAV] …") bağlı, sınavın saati görevin "çalışma süresi" alanında, baremin sınavla ilgili olduğu adından tahmin ediliyor, sınav ve gözetmen için ayrı uçlar var. Bu ayrım Temsilci'nin işinde tutarsızlık yaratıyor (gözetmenlikte "Kişi kabul etti" yok, sınav ekleme ile gözetmen atama iki adım, not düzenlenince bağ kopuyor) ve belgeler de bu ayrımı yazdığı için ajanlar sınavı tekrar tekrar ayrı nesne sanıyor (`docs/status/duzeltme-defteri.md` 2026-12-10).

## Solution

Tek görev nesnesi. Bir **görev**, bir baremin işidir: başlığı, tarihi, isteğe bağlı başlangıç saati ve süresi, notu ve baremin istediği bilgiler (sınavda ders, sınıf, öğretim üyesi) vardır; kaç kişi gerektiğini taşır (çoğu görevde 1, sınavda gözetmen sayısı). Görev kişilere **atanır**; her atamanın kendi durumu (bildirildi, yanıt bekliyor, kabul etti, reddetti, onaylandı, onaylanmadı) ve puanı vardır. Sınav, ders bilgileri olan ve birden çok kişi isteyebilen bir görevdir; gözetmenler o göreve atanan kişilerdir. Barem, görevinin hangi bilgileri istediğini kendi tanımında söyler (Temsilci Puan Baremleri'nde düzenler); hiçbir yerde ad tahmini yoktur.

## User Stories

1. Temsilci olarak bir sınavı bir görev olarak kurmak istiyorum, çünkü sınav puan getiren bir iştir ve öteki görevlerle aynı yerde durmalı.
2. Temsilci olarak bir sınav görevine bir kişiyi atarken "Kişinin yanıtını bekle" ya da "Kişi kabul etti, puanı ekle" seçebilmek istiyorum, çünkü her görevde olduğu gibi telefonda anlaşılan işi tek adımda kaydetmeliyim.
3. Temsilci olarak bir sınav görevine kimseyi atamadan da kurabilmek istiyorum, çünkü sınav takvimde görünmeli ve eksik kişi sayısı görülmeli.
4. Temsilci olarak bir görevin kaç kişi gerektirdiğini girmek istiyorum, çünkü sınav gözetmen sayısı isterken bir toplantı bir kişi ister.
5. Temsilci olarak bir göreve gerektiğinden fazla kişi atayabilmek istiyorum, çünkü sınav istediği kadar dolu olabilir.
6. Temsilci olarak aynı dersin birden çok şubesini ayrı sınav görevleri olarak kurmak istiyorum, çünkü şubelerin hocası, sınıfı, saati ve gözetmen sayısı farklı olabilir.
7. Temsilci olarak bir sınav görevinin bilgilerini (tarih, saat, süre, sınıf, öğretim üyesi, kişi sayısı) değiştirmek istiyorum, çünkü sınav programı değişir; atanmış kişilere haber gitmeli.
8. Temsilci olarak bir görevin başlangıç saatini ve süresini kaydedebilmek istiyorum, çünkü takvimde kimin ne zaman meşgul olduğu görülmeli.
9. Temsilci olarak baremin tanımını ve görevinin hangi bilgileri istediğini Puan Baremleri'nde yazmak istiyorum, çünkü kural kişide değil portalda durmalı.
10. Temsilci olarak "Barem dışı" bir görev verirken başlık yazmak istiyorum, çünkü tek seferlik işin adı listede ve Onaylar'da görünmeli.
11. Ar.Gör olarak bana atanan bir sınav görevini öteki görevler gibi kabul ya da ret etmek istiyorum, çünkü hepsi aynı iştir.
12. Ar.Gör olarak gelen kutumda sınav görevini öteki görevlerle aynı biçimde görmek istiyorum.
13. Ar.Gör olarak Takvim'de sınav görevlerimi ve öteki görevlerimi saatleriyle görmek istiyorum.
14. Temsilci olarak Takvim'de bir günün bütün görevlerini (sınavlar dahil) kişi ve saatle görmek istiyorum, çünkü kimin boş olduğuna bakarak atarım.
15. Temsilci olarak Onaylar'da her görevi aynı biçimde onaylamak istiyorum.
16. Herkes olarak Puan Tablosu'nda bir kişinin puanını tek kaynaktan, görev atamalarından görmek istiyorum.
17. Yönetici olarak Excel indirmede ve raporlarda sınav görevlerini öteki görevlerle aynı satır biçiminde görmek istiyorum.
18. Temsilci olarak bir kişinin aynı gün başka görevi (sınav dahil) varsa atarken uyarılmak istiyorum.
19. Temsilci olarak eski kayıtların (bugünkü sınavlar, gözetmenlikler, görevler) kaybolmadan yeni düzene geçmesini istiyorum.
20. Repo sahibi olarak taşımanın önce yazmadan çalışıp sayılarını göstermesini, sonra onayla uygulanmasını istiyorum, çünkü canlı veri geri alınamaz.
21. Ajan olarak belgelerde, sözlükte ve kararlarda sınavı ayrı nesne sayan bir cümle bulmamak istiyorum, çünkü yanlış cümle yanlış öneriye yol açıyor.
22. Ar.Gör olarak başkasının görevini ve atamasını görmemek istiyorum (görünürlük kuralı aynen).
23. Temsilci olarak bir göreve atanmış kişiyi değiştirmek (yerine başkasını koymak) istiyorum; bugün gözetmende olan bu iş her görevde aynı yolla yapılır.

## Implementation Decisions

- **Model.** `Görev` (iş): barem, başlık, bölüm, tarih, başlangıç saati (isteğe bağlı), süre dakika olarak (isteğe bağlı), not, gerekli kişi sayısı (varsayılan 1), baremin istediği bilgiler (ders kodu, ders adı, öğretim üyesi, sınıf; isteğe bağlı alanlar), oluşturan, eski kayıt bağı. `Atama` (görevin bir kişiye verilmesi): görev, kişi, durum, puan, karar notları, kim atadı, zamanlar. Bugünkü durum adları ve geçişleri (`pending`, `assigned`, `approved`, `rejected` ve nesne haritası Q1–Q4) atamaya taşınır; yeni durum icat edilmez.
- **Barem tanımı.** Barem kendi tanımını (açıklama) ve görevinin istediği bilgileri taşır: ders bilgisi ister mi, kişi sayısı sorulur mu. Bu ad tahminini (`isExamRelated`) ve "gözetmenlik" bareminin özel yolunu kaldırır. Taşımada mevcut baremlerin istediği bilgiler bugünkü ad kuralıyla bir kez doldurulur, sonra Temsilci düzenler.
- **Tek görev servisi.** Görev oluşturma, düzenleme, kişi atama (yanıt bekle ya da kabul etti), kişi değiştirme, yanıt, onay, ret tek serviste ve tek uç ailesindedir. Sınav ve gözetmen için ayrı uçlar, ayrı servisler ve "[SINAV]" not işareti kalkar. Toplu atama (eksik kadar kişi) aynı servisin bir kullanımıdır.
- **Okuma tarafı.** Takvim, Gelen kutusu, Onaylar, Görevler, kişi kaydı, Puan Tablosu, Excel ve raporlar görev + atamadan okur. Takvimdeki "Sınav" görünüşü, ders bilgisi olan görevin görünüşüdür (ayrı nesne değil).
- **Görünürlük.** ADR-0002 aynen: kural uçta (`select`/`where`); her değişen uç `user` rolüyle negatif test alır.
- **Taşıma.** Bugünkü sınav kayıtları ders bilgili görevlere, gözetmen listesi ve "[SINAV]" işaretli görevler o görevin atamalarına, öteki görevler tek atamalı görevlere dönüşür; "çalışma süresi" yazısı süreye çevrilebiliyorsa çevrilir, çevrilemiyorsa nota korunur. Betik önce yazmadan çalışır, sayıları verir (AGENTS.md altın kural 2); canlıya uygulama ADR-0044'e göre Fatih'in onayı ve Neon geri dönüş noktasıyla ayrı adımdır.
- **Belgeler.** Sınavı ayrı nesne sayan her ifade düzeltilir: GLOSSARY ("Sınav", "Sınava bağlı görev", "Görev penceresi"), nesne haritası Q6, ilgili ADR'ler (Status: "Değişti: ADR-…"), DESIGN.md, PRODUCT.md, AGENTS.md, spec'ler ve CURRENT.md. Logbook'lar tarihî kayıttır, değiştirilmez.
- **Karar kaydı.** Yeni ADR: "Sınav bir görevdir: tek görev ve atama modeli" (her madde Neden'li, ADR-0051).

## Testing Decisions

- İyi test dış davranışı sınar: uç isteği ve yanıtı, veritabanına yazılan sonuç, görünürlük. İç fonksiyon adı ve sınıf adı sınanmaz.
- Ana dikiş: görev uç ailesi (oluştur, ata, yanıt, onay) — sınav görevi ve sıradan görev aynı testlerden geçer (parametreli). Önceki örnek: `src/app/api/task-routes.test.ts`, `src/app/api/exam-schedule-routes.test.ts`, `src/app/api/visibility-matrix.test.ts`, `write-matrix.test.ts`.
- Taşıma betiği: sabit bir örnek veriyle (bugünkü sınav + gözetmen + "[SINAV]" görev + sıradan görev) önce/sonra sayıları ve eşlemeyi sınayan test; dry-run çıktısı.
- Okuma tarafı: takvim tahtası (`calendar-board`), Puan Tablosu toplamı, Onaylar listesi eski ve yeni kayıtlarla aynı sonucu verir (karakterizasyon testleri: `calendar-screen.characterization.test.tsx`, `tasks-screen.characterization.test.tsx`).
- Belge denetimi: `bun run docs:check`; ek olarak belgelerde "sınava bağlı görev" gibi yasak ifadeyi arayan bir kontrol.

## Etki

Etki taraması ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Takvim, Gelen kutusu, Onaylar, Görevler, kişi kaydı, Puan Tablosu, Puan Baremleri, Excel ve raporlar (okuma tarafı); görünüş değişmez, kaynak değişir |
| Kalıplar | yok (kalıp değişmez; olay kartı ve kayıt aynı) |
| Ortak parçalar | yok |
| Değişen kararlar | ADR-0008 ve ADR-0014 (sınav ve görev ayrımı), nesne haritası Q6; yeni ADR madde düzeyinde yazar |
| DESIGN.md | "Takvim" ve kayıt bölümlerinde sınavı ayrı nesne anlatan cümleler |

## Out of Scope

- Görev penceresinin ön yüzü ve gönderimi (`docs/specs/2026-12-10-gorev-penceresi.md`, `docs/specs/2026-12-10-gorev-penceresi-arka-yuz.md`).
- Ar.Gör görev bildiriminin gözden geçirilmesi (Fatih: yarın).
- Toplantı gibi görevleri tek görev + çok atama olarak kurmak yeni modelde mümkündür ama bugünkü ekranlar kişi başına görev göstermeye devam eder; ekranların bunu kullanması ayrı iştir.

## Further Notes

- Kayıt: `docs/istisare/2026-12-09-amac-ve-yol/sozlesme.md` §15, §36; `docs/status/acik-isler.md` (#1, #2, #3, #63 bu spec'le kapanır).
- Şema ve canlı veri Fatih'in kararıdır (AGENTS.md "Kim karar verir"); bu spec onaylanınca migration ve taşıma önce staging'de, dry-run sayılarıyla.
