# Takvim: etkinlik kartı, görevler, kişi takvimi, boş/dolu (spec)

**Tarih:** 2026-12-03 · **Onay:** Fatih (sohbet, 2026-12-03) · **Karar kaydı:** ADR-0002 madde 1a, 9a, 1b

## Amaç

Temsilci gözetmeni kimin boş olduğunu görerek atar; Ar.Gör kendi sınavında kiminle olduğunu görür; görevler takvimde durur; etkinliğe tıklamak Google Takvim gibi yerinde küçük bir kart açar.

## Kapsam ve kabul ölçütleri

1. **Görevler takvimde.** `GET /api/calendar/tasks?department&from&to[&assistantId]`. Reddedilen görevler ve sınava bağlı gözetmenlik görevleri (`[SINAV]` notu) gelmez. Ar.Gör yalnız kendi görevlerini alır (`assistantId` yok sayılır); yönetici bölümdekileri. Görev o günün en üstünde "tüm gün" satırıdır; kişiyi dolu saymaz. Test: uç testi (Ar.Gör başkasının görevini almaz, reddedilen/sınav görevi yok), ekran testi.
2. **Etkinlik kartı.** Masaüstünde etkinliğe tıklayınca etkinliğin yanında kart (popover) açılır: başlık, gün ve saat, yer, gözetmenler (yönetici: adlar ve durum; Ar.Gör: kendi durumu ve diğer adlar), görevde kişi/durum/puan. Üstte "Düzenle" (sınav/görev kaydını sağ panelde açar) ve "Kapat". Telefonda aynı kart alttan çıkar. Esc ve dışarı tıklama kapatır, odak tetikleyiciye döner.
3. **Kişi takvimi (yalnız yönetici).** Takvim'de "Kimin takvimi" seçimi (`?person=<id>`). Seçilince yalnız o kişinin sınavları, görevleri ve haftalık dersleri görünür; üstte o ayın sayımı (gözetmenlik, görev) ve toplam puan. Personel satır menüsünde "Takvimini gör". Ar.Gör bu seçimi görmez; uç `assistantId`'yi Ar.Gör için yok sayar.
4. **Boş/dolu (yalnız yönetici).** Gözetmen seçme listesinde her kişinin yanında o sınavın saatine göre durum: "boş", "o saatte dersi var", "o saatte başka sınavı var", "aynı gün başka sınavı var"; ve o ayki gözetmenlik sayısı. Boşlar üstte, sonra az gözetmenliği olan. Test: saf fonksiyon testi.

## Dışarıda

Görev saat alanı (şema değişikliği), sürükle-bırak, kart içinden doğrudan silme (silme kayıttaki onaylı akışta kalır).

## Skill sırası

`ambition` (anlaşma) → `impeccable` (tasarım bağlamı, craft-floor) → `modern-web-guidance` (popover/odak) → `mattpocock-skills:tdd` (uç ve saf fonksiyon) → `impeccable detect` → tarayıcıda 390/1440 iki rolle doğrulama.
