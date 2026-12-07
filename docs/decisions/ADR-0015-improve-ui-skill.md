# ADR-0015 — Arayüz iyileştirme turu `improve-ui` skill'i ile yürür

**Status:** Accepted; Değişti: ADR-0034, madde 3 (bağımsız görsel inceleme yalnız makine kapısından sonra, yalnız görünüşün kalitesine)

**Date:** 2026-12-03

## Context

2026-12-03'te `improve-codebase-architecture` arayüz ekseninde elle uygulandı ([logbook](../logbook/2026/2026-12-03-arayuz-derinlestirme.md)); tur ölçüm → rapor → seçim → uygulama → inceleme → yeniden ölçüm olarak tamamlandı. Ayrı bir istişare ([istişare](../superpowers/plans/2026-12-03-ui-iyilestirme-skill-istisare.md)) eksik parçaları ve katman sahiplerini belirledi. Fatih turun skill'e çevrilmesini onayladı ("ok yap").

## Decision

1. Mevcut siteyi iyileştirme turu `.claude/skills/improve-ui/` ile yürür (yalnız Fatih'in kullanımı: `disable-model-invocation`; `/improve-ui`).
2. Skill yeni kural taşımaz; katman kurallarını kurulu skill'lerden alır, her katmanın tek sahibi vardır (ADR-0004, ADR-0010, ADR-0011).
3. Bitiş kapısı aynı tarifle yeniden ölçümdür; "testler yeşil" tek başına bitiş değildir. İşi yapmamış alt ajanla bağımsız görsel inceleme zorunludur.
4. Ölçüm betiği skill'in içindedir (`scripts/arayuz-katman.mjs`); bağımlılıkları `local-artifacts/olcum-araclari` altında kalır.

## Alternatives considered

- Dış skill kurmak (bencium design-audit, UXKIN UI Design Review): görsel aday raporu ve proje bağlamı yok ya da kaynak okunamadı.
- Kural taşıyan yeni bir skill: üç setle ikinci/üçüncü kural kaynağı olur.

## Consequences

Skill gitignored, yalnız Fatih'in bilgisayarında. İlk gerçek deneme Faz 2 (Linear sayfa düzeni). Kullanılabilirlik katmanı uzman yürüyüşüdür; gerçek kullanıcı ölçümü değildir.

Cihazlar (aynı gün, Fatih onayı): kullanıcıların ~%70'i Android. Ölçüm betiği beş profil ölçer (1440, iPhone 390, Samsung 360, Pixel 412, Android büyük yazı yaklaşığı). Gerçek iOS Safari için Xcode'daki iOS Simülatörü, gerçek Android Chrome ve Samsung Internet için Android Studio öykünücüsü (Homebrew `android-studio` cask, 2026-12-03 kuruldu); ajan ikisini komutla sürer (`references/cihazlar.md`). SDK lisansını ve öykünücüdeki Google hesabı girişini Fatih yapar.

## Migration impact

Kod ve veri etkilenmez.

## Evidence

Ölçüm betiği duman testi: `/dashboard`, Ar.Gör hesabı, 1440 ve 390 px → 2 satır `olcum.json`, axe 0, taşma 0 (2026-12-03).
