# 2026-12-10 — Ajan çalışma sistemi: ölçüm, parça kullanımı testi, kapı, commit birimi

## Context

Fatih'in gözlemi (2026-12-09): ajanlar aynı şeyi farklı yapıyor; görev penceresi prototipinde 2. ve 3. turda katalog parçaları (`DecisionDialog`, `Field`, `PropertySelect`) ve ortak `isExamRelated` atlandı. Ana oturum bu yan oturumu ölçmek, düzeltmek ve atomik commit düzenini kurmak için başlattı. Sözleşme: [`docs/istisare/2026-12-10-ajan-sistemi/sozlesme.md`](../../istisare/2026-12-10-ajan-sistemi/sozlesme.md).

## Objectives

- Kural → makine denetimi → kaçış sayısı tablosu, önce/sonra.
- Kalıp testine yeni kurallar, önce kırmızı.
- Brif şablonlarında parçalar ve ortak işlevler adıyla; hook alt ajanı görür; katalog çelişkisi için karar taslağı.
- Neptun'un commit birimi düzeni bu repoya uyarlanır; bu işin commit'leri ona uyar.

## Starting state

Dal `claude/ajan-sistemi-denetimi-fe00e2`, `ee91816` (main ile aynı), çalışma ağacı temiz. Ana kopyada bu işle ilgili commit'lenmemiş belgeler (AGENTS.md, GLOSSARY.md, INDEX, ADR-0045/0046, t3 runbook, `2026-12-09-amac-ve-yol/`) mutlak yolla okundu, yazılmadı.

## Work completed

- Ölçüm: [`olcum.md`](../../istisare/2026-12-10-ajan-sistemi/olcum.md). Yalnız metinle taşınan kural 19 → 12; ana kodda 19 yapısal sapma; prototip dalında eski kalıp testi zaten kırmızıydı ve koşulmamıştı.
- `src/test/parca-kullanimi.test.ts` (ADR-0047): pencere kabı, form etiketi, kendi seçicisi, `type="number"`, `normalizeTr`/`isExamRelated` kopyası, tarih biçimi kopyası; 19 temel çizgi sapması `IZIN`'de.
- `.claude/hooks/tasarim-kapisi.sh`: alt ajanda alt ajanın kendi kaydı; git'e alındı; test `src/test/tasarim-kapisi.test.ts`.
- Brif, bilet ve Gemini brifi şablonu "Parçalar ve ortak işlevler" satırını taşır; prototip de şablondan ve testten geçer.
- DESIGN.md okuma kuralı ve Don't satırı (ADR-0047).
- Commit birimi: `scripts/commit-birimi.ts` (`mesaj`, `aralik`, `geri-al`), `scripts/git-hooks/commit-msg`, `docs/runbooks/commit-birimi.md`, ADR-0048, AGENTS.md "Çalışma ve yayın" madde 2.
- ADR-0049 taslağı (pencere kabı), Fatih'in kararı.

## Why these choices were made

