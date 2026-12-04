# 2026-12-04 — Personel’den görev ayrıntısı incelemesi

## Context

Can Öztürk’ün Personel kaydında Son görevler satırı masaüstünde bölümün Görevler ekranını ve sağda görev önizlemesini açıyor. Kişi bağlamına dönüş, kayıt gezinmesinin bir parçası olmalı.

## Objectives

Staging’de görevin nerede açıldığını, genel listenin yüklenip yüklenmediğini ve Kapat/Geri eyleminin hedefini ölç. Başarı ölçütü iki cihazda Can’ın aynı profiline, satırına ve kaydırma konumuna dönebilmek.

## Starting state

`main` başlangıcı `3014bc3`. `git pull --ff-only origin main` günceldi. Çalışma ağacındaki önceden var olan tasarım ve belge çalışmaları korundu. Tarayıcı ölçümü GMİM Temsilci staging hesabıyla yapıldı.

## Work completed

- Personel’in kişi önizlemesinden görev adresine geçişi ve ortak kayıt gezinmesi modülü incelendi.
- Masaüstü ve telefon için bugün ve öneri görüntüleri hazırlandı. Yerel Linear Gelen Kutusu ölçümü, seçili kaydı görünür tutan ayrıntı alanı için referans olarak kullanıldı.
- Öneri, masaüstünde Can’ın son görevlerinin yanında geniş ayrıntı alanı, telefonda Can’ın adıyla profil dönüşü.

## Why these choices were made

Görevin genel adresi `TaskRecord` içinde `TasksScreen` ve `/tasks` dönüşünü seçiyor. `peek` değerini tek başına görevle değiştirmek de kişiyi kaybettiriyor. Dönüş ve odak davranışını ortak kayıt gezinmesi modülünde toplamak, kişi kaydının görev yüzeyini yeniden kurmasını önler.

## How it was implemented

Görsel öneri staging’deki görev ve profil parçalarıyla geçici tarayıcı DOM’unda çizildi. Uygulama kaynak kodu ve yayın değişmedi.

### Skill sırası

`ambition` → `improve-ui` ve `improve-codebase-architecture` → `codebase-design` → `better-interface`. Mimari kod taraması bağımsız GPT-6.2 Sol, orta eforla yapıldı. `tdd` ve `improve-ui doğrula` uygulama turunda.

## Verification and evidence

- Temsilci, Can Öztürk, ilk görev. 1440 px’de `/tasks/<görev>`, 420 px panel ve bu koşuda üç genel görev listesi isteği. Kapatınca `/tasks` açıldı. 390 px’de genel liste yüklenmedi. Geri düğmesi Can’ın profiline döndü, odak görev satırına dönmedi.
- 1440, 390, 360, 412 ve 360 px büyük yazı profilleri. Personel, Can’ın profili ve ilk görevi toplam 15 ölçüm verdi. Beşinden de görev rotası açıldı. Axe ihlali ve yatay taşma ölçülmedi. Çıktı `local-artifacts/olcum/2026-12-04-personel-gorev-once.6FNkfr/olcum.json`.
- Önizleme adresi ve modülü, Personel karakterizasyonu ve kişi sayfası testleri. Dört dosyada 37 test geçti.

## Data, security, and environment impact

Staging’de görev ve kişi kayıtları okundu. Görev, personel veya puan verisi değiştirilmedi.

## Commits and deployments

Commit veya yayın yapılmadı.

## Decisions created or superseded

Öneri seçim bekliyor. ADR-0002 görünürlük, ADR-0006 yerinde kayıt açma ve ADR-0017 önizleme kuralları uygulama girdileri.

## Remaining work and explicit blockers

Öneri kararı sonrası davranış testiyle başla. Bölüm ve rol sınırlarını, yüklenme/hata, Geri/Esc ve odağı doğrula. Bu turda tipografi, renk, yüzey, hareket ve cihaz simülatörleri ayrıca denetlenmedi.

## Instructions for the next session

Son görevler satırı, ortak kayıt gezinmesi ve görev gövdesi üzerinden ilerle. Aynı staging senaryosunu yeniden ölç. Kabul ölçütüne genel görev listesi isteğinin bu akışta sıfır olması da dahil.

## Addenda

### 2026-12-04 — Profil ilk tıklamada açılır

Fatih, ilk öneride görev seçildiği anda ana ekranın yine değiştiğini belirtti. İkinci taslakta Personel’den Can’ın adına tıklamak profili ana ekranda açıyor. Son görevler bu profilin bir bölümü. Görev seçildiğinde masaüstünde ayrıntı ayrılmış alanda, telefonda seçili satırın altında açılıyor. İlk önerideki görev seçimi sonrası ekran değişikliği geri çekildi.

Tıklanabilir taslakta 1024, 736, 390 ve 320 px’de profil başlığı ve adresi sabit kaldı. Farklı göreve geçiş, kapatma ve Esc sonrası satıra odak dönüşü doğrulandı. Test yalnız taslakta yapıldı. Görev başlıkları ve puanlar Can’ın staging kaydından alındı. Taslak bu sohbetin `personel-gorev-ayrintisi.html` görselinde.

### 2026-12-04 — Portalın kayıt gezinmesiyle karşılaştırma

