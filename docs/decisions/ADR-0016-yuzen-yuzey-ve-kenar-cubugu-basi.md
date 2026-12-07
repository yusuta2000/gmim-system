# ADR-0016 — Tek yüzen yüzey, Linear kenar çubuğu başı, yeni görev penceresi, bildirim listesi

**Status:** Accepted; Değişti: ADR-0017, madde 2; ADR-0024, madde 2; ADR-0029, madde 2 ve 9 (madde 2: Peek listenin yanında değil üstüne biner ve yalnız Takvim ile Gelen kutusunda geçerli)

**Date:** 2026-12-03

## Context

ADR-0013 ile masaüstü kabuk gömülü panele geçti. Fatih ekran görüntüleriyle dört sorun gösterdi: (1) sayfa zemini, kenar çubuğu, panel ve sağdaki kayıt paneli "üçlü katman" olarak hem renkte hem çizimde kırık; (2) bildirime basınca panel zilin yanında değil ekranın öbür ucunda açılıyor; (3) bildirim paneli ile takvimden açılan kayıt panelinin kenarları farklı; (4) bildirimlerde Temmuz'dan kalma kayıtlar. Ayrıca: kenar çubuğu başında kullanıcının adı görünsün (bölümü zaten biliyor); Linear'daki kalem düğmesi gibi bizde de görev oluşturma/onaya gönderme penceresi olsun.

### Kök neden

1. **Yüzen katmanlar eski kabuğun geometrisini elle yazıyordu.** Kayıt paneli `fixed top-12 right-0 bottom-0 border-l` (48 px üst çubuk ve kenardan kenara içerik varsayımı), bildirim paneli `lg:top-14 lg:right-3` (zil sağ üstte varsayımı), kayıt alt çubuğu `lg:left-60 lg:bottom-0`. Kabuk değişince hepsi yerinde kaldı. Panelin konumunu tek yerde tutan bir seam yoktu; her katman kendi kopyasını türetmişti.
2. **"Yüzen yüzey" beş ayrı biçimde çiziliyordu.** Kayıt paneli köşesiz, gölgesiz, yalnız sol çizgi; bildirim paneli 12 px köşe, çizgi ve gölge; menü ve önizleme kartı 12 px ve gölge; pencere ortada ve kendi değerleriyle. Ortak bir modül olmadığı için kenarlar ayrıştı.
3. **Bildirim listesi yaşa bakmıyor.** API son 50 kaydı yaşına bakmadan döndürüyor; panel hepsini düz liste gösteriyor. Başlıklar sunucuda büyük harfle yazılmış ("Görev Kabul Edildi").
4. **Kenar çubuğu başını aceleyle tasarladım** (yalnız avatar ve bölüm adı); Linear'ın başı ölçülmeden çizildi.

## Decision

1. **Tek yüzen yüzey** (`surface-float`): 12 px köşe, 1 px kıl çizgisi, `surface` zemin, tek yüzen gölge, taşan kaydırma içerde. Kayıt paneli (masaüstü), bildirim paneli, menü, önizleme kartı, takvim kartı ve masaüstü pencere bu biçimi kullanır. Telefondaki alttan sayfalar üst köşede 12 px, kenardan kenara.
2. **Kayıt paneli (Peek) Linear gibi yüzer:** içerik panelinin sağında, kenarlardan 8 px içerde, sayfa başlık satırının altından başlar; ≥ 1280 px'te liste onun yanında kalır (mevcut yer ayırma, panel içinde), 1024–1279 px'te listenin üstüne biner. Kayıt sayfasının alt eylem çubuğu masaüstünde panelin içinde yapışkan durur, panelden taşmaz.
3. **Yüzen katman konumu tetikleyiciye bağlanır:** bildirim paneli zilin hemen yanında açılan bir açılır yüzeydir (sabit köşe koordinatı yok). Konum değerleri kabuğun geometrisinden türetilir, bileşende elle yazılmaz.
4. **Kenar çubuğu başı (Linear):** solda avatar + kullanıcı adı + ok (hesap menüsü: Hesap, Şifre, Tema, Yardım, Çıkış; dekan için bölüm seçimi de burada); sağda zil ve kalem ("Yeni görev"). Bölüm adı başta gösterilmez; istisna dekan: iki bölümü gördüğü için adının yanında görüntülediği bölüm yazar.
5. **Yeni görev penceresi:** kalem ve Görevler'deki "Görev oluştur / Görev bildir" aynı pencereyi açar. Linear'ın "New issue" düzeni: üstte "Bölüm › Yeni görev", büyük başlık alanı, açıklama, özellik düğmeleri (barem, kişi, tarih, puan), altta "Bir tane daha" anahtarı ve ana düğme ("Oluştur" yönetici, "Onaya gönder" Ar.Gör). Gönderim mantığı mevcut görev formuyla aynıdır; yetki kuralları değişmez.
6. **Bildirim listesi:** "Bugün / Bu hafta / Daha önce" gruplarıyla ("Bugün" İstanbul takvim günü, "Bu hafta" ondan önceki 7 gün); okunmamışlar ve son 30 gün gösterilir, daha eskisi gösterilmez (veri silinmez). Başlık cümle düzeninde. Eski bildirimleri veritabanından silmek ayrı karar (Fatih).

## Alternatives considered

- Bildirimleri Gelen kutusuna katmak (Linear'da Inbox = bildirim): ürün değişikliği; Gelen kutusu iki sütun işiyle (Faz 2 I) birlikte yeniden düşünülür.
- Peek'i içerik panelinin içinde bölünmüş sütun yapmak: Linear'da bu düzen Gelen kutusuna özgü; Peek yüzer.

## Consequences

Yüzen katmanların hepsi tek görünüşte; kabuk yeniden değişse bile konumlar tek yerden düzelir. Kalem her ekrandan görev oluşturmayı tek adıma indirir.

## Migration impact

`globals.css` (yüzey ve Peek konumu), `record-container`, `notification-panel`, `portal-toolbar`, `desktop-sidebar`, `app-shell`, `menu`, `hover-preview`, `month-grid` (kart), `decision-dialog`, görev formu ve yeni pencere. API ve veri değişmez.

## Evidence

Fatih'in 2026-12-03 ekran görüntüleri (Linear Inbox, hesap menüsü, New issue; bizim Takvim kaydı ve bildirim paneli) · kök neden satırları yukarıda · [logbook](../logbook/2026/2026-12-03-arayuz-derinlestirme.md) Addenda.
