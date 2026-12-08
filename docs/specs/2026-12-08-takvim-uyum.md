# Takvim uyumu — tek dil, tek kenar, tek işaret

**Tarih:** 2026-12-08 · **Dal:** `e5-takvim` · **Karar:** [ADR-0043](../decisions/ADR-0043-takvim-gorsel-uyum.md) · **Biletler:** `.scratch/takvim-uyum/issues/`

Bu iş hangi sonuca hizmet ediyor: Temsilci Takvim'i "sitenin parçası" olarak okusun, iş dağıtırken göz bölgeden bölgeye geçerken yeniden alışmasın. Ölçü: aşağıdaki "Ölçüm hedefleri" tablosu, önce/sonra aynı betikle. Bu çıktıyla verilecek karar: E5 dalının main'e birleşmesi.

## Problem Statement

E5 Takvim işlevsel olarak tamam; Fatih ilk kullanımda "güzel ama değil; düzenli ama değil; site dizaynıyla aynı gibi ama değil; 3–4 farklı dünya" dedi. Somut şikâyetler: seçili günde çizgiler kayboluyor; yazı/hiyerarşi uyumsuz; normal ekranda (1366 px) boş hücrenin bir kısmında artı çıkmıyor; kenar çubuğu ile ızgara ayrı duruyor; uyumsuzluk kullandıkça belirginleşiyor.

improve-ui ölçümü yazı boyutlarının sitedekiyle aynı olduğunu, ayrışmanın çizgi, kenar, ritim ve "aynı bilginin farklı biçimi"nde olduğunu gösterdi (ADR-0043 Context). Bağımsız kör inceleme 25 bulgu verdi; doğrulananlar bu spec'te.

## Solution

ADR-0043'ün on maddesi: seçili gün başlıkta rozet; başlık + tek araç satırı; açık ızgara ve tek sol kenar; her bilgi türü tek görünüm; tek satır kişi hücresi ve tam tıklanan boş hücre; lejant iş kutusu; Bölüm ve Benim yüzlerinde ortak gün başlığı ve hafta sonu zemini; Gün görünümünde çok saatli iş tek kutu; ana düğmeden sınav penceresi seçili günle; hafta sonu genişliği belgesi koda uyar.

Önerilerin gerçek sayfa üzerinde çizimleri: `local-artifacts/olcum/takvim-uyum-oneri/` (git dışı), rapor `local-artifacts/olcum/takvim-uyum-rapor.html`.

## User Stories

1. Temsilci olarak seçili günü başlıkta tek bakışta görmek, çizgileri kaybetmeden; böylece satırları seçili günde de takip ederim.
2. Temsilci olarak boş bir hücrenin herhangi bir yerine basınca ekleme menüsünü açmak; böylece imleç boşta kalmaz.
3. Temsilci olarak bütün kişi satırlarını aynı yükseklikte görmek; böylece göz satırdan satıra aynı adımla iner.
4. Temsilci olarak sayfa başında tek araç satırı görmek; böylece ızgara yukarı çıkar ve 1366 px'te 10 kişinin hepsi kaydırmadan görünür.
5. Temsilci olarak başlığı, kişi adlarını ve lejantı aynı sol kenarda görmek; böylece Takvim, Görevler ve Görevlendirme sırasıyla aynı düzende okunur.
6. Temsilci olarak aynı kişiyi, dersi, saati ve tarihi her yerde aynı biçimde görmek; böylece ızgara, gün paneli, menü ve kayıt arasında yeniden tanımak zorunda kalmam.
7. Temsilci olarak Bölüm'den Benim'e geçince aynı gün başlığını, aynı bugün ve seçili gün işaretini görmek.
8. Temsilci olarak Gün görünümünde iki saatlik bir sınavı tek kutu görmek.
9. Temsilci olarak ana düğmeden açtığım sınav penceresinde seçili günün tarihini dolu bulmak.
10. Ar.Gör olarak kendi takvimimde aynı başlık, kenar ve biçim kurallarını görmek.

## Implementation Decisions

