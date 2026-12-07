# Gezinme yürüyüşü

## Purpose

Bütün geçişleri (kayıt açma, başka ekrana geçme, dönüş) her rolde, masaüstünde (1440 px) ve telefonda (390 px) dokuz ölçütle yeniden ölçer ve kopuk geçişleri sayar. ADR-0029 madde 10: geçiş ekleyen ya da değiştiren her iş yürüyüşe satır ekler ve yürüyüşü geçirir. Kodun kuralı ayrıca `src/test/gezinme-kurali.test.ts` korur (madde 8); yürüyüş davranışı, test kodu ölçer.

Betikler `scripts/olcum/gezinme/`: `gecisler.json` geçiş listesi, `walk.mjs` bir rolü yürür, `ozet.mjs` sonuçları birleştirir, `kosu.sh` dördünü birden koşar.

## Prerequisites

- Dev sunucusu staging veritabanıyla çalışıyor (`.env.local`). Port serbest; `BASE` ile verilir.
- Repo kökünde `local-e2e-credentials.json`: betik hesapları koddan okur.
- Yerel araç klasörü `local-artifacts/olcum-araclari/` (`playwright-core` 1.57.0) ve `~/Library/Caches/ms-playwright/chromium-*`. Playwright repo bağımlılığı değildir. Worktree'de klasör yoksa `OLCUM_ARACLARI=<ana checkout>/local-artifacts/olcum-araclari` verilir.
- Staging demo verisi (`bun scripts/seed-staging-demo.ts`, `docs/runbooks/staging-e2e.md`): geçiş listesindeki kaynaklar `demo-exam-1` (GMI 211, 8 Aralık 2026), `demo-ann-1` gibi demo kayıtları kullanır. Demo veri değişirse `gecisler.json`'daki adresler ve tarihler de değişir.

## Target environment

`BASE` yerel dev sunucusudur (`http://localhost:<port>`); sunucu staging veritabanına bağlıdır. Production adresi ya da production bağlantısı görülürse durulur.

## Dry run

Yürüyüş yalnız okur: GET, HEAD ve OPTIONS dışındaki her istek tarayıcı ağ katmanında durdurulur (giriş isteği hariç) ve sayısı `ozet.md`'nin başında "Engellenen yazma isteği" satırında yazar. Ayrı bir dry-run adımı yoktur; ilk koşuyu tek geçişle yapmak yeter:

```sh
BASE=http://localhost:3007 scripts/olcum/gezinme/kosu.sh G18
```

## Execution

```sh
BASE=http://localhost:3007 scripts/olcum/gezinme/kosu.sh            # bütün geçişler, dört rol paralel
BASE=http://localhost:3007 scripts/olcum/gezinme/kosu.sh G18,G19    # yalnız bu geçişler
```

- Yalnız GMİM, `user` (Ar.Gör) ve `admin` (Temsilci) rolleri sırayla koşar (Fatih, 2026-12-06); Bölüm Başkanı, Dekan ve DUİM koşulmaz. Başka rol yalnız açık istekle: `ROLLER="user admin baskan" ./kosu.sh`. Her rol en çok 30 dakika; arka planda çalıştır.
- Çıktı `local-artifacts/olcum/gezinme/<tarih>/` (gitignored): `ozet.md`, `sonuc.json`, `sonuc-<rol>.json`, `log/<rol>.log`, `ekran/` (yalnız kalan satırların görüntüleri; e-postalar maskelenir). `OLCUM_CIKTI` başka bir klasör verir; aynı gün ikinci tam koşu aynı klasörün üstüne yazar.
- Kısmi koşu (`G18,G19`) önceki sonuçları silmez; `ozet.mjs` klasördeki bütün `sonuc-<rol>.json` dosyalarını birleştirir.
- Elle gözlem gerekiyorsa `<çıktı>/elle-notlar.md` yazılır; `node scripts/olcum/gezinme/ozet.mjs` (aynı `OLCUM_CIKTI` ile) onu özetin sonuna ekler.

### Sonucu okumak

`ozet.md` "Sayılar" bölümündeki satır kabul ölçüsüdür: "Geçiş: N tanımlı, **M ölçüldü**, … kopuk: **K**". Bir geçiş, en az bir rol ve genişlikte en az bir ölçüt kalırsa kopuktur. Dokuz ölçüt:

| Ölçüt | Kalır, eğer |
|---|---|
| 1 kimlik | Menüde ya da telefon sekmesinde seçili öğe değişti, kaynak liste görünmüyor |
| 2 geri bağ. | Hedefte kaynağın adını taşıyan geri bağlantısı yok |
| 3 dönüş adr. | Geri yolu kaynağın adresine dönmüyor |
| 4 seçim | Arama, süzgeç ya da seçim dönüşte yok |
| 5 kaydırma | Kaydırma yeri dönüşte yok (yalnız liste gerçekten kaydırıldıysa) |
| 6 odak | Dönüşte odak tetiğe (ya da tetiği açan öğeye) dönmüyor |
| 7 tar. geri | Tarayıcı geri kaynağa dönmüyor |
| 8 derin | Adres yeniden yüklenince aynı kayıt aynı ekranda açılmıyor |
| 9 ekran değ. | Kaynak ekran başka bir ekrana dönüştü |

"Geçiş × ölçüt" tablosunda hücre `kalan/ölçülen` satırdır; "Ölçülemeyenler" bölümü nedenini yazar. Ayrıntı ve kanıt `sonuc.json`'da, satır başına (`gecis`, `rol`, `cihaz`, `olcutler.<ölçüt>.kanit`).

