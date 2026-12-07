# 2026-12-07 — E3.6 tasarım düzeni: kapanış, kabul sınavı ve değişiklik bildirimi (bilet 14)

## Context

E3.6 ([spec](../../specs/2026-12-06-e3-6-tasarim-duzeni.md), [istişare](../../istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md)) ekranların kendi kafasına göre ayrışmasını kontrollere bağlar: DESIGN.md tek kaynak ve kalıp kataloğu (K2), etki taraması (K1), kalıp testi, envanter ve skill kanıtı (K3), bilet ve brif şablonu (K4), geri okuma ve teslim (K5), düzeltme defteri (K6). Biletler 01–13 ve 15, üç eksenli code-review ve düzeltmeleri, ikinci (bağımsız) mutabakat koşusu ve ikinci düzeltme turu `e3-6-tasarim-duzeni` dalında birleşti (uç `bb7d020`). Bu kayıt bilet 14'ün işidir: kabul sınavı, skill kanıtı, açık işlere değişiklik bildirimi, kayıtlar.

## Objectives

- Kabul sınavı: kalıp testi ve envanter, bugünkü hâlleriyle, E3.5 bilet 10 öncesi commit'te (`e2ce3d4`) Sıra yan kabını ve Görevler tam sayfasını **kırmızı** verir; uçta **yeşil**. Kırmızı çıkmazsa E3.6 bitmemiştir (spec Testing Decisions).
- Skill kanıt betiği E3.5 ve E3.6 biletlerinde.
- Açık işlere birer satır değişiklik bildirimi; ekran listesinde E4–E7 "açılış biçimi ADR-0029 tablosundan".
- Değişiklik günlüğünde E3.6'nın kayıtları tek kayıt; CURRENT, INDEX, defter.

## Starting state

Dal `worktree-agent-a06ffaa9a5123d415`, `e3-6-tasarim-duzeni` ucuna (`bb7d020`) sıfırlandı. Push yok; main'e birleştirme Fatih'in. Code-review (bulgular yerelde, git dışı: `.scratch/e3-6-tasarim-duzeni/code-review-bulgulari.md`) ve ikinci mutabakat ([koşu](../../istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md)) ana oturumda yapılmıştı; bu oturumda yeniden koşulmadı.

## Work completed

### Kabul sınavı

`e2ce3d4` ağacı `git archive` ile geçici klasöre çıkarıldı; bugünkü kalıp testi (`src/test/kalip-uygunlugu.test.ts`, `kalip-manifestosu.ts`) ve envanter betikleri (`scripts/olcum/`) üstüne kopyalandı. Klasör ve dev sunucusu iş bitince kaldırıldı.

**Kalıp testi** (`bunx vitest run src/test/kalip-uygunlugu.test.ts`):

| Commit | Sonuç | Sapmalar |
|---|---|---|
| `e2ce3d4` | **kırmızı**, 3/7 test düştü | `record-container.tsx › kip 'side' manifestoda yok` (Sıra yan kabı); `record-opening.ts › kip 'yan-kap' manifestoda yok`; `record-opening.ts › liste: 'sayfa' (tam-sayfa-kayit; manifesto: peek)` (Görevler tam sayfası); `/points › points-screen.tsx: QueueLayout yok` (GIDERILDI satırı geri geldi); DESIGN.md'de "Kalıp kataloğu" yok |
| `bb7d020` (uç) | **yeşil**, 7/7 | — |

**Envanter** (`scripts/olcum/envanter/kosu.sh`, GMİM, Ar.Gör ve Temsilci, 1440/1280/390; temel çizgi `temel-cizgi.json`, `5580d4b`):

| Commit | Sonuç | Liste + açık kayıt, masaüstü |
|---|---|---|
| `e2ce3d4` (port 3014) | **KIRMIZI**, çıkış 1 | 2 → **4**: `+ RecordContainer page: tam sayfa` (Görevler, 10 örnek), `+ RecordContainer side: liste daralır \| kayıt 420+32` (Sıra, 6 örnek). Ayrıca üzerine gelme zemini 1 → 3, seçili zemin 1 → 2 (E3.6 bilet 07 öncesi kod), geri bağlantısı masaüstü 2 → 5, bölüm başı telefon 2 → 4 |
| `bb7d020` (uç, port 3015) | **YEŞİL**, çıkış 0 | 2 → 2 (kuyruk bölmesi + Peek). Bütün kalıplar aynı; üzerine gelme ve seçili zemin 1. Tek fark geri bağlantısının rengi (`accent-gmim-ink` → `ink`, mutabakat #19, `8b9e614`): temel çizgi bu koşuyla güncellendi (`303e98d`) |

Ölçüm `e2ce3d4`'te 116 (engellenen yazma isteği her rol ve genişlikte 1: eski kodun bir POST'u, veri yazılmadı), uçta 110 (engellenen 0). Bilinen sınır: telefonda Takvim kaydı açılmıyor (iki "Hatalar" satırı; runbook "Verification"). Çıktı (yerel, gitignored): `local-artifacts/olcum/envanter/2026-12-07-kabul-e2ce3d4/` ve `2026-12-07-kabul-uc/` (`tablolar.md`, `yan-yana.html`).

