# UI/UX için "improve-codebase-architecture" benzeri skill — istişare (2026-12-03)

Tür: istişare. Hizmet ettiği sonuç: portalın ekranlarında yerleşim, hiyerarşi, tipografi ve hareket sorunlarının her turda bulunup sırayla düzeltilmesi. Ölçü: bir turun ekran görüntüsüyle kanıtlı ≥3 aday üretmesi ve seçilen adayın önce/sonra görüntüsüyle kapanması. Karar: kendi skill'imizi mi yazalım, dışarıdan mı kuralım.

## 1. İstenen ve önerim

İstenen: Matt Pocock'un `improve-codebase-architecture` döngüsünün (keşif → adaylar HTML raporda önce/sonra çizimiyle → kullanıcı seçer → grilling → uygulama) arayüz karşılığı.
Önerim: dışarıdan yeni skill kurmak yerine, elimizdeki `impeccable` sözlüğü ve rubriği üstüne ince bir **sürücü skill** yazmak. Pocock'un skill'i de kendi başına kural taşımaz; `codebase-design` sözlüğünü çağırır. Bizde o sözlük `impeccable` (critique-rubric, layout, typeset, animate).

## 2. Tür

Derinlik (iş çok iyi yapılsın) + menzil (yazılım mimarisi döngüsünü tasarım denetimine taşımak).

## 3. Çıta

- Pocock `improve-codebase-architecture` (mattpocock-skills 1.3.1): hot-spot kapsamı, alt ajan keşfi, önce/sonra kartlı HTML rapor, güç rozeti, ADR ile tekrar önermeme.
- `impeccable critique` (4.12.0): A/B iki bağımsız alt ajan, Nielsen 0–4, persona yürüyüşü, P0–P3.
- bencium `design-audit` (MIT): 15 boyut, aşamalı plan, onaylanan maddeyi uygula.
- ibelick `improve-ui` (MIT): her aday için sözleşme + çalışma yolu + tek düzeltme kanıtı, sonra çürütme denemesi; en çok 3 aday.
Bizim farkımız: adayın kendisi gerçek ekran görüntüsü + önerilen hâlin çizimi; reddedilen aday ADR/ignore'a yazılıp tekrar önerilmez; düzeltme önce/sonra görüntüyle kapanır.

## 4. Neden "sorun yok" çıkıyor (kanıt)

Tam yöntemle koşulan turlar sorun buldu: `docs/design/2026-11-30-ekran-elestirisi.md` (10 bulgu, Nielsen 20/40), `.impeccable/critique/2026-12-03T06-48-36Z__src-features-calendar.md` (26/40, 3×P1, 2×P2).
"Sorun yok" diyen satırlar mekanik kapılardan geliyor: `sloplint: clean. 0 FAIL` (`docs/design/2026-12-01-prototip-kontrol.md:127`), `impeccable detect … 0 bulgu` (`2026-11-30-ekran-elestirisi.md:75`), taşma M3 "Geçti" (`2026-12-01-telefon-masaustu-denetimi.md:207`). Bu araçlar hiyerarşi ve yerleşimi yargılamaz; `layout.md` de "A clean scan cannot prove hierarchy or rhythm" der.
Nedenler:
1. Mekanik kapı geçti → "temiz" sanıldı. Yargı turu (Assessment A) atlanınca hiyerarşi hiç sorgulanmıyor.
2. Yapan ajan kendi işini denetliyor. Bağımsız gözden geçiren (alt ajan, işi yapmayan) yoksa sonuç iyimser.
3. Skill adı geçiyor ama çağrılmıyor (AGENTS.md madde 7 bunu zaten uyarıyor).
4. Kod okunarak yargı veriliyor; ekran görüntüsü olmadan yerleşim görülmez.
5. Bulgular kalıcı bir kuyrukta değil; her tur sıfırdan başlıyor, önceki P1'ler unutuluyor.
6. Kapsam yok: "siteye bak" çok geniş; Pocock'un git hot-spot adımı bizde yok.

## 5. Ham madde ve doğrulama

