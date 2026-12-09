# ADR-0036 — Vercel React kural skill'leri kurulur; UI/UX Pro Max alınmaz; Form parçaları E6'dan önce

**Status:** Accepted; Değişti: ADR-0052, madde 4 (madde 2 ilk bent: seçim tablosu `docs/agents/skill-haritasi.md`'de)

**Date:** 2026-12-07

## Context

Temsilci görüşmesinden sonra Fatih görev penceresindeki tarih seçiciyi beğenmedi ve üç şey sordu: ui-sdk ne kadar kullanılıyor, Vercel'in React iyi uygulama skill'i neden yok, UI/UX Pro Max eksiğimizi kapatır mı. Tarama: [ui-sdk ve skill taraması](../istisare/2026-12-07-ui-sdk-ve-skill-taramasi/sozlesme.md).

Bulgular: PRODUCT.md'nin 1. ilkesi "hız hissi önce", ama React ve Next.js başarımını denetleyen bir kural kaynağı yok. UI/UX Pro Max'in verisinde tarih seçici, takvim ve planlama için kural yok; tasarım sistemi üreticisi DESIGN.md'nin tek kaynak olma kuralıyla çatışır. Altı tarih alanı tarayıcının kendi seçicisini kullanıyor ve katalogda tarih alanı kalıbı yok.

Fatih'in kararı (2026-12-07): "1 evet kurulsun ama sadece kurulması kullanılması için yetmeyebilir, uygun yerlerde görevlerine göre kullanılabilir yapmamız lazım. 2 hiç almayalım, ileride belki ayrı bir denetim aracı olarak kullanırız. 3 ok."

## Decision

1. `vercel-react-best-practices` ve `vercel-composition-patterns` (vercel-labs/agent-skills `5a37a63`, MIT, yalnız markdown) `.claude/skills/` altına kurulur; kaynak `.claude/skills/KAYNAKLAR.md`'de.
2. Kurulum yetmez, işe bağlanır:
   - bilet yazılırken "Skill sırası" seçim tablosu: `docs/agents/issue-tracker.md` "Skill seçimi";
   - kod incelemesinin Standards ekseni: `docs/agents/code-review.md`;
   - ajan rehberi: `AGENTS.md` "Tasarım işi" paragrafı.
   Skill kanıtı (`docs/runbooks/skill-kaniti.md`) biletin satırındaki skill'in çağrıldığını zaten denetler.
3. UI/UX Pro Max kurulmaz ve kural kaynağı olarak da kullanılmaz. İleride ayrı bir denetim aracı olarak yeniden değerlendirilebilir.
4. "Form parçaları" ayrı küçük iş olarak E6'dan önce gelir: tarayıcıya bırakılmış denetimlerin (tarih, saat, sayı, açılır liste, arama, açılır bölüm, ipucu) kalıp kararı ve altı tarih alanıyla başlayan geçiş. Kalıp kararı kendi karar kaydıyla gelir (ADR-0033 yolu).

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok (bu kayıt kalıp seçmez; Form parçaları işinin kaydı seçer) |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | yok |
| DESIGN.md | yok |

## Alternatives considered

- **UI/UX Pro Max'i okuma kaynağı olarak tutmak** (2026-12-03 önerisi): Fatih seçmedi; ikinci kural kaynağı riski.
- **Vercel `web-design-guidelines`:** üçüncü arayüz denetçisi olurdu (`better-interface`, `impeccable`, `hallmark` var); alınmadı.
- **Tarih alanını E6'nın içinde çözmek:** tarih alanı E6 dışında üç ekranda daha var; onlar beklerdi.

## Consequences

Kod yazan biletler bir skill daha çağırır; skill kanıtı bunu sayar. Vercel kuralları Next.js'in genel durumunu anlatır; projede karşılığı olmayan kural (ör. SWR, biz TanStack Query kullanıyoruz) bulgu sayılmaz.

## Migration impact

Kod değişmez. Belge: `AGENTS.md`, `docs/agents/issue-tracker.md`, `docs/agents/code-review.md`. Yerel: `.claude/skills/` (gitignored).

## Evidence

- Tarama: [istişare](../istisare/2026-12-07-ui-sdk-ve-skill-taramasi/sozlesme.md) §1–3, §11.
- Skill'ler kurulumdan sonra oturumun skill listesinde göründü (2026-12-07).
