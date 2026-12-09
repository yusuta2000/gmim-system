# ADR-0045 — Gemini (Neon, Hydrogen) brifi Claude alt ajan brifiyle aynı

**Status:** Accepted

**Date:** 2026-12-09

## Context

Neon'a giden brifler Claude alt ajanına (Opus, Sonnet) gidenlerden farklı yazılıyordu. Skill'ler "şu SKILL.md dosyasını aç, oku" diye ve bazen eksik veriliyordu: prototip koşusunda `impeccable` skill'inin yalnız alt dosyası verildi, `prototype` skill'i `.agents/skills/` altında bağlı değildi. Claude alt ajanına ise skill adıyla, "Skill aracıyla çağır" diye veriliyor. Fatih bunu fark etti (2026-12-09: "Neon'a daha kötü brif veriyorsun").

Deneme (2026-12-09, `docs/agents/t3-code.md` "Skill çağırma" satırı): Neon, Claude brifindeki cümleyle ("`impeccable` skill'ini Skill aracıyla çağır" ya da "skill'ini kullan") dosya yolu verilmeden skill'i `.agents/skills/` listesinden buldu ve ilk adımda okudu. `/impeccable` yazınca Antigravity skill'i kendisi çağırır.

## Decision

1. Neon ve Hydrogen'e giden brif, Claude alt ajanına giden brifle aynı biçimdedir: skill'ler adıyla, sırasıyla çağrılır; dosya yolu yazılmaz; kod ya da test değişiyorsa `tdd` çağrılır; okuma listesi spec'in biletle ilgili bölümüyle sınırlıdır.
2. Bir koşudan önce biletlerde geçen her skill `.agents/skills/` altında bağlıdır; kontrol komutu runbook'tadır ve boş çıktı verir.
3. Skill kanıtı ajanın beyanıyla yetinmez; Antigravity kaydındaki `SKILL.md` okuması aranır.
4. Kötü sonuçta önce brif sorgulanır, sonra model.

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | yok (ADR-0044 uygulayıcı dağılımı aynı kalır) |
| DESIGN.md | yok |

## Alternatives considered

- Neon'a `/ad` ile çağırma: çalışıyor, ama Claude brifinden ayrı bir yazım olur; adıyla çağırma ikisinde de çalıştığı için tek biçim seçildi.
- Skill metnini brife gömmek: brifi uzatır, okuma yükünü artırır.

## Consequences

Tek brif şablonu iki uygulayıcıya gider; model kıyası aynı brifle yapılabilir. Eklenti güncellenince kısayollar kırılabilir; kontrol komutu bunu yakalar. `dataviz` bağlanamaz; onu isteyen bilet Claude'da kalır.

## Migration impact

`docs/runbooks/t3-gemini-kosusu.md` alt ajan brifi ve hazırlık kontrolü değişti. Yerel `.agents/skills/` altına `prototype`, `writing-for-agents` ve hareket skill'leri (`choreograph`, `emil-design-eng`, `animation-performance`, `find-animation-opportunities`, `better-motion`) bağlandı (git dışı).

## Evidence

- Deneme çıktıları: `.scratch/skill-denemesi/` (yerel); Antigravity kayıtları 2026-12-09 18:58 ve 19:02.
- 166 Claude alt ajan brifinin sayımı: 44'ü "Skill aracıyla çağır", 13'ü "SKILL.md'yi oku" (bu oturum).
