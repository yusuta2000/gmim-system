# ADR-0048 — Commit birimi: tek mantıksal değişiklik, türler karışmaz, kuru denemeyle geri alma

**Status:** Accepted

**Date:** 2026-12-10

## Context

AGENTS.md "Çalışma ve yayın" madde 2 "her mantıklı adım ayrı commit" der, ama birimi, mesaj biçimini ve geri alma yolunu tanımlamaz; denetim yoktur. Ölçüm (`bun scripts/commit-birimi.ts aralik --since=2026-11-26`, 730 birleşim dışı commit): 11 commit kodu logbook ya da durum dosyasıyla karıştırdı, 5 başlık `tür(kapsam): özet` biçiminde değil, 61 commit 400 satırı aşan kod değişikliği taşıyor. Fatih'in Neptun projesinde aynı sorun `K-2026-12-07-commit-birimi` ile çözüldü (`altyapi/yol/oturum.md` "Commit birimi", `commit_denetim.py`, `geri_al.py`).

## Decision

1. Kural `docs/runbooks/commit-birimi.md`'de tek yerde yazılır: birim, türler (kod, kayıt, iz, belge), mesaj biçimi, `Karma:` kaçışı, geri alma.
2. Neptun'dan farkları: karar kimliği zorunlu değil (süreç hafif, ADR-0003); değişiklik listesi (`changelog.ts`) kayıt değil belgedir, değişiklikle birlikte gider ve birlikte geri alınır.
3. Denetim `scripts/commit-birimi.ts` (`mesaj`, `aralik`, `geri-al`; test `src/test/commit-birimi.test.ts`), kanca `scripts/git-hooks/commit-msg`.
4. Kancanın etkinleştirilmesi (`git config core.hooksPath scripts/git-hooks`) her klonda o klonun sahibinin kararıdır; Fatih'in kopyası için öneri: aç. Açılana kadar iş sonunda `aralik main..HEAD` koşulur.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | yok (hafif süreç kararının "her mantıklı adım ayrı commit" maddesini tanımlar, değiştirmez) |
| DESIGN.md | yok |

## Alternatives considered

- **commitlint + husky:** başlık biçimi için yaygın alet, ama yeni bağımlılık ve tür karışımı denetimi yok.
- **Neptun betiğini olduğu gibi almak:** Python ve `.venv` gerektirir; bu projede Bun var. Mantık TypeScript'e taşındı, `worktree_denetim.py` alınmadı (çerçeve dışı).

## Consequences

Kayıt commit'i ayrı olduğundan kod geri alınınca kayıt yerinde kalır. Kanca yalnız açık klonda çalışır; yusuta'ya tek satır haber gerekir (AGENTS.md madde 5).

## Migration impact

Geçmiş değişmez. Bu kaydı getiren işin commit'leri `aralik` denetiminden geçer (`docs/logbook/2026/2026-12-10-ajan-sistemi.md`).

## Evidence

- Neptun: `/Users/fatih/Desktop/Neptun---/altyapi/yol/oturum.md` "Commit birimi", `altyapi/tools/commit_denetim.py`, `altyapi/tools/geri_al.py`.
- Ölçüm: `docs/istisare/2026-12-10-ajan-sistemi/olcum.md`.