**Seçili gün (ADR-0043 madde 1).** Üç başlık yapısı ayrı ayrı: (a) Bölüm hafta/ay: `RosterGrid.ColumnHeader` gün düğmesinin sayısı rozet (`ink` zemin, `on-accent` yazı, tam yuvarlak, 600); `aria-pressed` düğmede kalır. (b) Bölüm gün: sütunlar saat; rozet yok, seçili gün dönem adında. (c) `MonthGrid` hafta: gün başlığı bugün statik ve seçili günü bilmiyor; başlık seçili günü alır ve sayısını rozetle çizer (`month-grid.tsx:327` civarı); ay: hücredeki tarih düğmesinin sayısı (`month-grid.tsx:642` civarı). `RosterGrid.Cell` ve `ColumnHeader` seçili günde zemin almaz; yapışkan başlığın opak zemini (`bg-canvas`, hafta sonunda hafta sonu zemini) korunur. Bugün çerçevesi `globals.css`'teki iç gölgeyle çizildiği için zeminden bağımsızdır, değişmez. Seçili gün bugünse ikisi birlikte. Telefon gün şeritleri (`RosterGrid.DayStrip`, `MonthGrid` şeridi) değişmez; birleşik durum (seçili = bugün) regresyon testinde.

**Sayfa başı (madde 2).** `calendar-screen.tsx` araç satırı (`PageHeader` `view` yuvası, `page-header.tsx:27`): yüz seçici · (Kişi yüzünde kişi seçicisi) · dönem grubu · sağda görünüm seçici. Dönem grubu sırası `Bugün` · ‹ › · dönem adı; Bölüm'de `department-calendar-face.tsx`'teki satırdan, Benim/Kişi'de `MonthGrid`'in kendi başlık ve oklarından gelir. `MonthGrid` bu grubu dışarı verecek bir yuva ya da denetimli prop (`vercel-composition-patterns` ile seçilir; yeni kip değil) taşır; yükleme sırasında grup iskeletsiz yerinde durur (metin veri gelmeden çizilir), yuvaya erişilemezse grup ızgaranın üstünde kalır ve bilet yorumuna yazılır. Dönem adı `text-list-title tabular-nums`, `aria-live="polite"` korunur; metni `src/lib/format.ts`'ten (bilet 02). İki `SegmentedSwitch` `compact` (Görevler `tasks-screen.tsx:77` ile aynı; ince imleçte düğme 24 px, kap 32 px; dokunmatikte 44 px). Ar.Gör'de yüz seçicinin yerinde `Sınavlar`/`Haftalık program`. 1024–1279 px'te sığmazsa görünüm seçici sağda sabit, dönem grubu kısalmaz, kişi seçicisi kısalır; klavye sırası görsel sırayla aynı. Telefonun yerleşimi değişmez; telefonda dönem adı da `list-title`.

**Açık ızgara (madde 3).** `RosterGrid.Viewport` dış `border-t border-l` taşımaz; köşe ve kişi hücresinin sol iç boşluğu 0 (1280–1439 bloğundaki `padding-inline: 0.625rem` kuralı da, `globals.css:511` civarı). Kişi hücresi ve köşe `sticky left-0` ve opak zeminini korur; iki yönde kaydırmada üst sol köşe ölçülür. Başlık satırının altındaki çizgi ve gün çizgileri kalır. Lejant aynı kenarda. `MonthGrid` hafta/gün saat ızgarası ve ay ızgarası aynı kuralı izler (saat etiketi sütunu kenarda).

**Tek biçim (madde 4).** Biçimleyiciler `src/lib/format.ts`'te: `formatDay` (`weekday` tek gün, `short` sütun), `formatWeekRange` (aralık; aynı ay `7–13 Aralık 2026`, ay aşan `28 Aralık 2026 – 3 Ocak 2027` olacak şekilde düzeltilir), `formatMonth`, `formatTimeSlot` (U+2013). Eksik biçim aynı dosyaya eklenir; takvim bileşeninde elle birleştirme kalmaz. Tüketiciler: gün paneli (saat kutusu kalkar, saat `meta` düz; kişi satırlarında iş `RosterGrid.Item`; gözetmen adları `list-title`), hücre menüsü başlığı (tam ay adı; telefon en kötü veri testi `8 Ara` beklentisi bilerek güncellenir, `calendar-worst-case.test.tsx:325`), `exam-record.tsx` (durum ikon + sözcük), `event-card.tsx` (kendi dönüşümü yerine biçimleyici), `MonthGrid` (`missingWords` "gözetmen eksik" → `{n} eksik`, `month-grid.tsx:113`), `record-grid.tsx` takvim kullanımı. Görsel biçim ile sesli biçim (`spoken`, erişilebilir adlar) ayrı kalır. Ar.Gör'ün gördüğü veri sınırı değişmez (yalnız biçim).

