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

---

## v3 — Ölçüm sonuçları ve önerilen kontroller (2026-12-06)

**Kaçış analizi** (`kacis-analizi.md`): 30 Kas–6 Ara, 82 düzeltme; 59'u (%72) daha önce yapılmış bir düzeltmenin tekrarı; 16 dersin hepsi en az bir kez tekrar düzeltildi. İkinci okur (Sonnet, kör, `kacis-ikinci-okur.md`): uyum 57/82 (%70), Cohen kappa 0,64 (önemli ölçüde uyum). İki okurda halka sayıları: 1: 11/9 · 2: 5/12 · 3: 18/18 · 4: 12/13 · 5: 1/1 · 6: 15/11 · 7: 5/5 · 8 (insan arayüzü, yeni): 15/13. En sık ayrılık 3↔2 ve 6↔3. Sağlam sonuç: halka 3 birinci; 8, 4 ve 6 ikinci grup; 1+2 birlikte 16–21.

**Arayüz envanteri** (`envanter.md`, görüntüler `local-artifacts/olcum/envanter/2026-12-06/yan-yana.html`): 6 kalıbın 5'inde birden fazla uygulama (tahmin: ≥3). Liste+kayıt masaüstünde 4 kap (kuyruk, Sıra yan kabı, Peek, tam sayfa) + Takvim açılır kartı; üzerine gelme zemini Onaylar %68 / Personel %93 (`row.tsx:106` bağlantıda, seçili zemin `:150` satırda); kuyruk ve 1280 Sıra satırı 61 px iki satır (DESIGN.md :288 44 px, :292 40 px — kendi içinde çelişki; E1'den açık); sayfa başlığı DESIGN.md :265 24/600, uygulama 13/500. Yeni hata: Temsilci Sıra yan kabında kişi bağlantısına basınca `/people/<id>` (menü değişir).

**Tahminlerin sonucu:** halka 3 birinci — tuttu; halka 4 ikinci — tutmadı (dördüncü); halka 7 birincil değil ama tekrar oranı (%72) en büyük çarpan; envanter ≥3 kalıp — tuttu (5).

**Önerilen kontroller (sıra: kaçış büyüklüğü × tekrar):**

| # | Halka | Kontrol | Makine/insan | Etkinlik ölçüsü (E4'te) |
|---|---|---|---|---|
| K1 | 3 (+2) | Karar etki taraması: ADR ve spec'te zorunlu "Etki" tablosu (ekran tipi, kalıp, parça, değişen ADR, DESIGN.md satırı); `docs:check` bölümü ve değişen ADR'nin Status işaretini denetler; yazmayan bir ajan okur | docs:check + ikinci okur | Bir kararın 3 gün içinde başka kararla değişme sayısı |
| K2 | 1+2 | Tek doğru: DESIGN.md arayüz+kullanım için tek güncel kaynak; ekran tipleri ve kalıp kataloğu (niyet → tip → parça) içinde; tuval otoritesi kalkar; mutabakat (envanter çelişkileri + DESIGN.md iç çelişkileri) | belge + docs:check | DESIGN.md ↔ ADR çelişen satır: ≥6 → 0 |
| K3 | 6 | Kalıp uygunluk fonksiyonu: envanter betiği repoya (`scripts/olcum/envanter/`), kalıp başına farklı uygulama sayısı temel çizgiyle karşılaştırılır, artarsa kırmızı; ekran → kalıp → parça manifest testi | makine | Kalıp başına uygulama: 5 kalıpta >1 → 1 (adlı istisnalar hariç) |
| K4 | 4 | Bağlam paketi: ekran işi brifi/şablonu DESIGN.md katalog satırını, parçaları, açık tasarım kararlarını ve "parça yoksa dur"u otomatik taşır (bilet şablonunda "Kalıp" bölümü) | şablon | Brifte katalog satırı olmayan ekran işi: 0 |
| K5 | 8 | Geri okuma ve teslim kapısı: çok maddeli istek işe başlamadan madde madde geri okunur; teslim git içinde tıklanabilir yol; AGENTS.md'de (Codex da okur) | insan | "Yanlış anladın" türü düzeltme |
| K6 | 7 | DÖF defteri: her Fatih düzeltmesi → kök halka → eklenen kontrol → sonraki işte etkinliği; bellek notu kontrole bağlanır | defter | Tekrar oranı %72 → < %30 |

