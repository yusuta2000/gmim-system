# 2026-12-03 — İkinci mimari derinleştirme incelemesi

## Context

İnceleme, [önceki dört iyileştirmenin yayın kaydından](2026-12-03-mimari-derinlestirme-kararlari.md) sonra Takvim, Görevler ve Onaylar’daki dört davranışı ele aldı.

## Objectives

Her aday için Fatih’in onayladığı kapsamı ve uygulamanın kabul ölçütünü kaydetmek.

## Starting state

`main` ve `origin/main` aynı commit’teydi (`09e4b4d`). Çalışma ağacı temizdi.

## Work completed

Fatih dört kapsamı onayladı.

| Aday | Onaylanan kapsam | Kabul ölçütü |
|---|---|---|
| Görevler’in açılışı | Ön yükleme ve Görevler ekranı role göre aynı sorgu planını kullanır. Ar.Gör için iki, Temsilci için üç görev sorgusu hazırlanır. | Ön yükleme tazeyken aynı önbellekle Görevler açılır. İki rolde de ek açılış isteği çıkmaz. |
| Gözetmen uygunluğu | Takvim’de görünmeyen bir gözetmenlik görevi saat çakışması doğurursa seçici kişiyi meşgul gösterir, otomatik atama kişiyi eler. Temsilci elle atamada mevcut onay yolunu kullanabilir. | 10.00–12.00 sınavına adayın 11.00–13.00 görevi seçicide görünür. Otomatik atama adayı atlar. Temsilci uyarıdan sonra elle atayabilir. |
| Görev kararı sonucu | Açık kayıttaki puan eskiyse kabul işlemi güncel puanla tamamlanır. Tekli ve toplu kararın ekrandaki sonucu, kaydedilen puan ve işlenen kayıtlara dayanır. | Açık kayıtta 4 puan, işlemde 6 puan varsa başarı mesajı 6 puanı gösterir. Toplu karar yalnız yanıttaki kayıtların çıkışını tetikler. |
| Sınava bağlı görev araması | Otomatik atama, sınav kaydı ve eski bildirimler tam sınav kimliğiyle ortak arama kullanır. Raporlar’ın tarihsel eşleştirme kuralı sürer. | `exam-10` için ret, `exam-1` adayını elemez. Ret gerekçesi eklenmiş eski not doğru görevi bulur. Sıradan görev ve eski atama mevcut kurallara uyar. |

## Why these choices were made

Görevler’de önceden yapılan görev isteği, ekran anahtarlarının Ar.Gör’de 0/2’sini ve Temsilci’de 0/3’ünü dolduruyordu. Gözetmen seçicisi ile otomatik yol farklı kayıtları değerlendirebiliyordu. Görev kararında eski ekran bilgisi başarı mesajına taşınıyordu. Sınav aramasında önek ile tam kimlik karşılaştırması bazı çağıranlarda ayrışıyordu.

## How it was implemented

Görüşme kararları bu kayda alındı. [Proje sözlüğüne](../../../GLOSSARY.md) gözetmen uygunluğu eklendi. Takvim kararları [ADR-0008’e](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) işlendi.

## Verification and evidence

İnceleme sırasında altı Takvim ve Görevler test dosyasında 609, görev kararı ve puan düzeltmesiyle ilgili üç test dosyasında 55 test geçti. Bellek deneyleri ön yükleme farkını, saat çakışması için kullanılan veri farkını ve sınav öneği eşleşmesini sahte kayıtlarla gösterdi. Bu testler başlangıç durumunun kanıtıdır. Tablodaki kabul testleri uygulama sırasında çalıştırılacak.

## Data, security, and environment impact

Değişiklikler dokümantasyonla sınırlı. Rol ve bölüm kararlarının kaynağı [ADR-0002](../../decisions/ADR-0002-rol-gorunurlugu.md).

## Commits and deployments

Karar kaydı yerel çalışma ağacında.