- Okundu: `~/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/1.3.1/skills/engineering/improve-codebase-architecture/SKILL.md`; `.claude/skills/impeccable/SKILL.md`, `reference/critique.md`, `reference/layout.md`; `.claude/skills/hallmark/references/review-finish.md`.
- skills.sh (2026-12-03): impeccable 456.6K kurulum, frontend-design 1.2M, web-design-guidelines 939.4K, ui-ux-pro-max 488.4K, hallmark 138.0K, emil-design-eng 505.5K. Hiçbiri tam "tara → aday raporu → seç → düzelt" döngüsü değil.
- Okunan dış SKILL.md'ler: bencium design-audit, ibelick improve-ui, vercel web-design-guidelines (yalnız kod, `file:line`), borghei design-auditor (ekran yok, MIT+Commons Clause), Leonxlnx taste-skill (yeni pazarlama sitesi; her oturum sonunda Stop hook çalıştırır — uygun değil).

## 6. Yeni bilgi hipotezi

Tahmin: aynı ekranda bağımsız alt ajan + ekran görüntüsü ile koşulan tur, ajanın kendi "kontrol ettim" turuna göre en az 3 kat daha fazla P1/P2 bulur.

## 7. Tasarım (Fatih "yap" derse)

Skill adı: `improve-ui` (repo içi, `.claude/skills/`). `skill-creator` ile yazılır, `writing-for-agents` ile gözden geçirilir.
1. Kapsam: kullanıcı yön verdiyse onu al; yoksa `git log` ile son değişen ekranlar + rol × genişlik matrisi. Bitti: hedef ekran listesi.
2. Görüntü: `docs/design/olcum/capture.mjs` ile staging verisinde 1440/390, Temsilci/Ar.Gör. Bitti: görüntü dosyaları.
3. Bağımsız inceleme: işi yapmamış alt ajan; girdisi yalnız görüntüler + `critique-rubric.md` + `layout.md` soruları (squint testi, gruplama, ritim, yoğunluk) + `typeset.md` + hareket için `review-animations`. Ayrı alt ajanda `impeccable detect` + sloplint. Bitti: iki ayrı çıktı.
4. Aday kanıtı (ibelick): her aday için kural/DESIGN.md maddesi, ekran görüntüsünde yeri, tek somut düzeltme; sonra çürütme denemesi. Bitti: 3–6 aday.
5. HTML rapor (Pocock iskeleti): kart başına dosyalar, sorun, çözüm, gerçek görüntü + önerilen hâl çizimi, güç rozeti (Güçlü / Denemeye değer / Spekülatif), en üstte önerilen ilk aday. Bitti: `$TMPDIR/ui-review-<zaman>.html` açıldı.
6. Seçim → `grilling` → ilgili impeccable alt komutu (`layout`, `typeset`, `animate` …) ile uygulama → aynı görüntüleri yeniden çek, önce/sonra. Bitti: görüntü çifti + testler.
7. Reddedilen aday yükleyici gerekçesiyle `.impeccable/critique/ignore.md` ya da ADR'ye; açık adaylar kalıcı kuyrukta.

## 8. Ölçü

Hakem: işi yapmayan alt ajan + `impeccable detect` + önce/sonra görüntü. İlk deneme Takvim dışındaki bir ekranda (ör. Onaylar) yapılır; 2026-11-30 bulguları ile karşılaştırılır.

## 9. Önerdiğim karar

Kendi `improve-ui` skill'imizi yazalım; bencium/ibelick'i kurmayalım, iyi fikirlerini alalım. Neden: yeni bağımlılık yok, impeccable zaten kurulu ve projeye bağlı (PRODUCT.md, DESIGN.md), dış skill'lerde görsel aday raporu yok.

## 10. Çerçeve dışı

- skills.sh kurulum sayısı kalite ölçüsü değildir; sayım yönteminin açıklaması bulunamadı.
- `ui-ux-pro-max` başvuru veritabanı, denetim değil; gerekirse ayrı değerlendirilir.

## 11. Ek tur (Fatih'in soruları, aynı gün)

### improve-codebase-architecture neden genel değil, nasıl öneri üretiyor

Kural listesi taşımıyor. Dört şeyle çalışıyor (`SKILL.md`, `codebase-design/SKILL.md`, `HTML-REPORT.md` okundu):
1. **Tek kuram + işlem testi:** derin modül; "silme testi" (modülü silersen karmaşıklık kaybolur mu, N yere mi dağılır). Her aday bu testten geçer.
2. **Sabit sözlük:** module, interface, seam, depth, leverage, locality. Başka sözcük yasak; belirsiz öneri yazılamıyor.
3. **Projenin kendi gerçeği:** GLOSSARY.md adları, ADR'ler (tekrar önerme yok), `git log` sıcak noktaları.
4. **Keşfeden ajan kodun gerçek kullanıcısı:** alt ajanın gezinirken çektiği zorluk doğrudan kanıt (AI-navigability).
Tasarımdaki fark: ajan ekranın kullanıcısı değil. Zorluğu kendisi hissetmez; rol ve görevle **vekil kullanıcı** yürütülmeli (bilişsel yürüyüş). Bu yapılmazsa çıktı genel kontrol listesine döner.

