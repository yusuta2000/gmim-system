# ADR-0036 — Görevlendirme sırası ilk kişiyle açılır

**Status:** Accepted

**Date:** 2026-12-07

## Context

Görevlendirme sırası geniş ekranda önce tam genişlikte açılıyor ve kişi seçilince bölünüyordu. Onaylar ve Personel ilk kaydı baştan seçili tutuyor. Fatih, Sıra'nın tam genişlik istisnasının kalkmasına 2026-12-07'de karar verdi.

## Decision

En az 1280 px genişlikte ve ince imleçle Sıra solda dar liste, sağda seçili kişiyle açılır. `/points` ilk sıradaki kişiyi `/points/<kimlik>` adresinde gösterir. Tıklama ve ok tuşlarıyla seçim yerinde değişir. Kaydın dibinde kapat düğmesi bulunmaz. Kişinin içinden açılan görev veya sınavın geri bağlantısı ve Esc davranışı önceki kayda döner.

Dar listede sıra, ad ve puan üstte, sapma, görev sayısı ve son görev ikinci satırda görünür. Excel indirmesi bütün sütunları taşır. Eşik altında ve dokunmatik ekranda liste ayrı açılır ve kişiye basınca tam sayfa kayıt görülür.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Sıra tipi, Görevlendirme sırası |
| Kalıplar | `kuyruk-bolmesi`, `sira-satiri`, `kayit-basi` |
| Ortak parçalar | Var olan `QueueLayout` ve dar `PointRow` kullanılır. Kişi kaydı Personel'deki kayıt başını kullanır. |
| Değişen kararlar | ADR-0029 madde 2, Sıra'nın açılışı ve kapat düğmesi |
| DESIGN.md | “Ekran tipleri ve gezinme” tablosu ve “Görevlendirme sırası” |

## Evidence

[E3.7 spec'i](../specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md) ve [arayüz envanteri](../runbooks/arayuz-envanteri.md).
