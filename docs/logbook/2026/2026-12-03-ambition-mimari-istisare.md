# 2026-12-03 — Ambition ile mimari istişare

## Context

İlk mimari rapordan ve Takvim'in ui-sdk geçişinden sonra Fatih, Ambition ile önerileri yeniden değerlendirmeyi ve rutin kararları tek tek sormayan bir çalışma düzeni istedi.

## Objectives

Kişisel Ambition skill'ini Codex'e kur, doğrula ve mevcut üç aday üzerinde uygula.

## Starting state

`main` ve `origin/main` eşit, inceleme tabanı `05aa93a`. Ambition, Claude'un kişisel skill klasöründeydi.

## Work completed

Codex kopyası kuruldu. Üç adayın sırası ve ayrı kabul ölçütleri [istişare notuna](../../superpowers/plans/2026-12-03-mimari-iyilestirme-istisare.md) yazıldı.

## Why these choices were made

Kişi takvimi ve görev kararı normal kullanıcı yollarından doğrulanabilir. Gözetmenlik, eşzamanlı yazma kanıtı gerektirdiği için üçüncü sırada.

## How it was implemented

Codex kopyasında açıklama alanı geçerli YAML dizgesi olarak yazıldı. Skill gövdesi ve yardımcı dosyalar kaynakla karşılaştırıldı.

## Verification and evidence

YAML, iki referans ve deneme dosyası doğrulandı. İlgili 13 test dosyasında 757 test geçti.

## Data, security, and environment impact

Uygulama kodu, şema ve ortam verisi bu istişarenin dışındaydı.

## Commits and deployments

Yapılmadı.

## Decisions created or superseded

Yeni ADR yok. Çalışma düzeni istişare notunda öneri olarak kaydedildi.

## Remaining work and explicit blockers

Kişi takvimi, bekleyen görev kararı ve gözetmen atamasının kabul testleri uygulama aşamasına ait.

## Instructions for the next session

İstişare notundan başla. Karar kapsamını başta kullan ve her işin kanıtını kendi kabul ölçütleriyle tut.

## Addenda

İlk kayıt.

### 2026-12-03 — Uygulama spec’i

Fatih üç işin spec’ini istedi ve uygulama için orta eforlu GPT‑6.2 ajanlarını önerdi. [Uygulama spec’i](../../superpowers/specs/2026-12-03-mimari-iyilestirme-spec.md) ilk kırmızı testleri, dosya sahipliğini ve birleştirme kontrollerini kayda aldı. Takvim ile görev kararı paralel uygulanabilir. Gözetmen atamasında gerçek PostgreSQL kanıtını önce ana oturum hazırlayacak.

Spec’teki 13 mevcut test dosyası çalıştırıldı ve 771 test geçti. Belge kontrolü 0 hata bildirdi. Yeni regresyon senaryoları uygulama paketlerine ait.

### 2026-12-03 — Uygulama ve doğrulama

| Anlaşmada | Gerçekleşen | Kanıt |
|---|---|---|
| Kişi takviminde tek takvim ayı | Tarihsiz ve geçersiz adres, görünen ay, komşu gün görevleri ve Ar.Gör rolü doğrulandı. Sınav isteği hata verse de bağımsız puan özeti görünür. | Takvim ekran testinde yanlış ay sayımı ve ayrı sınav isteği hatası önce başarısız oldu. Tarayıcıda Ocak 2027, 1 gözetmenlik, 1 görev ve 24 toplam puan görüldü. |
| 0 puanlı baremi olan görevin karara açılması | Gelen, Onaylar, görev kaydı ve sağ önizleme ortak puan girişi kuralını kullanıyor. Mevcut tekli ve toplu sunucu sözleşmesi korunuyor. | Görev kaydı rota ve ekran testleri önce karar bilgisinin eksikliğini ve hatalı toplam metnini yakaladı. Tarayıcıda Temsilci iki karar düğmesini ve 24 puanın aynı kaldığını gördü. Ar.Gör’de yönetici düğmeleri ve kişi seçici yoktu. |
| Gözetmen atamasında aynı işlem ve gerçek eşzamanlılık kanıtı | Ortak uygunluk ve bölüm kontrolleri toplandı. Barem ve aynı gün okumaları aynı işlem istemcisinden geçiyor. | İlk rota testi uyarı yerine 201 döndüğünü, otomatik atama testi yanlış adayın seçildiğini yakaladı. İzole PostgreSQL 18.7’de iki ayrı istek satır kilidini bekledi. Sonuç 201 ve 409, kalıcı olarak 1 gözetmen, 1 görev ve 1 bildirim. Başarısız değiştirme 500 verdi. Eski gözetmen, onaylı 4 puanlık görev ve 24 toplam puan korundu. Yeni bildirim oluşmadı. |

Standart ve spec incelemelerini GPT‑6.2 Sol orta eforla bağımsız yaptırdım. Kişi özetindeki hata gerilemesini test edip düzelttim. Elle ve otomatik atama aynı aday filtresini kullanıyor. Toplu karar sunucusunun mevcut istek uyumluluğu korunurken baremsiz kaydın puan girişi Onaylar ekranında denetleniyor.

`bun run test --maxWorkers=4` ile 141 dosyada 2313 test geçti. Tam paketin önceki çalıştırmasında değişmeyen telefon kartı kapanış testi zamanlamadan dolayı bir kez hata verdi. Tek başına 32/32 ve dört işçili tam tekrarda geçti. `bun run typecheck`, `bun run lint`, `bun run build`, `bun run docs:check` ve `git diff --check` geçti.

Gerçek veritabanı ve tarayıcı denemesi geçici yerel şemada sahte kayıtlarla yürütüldü. Staging ve canlıya yazılmadı. Geçici test uygulaması, tarayıcı sekmeleri ve PostgreSQL kapatıldı. Üç paket çalışma ağacında ve commit onayı bekliyor.

### 2026-12-03 — Yayın paketi

Fatih commit ve push onayı verdi. Uygulama commit'leri `3e2032c` (kişi takvimi), `5de14b8` (görev kararı) ve `6eb33e7` (gözetmen ataması). Yayın öncesi `git pull --ff-only origin main`, dört işçiyle 2313/2313 test, `bun run build` ve belge kontrolü geçti. Canlı ve staging sonucu [main dalındaki GitHub kontrollerinden](https://github.com/yusuta2000/gmim-system/commits/main/) izlenir.
