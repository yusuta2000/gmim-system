# ADR-NNNN — Karar başlığı

**Status:** Proposed | Accepted | Superseded | Accepted; Değişti: ADR-NNNN, madde N

**Date:** YYYY-MM-DD

## Context

Kararı gerektiren koşullar ve sınırlar.

## Decision

Uygulanacak tek ve açık karar. Birden çok madde varsa her madde numaralı ve her madde kendi nedenini taşır ([ADR-0051](ADR-0051-her-karar-nedeniyle-kaydedilir.md)):

1. **Karar.** Neden: Fatih'in sözü ya da kanıt (dosya:satır, ölçüm, ekran görüntüsü).

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)): karar yazılırken neye dokunduğu satır satır taranır. Beş satır da yazılır; dokunmuyorsa "yok". Belge denetimi (`bun run docs:check`) satırları arar.

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | hangi ekran tipleri ve ekranlar; tek ekran değil, aynı tipteki hepsi |
| Kalıplar | DESIGN.md kalıp kataloğundaki hangi kalıplar |
| Ortak parçalar | hangi tasarım sistemi parçaları ve bunlarda ne değişiyor |
| Değişen kararlar | önceki karar kayıtları, madde düzeyinde: "ADR-NNNN madde N". Her birinin **Status** satırına aynı değişiklikte "Değişti: ADR-(bu kayıt), madde N" yazılır |
| DESIGN.md | değişen bölümler; değişiyorsa DESIGN.md aynı değişiklikte bu kaydın numarasını anar |

## Alternatives considered

Değerlendirilen alternatifler ve seçilmeme nedenleri; boş kalmaz (belge denetimi arar).

## Consequences

Olumlu/olumsuz sonuçlar ve bakım maliyeti.

## Migration impact

Mevcut kod, veri, altyapı ve belgeler üzerindeki geçiş etkisi.

## Evidence

İlgili spec, plan, logbook, commit ve doğrulama bağlantıları.

