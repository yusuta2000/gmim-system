# ADR-0035 — Anahtar (switch) tam yuvarlak köşe ölçeğine girer

**Status:** Accepted

**Date:** 2026-12-07

## Context

ADR-0013 madde 1 tek köşe ölçeği koyar: 8 px, 12 px ve tam yuvarlak; tam yuvarlak yalnız avatar, nokta ve sayaç. Görev penceresindeki "Bir tane daha" anahtarının rayı ve topuzu kodda tam yuvarlaktır (`task-compose.tsx`). DESIGN.md mutabakatının ikinci koşusu bunu "kodda tutmuyor" saydı (#46). Rayı 8 px yapmak, 2 px boşluklu topuzda 6 px iç köşe ister; ölçekte 6 px yok, iç içe köşe kuralı (dış = iç + boşluk) bozulur. Anahtar rayı ve topuzu, avatar ve nokta gibi biçimi kendisi olan bir denetimdir.

Fatih'in kararı (2026-12-07): "ikisine de evet, önerdiğin gibi yap".

## Decision

1. Tam yuvarlak (`full`) listesine **anahtar** (ray ve topuz) eklenir: avatar, nokta, sayaç, anahtar. Ölçek yine üç değerdir; başka değer gelmez.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere (görev penceresi); anahtar kullanan başka ekran yok |
| Kalıplar | Görev penceresi (`gorev-penceresi`) |
| Ortak parçalar | yok; anahtar bugün yalnız `TaskCompose` içinde `@ui-sdk/react` `Switch` ile |
| Değişen kararlar | ADR-0013 madde 1 (`full` listesi) |
| DESIGN.md | "Shapes" (köşe ölçeği): `full` listesine anahtar; bu kaydı anar |

## Alternatives considered

- **Ray 8 px, topuz 6 px:** ölçeğe dördüncü değer ekler; ADR-0013'ün tek ölçek amacına aykırı.
- **Ray 8 px, topuz 8 px:** 2 px boşlukta iç köşe dış köşeyle aynı olur, iç içe köşe kuralı bozulur; topuz 16 px'te kare görünür.

## Consequences

Kod değişmez; kural koda yetişir. Gelecekte ortak bir anahtar parçası yazılırsa aynı köşeyi taşır.

## Migration impact

DESIGN.md "Shapes" satırı ve ADR-0013 durum satırı. Kodda ray ve topuzun tam yuvarlak olduğunu `task-compose.test.tsx` sabitler.

## Evidence

- [DESIGN.md mutabakatı, ikinci koşu](../istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md) #46.
- [E3.6 kaydı](../logbook/2026/2026-12-07-e3-6-tasarim-duzeni.md).
