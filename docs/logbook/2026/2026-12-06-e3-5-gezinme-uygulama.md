# 2026-12-06 — E3.5 gezinme kuralının uygulanması ve kabul ölçümü (bilet 09)

## Context

E3.5 denetimi 42 geçişin 35'ini ölçtü, 24'ü kopuktu ([denetim kaydı](2026-12-06-e3-5-gezinme-denetimi.md)); kural [ADR-0029](../../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md), spec `docs/specs/2026-12-06-e3-5-gezinme-kurali.md`. Biletler 01–08, code-review düzeltmeleri ve onaylı yeniden düzenleme `e3-5-gezinme` dalında birleşti (`e2ce3d4`). Bu oturum bilet 09'u yürüttü: ön düzeltmeler, kabul ölçümü, belgeler.

## Objectives

- Yürüyüşte 0 kopuk geçiş; 9 ölçüt her rolde ve iki genişlikte; ölçülemeyen satırlar birim testte.
- Kural testinin izin listesi boş.
- Sıra yan kabında ve yığın kaplarında taşma 0 (320–1440 px, açık ve koyu).
- ADR-0029'un istediği belge göçü; silme önerisi Fatih'e (silinmez).

## Starting state

Dal `worktree-agent-aa32da8a7768464ca`, `e2ce3d4` üstünde; çalışma ağacı temiz. Entegrasyon ucunda gezinme yürüyüşü hiç tam koşulmamıştı (yeniden düzenleme notu). Yerel dev sunucusu staging verisiyle, port 3019.

## Work completed

