# Kalıp kataloğu — taslak

Tarih: 2026-12-06 · Sözleşme: [sozlesme.md](sozlesme.md) v3 K2 ve §7.4 · Dayanak: [mutabakat.md](mutabakat.md), [envanter.md](envanter.md) · Çıta: GOV.UK Design System kalıp sayfası ("ne zaman kullanılır / kullanılmaz"), Polaris niyet → kalıp eşlemesi.

**Okuma kuralı.**
- Yeni bir ekran işi önce burada niyetini bulur ve satırdaki parçayı kullanır.
- Parça yoksa ya da yetmiyorsa iş durur; yeni kalıp yalnız ADR ile ve "var olan neden yetmiyor" gerekçesiyle eklenir.
- Kalıbın görünüşüne `impeccable` yalnız katalogda karşılığı yoksa karar verir (ADR-0027 daraltması, sözleşme karar 2).

**Sütunlar.**
- "Bugün" kodda ölçülen durumdur (envanter ve `rg`).
- "Olması gereken" kayıtlı kararlara göredir. **[karar N]** sözleşme §9'daki bekleyen Fatih kararını gösterir.
- "Parça sayısı" aynı niyeti bugün kaç ayrı parçanın ya da biçimin taşıdığını verir (envanter); hedef 1'dir.

## 1. Liste ve kayıt (kaydı listeden açmak)

Kullanıcının işi: listedeki bir şeyi seçip bütün kaydını görmek, gerekirse orada iş bitirmek. Masaüstünde kabı kaynak ekranın tipi seçer (ADR-0029 m2). Telefonda her tip "liste → tam sayfa kayıt → geri" olur (gezinme-modeli §3.3).