### İkinci mutabakat

Ana oturumda yapıldı ([koşu](../../istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md)): işi yapmamış okur DESIGN.md'yi 96 birime böldü; güncel olmayan 7 (ilk koşuda 32), kodda tutmayan 20, toplam 27. "Çözüldü" sütununa göre 25 kapalı; güncel olmayan 7 satırın yedisi de commit'le kapalı (#27, 56, 62, 67, 76, 82, 93). Kalan iki satır bu oturumda Fatih'in onayıyla ("ikisine de evet, önerdiğin gibi yap") kapandı, **Çözüldü 27/27**:

- **#44** telefonda Görevler araması filtre panelinde: DESIGN.md "Layout" hedefi yazar (arama sayfanın üstünde, düğme "Filtrele"), bugünkü hâl "Kalıp kataloğu"nda adlı istisna (Alttan sayfa), bitiş işi E4 (`0e29a03`).
- **#46** görev penceresi anahtarı: [ADR-0035](../../decisions/ADR-0035-anahtar-tam-yuvarlak.md) tam yuvarlak listesine anahtarı ekler (ADR-0013 madde 1 genişler, durum satırında karşı işaret), DESIGN.md "Shapes" aynı commit'te (`64e28e0`). Kod zaten tam yuvarlaktı; `task-compose.test.tsx` ray ve topuzu sabitler. Test kodla birlikte yeşil doğdu; kırmızıyı göstermek için rayın sınıfı geçici olarak `rounded-control` yapıldı ve test düştü (`expected [...] to include 'rounded-full'`), sonra geri alındı.

### Skill kanıtı

`node scripts/olcum/skill-kaniti/kanit.mjs <bilet klasörü>`:

- **E3.5** (`e3-5-gezinme-denetimi`): 13 bilet, 13 kayıt, çıkış 0; eksik 0. Runbook'taki temel çizgiyle aynı.
- **E3.6** (`e3-6-tasarim-duzeni`): 15 bilet, 14 kayıt, çıkış 1.

| Bilet | Beklenen | Çağrılan | Eksik | Not |
|---|---|---|---|---|
| 01 | impeccable, domain-modeling | kayıt yok | — | ana oturumda uygulandı; betik ana oturum kaydını okumaz |
| 02–13, 15 | biletin sırası | biletin sırası | — | 07'de sıra farklı (impeccable sonradan eklendi), küme aynı |
| 08 | domain-modeling | domain-modeling | — | ilk turda atlandı, ana oturumun kabul denetimi gördü, ajan sonra çağırdı; kayıt birleşik olduğu için betik farkı göstermez |
| 14 | code-review, better-writing | better-writing, writing-for-agents | code-review | code-review ana oturumda üç eksenle yapıldı; `writing-for-agents` logbook ve CURRENT için |

### Değişiklik bildirimi

Her açık işin belgesine ve buraya birer satır:

| İş | Satır |
|---|---|
| E3.5 ([spec](../../specs/2026-12-06-e3-5-gezinme-kurali.md)) | şu değişti: gezinme ve açılış kuralları DESIGN.md "Ekran tipleri ve gezinme"de, ADR-0029 gerekçe; Sıra kuyruk bölmesini kullanır; kalıp testi ve envanter E3.5 öncesini kırmızı verir; "Değişecek belgeler"in kalanı E3.6'da yazıldı; geçiş değiştiren iş kanıt kapısını da geçer |
| Güvenlik ve görünürlük ([spec](../../superpowers/specs/2026-11-30-guvenlik-gorunurluk-spec.md)) | değişiklik yok: API'yi daraltır, kalıba dokunmaz; biletlenince "Kalıp" "—", "Kanıt" ADR-0034'e göre; Etki denetiminden muaf (ADR-0032) |
| Mimari derinleştirme ([spec](../../superpowers/specs/2026-12-04-mimari-derinlestirme-spec.md)) | şu değişti: A, B, D sunucu tarafı aynı; C'nin seçicisi katalogda görev penceresinin parçası; E'nin dönüşü ADR-0029 ve gezinme modülüyle değişti; ADR-0017 ve `PeekHost` yerleşimi yerine DESIGN.md kalıp kataloğu |
| Portal yenileme istişaresi ([belge](../../superpowers/specs/2026-11-30-portal-yenileme-istisare.md)) | şu değişti: tuval bağlayıcı değil, DESIGN.md tek kaynak (ADR-0031 m1); yeni biçim önce katalogda (ADR-0033); "yerinde önizleme" Peek adlı istisna, hedef kuyruk bölmesi |
| Ş1–Ş3 ([ekran listesi §2](../../design/urun-temeli/ekran-listesi.md)) | değişiklik yok: şema hattı aynı; ekran tarafı spec'i yazılınca katalogdan kalıp, Etki tablosu ve kanıt kapısı |

Ekran listesi: E4'ün bağımlılığı E3.6 (bilet 13'te yazılmıştı); E4–E7 satırlarına "Açılış biçimi ADR-0029 tablosundan" (E3.5 devir notu).

