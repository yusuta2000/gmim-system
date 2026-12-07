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
