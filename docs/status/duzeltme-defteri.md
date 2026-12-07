# Düzeltme defteri

Fatih'in her düzeltmesi bir kontrole bağlanır; kontrolün işe yarayıp yaramadığı sonraki işte ölçülür (DÖF, E3.6 spec K6). Başlangıç kaynağı: [kaçış analizi](../istisare/2026-12-06-tasarim-yonetisimi/kacis-analizi.md) (82 düzeltme, 16 ders kümesi, %72 tekrar) ve [ikinci okur](../istisare/2026-12-06-tasarim-yonetisimi/kacis-ikinci-okur.md). Halkalar: 1 doğru/tek metin · 2 model/ekran tipleri · 3 karar üretimi/etki taraması · 4 bağlam dağıtımı/iş bölümü · 5 ortak taban · 6 doğrulama · 7 öğrenme döngüsü · 8 Fatih ile arayüz.

## Nasıl yazılır

- **Yeni düzeltme:** Fatih bir şeyi düzelttiğinde oturum sonunda (AGENTS.md "Sonda") bir satır eklenir. Var olan kümeye düşüyorsa o kümenin "Sonraki işte gözlenen" hücresine tarih ve tek cümle; yeni bir dersse "Yeni satırlar" tablosuna satır: ders → halka → kontrol → sahip → vade → etkinlik ölçüsü.
- **Kontrol** bir dosya yoludur: test, betik, şablon, belge maddesi. "Dikkat edilecek", "bir göz daha" ya da bellek notu kontrol değildir (kaçış analizi kayıt 51). Kontrol yoksa satır "kabul edilen risk" der ve gerekçesini yazar.
- **Yakalama:** kontrol bir sapmayı Fatih'ten önce yakaladığında (test kırmızı, `docs:check` düştü, kanıtta eksik çıktı) kümenin "Sonraki işte gözlenen" hücresine "yakaladı: tarih, iş" yazılır. Sona erme buna bakar.
- **Bellek notu** ilgili satırda yalnız dosya adıyla anılır (`~/.claude/projects/-Users-fatih-Desktop-gmim-system/memory/`); kontrolün yerine geçmez.
- **Sahip:** Fatih ya da "ajan (oturum)": kontrolü işleten ve satırı güncelleyen.

## Başlangıç: 16 ders kümesi

Halka, kümedeki kayıtların kaçış analizindeki çoğunluk halkasıdır; parantezdeki ikincildir. Doğrulama tarihi hepsinde **E4 kapanışı**; "Sonraki işte gözlenen" o gün yazılır.

