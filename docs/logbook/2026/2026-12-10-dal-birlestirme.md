# 2026-12-10 — Ajan sistemi dalının birleşmesi, prototiplerin arşivi

## Context

Fatih dünkü işlerin push edilip edilmediğini sordu. `main` origin ile aynıydı; iki dal main dışında ve GitHub'da yoktu: `claude/ajan-sistemi-denetimi-fe00e2` (17 commit, yan oturum brifi "birleştirme yok, Fatih yapar" diyordu) ve `gorev-penceresi/birlesik` (51 commit, şema değişikliği; [açık iş #64](../../status/acik-isler.md)).

## Objectives

- Ajan sistemi dalını main'e birleştirmek ve canlıya göndermek.
- Tam testi yeşile döndürmek.
- Birleşmiş dalları ve worktree'yi kaldırmak.

## Starting state

`main` = `origin/main` = `6b1bae7`, çalışma ağacı temiz. Tam testte 1 kırık (`gezinme-kurali.test.ts`, git dışı prototip).

## Work completed

- `claude/ajan-sistemi-denetimi-fe00e2` main'e birleşti (`8bdea52`) ve push edildi.
- Git dışı kopya prototipler `src/app/(portal)/calendar/prototip/` ve `src/app/(portal)/tasks/prototip/` `.scratch/arsiv-prototip/` altına taşındı; `.git/info/exclude`'daki iki satırı kaldırıldı.
- `claude/ajan-sistemi-denetimi-fe00e2` ve `prototip/kayit-acilisi` dalları (`git branch -d`, ikisi de `origin/main` içinde) ve ajan sistemi worktree'si kaldırıldı.
- `CURRENT.md`, açık işler #4, #55, #60 ve düzeltme defteri güncellendi.

## Why these choices were made

- `gorev-penceresi/birlesik` birleştirilmedi: Görev + Atama migration'ı canlı veritabanına uygulanmadan kod giderse canlı site kırılır (#64).
- Prototipler silinmedi, taşındı: git'te hiç yoklar, `rm` geri dönüşsüz olurdu. Gereksiz oldukları kayıtlıydı: E5 bilet 14 `calendar/prototip`'i silinmiş sayıyordu, karar oturumu değerlendirmesi §4 ikisini de kaldırılacak listesine yazmıştı; sordukları soru git'teki `?variant=` prototipine ve gerçek görev penceresine geçti.

## How it was implemented

Çakışmalar: `.claude/hooks/tasarim-kapisi.sh` main'in skill haritası sürümü (ADR-0052) + dalın alt ajan kaydı satırları (ADR-0047 madde 4); `docs/INDEX.md` ADR-0046…0054 sırasıyla iki taraf; `docs/status/duzeltme-defteri.md` iki taraf. Kanca çakışma işaretleriyle bozulunca bütün araçlar kilitlendi; main sürümü terminalden `git show :2:` ile geri yüklendi.

## Verification and evidence

- Dalın dört test dosyası temiz kopyada (git worktree, `HEAD` = `8bdea52`): 25/25 geçti.
- `bun run build` yeşil.
- Arşivden sonra `bun run test`: 194 dosya, 3164 test geçti, 7 atlandı, 0 kırık.
- `bun run docs:check`: 0 hata.
- Vercel `8bdea52`: canlı ve staging "Deployment has completed".

## Data, security, and environment impact

Veritabanına yazım yok, şema değişmedi, sır yok. Yalnız belge, test, betik ve kanca canlıya gitti.

## Commits and deployments

`8bdea52` (birleştirme, push edildi, Vercel başarılı); bu kayıt ve durum belgeleri ayrı commit.

## Decisions created or superseded

Yeni karar yok. ADR-0047, 0048 Accepted ve ADR-0049 Proposed artık main'de.

## Remaining work and explicit blockers

- #64: `gorev-penceresi/birlesik` canlı veritabanı erişimini bekliyor.
- #55: `commit-msg` kancasını açmak, `.claude/settings.json`'u git'e almak, `type="number"` alanları — Fatih kararı.
- #4: ADR-0049 pencere kabı — Fatih kararı.

## Instructions for the next session

Oturum başında `git branch --no-merged main` çalıştırılır ve sonuç Fatih'e okunur. Birleştirmeden önce `git merge-tree --name-only` çıktısında `.claude/hooks/` varsa kanca dosyası önce çözülür.

## Addenda