### Kayıtlar

- Değişiklik günlüğü: E3.6 boyunca eklenen dört kayıt (`2026-12-07-tasarim-duzeni-mutabakat`, `-inceleme`, `-ayrintilar`, `2026-12-07-satir-uzerine-gelme`) tek kayıtta (`2026-12-07-tasarim-duzeni`): 14 düzeltme, iki kez yazılan "orta genişlikte satır" maddesi birleşti, bir kullanım talimatı.
- Düzeltme defteri: D kümesine E3.6 gözlemi (Fatih'in skill sorusu; 07, 11, 15'te tasarım skill'i eksikti). "Yeni satırlar"a Fatih'in düzeltmesi: "tekrar tekrar benzeri kararları benzeri şekilde soruyorsun" (E3.6'da beş soru turunun hepsi "evet, önerdiğin gibi"): kayıtlı kural önerinin yönünü belirliyorsa ajan karar verir, tek satırla bildirir; halka 3, kontrol AGENTS.md "Kim karar verir", ölçü E4'te kayıtlı kuralla cevaplanabilen soru → 0.

## Why these choices were made

- `e2ce3d4` için `git worktree` yerine `git archive`: aynı ağaç, ortak worktree listesine dokunmaz; klasör silinince iz kalmaz. Bağımlılık farkı (`@radix-ui/react-hover-card`, `react-toast` o commit'te vardı) yüzünden klasöre ayrıca `bun install` yapıldı.
- Envanter uçta yeniden koşuldu: son temel çizgi `5580d4b`'de; sonraki düzeltmeler (satır eşiği 768, görünüm seçici, "⋯" düğmesi) ölçüme girmemişti.
- Değişiklik günlüğü tek kayıt: yönetici aynı gün dört başlık yerine tek "ne değişti" okur; sıra kullanıcının gördüğü yere göre (liste satırı → Takvim → kayıt → e-posta).

## How it was implemented

Belge, günlük ve bir test değişikliği (`task-compose.test.tsx`); uygulama kodu değişmedi. Bildirim satırları her belgenin durum satırının hemen altında, kalın "E3.6 değişiklik bildirimi (2026-12-07)" başlığıyla.

## Verification and evidence

### Söz ve teslim (spec Testing Decisions)

| Ölçüt | Bugün (spec) | Hedef | Gerçekleşen | Kanıt |
|---|---|---|---|---|
| DESIGN.md güncel olmayan satır | 32 | 0 | ikinci koşuda 7 bulundu, 7'si kapalı → 0; kodda tutmayan 20'nin 20'si kapalı (27/27) | [ikinci koşu](../../istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md) "Çözüldü" |
| İşaretsiz değişmiş karar kaydı | 8 | 0 | 0 (0004, 0006, 0009, 0012, 0016, 0017, 0024, 0028 durum satırında "Değişti") | `grep` durum satırı; `docs:check` karşı işaret denetimi |
| Liste + kayıt masaüstü kap | 4 + kart | 1 + adlı istisna | 2: kuyruk bölmesi + Peek (adlı istisna; bitiş E4, E5, E7); tam sayfa liste ve ayarlar tipinin kendi kalıbı | envanter uç koşusu; DESIGN.md "Kalıp kataloğu" |
| Üzerine gelme genişliği | 3 | 1 | 1 | envanter uç koşusu |
| Kalıp testi | yok | var, kırmızı denendi | var; `e2ce3d4`'te kırmızı (3/7), uçta yeşil | bu kayıt "Kabul sınavı" |
| Skill kanıtı olmayan bilet (E3.6) | ölçülmedi | 0 | 0 (01 ana oturumda, 14'ün code-review'ı ana oturumda) | bu kayıt "Skill kanıtı" |
| Tekrar oranı | %72 | E4 sonunda < %30 | ölçülmedi (E4 kapanışında) | [defter](../../status/duzeltme-defteri.md) "E4 kapanışı" |
| Kabul sınavı | — | `e2ce3d4` kırmızı, uç yeşil | kalıp testi ve envanter `e2ce3d4`'te kırmızı; uçta ikisi de yeşil | bu kayıt |

### Komutlar

- `bunx vitest run src/test/kalip-uygunlugu.test.ts`: `e2ce3d4`'te 3/7 düştü, uçta 7/7.
- `scripts/olcum/envanter/kosu.sh`: `e2ce3d4`'te KIRMIZI (çıkış 1), uçta YEŞİL (çıkış 0).
- `node scripts/olcum/skill-kaniti/kanit.mjs`: E3.5 çıkış 0, E3.6 çıkış 1 (01 kayıt yok, 14 code-review ana oturumda).
- `bun run test`: 174 dosya, 2918 test geçti, 7 atlandı. `bun run typecheck`, değişen test dosyasında `eslint`, `bun run build`, `bun run docs:check` (0 hata) temiz.
- Taşma ölçümü koşulmadı: uygulama kodu değişmedi (anahtar zaten tam yuvarlaktı; değişen yalnız test).

## Data, security, and environment impact

Yazma yok. Dev sunucuları staging veritabanına bağlıydı (3014 `e2ce3d4`, 3015 uç); envanter GET dışı istekleri tarayıcıda durdurdu. `.env.local` ve kimlik dosyası yalnız kopyalandı, içerik okunmadı; geçici klasör silindi. Şema ve production yok.

## Commits and deployments

Dal `worktree-agent-a06ffaa9a5123d415` (`e3-6-tasarim-duzeni` üstü): değişiklik günlüğü birleşmesi (`5442a03`); değişiklik bildirimi ve ekran listesi (`52d6c3a`); #44 adlı istisna (`0e29a03`); defter (`1ac1669`); #44 kapandı (`4d9546e`); ADR-0035 ve anahtar testi (`64e28e0`); #46 kapandı, 27/27 (`3863fd7`); envanter temel çizgisi (`303e98d`); bu kayıt, CURRENT ve INDEX. Push yok.

## Decisions created or superseded

Yeni: [ADR-0035](../../decisions/ADR-0035-anahtar-tam-yuvarlak.md) (anahtar tam yuvarlak; ADR-0013 madde 1). Uygulanan: ADR-0029 (açılış tablosu), ADR-0031, ADR-0032, ADR-0033, ADR-0034.

## Remaining work and explicit blockers

- Bilet 14 "Fatih'in gözü" kutusu: Fatih'in.
- Kanıt betiği eksik yazılmış "Skill sırası"nı görmez (defter D); bilet yazarken tasarım skill'i ekranın türüne göre denetlenmiyor.
- Satır parçasının işi yapmamış ajanla görsel incelemesi ve parçalara yuva taraması (code-review P5, P4) yapılmadı.
- Main'e birleştirme ve push: Fatih.

## Instructions for the next session

Kabul sınavını yeniden koşma; çıktılar yukarıda. E4 spec'i ekran listesi §6 kapısıyla yazılır: kalıp katalogdan, Etki tablosu, kanıt kapısı, açılış biçimi ADR-0029 tablosundan. E4 kapanışında tekrar oranı defterin "E4 kapanışı" yöntemiyle iki okurla ölçülür.

## Addenda

### 2026-12-07 ek: bağımsız görsel incelemenin üçüncü düzeltme turu

Ölçüt DESIGN.md. Görüntü ve ölçümler `local-artifacts/olcum/e3-6-gorsel/` (`once/`, `sonra/`, `olcum.json`).

- **Koyu/açık satır zemini:** koyuda üzerine gelme (0.255) seçiliden (0.245) açıktı. Yeni değerler açıkta 0.958 / 0.905, koyuda 0.235 / 0.288. Seçili/üzerine gelme oranı açıkta 1.13 → 1.17:1, koyuda 1.03 (ters) → 1.17:1. Seçili zeminde `ink-muted` 5.6 / 5.7:1. Token testi kuralı tutar.
- **Sıra satırı:** genişte rol ve "(siz)" adın satırında; 1440'ta satır tek satır, 44 px.
- **Satır başlığı:** her genişlikte tek satır ve "…". 390'da iki satırlı başlık sayısı: Onaylar 8 → 0, Gelen 1 → 0, Ar.Gör Görevler 10 → 0.
- **Önizleme kartı:** ui-sdk geçişi iskelet düşürmemiş, kartta hiç iskelet yoktu. Veri geliyor ("12 puan, sıra 6 / 10"); staging'de yavaş geldiği için kart bir süre yalnız adı gösteriyordu. Artık meta satırı iskeleti var. Kartın "Puan"ın üstüne binmesi yüzen katmanın doğal davranışı, değişmedi.
- **Takvim bugün çerçevesi:** uçta köşesiz (#46). Değişiklik yok.
- **İlişkili görevler:** kayıt bölmesi 1440'ta 720 px, 1280'de 566 px; ikisi de 768'den dar, iki satır kurala uyuyor. e3-6-15'teki tek satırlı görüntü eşik token'a bağlanmadan önceydi. Değişiklik yok.
- **Ölçüm:** taşma 320–1440, açık ve koyu, iki rol: 0 / 168, koyu tutmayan 0. Envanter (önce `envanter/2026-12-07-kabul-uc`, sonra `e3-6-gorsel/envanter-sonra`) YEŞİL; hiçbir kalıpta artış yok. Takvim 390'da "kayıt açılamadı" hatası iki koşuda da var, eski. `bun run test`: 174 dosya, 2922 test geçti. typecheck ve lint temiz.

Dışarıda kalan (E4–E7 ekran işleri):
- Tarih biçimi Görevler, Onaylar, Personel ve Gelen kutusunda farklı → E4.
- Takvim → E5:
  - Blok biçimi üç türlü.
  - Masaüstünde seçili gün ve olaylar görünmüyor.
  - Seçicinin yeri ve "Kimin takvimi" yüksekliği.
- Ekran düzeni → ilgili ekran işi:
  - Kişi kaydında bölüm aralıkları düzensiz.
  - Barem yazısı görev başlığından büyük.
  - Avatar telefonda köşeli.
  - Telefonda "İndir" imza bloğunun üstünde.
  - Yatay telefonda başlık üst çubuktan iniyor.
- Önizleme kartı içeriği → ayrı iş. Kişi kartı rol, puan ve sıra gösteriyor. DESIGN.md "Önizlemede ne görünür" ayrıca paydan sapma, görev sayısı ve son görevi istiyor; bunları eklemek yeni iş.
- Ölçüm boşlukları: 1280 görüntüsü ve Ar.Gör masaüstü görüntüsü eksik. Envanter bunları sayıyor ama madde görüntüsü yok.

### 2026-12-07 · E3.7-01 açılış ölçümü

Aynı açılış kuralı üç ağaçta denendi. Statik testin yeni üç satırında Onaylar ve Personel geçti. Sıra `e2ce3d4` ve `573fc57` üzerinde kaldı, E3.5-14 ile geçti. Tarayıcıda `e2ce3d4` Temsilci 1440 px ölçümünde Sıra tek liste ile açıldı ve tıklayınca yan kap çizildi. `573fc57` tek liste ile açıldı ve tıklayınca kapatılabilen kuyruk bölmesi çizildi. Onaylar ve Personel baştan bölünmüş açıldı.

E3.5-14 sonrasında aynı tarayıcı kontrolü açık ve koyu temada geçti. Temsilci için üç ekranın her birinde liste 400 px, kayıt 1440 px görünümde 790 px ve 1280 px görünümde 630 px kaldı. Ar.Gör'ün Sıra ekranı aynı ölçüleri verdi. 390 px görüntüleri aynı raporda yer alır. 12 rol, genişlik ve tema koşusunda giriş sonrası engellenen yazma isteği 0.

Yeniden koşma ve yan yana görüntü üretme komutu [arayüz envanteri runbook'unda](../../runbooks/arayuz-envanteri.md#kuyruk-açılışlarını-karşılaştırmak). Yerel görüntüler `local-artifacts/olcum/e3-7/{acilis-sonra,acilis-e2ce3d4}/acilis-yan-yana.html` altında.


Tam E3.6 envanter sınavı da yeniden koştu. `e2ce3d4` kırmızı: masaüstü liste ve kayıt biçimi 2 → 4, Sıra açılış kuralı da kırmızı. Güncel uç yeşil: biçim 2 → 2, masaüstü liste satırı 4 → 3. Her iki koşuda telefon Takvimi kayıt açma ölçümü, önceki envanterdeki aynı sınırla eksik kaldı. Çıktılar `local-artifacts/olcum/e3-7/{envanter-e2ce3d4,envanter-sonra}/tablolar.md` altında.