### Kullanılabilirlik ölçümü yok (doğrulandı)

`docs/design/2026-12-01-telefon-masaustu-denetimi.md` M1–M17: taşma, dokunma hedefi, CLS, klavye, form yüksekliği. Hepsi ergonomi/teknik. Görev başarısı, görev süresi, hata, yanlış dönüş, SEQ/SUS hiç ölçülmedi. Nielsen puanı uzman yargısıdır, ölçüm değildir.
Alanın yöntemi: görev tabanlı kullanılabilirlik testi (5 kullanıcı, başarı oranı, süre, hata, görev sonrası tek soru SEQ, sonda SUS). Ajanla yapılabilen vekil: bilişsel yürüyüş (Wharton/Polson) — role ve göreve göre yalnız ekrandan ilerleyen alt ajan; adım, yanlış dönüş, "ne yapacağımı bilmiyorum" anları; tuş düzeyi modeli (KLM) ile süre tahmini. Gerçek ölçüm için 3–5 Ar.Gör ile 20 dakikalık görev testi.

### Kapsam (her mercek bir işlem testiyle)

| Mercek | İşlem testi |
|---|---|
| Görev akışı / kullanılabilirlik | Rol × ilk 5 görev bilişsel yürüyüşü; başarı, adım, yanlış dönüş |
| Hiyerarşi ve yerleşim | Bulanıklaştırılmış ekran görüntüsünde (squint) birincil öğe ve grup sırası |
| Yerinde görme (ADR-0006) | Bağlantı olmayan ad/kayıt sayısı; önizleme açılıyor mu |
| Tutarlılık | Aynı öğenin ekranlar arası yan yana dökümü (düğme, satır, rozet, başlık) |
| Tipografi ve aralık | Hesaplanmış stil dökümü: kullanılan boyut/ağırlık/aralık sayısı, token dışı değer |
| Durumlar | Boş, yükleniyor, hata, uzun veri (`break-ui`) |
| Geri bildirim ve hareket | Her eylemin sonucu görünüyor mu; `review-animations`, `fix-layout-shift` |
| Metin | Eylem adı akış boyunca aynı mı ("Onayla" → "Onaylandı") |
Marka/renk yaratıcılığı dışarıda: portal Operate modunda.

### ui-ux-pro-max ve Anthropic frontend-design (ilk turda eksik okunmuştu)

- **ui-ux-pro-max** (MIT, ~158K yıldız, 2026-12-03 güncel): CSV kural veritabanı (`ux-guidelines.csv` 141 kural, `stacks/nextjs.csv` …) + Python arama betiği + ürün türüne göre tasarım sistemi üretici. 10 öncelikli kontrol tablosu (erişilebilirlik, dokunma, performans …). Denetim döngüsü yok; kurallar ürünü tanımaz, bu yüzden çıktısı yapısı gereği geneldir. impeccable + modern-web-guidance ile örtüşür. Kullanım: gerekirse kural kaynağı olarak okunur; kurulmaz.
- **frontend-design** (Anthropic): yeni arayüz üretme rehberi. İşe yarayan iki parça: "yapay zekâ varsayılanları" listesi (eş kartlar, her başlıkta büyük harf etiket, `→` ekli düğme …) ve metin kuralları (eylem adı akış boyunca aynı, hata ne olduğunu ve nasıl düzeleceğini söyler). Denetim döngüsü yok; hallmark ile örtüşür.

### Emil skill'leri

Repo 21 skill; bizde 8'i kurulu. Değerli olup kurulu olmayanlar: `improve-animations` (hareket için tam improve-codebase-architecture döngüsü: tara → öncelikli denetim → plan), `learn-taste` (oturumdaki tasarım düzeltmelerini gerekçesiyle DESIGN.md kuralına çevirir — "genel çıktı" sorununun doğrudan ilacı), `remove-animations` (Operate modunda gereksiz hareketi çıkarır), `fix-layout-shift` (önce/sonra video; CLS zaten düşük, öncelik düşük). Gereksiz: animate-expo, mobile-native, write-swift, gestures, prototype, pick-ui-library (ui-sdk kararlı).