**Kişi hücresi ve boş hücre (madde 5).** `RosterGrid.PersonCell` meta satırı `flex-nowrap`; son görev `truncate`, puan kesilmez. 1280–1439 bloğunda kişi sütunu `10rem`. `RosterGrid.EmptyCellButton` `absolute inset-0` olur ve `h-full w-full min-h-11` ile köşe (`rounded-control`) kalkar; içteki `div`'in `min-h-11`'i hücre yüksekliğini taşır. Menü çapası `asChild` ile aynı düğme (`menu.tsx:22`); açılış hücre köşelerinden ve klavyeyle, kenardaki menü konumu, içte odak halkası ve Esc sonrası odağın düğmeye dönmesi sınanır. **Satır kuralı:** kişi hücresi hiçbir genişlikte satırı büyütmez; satırı yalnız hücre içeriği (2 iş + `+{n}`) büyütebilir. Kanıt: tek ya da sıfır işli satırlar her genişlikte aynı yükseklikte; iki işli satır sınırı ölçülür ve yazılır.

**Lejant (madde 6).** `RosterGrid.Legend` tür öğelerini `KIND_TONE`'dan çizer. Ay görünümü için `Legend` bir aralık bilgisi alır (bugün aralıksız çağrılıyor, `department-calendar-face.tsx:542`); ayda harfi gösterir. Durum öğeleri değişmez.

**Ortak gün başlığı ve hafta sonu (madde 7).** `MonthGrid` gün başlığı `RosterGrid.ColumnHeader` etiket kuralını kullanır (ortak etiket parçası ya da paylaşılan sınıf; yeni kip yok). Hafta sonu zemini iki ızgarada tek değer: açık ve koyu temada hafta sonu zemininin sayfa zeminine OKLCH açıklık farkı ≤ 0.015 (bugün RosterGrid koyuda 0.025). `Tüm gün` `whitespace-nowrap`; `20:00` etiketi ızgaranın içinde, alt kenara yapışmadan.

**Çok saatli iş (madde 8).** Saat hücreleri korunur. Pano (`buildBoardDayHours`, `calendar-board.ts:616` civarı) çok saatli işi her saat hücresine konum bilgisiyle koyar: `start` (ad ve ikon), `middle`/`end` (adsız devam parçası, aynı tür rengi). `RosterGrid.Item` devam parçasını iki komşu hücre arasında boşluksuz çizer (iç kenarda köşe ve dolgu yok); aynı saatteki başka iş altında durur, saatin ekleme düğmesi yerinde kalır. Yarım saatte başlayan iş ilk saatinde başlangıç parçasıyla çizilir (dakika hassasiyeti bu turun dışı). `colSpan` kullanılmaz.

**Sınav penceresi (madde 9).** Sayfa başındaki `Sınav ekle` etkin yüzün çözdüğü günü alır: Bölüm'de `selectedDay` (adres ya da bugün, `department-calendar-face.tsx:73`), Benim/Kişi'de ızgaranın seçili günü (`calendar-period.ts:13`). Form `initial.date` alır, saatler boş (`exam-form.tsx:90`).

**Belge (madde 10).** DESIGN.md "Takvim" hafta sonu satırı: 1280–1439 px'te 3rem ve yalnız ikon; ≥ 1440 px'te 4.75rem, ad kesilebilir (kabul edilen kayıp). Her bilet kendi DESIGN.md cümlesini kendi commit'inde günceller (01: kişi hücresi; 02: biçim; 03: seçili gün ve `surface-selected` notu; 04: sayfa başı ve tipografi `figure`; 05: açık ızgara ve lejant; 06: gün paneli; 07: Benim başlığı ve hafta sonu; 08: Gün görünümü; 10: hafta sonu genişliği ve son denetim).

**Kullanıcıya görünen metin (harfiyen; E5 spec metin tablosunun değişen satırları)**

| Yer | Metin |
|---|---|
| Dönem adı (hafta) | `7–13 Aralık 2026`; ay aşarsa `28 Aralık 2026 – 3 Ocak 2027` |
| Dönem adı (gün) | `{gün} {ay} {haftanın günü}` |
| Dönem adı (Bölüm ay, 28 gün) | hafta kuralıyla aralık: `7 Aralık 2026 – 3 Ocak 2027` |
| Saat aralığı | `{HH:MM}–{HH:MM}` (uzun çizgi) |
| Hücre menüsü başlığı | `{Ad Soyad}, {gün} {ay}` (ay adı tam: `7 Aralık`) |
| Ay lejantı | `S Sınav`, `G Görev`, `D Ders`, `Y Yokluk`, ardından durum öğeleri |
| Gözetmen durumu (kayıt) | ikon + `kabul etti` / `yanıt bekliyor` / `reddetti` |

