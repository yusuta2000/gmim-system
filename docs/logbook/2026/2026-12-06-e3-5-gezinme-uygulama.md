# 2026-12-06 — E3.5 gezinme kuralının uygulanması ve kabul ölçümü (bilet 09)

## Context

E3.5 denetimi 42 geçişin 35'ini ölçtü, 24'ü kopuktu ([denetim kaydı](2026-12-06-e3-5-gezinme-denetimi.md)); kural [ADR-0029](../../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md), spec `docs/specs/2026-12-06-e3-5-gezinme-kurali.md`. Biletler 01–08 ve code-review düzeltmeleri `e3-5-gezinme` dalında birleşti. Bilet 09'un ilk geçişi kabul ölçümünü yaptı ve kopuklukları düzeltti (birleşti: `c408ab6`); belge commit'leri Sıra'nın yerleşimi yeniden ele alındığı için geri alındı. Sonra biletler 10–13 geldi: Sıra kuyruk yerleşimi, Görevler ve Duyurular E4'e kadar Peek'te, Sıra'nın kişisi ekranın kendi seçimi (`/points/<kimlik>`), Hesap'ın geri yolu. Bu oturum bilet 09'un ikinci geçişidir (entegrasyon ucu `bcb8051`).

## Objectives

- Bilet 11 ve 13 raporlarından kalan üç kopukluğu düzeltmek (önce kırmızı test).
- Gezinme yürüyüşünü tam koşmak: 0 kopuk geçiş. Fatih'in kararıyla yalnız GMİM, yalnız Ar.Gör (`user`) ve Temsilci (`admin`).
- Envanter yeniden koşusu ve taşma ölçümü (320–1440 px, açık ve koyu).
- Her E3.5 biletinin çağırdığı skill'leri konuşma kayıtlarından çıkarmak.
- Belgeler: gezinme modeli §3 kural 2, yardım metinleri, değişiklik günlüğü, bu kayıt, CURRENT, INDEX. DESIGN.md, ADR Status satırları ve ekran listesi E3.6 biletlerinde kalır.

## Starting state

Worktree dalı `worktree-agent-ac163231ad3933c0b`, `bcb8051`e sıfırlandı; çalışma ağacı temiz. Yerel dev sunucusu staging verisiyle, port 3019.

## Work completed

**Düzeltmeler (her biri önce kırmızı test):**
- G24: Gelen kutusunun önizlemesinde "Kendi ekranında aç" görevin kendi sayfasını açıyordu ve oradaki geri bağlantısı görevin kendi adını taşıyordu. Artık kaynağın ekran adını taşıyor: "‹ Gelen kutusu" (madde 5). Bu "Kendi ekranında aç" komutunun her yerdeki geri adını değiştirir: geri bağlantısı ekranın adını taşır, ekranın o an gösterdiği kaydın adını taşımaz. `ee33928`.
- Telefonda duyuru açılınca odak gövdede kalıyordu. Tam sayfa kayıt, izlenen olsun ya da olmasın, yüklenince başlığa odaklanır (duyuru ve sınav sayfası). `7beb640`.
- Personel ve Sıra bölmesinde onay bekleyen görev yığın basamağı olarak açılınca karar çubuğu yoktu. Kuyruk yerleşimi kaydın kendi çubuğuna yer açar (`QueueRecordFooter`, portal). Yığın basamağı çubuğu oraya koyar; çubuk bölmenin altında yapışkan durur ve basamağın kaydırılan gövdesine girmez (DESIGN.md Triage çubuğu). `bd7590a`.
- Kod incelemesi (iki eksen): bayrağın adı `backNamesScreen` oldu, testteki boşa giden `!` kaldırıldı (`b16a57f`). Kalan bulgular aşağıda.

**Yürüyüş verisi:** G40'ın beklenen adresi bilet 13'ten önceki adresi gösteriyordu: `/points/<kimlik>` eskiden Personel'e yönleniyordu, artık Sıra'nın kendi kişi yoludur (ADR-0029 madde 6). G40 yalnız `/dashboard?peek=person:` adresini taşır. Ar.Gör için beklenen adres `/points/<kimlik>` oldu. Sıra'nın eski kişi adresleri (`/points?acik=person:`, `/points?peek=person:`) G40b satırına taşındı ve aynı derin bağlantı ölçütüyle ölçülüyor. Başka ölçüt değişmedi. `bcda322`.