## 12. Aramanın yeniden yapılması (Fatih: "araştırmada eksiklik var, nedenini bul, düzgün ara")

### İlk aramanın kök nedenleri
1. **Tek kaynak, bozuk araç:** bir web araması + skills.sh ana/konu sayfası. Sitenin arama sayfası boş döndü; alt ajan bunu bildirdi, kaynağı düzeltmedim. Oysa skills CLI kaynağında açık bir arama API'si var (`vercel-labs/skills` `src/sources/search.ts` → `https://skills.sh/api/search?q=`).
2. **Hipotezle daraltma:** adayları okumadan "improve döngüsü mü" diye eledim. ui-ux-pro-max ve frontend-design "üretici" etiketiyle tek satırda kaldı.
3. **Birincil kaynağı okumama:** SKILL.md'leri alt ajan okudu, özetini kabul ettim.
4. **Kapsama ölçütü ve durma kuralı yok:** ilk kaç aday, hangi noktada yeni sorgu artık yeni ad getirmiyor — tanımlanmadı.
5. **Claude'un kendi eklenti dizini aranmadı:** Anthropic Directory (SearchPlugins) ve yerel marketplace'ler. Anthropic'in Design eklentisi ve UXKIN orada çıktı.

### Düzeltilmiş yöntem
- skills.sh API: 107 sorgu (tasarım, UX, kullanılabilirlik, hiyerarşi, tipografi, hareket, erişilebilirlik, metin, test… eşanlamlılarıyla); 9.691 benzersiz skill, adı tasarımla ilgili 5.109.
- Anthropic Directory (SearchPlugins, 7 anahtar sözcük); yerel marketplace'ler; GitHub repo araması; 4 awesome listesi (ComposioHQ, travisvn, BehiSecc, VoltAgent).
- 25 SKILL.md'yi `gh api` ile indirip kendim okudum (`scratchpad/skills/`).
- Doygunluk: son 12 yeni sorgu yalnız 1.000'in altında kurulumlu yeni adlar getirdi; üst kademede yeni ad yok.
- Okunamayan: UXKIN "UI Design Review" eklentisi (Anthropic Directory; açıklaması tam aradığımız döngü: ekranı telefon+masaüstünde görür, önem sırasıyla listeler, seçtiğini düzeltir, gerçek ürünlerle karşılaştırır). Kaynağı açık değil; okumak için kurmak gerekir.

### Sonuç (mevcut uygulamayı denetleyip iyileştirme sorusu için)

| Kademe | Skill | Kurulum / lisans | Ne getiriyor | Eksiği |
|---|---|---|---|---|
| A | **jakubkrehel/skills** `better-interface` + 7 alan skill'i (accessibility, layout, writing, typography, colors, ui, motion) + `interface-review` | 43K (better-interface), 13,4K★, MIT, 2026-11-19, yalnız markdown | Pocock'la aynı mimari: yönetici + alan sahipleri. "Kanıt, zevk değil"; 13 yükseltme tetikleyicisi (ör. kesilen içeriğe ulaşma yolu yok, geri alınamaz eylem onaysız); ucuz düzeltme merdiveni (önce sil → platform → mevcut token → değer düzelt → ekle); sistemik bulguyu tek satırda topla; yüklenmeyen alan "Temiz" değil "İncelenmedi" (bizim "sorun yok" hatamızın ilacı); `interface-review` diff'i `git blame` ile Introduced/Regression/Pre-existing ayırır | Görev/kullanılabilirlik merceği yok; önce/sonra görsel rapor ve seçim döngüsü yok |
| A | `impeccable critique` (bizde) | 457K, Apache-2.0 | İki bağımsız alt ajan, Nielsen, persona, dedektör | Kapsam seçimi, kalıcı kuyruk |
| A | github/awesome-copilot `web-design-reviewer` | 15K | Tarayıcıda gez → düzelt → yeniden doğrula döngüsü | Genel kontrol listesi |
| A | mengto `audit-ai-design-slop` | 3K | "Kaldırma testi": her öğe hangi bilgiyi/eylemi taşıyor, silinince ne kaybolur | Görev akışı yok |
| B kullanılabilirlik | wondelai `ux-heuristics` | 12K, MIT | Krug: "Beni düşündürme", "tık sayısı değil, her tıkın kolaylığı", "kelimelerin yarısını at", **Trunk testi** (rastgele sayfada: neredeyim, ne yapabilirim, ana bölümler neler); Nielsen; 0–4 şiddet | Ekran görüntüsü/araç yok |
| B | Anthropic Design eklentisi: `design-critique`, `user-research`, `ux-copy`, `accessibility-review` | resmî | İlk 2 saniye izlenimi; kullanıcı araştırması planı | Çerçeve sığ ve genel |
| B | owl-listener `critique-visual-hierarchy`, `heuristic-evaluation`, `usability-test-plan` | ~3K | Giriş noktası, göz akışı, ağırlık, vurgu | Kısa (30–40 satır) |
| C üretim/başvuru | ui-ux-pro-max, frontend-design, taste-skill, hallmark, uxkin `no-ui-slop`, uizze, uxpilot, design-mobile-apps | 0,1–1,8M | Yeni ekran üretimi, kural veritabanı, gerçek ürün örnekleri (uxkin/uizze MCP) | Mevcut ekranı denetlemez |
| Hareket | Emil seti, jakub `better-motion` | | | |

