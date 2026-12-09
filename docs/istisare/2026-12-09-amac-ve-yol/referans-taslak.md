# Referans ürün tablosu: taslak (2026-12-09)

Durum: TASLAK. Karar ürün sahibinin. Hiçbir proje dosyasına dokunulmadı; web araması yok. Her satır belgelerden okundu; "kayıt yok" = envanterde karar bulunamadı, ben seçmedim. "Bildiğim" etiketli iddialar belgelerde de "bildiğim" diye geçer (ürünün kendisi doğrulanmadı).

Kapsam: `PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, `docs/decisions/*.md` (ADR-0001..0045), `docs/design/urun-temeli/*.md`, `docs/istisare/**/sozlesme.md`. Not: `docs/superpowers/` ve `docs/design/linear-referans/` taranmadı (kapsam dışı).

Türler: K = kural ("böyle olmalı", bağlayıcı karar metni), Ö = ölçüm/örnek/gerekçe, T = taslak/öneri (karar değil), R = reddedilen seçenek.

---

## 1. Envanter

### 1.1 Linear

| # | Yer (dosya:satır) | Alan | Tür | Not |
|---|---|---|---|---|
| L1 | `PRODUCT.md:80` | gezinme, kayıt önizleme | K | "Linear'ın Peek kalıbı", "tek tasarım referansı Linear" |
| L2 | `AGENTS.md:85` | kabuk, görünüş; kayıt açılışı, Takvim | K | "Linear görünüş ve kabukta örnektir (ADR-0006 madde 6)"; "Kayıt açılışında ve Takvim'de örnek değildir: kayıtlarımız birkaç satırlık, Takvim'in Linear'da karşılığı yok" |
| L3 | `ADR-0006:18` (madde 6) | görünüş, etkileşim, kalite; Inbox, Triage, Peek, mobil | K | "Tek tasarım referansı Linear"; sistem alınır, marka (lavanta) alınmaz; 2026-12-04 güncellemesi: Linear görünüş/etkileşim çıtası, alan modeli çıtası Planning Center, Tes Timetable cover, PagerDuty Fairness |
| L4 | `ADR-0004:3,16,17` | referans listesi, gezinme | K (Değişti) | madde 4 awesome-design-md: linear.app, notion, raycast, vercel; madde 5 "Notion gibi" gezinme. Status: madde 4 ADR-0006 ile, madde 5 ADR-0029 madde 2 ile değişti |
| L5 | `ADR-0010:15` | araç yöntemi | Ö | Linear okuması `explain-interface` ile, değerler ölçülen/hesaplanan/tahmin etiketli |
| L6 | `ADR-0012:9-15,25-29,33-34` | yazı, renk, hareket | K+Ö | üç koyuluk basamağı, ağırlık 450 (alınmadı), Peek/hover animasyonsuz (alındı), 15 px gövde (alınmadı) |
| L7 | `ADR-0013` (başlık, 9, 17, 22) | sayfa düzeni, köşe, açılan katman hareketi | K | "sayfa düzeninde de Linear'ı örnek alalım"; durum etiketi 4 px alınmadı |
| L8 | `ADR-0016:1,21,23,24,29,30` | yüzen yüzey, kenar çubuğu başı, yeni görev penceresi, bildirim | K | madde 2 Peek "Linear gibi yüzer" (ADR-0017/0029/0042 ile değişti); madde 4 kenar çubuğu başı; madde 5 "New issue" düzeni; Alternatives: Gelen kutusu=bildirim katmak ertelendi |
| L9 | `ADR-0017:13,21` | liste, panel | Ö+K | "panel listenin üstüne biner (Linear)": madde 2 sonradan değişti |
| L10 | `ADR-0018:13,17,25` | koyu tema, renk | K | Linear koyu basamakları ve yüzen gölge ölçümü |
| L11 | `ADR-0024:11` | kuyruk (Onaylar) | K | "Kuyruk Linear Inbox'tan alındı" |
| L12 | `ADR-0029` bağlam (satır ~17) | kayıt açılışı | Ö | "Linear Inbox kaydı kuyruğun yanında açıyor" (Notion ve Airtable ile birlikte çıta taraması) |
| L13 | `ADR-0031:19,37,38` | panel gölgesi, seçili gezinme öğesi | K | "Linear ölçümü" gerekçe |
| L14 | `ADR-0037:9` | hız | Ö/R | "Linear'ın anında hissi": eşitleme motoru (sync engine) kurulmadı |
| L15 | `DESIGN.md:224,226-234` | görünüş tablosu (vurgu, yüzey, satır, köşe, kontrol, yazı tipi, kalıplar) | K | "Görünüş ve etkileşimin çıtası: Linear"; tablo "alınan / bizde / almadığımız ve neden" sütunludur (tek bu yerde var) |
| L16 | `DESIGN.md:293,295,303,313,336,347,378,386` | yazı, koyuluk, gölge, köşe, hareket, tema | K+Ö | `378`: "Masaüstü Peek, açılır menü, önizleme kartı ve **takvim kartı** animasyonsuz (Linear ölçümü)" |
| L17 | `gezinme-modeli.md:13,14` (§çıta) ve `110` | kuyruk (Inbox 400 px), liste ekranı ("1 / 4"), ölçüm çıtası | K (onaylı işlev, Fatih 2026-12-04) | |
| L18 | `degismezler.md:71` (G2) | referans kuralı | Ö | "Linear etkileşim kalitesinin çıtası olarak kalıyor; alan modelinin çıtası nöbet ve görev dağıtımı ürünleri"; Fatih sütunu boş |
| L19 | `e3-5-gezinme/sozlesme.md:25,29` | kayıt açılışı, kuyruk | Ö | Linear kuralını yazılı tablo olarak yayınlamaz: "aştığımız yer" |
| L20 | `e4-gorevler/sozlesme.md:25,75` | Görevler liste→kayıt tam sayfa, "3 / 25", J/K | T | durum "beklemede", grilling cevaplanmadı |
| L21 | `e5-takvim/sozlesme.md:19` | liste, kayıt, gezinme | K (onaylı Fatih?) | "Linear liste/kayıt ve gezinme için kalır (ADR-0006)" |
| L22 | `sinan-gorusmesi/sozlesme.md:43,118,119` | triage; takvim yönetici | Ö | `119`: "Takvimin yönetici tarafı için Linear çıta değildir" |
| L23 | `takvim-uyum/sozlesme.md:17` | takvim seçili gün | Ö | "Notion Calendar (Cron) ve Linear Cycles görünümü" birlikte çıta |
| L24 | `takvim-ikinci-tur/sozlesme.md:43` | sağ bölme düğmesi, ipucu | Ö | Linear + Notion side peek |
| L25 | `karar-oturumu/sozlesme.md:18,30` ve `bolme-amaci.md:23` | bölme aç/kapa, ipucu; üzerine gelince önizleme | Ö | "Linear ve Claude masaüstü uygulaması gibi" |
| L26 | `ui-sdk-ve-skill-taramasi/sozlesme.md:61,136` | form: tarih seçimi | Ö | "Linear masaüstünde tarayıcı seçici kullanmaz (bildiğim)"; karar bekliyor |
| L27 | `whatsapp-bildirim/sozlesme.md:32` | bildirim (kanal) | Ö | "Linear/Slack bildirimi: doğrudan kaydın kendisine" |
| L28 | `amac-ve-yol/sozlesme.md:10,64-66,78,97` | bu işin kendisi | T | referans tablosu önerisi |
| L29 | `sira/sozlesme.md:38` | Linear nerede örnek | — | "Fatih: başka zamanda" (çerçeve dışı) |

### 1.2 Notion / Notion Calendar

| # | Yer | Alan | Tür |
|---|---|---|---|
| N1 | `ADR-0004:16,17` | referans listesi; gezinme "Notion gibi bağlantılı içerik + yerinde önizleme" | K (madde 4 ve 5 değişti) |
| N2 | `ADR-0006:18` | "Notion ve Primer artık referans değil" | K |
| N3 | `ADR-0029:53` (Alternatives) | "Kullanıcının seçtiği açılış biçimi (Notion ayarı)": seçilmedi, gerekçe "on kişilik bölümde ayar yükü, üç yerde üç davranış" | R |
| N4 | `ADR-0029` bağlam | Notion açılış biçimini görünüm başına ayarlıyor | Ö |
| N5 | `karar-oturumu/sozlesme.md:25,29` | kayıt yan önizlemede, liste görünür | Ö |
| N6 | `takvim-ikinci-tur/sozlesme.md:43` | side peek | Ö |
| N7 | `takvim-uyum/sozlesme.md:17` | Notion Calendar: seçili gün yalnız başlıkta, ızgara çizgisi kaybolmaz | Ö (ADR-0043 madde 1'in gerekçesi ama ADR ürün adı vermez) |
| N8 | `amac-ve-yol/sozlesme.md:11,32,78` | Notion: nesnenin görünümleri, kopukluk yok; "kayıt açılışı ve takvim Notion Calendar / Notion" | T |
| N9 | `DESIGN.md`: 0 anılma; ama `DESIGN.md:495` başlığı "Bağlantılı içerik ve önizleme (ADR-0004 madde 5)" | gezinme | K (Notion kökenli madde numarası) |

### 1.3 Takvim ve dağıtım ürünleri

| # | Ürün | Yer | Alan | Tür |
|---|---|---|---|---|
| T1 | Planning Center (My Schedule) | `gezinme-modeli.md:15` | Ar.Gör takvimi ilk ekranda kendi çizelgesi | Ö (onaylı model) |
| T2 | Planning Center, Tes Timetable cover, PagerDuty Fairness | `ADR-0006:18` (güncelleme), `DESIGN.md:224` | alan modeli (sıra, adalet, nöbet) | K |
| T3 | Planning Center Matrix | `e5-takvim/sozlesme.md:20,41,78`; `sinan-gorusmesi/sozlesme.md:119,149` | yönetici panosu | Ö; "sınav × gözetmen yeri" hipotezi ADR-0039 ile **kişi × gün**e döndü |
| T4 | Deputy, When I Work | `ADR-0039:9`; `e5-takvim/sozlesme.md:20,131`; `sinan:119`; `amac-ve-yol:33,78` | yönetici dağıtım panosu (kişi × gün), Deputy "Find replacement" kim uygun paneli | K (ADR-0039 bağlamda andı; madde metni ürün adı vermez) |
| T5 | When I Work | `ADR-0043:51` | yedi gün eşit genişlik | R (kesilen adlar) |
| T6 | Google Takvim | `ADR-0039:9`; `e5-takvim/sozlesme.md:120,134-145`; `takvim-uyum:18`; `karar-oturumu:31`; `takvim-ikinci-tur:42` | olay odaklı takvim "tek kişinin ajandası, boş kişiyi göstermez"; saate tıklayınca 1 saatlik dilim; hafta sonu zemini yok; olaya basınca yerinde kart | Ö (ADR-0039 olumsuz örnek; ikincisi Fatih'in örneği, §19 madde 2) |
| T7 | Outlook | `takvim-ikinci-tur:42` | busy/free ayrımı | Ö |
| T8 | Homebase, Connecteam | `sinan-gorusmesi:148,151` | ücretsiz planlama araçları | Ö (çıta değil, fiyat taraması) |
| T9 | Airtable, Salesforce | `ADR-0029` bağlam ve Alternatives | bağlı kayda inip dönme; sekmeler | R/Ö |
| T10 | Slack | `whatsapp-bildirim:32` | bildirim kanalı | Ö |
| T11 | Raycast, Vercel (awesome-design-md) | `ADR-0004:16` | referans listesi | K (madde 4 ADR-0006 ile "yalnız Linear"e daraldı) |
| T12 | Primer | `ADR-0006:18` | "artık referans değil" | K |
| T13 | Things, Superhuman, Fantastical | hiçbir kapsam dosyasında anılmıyor | | — |

---

## 2. Çelişkiler ve geçersiz kalanlar

**C1. "Tek referans Linear" ile "alan başına referans".** `PRODUCT.md:80`, `ADR-0006:18` (ilk cümle), `ADR-0012:9`, `DESIGN.md:224` "tek tasarım referansı / çıta Linear" der. Aynı ADR-0006 madde 6'nın 2026-12-04 güncellemesi, `DESIGN.md:224` ikinci cümlesi ve `degismezler.md:71` (G2) alan modeli için başka ürünleri çıta yapar; `e5-takvim:19-20` ve `sinan:119` Takvim yönetici tarafında Linear'ı çıta saymaz; `AGENTS.md:85` Linear'ı kabuk ve görünüşe daraltır. Dört belge dört kapsam söylüyor. (Gerçek kaynağı: ADR-0006 madde 6 "Tek" diye başlıyor, sonraki cümleleri kendi içinde daraltıyor.)

**C2. AGENTS.md "kayıt açılışında Linear değil" ile ADR-0024/0029 "Kuyruk Linear Inbox'tan alındı".** `AGENTS.md:85` kayıt açılışını Linear dışı yapar; `ADR-0024:11` Onaylar kuyruğunu, `ADR-0029` bağlamı Linear Inbox'ı çıta gösterir, `DESIGN.md:234` "Kalıplar: Inbox, Triage, kuyruk" tablosunda Linear'dan alınanlar arasındadır, `gezinme-modeli.md:13` "Linear Inbox: 400 px liste, ayrıntı sağda". Yani kayıt açılışının **kuyruk bölmesi** Linear'dan, **Takvim ve Görevler** ise kayıtta Linear'sız. AGENTS.md cümlesi bunu ayırmıyor.

**C3. Notion: referans mı değil mi.** `ADR-0004:16,17` Notion'u referans ve gezinme modeli yapar; `ADR-0006:18` "Notion artık referans değil" der; `ADR-0029:53` Notion'un "kullanıcı seçer" davranışını reddeder; `amac-ve-yol:32,78` (taslak) Notion'u kayıt açılışı ve Takvim çıtası yapmayı önerir; `DESIGN.md` Notion'u hiç anmaz ama `DESIGN.md:495` başlığı ADR-0004 madde 5'e (Notion maddesi) atıf yapar. Bugün "Notion" için yürürlükte kayıtlı karar yok; yalnız kopukluğa karşı fikri var (kayıt her görünümde aynı biçimde açılır).

**C4. Peek: bağlayıcı mı, kalkıyor mu.** `PRODUCT.md:80` "gezinme yönü bağlayıcı: yerinde önizleme (Linear'ın Peek kalıbı)". `gezinme-modeli.md` §1: "Peek paneli kalkar". `ADR-0029` madde 9: Gelen kutusu, Görevler, Duyurular için geçici istisna; `ADR-0042:23` (madde 7): Takvim'de Peek kalktı. `DESIGN.md:405-407,549,600,611`: adlı istisna, bitiş işi E4 ve E7. Ayrıca `ADR-0016:21` "Peek Linear gibi yüzer" ve `ADR-0017` madde 2 değişti ama metinleri duruyor. PRODUCT.md hâlâ hedef olarak yazıyor; kararlar kaldırma yönünde.

**C5. Takvim: Linear ölçümü mü, çıta başka mı.** `DESIGN.md:378` Takvim kartının animasyonsuzluğunu "Linear ölçümü" diye bağlar; `AGENTS.md:85` Takvim'de Linear örnek değil; `ADR-0006:18` Takvim ayrı çıta saymaz (genel Linear); `e5-takvim:20` ve `sinan:119` yönetici Takvim çıtası Deputy / When I Work / Planning Center Matrix; `takvim-uyum:17` seçili gün için Notion Calendar ve Linear Cycles; `karar-oturumu:31` Takvim kayıt açılışı için Google Takvim; `ADR-0039:9` Google Takvim "tek kişinin ajandası". ADR-0042 ve ADR-0043'ün karar metni hiçbir ürün adı vermez; çıta yalnız sözleşmelerde.

**C6. Ar.Gör takvimi.** `gezinme-modeli.md` (onaylı) Takvim: "Açılışta kişinin kendi çizelgesi gün gün listelenir", çıta Planning Center My Schedule (`:15`). `ADR-0042:24` (madde 8) varsayılan Hafta (olay odaklı); `ADR-0031` madde 6 "Gün gün" liste istisnası ADR-0042 ile kapandı. Çıta adı yeni modelde yazılı değil.

**C7. Gelen kutusu ve bildirim.** `ADR-0006:18` ve `DESIGN.md:234` "Inbox (bildirim → kaydın kendisi)" Linear'dan alınan kalıp; `ADR-0016` Alternatives bildirimleri Gelen kutusuna katmayı (Linear'daki gibi) reddeder/erteler; `DESIGN.md:539` Gelen kutusu "hedef kuyruk, bugün Peek"; `DESIGN.md:417` Ar.Gör Gelen kutusu odak kartı. Linear Inbox'tan neyin alındığı (bildirim kutusu mu, kuyruk bölmesi mi, odak kartı mı) tek yerde yazılı değil.

**C8. Geçersiz kalmış atıflar.** (a) `ADR-0006:20` (madde 7) tuvali bağlayıcı yapıyor; `ADR-0031` madde 1 kaldırdı (Status satırında yazılı). (b) `ADR-0006:18` "4/8/12 px köşe": `ADR-0013` madde 1 ve `DESIGN.md:231` "Linear'ın 4 px köşesi almadığımız"; Status satırı yalnız madde 7'yi anıyor, madde 6'daki 4 px metni işaretsiz. (c) `PRODUCT.md:80` atıf yaptığı ADR-0004 madde 5 değişti (ADR-0029 madde 2). (d) `ADR-0006:18` "4/8/12 px köşe, 32 px kontrol" tek cümlede Linear'a bağlı; `DESIGN.md:232` kontrol ölçüsü bizde ayrı (32/44). (e) `AGENTS.md:85` "(ADR-0006 madde 6)" atfı yapar ama o madde "tek referans" der.

**C9. Dağıtım panosu çıtası: kayıt yok.** `amac-ve-yol:78` (taslak) "dağıtım panosu Deputy" diyor; `e5-takvim:20`/`ADR-0039:9` Deputy ve When I Work'ü birlikte anıyor; `e5-takvim:41` Matrix hipotezi (sınav × gözetmen yeri) yanlışlandı, ADR-0039 kişi × gün verdi. Hangi ürünün çıta kabul edildiği hiçbir ADR maddesinde adıyla yazmıyor.

Toplam: 9 çelişki başlığı.

---

## 3. Taslak tablo: alan başına referans

"Dayanak" yalnız kayıtlı karar. "Karar yok" satırlarında envanterdeki aday ürün "aday (T)" diye yazılı; seçim değildir.

| Alan | Örnek ürün | Alınan | Alınmayan ve neden | Dayanak |
|---|---|---|---|---|
| **Kabuk ve sol menü** | Linear | 240 px kenar çubuğu, gömülü içerik paneli (8 px boşluk, 12 px köşe), başta avatar+ad+ok hesap menüsü, sağda zil ve kalem; tek yüzen yüzey | lavanta vurgu (marka); 4 px köşe; yalnız koyu tema (portal gündüz telefonda) | ADR-0006:18, ADR-0013, ADR-0016 madde 1 ve 4; DESIGN.md:226-233, 325 |
| **Sayfa başı** | Linear (genel liste ekranları); Takvim için ürün adı yok | 44 px başlık satırı, en çok bir ana eylem, ikinci eylem ⋯ | Takvim araç satırı kararı ürün adsız (ADR-0043 madde 2) | ADR-0013; ADR-0031 madde 4; ADR-0043 madde 2; DESIGN.md:325 |
| **Liste** | Linear | kutusuz, yoğun, sakin satır; 500/600 ağırlık; hover anında gelir, 150 ms söner | 56–80 px pazarlama başlıkları; 450 ağırlık; 15 px gövde; liste başlığı 13/500 (bizde 14/500) | ADR-0012 madde 7-8 ve alternatifler; ADR-0031 madde 3; DESIGN.md:226-233 |
| **Kayıt açılışı: kuyruk ekranları** (Onaylar, Personel, Sıra) | Linear Inbox | solda ~400 px liste, sağda kayıt, liste kaybolmaz; kaynak ekranda açılış | Gelen kutusu=bildirim katmak; ⌘K merkezli kullanım | ADR-0024 madde 1, 8, ADR-0029 madde 2; ADR-0004 madde 5 (⌘K dışı); DESIGN.md:234, 539 |
| **Kayıt açılışı: liste ve kayıt ekranları** (Görevler, Duyurular) | Linear issue sayfası ("3 / 25", ‹ liste) kayıtlı; Notion açılış biçimi seçimi reddedildi | tam sayfa kayıt, kaynak menü altında, önceki/sonraki | Notion'un "kullanıcı seçer" ayarı | gezinme-modeli §1 (onaylı); ADR-0029 madde 2 ve Alternatives; DESIGN.md:543. E4 grilling beklemede (karar yok: ürün adı Görevler için `e4-gorevler/sozlesme.md`'de T) |
| **Kayıt açılışı: Takvim** | **Karar yok** (ürün adı yazılı değil) | tam sayfa kayıt, "‹ Takvim", gün paneli ve seçili gün korunur (davranış kararı) | Peek, olay kartı telefonda | ADR-0042 madde 7 (ürün adsız). Aday (T): Google Takvim "olaya basınca yerinde kart", Notion Calendar (`karar-oturumu:30-31`, `takvim-uyum:17`); bu davranış reddedildi (Peek kalktı) |
| **Kayıt açılışı: telefon** | Linear mobil uygulama | liste → sağdan gelen ayrıntı tam sayfa, alt sekmeler | masaüstü bölme/Peek | ADR-0006:18 ("mobil uygulama"); ADR-0009; ADR-0029 madde 2; DESIGN.md:234 |
| **Kuyruk: Onaylar** | Linear Triage (kabul/ret) + Inbox | kayıtta Kabul et/Reddet çubuğu, kuyruk bölmesi | ⌘K; bildirimi kuyruğa katmak | ADR-0006:18; ADR-0024; ADR-0038 |
| **Kuyruk: Gelen kutusu (Ar.Gör)** | Linear Inbox (bildirim → kaydın kendisi) | bildirimden doğrudan kayda; odak kartı | Bildirimleri kutuya katmak ertelendi | ADR-0006:18 madde 4; ADR-0016 madde 6 + Alternatives; DESIGN.md:417 |
| **Takvim: yönetici dağıtım panosu** | Deputy, When I Work, Planning Center Matrix (ADR-0039 bağlamı; hangisi çıta: karar yok) | kişi × gün çizelgesi, hafta varsayılan, boş hücre müsait, panodan atama, "kim uygun" paneli (Deputy) | olay odaklı ajanda (Google Takvim: boş kişiyi göstermez); When I Work'ün eşit gün genişliği (kesilen adlar); Planning Center Matrix sınav × yer ekseni (yanlışlandı) | ADR-0039 madde 1, ADR-0042, ADR-0043 madde (alternatif); `e5-takvim/sozlesme.md:20,41,131` |
| **Takvim: Ar.Gör çizelgesi** (Benim / Kişi) | **Karar yok** (ürün adı yok) | olay odaklı `MonthGrid`, varsayılan Hafta, "Tüm gün" satırı, 08–20 ızgara, telefonda gün şeridi | gün gün liste (kapandı) | ADR-0042 madde 8, 9; ADR-0039 madde 2. Aday (T): Planning Center My Schedule (`gezinme-modeli.md:15`, eski model); Google Takvim hafta (`e5-takvim:120`) |
| **Takvim: seçili gün, ızgara çizgisi** | Notion Calendar + Linear Cycles + Google Calendar (sözleşmede, ADR'de adsız) | seçili gün başlıkta dolu rozet, sütun boyanmaz, hafta sonu ayrı zemin yok, çizgi hiç kaybolmaz | | ADR-0043 madde 1-3; `takvim-uyum/sozlesme.md:17-18` |
| **Görev penceresi ve formlar** | Linear "New issue" (görev penceresi) | büyük başlık, açıklama, özellik düğmeleri, "Bir tane daha", ana düğme | form alanı, tarih/liste seçici: **karar yok** (iPhone'da dokunarak karar, `ui-sdk:136`); "kim uygun": Deputy "Find replacement" `e5-takvim:131` (T, karar değil) | ADR-0016 madde 5; DESIGN.md:483 |
| **Renk** | Linear (yüzey basamakları, koyu tema); Takvim iş türü renkleri ürün adsız | tek vurgu (kendi camgöbeği), 1 px kıl çizgisi, koyu basamaklar | lavanta; ton 250 gri (Linear'ın tonu kendi vurgusundan) | ADR-0006:18, ADR-0018, ADR-0031 madde 5; ADR-0042 (iş türü renkleri: kayıt yok ürün) |
| **Tipografi** | Linear (Inter) | Inter 400/500/600, üç koyuluk basamağı | 450 ağırlık; 15 px gövde; Linear'ın 13/500 bölüm etiketi | ADR-0012; DESIGN.md:233, 293-295, 313 |
| **Hareket** | Linear ölçümü + Emil Kowalski ilkeleri (skill) | Peek, menü, önizleme kartı, takvim kartı masaüstünde animasyonsuz; hover anında; çıkış girişten hızlı | Linear süre token'ları (100/250/350 ms) olduğu gibi | ADR-0011, ADR-0012 madde 7-8, ADR-0013 madde 5; DESIGN.md:378 |
| **Sıra / puan adaleti (alan modeli)** | Planning Center, Tes Timetable cover, PagerDuty Fairness, akademik iş yükü modelleri | alan modeli (nöbet, adalet, kim sırada) | kupa, madalya, "lider" dili | ADR-0006:18 (güncelleme); ADR-0023; DESIGN.md:224 |
| **Bildirim kanalı** (e-posta, WhatsApp) | Linear/Slack (mesaj doğrudan kayda) | taskMailLink gibi tek tıkla kayda | | `whatsapp-bildirim/sozlesme.md:32` (Ö); karar yok |
| **Hız (anında his)** | Linear (eşitleme motoru) | — (TanStack Query; motor yok) | sync engine (Zero, ElectricSQL) | ADR-0037 |
| **Triage / geri bildirim işi** (süreç, UI değil) | Linear Triage kutusu | tek sahip, tek durum | | `sinan-gorusmesi/sozlesme.md:43` (Ö) |

### "Karar yok" kalanlar (ürün sahibine açık)
1. Kayıt açılışı, liste ekranları (Görevler, Duyurular): ürün adı (E4 grilling beklemede).
2. Kayıt açılışı, Takvim: çıta ürünü (davranış kararı var, ürün adı yok).
3. Takvim, Ar.Gör çizelgesi: çıta ürünü.
4. Takvim yönetici panosu: hangi ürün asıl çıta (Deputy / When I Work / Planning Center).
5. Formlar: alan, tarih/liste seçici (masaüstü ve telefon).
6. Takvim iş türü renkleri ve takvim hareketi: çıta adı yok (`DESIGN.md:378` Linear'a bağlıyor, AGENTS.md karşıt).
7. Bildirim kanalı UI'ı (zil paneli): Linear Inbox'tan ne alındığı.
8. Notion: hiçbir alanda yürürlükte kayıt yok.

---

## 4. Tablo kabul edilirse değişecek satırlar (metin yazılmadı)

### PRODUCT.md
| Satır | Bugünkü metin (özet) | Neden değişir |
|---|---|---|
| `PRODUCT.md:80` | "Gezinme yönü bağlayıcı: bağlantılı içerik + yerinde önizleme (Linear'ın Peek kalıbı), role göre (ADR-0004 madde 5; tek tasarım referansı Linear, ADR-0006 madde 6)" | C1 (tek referans), C3/C4 (Peek kalkıyor, Takvim'de kalktı; ADR-0004 madde 5 değişti). "Bağlayıcı" olan şey ürün adı değil, davranış kuralıdır (kaynak ekranda açılış, ADR-0029) |

### DESIGN.md
| Satır | Bugünkü metin (özet) | Neden değişir |
|---|---|---|
| `DESIGN.md:224` | "Görünüş ve etkileşimin çıtası: Linear ... Alan modelinin çıtası nöbet ve dağıtım ürünleridir (Planning Center, PagerDuty) ... Linear'ın sistemi alınır, markası alınmaz:" | C1: tek başlık; bölüm "alan başına referans" tablosuna döner, Linear satırı kabuk/görünüşe daralır |
| `DESIGN.md:226-234` (tablo "Linear'dan alınan / Bizde / Almadığımız") | Linear sütunlu tek tablo; son satır "Kalıplar: Inbox, Triage, kuyruk, mobil uygulama" | C2, C7: son satır kuyruk ve telefona ayrılır; tablo yapısı (alınan / alınmayan) yeni tabloya taşınır |
| `DESIGN.md:233,293,295` | Inter "Linear'ın belgelenmiş yedek yüzü", "Linear tek referans seçilince ... Inter alındı" | C1: gerekçe "tek referans" diyor |
| `DESIGN.md:303,313,336,347` | "Linear önizleme başlığı", "Linear ölçümü", "(Linear ölçümü, ADR-...)" | Tek referans anlatımı değil; kabuk/görünüş satırı ise kalır; yalnız Takvim'e uygulanan yerler kontrol edilir |
| `DESIGN.md:378` | "Masaüstü Peek, açılır menü, önizleme kartı ve takvim kartı animasyonsuz ... (Linear ölçümü ...)" | C5: Takvim kartı için çıta AGENTS.md'de "Linear değil"; Peek C4 |
| `DESIGN.md:386` | Tema: koyu basamaklar Linear'dan | C1 satır kapsamı (renk satırı olarak kalabilir) |
| `DESIGN.md:405-407` | "Peek card / Peek panel ... adlı istisna" | C4: PRODUCT.md ile hizalama |
| `DESIGN.md:495` | Başlık "(ADR-0004 madde 5)" | C3, C8: madde Notion kökenli ve değişti; atıf ADR-0029'a |
| `DESIGN.md` genel | Notion 0 anılma | C3: yeni tabloda Notion satırı ya da "alınmaz" notu |
| (yeni) | — | Alan başına referans bölümü eklenir (`amac-ve-yol/sozlesme.md:78`) |

### AGENTS.md
| Satır | Bugünkü metin (özet) | Neden değişir |
|---|---|---|
| `AGENTS.md:85` | "Linear görünüş ve kabukta örnektir (ADR-0006 madde 6): her ad/kayıt tıklanabilir, yalnız görme yetkisi olan veri gösterilir. Kayıt açılışında ve Takvim'de örnek değildir: kayıtlarımız birkaç satırlık, Takvim'in Linear'da karşılığı yok." | C1, C2: Kuyruk bölmesi (ADR-0024) Linear Inbox'tan; cümle kuyruk ve liste/Takvim kayıt açılışını ayırmalı; "her ad/kayıt tıklanabilir" aslında ADR-0004 madde 5 (Notion kökenli); ADR atfı madde 6 "tek referans" diyor |

### ADR ve diğer belgeler (not; karar tablodan sonra)
| Dosya | Neden |
|---|---|
| `ADR-0006:18` (madde 6) | "Tek tasarım referansı" cümlesi yeni karar kaydıyla "Değişti" işaretlenmeli (C1, C8) |
| `ADR-0004:3` Status | madde 5 satırı ADR-0029 ile zaten işaretli; Notion maddesinin son durumu tek satırda yazılmalı (C3) |
| `degismezler.md:71` (G2) | Fatih sütunu boş; yeni tablo bu satırı kapatır |
| `gezinme-modeli.md:13-15, §1` | Peek kalkar / Takvim "gün gün" eski (C4, C6) |
| `docs/INDEX.md:94,99,100` | ADR-0006 etiketi "Linear tek referans" (C1) |

---

## 5. Kaynak notları
- Satır numaraları 2026-12-09 çalışma ağacından alındı; `ADR-0029` bağlam satırı ve madde 9 ile `ADR-0042` maddeleri madde numarasıyla verildi (dosyada uzun satır).
- `awesome-design-md` kaynağı (linear.app DESIGN.md, commit `fcc7028`) ve `docs/design/linear-referans/README.md` bu envanterde açılmadı.
- Ürünlerin kendi davranışına dair iddialar belgelerdeki "bildiğim" ifadeleriyle aynı güvendedir; ben yeniden doğrulamadım.
