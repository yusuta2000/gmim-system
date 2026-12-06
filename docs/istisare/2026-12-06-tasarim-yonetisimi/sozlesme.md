# Tasarım yönetişimi — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-06 · Ana oturum (E3.5 orkestrasyonu sırasında) · Tür: istişare → iş (yükseklik + derinlik)

**Sonuç satırı.** Hizmet ettiği sonuç: her yeni ekran ve her ajan, aynı niyet için aynı kalıbı ve aynı parçayı kullanır; sapma ancak kayıtlı kararla olur. Ölçü: (a) aynı niyete hizmet eden yerleşim parçası sayısı (bugün liste+kayıt için 3: QueueLayout, RecordPanel `side`, Peek); (b) DESIGN.md'nin geçerli ADR'lerle çelişen satır sayısı (bugün ≥ 6); (c) kalıp dışı bir yerleşim yazılınca düşen test var mı (bugün yok). Bu çıktıyla verilecek karar: tasarım kaynaklarının öncelik sırası, kalıp kataloğu ve Görevlendirme sırasının kuyruk yerleşimine dönmesi.

## 1. İstenen ve önerim

Fatih: Onaylar ve Personel'de kuyruk yerleşimi seçilmişken Görevlendirme sırasında başka bir yan kap çıktı. Sorun tek renk/ton değil: nerede ne yapılacağını bilmeme, bileni kullanmama, kontrol etmeme. Böyle giderse taban ve ekranlar herkesin kafasına göre olur, token boşa gider. Sorular: DESIGN.md eski mi, çelişkili mi; yalnız ön yüzü mü kapsıyor?

Kanıt (yoklandı):
- **Eski:** DESIGN.md son değişiklik `d5b21e7` 2026-12-05; ADR-0027 ve ADR-0029 2026-12-06. Çelişen satırlar: `DESIGN.md:294` (`?peek=`), `:373` ("Sayfayı aç", `?peek=`), `:390` (kişi kaydına "sayfa geçişiyle gider"), `:433` (Sıra'dan kişiye "sayfa olarak açılır"), `:288` ("Peek … listenin üstüne biner" — Sıra'da artık liste daralıyor), `:466–468` (`?peek=` adresleri).
- **En üst otorite ulaşılamaz:** `DESIGN.md:196` "tuvaldeki Tasarım dili sayfası geçerlidir"; tuval başka org'da, erişilemiyor (bellek: tuval-adresleri); yerel kopya `docs/design/tuval/*.dc.html` kimse okumuyor.
- **Kapsam dağınık, öncelik sırası yok:** ekranın nasıl davranacağını söyleyen kaynaklar: DESIGN.md (görsel + kısmen etkileşim), PRODUCT.md, `docs/design/urun-temeli/` (gezinme modeli, değişmezler, ekran listesi, işler, nesne haritası), 29 ADR, spec'ler. "Çelişirse hangisi geçerli" kuralı yalnız tuval > DESIGN.md için var.
- **Sapma karar düzeyinde üretildi:** ADR-0029 madde 2 tablosu Sıra'ya Kuyruk/Rehber'den ayrı satır verdi ("Liste daralır, kayıt yanında") ve "Görünüşü `impeccable` seçer" dedi; ADR-0027 görsel biçimi her seferinde skill'e bırakıyor. "Önce var olan parçayı kullan" kuralı yok. Sonuç: bilet 03 `QueueLayout` (`src/components/design-system/queue-layout.tsx`, Onaylar ve Personel kullanıyor) yerine `RecordPanel` içine `side` kipi ekledi (eksi kenar boşluklarıyla) ve 1280 px'te satırı iki satıra düşürdü (`DESIGN.md:429` "768 px ve üstünde tek satır" ile çelişir).
- **Kontrol yok:** code-review Standards ajanı DESIGN.md'yi kaynak saydı ama bu sapmayı yakalamadı; görsel kapı işin sonunda ve insan gözünde.
- **Ben de yaptım:** ADR-0029 tablosunu DESIGN.md'ye bakmadan harfiyen okuyup Görevler'i masaüstünde tam sayfaya çevirttim (`DESIGN.md:369` "Peek E4'e kadar kalır").

Alanın en iyisinin ayrıca yapacağı: tasarım sistemini belge değil **kalıp kataloğu + parça + test** olarak yönetmek; "yeni kalıp" eklemeyi zorlaştırıp "var olanı kullan"ı varsayılan yapmak; sapmayı makineyle yakalamak; durumu ekran görüntüsü envanteriyle göstermek.

## 2. Tür

