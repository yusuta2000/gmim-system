# 2026-12-04 — Onaydan önce görev geçmişi

## Context

Bir Ar.Gör ders asistanlığı için 10 puanlık görev bildirdiğinde temsilci, aynı dersin daha önce işlenip işlenmediğini kontrol ediyor. Bildirimden hem görev kaydına hem kişi kaydına giden yol incelendi.

## Objectives

Masaüstü ve telefon akışlarını izle. Son beş görevin dışında kalan bir kaydı bulma ve aynı bildirime dönme yolunu iki seçenekle göster.

## Starting state

`main` ve `origin/main` başlangıçta `71a1e77` üzerindeydi. `git pull --ff-only origin main` günceldi. ADR-0022 Personel’de kişi kaydını ve son görev önizlemesinden dönüşü düzenliyor.

## Work completed

- Staging’de 72 onaylı görevi olan bir örnek kişi seçildi. Aranan eski görev, özetin beş satırında yoktu. Kişi, durum ve açıklama filtreleri elle girilince kayıt masaüstünde ve telefon profilinde bulundu.
- Onaylar’dan “Görev sayfasını açın” kişi filtresi taşımadı. 1440 px’te filtre formu ve görev kartı 60.632 CSS px² kesişti. Kartı kapatmak genel Görevler listesine döndürdü.
- Onay kartındaki kişi adı masaüstünde Onaylar üzerinde kişi özetini, 390 px dokunmatik profilde Puan Tablosu kişi kaydını açtı. İkisinde de beş satırlık listeden tam geçmişe geçiş yoktu. Ar.Gör başka bir kişinin puan kaydında Son görevler bölümünü görmedi ve Personel adresi Görevler’e yönlendi.
- Tıklanabilir HTML rapor, kişiye filtrelenmiş Görevler rotasını ve bildirimin içinde açılan geçmişi gösteriyor. Her iki taslakta arama, boş sonuç, eski kayıt, geri dönüş ve telefon görünümü bulunuyor.

## Why these choices were made

İlk kontrol için bildirimin yanında geçmiş önerildi. Temsilci eski kaydın açıklamasını, tarihini, baremini ve puanını kararın yanında görür. Belirsiz kayıtlar için mevcut Görevler listesine, kişiden bağımsız giriş için Personel ve Puan Tablosu’nda tam geçmişe bağlantı gerekir. “Eşleşme yok” mesajı filtre kapsamını söyler. Kayıtların aynı işe ait olup olmadığına temsilci karar verir.

Linear Gelen Kutusu’nun ölçülmüş düzeninden seçili kayıt ile ayrıntının birbirine yer açması alındı. Önceki Personel akışında portal düzeninden kopan bağımsız iki sütun kararı geri çekilmişti. Bu oturumda Personel yerleşimini yeniden açmak yerine geçmişe erişim aday olarak kaydedildi.

## How it was implemented

İstişare raporu `$TMPDIR/arayuz-inceleme-20261204-onayda-gorev-gecmisi.html`. Güncel ekranlar staging verisiyle çalışan yerel portaldan, Linear görüntüsü kayıtlı yerel referanstan, taslaklar örnek görevlerle HTML olarak üretildi.

### Skill sırası

`ambition` → `improve-ui` → `codebase-design` → `better-interface` → `verification-before-completion`. Seçim sonrasında `grilling`, `domain-modeling` ve davranış kapsamı için `improve-codebase-architecture`.

## Verification and evidence

- Yerel portalda GMİM Temsilci ile 1440, 390, 360, 412 ve 360 px %130 yazı ölçümleri. 31 tarayıcı durumunda axe ihlali ve yatay taşma ölçülmedi. Çıktı `local-artifacts/olcum/2026-12-04-onayda-gorev-gecmisi.L27SeX/olcum.json`.
- Masaüstü ve telefon eylemlerinin kanıtı aynı klasörde `akisin-kaniti.json`. Taslaklar 1440, 390 ve 320 px’te arama, boş sonuç, Geri, Escape, odağın satıra dönüşü, görseller ve taşma açısından kontrol edildi. Simülatör, öykünücü ve kullanıcı testi ölçülmedi.

