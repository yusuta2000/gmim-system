# Linear referans ölçümü (2026-12-03)

Tek tasarım referansımız Linear'dır (ADR-0006 madde 6). Bu klasör, Linear'ın gerçek uygulamasından ölçülen değerleri ve ekran görüntülerini tutar. Amaç, sonraki tasarım işlerinde aynı ölçümü tekrar yapmamak ve bizim ekranlarla karşılaştırmaktır.

## Nasıl ölçüldü

- **Kaynak:** Fatih'in Linear hesabı (boş çalışma alanı, Linear'ın kendi hoş geldin görevleri), Chrome, 1440 px pencere, açık tema. Linear'da hiçbir şey değiştirilmedi.
- **Alet:** tarayıcının hesapladığı stil (`getComputedStyle`). Sayfada her yazı öğesi için tarayıcının ekrana çizdiği gerçek değer okunur: boyut, ağırlık, satır yüksekliği, harf aralığı, renk. Token'lar sayfanın stil dosyalarından (`document.styleSheets`) okunur. Hareket, tıklama sırasında `document.getAnimations()` ve `transitionrun` olaylarıyla kaydedilir.
- **Tarif:** `explain-interface` skill'inin "read-the-system" tarifleri (`.claude/skills/explain-interface/read-the-system.md`). Bizim ekranlar aynı tariflerle ölçülür: `local-artifacts/olcum-araclari/arayuz-katman.mjs`.
- **Etiket:** aşağıdaki her değer **ölçülen**dir. "Tahmin" olan yerler ayrıca belirtilir.
- **Sınır:** boş çalışma alanı; kalabalık liste, koyu tema, telefon uygulaması (yerel uygulama, tarayıcıda açılmaz) ölçülmedi. Linear'ın pencere en dar ~500 px'e iniyor.

## Değerler

**Yazı tipi:** Inter Variable, tek dosya, 100–900 ağırlık. Yığın: "Inter Variable", "SF Pro Display", -apple-system…

**Boyut ölçeği (token):** 11 · 12 · 13 · 15 · 18 · 20 · 24 · 36 px (rem ile yazılmış).

**Ağırlık (token):** normal **450** · medium 500 · semibold 600 · bold 700. Linear'da "normal" 400 değil 450'dir.

| Yer | Boyut / ağırlık | Satır yüksekliği | Harf aralığı | Renk (LCH açıklık) |
|---|---|---|---|---|
| Kayıt başlığı | 24 / 600 | 32 px | −0.16 px | 9.8 |
| Kayıt gövde metni | 15 / 450 | 24 px | −0.1 px | 19.6 |
| Peek başlığı | 18 / 500 | | | |
| Liste satırı başlığı | 13 / 500 | | | 9.8 |
| Liste kimlik ve meta | 13 / 450 | | −0.26 px (≈ −0.02 em) | 39 |
| Özellik etiketi ("Properties") | 13 / 500 | | | 39 |
| Özellik değeri ("Todo") | 13 / 500 | | | 19.6 |
| Kenar çubuğu öğesi | 13 / 500 | | | 37.8 |
| Üst yol (breadcrumb) | 13 / 500 | | | 19.6 |

**Hiyerarşi kuralı (hesaplanan):** uygulama içi metnin çoğu 13 px. Ayrım boyutla değil, **açıklık basamağıyla** yapılıyor: birincil 9.8, ikincil 19.6, üçüncül ~38–39. Etiket ile değer aynı boyut ve ağırlıkta; yalnız açıklıkları farklı. Boyut yalnız başlıkta büyüyor (18 peek, 24 kayıt).

**Renk:** bütün nötrler LCH, ton 282, kroma 0–1.25. Yani neredeyse gri, çok hafif mavi.

**Satır:** liste satırı 44 px.

**Köşe:** 8 px baskın (65 kullanım), tam yuvarlak 9999 px (17). 3/4/5/10/12 px seyrek.

**Gölge:** neredeyse yok. Tek görülen: `lch(0 0 0 / 0.02) 0 3px 6px -2px, lch(0 0 0 / 0.04) 0 1px 1px`. Yüzeyler gölgeyle değil zemin tonuyla ayrılıyor.

**Hareket token'ları:** quick 100 ms · regular 250 ms · slow 350 ms · highlightFadeIn **0 ms** · highlightFadeOut **150 ms**. Penner eğri seti tanımlı (ease-out-quad … expo).

