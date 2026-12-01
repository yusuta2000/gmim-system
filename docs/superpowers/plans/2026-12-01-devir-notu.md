# Devir notu: tasarımın uygulanması ve kod iyileştirme (2026-12-01)

Bu not, işi başka bir hesapta ya da oturumda kaldığı yerden sürdürmek içindir. Önce bunu, sonra spec'i oku.

## 1. Durum (2026-12-01 sabahı)

- **Dal:** `claude/tasarim-yonu-0ddfb0` (worktree `.claude/worktrees/tasarim-yonu-0ddfb0`). Son commit bu notun commit'i; dal ile `origin` eşit.
- **main:** F00–D2a birleştirildi: `f1e5df2` (`--no-ff` birleştirme). Geri dönüş etiketi: `pre-tasarim-2026-12-01` (= birleştirmeden önceki main `548a1c3`). Geri almak: `git revert -m 1 f1e5df2` + Vercel Instant Rollback.
- **Canlı yayın bekliyor:** Vercel `f1e5df2` için "Deployment rate limited — retry in 24 hours" dedi (gece her küçük push iki projede build başlattı). Canlı site hâlâ eski görünüm. Sınır kalkınca: repo sahibi Vercel'de `my-project` son deployment'ı "Redeploy" eder ya da bu daldan main'e bir sonraki push yayını tetikler.
- **Dalda olup main'de olmayan:** `vercel.json` (`claude/**` dalları otomatik yayın üretmez), karar 3 kaydı, bu not ve brifler. Bir sonraki main birleştirmesiyle gider.
- **Testler:** 255 → 1723 (122 dosya). Typecheck, lint, temiz build, `docs:check` yeşil (main birleştirmesi öncesi doğrulandı).
- **Çalışan iş yok.** Port 3000 boş, Chrome for Testing kapalı.

## 2. Biten fazlar

Ayrıntı ve commit'ler: spec §6 "Faz kaydı" (`docs/superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md`).

F00, A1, A2a, A2b, B2a, B2b, A3, A4, A5, A6, B1, B3, C1, C2, C3, C4a, C4b, C5a, C5b, C6, D1, D2a (22 faz).

Öne çıkanlar: e-postadan göreve 2 dokunuş (oturumsuz yol dahil); Gelen kutusu tek odak kartı; görev kaydı tek ızgara; tasarım sistemi parçaları `src/components/design-system/`; rol × uç × bölüm testleri (okuma ve yazma); canlıdaki hatalar (şifre değiştirme hiç çalışmıyordu, bildirimler görünmüyordu, ana sayfa sırası tersti, listeler yenilenmiyordu); güvenlik açıkları (Temsilci'nin Dekan şifresini sıfırlaması, sahte [SINAV] notuyla kayıt silme, açık yönlendirme) kapandı.

## 3. Kalan fazlar (21)

D2b, D3, D4, D5a, D5b, D6, D7, D8, D9, D10, D11, D12, D13, D14, E1, E2, E3a–E3d, E4, Z. D4u (sunucuda geri al) karar 11'e bağlı, yapılmadı.

Fatih'in son isteği: **daha hızlı bitir** (10–14 saat uzun). Önerilen hızlı plan (Fatih henüz "başla" demedi):
1. Kalan ekranları 3 gruba böl, 3 ajanı ayrı worktree'lerde paralel çalıştır, sonra birleştir (ekranlar farklı dosyalarda; ortak dosya çakışmaları: `changelog.ts`, `src/test/copy.ts`, `nav-config.ts`).
2. Gözden geçirme grup başına bir kez; veri yazan ekranlarda (D4 Onaylar, D9 Personel, D11 dönem/barem) ayrı gözden geçirme kalır.
3. E3 (bütün uçları ortak sarmalayıcıya alma) sonraya.

## 4. Döngü (her faz)

- Uygulayıcı brifi: `docs/superpowers/plans/tasarim-uygulama/brif-uygulayici.md` (ajana "Your phase: **<FAZ>**" + bu dosyayı oku). Gözden geçiren: `brif-gozden-geciren.md` (BASE ve HEAD ver).
- Modeller: Opus orta efor (tasarım ağır/riskli), Sonnet orta efor (mekanik, gözden geçirme). Fable/Astra izinsiz kullanılmaz.
- Sıra: uygulayıcı (önce test) → yeşil çizgi → commit → gözden geçiren → bulgular uygulayıcıya `SendMessage` → faz kaydı satırı (`python3 docs/superpowers/plans/tasarim-uygulama/faz-kaydi-ekle.py "| <FAZ> | ... |"`) → commit.
- **Push:** dala toplu, günde bir iki kez (her commit'te değil). main'e yalnız Fatih "taşı/push et" deyince: önce `git fetch`, tam test+typecheck+lint+temiz build, sonra `--no-ff` birleştirme + yeni geri dönüş etiketi, sonra push ve Vercel durumu (`gh api repos/yusuta2000/gmim-system/commits/<sha>/statuses`).

## 5. Bilinen tuzaklar

- **Turbopack eski CSS:** ekran kontrolünde dev sunucuyu `bunx next dev --webpack -p 3000` ile aç; sunulan CSS'te son kuralın olduğunu doğrula.
- **Bekleme döngüleri:** `until ! pgrep -f "olcum-araclari/ekran.mjs"` kendi komut satırını eşleyip hiç bitmiyor. Arka plan bitişini bildirimle bekle; böyle döngü kurma.
- **Staging:** veri yazmadan önce spec §3.2'deki boole staging kontrolü `true` vermeli. Production'a test verisi yok.
- **Ölçüm araçları:** `local-artifacts/olcum-araclari/` (gitignored, yerel). Yeni makinede spec §3.2 (b) adım 1 ile kur; kök `package.json`'a dokunma.
- **Tuval biçim belgesi** yalnız eski oturumun geçici klasöründe; kalan fazlar için gerekmez (görsel gerçek `docs/design/tuval/` ve `docs/design/screens/tuval/`).

## 6. Kararlar

| # | Konu | Durum |
|---|---|---|
| 1 | main'e birleştirme | F00–D2a birleştirildi (Fatih "main'e taşı push et") |
| 3 | Bölge taşıma | Taşınmaz, olduğu gibi kalır (Fatih) |
| 17 | Parola sıfırlama / pasif yapma yalnız alt rütbeye | Fatih onayladı |
| — | Staging `PORTAL_URL` | Fatih "ok"; Vercel paneli gerekir (repo sahibi): itudfportal-staging → Environment Variables → `PORTAL_URL = https://itudfportal-staging.vercel.app` |
| — | `claude/**` dallarında otomatik yayın kapalı | Fatih "ok"; `vercel.json` dalda |

Açık kararlar ve gece varsayılanları: spec §5.

## 7. Okuma sırası

1. Bu not. 2. `AGENTS.md`. 3. Spec §2, §3, §5, §6 ve sıradaki fazın bölümü. 4. `docs/design/prototip-brifi.md` §9 (görsel kurallar, K1–K8). 5. `docs/design/2026-12-01-kod-denetimi.md` (K-id'ler).