- Vitest + `IZIN` (yalnız küçülür) yöntemi, ESLint kuralı yerine: yeni bağımlılık yok, gezinme kuralı ve kalıp uygunluğu testiyle aynı biçim (Betterer'in temel çizgi yöntemi).
- Test sınırları (Fatih izlemediği için burada kayıtlı): `parcaSapmalari(yol, kaynak)` saf işlevi ve repo taraması; hook'un stdin → izin/ret davranışı; `denetle(dosyalar, mesaj)` ve `geriAlKuru(sha)`. Gerçek prototip satırları (3., 4. tur) fixture'dır.
- `changelog.ts` kayıt değil belge: kayıt sayılsaydı son iki haftanın 22 commit'i daha reddedilirdi ve bir değişiklik geri alınınca duyurusu kalırdı.
- Pencere kabını değiştirmek görünüş kararıdır; yalnız taslak yazıldı.

## How it was implemented

Önce kırmızı:
- `parca-kullanimi`: `IZIN` boşken 21 sapma (iki yanlış pozitif kural daraltılarak düştü: parça vitrini `src/app/parcalar`, `academic-term`'in yıl/ay okuması) → 19 `IZIN` satırı → yeşil 6/6.
- `tasarim-kapisi`: alt ajan iki testte düştü (ana oturumun çağrısıyla geçiyor, kendi çağrısıyla geçemiyordu) → `agent_id` varsa `<oturum>/subagents/agent-<id>.jsonl` → yeşil 4/4.
- `commit-birimi`: modül yokken düştü → yeşil 9/9.

## Verification and evidence

- `bun run test`: 3127 geçti, 1 düştü: `project-docs-validation` (ADR-0045 → ADR-0044 karşı işareti; `ee91816`'da da var, ana kopyadaki commit'lenmemiş ADR-0045 değişikliği düzeltiyor). İkinci hata (`olcum.md` bağlantısı) testin koştuğu anda commit'lenmemiş dosyadandı; sonra kapandı.
- `bun run docs:check`: aynı tek hata (ADR-0045).
- Son koşu (inceleme düzeltmelerinden sonra): `bun run test` 3129 geçti, 7 atlandı, 1 düştü: yine yalnız ADR-0045 → ADR-0044 (ADR-0044, ADR-0045 ve denetleyici `ee91816` ile aynı: hata main'de). `bun run typecheck` 0, `bun run lint` 0, `bun run docs:check` yalnız aynı hata.
- `bun scripts/commit-birimi.ts aralik ee91816..HEAD`: bütün commit'ler `tamam`, çıkış 0. Son 5 commit `git -c core.hooksPath=scripts/git-hooks commit` ile kancadan geçerek atıldı (repo ayarı değişmedi).
- `bun scripts/commit-birimi.ts geri-al fefac0d` → `temiz: git revert fefac0d`.
- Prototip 5. tur worktree'sinde (`8e7c7df`) `bunx vitest run src/test/kalip-uygunlugu.test.ts`: kırmızı (9 ham değer).

## Data, security, and environment impact

Production, staging ve şema yok; sır okunmadı. Hook artık git'te; `.claude/settings.json` git dışında kaldı.

### Kod incelemesi (`code-review`, iki Sonnet alt ajanı, orta efor)

- Spec: `.agents` bağlama cümlesi bu dalda yoktu (ana kopyadakinin aynısı eklendi, `e489370`); ölçüm "28 satır" → 29 (`1d0b5ce`). `settings.json` git dışı: Fatih'in kararı. Kapsam sızması yok.
- Standards: `numstat` Türkçe harfli yolu tırnaklıyordu (kırmızı → `25e4d6d`); `isExamRelated` kopyası çift tırnakla kaçıyordu (kırmızı → `da62ebf`); alt ajan kaydı yokken kapının davranışı yazılı değildi (`cbbf376`).
- Kabul edilen sapma: ADR-0047'nin DESIGN.md satırı (`4798a8b`) ve ADR-0048'in AGENTS.md bağı (`59690ec`) kararın commit'inden ayrı; commit birimi madde 1 "kodun gerektirdiği belge aynı commit'te" der. Geçmiş yeniden yazılmadı (bu ortamda `rebase -i` yok); denetim betiği bu ilişkiyi ölçmez, tür karışımını ölçer.
- Kabul edilen risk: regex kuralları başka biçimde yazılmış kopyayı kaçırır (ör. `Intl.DateTimeFormat('tr-TR'`, NFD katlaması); her kuralın fixture'ı sınırını gösterir.

## Commits and deployments

Dal `claude/ajan-sistemi-denetimi-fe00e2`; push ve birleştirme yok (Fatih). Liste: `git log --oneline ee91816..HEAD`.

## Decisions created or superseded

- [ADR-0047](../../decisions/ADR-0047-parca-kullanimi-makine-denetimi.md) (Accepted, ajan kararı): parça kullanımı makine denetimi, `type="number"` yasağı, kapı alt ajanı görür.
- [ADR-0048](../../decisions/ADR-0048-commit-birimi.md) (Accepted): commit birimi.
- [ADR-0049](../../decisions/ADR-0049-pencere-kabi-tek-parca.md) (Proposed): pencere kabı, Fatih'in kararı.

## Remaining work and explicit blockers

- Fatih: ADR-0049 kararı; kancayı açmak (`git config core.hooksPath scripts/git-hooks`); `.claude/settings.json`'u git'e alıp yusuta'ya haber.
- Prototip dalı `prototip/gorev-penceresi` kalıp testi ve parça kullanımı testinde kırmızı; ana oturuma bildirildi.
- Tasarım kapısının Bash denetimi, metinde `.tsx` yolu geçen her yazmayı ekran yazması sayıyor (yanlış pozitif).
- Skill kanıtı betiği bilet yolu taşımayan istemi (prototip) eşleştiremiyor.

## Instructions for the next session

Ekran ya da prototip brifi `docs/agents/brif.md`'den yazılır, "Parçalar ve ortak işlevler" satırı doldurulur. Bir `IZIN` satırını kapatan iş satırı siler; `TAVAN` aynı commit'te iner.

## Addenda