| Ders | Kayıtlar | Halka | Kontrol (gerçek yer) | Sahip | Vade | Etkinlik ölçüsü | Bellek notu | Sonraki işte gözlenen |
|---|---|---|---|---|---|---|---|---|
| **A** Öneri gösterilmedi, teslim görünmüyor | 11, 16, 24, 25, 39, 44, 50, 55, 64, 78 | 8 | K5 teslim kapısı: [AGENTS.md](../../AGENTS.md) "Sonda" ilk satırı (teslim git içinde tıklanabilir yolda) | ajan (oturum) | E4 | E4'te A'ya düşen düzeltme 0 | `tasarim-sunum-bicimi.md`, `tuval-adresleri.md` | — |
| **B** Öneri sığ: çıta, alet, bütün taranmadı | 2, 4, 10, 32, 33, 53, 57, 60, 77, 82 | 3 | Dolaylı: `ambition` skill'i ([AGENTS.md](../../AGENTS.md) "ambition ile zincir") ve K1 etki taraması ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md), `bun run docs:check`) | ajan (oturum) | E4 | E4'te B'ye düşen düzeltme 0; E4 spec'i ve kayıtları `docs:check` etki hatası 0 | `arac-taramasi-kapsami.md`, `once-bul-sonra-toplu-duzelt.md` | — |
| **C** Telefon unutuldu, denetlenmedi | 12, 29, 37, 38 | 6 (7) | K3 kanıt kapısı 390 px görüntü: [ADR-0034](../decisions/ADR-0034-kanit-kapisi.md) m1, [issue-tracker.md](../agents/issue-tracker.md) "Kanıt kapısı", [ekran listesi](../design/urun-temeli/ekran-listesi.md) §4 | ajan (oturum) | E4 | E4 biletlerinde 390 px görüntüsü eksik bilet 0; C'ye düşen düzeltme 0 | — | — |
| **D** Skill ya da süreç adımı çağrılmadı | 6, 30, 31, 36, 41, 71 | 6 (4) | K3 skill kanıtı: [skill-kaniti.md](../runbooks/skill-kaniti.md), `scripts/olcum/skill-kaniti/`, `src/test/skill-kaniti.test.ts`; brifte "Skill sırası" ([brif.md](../agents/brif.md) ortak kural 4) | ajan (oturum) | E4 | E4 biletlerinde skill kanıtında eksik skill 0 | — | 2026-12-07, E3.6: Fatih "impeccable, hallmark … kullanıyor musun?" diye sordu; görünüş değiştiren 07, 11 ve 15'in Skill sırasında tasarım skill'i yoktu, ana oturum ekledi. Kanıt betiği yalnız yazılı sırayı denetler, eksik yazılmış sırayı görmez (bilet 14) |
| **E** Görsel özensiz, çizim bakılmadan | 21, 34, 42, 48, 49, 65, 80 | 6 | Dolaylı: K3 kalıp testi `src/test/kalip-uygunlugu.test.ts` (ham değer taraması dahil) ve görsel kapı ([gezinme modeli](../design/urun-temeli/gezinme-modeli.md) §8) | ajan (oturum) | E4 | Kalıp testi yeşil; envanter artışı 0 ([arayuz-envanteri.md](../runbooks/arayuz-envanteri.md)); E'ye düşen düzeltme 0 | `prototip-gercek-parcalarla.md` | — |
| **F** Kayıt/geçiş kopuk, kişi kayboluyor | 14, 46, 47, 54, 58, 75, 76 | 2 (3) | [ADR-0029](../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md) m10 ve gezinme yürüyüşü ([gezinme-yuruyusu.md](../runbooks/gezinme-yuruyusu.md), `src/test/gezinme-kurali.test.ts`); [DESIGN.md](../../DESIGN.md) "Ekran tipleri ve gezinme" | ajan (oturum) | E4 | E4 yürüyüşünde kopuk geçiş 0 | `kopuk-gecis-onlemi.md`, `gmim-portal-yenileme.md` | — |
| **G** Yerleşim/genişlik kararının etkisi taranmadı | 35, 56, 69, 79 | 3 (5) | K1 etki tablosu ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md), `docs:check`); kalıp testi ortak parçaya manifestoda olmayan kip eklenmesini düşürür (`src/test/kalip-uygunlugu.test.ts`) | ajan (oturum) | E4 | `docs:check` etki hatası 0; kalıp testi yeşil; G'ye düşen düzeltme 0 | — | — |
| **H** İstek dar ya da yanlış anlaşıldı | 1, 3, 18, 52, 59 | 8 | K5 geri okuma: [AGENTS.md](../../AGENTS.md) "Oturum → Başta" ilk cümle (madde sayısı mesajdaki istek sayısına eşit) | ajan (oturum) | E4 | E4'te H'ye düşen düzeltme 0 | `erisilebilirlik-gezinme-mesafesi.md`, `urun-vizyonu-ve-benimseme.md` | — |
| **I1** Tek güncel metin yok | 7, 61, 66, 81 | 1 | K2: [DESIGN.md](../../DESIGN.md) tek kaynak ve [AGENTS.md](../../AGENTS.md) "Tasarım işi" ilk paragraf; [ADR-0033](../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md); karşı işaret denetimi `docs:check` ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md) m2) | ajan (oturum) | E4 | `docs:check` karşı işaret hatası 0; I1'e düşen düzeltme 0 | `karar-kaydi-ve-hafif-surec.md` | — |
| **I2** Proje ölçeği ve risk iştahı | 8, 13 | 1 | **Kabul edilen risk.** Gerekçe: gönüllü, resmi olmayan yan proje; yalnız bütünlük ve geri dönüş önemli, parolaları yöneticiler verdi. Ölçek AGENTS.md giriş paragrafında, [PRODUCT.md "Capabilities and Constraints"](../../PRODUCT.md#capabilities-and-constraints) bölümünde ve [ADR-0003](../decisions/ADR-0003-hafif-calisma-ve-yayin-duzeni.md)'te yazılı; ayrı kontrol eklenmez | Fatih | E7 | E7'ye kadar I2'ye düşen düzeltme 0; düşerse kabul geri alınır, kontrol yazılır | `guvenlik-risk-istahi.md` | — |
| **K** Yan oturuma yanlış/eksik bağlam | 15, 19, 20, 68 | 4 | K4 bağlam paketi: [brif.md](../agents/brif.md) şablonu, bilet "Kalıp" ve "Kanıt" ([issue-tracker.md](../agents/issue-tracker.md)); [ADR-0034](../decisions/ADR-0034-kanit-kapisi.md) m3–4 | ajan (oturum) | E4 | E4 brifleri şablondan; K'ye düşen düzeltme 0 | `oturumlara-yalniz-karar-gonder.md` | — |
| **L** İş bölümü, model, alt ajan | 9, 17, 28, 67 | 4 | [brif.md](../agents/brif.md) şablonunda "Model ve efor" satırı (alt ajan açılmadan Fatih'e yazılır) | ajan (oturum) | E4 | E4 briflerinde model/efor satırı eksik 0; L'ye düşen düzeltme 0 | `tasarim-calisma-bicimi.md`, `codex-cli-is-gucu.md` | 2026-12-07, E3.7: Fatih "buradakiyle gönderiyorsun de mi?" dedi; ajan dış göz için Antigravity yerine dış claude CLI'ı denedi. |
| **J** ambition ile skill akışı çatışıyor | 45, 74 | 1 | [AGENTS.md](../../AGENTS.md) "Agent skills → ambition ile zincir" | ajan (oturum) | E4 | E4'te J'ye düşen düzeltme 0 | — | — |
| **M** Alan terimi, sözlük | 62, 63 | 1 | [domain.md](../agents/domain.md) "Sözlüğün dilini kullan" ve [code-review.md](../agents/code-review.md) Standards "Sözlük kuralı"; [GLOSSARY.md](../../GLOSSARY.md) | ajan (oturum) | E4 | E4 code-review'da sözlük ihlali işaretlenir; M'ye düşen düzeltme 0 | — | — |
| **N** Doğrulanmamış iddia | 5, 23 | 6 | K3 kanıt kapısı: [ADR-0034](../decisions/ADR-0034-kanit-kapisi.md) m1–2 ("bitti" önce makine çıktısıyla) | ajan (oturum) | E4 | E4'te N'ye düşen düzeltme 0 | — | — |
| **P** Görsel biçim niyetsiz ve skill'siz | 72, 73 | 3 | Daraltılmış ADR-0027 ([ADR-0033](../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md) m2) ve bilet "Kalıp" bölümü ([issue-tracker.md](../agents/issue-tracker.md)); [DESIGN.md](../../DESIGN.md) "Kalıp kataloğu" | ajan (oturum) | E4 | E4 biletlerinde "Kalıp" boş bilet 0; P'ye düşen düzeltme 0 | `once-niyet-sonra-bicim.md`, `spec-gorsel-bicim-skillsiz-yazilmaz.md` | — |

Tekil kayıtlar (22, 26, 27, 40, 43, 51, 70) küme değildir; tekrar ederse yeni satır olur.

## Yeni satırlar

| Tarih | Düzeltme (Fatih'in sözü, kısa) | Ders | Halka | Kontrol | Sahip | Vade | Etkinlik ölçüsü |
|---|---|---|---|---|---|---|---|
| 2026-12-07 | "tekrar tekrar benzeri kararları benzeri şekilde soruyorsun" (E3.6: beş soru turunun hepsi "evet, önerdiğin gibi" ile cevaplandı) | Kayıtlı karar ya da kural (spec, ADR, DESIGN.md, ekran listesi) önerinin yönünü zaten belirliyorsa ajan karar verir ve tek satırla bildirir; Fatih'e yalnız yeni bir yön sorulur | 3 | [AGENTS.md](../../AGENTS.md) "Kim karar verir" tablosunun ajan sütunu ve "kayıtlı karar tekrar sorulmaz" kuralı | ajan (oturum) | E4 | E4'te Fatih'e sorulan ve kayıtlı bir kuralla cevaplanabilen soru sayısı → 0 |
| 2026-12-07 | "Sizi rahatsız eden şeyin hangisi olduğunu bilmiyorum" deyince: "3.6'nın esas çıkış sebebini bile bilmiyorsun" (Sıra açılışta tam tablo, seçimle sağdan bölme açıyor; E3.6 bu ekrandan çıktı) | Kabul, spec'in Problem Statement'ındaki somut durumu tarayıcıda referans ekranla yan yana yeniden üretir; "bilet çözüldü" kaydı amacın tuttuğunun kanıtı değildir. Kontroller durum düzeyinde ölçer (açılış hâli) | 6 | E3.7 spec ([2026-12-07-e3-7-kapanmis-isler-sorveyi.md](../specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md)): ön koşul açılış hâli ölçümü ve kabulün Problem Statement'ı yeniden üretmesi | ajan (oturum) | E3.7 | E3.7 sörveyi `6a8860d`'de Sıra açılış hâlini kırmızı verir; E4'te bu kümeye düşen düzeltme 0 |
| 2026-12-07 | "Ben sana düzeltmeye başla demedim" (bulunan sapma için sormadan ajan başlatılacağı söylendi) | "Kayıtlı kural yön veriyorsa sorma" yalnız Fatih'in başlattığı işin içindeki kararlar için; yeni iş başlatmak Fatih'in "yap"ını bekler ve önce işin kayıtlı yeri aranır (sözleşme v5: düzeltme hatayı üreten işte) | 3 | AGENTS.md "Kim karar verir" tablosu; bellek notu `karar-sorma-esigi.md` (sınır) | ajan (oturum) | E4 | E4'te sorulmadan başlatılan iş 0 |
| 2026-12-07 | "opus u claude cli ile gödner demedim buradakiyle gönderiyorsun de mi?" | Kullanıcı bu araçtaki modeli söylediğinde dış CLI (claude/codex) varsayılmaz; mevcut platformun yerel araçları (swarm/model seçimi) doğrulanır, kısıt varsa önce açıkça bildirilir | 4 | [brif.md](../agents/brif.md) ve [AGENTS.md](../../AGENTS.md) "Kim karar verir" (yeni araç/CLI) | ajan (oturum) | E4 | E4'te dış CLI varsayımı 0 |
| 2026-12-07 | "agents md okuyup çöpe mi atıyorsun sen kayıtlarını düzgün yap." | Oturum kapanışında AGENTS.md "Sonda" 1–7 maddeleri (özellikle madde 4 INDEX/CURRENT güncelliği ve madde 6 düzeltme defteri) eksiksiz denetlenmeden kapanış raporu yazılmaz; oturumdaki her Fatih düzeltmesi kapanış commit'inden önce deftere girer | 6 | [AGENTS.md](../../AGENTS.md) "Oturum → Sonda" maddeleri 4 ve 6 + [duzeltme-defteri.md](duzeltme-defteri.md) | ajan (oturum) | E4 | E4 kapanışında eksik oturum kaydı 0 |

## E4 kapanışı: tekrar oranı

Ölçüm maddesi [ekran listesi](../design/urun-temeli/ekran-listesi.md) E4 satırında. Yöntem:

1. E4 süresince Fatih'in düzeltmeleri kaçış analizindeki yöntemle toplanır (konuşma kayıtları, insan mesajları).
2. **İki okur:** işi yapmamış iki ajan düzeltmeleri birbirini görmeden halkaya ve bu defterin kümelerine sınıflar; uyum yüzdesi ve Cohen kappa raporlanır.
3. **Tekrar oranı** = defterde zaten bir satırı olan derse düşen düzeltme / bütün düzeltmeler.
4. Hedef **< %30**, kabul **< %40**. %40 ve üstü "kontroller tutmadı" sayılır: en çok tekrar eden kümenin kontrolü kök nedene (5 neden) döner ve satır güncellenir.
5. Sonuç her kümenin "Sonraki işte gözlenen" hücresine ve bu bölüme yazılır.

## Sona erme

E7 sonunda "Sonraki işte gözlenen" hücresinde hiç "yakaladı" notu olmayan kontrol gözden geçirilir: gereksizse kaldırılması Fatih'e önerilir (kontroller de sediment olmaz). Kaldırma Fatih kararıdır.


- 2026-12-07 · E3.7-01, E3.5-14. Bir ekran ortak parçayı kullanırken açılış davranışı yine sapabilir. Kontrol, kullanıcı seçim yapmadan açılışı ve sonraki seçimin yerleşimini ayrı ölçer. [Arayüz envanteri](../runbooks/arayuz-envanteri.md#kuyruk-açılışlarını-karşılaştırmak).
- 2026-12-07 · E3.5-15. Eski sürümde çağrılmamış koşul, başka bir bilet paneli geri getirince çalışabilir. Kaldırmadan hemen önce güncel uçtaki davranış testiyle dene. [Görevler geçmiş testi](../../src/components/entity/open-record-stack.screen.test.tsx).


- 2026-12-07 · E3.7. İşin içindeki geri alınabilir uygulama kararlarını oturum alır. Fatih'e ayrılmış bir karar çıkarsa soru, öneri ve gerekçesiyle sorulur. [Karar tablosu](../../AGENTS.md#kim-karar-verir).
- 2026-12-07 · E3.7. Kullanıcıya görünür metinde spec'in adı ve yerleşik terimleri kullanılır. Bu işin yürütülmesi “sörvey koşusu”, aşaması “otomatik kontroller”. [Spec](../specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md).
- 2026-12-07 · E3.7-03. Bir durumun ölçülmesiyle kuralın o durumda uygulanması ayrı ayrı doğrulanır. Açık kayıt ve yığın için taşma girilen regresyon testi iki kanıtlı tek bulgu bekler. [Kontrol](../../src/test/envanter-sorvey.test.ts).
- 2026-12-07 · E3.7-03. Makine kontrollerinin 0 bulgusu ile iki görsel okumanın 9 bulgusu ayrı kanıtlardır. E3.7'de 15–30 bulgu tahmin edilmişti, bu örneklemde 3 bulgu E3.7'ye düştü. Görsel kabulde aynı örneklem iki kişiyle okunur ve ayrılıklar adlandırılmış kurala bağlanır. [Okur uyumu ve bulgular](../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#okur-kararları).
