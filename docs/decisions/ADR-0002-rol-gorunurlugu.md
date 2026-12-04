# ADR-0002 — Kim neyi görür (rol görünürlüğü)

**Status:** Accepted

**Date:** 2026-11-30

## Context

Denetim ([görünürlük matrisi](../architecture/2026-11-30-gorunurluk-matrisi.md)) Ar.Gör'ün başkalarının gözetmenlik görevlerini, kabul/ret durumlarını, iletişim bilgilerini ve son görevlerini görebildiğini; bazı yanıtlarda parola sütunlarının tarayıcıya gittiğini gösterdi. Fatih kuralları 2026-11-30'da belirledi.

## Decision

Roller: `user` = Ar.Gör; `admin` = Ar.Gör Temsilcisi; `baskan`, `dekan` = yönetici. "Yönetici" = admin/baskan/dekan.

1. **Takvim / sınavlar:** Ar.Gör **yalnız kendisinin görevli olduğu sınavları** görür (kendi görevlendirmesi ve durumu dahil). Diğer sınavlar, gözetmen adları, kabul/ret durumları, reddedenler yalnız yöneticide.
2. **Puan Tablosu:** herkes aktif kişilerin adı, toplam puanı ve sırasını görür. Ar.Gör kendi kategori dökümünü görür. Başkalarının dökümü, pasif kişiler ve Excel indirme yalnız yöneticide. Eşit paydan sapma, görev sayısı ve son görev tarihi herkese açılır; yokluk ve geri çevirme yöneticide kalır: [ADR-0023](ADR-0023-adalet-gorunurlugu.md) (2026-12-04, henüz uygulanmadı).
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

## Ek (2026-12-01): hesap yönetimi rütbeyle

B2b yazma matrisi, bir Temsilcinin kendi bölümündeki Bölüm Başkanı'nın ve Dekan'ın (ve başka bir Temsilcinin) parolasını sıfırlayıp o hesapla girebildiğini gösterdi; Bölüm Başkanı da Dekan için aynısını yapabiliyordu. Spec §3.3 gereği API kısıtlayıcı tarafa alındı (spec §5 karar 17; Fatih onaylar ya da gevşetir).

8. **Hesap yönetimi rütbeyle:** sıra `dekan` 3 > `baskan` 2 > `admin` 1 > `user` 0. Parola sıfırlama (`reset-password`) ve pasif/aktif yapma (`toggle-active`) yalnız hedefin rütbesi çağıranınkinden **kesin olarak düşükse** yapılır; Dekan hesabına yalnız Dekan dokunur (kendi parolası dahil `change-password` ile). Aksi 403, hiçbir yazma yok. Kural tek yerdedir (`src/lib/authorization/roles.ts`: `canManageAccount`, `assertCanManageAccount`); Personel ekranı aynı fonksiyonla düğmeleri gizler. Rol değiştirme ve silme kuralları değişmedi (Dekan/Başkan rolü değişmez, yöneticiler silinmez).

9. **Rol değiştirme de rütbeyle (2026-12-01, spec §5 karar 21, Fatih onayı):** `toggle-role` madde 8'in kuralına bağlıdır. Temsilci bir Ar.Gör'ü Temsilci yapabilir, başka bir Temsilciyi indiremez (403, yazma yok); Bölüm Başkanı ve Dekan indirebilir. Dekan/Başkan rolü yine değişmez, kişi kendi rolünü yine değiştiremez.

## Ek (2026-12-03): madde 9 gevşetildi

9a. **Temsilci başka bir Temsilcinin rolünü kaldırabilir (Fatih onayı, 2026-12-03).** Uygulamada Temsilci, Bölüm Başkanı/Dekan hesabı olmadan bir Temsilciyi Ar.Gör'e indiremiyordu. Rol değiştirme artık `canChangeRole` (`src/lib/authorization/roles.ts`) ile karar verir: her yönetici, Ar.Gör ile Temsilci arasında rol değiştirebilir. Parola sıfırlama ve pasife alma madde 8'deki gibi rütbeye bağlı kalır, bu yüzden bir Temsilci başka bir Temsilcinin hesabına giremez. Dekan/Başkan rolü yine değişmez; kişi kendi rolünü yine değiştiremez.

1a. **Ar.Gör kendi sınavındaki diğer gözetmenleri görür (Fatih onayı, 2026-12-03).** Ar.Gör, yalnız kendisinin görevli olduğu sınavda gözetmen sayısını (atanan / gereken) ve diğer **aktif** gözetmenlerin adını görür. Kabul/ret durumları, reddedenler, pasif kişiler ve barem yine yalnız yöneticide. API alanı: `coSupervisors` (`src/features/calendar/server/exam-view.ts`); test: `visibility-matrix.test.ts`.

1b. **Kişi takvimi ve boş/dolu bilgisi yalnız yöneticide (Fatih onayı, 2026-12-03).** Yönetici, Takvim'de bir kişinin sınavlarını, görevlerini ve haftalık derslerini görür (`?person=<id>`) ve gözetmen seçerken kimin o saatte boş olduğunu görür. Ar.Gör'de kişi seçimi yoktur; `GET /api/calendar/tasks` Ar.Gör için `assistantId`'yi yok sayar ve yalnız kendi görevlerini döndürür. Spec: [`2026-12-03-takvim-kart-gorev-kisi-spec.md`](../superpowers/specs/2026-12-03-takvim-kart-gorev-kisi-spec.md).
