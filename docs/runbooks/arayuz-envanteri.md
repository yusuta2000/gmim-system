# Arayüz envanteri

## Purpose

Kalıp başına kaç farklı uygulama olduğunu tarayıcıda ölçer ve repodaki temel çizgiyle karşılaştırır: bir kalıbın uygulama sayısı artarsa çıktı **kırmızı**dır (spec E3.6 K3, `docs/specs/2026-12-06-e3-6-tasarim-duzeni.md`). Ekran işi kapısının "envanter karşılaştırması" kanıtı budur. Kalıplar: liste + açık kayıt yerleşimi, Takvim olay kartı, liste satırı, üzerine gelme zemini, seçili satır zemini, geri bağlantısı ve kayıt başı, bölüm başı, sayfa başı. Sayı cihaz başınadır: masaüstü (1440 ve 1280 birlikte) ve telefon (390).

Envanter görünüşü sayar. Onaylar, Personel ve Sıra için masaüstünde açılış ayrıca sınanır (DESIGN.md, “Ekran tipleri ve gezinme”, ADR-0036). İlk kayıt seçili ve açık olmalı, kapat düğmesi olmamalı, sonraki seçim bölmelerin genişliğini değiştirmemeli. Bu koşul temel çizgiyle karşılaştırmadan önce değerlendirilir. Kalıp kural tablosu (`sayim.mjs`, `yerlesimKalibi`) yalnız bir ölçümün hangi kalıba ait olduğunu söyler; Takvim'de olaya tıklayınca açılan kart liste + kayıt kabı değil, kendi kalıbıdır (ADR-0017 madde 4).

Masaüstünde kuyruk bölmesi görünüyorsa envanter kayıt başlığını bekler. İç kayıtta başlığı açık yığının içinde arar. Başlık süre içinde görünmezse ilgili durum ölçüm hatası verir.

Betikler `scripts/olcum/envanter/`: `envanter.mjs` bir rolü bir genişlikte ölçer, `sayim.mjs` sayar ve karşılaştırır (test: `src/test/envanter-sayim.test.ts`), `ozet.mjs` birleştirir ve temel çizgiyle karşılaştırır, `kosu.sh` hepsini koşar, `temel-cizgi.json` temel çizgidir. Tarayıcı ve giriş parçası gezinme yürüyüşüyle ortaktır (`scripts/olcum/gezinme/lib.mjs`).

## Prerequisites

- Dev sunucusu staging veritabanıyla çalışıyor (`.env.local`), 3000 dışı bir portta: `bunx next dev -p 3007`.
- Repo kökünde `local-e2e-credentials.json`; hesaplar `e2e-admin-gmim` (Temsilci) ve `e2e-user-gmim` (Ar.Gör).
- Yerel araçlar `docs/runbooks/gezinme-yuruyusu.md` "Prerequisites" ile aynı (`playwright-core`, Chromium). Worktree'de `OLCUM_ARACLARI=<ana checkout>/local-artifacts/olcum-araclari`.
- Staging demo verisi (`bun scripts/seed-staging-demo.ts`): her ekranda en az bir satır olmalı, yoksa kayıt açılamaz ve ölçüm eksik kalır.

## Target environment

`BASE` yerel dev sunucusudur (`http://localhost:<port>`); sunucu staging veritabanına bağlıdır. Production adresi ya da production bağlantısı görülürse durulur.

## Dry run

Envanter yalnız okur: GET, HEAD ve OPTIONS dışındaki her istek tarayıcı ağ katmanında durdurulur (giriş isteği hariç); sayısı `tablolar.md` başında "engellenen yazma isteği" satırındadır. Ayrı dry-run yoktur; tek rol ve genişlikle denemek yeter:

```sh
cd scripts/olcum/envanter && OLCUM_CIKTI=/tmp/env-deneme BASE=http://localhost:3007 node envanter.mjs admin 1440
```

## Execution

```sh
BASE=http://localhost:3007 scripts/olcum/envanter/kosu.sh            # iki rol × üç genişlik, sonra karşılaştırma
```

