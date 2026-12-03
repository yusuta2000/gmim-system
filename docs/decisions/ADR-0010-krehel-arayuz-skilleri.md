# ADR-0010 — Arayüz incelemesinde Krehel skill seti

**Status:** Accepted

**Date:** 2026-12-03

## Context

Arayüz mimarisi incelemesi (UI/UX, erişilebilirlik, kullanılabilirlik, hiyerarşi, tipografi, estetik, hareket) için mevcut set (impeccable, hallmark, Emil Kowalski seti) alan alan ölçülebilir kural ve tek sıralı rapor biçimi vermiyordu. Fatih `github.com/jakubkrehel/skills` deposunun incelenmesini istedi ve kurulumu onayladı.

## Decision

1. `better-interface`, `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion` ve `explain-interface` `.claude/skills/` altına yalnız klasör kopyasıyla kurulur (commit `672ae44`, MIT, betik yok). Kaynak satırı `.claude/skills/KAYNAKLAR.md`.
2. Rol ayrımı: tasarım otoritesi `impeccable` (ADR-0004) olarak kalır. Krehel seti inceleme katmanlarını ve kanıt kuralını verir: her bulgu dosya:satır ve ekranda görülen hâliyle; tek kök neden tek bulgu; ucuz düzeltme sırası (sil → tarayıcının kendi özelliği → projede olan → değeri düzelt → ekle).
3. Linear okuması `explain-interface` kuralıyla yapılır: her değer ölçülen / hesaplanan / tahmin etiketli; marka rengi ve lisanslı yazı tipi taşınmaz (ADR-0006 madde 6).
4. Değer çakışmasında projenin tutarlı tek değeri kalır (ör. basma ölçeği); Krehel değeri yalnız projede değer yoksa kullanılır.

## Alternatives considered

- `break`, `variant`, `afk`, `upskill`, `build-design`, `state-machine`: kurulmadı. `break` Emil setindeki `break-ui` ile aynı işi görüyor; diğerleri bu incelemenin işi değil.

## Consequences

Skill'ler yalnız Fatih'in bilgisayarında (gitignored). Güncelleme: aynı depoyu yeni commit'te klonla, klasörleri değiştir, KAYNAKLAR satırını güncelle.

## Migration impact

Kod ve veri etkilenmez.

## Evidence

Oturum 2026-12-03 (mimari skill'in arayüz ekseninde uygulanması); `.claude/skills/KAYNAKLAR.md`.
