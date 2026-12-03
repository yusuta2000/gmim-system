# 2026-12-03 — Dört mimari adayın kapsamı

## Context

Güncel mimari tarama, tamamlanan kişi takvimi, bekleyen görev kararı ve gözetmen ataması paketlerinden sonra kalan dört iyileştirmeyi çıkardı.

## Objectives

Dört adayın kapsamını Fatih ile netleştirmek ve sınava bağlı görev terimini projeye kaydetmek.

## Starting state

`main` ve `origin/main` aynı noktadaydı (`4a5657f`). Çalışma ağacı temizdi.

## Work completed

Fatih dört kapsamı onayladı.

1. Sınavda gözetmen ekleme, otomatik atama, değiştirme ve çıkarma sonrası açık kayıt ile ilgili bölüm listesi birlikte yenilenir.
2. Sınava bağlı görev Takvim’de sınavın altında görünür. Sıradan görev kendi takvim kaydında kalır. Görev kaydı bulunmayan eski gözetmen ataması kabul edilmiş görünür.
3. Takvim ve Raporlar için bağlı görev yazımının kilit ve güncellik kuralları ortaklaşır. Kapalı dönem koruması çalıştığında Takvim ilgili görevi atlar, Raporlar tekil düzeltmeyi durdurur. Eşzamanlılık izole PostgreSQL’de doğrulanır.
4. Kayıt açma, kapama ve odak dönüşü önce Görev ve Duyuru kayıtlarında doğrulanır. Ardından Kişi, Sınav ve liste içi önizleme ele alınır. Mevcut geri dönüş hedefleri korunur.

## Why these choices were made

Bellekte yapılan önbellek deneyi, Dekan diğer bölümün sınavına gözetmen eklediğinde listenin yenilendiğini ve açık kaydın eski kaldığını gösterdi. Diğer kapsamlar mevcut rol görünürlüğü, puan ve cihaz davranışlarını esas alır.

## How it was implemented

Terimler [proje sözlüğüne](../../../GLOSSARY.md), alan kararı [ADR-0008 ekine](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) yazıldı. Uygulama tasarımında bekleyen karar aşağıda.

## Verification and evidence

İnceleme sırasında mevcut 17 dosyada 805 test geçti. Belge değişikliği `bun run docs:check` ve `git diff --check` ile doğrulandı.

## Data, security, and environment impact

Oturum dokümantasyon düzeyinde kaldı.

## Commits and deployments

Belge değişiklikleri yerel çalışma ağacında.

## Decisions created or superseded

[ADR-0008’e](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) sınava bağlı görev ve eski atama kararı eklendi.

## Remaining work and explicit blockers

Bir düzeltme beklerken başka bir işlem aynı görevde puanı sabit tutup baremi değiştirirse ikinci işlemin sonucu belirlenecek. Dört paket uygulama başlangıcı için Fatih’in yanıtını bekliyor.

## Instructions for the next session

Onaylanan kapsamla, önce diğer bölümün açık sınav kaydını yenileme senaryosundan başla. Önceki üç mimari paket için kanıt [yayın kaydında](2026-12-03-ambition-mimari-istisare.md#2026-12-03--yayın-paketi).

## Addenda

### 2026-12-03 — Uygulama spec’i

Dört paketin ilk testleri, kabul ölçütleri, uygulama sırası ve C paketindeki açık karar [uygulama spec’ine](../../superpowers/specs/2026-12-03-mimari-derinlestirme-spec.md) yazıldı.

### 2026-12-03 — Uygulama ve doğrulama

| Anlaşmada | Gerçekleşen | Kanıt |
|---|---|---|
| Açık sınav ve bölüm listesi birlikte yenilensin | Ekleme, otomatik atama, değiştirme ve çıkarma ortak yenileme modülünü kullanıyor. | İki regresyon testi önce açık kayıtta `3 / 4` gördü, düzeltmeyle `4 / 4` geçti. Chromium 1440 px’te Dekan GMİM görünümünden DUİM sınavında dört işlemi yaptı. Açık kayıt, DUİM liste yanıtı ve Takvim’de açılan son sınav kartı doğrulandı. Ar.Gör’ün 390 px görünümünde kendi sınavı açıldı ve yönetici atama düğmesi görünmedi. |
| Sınava bağlı görev ve eski atama tek kuralla tanınsın | Kaynak ve sınav bağlantısı aynı modülde. Sınav kaydı ve kişi özeti eski atamayı kabul edilmiş gösteriyor. | Aynı notlu iki görevden sıradan görev ilk testte Takvim’den düşüyordu. Düzeltmeyle sıradan görev Takvim’de kaldı. Görünürlük matrisi ve eski atamanın iki ekrandaki gösterimi geçti. |
| Eşzamanlı düzenlemede eski düzeltme atlanabilsin | Raporlar düzeltme planındaki sınav ve görevi tutarlı okuyor. Yazımdan önce sınav ve ilgili görev sürümü kilit altında doğrulanıyor. | Eşit puanlı barem ile değişmiş veya silinmiş sınav senaryoları önce hata verdi. İzole PostgreSQL 18.7’de iki bağlantının aynı sınav kilidinde örtüştüğü gözlendi. Takvim baremi ve onay durumu korundu, Raporlar çakışma döndürdü, görev ve toplam 4 puanda kaldı, tek bildirim eklendi. Atlama nedeni ve plan yenilemesi rota ve ekran testlerinde görüldü. Kapalı dönem sonucu ilgili rota testlerinde doğrulandı. |
| Kayıt açma ve dönüşü ortak olsun | Görev, Duyuru, Kişi, Sınav ve liste içi önizleme ortak modülü kullanıyor. Duyuru odağı ve iç içe kayıtların kapanışı düzeltildi. | Duyuru satırına dönüş ve iki panelin ilk Escape ile kapanması için regresyon testleri önce hata verdi. Chromium’da 390 ve 1440 px’te 15 akış geçti. Ek denemede Sınav → Kişi önizlemesinde ilk Escape yalnız iç kaydı kapattı. |

GPT‑6.2 Sol orta eforla spec ve standart incelemeleri ayrı yürütüldü. Spec incelemesinin iç içe panel ve dört işlem için tarayıcı kanıtı, standart incelemesinin uygulama anındaki tutarlı okuma ve eski sınav sürümü bulguları kapatıldı. Raporlar’ın tarihsel gözetmenlik eşleştirmesi not işaretini kullanıyor. Bu eşleştirme B paketindeki Takvim ve görev sınıflandırmasından ayrı bir rapor davranışı.

`bun run test --maxWorkers=4` 141 dosyada 2328 testle geçti. `bun run lint`, `bun run typecheck`, `bun run build`, `bun run docs:check` ve `git diff --check` geçti. Next.js build 54 sayfa üretti. Tarayıcı ve veritabanı denemelerinde geçici yerel veri kullanıldı. Commit ve yayın için Fatih’in onayı bekleniyor.

### 2026-12-03 — Yayın paketi

Fatih commit ve yayını onayladı. Uygulama commit’leri `a6e65da` (sınav yenileme), `23a7a08` (sınava bağlı görev), `3e2c294` (eşzamanlı düzeltme) ve `44d8124` (kayıt gezinmesi). Canlı ve staging yayınları [main dalının GitHub kontrollerinden](https://github.com/yusuta2000/gmim-system/commits/main/) izlenir.