**E3.5'e uygulama (K2–K3 kurulduktan sonra, ilk etkinlik sınavı):** Sıra → kuyruk yerleşimi parçası; Görevler masaüstü → Peek (E4'e kadar); üzerine gelme zemini tam satır; satır yüksekliği ve sayfa başlığı mutabakatta karar; Sıra yan kabındaki kişi bağlantısı hatası; bilet 09 belgeleri en son.

**Fatih (2026-12-06), doğrulama:** "evet olduğunu kanıtlaması gerekli" — "bitti" kanıtla söylenir: komut çıktısı, ekran görüntüsü, ve skill çağrısının kaydı (ajan konuşma kaydındaki Skill çağrısı makineyle sayılabilir). K3'e eklenir.

**Kapsama (mevcut plan, `ekran-listesi.md` §4 ve §6, `gezinme-modeli.md` §8, E3.5 bilet 09):** K1 kısmen (§6 "etki alanı: aynı ekran tipindeki bütün ekranlar", "değişecek ADR"; parça/kalıp, DESIGN.md satırı, ikinci okur ve makine denetimi yok) · K2 kısmen-zayıf (bilet 09 DESIGN.md gezinme bölümünü günceller; mutabakat, katalog, tuval otoritesi yok) · K3 kısmen (§8.1 elle CSS taraması ve §8.2 yazı/renk sayımı token düzeyinde; kalıp düzeyinde ölçüm yok — dört kap bu kapıdan geçti; §8.3 bağımsız inceleme ve §8.4 Fatih'in gözü var ama E3.5'te henüz çalışmadı) · K4 yok · K5 yok · K6 yok · kanıt kapısı (skill çağrısı) yok.

---

## v4 — Yayılım: yeni düzen öbür spec ve biletlere nasıl geçer (2026-12-06)

Fatih: "bu yeni yapı diğer spec ve ticketleri etkileyecek ama onlar hala eskisi gibi mi düşünecekler … 3.6 mı olacak … öneri sunup işten kaçma".

**Çıta (menzil):** klas kuralı değişikliğinde yürürlük ve geriye dönük uygulama ayrımı (yeni inşalar için yürürlük tarihi; inşası süren gemiler için "değişiklik bildirimi" ve yeniden gözden geçirme); konfigürasyon yönetiminde temel çizgi (baseline) + açık iş kalemlerine değişiklik bildirimi (ISO 10007).

**Gerçek durum (yoklandı):**
- E4–E7'nin spec'i ve bileti **yok** (`docs/specs/` yalnız E1, E2, E3, E3.5; `.scratch/` yalnız e1, e2, e3, e3-5, urun-temeli). Onları yazacak oturum şu kaynaklardan düşünür: `ekran-listesi.md` satırı + §4 ortak kapı + §6 "Spec'te mutlaka bulunacaklar" → `docs/agents/domain.md` okuma sırası → `/to-spec` ve `/to-tickets` (Matt Pocock skill'leri, `docs/agents/*.md`'yi okur) → `issue-tracker.md`. **Bu kaynaklar değişmezse E4–E7 eski düzenle yazılır.**
- Eski düzenle yazılmış ve açık olanlar: E3.5 (bilet 09 sürüyor; ADR-0029 madde 2 Sıra satırı; tasarım sapmaları), güvenlik/görünürlük spec'i (onay bekliyor), mimari derinleştirme spec'i (incelemeye açık), portal yenileme istişaresi (onay bekliyor), Ş1–Ş3 şema paketi.

**Yayılım tablosu (her kontrol nereye yazılır ki sonraki her iş kendiliğinden uysun):**

