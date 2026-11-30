# ADR-0005 — AGENTS.md tek ajan rehberi

**Status:** Accepted (uygulandı 2026-11-30)

**Date:** 2026-11-30

## Context

Repo'da birebir aynı `CLAUDE.md` ve `AGENTS.md` var; eşitliği `scripts/validate-project-docs.ts` denetliyor. 2026-11-30'da `~/Desktop/Tersane` (yalnız AGENTS.md) içinde `claude -p` ile doğrulandı: Claude Code AGENTS.md'yi kendiliğinden yüklüyor. Fatih'in diğer projeleri (Nereus, Tersane) yalnız AGENTS.md kullanıyor. Mevcut rehber eskimiş (ör. "arayüz tek dosya `page.tsx`"), rol görünürlüğü kurallarını içermiyor.

## Decision

`AGENTS.md` tek kaynak; `CLAUDE.md` kaldırılır. Validator'daki eşitlik kuralı "AGENTS.md var" kuralına çevrilir. AGENTS.md, Nereus/Tersane AGENTS.md yapısı örnek alınarak yeniden yazılır: güncel klasör yapısı, ADR-0002/0003/0004 özeti, staging ile yerel çalışma, skill'ler.

## Alternatives considered

İki dosyayı eşit tutmak: bakım yükü, araçlar arası sapma riski.

## Consequences

Tek dosya. Arkadaşın araçları AGENTS.md okuyorsa etkilenmez; ona tek satır haber verilir.

## Migration impact

`CLAUDE.md` silinir, `scripts/validate-project-docs.ts` + `scripts/lib/project-docs-validation.ts` güncellenir, README/INDEX bağlantıları düzeltilir.

## Evidence

Fatih'in 2026-11-30 grilling cevabı (S9).
