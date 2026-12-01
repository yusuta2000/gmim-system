# Hızlı plan: kalan fazları üç paralel hatta bitirmek (2026-12-01)

Devir notu §3'teki önerinin somut hâli. Ajan sözleşmesidir; Fatih'e giden kısa metin sohbette.

## 1. İstenen ve önerim

İstenen: kalan 21 fazı daha hızlı bitirmek (seri 10–14 saat uzun). Öneri: D fazlarını dosya çakışmasına göre üç hatta böl, her hattı ayrı worktree'de bir ajan sırayla yürütsün; ana oturum gözden geçirmeyi ve birleştirmeyi yapsın. Alanın en iyisinin ekleyeceği: ortak dosyaları (changelog, metin sabitleri, kayıt bağlantıları) hatlardan çekip birleştirmede tek elden yazmak; her hatta ayrı dev sunucu portu; staging'de hatların birbirinin verisini bozmaması için hat başına ayrı kayıt kümesi.

## 2. Tür

Yükseklik: sonuç (tasarımın bütün ekranlarda canlıda olması) peşindeyiz; insanı her fazdan çıkarıp yalnız hat sonunda ve veri yazan ekranlarda Fatih'e/ana oturuma bırakıyoruz.

## 3. Çıta

Trunk-based geliştirmede kısa ömürlü dallar + merge kuyruğu (GitHub merge queue): her dal tek başına yeşil, birleşim sonrası tam test. Bizim farkımız: birleştirmeden önce her hat kendi rotalarını iki genişlikte ölçer (devir notu §4 döngüsü), birleşim sonrası tam test + build + `docs:check`.

## 4. Hatlar

| Hat | Fazlar | Model | Dokunduğu ana dosyalar |
|---|---|---|---|
| 1 Görev akışı | D2b → D3 → D4 → D9 → D14 | Opus, orta | `api/tasks/[id]`, `task-record.tsx`, `tasks-screen.tsx`, `task-form.tsx`, `approvals-screen.tsx`, `task-service.ts`, `rank.ts`, `people-screen.tsx`, `remove-assistant`, `portal-client.tsx`, `page.tsx` |
| 2 Takvim ve puan | D5a → D5b → D6 → D7 | Opus, orta | `design-system/month-grid.tsx`, `calendar/*`, `calendar/exams/[id]`, `points-screen.tsx`, `points/[id]` |
| 3 Diğer ekranlar | D8 → D10 → D11 → D12 → D13 | Sonnet, orta | `announcements/*`, `portal-toolbar.tsx`, `account-screen.tsx`, `page-help*`, `management/{periods,categories,import,absence}`, `api/categories`, `reports/*` |

Birleşimden sonra seri (ana dal üstünde): E1 (Opus) → E2 (Sonnet) → Z (Sonnet). E3a–E3d sonraya (devir notu). E4 yalnız liste üretir; silme Fatih onayıyla (karar 7). D4u yapılmaz (karar 11).

Ortak dosya kuralı: hatlar `src/features/reports/changelog.ts`'ye yazmaz; değişiklik metnini kendi faz kaydı notuna koyar, ana oturum birleştirmede tek kayıt yazar. `src/lib/record-links.ts` (D5b, D7, D8) ve `src/test/copy.ts`, `design-system/index.ts`: yalnız ekleme; çakışmayı ana oturum çözer. Faz kaydı satırları (`faz-kaydi-ekle.py`) hat dalında yazılır; birleştirmede üç blok yan yana gelir.

Dev sunucusu portları: hat 1 → 3001, hat 2 → 3002, hat 3 → 3003 (`bunx next dev --webpack -p <port>`). Ölçüm araçları `http://localhost:<port>` alır.

Staging verisi: hatlar yalnız kendi ekranının kayıtlarında kabul/ret/onay dener; toplu tohum (`seed-staging-demo.ts --commit`) yalnız ana oturumda, hatlar çalışmıyorken.

