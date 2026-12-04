# ADR-0011 — Hareketin sahibi Emil seti; tasarım düzeltmeleri kurala dönüşür

**Status:** Accepted

**Date:** 2026-12-03

## Context

Mevcut siteyi iyileştirecek `improve-ui` sürücü skill'i tasarlanıyor ([istişare](../superpowers/plans/2026-12-03-ui-iyilestirme-skill-istisare.md), bölüm 14). Kurulu üç set (impeccable, Emil Kowalski seti, jakubkrehel seti) bazı alanlarda aynı işi farklı değerlerle yapıyor; her katmana tek sahip gerekiyor. Ayrıca tasarım turlarının sonuçları genel kalıyor, çünkü Fatih'in düzeltmeleri kalıcı kurala dönmüyor.

## Decision

1. Hareket katmanının sahibi Emil setidir (`review-animations`, `improve-animations`, `remove-animations`, `animate`). jakubkrehel `better-motion` bu katmanda kullanılmaz.
2. Emil setinden `learn-taste` (oturumdaki tasarım düzeltmelerini gerekçesiyle DESIGN.md kuralına ya da lint kontrolüne çevirir) ve `improve-animations` (hareket denetimi ve plan) kurulur: commit `f2a50de`, yalnız markdown, kaynak satırı `.claude/skills/KAYNAKLAR.md`.

## Alternatives considered

- Hareket sahibi `better-motion`: daha dar; projede Emil seti zaten kullanılıyor (ADR-0004).

## Consequences

Skill'ler yalnız Fatih'in bilgisayarında (gitignored). `remove-animations` henüz kurulu değil; gerektiğinde aynı yoldan kurulur.

## Migration impact

Kod ve veri etkilenmez.

## Evidence

Fatih onayı 2026-12-03 ("her ikisi de ok"); oturum "UI/UX tasarım kuralları ve skilleri".