### Öneri güncellemesi
`improve-ui` sürücüsü yine bizim olur; alan kurallarını impeccable'dan alır (ADR-0004 otoritesi). jakubkrehel'den üç kural ödünç alınır (MIT, atıfla): yükseltme tetikleyicileri, ucuz düzeltme merdiveni, "İncelenmedi" dürüstlüğü. Kullanılabilirlik merceği wondelai/Krug'dan: rol × görev bilişsel yürüyüşü + Trunk testi. Fatih'in kararı: jakubkrehel setini tümüyle kurmak mı (ikinci kural kaynağı olur, impeccable ile çatışabilir) yoksa kuralları ödünç almak mı — öneri: ödünç almak.

## 13. Yan oturumla karşılaştırma (2026-12-03 akşam)

Yan oturum "Codebase architecture improvement" `improve-codebase-architecture`'ı arayüz ekseninde çalıştırıyor. Bölüm 12'deki açık karar orada verildi: jakubkrehel seti kuruldu, impeccable otorite olarak kaldı (ADR-0010). Dokuz katman: erişilebilirlik, yerleşim, arayüz metni, tipografi, renk, yüzey/ikon, hareket, kullanılabilirlik, yapay görünüm. Çıta Linear; değerler Fatih'in Linear hesabından Chrome ile ölçülüyor (ölçülen/hesaplanan/tahmin etiketli).
Bu istişareyle örtüşen: kanıt kuralı, ucuz düzeltme sırası, tek kök neden tek bulgu, el yazısı yazı boyutu (~100 yer) kodda sığ nokta.
Bu istişarenin ekleyebileceği, yan oturumda henüz görünmeyen: (1) kullanılabilirlik katmanının yöntemi (bilişsel yürüyüş + Trunk testi; adım sayısı değil); (2) bağımsız gözden geçiren alt ajan; (3) reddedilen adayın ADR/ignore'a yazılması ve açık kuyruk; (4) `learn-taste` ile Fatih'in düzeltmelerinin kurala dönmesi; (5) sonuç testi: 30 Kasım eleştirisinin bulamadığı kaç P1/P2 bulundu.
Skill'e dönüştürme: yan oturum bir tam turu (rapor → seçim → düzeltme → önce/sonra) bitirince, işe yarayan adımlar `skill-creator` ile `improve-ui` olarak yazılır; 1–5 eksik yer olarak eklenir.

## 14. Önerilen yapı: tek sürücü skill, her katmana tek sahip

Fatih: jakubkrehel setini kendisi verdi; Emil ve impeccable da iyi; hedef mevcut siteyi iyileştiren skill(ler).
Öneri: yeni kural skill'i yazılmaz. Tek yeni skill `improve-ui` (sürücü). Kuralları kurulu skill'lerden alır; her katmanın tek sahibi olur (çakışan değer çıkmasın, ADR-0010 madde 4).

| Katman | Sahip |
|---|---|
| Erişilebilirlik | better-accessibility + axe |
| Yerleşim, hiyerarşi | better-layout; squint testi impeccable `layout` |
| Arayüz metni | better-writing |
| Tipografi | better-typography |
| Renk | better-colors |
| Yüzey, ikon | better-ui |
| Hareket | Emil (`review-animations`, `improve-animations`, `remove-animations`); better-motion kullanılmaz |
| Durumlar, uç veri | Emil `break-ui` |
| Kullanılabilirlik | sürücünün kendi referansı: bilişsel yürüyüş + Trunk testi (Krug) |
| Yapay görünüm | impeccable detect + hallmark sloplint |
| Çıta | `explain-interface` ile Linear ölçümü |
| Birleştirme, önem, ucuz düzeltme | better-interface kuralları |
| Hafıza | Emil `learn-taste` + ADR/ignore |