Fatih ikinci taslağın kendi başına çalışsa da portalın diğer ekranlarından koptuğunu, mevcut parçaları kullanmanın tek başına çözüm olmadığını belirtti. İki sütunlu profil taslağı geri çekildi. Gezinme incelemesi, açık bölümü, incelenen ana kaydı ve o kayıt içinden açılan ayrıntıyı birlikte ele aldı.

- Staging’de var olan görev önizlemesini doğrudan Personel içinde açma denemesinde Personel seçili kaldı. 420 px görev panelinde Can’ın adı yer aldı ancak kişi kaydı kapandı. Paneli kapatmak genel Personel listesine döndürdü. Bu deneme yalnız bölümün korunmasının yetersizliğini gösterdi.
- Puan Tablosu kişi önizlemesi ve Takvim sınav kaydı, GMİM Temsilci ve Ar.Gör rollerinde 1440 ve 390 px’te ölçüldü. Sekiz satırda yatay taşma ve axe ihlali saptanmadı. Ar.Gör Can’ın puanı ve sırasını gördü. Ölçüm `local-artifacts/olcum/2026-12-04-personel-tasarim-baglami.pmDvuR/olcum.json`.
- Kişi kayıt gövdesi Personel ve Puan Tablosu’nda ortak. Önerilen kural kaynak bölümü, kişi kaydını ve dönüş satırını ortak kayıt gezinmesinde taşımak. Ayrıntının görsel yüzeyi bu kural iki girişte gösterildikten sonra seçilecek.

Güncel rapor `$TMPDIR/portal-kayit-akisi-20261204-0905.html`. Portal kaynak kodu ve staging kayıtları değişmedi.

### 2026-12-04 — Önerilen akışın gösterimi

Can’ın gerçek staging profil gövdesi ana alana alındı. Masaüstü görev paneli ve telefonun alttan açılan ayrıntısı aynı profilin üzerinde gösterildi. Görüntüler tarayıcıdaki geçici taslaktan alındı. 1440 ve 390 px sahnelerinde görev açılırken kişi kaydının konumu sabit kaldı. Sohbetteki `personel-can-gorev-onizleme.html` gösteriminde kişi seçimi, görev açma ve aynı satıra dönüş 1024 ve 390 px’te doğrulandı.

### 2026-12-04 — Uygulama ve doğrulama

Onaydan sonra [spec](../../superpowers/specs/2026-12-04-personel-kaydi-ve-gorev-onizlemesi.md) ve [ADR-0022](../../decisions/ADR-0022-personel-kaydi-ve-bagli-gorev.md) yazıldı. Personel kişi adresine, görev ise aynı adresin önizlemesine bağlandı. Eski kişi bağlantıları yeni adrese yönleniyor. Temsilci kişi ve görev gövdelerini mevcut uçlardan alıyor. Önizleme onay ve yanıt eylemlerini, tam görev bağlantısı yönetim eylemlerini taşıyor.

- TDD’de eski Personel bağlantısı, bağlamı koruyan önizleme ve başka kişiye ait görev için önce kırmızı sonuç alındı. Standart ve spec incelemeleri sınavdan göreve geçiş, hata eyleminde kapanış, profil geçmişi ve odak dönüşünü düzeltti. Alttan açılan yüzey Takvim’le aynı azaltılmış hareket seçiminden yararlanıyor.
- Son tam koşu `bun run test --maxWorkers=4` ile 150 dosyada 2481 test. `bun run lint`, `bun run build`, `bun run typecheck`, `bun run docs:check` ve `git diff --check` geçti. Paralel cihaz denetimi sırasında bir Takvim zamanlama testi başarısız oldu. Test tek başına ve son tam koşuda geçti.
- Staging verisiyle yerelde 1440, 390, 360, 412 ve 360 px büyük yazı. Beşinde de kişi, kaydırma ve odak korundu. Görev açılışında genel görev listesi isteği 0. Sınavdan göreve geçiş, eksik kayıt, boş liste, uzun görev başlığı, Puan Tablosu, Takvim, Dekan DUİM ve Ar.Gör erişim sınırı ayrıca sınandı.
- Katman ölçümü açık temada 15, koyu temada 6 durum. Axe ihlali ve yatay taşma 0. Sarsma testinde masaüstü paneli 60 → 76 px üst konuma, başlık 44 → 52 px yüksekliğe geçti. Kişinin konumu görev açıldığında aynı kaldı.
- Bağımsız görsel inceleme masaüstünde sağ panelin komşu ekranlarla aynı hizasını, telefonda köşe ve eylemleri doğruladı. Büyük yazıda Personel dönüş bağlantısının iç boşluğu azaltıldı. Android Chrome’da kişi → görev → kapat ve kaydırma doğrulandı. iPhone 17e Safari’de profil ve doğrudan açılan görev yüzeyi görsel olarak doğrulandı. Ajanın açtığı iki cihaz kapatıldı.

Kanıt `local-artifacts/olcum/2026-12-04-personel-gorev-sonra.X1JYmW/`. Yerel doğrulama raporu `$TMPDIR/personel-gorev-dogrulama-20261204-1021.html`. Commit ve yayın onay bekliyor.