**Dosya sahipliği ve sıra**

| Bilet | Dosyalar | Blocked by |
|---|---|---|
| 01 | `roster-grid.tsx` (PersonCell, EmptyCellButton), `globals.css` (1280–1439 kişi sütunu), testler | — |
| 02 | `src/lib/format.ts` + testi, `department-day-panel.tsx`, `cell-add-menu.tsx`, `exam-record.tsx`, `event-card.tsx`, `month-grid.tsx` (yalnız eksik metni), `calendar-board.ts` (saat yalnız biçimleyiciden), testler | — |
| 03 | `roster-grid.tsx` (ColumnHeader, Cell), `globals.css` (seçili gün), `month-grid.tsx` (seçili gün rozeti, başlık seçili günü alır) | 01, 02 |
| 04 | `calendar-screen.tsx`, `department-calendar-face.tsx` (dönem satırı), `calendar-month.tsx`, `month-grid.tsx` (dönem yuvası) | 02, 03 |
| 05 | `roster-grid.tsx` (Viewport, Header köşe, Legend), `globals.css`, `month-grid.tsx` (dış çizgi), `department-calendar-face.tsx` (Legend aralığı) | 04 |
| 06 | `department-day-panel.tsx` (tek sol kenar), `roster-grid.tsx` Panel | 05 |
| 07 | `month-grid.tsx` (gün başlığı, hafta sonu, Tüm gün, 20:00), `roster-grid.tsx` (ortak etiket), `globals.css` | 06 |
| 08 | `calendar-board.ts`, `roster-grid.tsx` Item (devam parçası), `department-calendar-face.tsx` (gün aralığı) | 07 |
| 09 | `calendar-screen.tsx` (ana düğme açılışı) | 04 |
| 10 | `DESIGN.md` son denetim, `changelog.ts`, logbook, `CURRENT.md`, `INDEX.md` | 01–09 |

