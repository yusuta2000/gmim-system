# Görev atanınca WhatsApp bildirimi: ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-07 · Ana oturum · Tür: istişare (yükseklik + menzil)

**Sonuç satırı.** Hizmet ettiği sonuç: atanan Ar.Gör görevini geç değil, aynı gün görsün. Ölçü: atamadan Ar.Gör'ün "kabul/ret" vermesine kadar geçen süre (portalda `Task` oluşturma ve kabul zamanlarından). Bu çıktıyla verilecek karar: resmi WhatsApp API'sine mi geçilecek, yoksa daha ucuz bir kanal mı yetecek.

## 1. İstenen ve önerim

İstenen: görev atanınca kişiye doğrudan WhatsApp mesajı gitsin.

Bugün ne var (doğrulandı):
- Görev atanınca e-posta gidiyor: `src/features/tasks/server/task-service.ts:196` ("Size yeni görev atandı" ve görev bağlantısı).
- Site içi bildirim kaydı var: `prisma/schema.prisma:130` (`Notification`).
- Bilinen sorun: portal e-postaları İTÜ filtresinde Junk'a düşüyor (`docs/status/CURRENT.md`, açık uç). Ar.Gör WhatsApp grubunda "mail gelmiyor" şikâyeti 2026-10-28'de kayıtlı (`docs/logbook/2026/2026-10-28-absence-compensation-and-mail-flows.md:5`).
- Telefon alanı isteğe bağlı: `prisma/schema.prisma:18` (`phone String?`). Kaç kişide dolu olduğu ölçülmedi.

Alanın en iyisinin ayrıca yapacağı: kanalı değiştirmeden önce bildirimin neden okunmadığını ayırmak. Asıl sorun "e-posta Junk'a düşüyor"sa WhatsApp bir belirtiyi çözer, nedeni değil. Yine de Ar.Gör'ler gerçekte WhatsApp'ta yaşıyor; bu yüzden WhatsApp yerinde bir istek.

Önerim: iki aşama.
1. **Hemen, bedava:** görev atama sonrası Temsilci'ye "WhatsApp'ta bildir" düğmesi. Düğme `wa.me` bağlantısıyla kişinin WhatsApp sohbetini, hazır yazılmış mesaj ve görev bağlantısıyla açar. Temsilci "Gönder"e basar. API, hesap, ücret, onay yok.
2. **Sonra, otomatik:** WhatsApp Cloud API (Meta'nın resmi API'si) ile tam otomatik gönderim. Ancak bir sahibi (Meta işletme hesabı, ayrı numara, ödeme kartı) bulunursa.

## 2. Tür

- **Yükseklik:** sonuç "kişi görevi görsün"; insanı adımdan çıkarmak (otomatik gönderim) 2. aşama.
- **Menzil:** hastane/klinik randevu hatırlatmaları ve kargo bildirimleri aynı fiili çözer ("kişiye işi haber ver"). Onların aleti: onaylı şablon + izin (opt-in) + tek tıkla eyleme götüren bağlantı.
- Derinlik ikincil: kod küçük.

## 3. Çıta

- Kargo şirketlerinin WhatsApp "paketiniz yolda" mesajı: Meta onaylı "utility" şablonu, tek bağlantı, izinli numara. (bildiğim)
- Linear/Slack bildirimi: mesaj doğrudan kaydın kendisine götürür. Portalın e-postası bunu zaten yapıyor (`taskMailLink`).
- Aştığımız yer: 1. aşama sıfır maliyet ve sıfır hesapla aynı "tek tıkla göreve git" deneyimini verir.

## 4. Ekip ve gerilim

- **Mesajlaşma mühendisi:** resmi yol Cloud API. İşletme mesajı başlatmak için onaylı şablon ve kişinin izni şart (Meta "Message Templates" sayfası). Şablon dışı serbest mesaj yalnız kişi son 24 saatte yazmışsa gider.
- **Kurum/hukuk bakışı:** portal resmi değil, gönüllü yan proje (ADR-0003). Meta işletme hesabı kimin adına açılacak? Fatih'in kişisel kartı mı, bölüm mü? Kişilerin telefon numarası Meta'ya gider; KVKK açısından açık izin alınmalı.
- **Bakım mühendisi:** iki gönüllü bakıyor. Yeni servis = yeni sır, yeni hata türü (şablon reddi, token süresi, numara kalitesi düşüşü).
- Gerilim: mesajlaşma mühendisi "otomatik olsun" der; bakım mühendisi "yeni servis ekleme" der. 1. aşama ikisini de karşılar, 2. aşama sahibi bulununca.