**Ön düzeltmeler (her biri önce kırmızı test):**
- 1a Duyuru kayıt sayfası masaüstünde de tam sayfa (ADR-0029 madde 2 tablosu; Görevler'deki `7aa8c85` gibi). `7fead24`. Orkestratör sonradan bu maddeyi Fatih'e sordu (DESIGN.md'deki "Peek E4'e kadar kalır" ile çelişki); commit ayrı duruyor.
- 1b Dekan Hesap'ta bölüm değiştirince geri bağlantısı şimdiki bölümü taşır ve geçmişte geri gitmez, ekranı Hesap'ın yerine koyar (madde 7). `f128757`.
- 1c `useRecordLink` içindeki `besideOwn` dalı ölü: kanıt bilette "Silme önerisi" bölümünde; silinmedi.

**Kabul ölçümünde bulunan ve düzeltilen gerçek kopukluklar (önce kırmızı test):**
- G4: zilden açılan kayıt kapanınca odak sayfa başlığına düşüyordu; satır panelle yok oluyor. Satır zilin odak anahtarını taşır, dönüşte odak zile gelir (madde 6). `82eb8d1`.
- G22 (telefon): Gelen kutusunda açık görevde Reddet → ret sayfası "‹ Görev" diyor ve `/tasks/<id>`'yi gösteriyordu. Geri bağlantısı oturumdaki kaynağın adını ve adresini taşır (madde 5). `e6bc94a`.
- G34, G35: Personel'in kişi bölmesi kendi kayar; kısa bir basamak kaydırmayı başa çekiyor, "‹ kişi" ile dönünce satır yerinde değildi (y 513 → 753). Açan öğenin çevresindeki kaydırılmış bölme kaynakla tutulur, dönüşte geri konur (madde 3). Tarayıcıda 240 → 0 → 240. `bd01157`.

**Yürüyüşün ADR-0029'a uydurulması** (ölçüm hatası olan satırlar; her biri kanıtla):
- Ölçüt 1 masaüstünde kaynak listenin görünmesini istiyordu; madde 2 liste ve ayar ekranlarında kaydı tam sayfa açar. `5242141`.
- Açık komutlar (madde 5: Hesap, Gözetmen ekle, Puan ver, Reddet, "tümü", Takvimini gör, Kendi ekranında aç) ve zilden duyuru (madde 1 istisnası) ekranı bilerek değiştirir: ölçüt 1 uygulanamaz, ölçüt 9 yalnız dönüşü ölçer; geri bağlantısının adı ve adresi yine ölçülür.
- G36b masaüstünde satırdaki komut önce o satırı seçer (bilet 07, orkestratör kararı): dönüş, seçim ve tarayıcı geri o seçime göre.
- G34/G35 kaynak listesi Personel satırı (hazırlık); G40 Ar.Gör'ün kişi kaydı Görevlendirme sırasında (madde 4, düzeltme turu); pencere/panel içindeki tetikte (takvim kartı, bildirim listesi) seçim ve açan öğenin yeri pencerenin altındaki ekrandan.
- G6 ve G24 tetikleri eski bağlantıları (`?peek=exam:`, "Görev sayfasını açın") arıyordu. `fdfce46`, `c9c6d13`. Runbook "Ölçüm sınırları" güncellendi.

**Belgeler** (orkestratörün iki durdurma mesajından önce yazıldı, ayrı commit'lerde): ADR-0024/0028 Status satırları, gezinme modeli §3 kural 2, ekran listesi E4–E7, DESIGN.md gezinme, yardım metinleri (`abefc1a`); değişiklik günlüğü (`51d84c9`). Orkestratör: Fatih tasarım düzenini (Sıra yan kabı → kuyruk yerleşimi olabilir) yeniden ele alıyor; DESIGN.md, gezinme modeli, yardım ve değişiklik günlüğüne şimdilik yazılmaz. Bu iki commit Fatih'in kararını bekler.

## Why these choices were made

- Yürüyüşün ölçütleri kopukluğu tanımlıyor; ADR-0029 bazı geçişlerde ekran değişimini kuralın kendisi yaptı (madde 2 tam sayfa, madde 5 komut). Ölçütü kurala uydurmak, kuralı ölçüme uydurmak değil: her muafiyet yalnız ölçüt 1/9'u ilgilendirir, geri adı ve dönüş adresi yine kalır. Her değişiklik kanıt satırına (`kanit.komut`, `kanit.satir_secimi`, `kanit.kaynak_olcumu`) yazılır.
- Bölme kaydırması için gezinme oturumu açan öğenin kayan atasını tutar (element ve değer); kap bileşenine yeni prop eklenmedi, yalnız `main` ve pencere kaydırmasının yanına üçüncü yer.
- Zil için ortak odak anahtarı: satır panelle yok olduğundan "açan öğe" zildir; ayrı bir dönüş mekanizması gerekmedi.

## How it was implemented

Kod: `announcement-record-page.tsx`, `account-screen.tsx`, `notification-panel.tsx`, `portal-toolbar.tsx`, `task-reject-page.tsx`, `record-navigation-context.tsx`. Ölçüm: `scripts/olcum/gezinme/walk.mjs`, `gecisler.json`; runbook `docs/runbooks/gezinme-yuruyusu.md`. Kural testinde yalnız Hesap satırının metni değişti (SERBEST, gerekçesiyle).

## Verification and evidence

**Yürüyüş** (`local-artifacts/olcum/gezinme/b09-kabul/ozet.md`, `c9c6d13`, dört rol × iki genişlik):

| | Önce (denetim, `1aaaf99`) | Bu oturumun ilk tam koşusu (entegrasyon ucu + 1a/1b, ölçüm düzeltmelerinden önce) | Sonra (`c9c6d13`) |
|---|---|---|---|
| Ölçülen geçiş | 35 | 33 | 35 |
| Kopuk geçiş | 24 | 12 | **0** |
| Kopuk satır | 128 / 209 | 51 / 197 | **0 / 209** |
| Hata | 0 | 0 | 0 |

Ölçülemeyen satırlar ve onları kapatan birim testler:
- G8, G9: `src/components/entity/screen-commands.test.tsx` › "G8: the waiting report opens in the Gelen kutusu…", "G9 "Puan ver": Onaylar says "‹ Gelen kutusu"…" (staging'de aynı bölümde sınav kartı varken onay kartı çıkmaz).
- G15: `src/components/entity/record-stack.screen.test.tsx` › "G15: the notification's exam opens in the pane…" (sınav görevi onay beklemez).
- G23, G31, G38: `src/components/entity/return-state.test.tsx` › "$gecis: $noun silinince dönüş" (silme veri yazar; yürüyüş yalnız okur).
- G27: `src/components/entity/person-in-source.test.tsx` › "G27: takvim kartında kişi" (kartta kişi bağlantısı tetiği seçiciyle bulunamadı).
- G35 (Ar.Gör): `src/components/entity/open-record-stack.screen.test.tsx` › "an Ar.Gör's own record from nowhere: an exam in it is a step…" (staging'de Ar.Gör test hesabının gözetmenliği yok).

**Kural testi:** `src/test/gezinme-kurali.test.ts` `IZIN = []`, `TAVAN = 0`; 4 test geçti.

**Taşma:** 0. Ölçü: belge yatay kayması ve pencerenin sağından taşan görünür öğe (kendi kaydırılan kabı içindekiler hariç). Beş ekran (Sıra, Onaylar, Personel, Takvim, Gelen kutusu) × yedi genişlik (320, 390, 768, 1024, 1279, 1280, 1440) × açık/koyu = 70 durum; bunların 49'unda kaydın içinden bir basamak daha açılıp yeniden ölçüldü. Sıra yan kabı 1280 ve 1440'ta iki temada, yan kapta basamak dahil. Betik oturum scratchpad'inde (`b09-tasma.mjs`), repoya alınmadı.

**Testler:** `bun run test` 2840 geçti, 7 atlandı (170 dosya); `typecheck`, `lint` temiz; `build` geçti; `docs:check` 0 hata.

## Data, security, and environment impact

Staging yalnız okundu (yürüyüş GET dışı istekleri ağ katmanında durdurur: user 13, admin/baskan 25, dekan 25 engellendi). Production'a dokunulmadı. Şema, uç ve veri değişmedi. Sır yazdırılmadı.

## Commits and deployments

Dal `worktree-agent-aa32da8a7768464ca` (`e2ce3d4` üstünde): `7fead24`, `f128757`, `5242141`, `abefc1a`, `51d84c9`, `82eb8d1`, `e6bc94a`, `bd01157`, `fdfce46`, `c9c6d13` ve bu kayıt. Push yok.

## Decisions created or superseded

Yeni ADR yok. ADR-0024 ve ADR-0028 Status satırları ADR-0029'a bağlandı (`abefc1a`, Fatih'in tasarım kararını bekler).

## Remaining work and explicit blockers

- Fatih'in kararı: 1a (duyuru masaüstünde tam sayfa, `7fead24`) ve belge commit'leri (`abefc1a`, `51d84c9`) — Sıra yan kabı yerleşimi yeniden ele alınıyor.
- Silme önerisi (`besideOwn`): Fatih onayı.
- Bağımsız görsel inceleme (gezinme modeli §8): işi yapmamış alt ajanla, model ve efor Fatih'e önceden yazılarak; yapılmadı.
- Fatih'in gözü.

## Instructions for the next session

- Yürüyüşü yeniden koşmak: `BASE=http://localhost:<port> scripts/olcum/gezinme/kosu.sh` (worktree'de `OLCUM_ARACLARI` ver). Kısmi koşu (`G4,G26`) aynı klasördeki rol sonuçlarının üstüne yazar: kabul için tam koşu ayrı klasöre.
- Yeni muafiyet eklemeden önce runbook "Ölçüm sınırları"nı oku; muafiyet ölçüt 2 ve 3'ü asla kapsamaz.

## Addenda
