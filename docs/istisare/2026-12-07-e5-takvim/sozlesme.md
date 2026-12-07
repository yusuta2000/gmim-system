# E5 Takvim: çizelge ve dağıtım panosu — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-07 · Ana oturum (Claude) · Tür: istişare (derinlik), ardından grilling ve spec. Uygulayıcı: Gemini (Antigravity). Sıra kararı: E5, E4'ün önünde (Fatih, 2026-12-07; ekran listesi §5).

**Sonuç satırı.** Hizmet ettiği sonuç: Ar.Gör önündeki işi tek bakışta görür (A1); Temsilci "kim nerede, hangi sınavın gözetmeni eksik, kime veririm" sorusunu takvimden çıkmadan cevaplar ve orada bitirir (T1'in takvim tarafı). Ölçü: A1 masaüstünde 2, telefonda yok → 1 dokunuş; eksik gözetmenli sınavı bulmak için açılan kayıt sayısı → 0 (panoda görünür); takvimde başlayıp başka ekranda biten iş (temsilci görüşmesi: gelmeyen gözetmeni silmek) → 0. Bu çıktıyla verilecek karar: E5 spec'inin kapsamı ve Gemini'ye hangi kapılarla verileceği.

## 1. İstenen ve önerim

İstenen: E5'i E4'ün önüne almak, çıtayı araştırmak, araştırma sürerken grilling.

Ekran listesindeki E5 satırı yalnız Ar.Gör tarafını yazıyor (gün gün çizelge, yöneticinin telefonuna Takvim sekmesi). Temsilci görüşmesi (§11–13) takvimin yöneticideki işini değiştirdi: temsilci atama kararını takvimde veriyor. Alanın en iyisi aynı veriye iki yüz kurar: çalışanın çizelgesi ve planlayıcının panosu (Deputy, When I Work; araştırma `cita.md`). Önerim: E5 iki yüzü birlikte kapsar; pano ayrıntısı çıta araştırmasından sonra.

## 2. Tür

**Derinlik** ağırlıklı; **menzil** bir öğe: vardiya planlama ürünlerinin panosu (yazılım içi ama başka alan: perakende/sağlık vardiyası). Yükseklik yok.

## 3. Çıta

- Linear liste/kayıt ve gezinme için kalır (ADR-0006).
- Yönetici takvimi için ikinci çıta: Deputy ve When I Work çizelge panosu; Planning Center Services Matrix (bellekten, doğrulanıyor). Ayrıntı: [cita.md](cita.md) (alt ajan, Sonnet 5.5 orta efor, arka planda).
- Aştığımız yer (hedef): pano boş yeri **sırayla** doldurur: eksik gözetmenin yanında sıradaki kişiler puan, o gün çakışma ve son görevle (PRODUCT.md T1). Vardiya ürünleri maliyet ve müsaitlikle sıralar; adalet sırası yok.

## 4. Ekip ve gerilim

- **Ürün (temsilci):** açılışta bölüm panosu; kendi çizelgesi tek dokunuş.
- **Ar.Gör:** açılışta kendi çizelgesi; başkalarının gözetmenliği görünmez (ADR-0002).
- **Bakım:** iki yüz iki ayrı bileşen ağacı olursa bakım iki katı; aynı veri ve aynı kayıt kabı şart.
- **Gezinme:** ADR-0029 madde 9'un Takvim istisnası (önizleme kabı) E5'te kalkar; yerine ne gelir açık.
- **Hasımın sorusu — "E5 başarısız oldu, neden?"** (a) Pano "eksik gözetmen" gösteriyor ama Fizik 1 gibi bozuk veri aynı dersi 5 sınav sayıyor; pano yanlışı büyütüyor. (b) Pano masaüstü için kuruldu; temsilci telefonda kaldı. (c) Gemini metni kendi seçti. (d) Pano kişi × gün ızgarası; 10 kişi × 31 gün telefonda okunmuyor.

## 5. Ham madde ve yoklamalar

- `Exam.requiredSupervisors` var (`prisma/schema.prisma`, `model Exam`, varsayılan 1): eksik gözetmen = gerekli − kabul eden/bekleyen; **şema gerekmez**.
- Haftalık program (`WeeklySchedule`) kişiye bağlı; silme ucu var (`src/app/api/weekly-schedule/route.ts:91`), takvim kartında silme yok (temsilci görüşmesi madde 3).
- Ar.Gör telefon sekmeleri Gelen, Görevler, Takvim, Sıra, Duyurular (`src/components/navigation/nav-config.test.ts:26`); yöneticide Takvim sekmesi yok (gezinme modeli satır 60).
- Sörvey girdisi (E3.7 dalı `olcum.md`): 76 ölçüm, 0 otomatik bulgu; **G03** telefonda seçili gün hücresi köşesiz olmalı.
- Gezinme modeli satır 27: açılışta gün gün liste, Ay ve Hafta ikinci seçenek; sınav, görev, yokluk birlikte; yokluk yalnız yöneticide (T-16).

## 6. Yeni bilgi hipotezi

Tahmin: çıta ürünlerinin hepsinde yönetici panosunun varsayılanı **hafta** ve eksen **kişi × gün**; telefonda ızgara değil gün gün liste. Bizde sınav günleri seyrek ve kümeli (dönem sonu), bu yüzden yönetici için doğru eksen kişi × gün değil **sınav × gözetmen yeri** çıkacak (Planning Center Matrix'e benzer). Araştırma bunu yanlışlarsa pano kişi × gün olur.

## 7. Tasarım

1. Çıta araştırması (arka planda) → `cita.md`.
2. Grilling 1. tur: araştırmayı beklemeyen sorular (aşağıda). 2. tur: pano biçimi, araştırmadan sonra.
3. Fizik 1 teşhisi (salt okuma sorgusu; production'da Fatih ya da repo sahibi çalıştırır) — panodaki "eksik" sayısının doğruluğu buna bağlı.
4. Fatih `/to-spec` (aynı oturum) → `docs/specs/2026-12-07-e5-takvim.md`; kullanıcı metni harfiyen; "Skill sırası"nda tasarım skill'leri (`impeccable` → `hallmark`, hareket gerekirse `animate`).
5. `/to-tickets` → `.scratch/e5-takvim/issues/`; Gemini brifi.
6. Gemini uygular (E3.7 main'e birleşince); Claude kapısı: `code-review`, `hallmark`, `better-writing`, kanıt kapısı, gezinme yürüyüşü, 390 px.

## 8. Ölçü

- Tahmin: A1 → 1 dokunuş iki cihazda; eksik gözetmenli sınav panoda ilk ekranda; temsilci görüşmesindeki "takvimde başladı, kişi kaydında bitti" yolu → takvimde biter.
- Dış hakem: kalıp testi, envanter, gezinme yürüyüşü (makine); Claude kapı incelemesi; temsilcinin bir sonraki kullanımı.

## 9. Önerdiğim kararlar (Fatih'in) — grilling 1. tur

| # | Soru | Öneri |
|---|---|---|
| Q1 | E5 iki yüzü (Ar.Gör çizelgesi + yönetici panosu) birlikte mi kapsar? | Evet; aynı veri, aynı kayıt kabı |
| Q2 | Takvimde kayıt nasıl açılır (önizleme kabı kalkınca)? | Gün gün listede Onaylar gibi: solda liste, sağda kayıt (≥1280 px); Ay/Hafta ızgarasında olaya basınca tam sayfa, "‹ Takvim", tarih ve görünüm korunur; üzerine gelme kartı kalır |
| Q3 | Haftalık program satırı takvim kartından silinebilsin mi (madde 3)? | Evet, E5'e girer |
| Q4 | Fizik 1: Gemini koddan teşhis etti (1 sınav + 4 bağsız gözetmenlik görevi en olası; [logbook](../../logbook/2026/2026-12-07-temsilci-gorusmesi.md)), silme `67c49b3` ile geldi. Kalan: veride doğrulama. Pano bağsız görevi sınavın gözetmeni saymaz; E5 bağsız gözetmenlik görevini sınavın yanında "bağlı değil" diye mi göstersin? | Önce salt okuma sorgusu (ben yazarım, production'da sen ya da repo sahibi); bağsız görev varsa E5 onu sınav kutusunun içinde "bağlı değil" uyarısıyla gösterir |
| Q5 | Gemini kanıt düzeni ve E3.7 birleşmesini beklemek (E4 Q1–Q2) E5'te de geçerli mi? | Evet |
| Q6 | Takvimden program eklerken saat hatası (madde 4) neydi? | Senden tek cümle (olgu, kayıtta yok) |

2. tur (araştırmadan sonra): yöneticinin açılışı (pano mu kendi çizelgesi mi), pano ekseni (kişi × gün mü sınav × yer mi), varsayılan aralık (hafta/ay), panodan hangi işler, telefonda pano, ADR-0006'ya ikinci çıta eki.

## 10. Çerçeve dışı

- Görev penceresi (E6), tarih seçici ve Form parçaları işi (E6'dan önce).
- Google Takvim'e ekleme (.ics, şema).
- Fizik 1 düzeltmesi (teşhis E5 girdisi; düzeltme A hata kümesi).

## 11. Çıta araştırması sonucu (2026-12-07)

[cita.md](cita.md): When I Work ve Planning Center belgeden; Deputy yardım sitesi otomatik okumayı reddetti (403), yalnız arama özeti. Planning Center Matrix doğrulandı (sütun = plan, "needed positions", "Target" ile kişi vurgulama). Hipotez (§6) kısmen tuttu: tek varsayılan eksen yok; ürünler eksenler arasında geçiş veriyor (kişi, pozisyon, kapsam). Telefonda yönetici panosu ızgara değil, haftalık liste + gün şeridi + yalnız eksikler (When I Work). Aday sıralamasında "en uzun süredir görev almayan" (Planning Center otomatik atama) bizim adalet sırasına en yakın kalıp. 2. tur soruları bu beş kalıptan kurulur.

## 12. Fatih'in cevapları, 1. tur (2026-12-07)

1. turdaki sorular tuvale göre yeniden numaralandı (Q1 kapsam, Q2 temsilci açılışı, Q3 pano dizilişi, Q4 kayıt açılışı, Q5 program satırı silme, Q6 Fizik 1 verisi, Q7 Gemini kuralları, Q8 saat hatası).

- **Q1 evet:** E5 iki yüzü birlikte kapsar (Ar.Gör çizelgesi, Temsilci bölüm panosu).
- **Q5 evet:** haftalık program satırı takvim kartından silinir.
- **Q6 evet:** spec'ten önce salt okuma sorgusu: [fizik1-sorgu.sql](fizik1-sorgu.sql). Sözdizimi staging'de salt okuma işlemde denendi (iki sorgu çalıştı, staging'de Fizik verisi yok, 0 satır). Production'da Fatih ya da repo sahibi çalıştırır.
- **Q7 evet:** Gemini kuralları: kullanıcıya görünen metin spec'te harfiyen, Claude ana oturum kapısı, logbook olmadan iş bitmez. E3.7 işi bitti (`codex/e3-7-sorvey`, kapanış `38b1fdd`), main'e birleşmedi; birleşmede ADR-0038 numarası çakışıyor (main'de Q3 kararı, dalda giriş kapağı).
- **Q2, Q3, Q4:** tuval çerçeveleri bekleniyor (E5-1 … E5-5).
- **Q8:** açık; Fatih'ten tek cümle.
- **Q8 düzeltme (Fatih, 2026-12-07):** saat hatası seçicinin görünüşü değil; kişi program eklerken saat alanına "2" yazıyor, alan anlamıyordu (UX hatası). Saat artık eklenebiliyor, sorun kısmen duruyor. Yeri yine E5.5 (saat kalıbı kısa yazımı anlar). Önceki satır: "saat hatası" tarayıcının kendi saat seçicisi (sınav ve haftalık program formlarında Başlangıç/Bitiş, `exam-form.tsx:150-151`, `weekly-schedule.tsx:145-146`). E5'in işi değil: ekran listesine E5.5 Form parçaları satırı açıldı (ADR-0036 m4). Görev penceresindeki süre listesi kararı (0, 0,5, 1 …) E6 satırına bağlandı.

## 13. Tuval çerçeveleri (2026-12-07)

Tuval sürümü `1796674344-3cbb`, "E5 · Takvim" sırası, E5-1 … E5-5 (alt ajan, Opus 5.5 orta efor; impeccable + hallmark). Yerel kopya `docs/design/tuval/e5/` (git dışı). Ajanın bildirdiği DESIGN.md sapmaları: Hafta görünümü ızgarasız liste (ADR-0031 m6 "takvimi yalnız liste olarak verme"; Ay seçicide duruyor), "bekliyor" durumu kutusuz metin (ekrandaki etiket kutusu sınırı), görünüm seçicileri küçük boy (24 px; bugünkü takvim seçicisi 36 px). Telefon sekmesi düzeni gezinme modeli satır 58 ile aynı (Sıra Diğer'e iner), sapma değil.

## 14. Fatih'in tuval geri bildirimi (2026-12-07)

- Çerçeveler mevcut tek Design tuvaline ("Ar.Gör Portalı tuvali", giriş taslaklarıyla) kondu; Fatih bunu eski tuval saydı ve harcanan emeği (alt ajan ~280 bin token) boşa buldu. Tuval seçimi sorulmadan 2026-12-01 tarihli bellek notuyla yapıldı.
- Hafta görünümü (gün gün liste) beğenilmedi.
- Renk ayrımı yok: kabul, bekliyor, eksik ve olay türleri birbirinden ayrılmıyor (alt ajan "bekliyor"u ekrandaki etiket kutusu sınırı yüzünden kutusuz metin yaptı).
- Soru: çerçeveler tasarım kurallarına uygun mu, Gemini bunları kopyalar mı? Cevap: kurallar koddan alındı ama 5 sapma var (§13); çerçeve karar görselidir, uygulama kaynağı değildir. Spec ihtiyaç ve katalog parçasını yazar, çerçevenin piksellerini yazmaz.

## 15. Yeni tuval (2026-12-07)

"E5 Takvim tuvali" https://claude.ai/artifact/L6DJuFUgfMb9uU9PJ49DZe, sürüm `1796675538-81a3`: E5-A Kişiler (hafta ızgarası, üstte eksik gözetmen satırı), E5-B Sınavlar (hücrede atandı/eksik, adın önünde durum simgesi), E5-C Telefon. Çıta: cita.md "Görsel inceleme". Sapma: bugün sütununun zemini token değil (dept-soft %70 karışım). Koyu tema ve 1280 px çizilmedi. Eski tuvaldeki beş E5 çerçevesinin silinmesi Fatih'in cevabını bekliyor.

## 16. Ortak nokta: takvimin amacı (Fatih, 2026-12-07)

İki tuval turu "ortak noktada buluşamadık" ile durdu. Fatih'in onayladığı amaç: **takvim, işi dağıtırken kimin ne zaman müsait olduğunu gösterir.** Temsilciye bir sınav ya da iş gelince o gün kimin sınavı, dersi, görevi, izni ya da yurtdışı yokluğu olduğunu görür ve işi o gün boş ve sırası gelen kişiye verir. Ar.Gör kendi önündekini görür. **Eksik gözetmen yan konudur**; E5-1 … E5-5 ve E5-A … E5-C çerçeveleri onu merkeze koyduğu için amaca hizmet etmiyor. Sonraki sorular bu cümleden başlar; çizim, ortak nokta kurulmadan yapılmaz.

## 17. Temsilcinin takvimi kullanışı (Fatih'in anlatımı, 2026-12-07)

- Takvim ay görünümüyle açılıyor; temsilci ilk açılana bakıyor. Aynı gündeki birden çok iş ay hücresine sığmıyor; hafta görünümünde de garip duruyor. Açılış görünümü değişmeli.
- Google Takvim'deki gibi güne tıklayıp işi o güne kaydetmek istiyor. Takvimin üstünde yalnız "Sınav ekle" var, oysa takvimde görevler de var; temsilci görevi ayrıca "Görev ekle"den giriyor. Takvimden görev ekleme eksik.
- Bir günde kimin iş aldığını ve kimin boş kaldığını ilk bakışta göremiyor. Yol: güne tıkla → kart → "Aç" → iş alanların listesi → kalanı kafadan çıkar → o kişiyi telefonla ara. Bazen kime verdiğini unutuyor (örnek: ayın 12'si).
- Seçimde önce en düşük puanlı iki kişiyi düşünüyor (fark büyük, ezbere biliyor). İş çok kişi isteyince (5 kişi istenir, 3 kalır) kalanlar arasından o gün müsait olana veriyor.

### 17a. Fatih'in düzeltmeleri (2026-12-07)

- Güne tıklayıp ekleme zorunlu değil; temsilci bugün "Sınav ekle" ve "Görev ekle" düğmelerini kullanıyor ve bu da olur. Fatih'in örneği Google Takvim haftalık görünümü: saate (ör. 17:00) tıklayınca 17–18 arası 1 saatlik dilim hazır gelir ve iş tek tıkla eklenir; bunu büyük kolaylık sayıyor.
- Yeni soru (Fatih): neden hem "Sınav ekle" hem "Görev ekle" var? Amaçları farklı, ama ayrı iki giriş bir sapma gibi duruyor. (E6 görev penceresiyle kesişir.)
- Seçim ölçütüne ek: temsilci yakın zamanda çok iş vermediği ya da daha az iş verdiği kişiyi düşünüyor.
- "Haftalık iyi değil" görünüş içindi: uzun sınav adları görünmüyor, görev ve sınav karışık duruyor. Gün gün liste de anlamsız ("ne bu?"). Hangi görünüm önde açılırsa o kullanılır; ay görünümü bile iyileşebilir.
- İstek: çıta ürünleri hangi görünümle açılıyor, kalabalık günü nasıl gösteriyor, nasıl ilerlemişler; ekranlarına bakılarak.

## 18. Açılış görünümü çıtası (2026-12-07)

[cita-acilis.md](cita-acilis.md) (alt ajan, Sonnet 5.5 orta efor; resimlere bakarak). Ana oturum üç resmi ayrıca gördü:
- Google Takvim hafta: üstte tüm gün şeridi, altında saat ızgarası, renkli bloklar; saate tıklayınca ekleme penceresi (tür sekmeleri, tek Kaydet).
- When I Work ay hücresi: 5 blok, altında "View all (N more)"; hücre büyümez.
- Deputy (pazarlama görseli): kişi × gün ızgarası; vardiya yeşil, yıllık izin kırmızı, "Unavailable" gri. Vardiyada "Find replacement" → sağda "kime ver" paneli: kişiler "Recommended / Not recommended / Unavailable". Takvimin amacına (§16) en yakın kalıp: işi verirken o gün kimin müsait ve önerilen olduğu tek panelde.

## 19. Takvim sistemi onaylandı ve iki etkileşim kararı (Fatih, 2026-12-08)

Tasarım sayfası: `.impeccable/decision/e5/sistem/index.html` (git dışı; 8 ekran: Temsilci Bölüm gün/hafta/ay, Ar.Gör gün/hafta/ay, iki telefon). Karar: [ADR-0039](../../decisions/ADR-0039-takvim-ekseni-role-gore.md). Fatih: "evet güzel görünüyor".

1. **Hücreden atama:** Bölüm görünümünde boş bir kişi-gün hücresine basınca ekleme penceresi (görev / sınav) açılır; kişi ve gün dolu gelir. Örnek: Cmt 19, Mert Demir.
2. **Gün görünümü saatli:** Bölüm'ün gün görünümü liste değil saat ızgarası olur (kişiler × saatler); boş saate basınca Google Takvim'deki gibi 1 saatlik dilim, kişi ve gün dolu gelir.

## 20. Renk ve ay kararları (Fatih, 2026-12-08)

[Skill incelemesi](skill-incelemesi.md)'nin üç sorusunda Fatih önerileri seçti: görev zeytin yeşili; yokluk koyu nötr tarama (kırmızı yalnız ✗ ve silmede); Bölüm ay görünümünde çipte tür harfi + durum simgesi, gün sütunu en az 32 px. 8 öneri taslaklara uygulanıp gösterilecek.

## 21. Boş hücrede "+" davranışı (Fatih, 2026-12-08: "evet")

Fare boş kişi-gün hücresine (Gün görünümünde boş saate) gelince küçük, soluk "+" (gün görünümünde 1 saatlik soluk dilim) gecikmesiz ve animasyonsuz görünür, çıkınca `--dur-micro` (150 ms) ile söner (DESIGN.md "Hover vurgusu anında gelir"). Yalnız boş hücrede; dolu hücrede zemin hafif koyulaşır. Klavye odağında da aynı "+". Telefonda üzerine gelme yok: boş hücreye dokununca ekleme penceresi kişi ve gün dolu açılır. Gecikme yalnız önizleme kartında (400 ms) kalır.

## 22. Gerçek parçalarla prototip (2026-12-08)

Rota `/calendar/prototip?g=bolum-hafta|bolum-ay|bolum-gun|benim-hafta|benim-ay|benim-gun` (yalnız geliştirmede; dosyalar `src/app/(portal)/calendar/prototip/`, `src/features/calendar/prototip/`, commit yok). 24 ekran görüntüsü `.impeccable/decision/e5/prototip/` (git dışı). Kalan sapmalar: hafta çiplerinde adlar kesiliyor; `MonthGrid` renkleri gömülü olduğu için ay ızgarası prototipte ayrıca yazıldı; ızgarada ok tuşlarıyla gezinme yok; temsilci telefon sekme düzeni gezinme ayarında yok. Ayrı bulgu: `src/test/gezinme-kurali.test.ts` main'de kırmızı (`67c49b3`, `entity-records.tsx` içinde ikinci `router.replace`), push öncesi düzeltilmeli.

## 23. Dış göz sonrası cevaplar (Fatih, 2026-12-08)

[Dış göz raporu](dis-goz-spec.md): 3 engelleyici (hücreden ekleme bugünkü kodla yok; Gemini skill'lerin çoğunu görmüyor; "boş" tanımı), 8 önemli. Düzeltme: "sol şerit yok" dayanağı ADR-0031 madde 7 değil (o yalnız kenar çubuğu); dayanak impeccable craft-floor ("tek taraflı çubuk, her renk ve durumda yok"); takvim için DESIGN.md'ye yazılacak.

- **Boş (Q1), Fatih'in sözü:** "bir günde 3 görev e alabilir." Bir işi olan kişi o gün dolu sayılmaz; doluluk ikili değil. Ajanın "3 göreve kadar" yazması yanlıştı (Fatih: "kadar demedim"); sözde sınır yok. Açık: aynı saatte çakışma kuralı.
- **Ders listesi (Q4):** "olabilir": sınav formunda ders kodu ve adı [ders listesinden](ders-listesi.tsv) aranıp seçilir; E5'e bilet 11 adayı.
- **T3 Code düzeni (Q2) ve skill'ler (Q3):** T3 Code ajanına soru listesi verildi; cevap bekleniyor.

## 24. Spec revizyonu (dış göz sonrası, 2026-12-08)

Spec ve biletler Claude ana oturumunda yeniden yazıldı (Fatih: "sen yap"); 14 bilet `.scratch/e5-takvim/issues/`, gece koşusu brifi `.scratch/e5-takvim/YONETIM.md`.

- B1 işlendi: hücre menüsü (Görev oluştur / Gözetmen ata: {kod} / Sınav ekle) ve önceden doldurma ön bileti (06); sınav formuna kişi alanı yok.
- B2 işlendi: eksik 10 skill `.agents/skills/`e bağlandı (25 skill).
- B3 işlendi: Fatih'in "bir günde 3 görev e alabilir" kararıyla uygunluk saat düzeyinde; görev günü kapatmaz; ders yalnız saatini.
- Ö1: yeni uç gerekmedi; var olan dört uç (sınav, takvim görevleri, haftalık program, puan) yöneticide yeterli; görünürlük değişmiyor.
- Ö2: metin tablosu tamamlandı (gözetmen sayısı ADR-0017 biçimi, eksik, yükleniyor/hata, aria adları, mevcut "Görev oluştur/Görev bildir" adları); hikâye 42 ADR-0002 1a ile düzeltildi.
- Ö3: bugünkü parametreler korunur (`date`, `view` + `list`→`day`, `person`, `domain=schedule`); yalnız `yuz` eklenir.
- Ö4: ders silme olay kartında ve gün panelinde; yeni kayıt türü yok (bilet 12).
- Ö5: tek yeni kalıp (kişi × gün çizelgesi + gün paneli); Benim'in saat ızgarası `MonthGrid`'in mevcudu; manifesto biletlerde.
- Ö6: tek taraflı çizgi yasağının dayanağı impeccable craft-floor; DESIGN.md "Takvim"e yazılır.
- Ö7: genişlik kuralları (≥1440, 1280–1439, 1024–1279, <1024) spec'te; görünüm seçenekleri bilet gelene kadar gizli.
- Ö8: ön bilet 01 (üç yüz + adres), pano ayrı bilet (03), engel kenarları yeniden; kanıt kapısı yalnız ekran biletlerinde.
- Küçükler: bağlı olmayan gözetmenlik görevini ayırt etmek kapsam dışı (alan yok); hafta 7 gün; açılış bugün; Bölüm ay çipi 2 + "+N"; ders sayısı kişi; yokluk tarama deseni tanımlandı; bugün göstergesi DESIGN.md kuralı.
- Açık (Fatih): E3.7 main'e birleşmedi (32 commit; 3 metin çakışması ve ADR-0036/0038 numara çakışması); gece koşusu bu birleşme olmadan başlamaz.
