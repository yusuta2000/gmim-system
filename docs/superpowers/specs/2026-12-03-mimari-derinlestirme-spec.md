# Sınav kaydı, sınava bağlı görev ve kayıt gezinmesi

3 Aralık 2026 · Taban `4a5657f` · Yerelde doğrulandı. [Uygulama kanıtı](../../logbook/2026/2026-12-03-mimari-derinlestirme-kararlari.md#2026-12-03--uygulama-ve-doğrulama).

[Onaylanan kapsam](../../logbook/2026/2026-12-03-mimari-derinlestirme-kararlari.md) ve [proje sözlüğü](../../../GLOSSARY.md) bu spec’in dayanağıdır. Kişi takvimi, bekleyen görev kararı ve gözetmen atama işlemi [önceki spec](2026-12-03-mimari-iyilestirme-spec.md) kapsamında tamamlandı.

## A. Sınav kaydını ve listeyi birlikte yenile

**Sonuç.** Gözetmen ekleme, otomatik atama, değiştirme ve çıkarma başarılı olduğunda açık sınav kaydı ile sınavın ait olduğu bölümün listesi güncellenir. Dekan’ın portalda seçtiği bölüm ile sınavın ait olduğu bölüm farklı olabilir.

**İlk kırmızı test.** Dekan GMİM görünümünden bir DUİM sınavının doğrudan kayıt adresini açsın. Başarılı elle ekleme yanıtından sonra açık kayıtta yeni gözetmen adı ve güncel doluluk görünsün. Test, sunucunun eklemeden önce ve sonra döndürdüğü kayıtları ayrı sabit verilerle tanımlar.

**Kabul.** Dört işlem için değiştirilmiş gözetmen listesi ve doluluk açık kayda gelir. Sınavın bölümündeki takvim listesi de işlemin sonucunu gösterir. Aynı bölüm akışı ve aynı gün uyarısının “Yine de ata” onayı mevcut davranışını sürdürür. Test yüzeyi açık sınav kaydı ve Takvim listesidir. İki bölüm anahtarını bilme işi mevcut `exam-refresh.ts` modülünde toplanır.

**Mevcut doğrulama.** `exam-record.test.tsx`, `exam-record-edit.test.tsx` ve `query-invalidation.test.ts`.

## B. Sınava bağlı görevi tek kuralla tanı

**Sonuç.** Bir görev, portalın sınav üzerinden oluşturduğu ve o sınavla ilişkilendirdiği kayıtsa sınava bağlıdır. Sıradan görev notunda sınav işareti geçse de Takvim’de görev olarak görünür. Görev kaydı bulunmayan eski gözetmen ataması sınav kaydında ve kişi özetinde kabul edilmiş görünür. [ADR-0002](../../decisions/ADR-0002-rol-gorunurlugu.md) ve [ADR-0008](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md#ek-2026-12-03--sınava-bağlı-görev-ve-eski-atama) geçerlidir.

**İlk kırmızı test.** Aynı güne bir sıradan görev ile bir sınava bağlı görev koy. İkisinin de notunda aynı sınav işareti bulunsun. Takvim’in görev isteği sıradan görevi döndürsün. Sınava bağlı görev yalnız sınav üzerinden temsil edilsin.

**Kabul.** Takvim ve Görevler aynı kaydı aynı sınıfa koyar. Sınav kaydı ile kişi özeti, bekleyen, kabul edilmiş ve görev kaydı bulunmayan eski atamayı tutarlı gösterir. Silinen sınavın kabul edilmiş görevi ve puanı geçmiş kayıtta korunur. Ar.Gör rolü ve bölüm erişim testleri geçer. Eski bildirim bağlantılarının çözülmesi ve aynı gün uyarısının metin eşleştirmesi mevcut amaçlarına göre çalışmaya devam eder. Test yüzeyi Takvim, görev kaydı, sınav kaydı ve kişi özetinin mevcut okuma yollarıdır.

**Mevcut doğrulama.** `visibility-matrix.test.ts`, `src/app/api/tasks/[id]/route.test.ts` ve `exam-schedule-routes.test.ts`.

## C. Bağlı görev yazımlarında kilit ve güncelliği ortaklaştır

**Sonuç.** Takvim’de barem uygulama, Raporlar’da tek görevin puanını düzeltme, Görevler’de yanıt ve silme, sınava bağlı görev yazarken aynı işlem kuralını kullanır. İşlem, ilgili sınav kilidini aldıktan sonra yazacağı görev durumunu doğrular. Sıradan görev mevcut yazım yolunu kullanır. [ADR-0008 §8](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md#decision) dayanak alınır.

**Eşzamanlı düzeltme.** Puan aynı kalırken görev baremi veya notu değişmiş olabilir. Raporlar uygulama isteğinde sınavı, baremi ve görevi aynı veritabanı görünümünden okur. Sınav veya görev yazımdan önce değişirse ilgili düzeltmeyi atlar, nedenini gösterir ve planı yeniler. Diğer seçili satırlar kendi sonuçlarını döndürür.

**İlk kırmızı test.** 4 puanlık bir görevde Takvim baremi değiştirirken Raporlar, sunucuda daha önce okunmuş görev bilgisine dayanan bir düzeltme çalıştırsın. Raporlar o satırı atladığını açıklasın. Son barem, not ve 4 puanlık toplam ilk işlemin sonucunu göstersin. Atlanan düzeltme yeni bildirim üretmesin.

**Kabul.** İzole PostgreSQL’de iki bağımsız bağlantının aynı sınav kilidi üzerinde gerçekten örtüştüğü gösterilir. İşlemler tamamlandıktan sonra görev durumu, barem, not, toplam ve bildirimler doğrulanır. Kapalı dönem koruması devreye girdiğinde Takvim ilgili kaydı atlar ve Raporlar tekil düzeltmeyi durdurur. Dönem şeması ve geçmiş kayıt işlemleri kapsam dışıdır. Test yüzeyi Takvim’de barem uygulama ve Raporlar’da düzeltme yollarıdır. Görev yanıtı ve silme için mevcut uç testleri de geçer.

**Mevcut doğrulama.** `correct-task-points.test.ts`, `exam-duties.test.ts`, `task-routes.test.ts` ve `src/app/api/reports/fix-plan/apply/route.test.ts`.

## D. Kayıt açma, kapama ve odak dönüşünü ortaklaştır

**Sonuç.** Görev ve Duyuru kayıtları önce ortak gezinme modülüyle doğrulanır. Kişi ve Sınav kayıtları ile liste içi önizleme aynı davranışı kullanacak şekilde kademeli bağlanır. Telefon tam sayfa, masaüstü panel olarak çalışır. Her kayıt mevcut geri dönüş hedefini korur. [ADR-0006](../../decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md) ve [ADR-0009](../../decisions/ADR-0009-telefon-masaustu-ayri-kurallar.md) geçerlidir.

**İlk karakterizasyon testi.** Telefonda Gelen’den Görev kaydı açıldığında Geri düğmesi Gelen’e döndürür. Doğrudan Görev adresinden açıldığında Görevler’e döner. Masaüstünde liste satırından açılan panel kapanınca odak açan satıra döner. Duyuru için kendi mevcut dönüşü eşdeğer biçimde doğrulanır. Bu paket için doğrulanmış bir davranış hatası bulunmadığından ilk test mevcut davranışı sabitler.

**Kabul.** Dört kayıt türü ve liste içi önizleme 390 px ve 1440 px senaryolarında doğrulanır. Liste içi önizleme kapanınca yalnız önizleme parametresi kalkar, liste filtreleri kalır. İç içe açılır yüzeyde ilk Escape iç yüzeyi kapatır. Görev kaydındaki karar düğmeleri ve görev bağlantısı mevcut davranışını sürdürür. Test yüzeyi kayıt adresleri ve liste içi önizlemedir. Kayıt içeriği ile rol görünürlüğü ilgili modüllerin sorumluluğunda kalır.

**Mevcut doğrulama.** `task-record.test.tsx`, `announcement-record.test.tsx`, `person-record-page.test.tsx`, `exam-record.test.tsx`, `peek-host.test.tsx` ve `record-container.test.tsx`.

## Uygulama sırası ve bitiş

1. A ile doğrudan doğrulanmış ekran farkını kapat.
2. B’de sınava bağlı görevin ortak tanımını doğrula. C bu tanıma dayanır.
3. C’nin işlem testlerini çalıştır. İzole PostgreSQL çıktısını oturum kaydına ekle.
4. D’yi Görev ve Duyuru ile başlat. İkinci adımda Kişi, Sınav ve liste içi önizlemeyi doğrula. Ortak Takvim dosyaları nedeniyle A ile D’nin birleştirilmesini sırala.

Paketi bitirirken ilgili testleri çalıştır. Birleştirmede `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build` ve `bun run docs:check` çalışır. Kullanıcının göreceği farklar değişiklik listesine, yerel ve tarayıcı kanıtları oturum kaydına eklenir. Commit ve yayın proje rehberindeki onaya tabidir.

## Skill sırası

Kapsam için `ambition` → `codebase-design` → `grilling` → `domain-modeling`. Kabul senaryoları için `tdd`. Uygulamada her pakette `tdd` ve `codebase-design`, birleştirme öncesi `code-review`.