## 5. Ekip ve gerilim

- Sürüm mühendisi: paralellik birleştirme maliyeti doğurur; üç hat bir seri hattan hızlıdır ancak ortak dosya kuralı tutarsa.
- Güvenlik gözden geçireni: D4, D9, D11 veri yazar; hat sonu toplu gözden geçirme bunları kaçırabilir → bu üç faz ayrı Sonnet gözden geçirmesi alır.
- Tasarım denetçisi: üç ajan aynı token ve parçaları farklı yorumlayabilir → E1 öncesi ana oturum üç hattın ekran görüntülerini yan yana inceler.

Hasım sorusu, "başarısız oldu, neden?": (a) staging'de iki hat aynı görevi kabul/ret edip birbirinin ölçümünü bozdu; (b) birleştirmede `calendar-screen` ya da `record-links` çakışması yanlış çözüldü, test yeşil kaldı ama bağlantı kırıldı; (c) bir hat dev sunucusunu kapatmadı. Önlem: (a) kayıt kümesi ayrımı, (b) birleşim sonrası `gelen-akis.mjs` ve kayıt bağlantısı testleri, (c) hat brifinde "kapat" adımı ve ana oturum `lsof -i :3001-3003` kontrolü.

## 6. Ham madde ve doğrulanan iddialar

- Kalan fazların dosya listesi: spec §4 (D2b–D14, E1, E2). Ortak dosya taraması: `record-links` D5b, D7, D8; `calendar-screen` D5b, D6, E2; `changelog` D13 (spec satırları, 2026-12-01 grep).
- Canlı yayın hâlâ bekliyor: `gh api .../commits/f1e5df2/statuses` → iki proje "Deployment rate limited — retry in 24 hours." (2026-12-01T04:35Z). Sınır ~2026-12-02 04:35Z'de kalkar.
- Dal `origin` ile eşit (`git status -sb`), çalışma ağacı temiz.

## 7. Yeni bilgi hipotezi

Tahmin: üç hat toplam ~5 saatte biter (en uzun hat 1: 5 faz); birleştirmede 2–4 çakışma, hepsi ekleme türü; birleşim sonrası test sayısı 1723 → ~1950.

## 8. Tasarım (adımlar)

1. Üç hat ajanı arka planda, `isolation: worktree`, bu dalın ucundan. Brif: `brif-uygulayici.md` + bu dosya §4 + hat satırı. Bitti: her ajan faz başına yeşil test + commit + faz kaydı satırı.
2. D4, D9, D11: hat oturumu fazı bitirir bitirmez kendi Sonnet (orta efor) gözden geçireni çalıştırır, bulguları kapatır. Hat bittikçe ana oturum bütün hat farkı için bir Sonnet gözden geçiren çalıştırır (`brif-gozden-geciren.md`, BASE = bu dalın ucu, HEAD = hat ucu); bulgular hat oturumuna `SendMessage`.
3. Birleştirme: hat dalları sırayla bu dala `--no-ff`; ardından `bun run test`, typecheck, lint, `bun run build`, `docs:check`; changelog kaydı.
4. E1 → E2 → Z seri.
5. main'e taşıma yalnız Fatih "taşı" deyince (devir notu §4 push kuralı).

## 9. Ölçü

Hakem: `bun run test` + `bun run build` + break-ui taşma 0 + ana oturumun ekran görüntüsü incelemesi. Hedef: üç hat 6 saat içinde birleşmiş, kırmızı test 0.

## 10. Önerdiğim kararlar (Fatih)

- Üç hat paralel başlasın (öneri: evet).

## 11. Çerçeve dışı

- Ana checkout (`~/Desktop/gmim-system`, main) `origin/main`'in 146 commit gerisinde ve 1 önünde; bu iş worktree'de yürüdüğü için dokunulmadı.
- Staging `PORTAL_URL` ve canlı Redeploy repo sahibinin Vercel işi.