| Niyet | Ekran tipi | Kalıp | Parça (dosya) | Kullanan: bugün | Kullanan: olması gereken | Ne zaman kullanılmaz | Kaynak karar | Tek parça mı (envanter) |
|---|---|---|---|---|---|---|---|---|
| Karar bekleyen işleri tek tek bitirmek | Kuyruk | **Kuyruk bölmesi**: solda 400 px liste, sağda seçili kayıt, liste kaybolmaz | `QueueLayout` (`design-system/queue-layout.tsx`), eşik `useQueueSplit` (`use-desktop-pointer.ts`), adres `entity/queue-address.ts` | Onaylar | Onaylar; Gelen kutusu kendi işinde (gezinme-modeli §5) | 1280 px altı ve dokunmatik (tam sayfaya düşer); karar beklemeyen gezinme listesi | ADR-0024 m1, m8 | Masaüstünde aynı niyeti 4 kap taşıyor: kuyruk, yan kap, Peek, tam sayfa. Hedef 1 |
| Bir kişiyi bulup bütün kaydını incelemek | Rehber | **Kuyruk bölmesi** (aynı parça): solda kişiler, sağda kişi kaydı; seçim adres yolunda | `QueueLayout` | Personel | Personel; Görevlendirme sırası **[karar 3]** | Ar.Gör'de (liste çizilmez, kayıt tam sayfa, ADR-0028 m4) | ADR-0028 m5 | (yukarıdaki satırla aynı) |
| "Sıradaki kim?" tablosundan bir kişiye bakmak | Sıra | **Yan kap**: liste daralır, kayıt 420 + 32 px yanında | `RecordContainer mode="side"` + `RecordNavigation` (`entity/record-navigation.tsx:88`) | Görevlendirme sırası (6 örnek); satır 61 px iki satıra düşüyor | **[karar 3]**: önerilen kuyruk bölmesi, solda dar `PointRow`; kabul edilirse yan kap silinir | — (yalnız Sıra'da var) | ADR-0029 m2 (Sıra satırı) | Ayrı parça kipi. Hata: Temsilci yan kaptan kişiye basınca `/people/<id>`'ye geçiyor, menü değişiyor |
| Takvimden ya da gelen kutusundan bir kaydı yerinde açmak | Takvim, Gelen kutusu (geçici) | **Peek**: 420 px yüzen panel, liste daralmaz, gölge | `RecordContainer mode="panel"` (`record-navigation.tsx:101`) | Gelen kutusu, Takvim, Duyurular (masaüstü) | Gelen kutusu ve Takvim, kendi ekran işlerine kadar (E5, gelen kutusu kuyruğu); Görevler E4'e kadar **[karar 4]** | Kuyruk, Rehber, Sıra; Duyurular (ADR-0029 m2 tam sayfa der) | ADR-0029 m9; ADR-0017 m2 | Duyurular'daki Peek ADR-0029 tablosuna uymuyor; envanter bunu sayamadı çünkü DESIGN.md:369 "E4'e kadar" diyor |
| Süzülmüş listede kayıtları sırayla gezmek | Liste ve kayıt sayfası | **Tam sayfa kayıt**: kaynak ekranın menüsü altında, "‹ liste"; ileride "3 / 25" | `RecordContainer mode="page"` (`record-container.tsx`), `RecordNavigation` | Görevler (masaüstü dahil), telefonda bütün ekranlar, eşik altı, kaynaksız açılış | Telefon ve eşik altı her ekranda; Görevler E4'ten sonra **[karar 4]**; Duyurular; Ayarlar, Hesap | Masaüstünde Kuyruk, Rehber ve Takvim kaynaklı açılış | ADR-0029 m2, m4; gezinme-modeli §1 | Tek parça, 30 örnek |
| Kayıttan başka bir kayda geçmek (kişi, görev, sınav) | Her kap | **Kayıt yığını**: yeni kayıt aynı kapta, "‹ önceki kaydın adı"; Esc ve kapat bir basamak geri; "Kendi ekranında aç" | `RecordStackStep` (`entity/record-stack-step.tsx`), `entity/record-stack.ts` | Onaylar, Personel, Gelen kutusu, Takvim (envanter "ic-kayit") | Her kayıt kabı | Pencere içinden (pencere kayıt açmaz; açarsa kapanır, ADR-0029 m2 son satırı) | ADR-0029 m3–4 | Tek parça. İstisna: Sıra yan kabı kişide yığılmıyor, sayfa değiştiriyor (yukarıdaki hata) |

## 2. Satır ve seçim

| Niyet | Ekran tipi | Kalıp | Parça (dosya) | Kullanan: bugün | Kullanan: olması gereken | Ne zaman kullanılmaz | Kaynak karar | Tek parça mı (envanter) |
|---|---|---|---|---|---|---|---|---|
| Bir kaydı listede tanımak ve açmak | Hepsi | **Liste satırı**: başlık, meta, sağda tek değer; masaüstü 44 px tek satır, telefon iki satır ≥ 56 px; kutusuz, kıl çizgi | `Row` (`design-system/row.tsx`) | Gelen kutusu, Görevler, Onaylar, Personel, Duyurular, Baremler, Telafi, Veri Aktarımı, Raporlar | Aynı | Karşılaştırılan sayı sütunlarında (→ sıra satırı); kayıt içindeki özellikler (→ `RecordGrid`) | ADR-0017 m1, DESIGN.md:290–292 | Tek parça, 3 masaüstü biçimi: 44 px tek satır; 400 px kuyrukta 61 px iki satır; telefonda 75/97/99 px. Kuyruk satırının yüksekliği açık karar (mutabakat #30) |
| Kişileri eşit paya göre karşılaştırmak | Sıra | **Sıra satırı** (adlı istisna): sıra, ad, puan, sapma, görev, son görev; tabular, sağa yaslı | `PointRow` (`design-system/point-row.tsx`) | Görevlendirme sırası, Gelen kutusu (yönetici, ilk 5) | Aynı; kuyruk bölmesinin solunda dar biçim **[karar 3]** | Sayı karşılaştırması olmayan her liste | DESIGN.md:291 (E2 istisnası), :429–431; ADR-0023 | Ayrı parça (bilerek). Masaüstü 39 px (DESIGN.md 40/44 der), 1280 yan kapta 61 px |
| Hangi satırın üzerinde ya da seçili olduğumu görmek | Hepsi | **Üzerine gelme ve seçili zemin**: `surface-hover` anında gelir, 150 ms'de söner; seçili `surface-selected`; 8 px köşe; satırın tamamı | `Row` (bugün: üzerine gelme `row.tsx:106` bağlantıda, seçili `:150` `line-box`'ta); `PointRow` (seçili bağlantıda) | Bütün listeler | Zemin tek öğede, satırın tamamında (`line-box`) | Telefon (üzerine gelme yok) | ADR-0012 m8; DESIGN.md:304 (seçili için eski, mutabakat #45) | Üzerine gelmede 3 genişlik: %102 (çoğu), Personel %93, Onaylar %68. Seçili zemini 2 farklı öğe taşıyor, ikisi de tam satır |
| Bir kaydın sahibine ya da ilgili kayda gitmek | Hepsi | **Bağlantılı ad**: ink, alt çizgi yalnız üzerine gelince; yetki yoksa düz metin | `EntityLink` (`entity/entity-link.tsx`), adres `lib/record-links.ts` | Her yerde | Aynı; her geçiş tek gezinme parçasından | Görme yetkisi olmayan kayıt (düz metin) | ADR-0004 m5, ADR-0029 m8 | Tek parça |

## 3. Baş satırları

| Niyet | Ekran tipi | Kalıp | Parça (dosya) | Kullanan: bugün | Kullanan: olması gereken | Ne zaman kullanılmaz | Kaynak karar | Tek parça mı (envanter) |
|---|---|---|---|---|---|---|---|---|
| Nerede olduğumu bilmek ve ekranın ana işini başlatmak | Hepsi | **Sayfa başı**: 44 px yapışkan satır; solda başlık (masaüstü `list-title`, telefonda üst çubuk 17/600); sağda en fazla bir ana eylem | `PageHeader` (`design-system/page-header.tsx`) | 14 ekran + `not-found`, `route-error`, `more-list` | Aynı | Kayıt sayfası (kayıt başı kullanılır) | ADR-0013 m3–4; DESIGN.md:265 ve :289 eski (mutabakat #23, #38) | Tek parça. Sapma: Takvim'de iki eylem **[mutabakat #38]** |
| Açık kaydın ne olduğunu ve nereden geldiğimi bilmek, geri dönmek | Her kayıt kabı | **Kayıt başı**: "‹ kaynağın adı" kendi satırında, başlığın üstünde; `focus-title` (en fazla 3 satır); sağda düzenle + "•••" (silme menüde) | `BackLink`, `RecordActions`, `RecordMenu` (`record-container.tsx`); ekrana dönüş `ScreenReturn` (`record-navigation.tsx`) | Bütün kaplar, Hesap, Personel kayıt sayfası, Takvim (`ScreenReturn`) | Aynı | Liste ekranının başı (sayfa başı kullanılır) | ADR-0017 m3, ADR-0028 m3, ADR-0029 m3–4 | Tek parça, 5 yerde (Peek başı, sayfa başı, yığın başı, ekran dönüşü, telefon üst çubuğu); görünüş aynı. İçerik hataları: Hesap'ta her zaman "‹ Gelen kutusu" (doğrulanmadı); Sıra → Personel |
| Bir ekranı ya da kaydı anlamlı parçalara bölmek | Hepsi | **Bölüm başı**: `section-label` 13/600 `ink-muted`, cümle düzeni, çizgisiz; altında 8 px; kesilmiş listede "Tümü (N)" etiket satırının sağında | `SectionLabel` (`design-system/section-label.tsx`); `RelatedTasks` kendi baş satırını çiziyor (`related-tasks.tsx`) | 18 dosya (`rg`) | Aynı; `RelatedTasks` başı `SectionLabel`'e iner | Sayfa başlığı yerine; büyük başlık olarak | ADR-0012 m4; gezinme-modeli §3.1 | 1 parça, 2 biçim: alt boşluk 8 ya da 0. "Tümü (N)"nin yeri belgeler arasında çelişiyor (mutabakat #72) |
| Bekleyen en acil işi tek bakışta görüp yanıtlamak | Gelen kutusu (Ar.Gör) | **Odak kartı**: `accent-soft` zemin, 12 px köşe; başlık, tarih, Kabul et / Reddet; yoksa tek satır | `FocusCard` (`design-system/focus-card.tsx`) | Gelen kutusu (Ar.Gör ve yönetici) | Aynı | Başka ekran (ekranda tek odak; kart içinde kart yok) | ADR-0006 m4, m8 | Tek parça |

## 4. Yüzen ve açılan katmanlar

| Niyet | Ekran tipi | Kalıp | Parça (dosya) | Kullanan: bugün | Kullanan: olması gereken | Ne zaman kullanılmaz | Kaynak karar | Tek parça mı (envanter) |
|---|---|---|---|---|---|---|---|---|
| Küçük bir kararı vermek (gerekçe, silme onayı, filtre, form) | Pencere | **Pencere**: masaüstünde ortada 480 px, perdeli; telefonda alttan sayfa (başlık, içerik, alt bölüm); 240/180 ms | `DecisionDialog` (`design-system/decision-dialog.tsx`, Radix) | 21 dosya; Hesap menüsünün telefon biçimi ve şifre (`portal-toolbar.tsx:171`, `:197`) | Aynı | Kayıt göstermek için (pencere kayıt açmaz, ADR-0029 m2); sık açılan menü (→ açılır menü) | ADR-0009 m4, ADR-0016 m1 | Belirsiz. Görev penceresi kendi Radix pencereli (`task-compose.tsx:4`); ADR-0016 m5'in "New issue" düzeni gerekçe olabilir. Envanter ölçmedi |
| Yeni görev oluşturmak ya da bildirmek | Pencere | **Görev penceresi**: "Bölüm › Yeni görev", başlık alanı, özellik düğmeleri, ekranın üstüne sabit; kişi listesi sıraya göre | `task-compose.tsx` (`features/tasks`), seçiciler `PropertySelect` (`design-system/property-select.tsx`) | Kalem, Görevler | Aynı; E6'da "kim uygun" sütunları | Başka form (→ pencere) | ADR-0016 m5, ADR-0021 m1–5 | Ayrı parça (bilerek mi? ADR yok) |
| Telefonda seçmek ya da kısa bir şey yapmak | Pencere (telefon) | **Alttan sayfa**: üst köşe 12 px, kenardan kenara, perde | `DecisionDialog` telefon biçimi; `RecordContainer mode="sheet"` (`@ui-sdk/react/drawer`, `record-container.tsx:9`); `PropertySelect` (`presentation="auto"`) | Pencereler, Hesap menüsü, açılır seçimler; Takvim olay kartı (telefonda) | Pencereler ve seçimler; Takvim istisna (ADR-0029 m9) | Kayıt göstermek (gezinme-modeli §3.3: telefonda kayıt tam sayfa) | ADR-0009 m2, m4; ADR-0021 m4 | **3 parça** (Radix pencere, ui-sdk Drawer, ui-sdk Select). DESIGN.md:373 hâlâ `vaul` diyor; `vaul` kullanılmıyor |
| Bir adın arkasında ne olduğuna yerinden bakmak | Hepsi (masaüstü, ince imleç) | **Önizleme kartı**: 400 ms üzerine gelme, tetikleyiciden açılır, animasyonsuz, seviye 2 gölge; odak karta geçmez | `HoverPreview` (`design-system/hover-preview.tsx` → `ui/hover-card`, Radix) | `EntityLink` üzerinden her yerde | Aynı | Telefon (üzerine gelme yok); tam bilgi (→ kayıt) | ADR-0004 m5, ADR-0012 m7; DESIGN.md:372 | Tek parça. Genişlik 280 px, DESIGN.md 360 der (mutabakat #59); ui-sdk'ya geçmedi |
| Takvimdeki bir olayın özetini görüp kayda geçmek | Takvim | **Olay kartı**: bloğa tıklayınca 360 px kart, "Aç" kaydı Takvim'in kabında açar | `MonthGrid` kart yuvası (`design-system/month-grid.tsx`) + içerik `event-card.tsx` (`features/calendar`) | Takvim (masaüstü kart, telefon alttan sayfa) | Aynı, E5'e kadar; E5'te "tıkta kayıt" (gezinme-modeli §5) | Takvim dışı | ADR-0017 m4, ADR-0029 m9 | Önizleme kartıyla iki ayrı açılır kart (biri üzerine gelince, biri tıklayınca). Envanter bunu "Peek beklenir" diye uymayan saydı; ADR-0017 m4'e göre uyuyor |
| Satırdaki ikincil işlemleri bulmak | Hepsi | **Açılır menü** "⋯": satır sonunda tek; tehlikeli öğe en sonda | `Menu` (`design-system/menu.tsx`, ui-sdk) | Personel, Sıra, gözetmen işlemleri, hesap menüsü (masaüstü) | Aynı | Ana eylem (→ sayfa başı); geri alınamaz onay (→ pencere) | ADR-0013 m5; DESIGN.md:356, :443 | Tek parça |

## 5. Durumlar

| Niyet | Ekran tipi | Kalıp | Parça (dosya) | Kullanan: bugün | Kullanan: olması gereken | Ne zaman kullanılmaz | Kaynak karar | Tek parça mı (envanter) |
|---|---|---|---|---|---|---|---|---|
| Burada henüz bir şey olmadığını ve ne yapılacağını öğrenmek | Hepsi | **Boş durum**: tek satır, `meta`, ne olduğunu söyler; kutu ve görsel yok | `EmptyLine` (`design-system/empty-line.tsx`) | 13 dosya | Aynı | Odak kartının boş hâli (kendi satırı, DESIGN.md:382); hata (→ hata bloğu) | DESIGN.md:382 (tek örnek); genel kural yok (mutabakat U17) | Envanter ölçmedi. `rg`: tek parça |
| Açılan kaydın bulunamadığını öğrenmek | Her kayıt kabı | **Bulunamadı**: kap "bulunamadı" der, geri yolu seçime iner | `RecordMissing` (`design-system/record-missing.tsx`) | Görev, sınav, duyuru kaydı, `entity-records.tsx` | Aynı | Yetkisiz (bağlantı zaten çizilmez) | ADR-0029 m6, ADR-0024 m5 | Tek parça |
| Yüklenirken ekranın şeklini görmek; hata olunca ne yapacağımı bilmek | Hepsi | **İskelet ve hata bloğu**: içeriğin şeklinde iskelet, başlık veriden önce; hata ne olduğunu ve ne yapılacağını söyler | `ListSkeleton`, `RecordSkeleton` (`skeletons.tsx`), `ErrorBlock` (`error-block.tsx`) | 12 / 8 / 19 dosya | Aynı | — | ADR-0006 m3; DESIGN.md:486, :497 | Tek parça (her biri) |
| Bir işin hangi durumda olduğunu bilmek | Hepsi | **Durum**: bekleyen durum kutulu etiket, biten durum renkli metin; en fazla iki kutu | `Status`, `StatusTag`, `StatusText` (`design-system/status.tsx`) | Satırlar, kayıtlar, olay kartı | Aynı | Renk tek başına anlam taşımaz | ADR-0006 m8 | Tek parça |

## 6. Kayıt gövdesi (katalogda parça, kalıp değil)

Kalıp sayısını küçük tutmak için bunlar kayıt kalıbının parçaları olarak yazıldı:
- `RecordGrid`: tek özellik ızgarası (ADR-0017 m3).
- `PersonRecord`: kişi kaydı bölümleri (ADR-0028 m6).
- `RelatedTasks`: ilişkili görevler, "Tümü (N)" yerinde (gezinme-modeli §3.1).
- `ActionBar`: Triage ve karar çubuğu, kabın altında yapışkan (ADR-0024 m7).
- `Field`: form alanı.
- `SegmentedSwitch`: görünüm seçici.
- `MonthGrid`: ay ızgarası.

## Özet: niyet başına parça sayısı

| Kalıp | Bugün | Hedef | Fark nereden |
|---|---|---|---|
| Liste + kayıt (masaüstü) | 4 kap + olay kartı | 1 (kuyruk bölmesi) + 2 adlı istisna (Peek: Takvim/Gelen kutusu geçici; tam sayfa: Liste ve kayıt sayfası) | Sıra yan kabı **[karar 3]**, Görevler **[karar 4]**, Duyurular Peek'i |
| Liste satırı | 2 parça, 3 masaüstü biçimi | 2 parça (`PointRow` adlı istisna), 1 yükseklik kuralı | Kuyruk satırı 61 px (mutabakat #30) |
| Üzerine gelme / seçili zemin | 3 genişlik / 2 taşıyıcı | 1 | `row.tsx:106` ve `:150` |
| Kayıt başı ve geri | 1 parça, 5 yer | 1 | İçerik hataları |
| Sayfa başı | 1 | 1 | Takvim'in iki eylemi |
| Bölüm başı | 1 parça, 2 biçim | 1 | `related-tasks.tsx` |
| Pencere | 2 (görev penceresi ayrı) | 1 ya da adlı istisna | ADR yok |
| Alttan sayfa | 3 parça | 1 davranış (3 içerik) | Radix ve ui-sdk karışık |
| Açılır kart | 2 (önizleme kartı, olay kartı) | 2 (ayrı niyet), ortak yüzey `surface-float` | Kart genişlikleri 280 / 360 |
| Boş durum | 1 (ölçülmedi) | 1 | — |

## Dışarıda kalan

- Pencere, alttan sayfa, boş durum ve açılır kart envanterde ölçülmedi. Bu satırlardaki "tek parça mı" sütunu `rg` ile yazıldı, ekran görüntüsüyle doğrulanmadı. Üst seçenek: envanter betiğine bu dört kalıp eklenir (~30 dk). K3 kalıp testi de buna dayanır.
- Görev penceresinin kendi Radix pencereli olmasının bilinçli olup olmadığı belli değil (ADR-0016 m5'te gerekçe yok). Birleştirme önerisi Fatih'e götürülmeli.
- Ekran → kalıp → parça manifest testi (K3) yazılmadı; bu taslak onun girdisi.
- Kalıp sayısı 24 satır oldu; sözleşmedeki "≤ 10 kalıp" çıtası ancak kalıplar dört aileye toplanırsa tutar: liste ve kayıt, satır, baş, katman. Üst seçenek: DESIGN.md'ye girerken 10 kalıp + parça listesi biçimine indirmek.
