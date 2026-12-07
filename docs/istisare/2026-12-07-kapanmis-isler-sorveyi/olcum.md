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


## E3.7-03 sörvey sonucu

| Ölçüt | Sonuç |
|---|---:|
| Yüzey | 58 |
| Kapsam hücresi | 2.088 |
| Ölçüldü | 580 |
| Uygulanmaz, gerekçeli | 1.508 |
| Ölçülemedi | 0 |
| Otomatik kontrollerde bulgu | 0 |
| Engellenen yazma isteği | 0 |

GMİM Ar.Gör ve Temsilci, 1440/1280/390 px, açık ve koyu. Ölçülen uygulama `1044b36`. İlk alet `1044b36`, düzeltilen ölçüm adımları `884055a`. Her hücre, kaynak koşusu ve alet sürümüyle birlikte birleşik raporda durur. İlk koşu 512 ölçüm, 56 ölçülemeyen hücre ve iki taşma uyarısı verdi. Pencere adımları ve Görevler yığını gerçek erişim yollarıyla tekrar ölçüldü. 390 px Sıra ve Personel kişi kayıtlarında görülen uyarı, ölçümün iç boşluğa uzanan satırı taşma saymasından kaynaklandı. Dış genişlik 390/390 px, satırın sağ ucu 382 px. Düzeltilen ölçüm aynı ekranları yeniden koştu.

Yerel sonuç `local-artifacts/olcum/e3-7/sorvey-03-sonuc/sorvey.md`; hücre, ölçüm, görüntü ve sürüm ayrıntıları aynı klasörün `sorvey.json`, `ekran/` dosyalarında. İlk koşu `sorvey-03/`, düzeltme koşuları `sorvey-tekrar/` ve `sorvey-tasma-tekrar/` altında. Aynı kapsamı tek çalıştırmada üretmek için [runbook](../../runbooks/arayuz-envanteri.md#sörvey).

| Bulgu | Ekran, durum, rol, genişlik ve tema | Kural | Kanıt | Yer |
|---|---|---|---|---|
| Otomatik kontrollerde bulgu çıkmadı | 580 ölçüm | Sörvey kural tablosu | Birleşik rapor ve ekran görüntüleri | — |

Gelen kutusu ret penceresinde mevcut bir bekleyen görevin tarayıcı yanıtındaki odak kartı ölçüldü. Haftalık program boşken yalnız tarayıcı yanıtında bir örnek satır kullanıldı. Çıktıda bu iki hazırlık hücre başına yazılıdır. Görev ve program verisi sunucuda değişmedi.

## Bağımsız görsel okuma

İki okurun aynı örneklemi değerlendirmesi açık. Yerel dosya `local-artifacts/olcum/e3-7/sorvey-03-sonuc/gorsel-okuma.html`. Aynı 12 görüntü için “uygun” ya da “sapma” ve DESIGN.md kuralı kaydedilir. İki yanıt geldikten sonra anlaşma yüzdesi ve Cohen kappa hesaplanır. “15–30 bulgu, yarıdan fazlası durum türünde” tahmininin son değerlendirmesi bu okumadan sonra yapılır. Bugünkü karşılaştırma otomatik kontrollerde 0 bulgudur.

E3.7-03'ün görsel okuması tamamlanınca bilet 04 devir ve 05 düzeltme biletleri açılır. Ardından düzeltmeler ve 06 kabulü gelir.
