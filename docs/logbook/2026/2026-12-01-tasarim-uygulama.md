# 2026-12-01 — Tasarım uygulaması: üç hat, birleştirme, E1, E2, Z ölçümü (gün oturumu)

## Context

Gece oturumu F00–D2a'yı bitirip main'e birleştirdi (`2026-12-01-tasarim-uygulama-gece.md`). Fatih "daha hızlı bitir" dedi; kalan D fazları üç paralel hatta yürütüldü (`docs/superpowers/plans/2026-12-01-hizli-plan.md`), sonra E1, E2 ve bu kapanış (Z).

## Objectives

- D2b–D14'ü hat başına ayrı worktree'de bitirip dala birleştirmek.
- E1 (hareket) ve E2 (kod sağlamlaştırma) fazlarını seri yürütmek.
- Z: bütün rotalar × 7 hesap × iki genişlik son ölçüm, spec §1 ölçüsü, belgeler.

## Starting state

Dal `claude/tasarim-yonu-0ddfb0`, main'de F00–D2a (`f1e5df2`, geri dönüş etiketi `pre-tasarim-2026-12-01`). Testler 122 dosya / 1723.

## Work completed

- Hat 1 (görev akışı): D2b, D3, D4, D9, D14. Hat 2 (takvim ve puan): D5a, D5b, D6, D7. Hat 3 (diğer ekranlar): D8, D10, D11, D12, D13. Üç hat dala `--no-ff` birleştirildi (`d6e5c88`, `34669b2`, `9a3d7b2`), hat 1 gözden geçirme düzeltmeleri `ac700a2`.
- E1: Onaylar'da karar verilen satır solarak kapanır, alttakiler boşluğu doldurur; hareket azaltmada yalnız 150 ms solma.
- E2: K26 (Takvim geçersiz tarih, Dekan için sınavın kendi bölümündeki gözetmenler), K27 (e-posta günlüğü yalnız alıcı sayısı ve konu), K13 (`reactStrictMode`, `noImplicitAny`), K28 (`turbopack.root`).
- Z: son ekran koşusu, spec §1 ölçüleri, bu kayıt, `CURRENT.md` ve `INDEX.md`.

## Why these choices were made

Hatlar dosya çakışmasına göre bölündü; ortak dosyalar (changelog, metin sabitleri) birleştirmede tek elden yazıldı. Veri yazan fazlar (D4, D9, D11) ayrı gözden geçirme aldı. E3a–E3d ve D4u bilerek ertelendi (hızlı plan §4, karar 11).

## How it was implemented

Uygulayıcı ajanlar önce test, sonra kod; her faz yeşil çizgi + gözden geçirme + faz kaydı satırı (spec §6). Z ölçümü iki dev sunucu değil tek sunucuda (`bunx next dev --webpack -p 3000`, staging verisi), iki `ekran.mjs` işlemi paralel (GMİM hesapları + Dekan, DUİM hesapları). Dinamik rotalar için staging demo kayıtları: görev, sınav, duyuru, kişi (bölüm başına bir).

## Verification and evidence