Hasımın sorusu: "WhatsApp bildirimi başarısız oldu. Neden?"
- Gayriresmî kütüphaneyle (whatsapp-web.js, Baileys) kişisel numaradan gönderildi; WhatsApp numarayı yasakladı. Ayrıca Vercel'in sunucusuz fonksiyonları sürekli açık bir WhatsApp Web oturumu tutamaz. → Bu yol kapalı.
- Telefonlar eksik ya da yanlış biçimde (`0532…`, `+90 532…`); mesaj gitmedi. → Numara biçimi E.164'e çevrilmeli, eksikler listelenmeli.
- Meta şablonu reddetti ya da işletme doğrulaması uzadı. → 1. aşama bu bekleme sırasında çalışır.

## 5. Ham madde, yöntem, alet, medya

Doğrulananlar:
- E-posta bildirim akışı: `task-service.ts:196-212` (dosya okundu).
- Cloud API kuralları: işletme başlatan mesajda onaylı şablon ve izin şart. Kaynak: https://developers.facebook.com/docs/whatsapp/api/messages/message-templates
- Fiyat: mesaj başı ücret; Türkiye "utility" şablonu yaklaşık $0.0009 (ikincil kaynaklar: https://zernio.com/blog/whatsapp-business-api-pricing , https://sleekflow.io/blog/whatsapp-business-price ). Resmi tablo: https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing . Örnek: 40 kişi × ayda 20 görev = 800 mesaj ≈ $0.72/ay.

Bildiğim (doğrulanmadı):
- Cloud API için Meta Business hesabı, WhatsApp uygulamasında kayıtlı olmayan ayrı bir numara, görünen ad onayı ve ödeme yöntemi gerekir.
- Doğrulanmamış işletmenin günlük işletme-başlatan mesaj sınırı düşüktür (birkaç yüz kişi); bölüm ölçeğine yeter.
- `wa.me/<numara>?text=<metin>` bağlantısı WhatsApp'ın resmi "Click to Chat" özelliğidir; telefonda ve WhatsApp Desktop/Web'de çalışır.

## 6. Yeni bilgi hipotezi

Tahmin: Ar.Gör'lerin çoğu görevi e-postadan değil, grup mesajından ya da portala kendi girince öğreniyor. 1. aşamadan sonra atama → kabul süresi belirgin düşer (tahmin: günlerden aynı güne). Bu doğruysa 2. aşamanın faydası "Temsilci'nin bir tıkını kurtarmak"la sınırlı kalır ve gerekmeyebilir.

## 7. Tasarım

1. Ölçüm: staging'de değil, kod okumasıyla `Task` tablosunda atama ve kabul zaman damgası var mı bak; yoksa ölçüm için hangi alan gerektiğini yaz. Bitti: alan adı ya da "yok".
2. Telefon envanteri: kaç aktif GMİM Ar.Gör'ünde `phone` dolu, kaçı E.164'e çevrilebilir (yalnız sayı; numaralar yazdırılmaz). Bitti: "N/M dolu" satırı.
3. 1. aşama: görev oluşturma sonrası ve görev kaydında Temsilci'ye "WhatsApp'ta bildir" bağlantısı; numara yoksa düğme yerine "telefon eksik" notu. Önce test (bağlantı metni ve numara biçimi). Bitti: test yeşil, staging'de bağlantı WhatsApp'ı doğru mesajla açıyor.
4. 2. aşama (yalnız sahip bulunursa): Meta hesabı, şablon onayı, `sendWhatsApp` yan kanalı `sendEmail`'in yanına, kişi başına izin alanı (şema değişikliği). Ayrı spec.

## 8. Ölçü

- Tahmin (sonuçtan önce): 1. aşama 1 oturumda biter; telefon doluluğu %70'in altında çıkar.
- Hedef: Temsilci için atamadan WhatsApp mesajına 1 tık; Ar.Gör için mesajdan göreve 1 tık.
- Dış hakem: birim testi (bağlantı biçimi) ve Fatih'in kendi telefonunda gerçek bağlantıyı açması.

## 9. Önerdiğim kararlar (Fatih'in)

- 1. aşamayı (tıkla-gönder düğmesi) yapalım mı? Önerim: evet.
- 2. aşama yeni servis ve şema değişikliği ister. Karar Fatih'te ve repo sahibinde. Önerim: 1. aşamanın etkisi ölçülmeden açmayalım.

## 10. Çerçeve dışı

- E-postaların Junk'a düşmesi (İTÜ BİDB beyaz liste ya da itu.edu.tr gönderici): ayrı açık uç, `CURRENT.md`.
- Web Push (telefona tarayıcı bildirimi): bedava ama iPhone'da ana ekrana ekleme ister. Telegram botu: bedava ve otomatik ama herkesin Telegram'a geçmesini ister.
