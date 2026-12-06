# ADR-0030 — İstişare kaydı git içinde, `docs/istisare/`

**Status:** Accepted

**Date:** 2026-12-06

## Context

`ambition` skill'i her işin ajan sözleşmesini (Adım 2) "projenin istişare ya da plan klasörüne" yazar. Bu projede böyle bir klasör tanımlı değildi. E3.5 ve tasarım yönetişimi sözleşmeleri `.scratch/` altına yazıldı: git dışında, yalnız Fatih'in bilgisayarında, `docs/INDEX.md` ve `docs:check` dışında; repo sahibi göremiyor, sonraki oturum kendiliğinden bulamıyor. Eski istişareler ise `docs/superpowers/specs/*-istisare.md` altında spec'lerle karışık duruyor.

Fatih'in kararı (2026-12-06): "evet kur, ikisini de taşı".

## Decision

1. İstişare (karar öncesi çözümleme, `ambition` sözleşmesi, ölçüm ve kaçış analizi gibi istişarenin kanıtları) git içinde `docs/istisare/<YYYY-MM-DD>-<konu>/` klasöründe durur; ana dosya `sozlesme.md`.
2. Biletler `.scratch/` altında kalır (`docs/agents/issue-tracker.md`); `.scratch/` içindeki bir sözleşmenin yerinde yalnız yeni yolunu gösteren tek satır kalır.
3. Yeni istişare `docs/INDEX.md`'ye satır olarak eklenir.

## Alternatives considered

- **`.scratch/` (bugünkü):** seçilmedi; kalıcı değil, paylaşılmıyor, denetlenmiyor.
- **`docs/superpowers/specs/` (eski istişareler):** seçilmedi; spec (niyet) ile istişare (karar öncesi çözümleme) karışıyor.

## Consequences

- İstişareler repo sahibine görünür ve `docs:check` bağlantılarını denetler.
- Git'e girdiği için sır, parola ve kişisel e-posta yazılmaz (AGENTS.md altın kural 3).
- Eski üç istişare (`docs/superpowers/specs/*-istisare.md`) yerinde kalır; taşımak ayrı karar.

## Migration impact

- Taşınan: `docs/istisare/2026-12-06-e3-5-gezinme/sozlesme.md`, `docs/istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md`.
- Belgeler: AGENTS.md "Bulmak" tablosu, `docs/INDEX.md`.