- Yeşil çizgi (Z sonunda): `bun run test` 130 dosya / 1919 test geçti; `bun run typecheck` çıkış 0; `bun run lint` uyarısız; `bun run build` `✓ Compiled successfully`; `bun run docs:check` 0 hata.
- Ekran koşusu `local-artifacts/olcum/Z/olcum.json` (gitignored): 280 satır = 20 rota × 7 hesap × 2 genişlik (GMİM user/admin/baskan, Dekan, DUİM user/admin/baskan). Hepsinde yatay taşma 0 px; 390'da en küçük hedef ≥ 44 px; axe ihlali yalnız 4 satırda (aşağıda); konsol hatası yalnız 4 satırda (aşağıda).
- Sınırı aşanlar: Gelen kutusu (`/dashboard`) ana alanda 6 yazı boyutu (sınır 5), bütün hesaplarda; `/tasks` Ar.Gör'de 3 durum etiketi (sınır 2); `/points/<kişi>` yöneticide 4 durum etiketi; `/parcalar` (tasarım parçaları sayfası, ürün ekranı değil) 7 boyut, 4 ana düğme.
- Beklenen yönlendirmeler: Ar.Gör yönetim ekranlarına ve `/people`'a girince `/tasks`'a döner; `/more` bilgisayarda `/dashboard`'a gider; Temsilci/Başkan/Dekan `/tasks/<id>/reddet` yoluna girince (görev onlara atanmadığı için) kayda döner.
- Başka bir kişinin görevini açan Ar.Gör "Görev bulunamadı" görür (beklenen; konsolda 2 kaynak hatası 404'ten). Bu not-found ekranında `/reddet` rotasında axe `page-has-heading-one` ihlali var (başlık h1 değil).
- `gelen-akis.mjs` (salt okunur, `--hazirla` ve `--kabul` yok): açık oturum yolu `taps: 1`, girişe düşmedi, kayıt adresi doğru; kapalı oturum yolu girişe gitti, `next` korundu, girişten sonra aynı kayıt açıldı. Görevde "Nerede" satırı yok (sınava bağlı olmayan görev). Kabul yazımı denenmedi (staging verisi değişmesin).
- Detektörler (spec 3.2 b-6, `pre-tasarim-2026-12-01` etiketinden bu yana değişen 93 dosya): impeccable `[]`; sloplint 3 FAIL hepsi `src/components/ui/sidebar.tsx` (`transition-[width]`; bu dosya yalnız 1 satır değişmiş, E4 silme listesinde olabilir), 2 WARN (düz tırnak).

## Data, security, and environment impact

Yalnız staging okundu (ekran koşusu, `gelen-akis.mjs`); hiçbir kayıt kabul/ret/onay edilmedi. Production'a dokunulmadı, şema ve bağımlılık değişmedi, sır yazılmadı.

## Commits and deployments

Dal `claude/tasarim-yonu-0ddfb0`; main'de yalnız `f1e5df2` (F00–D2a). Bu dal main'e henüz birleştirilmedi, push yapılmadı (Z oturumu yalnız commit). Canlı yayın: `f1e5df2` için Vercel "Deployment rate limited" dedi; canlı site hâlâ eski görünümde.

## Decisions created or superseded

Yeni ADR yok. Spec §5 karar 18–21 ve Puan Tablosu özet kutularının kaldırılması (D7) Fatih'i bekliyor.

## Remaining work and explicit blockers

- Canlı yayın Vercel hız sınırı kalkınca (en erken 2026-12-02 04:35 UTC) Redeploy ya da main'e sonraki push ile; sahibi yusuta2000.
- Ana checkout'ta (`~/Desktop/gmim-system`, main) push edilmemiş bir docs commit'i var: `d8b6417` ("record 2026-11-30 visibility release in CURRENT and logbook").
- Fatih kararları: spec §5 karar 18 (duyuruda okunmamış), 19 (telafi listesinde seçim), 20 (`FIX_PLAN_EMAILS`), 21 (Temsilcinin başka Temsilciyi Ar.Gör'e indirmesi); D7'de Puan Tablosu özet kutularının kaldırılması.
- Repo sahibinin Vercel işleri: production'a `FIX_PLAN_EMAILS`; staging'e `PORTAL_URL = https://itudfportal-staging.vercel.app`.
- E3a–E3d (bütün uçları ortak sarmalayıcıya alma) ertelendi. E4 (silme listesi; Fatih onayı gerekir). E1-kalan: yardım ve parola pencereleri eski Dialog'ta. D4u (sunucuda geri al) karar 11'e bağlı, yapılmadı.
- E-posta hata günlüğü ham hata nesnesini yazıyor; alıcı adresi taşıyabilir (K27 yalnız başarılı gönderim günlüğünü kapattı).
- Ölçüm bulguları (yukarıda): Gelen kutusu 6 yazı boyutu, `/tasks` ve `/points/<kişi>` etiket sayısı, `/reddet` not-found h1, `sidebar.tsx` geçiş kuralı.

## Instructions for the next session

Önce spec §5 ve §6'yı oku. Canlıya geçmeden önce `git fetch`, tam yeşil çizgi, `--no-ff` birleştirme ve yeni geri dönüş etiketi (devir notu §4). Staging'e `gelen-akis.mjs --kabul` yalnız Fatih isterse. Ana checkout'taki `d8b6417` main'e gitmeden birleştirmede çakışma çıkabilir (`CURRENT.md`).

## Addenda

Yok.

## Ek: Fatih kararları ve main'e taşıma (2026-12-01)

- Fatih "öneriler ok" dedi: spec §5 karar 18–21 önerildiği gibi kabul; Puan Tablosu özet kutuları kaldırılmış kalır.
- Karar 21 uygulandı (ADR-0002 madde 9): Temsilci başka Temsilciyi indiremez. Önce kırmızı test (matris 200≠403, menü), sonra uç ve menü; eski davranışı sabitleyen karakterizasyon testi yeni kurala çevrildi.