Ölçüm sınırları:
- Masaüstünde aynı ekranda açılan kayıt (bölme, önizleme) için geri bağlantısı aranmaz; dönüş kapatma düğmesiyle ölçülür.
- Ayar ekranlarında (Ayarlar, Hesap) ve Takvim'de (ADR-0042: Peek istisnası kalktı) kayıt her genişlikte tam sayfadır (ADR-0029 madde 2): masaüstünde kaynak liste görünmese de menü aynı kalır ve "‹ kaynak" varsa ölçüt 1 geçer. Bölüm · Hafta gün paneli ve ızgara geçişleri G42–G45 satırlarındadır. Görevler ve Duyurular E4'e kadar masaüstünde bugünkü Peek panelinde açar (madde 9): kaynak liste görünür kalmalıdır.
- Açık komut (`"komut": true`; madde 5: Hesap, "Gözetmen ekle", "Puan ver", "tümü", "Takvimini gör", "Kendi ekranında aç", telefonda Reddet adımı; masaüstünde Reddet yerinde pencere açar) ve zilden duyuru (madde 1 istisnası) ekranı bilerek değiştirir: ölçüt 1 uygulanamaz, ölçüt 9 yalnız dönüşün kaynağa inip inmediğini ölçer; geri bağlantısının adı ve adresi yine ölçülür.
- Hazırlıkta tıklanan ya da bulunan liste öğesi (`hazirlikYalnizGorunurluk`, G34/G35 ve hazırlıksız kolları G34b/G35b) yalnız kaynak listenin görünür olduğunu kanıtlar; odak ve kaydırma tetiğin kendisine bakar (madde 6).
- `"satirSecer": true` (G36b): masaüstünde seçili olmayan satırdaki komut önce o satırı seçer; dönüş adresi, seçim ve tarayıcı geri o seçime göre ölçülür (bilet 07).
- Tetik bir pencerenin ya da panelin içindeyse (takvim kartı, bildirim listesi) kaynaktaki seçim ve açan öğenin yeri pencerenin altındaki ekrandan okunur; dönüşte kaydırma açan öğenin (zil, takvim olayı) yerine göre ölçülür.
- Derin bağlantıda `beklenen` role göre değişebilir (`{ "user": …, "varsayilan": … }`): Ar.Gör'ün kişi kaydı Görevlendirme sırasındadır (madde 4).
- Yerinde seçim (`replace`: Onaylar ve Personel satırı, "Kimin takvimi", bölüme geç) için tarayıcı geri uygulanamaz sayılır.
- Telefonda arama kutusu görünmüyorsa süzgeç ölçütü uygulanamaz.
- Silme (G23, G31, G38) veri değiştirir: `olculemez`. Bunlar ve yürüyüşte görünmeyen durumlar birim testle kapanır (spec "Testing Decisions").
- Gelen kutusunda aynı bölümde ya eksik gözetmenli sınav kartı ya onay kartı görünür; demo veride sınav kartı var, bu yüzden G8 ve G9 ölçülemez. G15 (Onaylar kaydındaki sınav) da ölçülemez: sınav bağlantısı yalnız sınav görevlendirmesinden gelen görevde çıkar ve bu görevler onay beklemez.

### Yeni geçiş eklemek

`gecisler.json`'a satır ekle; alanların tanımı dosyanın `_aciklama` alanında. En sık biçim:

```json
{ "id": "G42", "ad": "Kaynak → hedef", "tur": "kayit", "roller": ["admin", "baskan", "dekan"], "kaynak": "/dashboard",
  "hazirlik": [{ "tikla": { "rol": "button", "ad": "^Bildirimler" } }],
  "tetik": { "secici": "main a[data-record-focus^='inbox-person:']", "sira": 0 } }
```

- `tur`: `kayit` (kayıt ya da başka ekran açar, dönüş ölçülür), `yerinde` (aynı ekranda seçim), `ust` (menü), `derin` (adresle açılış), `giris`, `olculemez` (`neden` zorunlu).
- Tetiği `data-record-focus` ile seç: hem odak dönüşünü ölçmeye yarar hem metin değişince kırılmaz.
- Önce yalnız o geçişi koş (`kosu.sh G42`), `ölçüldü` olduğunu `log/<rol>.log`'da gör, sonra tam koşu.

## Verification

- `ozet.md` "hata 0"; beklenmeyen "ölçülemedi" yok.
- "Engellenen yazma isteği" sayıları beklenen düzeyde (bildirime basma okundu isteği gibi; sıfır olması gerekmez, yazılmamış olması gerekir).
- Kopuk sayısı bir önceki koşuyla karşılaştırılır; fark, değişen geçişle açıklanır. E3.5 önce ölçümü: 24 / 35 kopuk.

## Rollback

Yürüyüş veri yazmaz; geri alınacak bir şey yoktur. Çıktı klasörü silinebilir.

## Secret handling

Giriş bilgileri yalnız `lib.mjs` içinde koddan okunur. Çıktıda e-postalar `[e-posta]` olarak yazılır ve ekran görüntülerinde maskelenir; kimlik dosyasının içeriği terminale, sohbete ya da belgeye yazdırılmaz.

## Stop conditions

- `BASE` production'a ya da dev sunucusu production veritabanına bakıyor.
- Giriş `login 4xx` ile düşüyor: hesaplar `docs/runbooks/staging-e2e.md` ile sıfırlanır, tahminle sürdürülmez.
- Ağ engeli çalışmıyor (yazma isteği sayısı artmıyor ama veri değişiyor): koşu durdurulur.