Sürücünün adımları (Pocock iskeleti): kapsam (git sıcak noktaları + rol × görev) → ekran görüntüleri → katman başına bağımsız alt ajan → better-interface kurallarıyla tek liste → önce/sonra + Linear karşılaştırmalı HTML rapor → Fatih seçer → grilling → sahip skill ile düzeltme → aynı görüntülerle doğrulama → kayıt.
Değişiklik incelemesi (diff) için ayrı skill gerekmez: jakubkrehel `interface-review` var.
Fatih'in kararları: hareket sahibi Emil mi; `learn-taste` ve `improve-animations` kurulsun mu (öneri: evet, ikisi de).
Zamanlama: yan oturum bir tam tur bitirdikten sonra yazılır.

## 15. Kararlar (2026-12-03)
Hareket sahibi Emil; `learn-taste` ve `improve-animations` kuruldu (ADR-0011). Çıta yalnız Linear değil: her ekran için o işi en iyi yapan ürün seçilir, `explain-interface` ile ölçülür (ör. liste ve önizleme Linear, takvim Google Calendar, yerinde bağlantılı içerik Notion). Varsayılan Linear (ADR-0006 madde 6).

## 16. Yan oturumun tam turu ve skill taslağı (2026-12-03)

Kaynak: yan oturumun raporu; dosyalar doğrulandı: `docs/logbook/2026/2026-12-03-arayuz-derinlestirme.md`, ADR-0012, `docs/superpowers/specs/2026-12-03-arayuz-derinlestirme-spec.md`, `docs/design/linear-referans/README.md`, `local-artifacts/olcum-araclari/arayuz-katman.mjs` (95 satır), `local-artifacts/olcum/arayuz-katman{,-sonra}/`.
Tur: çıta ölçümü (Linear, Chrome, explain-interface tarifleri) → aynı tarifle bizim 8 rota × 2 rol × 2 genişlik → kod taraması (alt ajan, sayılar elle yeniden sayıldı) → Pocock HTML rapor (6 aday, 9 katman durumu) → ADR + spec (dosya sahipliğiyle) → TDD + 3 paralel alt ajan → code-review + bağımsız görsel inceleme → aynı betikle yeniden ölçüm.
Kanıtlanan: önce/sonra ölçümü testlerin kaçırdığı başarısızlığı yakaladı (46 elle ezme hedefi iptal ediyordu); bağımsız görsel inceleme yapan ajanın kaçırdığı gerilemeyi buldu; Peek hareket çelişkisi yalnız tıklama anı kaydıyla çıktı; alt ajan sayısı bir kez yanlış çıktı.

Skill taslağı: `.claude/skills/improve-ui/` (repo içi, gitignored)
- `SKILL.md` sürücü: 0 kapsam (yön ya da git sıcak noktaları; önceki eleştiri okunur, tekrarlanmaz) → 1 çıta (referans README varsa yeniden kullanılır, yoksa `explain-interface` ile ölçülür) → 2 ölçüm (betik, rota × rol × genişlik) → 3 katman incelemesi (§14 sahip tablosu; kullanılabilirlik yürüyüşü dahil; alt ajan sayısı elle doğrulanır) → 4 HTML rapor (adaylar "kural tek yerde mi" diliyle; 9 katman, bakılmayan "Bu turda bakılmadı") → 5 Fatih seçer, grilling → 6 ADR + spec (dosya sahipliği) → 7 uygulama (TDD; paralel alt ajan yalnız ayrık dosyalarda) → 8 code-review + bağımsız görsel inceleme (yalnız PNG + referans + better-interface) → 9 aynı betikle yeniden ölçüm = bitiş kapısı → 10 kayıt (reddedilen aday ADR/ignore; `learn-taste`; logbook; changelog).
- `scripts/arayuz-katman.mjs`: ölçüm betiği skill'e taşınır (giriş bilgisi kodla okunur).
- `references/cita.md` (referans ölçme tarifi, kanıt etiketleri, hareketi tıklamadan önce kaydetme), `references/kullanilabilirlik.md` (bilişsel yürüyüş + Trunk testi), `references/rapor.md` (HTML iskeleti), `references/tuzaklar.md` (tailwind-merge rol sınıfı, responsive rol varyantı, ezen sınıf taraması, lch/lab, alt ajan sayısı, docs:check ENOENT).
Yazım sırası: `skill-creator` → `writing-for-agents`; deneme: Faz 2 (Linear sayfa düzeni) bu skill'le koşulur.

