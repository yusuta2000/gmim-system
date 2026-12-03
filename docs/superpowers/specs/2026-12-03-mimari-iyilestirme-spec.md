# Kişi takvimi, görev kararı ve gözetmen ataması

3 Aralık 2026 · Yerelde doğrulandı · Taban `05aa93a`. [Uygulama kanıtı](../../logbook/2026/2026-12-03-ambition-mimari-istisare.md#2026-12-03--uygulama-ve-doğrulama).

Üç kullanım yolunda tekrar eden kuralları kendi modüllerine taşı. Her paket kendi kabul testleriyle tamamlanabilir. Dayanaklar [Ambition istişaresi](../plans/2026-12-03-mimari-iyilestirme-istisare.md), [rol görünürlüğü](../../decisions/ADR-0002-rol-gorunurlugu.md) ve [sınav ve gözetmen düzenleme kararı](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md).

## A. Kişi takvimi

**Sonuç.** Izgara ve kişi özeti aynı görünür ayı kullanır. Takvimdeki görev sorgusu komşu günleri de kapsar. Aylık özet, aynı sorgudan yalnız görünen aya ait görevleri sayar.

- Adreste geçerli gün varsa onu kullan. Eksik veya geçersizse kişinin bugünden itibaren ilk sınavını, o yoksa en son geçmiş sınavını seç. Kişinin sınavı yoksa İstanbul’a göre bugünü kullan. `date`, `view` ve `person` adres davranışı ile Personel’deki “Takvimini gör” bağlantısı korunur.
- Başlık, sınav ve görev sayıları aynı aydan türetilsin. Toplam puan kişinin mevcut toplamı olarak kalır. Görev isteği yüklenirken veya başarısızken 0 görev bilgisi üretme.
- Yönetici kişi takvimine erişebilir. Ar.Gör için eldeki kişi parametresi yok sayılır ve ağ isteği başka bir kişinin kimliğiyle gönderilmez.

**İlk kırmızı test.** İstanbul’da 15 Aralık iken tarihsiz bir kişi bağlantısı aç. Kişinin sıradaki sınavı 5 Ocak, görevleri 30 Aralık ve 6 Ocak olsun. Ocak ızgarasında özet 1 gözetmenlik ve 1 görev göstermeli. Komşu gün görevini özet dışında tut. İstek sınırlarını bağımsız sabit tarihlerle doğrula ve tek görev isteği olduğunu kontrol et. Aynı kurguya geçersiz adres günü ve Ar.Gör erişimini ekle. Geçerli günün önce geldiğini ve sınavsız kişide İstanbul gününe dönüldüğünü doğrula.

**Uygulama alanı.** `src/features/calendar/components/calendar-screen.tsx`, `calendar-month.tsx`, ilgili Takvim sorgusu ve ekran testi. Görünen dönemi ve kişi kayıtlarını Takvim modülü belirler. Izgara ve özet bu sonucu kullanır. Görsel Takvim modülleri mevcut davranışını sürdürür.

```sh
bun run test src/features/calendar/components/calendar-screen.characterization.test.tsx src/features/calendar/nearest-event.test.ts src/app/api/visibility-matrix.test.ts
```

## B. Bekleyen görev kararı

**Sonuç.** Bir bekleyen görev için karar seçenekleri, Gelen, görev kaydı ve Onaylar’da aynı 0 puan kuralına dayanır. Görev kaydı sayfası ve sağ önizleme aynı davranışı gösterir.

| Bekleyen kayıt | Gelen | Görev kaydı ve önizleme | Onaylar |
|---|---|---|---|
| 0 puan, barem var | Onayla veya reddet | Onayla veya reddet. Onayda eklenecek puan 0, kişinin toplamı aynı kalır | Başlangıç değeri 0, onay ve ret mümkün |
| 0 puan, barem yok | Puan belirlemek için Onaylar’a gider | Karar için mevcut puan girişi akışı geçerli | Puan alanı boş başlar. Onay için değer girilir, ret için gerekçe yazılır |
| Pozitif puan | Mevcut karar seçenekleri | Mevcut karar seçenekleri ve toplam puan bilgisi | Mevcut tekli ve toplu karar akışı |

- Mevcut yönetici, bölüm ve görev durumu kontrollerini koru. Atanmış görevin sahibi tarafından kabul/ret akışı ayrı kalır.
- Tablodaki puan alanı Onaylar ekranının kuralını tarif eder. Mevcut tekli istek ve en çok 25 kayıtlık toplu karar sözleşmesi korunur. Ret için gerekçe istenir. Ekran verileri sunucudan başarı cevabı geldikten sonra yenilenir. Ortak karar modülü puan girişi kuralını sahiplenir. Onaylar seçimi ve kapanan satırların hareketini yönetmeye devam eder.

**İlk kırmızı test.** Aynı bölümde bekleyen, baremli ve 0 puanlı bir görev için yöneticiye görev kaydında karar düğmeleri göster. Onaydan sonra 0 puan eklendiğini ve toplamın aynı kaldığını doğrula. Kontrol vakası olarak 0 puanlı ve baremsiz kaydın Onaylar’da puan girişi beklediğini göster. Mevcut ret gerekçesi, rol/bölüm reddi ve toplu işlemin geri alınması testleri geçsin.

**Uygulama alanı.** Görev kararı ve gösterimi için `src/app/api/tasks/[id]/route.ts`, `src/app/api/dashboard/route.ts`, `src/features/{approvals,dashboard,tasks}/` içindeki ilgili karar kodu ve testler. `reviewTasks` sunucudaki işlemli karar modülü olarak kullanılır.

```sh
bun run test 'src/app/api/tasks/[id]/route.test.ts' src/app/api/dashboard/route.test.ts src/app/api/approve-task/route.test.ts src/features/dashboard/components/dashboard-screen.characterization.test.tsx src/features/tasks/components/task-record.test.tsx src/features/approvals/components/approvals-screen.characterization.test.tsx
```

## C. Gözetmen ataması

**Sonuç.** Elle ekleme, değiştirme ve otomatik atama ortak uygunluk ve yazma kurallarını kilitli sınav üzerinden uygular. Atama kararını etkileyen barem ve aynı gün okumaları, atamanın yazıldığı işlem istemcisinden yapılır.

- İzinli yönetici yalnız sınavın yetkili olduğu bölümde atama yapabilir. Aday aktif Ar.Gör veya Temsilci olmalı ve aynı sınavda aktif gözetmenlik görevi bulunmamalı. Sınavın kapasitesi kilit alındıktan sonra değerlendirilir. Dolu sınavda bir gözetmenin yerine başka birini koymak kapasiteyi artırmaz.
- Elle atamanın aynı gün uyarısını ve “Yine de ata” davranışını koru. Otomatik atama mevcut puan sırası, ret ve çakışma kurallarıyla uygun adayları seçmeye devam eder. Değiştirmede önceki aktif görevin geçerli baremi, yoksa sınavın barem önerisi kullanılır.
- Gözetmen satırı, bekleyen görev ve uygulama bildirimi aynı veritabanı işlemine aittir. Değiştirmede eski görev, varsa puan düşümü ve yeni atama aynı işlemde tamamlanır. Yeni görev kabul edilene kadar puan kazandırmaz. E-posta mevcut alıcılara ve zamanlamayla, başarılı işlemden sonra gider. Başarısız işlem bildirim veya e-posta bırakmaz.

**İlk kırmızı test.** Mevcut rota testinde işlem istemcisi ile genel veritabanı istemcisine ayrı yanıtlar ver. İşlem istemcisinin gördüğü aynı gün görevi elle atamada onay uyarısı doğursun ve görev yazılmasın. Bu senaryo mevcut kodda yanlış istemci yüzünden başarısız olmalı. Aynı ölçütü bir sonraki adımda barem ve otomatik atama için doğrula.

**PostgreSQL kabulü.** İzole veride iki ayrı işlem aynı sınavın son boş yeri için iki farklı uygun kişiyi atamaya çalıştığında yalnız bir yeni gözetmen ve görevi kalır. İkinci yazısı başarısız olan değiştirmede önceki gözetmen, görev ve puan aynen kalır. Sonucu işlemler tamamlandıktan sonra oku. İki bağlantının gerçekten örtüştüğünü kaydet. İlk denemede mevcut yerel izole PostgreSQL veya [repo runbook’undaki izole staging](../../runbooks/staging-e2e.md) kullanılır. Erişim bulunamazsa rota testleri ilerler ve gerçek kilit kanıtı açık kalır. Eşzamanlılık sonucu raporlanmadan bu kabul maddesi tamamlandı sayılmaz.

**Uygulama alanı.** `src/app/api/{exam-supervisors,supervisor-assign}/` ve `src/features/calendar/server/`. Ortak işlem kurallarını mevcut gözetmenlik modülünde topla. Görev ve rapor modüllerinin kullandığı sınav-görev bağlantısı sözleşmesini koru. Farklı sınavların birbirine kilitlenmesi, dönem şeması ve geçmiş veri düzeltmesi bu paketin dışındadır.

```sh
bun run test src/app/api/exam-supervisors/route.test.ts src/app/api/exam-schedule-routes.test.ts src/features/calendar/server/exam-duties.test.ts src/app/api/task-routes.test.ts
```

## Yürütme ve birleştirme

| İş | Sorumluluk | Teslim kanıtı |
|---|---|---|
| A | GPT‑6.2 Sol, orta efor. Takvim ekranı ve Takvim testleri. | Kırmızı ve yeşil test çıktısı, tarih sınırı ve kişi yetkisi |
| B | GPT‑6.2 Sol, orta efor. Görev kararı görünümleri ve ilgili testler. | Kırmızı ve yeşil test çıktısı, 0 puanlı iki örnek |
| C | Ana oturum. Test ortamını doğrular, ardından gözetmen atamasını yürütür veya kendi dosya alanında bir Sol orta efor ajana devreder. | Ayrı istemcili rota testi, gerçek işlem denemesi ve kalan kanıt |
| Birleştirme | Ana oturum. Ortak dosyalar, değişiklik listesi, logbook ve bütünleşik doğrulama. | Çakışma kontrolü, tam test, tip kontrolü, lint, build ve belge kontrolü |

A ve B aynı tabandan paralel yürüyebilir. Her ajan yalnız paketindeki dosyalara dokunur. C, Görev modülüne değişiklik gerektirirse ana oturum B ile birleştirme sırasını düzenler. Ajan brifinde hedef, dosya sahipliği, ilk kırmızı test, doğrulama komutu ve kaynakların hangi kuralı belirlediği yazılır. Bütün paketler için kapsam bu spec’te tanımlıdır. Rutin uygulama kararları ana oturumda çözülür. Yetki ve puan politikasının değişmesi, şema, bağımlılık, canlı veri, commit ve push proje rehberindeki onay düzenine tabidir.

Uygulama sonunda değişiklik listesine kullanıcıya görünen düzeltmeleri ekle. Tarayıcıda yönetici ve Ar.Gör ile ilgili akışları gözle. Her paket için geçen ve açık kalan kabul maddelerini kanıtıyla kaydet.

```sh
bun run test
bun run typecheck
bun run lint
bun run build
bun run docs:check
```

## Skill sırası

Spec için `ambition` → `codebase-design` → `tdd` kabul testi tasarımı. Uygulamada her paket için `tdd` → `codebase-design`. Ana oturum birleştirme öncesi `code-review` ile spec uyumunu ve repo standartlarını denetler.