- **Yükseklik:** kalıcı bir düzen (tek kaynak, öncelik, katalog, test) Fatih'i her ekranda "tutarlı mı" bakmaktan çıkarır; ajanlar ne yapacağını bir yerden okur.
- **Derinlik:** DESIGN.md'nin ADR'lerle mutabakatı satır satır yapılır.
- **Menzil:** GOV.UK Design System'in "pattern" disiplini ve Brad Frost'un arayüz envanteri yöntemi alınır.

## 3. Çıta

- **GOV.UK Design System:** bileşen + kalıp ayrımı; her kalıp "ne zaman kullanılır / kullanılmaz"; yeni kalıp yalnız katkı ölçütleriyle (gerçek ihtiyaç kanıtı, var olanın yetmediği). Varsayılan "var olanı kullan".
- **Shopify Polaris:** niyete göre kalıplar ("resource index", "resource details", liste + ayrıntı); ekran türü → yerleşim eşlemesi.
- Bizim farkımız: kalıp kuralı yalnız belgede değil, gezinme kural testi gibi çalışan bir testte; envanter mevcut Playwright yürüyüşünden otomatik üretilir.

## 4. Ekip ve gerilim

- **Tasarım sistemi bakımcısı:** katalog küçük kalsın (≤ 10 kalıp), her kalıp tek parçaya bağlı.
- **Ürün (Temsilci'nin işi):** Sıra bir karşılaştırma tablosu; 400 px'lik kuyruk listesine sıkışınca sütunlar kaybolur. İtiraz: kuyruk yerleşimi Sıra'nın işine uymayabilir. Cevap: aynı parça, solda Sıra'nın zaten tanımlı dar satırı (`DESIGN.md:431`, 768 altı biçim); sütunlar kişi kaydında var.
- **Mühendislik:** import/manifest testi görsel farkı yakalamaz. İtiraz haklı; test yapısal kalıbı korur, envanter görseli gösterir, son göz Fatih.
- **Hasımın sorusu — "Bu iş başarısız oldu. Neden?"** Katalog DESIGN.md gibi eskidi; kimse güncellemedi; test çok gevşekti; süreç yan projeye ağır geldi. Önlem: `docs:check` bir ADR "DESIGN.md" etkisi yazıp DESIGN.md'ye dokunmadıysa düşer; katalog satırı parça dosyasına bağlı, dosya silinirse test düşer; brif şablonu kataloğu gösterir.

## 5. Ham madde, yöntem, alet

- Ham: DESIGN.md, PRODUCT.md, `docs/design/urun-temeli/*`, ADR-0001…0029, `src/components/design-system/*`, ekran dosyaları (`src/features/*/components/*-screen.tsx`).
- Yöntem: mutabakat (DESIGN.md ↔ ADR, satır satır, "geçerli/eski/çelişen"); arayüz envanteri (her kalıbın bütün örneklerinin ekran görüntüsü yan yana); kalıp kataloğu; yapısal test (gezinme kural testinin eşi, `src/test/`).
- Alet: `rg`, mevcut yürüyüş betiği `scripts/olcum/gezinme/` (Playwright, ekran görüntüsü), vitest, `bun run docs:check`.
- Bildiğim: ADR'lerde "Superseded by" alanı Michael Nygard ADR biçiminde var; bizde Status satırı tek kelime ("Accepted") ve değişen ADR işaretlenmiyor (0024, 0028 bugün de "Accepted").

## 6. Yeni bilgi hipotezi

Tahmin: E1–E3.5 boyunca aynı niyete hizmet eden yerleşim/satır/geri bağlantısı parçalarında en az 3 kalıpta 2+ farklı uygulama çıkacak (liste+kayıt yerleşimi, seçili satır/hover zemini, geri bağlantısının yeri). Ekran görüntülerinde Onaylar ve Personel'de hover zemininin satırın yalnız bir kısmını kaplaması bunun işareti.

## 7. Tasarım

1. **Mutabakat:** DESIGN.md'nin her bölümü ADR'lerle karşılaştırılır; tablo `.scratch/tasarim-yonetisimi/mutabakat.md` (satır, kaynak, durum, düzeltme). Bitti: her çelişen satırın düzeltmesi yazılı.
2. **Envanter:** E1–E3.5 ekranlarında kalıp örnekleri (liste+kayıt, seçili/hover satır, geri bağlantısı, kayıt başı, boş durum, bölüm etiketi) 1440/1280/390'da ekran görüntüsü; `local-artifacts/olcum/envanter/<tarih>/` + özet tablo. Bitti: her kalıpta örnek sayısı ve farklı uygulama sayısı.
3. **Öncelik sırası ve tek kaynak (Fatih kararı):** DESIGN.md arayüz ve kullanım (UI + UX) için tek güncel kaynak; ADR kararın gerekçesidir, DESIGN.md sonucudur; aynı commit'te güncellenir. Tuval otoritesi kalkar (yerel kopya tarihsel). AGENTS.md "Bulmak" ve "Tasarım işi"ne tek satır.
4. **Kalıp kataloğu:** DESIGN.md'de yeni bölüm: niyet → kalıp → parça → kullanan ekranlar → ne zaman kullanılmaz. Yeni kalıp yalnız ADR ile ve "var olan neden yetmiyor" gerekçesiyle. ADR-0027 daraltılır: skill'ler katalogda karşılığı olmayan biçimi seçer; karşılığı varsa parça kullanılır.
5. **Makine kontrolü:** (a) yapısal test: ekran manifestosu (ekran → kalıp → parça), ekran dosyası parçayı kullanmıyorsa ya da design-system dışında yerleşim kipi eklenirse düşer; (b) `docs:check`: "Migration impact"inde DESIGN.md geçen ADR, DESIGN.md'de anılmıyorsa düşer; değişen ADR'nin Status satırı "Değişti: ADR-…" taşır.
6. **Süreç:** spec şablonuna "Kalıp" bölümü (katalog satırı); alt ajan brif şablonuna DESIGN.md kataloğu ve "parça yoksa dur" kuralı; code-review'a üçüncü eksen "Tasarım uyumu" (kaynak: DESIGN.md katalog + adlı kurallar; envanter görüntüleri).
7. **E3.5'e uygulama:** Sıra kuyruk yerleşimi parçasına döner (solda dar satır, sağda kayıt); `RecordPanel` `side` kipi silinir; Görevler masaüstü Peek'e döner (E4'e kadar); bilet 09 belgeleri bu düzenden sonra yazılır.

## 8. Ölçü

- Önce: liste+kayıt parçası 3; DESIGN.md çelişen satır ≥ 6; kalıp testi yok; ADR Status'ta değişiklik işareti 0/2.
- Hedef: liste+kayıt parçası 1 (Peek, E4/E5 istisnası katalogda adlı); çelişen satır 0; kalıp testi kalıp dışı bir ekranla kırmızı (denenip geri alınır); değişen ADR'ler işaretli.
- Dış hakem: kalıp testi ve `docs:check`; envanteri işi yapmamış bir ajan okur; son göz Fatih.

## 9. Önerdiğim kararlar (Fatih)

1. DESIGN.md arayüz + kullanım için tek güncel kaynak; ADR ile aynı commit'te güncellenir; tuval otoritesi kalkar. **Öneri: evet.**
2. Kalıp kataloğu ve "var olanı kullan" varsayılanı; ADR-0027 buna göre daraltılır. **Öneri: evet.**
3. Görevlendirme sırası Onaylar/Personel ile aynı kuyruk yerleşimi parçasına döner; ADR-0029 madde 2 Sıra satırı değişir. **Öneri: evet.**
4. Görevler masaüstünde E4'e kadar Peek'e döner (bu oturumda benim yaptırdığım değişikliğin geri alınması). **Öneri: evet.**

## 10. Çerçeve dışı

- Duyurunun kaynak ekranda açılması (ADR-0029 istisnası) — E4/E5 işi.
- Onaylar ve Personel'de hover zemininin satırın yalnız bir kısmını kaplaması — envanterde ölçülür, düzeltme düzeltme turunda.
- Production'a yayın ve push — ayrı karar.

---

## v2 (Fatih: "sadece design md sorunumuzu çözecek mi? çok sığ") — 2026-12-06

v1 sorunu belge katmanına indirdi. Hata zincirin altı halkasında oluşuyor; DESIGN.md yalnız birincisi.

| Halka | Ne olmalıydı | Bu oturumda ne oldu (kanıt) |
|---|---|---|
| 1. Doğru (ne karar verildi) | Her konu için tek güncel metin | DESIGN.md 12-05'te kaldı; ADR'ler fark olarak birikiyor, değişen ADR'ler işaretsiz (0024, 0028 "Accepted"); tuval otoritesi erişilemez |
| 2. Model (ekran tipleri) | Aynı iş = aynı tip = aynı parça | `gezinme-modeli.md:24-28`: Kuyruk ve Rehber "liste + kayıt", Sıra'nın kayıt açma biçimi yok; E3.5 Sıra'yı "liste + kayıt" işine sokunca tipi güncellemek yerine ADR-0029'a ayrı satır yazdı |
| 3. Karar üretimi (spec/ADR) | Yeni karar var olan parçaları ve kararları tarar (etki analizi) | ADR-0029 gezinme merceğiyle yazıldı; QueueLayout, DESIGN.md "Peek E4'e kadar" taranmadı; ADR-0027 her örneği skill'e bırakıyor |
| 4. Bağlam dağıtımı (brif) | Ajan, dokunduğu alanın kurallarını otomatik alır | Brifleri ben yazdım: spec + ADR-0029 + bilet; DESIGN.md ve tasarım sistemi parçaları yoktu. Ajan bilmediğini kullanamaz |
| 5. Değişiklik kontrolü (ortak taban) | Ortak parçaya kip/ek yalnız tasarım onayıyla | `RecordPanel`'e `side` kipi, `PageHeader`'a `back` yuvası ajanlarca eklendi; kimse durdurmadı |
| 6. Doğrulama | Uyum, iş sırasında ve makineyle | Görsel kapı en sonda; code-review Standards'ı ben gezinme modülüne odakladım (çerçeveleme); E1 logbook `2026-12-04-e1-onaylar-kuyrugu.md:54` "kuyruk satırı 61 px, DESIGN.md 44 px — ayrı tasarım kararı" açık kaldı, kapanmadı |
| 7. Öğrenme döngüsü | Her düzeltme bir kontrole dönüşür, etkisi ölçülür | Aynı düzeltme tekrar ediyor: 2026-12-04 ürün temeli "ekran ekran yamalar gibi kaldı" (`2026-12-04-urun-temeli.md:7`); bellek notları (spec-gorsel-bicim-skillsiz, prototip-gercek-parcalarla, once-bul-sonra-toplu) tercih olarak duruyor, kontrol olarak değil |

**Çıta (menzil):** ISM Code uygunsuzluk raporu → kök neden → düzeltici ve önleyici faaliyet (DÖF/CAPA, ISO 9001 10.2) → **etkinlik doğrulaması**; mühendislikte konfigürasyon yönetimi (ISO 10007: temel konfigürasyon, değişiklik talebi, etki analizi, değişiklik kurulu); yazılımda "defect escape analysis" (hata hangi kapıdan kaçtı) ve mimari uygunluk fonksiyonları (Ford/Parsons, *Building Evolutionary Architectures*: mimari özelliği koruyan otomatik test).

**Yeni tasarım (v1 adım 1–7'nin yerine):**
1. **Kaçış analizi (önce ölçüm):** E1–E3.5 boyunca Fatih'in bütün düzeltmeleri (logbook, bellek, bu oturum, spec yorumları) tek tabloya; her biri için "hangi halkada yakalanmalıydı, neden kaçtı". Çıktı `.scratch/tasarim-yonetisimi/kacis-analizi.md`; halka başına sayı. Hipotez: en çok 3 ve 4 (karar üretimi, bağlam dağıtımı), sonra 7.
2. **Arayüz envanteri:** her kalıbın bütün örnekleri yan yana (mevcut yürüyüş betiği); sapma sayısı.
3. Kontroller, kaçış analizinin en büyük halkalarından başlayarak; her kontrolün etkinliği ölçülür (bir sonraki iş: E4'te Fatih'in tasarım düzeltmesi sayısı ve kalıp dışı parça sayısı).
   - Halka 1–2: DESIGN.md tek güncel metin; ekran tipleri kataloğu (niyet → tip → parça); değişen ADR işaretlenir; docs:check.
   - Halka 3: spec ve ADR için "etki taraması" adımı (hangi kalıp, hangi parça, hangi önceki karar etkileniyor) — yazanın değil ayrı bir okurun imzası.
   - Halka 4: alan bağlam paketleri — ekran işi brifine DESIGN.md katalogu + ilgili parçalar + açık tasarım kararları otomatik girer (brif şablonu ya da proje skill'i; hook ile ekran dosyası düzenlenince hatırlatma).
   - Halka 5: `src/components/design-system/` değişikliği ayrı onaylı adım (yeni kip/yuva = tasarım kararı).
   - Halka 6: kalıp testi (ekran → tip → parça), görsel regresyon (Playwright ekran görüntüsü karşılaştırması), code-review üçüncü eksen "tasarım uyumu" işi çerçevelemeden.
   - Halka 7: düzeltme defteri (DÖF): her Fatih düzeltmesi → kök halka → eklenen kontrol → sonraki işte etkinliği. Bellek notu yetmez.
4. E3.5'e uygulama, kaçış analizinden sonra: Sıra kuyruk/rehber parçasına; Görevler Peek'e; bilet 09 belgeleri en son.
