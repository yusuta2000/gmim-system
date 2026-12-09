# ADR-0046 — 21st.dev'den yalnız referans ve denetim skill'leri

**Status:** Accepted

**Date:** 2026-12-09

## Context

Fatih ön yüz seçeneklerini tarif etmekte zorlanıyor; ajan iki üç seçenekle sınırlı kalıyor. 21st.dev'de binlerce gerçek React arayüzü var; arama ve önizleme ücretsiz, kod çekme ücretsiz planda günde 2. 21st dokuz skill yayımlıyor (`21st.dev/skills/manifest.json`, `21st-design-runtime` 1.1.1, MIT). Analiz: `docs/istisare/2026-12-09-amac-ve-yol/21st-skill-analizi.md`.

## Decision

1. Yalnız `21st-ui-reference` (örnek bulma: en az 2–3 gerçek örneğin önizlemesine bakılır, yapı ve davranış alınır, görünüş projenin token ve parçalarıyla kurulur) ve `21st-ui-review` (kuralcı arayüz denetimi, girişsiz) kurulur.
2. İkisi `.claude/skills/<ad>/SKILL.md` altında **git'te izlenir** (yusuta da alır); `.gitignore` yalnız bu iki klasöre istisna verir. Neon için `.agents/skills/<ad>` yerel göreli kısayol.
3. Araç `npx -y @21st-dev/cli`; kalıcı kurulum ve MCP ayarı yok. `search` Fatih'in 21st girişini ister (`npx @21st-dev/cli login`, giriş Fatih'in); `review` girişsiz çalışır.
4. Kurulmayanlar: `21st-cli-use` (repoda `components.json` olduğu için her arayüz işinde 21st bileşeni çekmeye yöneltir), `21st-ui-build` (`.21st/DESIGN.md` ile ikinci tasarım kaynağı açar; ADR-0004'e aykırı), `21st-ui-explore` (ücretsiz planda kod çekmeye düşer; seçenekler `prototype` skill'iyle), `21st-ai`, `21st-registry`, `21st-design-sync`, `21st-video`.
5. 21st bileşen kodu projeye kopyalanmaz (`21st add` yok); seçilen örnek DESIGN.md kalıp kataloğuna ADR-0033 yoluyla girer.

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok |
| Kalıplar | yok; yeni kalıp eskisi gibi ADR-0033 yoluyla |
| Ortak parçalar | yok |
| Değişen kararlar | yok |
| DESIGN.md | yok |

## Alternatives considered

- `install-skill`: dokuz skill'i bilgisayarın geneline kurar, Neon'un klasörüne yazmaz, repoya girmez.
- 21st MCP: yalnız Claude'un ayarına yazar; Neon için ayrı ayar gerekir.
- Bileşen kodunu `21st add` ile almak: farklı yazarların görünüşleri kopukluğu büyütür, yeni npm paketi kurar, lisans sayfada yazmıyor.

## Consequences

Görsel kararlar gerçek örneklere dayanır; Fatih seçeneği görerek seçer. Arama için Fatih'in girişi gerekir. Skill dosyaları 21st güncelleyince elle yenilenir (manifestteki özetle karşılaştırılarak).

## Migration impact

`.gitignore` (`.claude` → `.claude/*` ve iki istisna), `.claude/skills/21st-ui-reference/`, `.claude/skills/21st-ui-review/`, AGENTS.md skill cümlesi, `.claude/skills/KAYNAKLAR.md` (yerel).

## Evidence

- SHA-256: `21st-ui-reference` ee132731…7dc009, `21st-ui-review` 387e9164…4807eb; ikisi manifestle eşit (2026-12-09).
- `npx -y @21st-dev/cli search …` → "Not signed in"; `npx -y @21st-dev/cli review src/features/calendar/components/department-calendar-face.tsx` → "1 file(s), 0 finding(s), 0 fixed", dosya değişmedi.
