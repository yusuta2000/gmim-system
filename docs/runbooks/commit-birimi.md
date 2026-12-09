# Commit birimi

## Purpose

Commit kuralının tek yeri burasıdır; AGENTS.md "Çalışma ve yayın" buraya işaret eder ([ADR-0048](../decisions/ADR-0048-commit-birimi.md)). Amaç: her değişiklik tek adımda görülür, denetlenir ve geri alınır. Fatih'in Neptun projesindeki düzenden uyarlandı (`K-2026-12-07-commit-birimi`).

1. **Birim.** Bir commit tek mantıksal değişikliktir: bir bilet kutusu, bir karar, bir düzeltme. Kod, testi ve kodun gerektirdiği belge (ADR, DESIGN.md satırı, değişiklik listesi kaydı) aynı commit'tedir; her commit kendi başına testten geçer. Commit `git commit -- <yollar>` ile atılır: başka oturumun sahnelediği dosya karışmaz.
2. **Türler.** **kod** (`src/`, `scripts/`, `prisma/`, `.claude/hooks/`, `public/`, kökteki `*.json`/`*.ts`/kilit) · **kayıt** (`docs/logbook/`, `docs/status/`) · **iz** (ekran görüntüsü, video, `*.log`) · **belge** (öteki her şey; `src/features/reports/changelog.ts` de belgedir: değişiklik geri alınınca duyurusu da gider). Kod commit'ine kayıt ve iz girmez; belge her türle gider.
3. **Mesaj.** Başlık `tür(kapsam): özet`, Türkçe, kısa. Türler: `feat`, `fix`, `test`, `docs`, `refactor`, `chore`, `perf`, `style`, `build`, `ci`, `prototype`, `revert`. Kapsam alan adıdır (`gorev`, `takvim`, `kalip`, `kapi` …). Gövde: neden, kanıt (kırmızı → yeşil), ilgili ADR ya da bilet. Kaçış: gövdede `Karma: <neden>` satırı karışım reddini uyarıya çevirir.
4. **Kanca.** `scripts/git-hooks/commit-msg` yukarıdaki iki reddi (kod + kayıt/iz, başlık) uygular; birleşim ve revert muaftır; 400 satırı aşan kod değişikliğinde uyarır, reddetmez.
5. **Oturum ve iş.** İş kendi dalında yürür; Fatih `main`'e birleştirir. Logbook, `CURRENT.md` ve düzeltme defteri işin sonunda ayrı bir `docs(kayit): …` commit'idir.
6. **Alt ajan** yalnız kendi dalına bu kurala göre commit atar; `main`'e commit, birleştirme ve push yapmaz.
7. **Geri alma.** Önce kuru deneme: `bun scripts/commit-birimi.ts geri-al <sha>`. "temiz" ise verdiği komut (`git revert <sha>`, birleşimde `-m 1`); "ileri düzelt" ise sonraki commit'ler o satırların üstüne kurmuştur, araç onları listeler ve düzeltme yeni commit olur. Geçmiş silinmez; `--force` yok (ADR-0003).

## Prerequisites

Bun. Kanca klon başına etkinleştirilir (Fatih'in kararı, ADR-0048 madde 4): `git config core.hooksPath scripts/git-hooks`.

## Target environment

Yalnız yerel git deposu; ağ ve veritabanı yok.

## Dry run

Betik hiçbir dosyayı değiştirmez. Bir aralığı denetlemek: `bun scripts/commit-birimi.ts aralik main..HEAD` (her commit için `tamam` ya da `RED` ve nedeni).

## Execution

- Commit öncesi kendi kendine: `git commit -- <yollar>`; kanca açıksa denetim otomatik.
- İş bitince dalı denetle: `bun scripts/commit-birimi.ts aralik main..HEAD` → çıkış 0.
- Geri alma: yukarıdaki madde 7.

## Verification

| Çıkış | Anlamı |
|---|---|
| 0 | Bütün commit'ler kurala uygun (uyarı olabilir) |
| 1 | En az bir RED; satırı ve nedeni yazar |
| 2 | `geri-al`: ileri düzelt; ya da kullanım hatası |

Temel çizgi (2026-12-10, `--since=2026-11-26`, 730 birleşim dışı commit): 16 RED (11 kod + kayıt, 5 başlık), 61 büyük commit uyarısı. Ölçüm `docs/istisare/2026-12-10-ajan-sistemi/olcum.md`.

## Rollback

Kancayı kapamak: `git config --unset core.hooksPath`. Betik bir şey yazmaz.

## Secret handling

Betik yalnız dosya yollarını, satır sayılarını ve commit başlıklarını okur; dosya içeriği yazdırmaz.

## Stop conditions

- Kanca meşru bir commit'i reddediyorsa kuralı `Karma:` ile atlatıp sürdürme alışkanlığı yapılmaz: tür tablosu (`scripts/commit-birimi.ts`, test `src/test/commit-birimi.test.ts`) önce kırmızı testle düzeltilir.
