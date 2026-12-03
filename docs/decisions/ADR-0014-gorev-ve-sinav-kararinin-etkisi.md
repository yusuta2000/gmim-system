# ADR-0014 — Görev ve sınav kararının gösterilen etkisi

**Status:** Accepted

**Date:** 2026-12-03

## Context

Temsilci bir sınavın barem teklifini okurken gözetmen görevi kabul edebiliyordu. Sınav sürümü aynı kalsa da puanın ne zaman ekleneceği değişiyordu. Diğer üç durumda puan isteği sadece ekranda denetleniyor, görev yanıtının bildirimi yöneticinin bilgilerini yenilemiyor ve eski gözetmen ataması sınav değişikliği bildiriminin dışında kalıyordu.

## Decision

Fatih dört davranışı onayladı.

1. **Barem teklifi.** Etkilenen sınava bağlı görevler veya puan etkisi değişmişse eski onay hiçbir puan yazmaz. Portal güncel teklifi tekrar onaya sunar. Sunucu görevleri sınav kilidi altında kendisi belirler. Kapalı dönemi atlama ve tekrarda ikinci kez puan yazmama kuralları sürer.
2. **Temsilcinin belirlediği puan.** Puanı temsilciye bırakılmış bekleyen görev, temsilci açıkça bir değer girince onaylanır. Girilen 0 geçerli bir karardır. Baremli 0 puanlı görev mevcut puanıyla onaylanabilir. Puan eksikse toplu onayda hiçbir görev işlenmez. Gerekçeli ret için puan gerekmez.
3. **Görev yanıtı.** Kabul veya ret bildirimi geldiğinde yöneticinin ilgili ekranları görevin ait olduğu bölüm için yenilenir. Dekan diğer bölümdeyse etkilenen bölüm açıldığında güncel veri alınır. Bildirim ve görev görünürlüğü [ADR-0002](ADR-0002-rol-gorunurlugu.md) ile sınırlıdır.
4. **Eski gözetmen ataması.** Tarih, saat veya sınıf değiştiğinde bağlı görevi olmayan eski gözetmene de portal bildirimi ve e-posta gönderilir. Alıcının bağlı görevi bulunmuyorsa e-posta sınav kaydını açar. Portal bildirimi sınav kaydına gider; bağlı görevi olanlara e-posta mevcut görev bağlantısını gösterir.

## Alternatives considered

- Değişen barem teklifini güncel görevlere doğrudan uygulamak, temsilcinin gördüğü etki ile yazılan puanı ayırıyor. Bu durumda yeniden onay seçildi.
- Bildirimde yalnız ekranda seçili bölümü yenilemek, Dekan diğer bölümdeyken görevin ait olduğu bölümde eski bilgiyi bırakıyor.
- Eski atamaya bağlı görev oluşturmak, bildirim için geçmiş görev ve puan kayıtlarını değiştirirdi. Alıcı mevcut atamadan belirlenir.

## Consequences

Barem onayı işlenen görev kümesini ve toplam puan etkisini birlikte doğrular. Görev kararı, puan gereksinimini yazma anında da uygular. Sınav bilgisi değişen bütün gözetmenlere portal üzerinden haber verilir. [ADR-0008’in](ADR-0008-sinav-ve-gozetmen-duzenleme.md) sınav kilidi, puan ve görünürlük kuralları sürer.

## Migration impact

Veritabanı şeması ve geçmiş kayıtlar için geçiş adımı yoktur.

## Evidence

- [Uygulama ve doğrulama kaydı](../logbook/2026/2026-12-03-mimari-derinlestirme-ucuncu-inceleme.md)
