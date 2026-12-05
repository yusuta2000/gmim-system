# ADR-0022 — Personel kaydı ve bağlı görev

**Status:** Superseded by [ADR-0028](ADR-0028-tek-kisi-kaydi-ve-rehber.md)

**Date:** 2026-12-04

## Context

Personel’de Can Öztürk’ün Son görevler satırı, kişiyi kapatıp bölümün genel görev listesini açıyordu. Portalın mevcut panelini Personel listesinde açmak da açık kişiyi kaybettiriyordu. İki sütunlu bağımsız taslak portalın ortak düzeninden ayrıldığı için geri çekildi.

## Decision

1. Personel’de kişi adı ana alanda kişinin kaydını açar. Kullanıcı ilk tıkta kimi incelediğini görür.
2. Kişinin görev önizlemesi ana kaydın üzerinde açılır. Masaüstünde portalın önizleme paneli, dokunmatik yerleşimde alttan açılan yüzey kullanılır. Kapatınca aynı profile ve satıra dönülür.
3. Adres kişi ve görev seçimini taşır. Görünürlük ADR-0002’ye, kabuk ve katman ölçüleri ADR-0009 ve ADR-0017’ye bağlıdır.

## Consequences

Görev ayrıntısı kaynağından kopmadan incelenir. Profil, görev ve kabuk ayrı yerlerde aynı bilgiyi çizmek yerine ortak kayıt ve gezinme parçalarına dayanır. [Uygulama spec’i](../superpowers/specs/2026-12-04-personel-kaydi-ve-gorev-onizlemesi.md).