**Ölçülen hareket:**
- Renk, zemin, opaklık ve transform geçişleri: 150 ms `ease`. Sayfadaki geçişlerin büyük çoğunluğu bu.
- Hover vurgusu anında gelir, 100–150 ms'de söner.
- Listeden kayda geçiş: sayfa geçişi animasyonu **yok**.
- Peek (boşluk tuşu): açılış animasyonu **yok**, anında görünür.
- Yükseklik değişimi: 200 ms ease-out (tek yer).
- `transition: all` hiç yok; özellikler adıyla yazılmış.

**Dar pencere:** kimlik ve tarih sütunları gizleniyor; satır yapısı aynı kalıyor.

## Ekran görüntüleri

| Dosya | İçerik |
|---|---|
| `liste-1440.jpg` | Takım görev listesi |
| `kayit-1440.jpg` | Görev kaydı (başlık, gövde, sağda özellikler) |
| `peek-1440.jpg` | Listede boşluk tuşuyla açılan önizleme |
| `liste-dar.jpg` | ~500 px pencerede liste |
| `agent-1440.jpg` | Linear ajan ekranı (kenar çubuğu ve boş durum örneği) |

## Sayfa düzeni ve açılan katmanlar (ölçülen, 2026-12-03 ikinci tur)

**İskelet (1440 px):**
- Sayfa zemini koyu nötr (LCH L 94.4). Kenar çubuğu bu zeminin üstünde, kutusuz, 244 px; öğe yüksekliği 28 px, köşe 8 px.
- İçerik **içe gömülü bir panelde**: kenar çubuğunun sağında, üst/sağ/alt 8 px boşluk, köşe 12 px, 0.5 px kıl çizgisi, çok hafif gölge, zemin L 97.9.
- **Genel üst çubuk yok.** Her panelin kendi 44 px başlığı var: solda konum (ör. "Fatih27 › Issues", 13/500), sağda o sayfanın eylemleri (bildirim, "New issue").
- Liste sayfasında büyük sayfa başlığı yok; başlık konum satırındadır. Büyük başlık (24/600) yalnız kayıt sayfasında.
- Başlığın altında 44 px görünüm satırı: solda görünüm sekmeleri (Active / Backlog / All issues), sağda filtre, görünüm ayarı ve yan panel düğmeleri.
- Liste tam genişlik; grup başlığı ("Todo 4") hafif zeminli bant; satır 44 px; sağda kişi ve tarih.
- Kayıt sayfası: solda içerik sütunu (başlık x 316), sağda özellikler sütunu (x ~1000), üstte "1 / 4" ve aşağı/yukarı ile kayıtlar arası geçiş.

**Gelen kutusu:** iki sütun. Solda 400 px bildirim listesi, sağda ayrıntı. Seçim yokken sağda "No notification selected" boş durumu. Bildirime tıklayınca ayrıntı sağ bölmede **anında** yer değiştirir; seçili satır 8 px içerden yuvarlak zeminle işaretlenir.

**Açılan katmanlar:**

| Katman | Nereden | Nerede | Ölçü | Hareket |
|---|---|---|---|---|
| Komut menüsü (⌘K) | klavye | ortada, üstten ~90 px | 720 px genişlik, köşe 12 | 150 ms opaklık; **perde yok**, arka plan kararmaz |
| Sağ tık menüsü | satır | imlecin yanında, köken imleç | 180 px, öğe 32 px 13/400, köşe 12, katmanlı hafif gölge | **yok** (anında) |
| Filtre menüsü | görünüm satırındaki düğme | düğmenin altında, sağa hizalı | 191 px, en üstte arama alanı, köşe 12 | **yok** |
| Peek | satırda boşluk tuşu | sağda yüzen panel | 415 px | **yok** |
| Kayıt sayfası | satıra tıklama | panelin yerini alır | | **yok** |
| Gelen kutusu ayrıntısı | bildirime tıklama | sağ bölme | | **yok** |

Sağ tık menüsünde her eylemin yanında klavye kısayolu yazılı; "Delete" en altta, ayırıcıyla.

**Görüntüler:** `komut-menusu-1440.jpg`, `sag-tik-menusu-1440.jpg`, `filtre-1440.jpg`, `inbox-bos-1440.jpg`, `inbox-ayrinti-1440.jpg`. (Gelen kutusundaki hoş geldin bildirimi açıldı ve "okundu" oldu; başka değişiklik yapılmadı.)

