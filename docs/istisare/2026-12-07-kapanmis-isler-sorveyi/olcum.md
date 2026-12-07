# E3.7 sörvey ölçümü

## Kendini doğrulama örnekleri

Bu liste `6a8860d` üzerindeki tarayıcı koşusundan önce yazıldı. [İkinci mutabakatın](../2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md) yalnız kod değişikliğiyle kapatılan ve tarayıcıda ölçülebilen örnekleri seçildi.

| Beklenen bulgu | Ölçülen ağaç | Sapmanın kaynağı | Gözlem |
|---|---|---|---|
| `sira-ilk-secim` | `6a8860d` | Sıra kişi seçilince bölünüyor | Temsilci, 1440, açık tema, daha kişi seçmeden liste ve kayıt yan yana mı? |
| `gorevler-secili-satir` | `6a8860d` | İkinci mutabakat #36. `124cba2` açık göreve seçili görünüm ekledi | Kaydı aç, liste satırında `aria-current` var mı? |
| `takvim-bugun-kosesi` | `6a8860d` | İkinci mutabakat #46. `75803f6` gün ızgarasının köşesini düzeltti | Geniş görünümde bugünün ızgara hücresinin köşesi 0 px mi? |
| `takvim-takvim-secici` | `6a8860d` | İkinci mutabakat #75. `773aadd` “Kimin takvimi” alanına ortak ölçüleri verdi | Kenar rengi ve yükseklik ortak giriş alanıyla aynı mı? |

Kısmi koşu için `SADECE=sira,gorevler,takvim OLCUM_DILIMI=admin:1440:acik` kullanılır. Alet ve ölçülen kod sürümü ayrı yazılır.


## İlk karşılaştırma sonucu

| Alet | Ölçülen kod | Kapsam | Sonuç |
|---|---|---|---|
| `19636a9` | `6a8860d` | Temsilci, 1440 px, açık, üç yüzey × üç durum | 9 ölçüldü, 0 ölçülemedi, 6 bulgu. Önceden seçilen 4 bulgunun tamamı yakalandı. Ek iki bulgu Sıra'nın yerleşim kayması ve kapat düğmesiydi. |
| `19636a9` | `19636a9` | Aynı dilim | 9 ölçüldü, 0 ölçülemedi, 0 bulgu. |
| `19636a9` | `19636a9` | Temsilci, 1440 px, koyu, giriş, kabuk, görev penceresi, üç yönetim ekranı ve dönem onayı | 9 ölçüldü, 0 ölçülemedi, 0 bulgu, 18 gerekçeli uygulanmaz. |

Üç koşuda giriş sonrası engellenen yazma isteği 0. Yerel raporlar `local-artifacts/olcum/e3-7/{sorvey-ornek-6a8860d,sorvey-ornek-uc,sorvey-ornek-kabuk}/sorvey.md`. Kısmi koşular tam sörvey kabul kanıtı değildir.