**Belgeler:** gezinme modeli §3 kural 2 ADR-0029'a bağlandı. Yardım metinleri güncellendi: Görevlendirme sırası (iki rol), Personel, Onaylar, Takvim. Değişiklik günlüğüne kayıt eklendi. Hepsi `9296926`.

## Why these choices were made

- **G24'te geri adı.** Madde 5 "‹ kaynağın adı" der. Kaydın kendi ekranında açılan kayıt yine aynı kayıttır. Geri bağlantısı kaydın adını taşırsa "nereye döneceğim" sorusuna cevap vermez. Ekran adı her kapta aynı kuralla çıkar: önizleme kabında "‹ Gelen kutusu", Personel'in basamağında "‹ Personel".
- **Karar çubuğu için portal.** Kişi kaydı (`PersonnelRecordPage`) kuyruk yerleşiminin `record` yuvasında çizilir, çubuk ise `footer` yuvasındadır. Bu iki yuva arasında veri taşımak için ekranlara yeni durum eklenmesi gerekirdi. Portal, kaydın çubuğunu kaydın kendi ağacında tutar (bağlam, sorgu, taslak). Ekranın kendi `footer` çubuğu olduğu gibi kalır. `data-part="record-footer"` yalnız çubuk varken bulunur; telefonun kısa ekran kuralı buna bakar.
- **Odak.** Yalnız izlenen tam sayfa kayıt başlığa odaklanıyordu. Bunun gerekçesi yoktu. Duyuru ve sınav sayfası da aynı kayıt kabını kullanıyor.

## How it was implemented

Kod: `record-navigation-context.tsx` (`open`'a `backNamesScreen`), `record-stack-step.tsx` (`useOwnScreenLink`, `QueueRecordFooter`), `record-navigation.tsx` (`recordKey`), `queue-layout.tsx` (çubuk yuvası, `QueueRecordFooter`). Testler: `open-record-stack.screen.test.tsx` (G24 geri adı, Sıra karar çubuğu), `record-stack.screen.test.tsx` (Personel karar çubuğu), `announcement-record.test.tsx` (telefonda odak). Ölçüm: `scripts/olcum/gezinme/gecisler.json` (G40, G40b).

## Verification and evidence

**Yürüyüş** (`local-artifacts/olcum/gezinme/2026-12-06-b09-ikinci/ozet.md`, GMİM, `user` + `admin`, masaüstü 1440 ve telefon 390). Roller sırayla koşuldu. G40 ve G40b `bcda322` ile yeniden koşuldu (`…-b09-ikinci-g40/`), satırları rol dosyalarına konuldu (yöntem: o rolün eski G40 satırları çıkar, yenileri girer; dosyada `birlestirme` alanı). Bölüm başkanı ve Dekan koşuları Fatih'in kararından önce bitmişti; özetin dışında, `kapsam-disi/` klasöründe duruyor.

| | Denetim (`1aaaf99`, dört rol) | İlk geçiş kabulü (`c9c6d13`, dört rol) | Bu geçiş (`bcda322`, user + admin) |
|---|---|---|---|
| Ölçülen geçiş | 35 | 35 | 36 |
| Kopuk geçiş | 24 | 0 | **0** |
| Kopuk satır | 128 / 209 | 0 / 209 | **0 / 99** |
| Hata | 0 | 0 | 0 |

Ölçülemeyen satırlar ve onları kapatan birim testler:
- G8, G9 (admin): `src/components/entity/screen-commands.test.tsx`. Staging'de aynı bölümde sınav kartı varken onay kartı çıkmaz.
- G15 (admin): `src/components/entity/record-stack.screen.test.tsx` › "G15 …". Sınav görevi onay beklemez.
- G23, G31, G38: `src/components/entity/return-state.test.tsx`. Silme veri yazar, yürüyüş ise yalnız okur.
- G27: `src/components/entity/person-in-source.test.tsx` › "G27 …".
- G35 (user): `src/components/entity/open-record-stack.screen.test.tsx` › "an Ar.Gör's own record from nowhere …". Staging'deki Ar.Gör hesabının gözetmenliği yok.

**Kural testi:** `src/test/gezinme-kurali.test.ts` `IZIN = []`, `TAVAN = 0`.

**Envanter ve taşma:** bilet 09'un Comments bölümünde, kanıt yollarıyla.

**Testler:** bilet 09'un Comments bölümünde (`bun run test`, `typecheck`, `lint`, `build`, `docs:check`).

## Data, security, and environment impact

Staging yalnız okundu: yürüyüş GET dışındaki istekleri ağ katmanında durdurur (user 4, admin 4). Production'a dokunulmadı. Şema, uçlar ve veri değişmedi. Hiçbir sır yazdırılmadı.

## Commits and deployments

Dal `worktree-agent-ac163231ad3933c0b` (`bcb8051` üstünde): `ee33928`, `7beb640`, `bd7590a`, `b16a57f`, `9296926`, `bcda322` ve bu kayıt. Push yok.

## Decisions created or superseded

Yeni ADR yok. Gezinme modeli §3 kural 2'nin yerini ADR-0029 aldı.

## Remaining work and explicit blockers

- Kod incelemesinden açık kalanlar:
  - Bir basamakta hem ekranın kendi çubuğu hem kaydın çubuğu doluysa iki çubuk alt alta çıkar. Bugün Onaylar bunu `!step` ile önlüyor.
  - Onaylar'da onay bekleyen bir görev basamak olarak açılınca çubuğu artık görünür; bunun için ayrı bir test yok.
  - Derin yığında "kaynağın adı" ekranın adı mı, kaydın adı mı? Bunu Fatih netleştirmeli. Bu oturumda ekranın adı seçildi.
- Yürüyüş ölçüt denetimi ve bağımsız görsel inceleme (gezinme modeli §8) orkestratörde, ayrı ajanlarda.
- Silme önerisi (`besideOwn`): Fatih'in onayını bekliyor.
- Fatih'in gözü.

## Instructions for the next session

- Yürüyüş yalnız GMİM'de, `user` ve `admin` ile, roller sırayla koşulur (Fatih'in kararı). `kosu.sh` hâlâ dört rolü paralel koşuyor. Sıralı koşu için `walk.mjs <rol>` komutunu döngüyle çağırın, sonra `ozet.mjs` çalıştırın.
- Kısmi koşu rol dosyasını yalnız o satırlarla yazar. Kabul için kısmi koşuyu ayrı bir klasöre alın ve satırları birleştirin.