## Data, security, and environment impact

Staging görevleri okundu. Portal kaynak koduna, puanlara ve kayıtlara yazılmadı.

## Commits and deployments

Commit veya yayın yapılmadı.

## Decisions created or superseded

Tasarım yönü istişareye açık. ADR-0022 yürürlükte.

## Remaining work and explicit blockers

İlk geçmiş kontrolünün gösterileceği yer seçilecek. Uygulama turunda kaynak bildirime dönüş, bölüm ve rol kapsamı, uzun ve boş geçmişler, dar ekran, hata ve gerçek tarayıcı profilleri doğrulanacak.

## Instructions for the next session

Görevler’in mevcut kişi, barem, tarih, durum ve açıklama filtrelerini temel al. Önce alttaki görev listesi ve kişi özeti aynı kayıttan aranabilsin. Açık bildirim, puan girdisi ve geri dönüş odağı korunarak aynı staging yürüyüşü yeniden ölçülsün.


## Addenda

### 2026-12-04 — Görev ve kişi gezinmesi yeniden incelendi

Fatih ilk raporun ağırlıklı olarak Onaylar’ı çözdüğünü belirtti. Kapsama Ar.Gör’ün kendi kaydını araması, Görevler’in liste/ayrıntı düzeni, Puan Tablosu’nun barem dökümü, Personel’de kişi değiştirme ve telefon gezinmesi ayrı başlıklar olarak eklendi.

- 1440 ve 390 px’te Ar.Gör ile arama incelendi. Masaüstünde arama doğrudan görünür. 390 px’te arama Filtrele içindedir. Hesap’taki barem dökümünde görev kaydına bağlantı yoktur.
- 1440 ve 390 px’te Temsilci ile Personel listesi, kişi kaydı ve son görev açıldı. Son görev önizlemesi aynı Personel adresinde kalıyor ve tarayıcı Geri aynı kişiyi getiriyor. İki genişlikte de tam geçmiş bağlantısı yoktu. Takvim ve yetkili yönetim işlemleri Personel satır menüsünden açılıyor.
- Taslakta Görevlerim araması, Görevler’de liste ve ayrıntı, Puan Tablosu’nda baremden kayda geçiş, Personel’de tam sayfa ve liste + kişi düzenleri, Onaylar’da aynı bildirime dönüş gösterildi. Telefonda liste → kişi → görev tek sütunda. 1024, 390 ve 320 px’te iki Personel düzeni, tüm girişler, boş sonuç ve filtreli listeye geri dönüş kontrol edildi. Çıktı `local-artifacts/olcum/2026-12-04-kisi-gorev-gezinmesi.5H4E0z/`.
- Önce ortak erişim ve geri dönüş, sonra liste/ayrıntı yerleşimi, ardından Onaylar’da ilgili geçmiş önerildi. Personel’in geniş ekran düzeni için yeni karar alınmadı. Portal kodu ve staging kayıtları değişmedi.

Güncellenen rapor `$TMPDIR/arayuz-inceleme-20261204-gorev-ve-kisi-gezinmesi.html`. Asıl 10 puanlık canlı kayıt ve fiziksel telefon incelenmedi.


### 2026-12-04 — Tam rapor tek dosyada

Rapor `$TMPDIR/arayuz-inceleme-20261204-gorev-ve-kisi-tam-rapor.html`. Beş bulgu, 17 büyütülebilir görüntü, Personel’in iki masaüstü seçeneği, telefon akışı, tıklanabilir taslak ve kabul ölçütleri birleştirildi. Dosya 1440, 390 ve 320 px’te ağ kapalıyken açıldı. Görüntüler, arama, aramayı koruyarak geri dönüş ve yatay taşma kontrolü geçti.
