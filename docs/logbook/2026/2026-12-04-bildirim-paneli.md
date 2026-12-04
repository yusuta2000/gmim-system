# 2026-12-04 — Bildirim paneli

## Context

Fatih bildirim panelinde yatay kaydırma çubuğunu ve onay bekleyen görev adlarının kesildiğini gösterdi. Önceki turdaki Puan ve Hesap düzeniyle birlikte bu incelemedeki A düzenini ve doğrudan kayıt yolunu onayladı.

## Objectives

Bildirim satırı yalnız dikey kayabilsin. Mesaj tarih sütunundan yer kazansın. Onay bildirimi yetkili yöneticiye ilgili görevi açsın.

## Starting state

Yerel `main`, `6540e31`. Gönderim izni gerektiren commit ve push adımları açık. Başka çalışmaya ait iş ağacı dosyaları korundu.

## Work completed

- Tarih başlığın sağında, mesaj altta. Okunmamış durumda başlık daha kalın. Uzun kayıt mesajı “Devamını oku” ile açılıyor, listeye giden satır tam metin gösteriyor.
- Kaydırılan bölge klavye odağı alıyor. Altta “Tümünü okundu olarak işaretle” eylemi sabit.
- Görevle eşleşen onay bildirimi Onaylar içinde o kaydı açıyor. Görev adı ve bölümü mevcut yetkiyle doğrulanıyor. Dekan diğer bölümdeyken bildirim gelirse o bölümün Onaylar ve Gelen verisi bayatlatılıyor.

## Why these choices were made

Genişletilmiş mesajlar kısa listede biraz daha yer tutuyor. Tarihin başlık yanında kalması, tarihe ayrı satır veren B’den daha çok bildirimi aynı anda gösteriyor. Yatay taşma, ortak satırın geniş hit alanından geliyordu. Panelin sıraları kendi kaydırma sınırına uyuyor.

## How it was implemented

Bildirim gereken görünümü kendi satırında sağlıyor ve mevcut kayıt adreslerini kullanıyor. Onay kaydının adı, bildirim API’sindeki mevcut bölüm kontrollü toplu görev okumasından gelir. [ADR-0020](../../decisions/ADR-0020-bildirim-satiri-ve-kayit-hedefi.md) ve [spec](../../superpowers/specs/2026-12-04-bildirim-paneli.md).

## Verification and evidence

- İki tema, altı genişlik ve iki rol ile 24 dolu panel ölçüldü. Boş, yükleniyor, hata ve tümü okunmuş durumlarla toplam 32. Yatay taşma 12–16 px → 0 px. 360 px mesaj eni 203 → 302 px. Axe ihlali 0. Escape odağı zile döndürdü.
- 390 px tekrarında son satıra kaydırma ve toplu düğmenin sabit kalması doğrulandı. Ek Chromium denemesinde %200 yazıda yatay taşma yok, tam metin eylemi ve klavye ile erişim çalışıyor.
- Bağımsız incelemede doğrulanmış bölümün önbelleğini yenileme ve bağlantısız okunmuş listeyi klavyeyle kaydırma açıkları bulundu. İkisi de testle kapatıldı. Alt kenardaki kısmi görünüm, mevcut dikey kaydırma alanının sınırı ve son satıra erişim denendi.
- Ölçüm ve örnek görüntüler `local-artifacts/olcum/2026-12-04-bildirim-paneli/` altında.
- Puan, Hesap ve bildirim değişiklikleri birlikte 149 dosyada 2.467 testten geçti. Lint, tip kontrolü, build ve `docs:check` geçti.

## Data, security, and environment impact

Bildirim denemelerinde okuma ve işaretleme örnek yanıtlarla çalıştırıldı. Üretim verisi ve veritabanı şeması değişmedi.

## Commits and deployments

Commit ve yayın yok.

## Decisions created or superseded

[ADR-0020](../../decisions/ADR-0020-bildirim-satiri-ve-kayit-hedefi.md).

## Remaining work and explicit blockers

Android öykünücüsünde giriş sonrası native tarayıcı ölçümü açık. Kayıt erişimi bildirim açıldıktan sonra değişirse Onaylar’a dönüş bağlantısı kayda erişilemediğini bildirir.

## Instructions for the next session

Bildirim ile ilgili görev eşleşmesini ve kapanınca dönen Onaylar bölümünü koru. Mesaj biçimini görev kimliğini ayıklamak için kullanma.

## Addenda

### 2026-12-04 — Uygulama sırası

Bildirim planı, ilk test ve panel düzenleme adımları başladıktan sonra yazılı spec’e geçirildi. Kullanıcı spec’i sorunca sözleşme tamamlandı ve kalan uygulama bu dosyaya göre ilerledi.
