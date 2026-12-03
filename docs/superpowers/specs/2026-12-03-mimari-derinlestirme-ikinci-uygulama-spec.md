# Görev açılışı, gözetmen uygunluğu ve kayıt sonuçları

3 Aralık 2026 · Taban `09e4b4d` · Yerelde doğrulandı. [Onaylanan kapsam ve kabul ölçütleri](../../logbook/2026/2026-12-03-mimari-derinlestirme-ikinci-inceleme.md) · [Uygulama kanıtı](../../logbook/2026/2026-12-03-mimari-derinlestirme-ikinci-inceleme.md#2026-12-03--uygulama-ve-doğrulama).

## Ortak koşullar

Bölüm ve rol görünürlüğü [ADR-0002](../../decisions/ADR-0002-rol-gorunurlugu.md) ile korunur. Sınav yazımlarındaki işlem ve kilit sırası [ADR-0008](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) ile korunur. Şema, bağımlılıklar ve yayın düzeni aynı kalır. Her pakette önce mevcut giriş noktasında kırmızı test, sonra en küçük uygulama ve yeşil test gelir.

## A. Görevler açılış planı

**Uygulama.** Görevler’in bölüm ve sorgu tanımlarını, rol ve adres filtrelerinden tek bir sorgu planına dönüştür. `tasks-screen.tsx` ile `route-prefetch.ts` aynı planı kullansın. Bölüm başlıkları, sıralama, 50 bekleyen ve 20 geçmiş kayıt sınırları, filtreler ve mevcut tazelik süresi korunur. Ön yükleme kullandığı adresteki filtreleri ve sayfayı dikkate alır.

**Kırmızı ve kabul.** Aynı QueryClient ile Ar.Gör ve Temsilci için ön yükle ve Görevler’i aç. Hazır anahtarlar sırasıyla 2/2 ve 3/3 olur. Ekran yeni görev isteği başlatmaz. Filtreli ve sayfalı adres doğru anahtarı kullanır. Ar.Gör için yöneticiye özgü kişi filtresi veya isteği oluşmaz.

**Dosyalar.** Görevler ekranı ve karakterizasyon testi, Görevler sorgu modülleri, ön yükleme ve testi.

## B. Gözetmen uygunluğu

**Uygulama.** Seçici ve otomatik atama ortak çakışma hesabını kullanır. Yönetici seçicisi aynı günün gözetmenlik görevi bilgisine erişir. Sunucu eksik takvim kaydı olan bir görevden de çakışmayı bulur. Haftalık ders, saat çakışması ve aynı günün diğer gözetmenliği ayrı gerekçeler olarak kalır. Otomatik atama güncel veriyi kilit altında okur ve mevcut toplam puan sırasını, aynı ders kuralını ve uygun aday filtresini korur. Elle ekleme ve değiştirme mevcut onay davranışını korur.

**Kırmızı ve kabul.** 10.00–12.00 sınavında, Takvim’de karşılığı olmayan 11.00–13.00 gözetmenlik görevi bulunan aday seçicide meşgul görünür. Otomatik yol onu atlar. Elle atama onaydan sonra çalışır. Bitiş saati ile başlangıç saati eşit olan aralıklar çakışmaz. Veri gelmeden kişi “boş” olarak sunulmaz. Aday uygunluğu Ar.Gör’e veya yetkisiz bölüme açılmaz. Var olan `exam-schedule-routes.test.ts` ve seçici ekran testleri geçer.

**Dosyalar.** Takvim uygunluk hesabı, gözetmen seçicileri, ilgili sorgu ve atama giriş noktaları. `exam-duties.ts` D paketinin sorumluluğundadır.

## C. Görev kararı sonucu

**Uygulama.** Görevi yanıtlama, tekli ve toplu onay sonuçlarını istemcide ortak işle. Görev yanıtı, mevcut mesajına ek olarak ekrana gereken güvenli işlem sonucunu taşır. Tekli ve toplu onay mevcut istek biçimlerini ve atomik davranışı sürdürür. Başarı mesajı yazılan puanı kullanır. Onaylar animasyonu yalnız cevaptaki işlenen kayıtları çıkarır. Roller, ret gerekçeleri ve kayıt yenilemesi korunur.

**Kırmızı ve kabul.** Görev kaydı 4 puan gösterirken yazılan işlem 6 puan döndürür. Kabul ve tekli onay mesajı 6 puanı gösterir. Toplu cevap yalnız bir işlenen kimlik döndürdüğünde yalnız o satır çıkar. Başarısız işlem satırları veya başarı mesajını tetiklemez. Sıfır puan korunur ve görev yanıtına kişi bilgisi eklenmez.

**Dosyalar.** Görev kaydı, görev kararının istemci modülü, Gelen, Onaylar ve karakterizasyon testleri, görev yanıtlama ucu ve rota testleri. `tasks/[id]/route.ts` D paketinin sorumluluğundadır.

## D. Tam sınav kimliğiyle bağlı görev araması

**Uygulama.** Otomatik atamadaki ret adayları, sınav okuması ve eski bildirimden görev bulma, ortak modülde tam sınav bağını arar. Görev kaynağı koşulu ve ek notlu eski kayıtlar korunur. Uygun diğer sınav okumaları aynı aramayı kullanır. Raporlar’ın tarihsel eşleştirmesi kapsam dışında kalır.

**Kırmızı ve kabul.** `exam-10` için ret `exam-1` adayını elemez. Aynı sınavın ek ret notu taşıyan kaydı doğru kişiyi eler. Eski bildirimin kişiye ait görevi bulması, sıradan görevlerin ve eski atamaların sınıflandırması korunur.

**Dosyalar.** `exam-task.ts`, `exam-duties.ts`, `exam-view.ts`, `tasks/[id]/route.ts` ve ilgili aramalar. İlk regresyon mevcut atama test dosyasına yazılırsa B ile farklı test bölümleri koordine edilir.

## Birleştirme ve doğrulama

1. A, B ve C ayrı dosya sorumluluklarıyla ilerler. D’nin B ile ortak atama doğrulaması birleştirmede çalıştırılır.
2. Paket farkları spec ve mevcut sözleşmelerle karşılaştırılır. Birleşimde `bun run test --maxWorkers=4`, `bun run typecheck`, `bun run lint`, `bun run build` ve `bun run docs:check` çalışır.
3. Kullanıcıya görünen farklar Raporlar’daki değişiklik listesine yazılır. Oturum kaydı, dizin ve güncel durum doğrulama sonrasında güncellenir. Commit ve yayın için proje onay düzeni geçerlidir.

## Skill sırası

`ambition` → `grilling` → `domain-modeling` → `brainstorming` → `codebase-design` → `writing-plans` → `dispatching-parallel-agents` ve `test-driven-development` → `verification-before-completion`.
