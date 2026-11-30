# ADR-0002 — Kim neyi görür (rol görünürlüğü)

**Status:** Accepted

**Date:** 2026-11-30

## Context

Denetim ([görünürlük matrisi](../architecture/2026-11-30-gorunurluk-matrisi.md)) Ar.Gör'ün başkalarının gözetmenlik görevlerini, kabul/ret durumlarını, iletişim bilgilerini ve son görevlerini görebildiğini; bazı yanıtlarda parola sütunlarının tarayıcıya gittiğini gösterdi. Fatih kuralları 2026-11-30'da belirledi.

## Decision

Roller: `user` = Ar.Gör; `admin` = Ar.Gör Temsilcisi; `baskan`, `dekan` = yönetici. "Yönetici" = admin/baskan/dekan.

1. **Takvim / sınavlar:** Ar.Gör **yalnız kendisinin görevli olduğu sınavları** görür (kendi görevlendirmesi ve durumu dahil). Diğer sınavlar, gözetmen adları, kabul/ret durumları, reddedenler yalnız yöneticide.
2. **Puan Tablosu:** herkes aktif kişilerin adı, toplam puanı ve sırasını görür. Ar.Gör kendi kategori dökümünü görür. Başkalarının dökümü, pasif kişiler ve Excel indirme yalnız yöneticide.
3. **İletişim bilgisi:** Ar.Gör başkalarının e-posta/telefonunu görmez; yalnız ad. İletişim bilgisi yalnız yöneticide.
4. **Görevler:** Ar.Gör yalnız kendi görevlerini görür (zaten böyle).
5. **Barem/puan ekleme:** Ar.Gör Temsilcisi (`admin`) ve üstü ekleyebilir; mevcut durum korunur.
6. **Parola sütunları** (`password`, `passwordHash`) hiçbir API yanıtında yer almaz.
7. **Kural API'de uygulanır.** Arayüzün gizlemesi yetmez; veri ağ yanıtında yoksa görünmez.

## Alternatives considered

- Takvim'de tüm sınavların temel bilgisi (ders/tarih) herkese: Fatih reddetti (1b seçildi).
- Bölüm bazlı barem ayrımı: gereksiz; sistemi fiilen yalnız GMİM kullanıyor, her bölümün puanı ayrı.

## Consequences

Ar.Gör Takvim'de daha az şey görür; yönetici görünümü değişmez. Yeni her API ucu bu ADR'ye göre yazılır ve `user` rolüyle negatif test alır.

## Migration impact

Yalnız kod (API `select`/`where` ve Takvim ekranı). Veritabanı yapısı değişmez. Eski `password` sütunundaki veri ayrı bir konudur (bkz. spec).

## Evidence

- Spec: [`2026-11-30-guvenlik-gorunurluk-spec.md`](../superpowers/specs/2026-11-30-guvenlik-gorunurluk-spec.md)
- Matris: [`2026-11-30-gorunurluk-matrisi.md`](../architecture/2026-11-30-gorunurluk-matrisi.md)