- Yalnız GMİM; Ar.Gör ve Temsilci (Fatih, 2026-12-06). Altı koşu sırayla, her biri en çok 15 dakika; toplam 20–30 dakika. Arka planda çalıştır.
- Çıktı `local-artifacts/olcum/envanter/<tarih>/` (gitignored): `tablolar.md` (kalıp başına anahtarlar, örnekler, görüntü adı), `yan-yana.html` (her uygulamanın bir görüntüsü), `sonuc.json` (ham ölçüm ve sayım), `sonuc-<rol>-<w>.json`, `log/`, `ekran/`. `OLCUM_CIKTI` başka bir klasör verir; aynı gün ikinci koşu aynı klasörün üstüne yazar.
- Yalnız karşılaştırmayı yeniden koşmak: `OLCUM_CIKTI=<klasör> node scripts/olcum/envanter/ozet.mjs`.

### Kuyruk açılışlarını karşılaştırmak

`SADECE=sira,onaylar,personel` ile Temsilciyi, `SADECE=sira` ile Ar.Gör'ü ölç. Her rol ve genişliği aynı çıktı klasörüne yaz. Koyu tema için `TEMA=koyu` ekle. Ayrı işletim için örnek:

```sh
export BASE=http://localhost:3007 OLCUM_CIKTI=/tmp/env-acilis
SADECE=sira,onaylar,personel node scripts/olcum/envanter/envanter.mjs admin 1440
node scripts/olcum/envanter/ozet.mjs --acilis
```

`acilis-yan-yana.html` açılış ve kayıt açık görüntülerini aynı satırda gösterir. `--acilis` yalnız seçilen koşuların açılış kuralını ve ölçüm hatalarını değerlendirir. Tam envanter koşusunda ayrıca temel çizgi karşılaştırılır.

### Sonucu okumak

Konsol kalıp ve cihaz başına `temel → şimdi` satırı yazar; `+` bu koşuda yeni anahtar, `-` kaybolan anahtardır.

| Sonuç | Anlamı | Ne yapılır |
|---|---|---|
| **KIRMIZI**, `artış` | Bir kalıp yeni bir biçimde uygulanmış | `+` satırındaki anahtarı `tablolar.md` ve `yan-yana.html`'de bul; ya kodu var olan parçaya döndür ya da yeni biçim bir kararla kabul edildiyse temel çizgiyi güncelle |
| **KIRMIZI**, ölçülemeyen durum | Temel çizgide ölçülen bir ekran-durum-rol-genişlik bu koşuda yok; sayı yalancı düşebilir | `log/<rol>-<w>.log` ve "Hatalar"; veri ya da sunucu sorununu gider, yeniden koş |
| YEŞİL, `azalış` | Bir kalıp birleşti | Değişiklik kabul edildiyse temel çizgiyi güncelle |
| YEŞİL, `aynı` ama `+`/`-` var | Bir biçim başka biçimle yer değiştirdi | Değişiklik bilerek yapıldıysa temel çizgiyi güncelle |

Anahtar bir uygulamanın yapısıdır (parça, yer, yazı, zeminin satırı tam kaplayıp kaplamadığı); veriyle değişen pikseller (satır yüksekliği, zemin oranı) anahtara girmez, demo verisi değişince sayı oynamaz.

### Temel çizgiyi güncellemek

```sh
BASE=http://localhost:3007 scripts/olcum/envanter/kosu.sh --temel     # ya da: OLCUM_CIKTI=<klasör> node ozet.mjs --temel
```

`temel-cizgi.json` bu koşunun sayılarını, anahtarlarını ve ölçülen durumlarını alır; değişiklik aynı işin commit'ine girer ve commit mesajı nedenini söyler (hangi kalıp, hangi karar). Artışı temel çizgiye yazmak yalnız onu kabul eden bir karar kaydıyla olur.

### Yeni ekran ya da kalıp eklemek

- Ekran: `envanter.mjs` içindeki `SCREENS` listesine `[ad, adres, yalnızRol?]`; sonra `--temel` ile koş (kapsam genişler).
- Kalıp: `envanter.mjs` ölçer (`measure`), `sayim.mjs` `KALIPLAR` ve `uygulamalar` anahtarı üretir; önce `src/test/envanter-sayim.test.ts`'e kırmızı test.
- Bir ölçümün kalıbı yanlış sayılıyorsa (Takvim kartı örneği) kural `sayim.mjs`'in `yerlesimKalibi` tablosuna, kaynak kararıyla birlikte yazılır.

## Verification