## 17. Skill yazıldı (2026-12-03)
`.claude/skills/improve-ui/` (ADR-0015): `SKILL.md` (10 adım, her biri bitti ölçütüyle), `references/` (cita, katmanlar, kullanilabilirlik, rapor, tuzaklar), `scripts/arayuz-katman.mjs`. Duman testi geçti. skill-creator'ın karşılaştırmalı değerlendirme döngüsü koşulmadı: tur saatler süren, tarayıcı ve staging isteyen bir iş; ilk gerçek deneme Faz 2.

## 18. Etki alanı kuralı (2026-12-03, Fatih'in gözlemi + yan oturumun cevabı)
Fatih: üst bant kalkınca sağdaki önizleme paneli kırıldı; ajan bir yeri düzeltirken komşuyu eksik bıraktı. Yan oturumun kök neden cevabı: yüzen katmanlar (önizleme `top-12`, bildirim `top-14 right-3`, kayıt alt çubuğu `left-60`) eski kabuk ölçüsünü kendi kopyalarında taşıyordu; ölçüm ve bağımsız inceleme yalnız kapalı durumdaydı; değişen değerin tüketicileri aranmadı; testler sınıf adına bakıyordu. Ortak neden: "değiştirdiğimi doğruladım, ona göre konumlananı doğrulamadım."
Skill'e eklenen: spec'te etki alanı listesi (tüketiciler, komşular, durum matrisi), ilişkiyi doğrulayan testler, bağımsız incelemeye açık durum görüntüleri ve "bölgelerin birleştiği yer" sorusu, kök neden + aynı kalıbı tarama kuralı, bitiş ölçütünde durum sayısı. Ölçüm betiğine `SCENARIOS` (tıkla/aç/görüntüle) ve `layers` (fixed/sticky katman geometrisi) eklendi; bildirim paneli açık senaryosuyla denendi.
ADR numarası: improve-ui kararı ADR-0015 oldu (yan oturum 0013 ve 0014'ü aldı).

## 19. Rapor biçimi (2026-12-03)
Fatih: yan oturumun arayüz raporu sayı veriyordu; kod raporu, kod bilgisi az olsa da anlaşılıyordu. Karşılaştırma (iki raporun ekran görüntüsü): kod raporunun çizimi sorunun kendisine benziyordu (kod yapısı → kutular) ve metni Fatih'in dünyasındaki adlarla yazılmıştı; arayüz raporu görsel bir sorunu sayı (L 8.3, 13/450) ve kod kutularıyla anlatıyordu. Karar: her kart iki katlı: üstte "gördüğün" (gerçek ekran, canlı yazı örneği, bulanık ekran, oynayan hareket, durum matrisi; katmana göre farklı), altta küçük "kural nerede" kutu çizimi; sayılar not satırında. `references/rapor.md` yeniden yazıldı, örnek `assets/ornek-rapor.html`.

## 20. İki skill birlikte (öneri, 2026-12-03)
Kanıt: bugünkü 4 mimari raporun adaylarının yarısı ekranda görünen davranış ("Bekleyen görev kararını üç ekranda tutarlı kıl", "Görev kararını yazılan sonuçtan göster", "Kayıt açma ve dönüş davranışını derinleştir", "Barem onayını gösterilen etkiye bağla"); arayüz turunun adaylarının ikisi kod modülü (Alan, Durum). GLOSSARY.md'de Alan/Durum modülü yok; mimari skill bu adları bilmiyor.
Öneri (uygulanmadı): (1) improve-ui adayına "kök neden türü" etiketi: Görünüm (yazı, renk, yüzey, yerleşim kuralı dağınık → improve-ui yapar) / Davranış (karar, veri, durum mantığı ekranlarda ayrı ayrı → raporda `/mattpocock-skills:improve-codebase-architecture <yön>` komutu hazır yazılır, improve-ui uygulamaz). (2) `/improve-ui doğrula`: yalnız etki alanı + önce/sonra ölçüm + bağımsız görsel inceleme; mimari değişiklik ekran dosyalarına dokunduysa sonrasında koşulur. (3) Ortak dil: improve-ui'nin derinleştirdiği arayüz modülleri GLOSSARY.md'ye yazılır, kararlar ADR'ye; iki skill de bunları okur. Pocock'un skill'i değiştirilmez (eklenti güncellemesi ezer).

## 21. "Değiştirince neye ne olur, neden?" (öneri, 2026-12-03)
Etki alanı listesi (§18) neyin etkilendiğini sonradan arar; nedenini açıklamaz. Neden: iki öğe arasındaki ilişki kodda yazılı değil (gizli bağ). Bağ türleri ve düzeltme yönü:
| Bağ türü | Örnek | Düzeltme yönü |
|---|---|---|
| Kopya değer | önizleme `top-12` = eski bandın 48 px'i | değeri tek kaynaktan türet (token) |
| Yer varsayımı | bildirim `right-3` = "zil sağ üstte"; `right-0` = "içerik kenara kadar" | katmanı ekrana değil tetikleyicisine ya da kabına bağla |
| Görsel tesadüf | iki kenar aynı sayıyı kullandığı için hizalı | ortak kap ya da ortak token |
| Ezme sırası | rol rengini `text-ink` eziyor; `lg:` varyantı `text-inherit`'i eziyor | rol her şeyi taşır, ekranda ezme yok |
| Kopya davranış | bekleyen görev kararı üç ekranda ayrı | mimari skill (§20) |
| Bağlam varsayımı | sticky öğe kayan panelin iç boşluğunu bilmiyor | kabın ölçüsünden türet |
Yöntem: **sarsma testi** (duyarlılık analizi / mutasyon testinin arayüz karşılığı): merkezi değeri bilerek değiştir (ör. `--sidebar-w` 15→20rem, `--shell-gap` 0.5→1.5rem), aynı ölçümü koş; izlemesi gereken ama yerinde kalan her katman gizli bağdır. Denendi (scratchpad kopyası, `PERTURB_CSS`): /tasks ve bildirim açık, 1440 px; 5 katmanın 5'i izledi (yan oturumun ADR-0016 düzeltmesinden sonra). Düzeltme öncesi kodda önizleme `top-12` yerinde kalırdı.
Raporda her karta "Değişince ne olur, neden" bloğu: küçük bağ çizimi (oklar bağ türüyle etiketli) + sarsma sonucu.
Uygulanmadı; §20 ile birlikte onay bekliyor.

## 22. §20 ve §21 uygulandı (2026-12-03, Fatih: "ok")
improve-ui'ye eklendi: `references/baglar.md` (altı bağ türü, görünüm/davranış kök nedeni, davranış adayı için hazır `improve-codebase-architecture` komutu, sarsma testi tarifi); SKILL.md'de "Kipler" (`/improve-ui doğrula`), bulgulara iki etiket, etki alanında bağlar satırı, adım 9'da sarsma kapısı, adım 10'da GLOSSARY.md; ölçüm betiğine `PERTURB_CSS` (denendi: kenar çubuğu 20rem, katmanlar izledi); rapor kartına "Değişince ne olur, neden" bloğu ve örnek rapora çizimi.

## 23. Telefon kontrolü (2026-12-03)
Fatih masaüstünden çalışıyor, telefonda gördüklerini aktaramıyor; kullanıcıların ~%70'i Android. Yapılan: ölçüm betiğine beş cihaz profili (1440, 390, 360, 412, 360-yazi130; telefonlar dokunmatik/mobil kipte) — /tasks'ta denendi, büyük yazıda alt gezinme etiketleri kesiliyor ("Göre…", "Duyu…"); iOS Simülatörü komutla sürüldü (iPhone 17e, localhost açıldı, ekran görüntüsü alındı, kapatıldı); Android Studio kuruldu (Homebrew). `references/cihazlar.md`: ajanın simülatör ve öykünücüyü kendisi sürmesi. Bekleyen: Android Studio ilk açılış sihirbazı ve lisans onayı (Fatih), sonra sanal cihazlar.
Ek (aynı gün): `Samsung_360` sanal cihazı (360 dp) indirme yapmadan, sihirbazın kurduğu sistem görüntüsünden oluşturuldu; pencere açmadan açılıp yerel site açıldı. Chrome ilk açılışta kullanım şartlarını soruyor; onayı Fatih verir (öykünücü pencereli açık bırakıldı). Karar (Fatih'in sorusu üzerine): telefon kontrolünü ajan sormadan, pencere açmadan yapar, sonucu raporda gösterir; Fatih "telefonda göster" derse pencereli açar. `references/cihazlar.md` "Kim tetikler".