## Taşınmayanlar

Linear'ın marka rengi (lavanta), lisanslı yazı tipi kesimleri ve logosu bize taşınmaz (ADR-0006 madde 6). Taşınan: ölçek, ağırlık, açıklık basamakları, köşe, gölgesizlik ve hareket kuralları.

## Koyu tema (2026-12-04, improve-ui renk turu)

- **Kaynak ve alet:** linear.app ana sayfasındaki uygulama kopyası (HTML ile çizilmiş, koyu), `getComputedStyle`; değerler sRGB → OKLCH çevrildi (hesaplanan). Gerçek uygulamanın koyu teması değil; Fatih'in oturumu gerekmeden ölçülebilen en yakın kaynak.
- **Katman sırası (OKLCH L):** çerçeve 0.144 · gömülü panel 0.177 · panel içi kart 0.172 · yüzen panel 0.204. Çerçeve en koyu, panel bir basamak açık, yüzen katman bir basamak daha açık.
- **Yüzen panel:** `rgba(255,255,255,.12)` kenar + `0 2px 32px rgba(0,0,0,.25)` gölge. Kenar çizgileri saydam beyaz %5–8; seçili gezinme öğesi beyaz %4.
- **Metin (L):** 0.978 · 0.874 · 0.649 · 0.509; ton 260 civarı, kroma ≤ 0.015.
- **Durum renkleri koyuda da renkli:** eklendi yeşil `oklch(0.637 0.175 147)`, silindi kırmızı `oklch(0.655 0.201 23)`.
- **Vurgu:** `#7170ff` (marka; taşınmaz).

## Yeni kayıt penceresi "New issue" (2026-12-04, improve-ui görev penceresi turu)

- **Kaynak ve alet:** Fatih'in Linear oturumu (Claude in Chrome), 1353×761 pencere, `getComputedStyle` + `getBoundingClientRect` + `document.getAnimations()`. Pencere açılıp boş hâlde Esc ile kapatıldı; kayıt açılmadı.
- **Pencere (ölçülen):** 750 × 262 px (boş hâlde), köşe 21 px, beyaz, gölge üç katman (`0 9px 48px /8%`, `0 6px 24px /10%`, `0 1px 1px /4%`). Ekranın üst üçte birinde, ortada değil (y = 99).
- **Baş satırı (ölçülen):** takım hapı "FAT" 24 px yüksek, 12/500, hap köşe, ikonlu; "›"; "New issue" 13/500. Sağda büyüt ve kapat 32×32.
- **Başlık (ölçülen):** 18/600, satır 28.8 px, renk `lch(10)`; yer tutucu `lch(66)`. Kutusuz, odakta çizgi yok (yalnız imleç).
- **Açıklama (ölçülen):** 15/450, satır 22.5 px, `lch(20)`; 76 px yer.
- **Özellik düğmeleri (ölçülen):** Backlog · Priority · Assignee · Labels · "…" tek satır. Her biri 24 px yüksek, 12/500, `lch(40)`, hap köşe (9999 px), 6–8 px yan dolgu, kenarı çizgi değil gölge (`0 0 0 0.5px /8.8%` + iki hafif gölge). Aralık 6 px. Boşken özelliğin **adını** gösterir (Priority, Assignee); "yok" demez. Az kullanılanlar "…" altında.
- **Kişi seçici (ölçülen):** düğmeye tıklayınca altında menü; en üstte arama kutusu "Assign to…" odakta, satırlar 32 px, ikon + ad + kısayol rakamı, seçili satırda ✓. Klavyeyle yazarak süzülür.
- **Alt satır (ölçülen):** solda ek dosya 28×28; sağda "Create more" anahtarı (küçük, ~20×12 px, tahmin) ve "Create issue" 28 px, 12/500, hap. Çizgi ya da ayrı zemin yok; alt satır içerikle aynı yüzeyde.
- **Hareket (ölçülen):** pencerenin açılışında 400 ms yaylı bir `linear(…)` eğrisi (Web Animations); düğme zemininde 150 ms `ease`.
- **Ölçülmeyen:** telefon uygulamasındaki yeni kayıt ekranı, hata durumu (başlık boşken düğme pasif kalıyor mu), koyu tema.

**Görüntüler:** `yeni-issue-1353.jpg`, `yeni-issue-kisi-secici-1353.jpg`.