## Decisions created or superseded

[ADR-0008’e](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) gözetmen uygunluğu ve tam sınav kimliğiyle arama eklendi.

## Remaining work and explicit blockers

Dört aday uygulama bekliyor.

## Instructions for the next session

İlk öneri Görevler’in açılışı. Ürün koduna geçerken önce aynı önbellekle ön yükleme ve ekran açılışını kapsayan regresyon testini yaz. Diğer adaylar için tablodaki kabul ölçütleriyle başla.

## Skill sırası

İnceleme için `improve-codebase-architecture` → `codebase-design`. Kapsam için `grilling` → `domain-modeling`.

## Addenda

### 2026-12-03 — Uygulama ve doğrulama

Önce [uygulama spec’i](../../superpowers/specs/2026-12-03-mimari-derinlestirme-ikinci-uygulama-spec.md) yazıldı. Üç bağımsız paket GPT‑6.2 Sol orta eforla yürütüldü. Birleştirmede spec ve kod kalitesi karşılaştırıldı.

| Kapsam | Sonuç ve kanıt |
|---|---|
| Görevler açılışı | İlk testte ekran Ar.Gör için iki, Temsilci için üç ek istek yaptı. Ortak planla Chromium’da 390 ve 1440 pikselde 2/2 ve 3/3 görev sorgusu hazır geldi, açılışta ek istek çıkmadı. Adreste bölüm seçen Dekan doğru bölümü hazırlar. Ar.Gör ve Temsilci bölüm sınırları sürer. |
| Gözetmen uygunluğu | Temsilci seçicisinde Takvim’de karşılığı olmayan 11.00–13.00 görev, 10.00–12.00 sınavına çakışma olarak göründü. Otomatik atama aynı saat hesabını sınav kilidi altında çalıştırır. Rota testleri otomatik eleme, elle onay, bölüm erişimi, gün sınırı ve bitişik saatleri doğruladı. Eski gün metni tutarsızsa haftanın günü kayıt tarihinden hesaplanır. |
| Görev kararı sonucu | Chromium’da 4 puanla açılan görevin kabul mesajı yanıtla gelen 6 puanı gösterdi. Rota ve ekran testleri kaydedilen puanı, tekli ve toplu işlemleri ve yalnız işlenen satırların çıkışını doğruladı. |
| Tam sınav kimliği | İlk testte `exam-10` reddi `exam-1` adayını eledi. Ortak arama ile aday listede kaldı. Ek not taşıyan gerçek ret ve eski bildirim bağlantısı doğru görevi tanıdı. |

`bun run test --maxWorkers=4` 141 dosyada 2350 testle geçti. `bun run lint`, `bun run typecheck`, `bun run build`, `bun run docs:check` ve `git diff --check` geçti. Build 54 sayfa üretti.

Tarayıcıda Görevler için yerel uygulama ve staging test oturumları kullanıldı. Gözetmen aday verisi ve görev kararının yazma yanıtı tarayıcıda sahte verildi. Görev puanı eşzamanlılığı rota testinde simüle edildi. Staging ve canlı iş kayıtlarında değişiklik yapılmadı. Test oturumları, Chromium ve geçici geliştirme sunucusu kapatıldı. Uygulama yerel çalışma ağacında commit ve yayın onayı bekliyor.

### 2026-12-03 — Yayın paketi

Fatih commit ve push onayı verdi. Uygulama commit’leri `340caf4` (Görevler açılışı), `91e06a7` (gözetmen uygunluğu ve sınav eşleşmesi) ve `71e4e9d` (görev kararı sonucu). Yayın öncesi ana dal eşitlendi. 141 dosyada 2350 test, lint, belge kontrolü ve 54 sayfalık build geçti. Canlı ve staging sonucu [main dalındaki GitHub kontrollerinden](https://github.com/yusuta2000/gmim-system/commits/main/) izlenir.
