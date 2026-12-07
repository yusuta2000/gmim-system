# Alt ajan brifi

Ana oturum bir bileti alt ajana verirken brifi bu şablonla yazar. Brif işaret eder, tekrar yazmaz: işin kendisi bilette, kuralı spec ve DESIGN.md'de durur. İlk hâli E3.6'nın ortak brifidir (`.scratch/e3-6-tasarim-duzeni/brif-ortak.md`).

## Şablon

```markdown
<NN> numaralı bileti uygula: `<bilet mutlak yolu>`.

- Model ve efor: <model>, <efor>. Alt ajan açılmadan Fatih'e yazılır.
- Spec: `docs/specs/<tarih>-<is>.md`, <bölüm>.
- Kalıp: DESIGN.md "Kalıp kataloğu" satırı `<kimlik>`; parçalar `<Parça>`. Parça yetmiyorsa dur ve raporla; parçaya kip ekleme.
- Entegrasyon dalı: `<dal>` (<birleşmiş biletler>).
- Kanıt: biletin "Kanıt" bölümü; ekran işinde kanıt kapısının beş satırı (`docs/agents/issue-tracker.md`).
- Ortak kurallar ve rapor biçimi: `docs/agents/brif.md`, "Ortak kurallar" ve "Rapor".
- <yalnız bu bilete özgü kaynak ya da hazır parça; yoksa satır yok>
```

Bilet mutlak yolla verilir: `.scratch/` gitignored, worktree'de yoktur. Kalıp satırı ekran işi değilse "—" olur.

## Ortak kurallar

1. Worktree'nin entegrasyon dalının ucunda olduğunu doğrula (`git merge-base --is-ancestor <dal> HEAD`); değilse ve henüz commit'in yoksa `git reset --hard <dal>`.
2. `node_modules` yoksa `bun install`. Tarayıcı ya da dev sunucusu gerekiyorsa `.env.local` ve `local-e2e-credentials.json` ana checkout'tan `cp` ile kopyalanır, içerikleri yazdırılmaz. Dev sunucusu 3000 dışı portta (`bunx next dev -p 30NN`), iş bitince kapanır.
3. Bilet dosyası ana checkout'tadır: durum ve kanıt notunu ana oturum yazar, alt ajan bilete dokunmaz.
4. Biletin "Skill sırası"ndaki her skill Skill aracıyla, sırasıyla çağrılır. Kod ya da test değişiyorsa `tdd` de çağrılır: önce kırmızı, çıktısı gösterilir.
5. Yalnız biletin işi. Şema, production, push ve yeni bağımlılık yok; gerekirse dur ve raporla.
6. Her mantıklı adım ayrı commit; Türkçe, kısa, bilet numarasıyla.
7. Kullanıcıya görünen değişiklikte `src/features/reports/changelog.ts` en üstüne kayıt; belge eklendiyse `docs/INDEX.md`.
8. Bitirmeden: `bun run test` (tamamı); kod değiştiyse `bun run typecheck` ve `bun run lint`; her zaman `bun run docs:check` → 0 hata. Ekran işinde kanıt kapısının kalan satırları (envanter, ekran görüntüleri, skill listesi).
9. Son: entegrasyon dalını kendi dalına birleştir (`git merge <dal>`), testleri yeniden koş.

## Rapor

En çok 25 satır:

- dal adı ve son commit;
- söz ve teslim: biletin her kutusu → kanıt (komut çıktısının özeti, dosya:satır);
- çağrılan skill'ler, sırasıyla;
- açık kalan ya da Fatih kararı gereken şey.

## Örnek: E4'ün ilk ekran işi

Bilet `issue-tracker.md`'deki örnektir. Şablondan üretilmiş brif taslağı:

```markdown
01 numaralı bileti uygula: `/Users/fatih/Desktop/gmim-system/.scratch/e4-gorevler/issues/01-gorev-kaydi-tam-sayfa.md`.

- Model ve efor: Opus, orta. Alt ajan açılmadan Fatih'e yazılır.
- Spec: `docs/specs/<tarih>-e4-gorevler.md` (yazılacak); ADR-0029 madde 2 ve 9.
- Kalıp: DESIGN.md "Kalıp kataloğu" satırı `tam-sayfa-kayit`, kayıttan kayda `kayit-yigini`; parçalar `RecordContainer mode="page"`, `RecordStackStep`, `BackLink`. Parça yetmiyorsa dur ve raporla; parçaya kip ekleme.
- Entegrasyon dalı: `e4-gorevler` (henüz birleşen bilet yok).
- Kanıt: biletin "Kanıt" bölümü; ekran işinde kanıt kapısının beş satırı (`docs/agents/issue-tracker.md`).
- Ortak kurallar ve rapor biçimi: `docs/agents/brif.md`, "Ortak kurallar" ve "Rapor".
- Manifesto `src/test/kalip-manifestosu.ts` `/tasks` satırı; katalogdaki Peek istisnası aynı commit'te değişir (ADR-0033 madde 5).
```