## Addenda


### 2026-12-07 · E3.5-15 yeniden kabul

Fatih iki kararı onayladı. `besideOwn` E4'e devredildi. İki bağımsız görsel okuma sonraya bırakıldı ve görsel okuma kanıtı açık kaldı. [E4 girdisi](../../design/urun-temeli/ekran-listesi.md#1-ekran-işleri).

Başlangıç `573fc57` üzerinde mevcut Görevler testinin son seçimi tarayıcı geçmişini büyütmedi. Yalnız `besideOwn` koşulu kaldırılan geçici kopyada aynı test, geçmiş uzunluğu beklenen 1 yerine 2 olduğu için kırıldı. Bugünkü Görevler, geniş ekranda kayıt yan panelinin yanında listeyi çiziyor. Dal bu davranışa hizmet ediyor. E4'te panel giderken test tekrar koşulacak.

Yerel açılış kanıtı `local-artifacts/olcum/e3-7/acilis-sonra/acilis-yan-yana.html` altında. İki rol, üç genişlik ve iki tema. Ar.Gör için Sıra, Temsilci için Sıra, Onaylar ve Personel. 1440 px Temsilci görüntüsü uygulayıcı tarafından incelendi. E3.5-14 yürüyüşünde ilk deneme Sıra satırının seçim sırasında 152 px yer değiştirdiğini yakaladı; sayfa kabuğunun kaydırma sıfırlaması aynı ekran seçiminde kaldırıldı. G32c iki rol için yeniden geçti. Bağımsız görsel okuma ve Fatih'in gözü bu kayıtta ayrı kanıtlardır.


Fatih, yan yana tarayıcı karşılaştırmasını inceledi ve 2026-12-07'de “ok iyiler” diyerek görsel onayı verdi. 1280 px koyu karşılaştırmada her ekranın sol listesi 400 px, sağ kaydı 630 px olarak kaldı. İki bağımsız okumanın ertelenmesi yukarıdaki karar olarak duruyor.
