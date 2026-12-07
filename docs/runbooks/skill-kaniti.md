# Skill kanıtı

## Purpose

Bir işin her bileti için biletin "Skill sırası" satırını, o bileti uygulayan alt ajanın konuşma kaydında gerçekten çağrılan skill'lerle karşılaştırır; eksik ve fazla skill'i listeler (spec E3.6 K3, `docs/specs/2026-12-06-e3-6-tasarim-duzeni.md`). Biletin "bitti" kanıtının skill kısmı budur: eksik sütunu boş değilse bilet kapanmaz ya da eksik skill'in neden atlandığı bilet notuna yazılır.

Betikler `scripts/olcum/skill-kaniti/`: `skill.mjs` saf parçadır (kayıt çözme, "Skill sırası" okuma, karşılaştırma; test `src/test/skill-kaniti.test.ts`), `kanit.mjs` klasörleri okur ve tabloyu yazar.

Eşleme kuralları:

- Kayıt: `~/.claude/projects/<önek>*/<oturum>/subagents/*.jsonl`; önek ana checkout'un yolundan türetilir (`/` ve `.` yerine `-`, ör. `-Users-fatih-Desktop-gmim-system`), worktree'den çalışınca da aynıdır. Ana oturum kaydı okunmaz; ana oturumda uygulanan bilet `kayıt yok` görünür.
- Bilet ↔ kayıt: alt ajanın ilk kullanıcı iletisinde (istem) geçen `.scratch/<is>/issues/NN-….md` yolu. İstem birden çok bilet anıyorsa çağrılar her birine yazılır ve tablonun altına not düşülür; o biletlerin "Fazla" sütunu öbürünün skill'lerini de içerebilir. Bir bilet birden çok kayıtta geçiyorsa çağrılar birleşir.
- Skill: `Skill` aracının `input.skill` değeri; eklenti öneki atılır (`mattpocock-skills:tdd` → `tdd`). Beklenen: bilette `Skill sırası:` ile başlayan satırdaki ters tırnaklı adlar, parantez içi açıklama hariç. Karşılaştırma küme üzerindendir; sıra denetlenmez.

## Prerequisites

- Bilet klasörü ana checkout'ta (`.scratch/` gitignored; worktree'de yoksa mutlak yol verilir).
- Node; ek bağımlılık yok.

## Target environment

Yalnız yerel dosyalar okunur; ağ, veritabanı ve sunucu yoktur.

## Dry run

Betik yalnız okur; ayrı dry-run yoktur.

## Execution

```sh
node scripts/olcum/skill-kaniti/kanit.mjs /Users/fatih/Desktop/gmim-system/.scratch/<is>/issues [kayıt kökü]
```

Kayıt kökü varsayılanı `~/.claude/projects`.

## Verification

| Çıkış | Anlamı | Ne yapılır |
|---|---|---|
| 0 | Her biletin kaydı var, eksik skill yok | Tabloyu bilet kanıtına ekle |
| 1 | Eksik skill ya da `kayıt yok` | Eksik skill'i çağırarak işi tamamla ya da atlanma gerekçesini bilet notuna yaz; `kayıt yok` ana oturumda uygulanmış bilettir, skill'lerini elle doğrula |
| 2 | Bozuk kayıt satırı, istemsiz ya da asistan iletisiz kayıt, `Skill sırası:` satırı olmayan bilet ya da işe ait hiç kayıt yok | Hata dosya ve satırı söyler; kayıt biçimi değiştiyse `skill.mjs` önce bu biçimle kırmızı bir testle güncellenir |

### Temel çizgi (E3.5, 2026-12-07)

`e3-5-gezinme-denetimi`: 13 bilet, 13 alt ajan kaydı, çıkış 0.

| Bilet | Beklenen | Çağrılan | Eksik | Fazla |
|---|---|---|---|---|
| 01 | tdd, writing-for-agents | tdd, writing-for-agents | — | — |
| 02 | tdd, codebase-design, modern-web-guidance | tdd, codebase-design, modern-web-guidance | — | — |
| 03 | tdd, impeccable, ui-sdk, better-accessibility | tdd, impeccable, ui-sdk, better-accessibility | — | — |
| 04 | tdd, better-accessibility, better-writing | tdd, better-accessibility, better-writing | — | — |
| 05 | tdd, ui-sdk, better-accessibility, better-writing | tdd, ui-sdk, better-accessibility, better-writing | — | — |
| 06 | tdd, better-accessibility | tdd, better-accessibility | — | — |
| 07 | tdd, better-writing, better-accessibility | tdd, better-writing, better-accessibility | — | — |
| 08 | tdd, better-accessibility | tdd, better-accessibility | — | — |
| 09 | code-review, better-writing | tdd, code-review, better-writing | — | tdd |
| 10 | tdd, codebase-design, impeccable, better-accessibility | tdd, codebase-design, impeccable, better-accessibility | — | — |
| 11 | tdd, better-accessibility | tdd, better-accessibility | — | — |
| 12 | tdd, diagnosing-bugs | tdd, codebase-design, ui-sdk, better-accessibility, diagnosing-bugs | — | codebase-design, ui-sdk, better-accessibility |
| 13 | tdd, codebase-design, ui-sdk, better-accessibility | tdd, codebase-design, ui-sdk, better-accessibility, diagnosing-bugs | — | diagnosing-bugs |

Not: 12 + 13 tek alt ajan kaydında; ikisinin "Fazla" sütunu öbürünün skill'leridir.

## Rollback

Betik bir şey yazmaz; geri alınacak durum yoktur.

## Secret handling

Konuşma kayıtlarında sır olabilir. Betik yalnız bilet yolunu ve skill adını çıkarır; hata iletisi dosya adı ve satır numarası verir, satır içeriğini vermez. Kaydın içeriğini terminale, belgeye ya da teste kopyalama; test fixture'ı elle yazılır.

## Stop conditions

- Çıkış 2: biçim değişikliği anlaşılmadan betiği gevşetme; önce yeni biçimle kırmızı test.
- Tablo beklenmedik biçimde boşsa ya da kayıt sayısı bilet sayısından çok düşükse eşleme kuralını (istemdeki bilet yolu) gözden geçir.