- `bun run test src/test/envanter-sayim.test.ts` yeşil.
- Konsolda `YEŞİL`; "Hatalar" yok ya da her biri açıklanmış; çıkış kodu 0.
- Bilinen sınır: Takvim'in telefonda ikinci adımı (alttan sayfadan kayda geçiş) açılmaz; temel çizginin kapsamında yoktur.

## Rollback

Envanter veri yazmaz. Temel çizgi değişikliği git ile geri alınır; çıktı klasörü silinebilir.

## Secret handling

Giriş bilgileri yalnız `lib.mjs` içinde koddan okunur. Çıktıda e-postalar `[e-posta]` olarak yazılır; kimlik dosyasının içeriği terminale, sohbete ya da belgeye yazdırılmaz. Görüntüler gitignored klasörde kalır, commit'e girmez.

## Stop conditions

- `BASE` production'a ya da dev sunucusu production veritabanına bakıyor.
- Giriş `login 4xx` ile düşüyor: hesaplar `docs/runbooks/staging-e2e.md` ile sıfırlanır.
- Engellenen yazma isteği sayısı beklenmedik biçimde yüksek ya da staging verisi değişmiş görünüyor: koşu durdurulur.

## Sörvey

```sh
BASE=http://localhost:3007 scripts/olcum/envanter/kosu.sh --sorvey
```

`kosu.sh --sorvey` özeti yalnız o koşunun dilimlerinden üretir. Aynı çıktı klasöründe bir dilim başarısız olursa eski ham dosya korunur ve o dilimin beklenen hücreleri “ölçülemedi” sayılır. Ayrı koşuların ölçümlerini saklamak için her koşuya kendi `OLCUM_CIKTI` klasörünü ver.

Kapsam ölçümden önce `scripts/olcum/envanter/sorvey-kapsami.mjs` içinde tanımlanır. Her yüzey, durum, rol, genişlik ve tema bileşimi raporda yer alır. Yetki, cihaz veya yüzey türü nedeniyle ölçülmeyen hücrenin gerekçesi manifestodan gelir. Tetik, değer ya da ekran görüntüsü eksikse hücre “ölçülemedi” olur. Ölçülemeyen hücre ve bulgu, çıkış kodunu 1 yapar.

Sırasıyla `sorvey.json`, `sorvey.md`, `ekran/` ve `log/` dosyalarına bak. Aynı kuralın aynı yüzeydeki kanıtları tek bulgu altında toplanır. Ekrandan veya bileşenden sorumlu iş, değişen davranışa göre kuralın yer sütununda yazılıdır.

Belirli bir bulguyu denemek için `SADECE=sira,takvim` ve gerekirse `OLCUM_DILIMI=admin:1440:acik` kullan. Rapor bu koşuyu kısmi gösterir. Eski bir kod ağacını ölçerken aletin çalıştığı ağacı değiştirmeden sunucuyu eski ağaçtan aç ve `OLCUM_KOD_COMMIT=<sha>` ver. Geçici bir ağaçta aletin kaynak commit'ini `OLCUM_ALET_COMMIT=<sha>` ile de yazabilirsin. Çıktıya iki sürüm ayrı yazılır.

Sunucu yerel staging ortamında olmalı. Giriş sonrasında GET, HEAD ve OPTIONS dışında yalnız GMİM Excel önizlemesinin salt okunur POST isteği sunucuya ulaşır. Başka istekler ve Excel yazma onayı engellenir. Önizleme dosyası staging kişi listesinden bellekte hazırlanır ve iş bitince kaydedilmez. Yazma gerektiren pencereler güvenli bir hazırlık olmadan ölçülemedi olarak kalır. Tam sörvey bu hücreleri kapatmadan kabul edilmez.


Kayıt satırı kendi iç boşluğuna uzayabilir. Yatay taşma, sayfanın görünüm genişliğini aşmasıdır. Kural açılışta, açık kayıtta ve kayıt yığınında uygulanır. Bir yüzeydeki yatay taşma tek bulgu olarak sayılır ve her durumun ölçümü kanıtta belirtilir. Aynı pencerenin açılmasını engelleyen veriler için iki örnek kullanılır. Gelen kutusunda var olan bir GMİM onayı, tarayıcıdaki yanıtın odak kartında gösterilir. Haftalık program boşsa yalnız tarayıcıdaki yanıta bir örnek satır eklenir. İki hazırlık da kanıtta belirtilir ve veritabanına yazılmaz.