| Kontrol | Yazılacağı yer (enjeksiyon noktası) | Etkisi |
|---|---|---|
| K1 etki taraması | `ekran-listesi.md` §6 "mutlaka bulunacaklar" + `issue-tracker.md` spec bölümleri + `docs/decisions/TEMPLATE.md` "Etki" bölümü + `docs:check` | Her yeni spec/ADR etki tablosuz geçemez |
| K2 tek kural kitabı | DESIGN.md (mutabakat sonrası) + `domain.md` "DESIGN.md tek güncel kaynak; ADR gerekçe" + AGENTS.md "Tasarım işi" | Okuma sırası tek kaynağa iner |
| K3 kalıp kontrolü + kanıt | `scripts/olcum/envanter/` + kalıp manifest testi (`src/test/`) + `ekran-listesi.md` §4 ortak kapı + `gezinme-modeli.md` §8'e madde | Her iş "bitti" demeden makine kanıtı |
| K4 brif/bağlam paketi | `issue-tracker.md` bilet şablonuna "Kalıp" bölümü (katalog satırı, parçalar, "parça yoksa dur"); AGENTS.md "Oturum" | Alt ajan aldığı bilette kuralı görür |
| K5 geri okuma ve teslim | AGENTS.md (Codex da okur) | Her oturum |
| K6 DÖF defteri | `docs/istisare/…/dof-defteri.md` → kalıcı yer E3.6'da; AGENTS.md "Sonda" maddesi | Her düzeltme kontrole bağlanır |

**Açık işlere değişiklik bildirimi:** E3.6 kapanırken her açık iş için tek satır: "yeni düzene göre gözden geçirildi: değişiklik yok / şu değişti". E3.5'in tasarım düzeltmeleri E3.6'nın kabul sınavıdır (K2–K3 E3.5 üzerinde yeşil olmadan E3.6 bitmez).

**Ad:** E3.6 (öneri). Gerekçe: ekran listesindeki sıra E1 → … → E3.5 → **E3.6** → E4; E3.5 de ekran değil, bütün ekranları kesen bir işti (gezinme kuralı); emsal aynı. E4'ün bağımlılığı "E3.6" olur.

**Şimdi yapılan (onay beklemeden, geri alınabilir, yalnız çözümleme):** K2'nin ilk adımı mutabakat + kalıp kataloğu taslağı (Opus orta efor alt ajan, çıktı bu klasörde). Spec'i `/to-spec E3.6` ile Fatih başlatır (AGENTS.md: zincir skill'lerini model çağıramaz); spec'in girdisi bu sözleşme ve mutabakattır.

---

## v5 — Düzeltmeler nereye (Fatih: "3.5'i düzgünce bitirelim … düzeltme işlerini nereye koyacağımızı", 2026-12-06)

Ölçüt: düzeltme, hatayı **üreten işin** içinde kapanır; o işten önce var olan sapma, doğru değeri seçecek mutabakatın içinde kapanır.

| Düzeltme | Kaynağı | Nereye | Bilet |
|---|---|---|---|
| Sıra ayrı yan kap, 1280'de iki satır | E3.5 bilet 03 + ADR-0029 madde 2 | E3.5 | 10 |
| Görevler masaüstü tam sayfa | E3.5 (benim brifim, `7aa8c85`) | E3.5 | 11 |
| Sıra kabında kişi → Personel; Hesap'ta "‹ Gelen kutusu" | E3.5 | E3.5 | 12 |
| Görsel kapı, kanıt (skill listesi, envanter yeniden koşusu), belgeler | E3.5 kabulü | E3.5 | 09 (güncellendi) |
| Üzerine gelme zemini %68/%93 (`row.tsx:106`) | E1 öncesi/`Row` | E3.6 (K2 mutabakatı + K3'ün ilk hedefi) | — |
| Kuyruk satırı 61 px; DESIGN.md 44/40 px iç çelişkisi | E1'den açık | E3.6 | — |
| Sayfa başlığı DESIGN.md 24/600, uygulama 13/500 | ADR-0013/0016 ile DESIGN.md çelişkisi olabilir | E3.6 | — |
| Takvim açılır kart, DESIGN.md "bloğa tıklayınca Peek" | Envanter hatası: ADR-0017 madde 4 açılır kartı onaylıyor; DESIGN.md:422 eski (mutabakat) | E3.6 (yalnız DESIGN.md metni) | — |
| Duyuru kaynak ekranda açılmıyor (ADR-0029 istisnası) | E3.5 kapsam dışı | E4/E5 | — |

E3.5'in kapanış sırası: 10 ve 11 (paralel) → 12 → 09 (ölçüm, görsel kapı, kanıt, belgeler) → Fatih'in gözü → main'e birleşme (Fatih) → E3.6. Envanter betiği geçici olarak `local-artifacts/olcum/envanter/betik/` (repoya E3.6 K3'te girer).
