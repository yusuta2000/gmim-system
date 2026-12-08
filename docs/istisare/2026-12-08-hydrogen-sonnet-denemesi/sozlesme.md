# Hydrogen medium ile Sonnet medium: bizim biletlerde karşılaştırma — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-08 · İsteyen: Fatih · Tür: iş (ölçüm)

## 1. İstenen ve önerim

İstenen: Gemini 4 Hydrogen (medium) ile Claude Sonnet 5.5 (medium) bizim işleyişimizde (runbook `docs/runbooks/t3-gemini-kosusu.md`) karşılaştırılsın.

Önerim: yeni sahte iş değil, **bitmiş biletleri yeniden oynatmak**. Takvim uyumundan üç bilet (06 küçük, 09 küçük, 03 orta), biletin başladığı commit'ten açılan ayrı worktree'lerde, iki modele aynı runbook brifiyle verilir. Doğru cevap elimizde: Gemini'nin o biletteki gerçek commit'i ve testleri. Koşu T3 workflow'uyla yürür; böylece workflow da gerçek işte denenmiş olur.

## 2. Tür

Derinlik (ölçüm doğru olsun) + yükseklik (deneme workflow'u sonraki koşuların iskeleti olur).

## 3. Çıta

- SWE-bench yöntemi: gerçek depo, gerçek görev, gizli kabul testleri (FAIL_TO_PASS) ile puanlama.
- Terminal-Bench: ajan terminalde iş bitirir, makine doğrular.
- Aşacağımız yer: genel benchmark değil, bizim kurallarımız (metin tablosu harfiyen, kalıp kataloğu, skill kanıtı, dosya sınırı) puanlanır; nesnel ölçü (makine kapısı, gizli testler) hakemden bağımsız, hakem kör.

## 4. Ekip ve gerilim

- Ölçüm bilimcisi: tek tekrar gürültülüdür; LLM çıktısı koşudan koşuya değişir. İtiraz: 6 koşu az. Yanıt: ilk tur 6 koşu; fark küçükse aynı düzenekle ikinci tur.
- Kod inceleyici: gizli testler Gemini'nin yazdığı testler; uygulama adına bağlı olabilir (prop adı, yardımcı fonksiyon). Yanıt: gizli test kırmızıysa hakem nedenini sınıflar: davranış eksik mi, yalnız ad farkı mı.
- Hakem yanlılığı: hakem Claude (Fatih 2026-12-08: "kör hakem Codex değil, sen kontrol edeceksin"); Claude, Sonnet'le aynı üreticiden. Yanıt: farklar bir betikle A/B diye rastgele etiketlenir, model adı gizlenir; Claude puanları `hakem.md`'ye yazıp commit'ledikten sonra eşleşme açılır. Nesnel kısım (makine kapısı, gizli testler) hakemden bağımsız.
- Hasım: "Deneme başarısız oldu, neden?" → (a) worktree'de `node_modules`, `.agents/skills`, bilet dosyası yok, ajanlar kurulumla boğuldu; (b) bilet dosyası bugünkü hâliyle verildi, "Karar notu"lar ve işaretli kutular cevabı sızdırdı; (c) iki model farklı ortamda koştu. Önlem: hazırlık adımı bilet dosyalarının temiz kopyasını (Comments yok, kutular boş) worktree dışına yazar; skill'ler ana kopyanın mutlak yolundan okunur; `bun install --frozen-lockfile` brifte; ikisi de T3 workflow içinden, aynı brif, aynı süre sınırı.

## 5. Ham madde ve doğrulanan iddialar

- Bilet tabanları: 03 `743977a`, 06 `75820c5`, 09 `c409885` (`git rev-parse <ilk-commit>^`).
- Gizli testler: 03 `month-grid.test.tsx`, `roster-grid.test.tsx`; 06 `roster-grid.test.tsx`, `department-calendar-face.test.tsx`; 09 `calendar-screen.characterization.test.tsx`.
- T3 sağlayıcıları: `antigravity`, `claudeAgent` (`~/.t3/userdata/settings.json`). Claude seçeneği `effort=<düzey>` (`t3 thread start --help`); Gemini `thought_level` (t3-code.md).
- Workflow çalışıyor: `deneme-iki-bilet` bilet-01 ve kontrol-01 tamam (15:09).
- Bildiğim: Google kartı Hydrogen'i Sonnet 5.5 ile kıyaslıyor; Terminal-Bench 4.1 Hydrogen 57.0, Sonnet 63.9 (`docs/agents/t3-code.md`).

## 6. Yeni bilgi hipotezi (sonuçtan önce)

- 06 ve 09'da ikisi de makine kapısını geçer; fark kalite puanında küçük (≤ 1 puan / 5).
- 03'te (orta, 3 dosya, ortak parça) Hydrogen'in gizli test ya da kural ihlali Sonnet'ten fazla olur.
- Hydrogen daha hızlı biter (süre ≤ Sonnet'in %70'i).
Bu doğru çıkarsa runbook'taki küçük bilet kuralı doğrulanır; yanlış çıkarsa kural değişir.

## 7. Tasarım

1. Hazırlık (Claude): temiz bilet kopyaları `.scratch/model-denemesi/biletler/`; workflow dosyası `~/.t3/workflows/model-denemesi.ts`. Bitti: `t3 workflow list` yükleme hatası yok.
2. Koşu (workflow): her (bilet, model) için `agent` adımı, `workspace: worktree`, `baseRef` = bilet tabanı, `timeout: 60 minutes`; eşzamanlılık 2. Ardından kod adımı: worktree'de `bun run typecheck`, `lint`, ilgili testler; sonra gizli testler orijinal commit'ten kopyalanıp çalışır. Bitti: 6 sonuç satırı.
3. Hakem (Claude, kör): her bilet için iki fark A/B; ölçüt listesi (kod-inceleme standardı `docs/agents/code-review.md`, metin tablosu, kalıp, dosya sınırı) ile 1–5 puan ve bulgu. Bitti: `hakem.md`.
4. Rapor: tablo (makine kapısı, gizli test, hakem puanı, süre, karar notu, kapsam dışı dosya) + hipotezle karşılaştırma → `docs/istisare/2026-12-08-hydrogen-sonnet-denemesi/sonuc.md`. Runbook'taki model tablosu sonuca göre önerilir.

## 8. Ölçü

- Hakemler: makine (tsc, lint, vitest), gizli testler, Claude kör inceleme (puan eşleşme açılmadan kayda geçer).
- Hedef: her model için 3/3 bilette makine kapısı; karar ölçütü "Hydrogen 03'te Sonnet'ten 1 puandan fazla geride mi".

## 9. Önerdiğim kararlar

- Kapsam: 3 bilet × 2 model × 1 tur; fark belirsizse ikinci tur. Öneri: evet.
- Hakem Claude (Fatih'in kararı, 2026-12-08).

## 10. Çerçeve dışı

- Neon/Opus karşılaştırması.
- Worktree'ler deneme sonunda silinir (Fatih onayıyla); hiçbir şey e5-takvim'e ya da main'e girmez.