Paralel yalnız 01 ∥ 02 ve 09 ∥ 05–08 (09 yalnız `calendar-screen.tsx`'e dokunur; 04 bitince boştur). `roster-grid.tsx`, `month-grid.tsx` ve `globals.css`'e dokunan biletler sırayla.

## Etki alanı (improve-ui adım 6)

- **Tüketiciler:** `RosterGrid` → Bölüm hafta/ay/gün, gün paneli (`Panel`), telefon gün şeridi (`DayStrip`: madde 1 zaten uyumlu, regresyon kontrolü). `MonthGrid` → Benim, Kişi, Ar.Gör (hafta, ay, gün). `SegmentedSwitch` → bütün sayfalar (yalnız kullanım değişir, parça değişmez). `KIND_TONE` → ızgara, lejant, gün paneli. `formatDay` → takvim dışı kullanımı varsa (`rg formatDay`) değişmez kalır.
- **Komşular:** yapışkan başlık ve kişi sütunu (açık ızgarada sol kenar kayması, yatay kaydırmada kişi sütununun zemini), bugün çerçevesi (`globals.css` today kuralı; dış çizgi kalkınca üst kenar), gün paneli sol çizgisi, açık kayıt sayfası (`RecordContainer mode="page"`) dönüşü, hücre menüsü konumu (düğme hücreyi kaplayınca menü çapası değişir).
- **Bağlar:** seçili gün zemini–çizgi (görsel tesadüf → kaldırılır); boş hücre düğmesi–satır yüksekliği (bağlam varsayımı → düğme hücreyi kaplar); kişi sütunu genişliği–meta sarması (gizli bağ → tek satır); biçimler (kopya değer → biçimleyici); iki ızgaranın başlığı (kopya değer → ortak kural).
- **Durum matrisi:** Bölüm hafta/ay/gün, Benim hafta/ay/gün, Ar.Gör hafta/ay/gün; hücre menüsü açık; işlemler menüsü açık; sınav penceresi; kayıt açık ve dönüş; seçili gün = bugün ve ≠ bugün; açık ve koyu; 1280, 1366, 1440, 1680 ve 390 px; boş hafta ve en kötü veri (15 kişi, uzun ad).

## Ölçüm hedefleri

Aynı betikler önce/sonra koşulur: `.claude/skills/improve-ui/scripts/arayuz-katman.mjs` (rota × rol × cihaz) ve 1280–1680 px için `local-artifacts/olcum-araclari/takvim/takvim-genislik.mjs` (kullanım: `bun local-artifacts/olcum-araclari/takvim/takvim-genislik.mjs http://localhost:3000 local-e2e-credentials.json <çıktı> <css-ya-da-boş>`; `PROBE=…/probe-varlik.js`, `probe-panel.js`, `probe-seg.js` ölçüm tarifleri; `ROUTES='/calendar?date=2026-12-10'` sabit gün, `WIDTHS`). Görünüm yüksekliği 860 px, veri staging (`seed-staging-demo.ts` sonrası). Önce değerleri `local-artifacts/olcum/takvim-uyum-*` altında.

| Ölçü | Önce | Hedef (geçme eşiği) |
|---|---|---|
| Seçili sütun: seçili hücre zemini ile komşu normal hücre zemini | farklı (0.905 / 0.985) | eşit (açık ve koyu); seçili hafta sonu hücresi = hafta sonu zemini |
| Tek ya da sıfır işli kişi satırlarının yükseklikleri, 1280/1366/1440 | 57 ve 75 | tek değer |
| Ölü şerit (boş hücre − düğme), 1366 | 19 px, 26/62 hücre | 0 px, 0/62 |
| Sayfa başı satırı (başlık dahil) | 3 | 2 |
| 1366 × 860'ta kaydırmadan görünen kişi satırı (staging, 10 kişi) | 9 | 10 |
| Ana sütunda metin sol kenarları (başlık, kişi adı, lejant) | 273 / 284 / 291 | tek değer (±1 px) |
| Gün panelinde sol kenar (başlık, kişi adı) | 1022 / 1028 | eşit (±1 px) |
| Panel ayırıcısı alt kenarı − ızgara alt kenarı | ayırıcı içerik boyu | ≤ 1 px |
| Aynı türün görünüm sayısı (kişi adı / ders / saat) | 2 / 3 / 3 | 1 / 2 (kutu + başlıkta tam ad) / 1 |
| İki seçici yüksekliği (masaüstü, ince imleç) | 44 / ~32 | eşit, Görevler seçicisine eşit |
| Hafta sonu zemini − sayfa zemini (OKLCH L, açık / koyu) | −0.015 / −0.025 | ikisi de ≥ −0.015, iki ızgarada aynı |
| Ekrandaki yazı boyutları (Bölüm hafta) | 13·14·16·18·22 | 22 yok |
| axe ihlali, taşma, küçük hedef | 0, 0, 0 | 0, 0, 0 |

Sarsma testi (improve-ui adım 9): `PERTURB_CSS=':root{--radius-control:2px;--hairline:oklch(0.8 0 0)}'` ile iş kutusu, lejant ve panel satırı köşesi birlikte değişmeli; çizgi rengi ızgara ve panel ayırıcısında birlikte değişmeli.

## Etki

Etki taraması ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Takvim (Bölüm, Benim, Kişi yüzleri; Ar.Gör takvimi), masaüstü; telefonda yalnız biçim kuralları ve gün şeridi regresyonu; sınav penceresi (yalnız başlangıç değeri) |
| Kalıplar | `kisi-gun-cizelgesi` (Kişi × gün çizelgesi), MonthGrid olay takvimi, sayfa başı (başlık + araç satırı); yeni kalıp yok |
| Ortak parçalar | `RosterGrid` (ColumnHeader, Cell, Viewport, PersonCell, EmptyCellButton, Item, Legend, Panel), `MonthGrid` (başlık, hafta sonu, saat sütunu), `SegmentedSwitch` (kullanım), `src/lib/format.ts` biçimleyicileri (genişler) |
| Değişen kararlar | ADR-0042 madde 5 ve 8 (ADR-0043 ile); E5 spec metin tablosunun dönem adı, saat aralığı, menü başlığı ve ay lejantı satırları |
| DESIGN.md | Tipografi `figure` satırı; "Takvim" bölümü (seçili gün, sayfa başı, açık ızgara, biçim, lejant, hafta sonu); "Yüzeyler"de `surface-selected` takvim notu |

## Testing Decisions

- Dış davranış sınanır: seçili günde hücre zemini, düğmenin hücreyi kaplaması, biçimleyicinin çıktısı, araç satırındaki sıra. Sınıf adı değil ilişki: tarayıcıda `getBoundingClientRect` (kişi adı x = başlık x; düğme yüksekliği = hücre yüksekliği − 0; satır yükseklikleri eşit) ve hesaplanan stil (seçili hücre zemini = normal hücre zemini).
- **Dikişler:** (1) `src/lib/format.ts` testleri (aynı ay, ay aşan, yıl aşan aralık; saat aralığında U+2013; boş bitiş saati; sesli biçim değişmedi). (2) `buildBoardDayHours` çok saatli iş (`start`/`middle`/`end` konumu, aynı saatte ikinci iş, saat ızgarası dışına taşma, yarım saat başlangıcı). (3) `roster-grid` ve `month-grid` bileşen testleri (rozet, zeminsiz seçili hücre, boş hücre düğmesi, lejant harfleri). (4) Takvim ekranı karakterizasyon testi: araç satırı sırası, `Sınav ekle` seçili günle açılır. (5) En kötü veri testleri (`calendar-worst-case.test.tsx`) değişmeden yeşil, satır eşitliği eklenir.
- **Kanıt kapısı (ADR-0034)** her ekran biletinde: kalıp testi + `docs:check`; envanter karşılaştırması YEŞİL; 1440, 1280 ve 390 px ekran görüntüleri (Ar.Gör ve Temsilci, açık ve koyu); skill listesi; geçiş değişmediği için gezinme yürüyüşü yalnız kapanışta.

## Out of Scope

- **Gün panelinin "Görevlendirme sırası" listesinin ızgarayı tekrar etmesi** (yapısal; ürün temeli haritasına soru, `docs/design/urun-temeli/gezinme-modeli.md`).
- Telefon sayfa başının satır sayısı (ADR-0013 madde 4; ayrı tur).
- Ar.Gör'deki `Sınavlar`/`Haftalık program` seçicisinin aynı görünüşte farklı anlam taşıması (bağımsız inceleme 23; düşük).
- Sınav penceresindeki tarayıcı tarih/saat alanları ("Form parçaları", ADR-0036).
- Puan Tablosu gibi takvim dışı ekranlardaki tarih biçimleri ("23 Kas 2026").
- Hareket (açılış/kapanış süreleri) ölçümü; Google Takvim ölçümü (Chrome eklentisi bağlıyken ayrı).

## Further Notes

- **Skill sırası (iş geneli):** `tdd` (her bilette önce) → `codebase-design` (02 biçimleyici, 08 pano) → `vercel-react-best-practices` (bileşen yazarken) → `vercel-composition-patterns` (03, 05, 07: `RosterGrid`/`MonthGrid` API) → `modern-web-guidance` (05 tablo kenarları, 07 `colSpan`/yapışkan sütun) → `impeccable` (biçim; `reference/craft-floor.md` ekran düzenlemesinden önce) → `hallmark` (denetim) → `code-review` (makine kapısından sonra). Kapanışta improve-ui adım 8–10 (iki bağımsız inceleme, yeniden ölçüm, sarsma, kayıt).
- Uygulayıcı kuralları E5 ile aynı: tek dal `e5-takvim`, her anlamlı adım ayrı commit, push yok; değişiklik günlüğü metnini Claude yazar.
- improve-ui düzeltme defterindeki 2026-12-08 satırı: kapanış raporu Fatih'in 11 sözünü ve bağımsız incelemenin doğrulanmış bulgularını tek tek kapatır; kısmen kapananlar (#2 aynı sınavın farklı adı, #8 iki "Ay" aralığı, #16 ≥ 1440 ad kesilmesi, #23) ayrı satırda.
- **Dış göz (Codex gpt-6.2-sol, high, 2026-12-08):** [dis-goz-codex.md](../istisare/2026-12-08-takvim-uyum/dis-goz-codex.md). 15 bulgunun hepsi işlendi: çok saatli işte `colSpan` yerine devam parçası (1); araç satırı yuvası, Kişi seçicisi ve dar genişlik (2); satır kuralı ve sabit ölçüm koşulu (3); üç başlık yapısı (4); 1280–1439 dolgu kuralı ve MonthGrid ay (5); boş hücre düğmesi ve menü çapası (6); biçimleyiciler `src/lib/format.ts`'te ve tüketicileri (7); sıra ve `Blocked by` (8); ADR-0042 madde 2 ve DESIGN sahipliği (9); kısmen kapananlar (10); seçili gün çözümü (11); telefon ve test beklentisi (12); geçme eşikleri ve kalıcı ölçüm betikleri (13); `compact` (14); akış değerlendirmesi kapanışta (15).
