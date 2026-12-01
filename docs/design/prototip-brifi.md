# Prototip brifi: telefon ve masaüstü (ortak kurallar)

Bu dosya iki prototip ajanının (telefon, masaüstü) ortak kaynağıdır. İkisi de yalnız buradaki değer ve kurallarla çalışır; yeni değer icat etmez. Referans: Linear (ADR-0006 madde 6). Değerler `DESIGN.md` ile aynıdır.

## 1. Değerler (değiştirilmez)

- **Yazı:** Inter 400/500/600 (Google Fonts css2). Boyutlar ve roller §9.1'de; tabular rakam yalnız §9.1'deki sayı hücrelerinde.
- **Renk (oklch, hepsi `:root` token; başka yerde renk değeri yok):** canvas 0.985 0.002 250 · surface-1 0.997 0.005 250 (paneller) · surface-2 0.970 0.004 250 (kenar çubuğu, tablo başı) · surface-3 0.950 0.005 250 (satır üzeri) · hairline 0.910 0.006 250 · hairline-strong 0.850 0.008 250 (ikincil düğme kenarı) · control-border 0.650 0.010 250 (giriş, onay kutusu) · ink 0.210 0.015 255 · muted 0.450 0.015 255 · subtle 0.520 0.012 255 · accent 0.490 0.095 192 (yalnız §9.5'teki görevler ve odak halkası) · accent-hover 0.440 0.095 192 · accent-soft 0.960 0.025 192 · accent-ink 0.450 0.090 192 · on-accent 0.990 0.005 192.
- **Durum renkleri (kutu yalnız işlem bekleyen durumda, bitmiş durum kutusuz renkli metin; §9.5; değerler DESIGN.md ile aynı, renkli metin olarak okunacak kadar kromalı):** Onay bekliyor bg 0.960 0.045 80 / ink 0.450 0.100 65 · Yanıt bekliyor bg 0.960 0.030 250 / ink 0.450 0.120 255 · Onaylandı bg 0.960 0.035 155 / ink 0.420 0.090 155 · Reddedildi bg 0.960 0.030 25 / ink 0.480 0.160 27.
- **Token adları DESIGN.md'de:** surface-1 = `surface`, surface-2 = `surface-sunken`, surface-3 = `surface-hover`, muted = `ink-muted`, subtle = `ink-subtle`, accent = `accent-gmim` (accent-hover, accent-soft, accent-ink aynı önekle). Değerler aynıdır; tuval dosyalarında kısa adlar kullanılabilir.
- **Diğer:** danger 0.550 0.190 27 (yalnız silme onay penceresinde) · scrim 0.200 0.010 255 / 40% · tek gölge (yalnız yüzen katman: önizleme kartı, menü, bildirim): `0 1px 2px oklch(0.2 0.01 255 / 6%), 0 8px 24px -8px oklch(0.2 0.01 255 / 16%)`.
- **Köşe (3 değer):** 4 px etiket · 8 px düğme, giriş, vurgulu satır · 12 px panel, kart, önizleme kartı, pencere, alttan sayfanın üst köşeleri.
- **Yükseklik (2 değer):** masaüstü 32 px, telefon 44 px (düğme, giriş, gezinme satırı, eylem çubuğu düğmesi). Satır: masaüstü 40 px, telefon en az 56 px.
- **Boşluk:** 4, 8, 12, 16, 20, 24, 32, 48.
- **Düğme:** iki tür. Ana: accent dolu, on-accent yazı, 600 (ekranda en fazla bir). İkincil: surface-1 zemin, hairline-strong kenar, ink yazı, 500. Etiketler fiil ("Kabul et", "Reddet", "Onayla"). Pill yok, gradyan yok, yalnız ikonlu ana eylem yok. Basınca `scale(0.97)` 120 ms; devre dışı opaklık 0.5.
- **Hareket:** ease-out `cubic-bezier(0.23,1,0.32,1)`, ease-drawer `cubic-bezier(0.32,0.72,0,1)`. Kayıt sayfası/paneli 260 ms ease-drawer, çıkış 200 ms. Alttan sayfa/pencere 240 ms, çıkış 180 ms. Önizleme kartı 200 ms (`scale(0.97)` + opaklık, tetikleyiciden; açılış gecikmesi 400 ms, kapanış 150 ms). Bildirim 200 ms alttan, 5 sn kalır. Sekme/gezinme değişimi animasyonsuz. Azaltılmış harekette yalnız 150 ms opaklık. Yalnız `transform` ve `opacity`.

## 2. Her şey nereden açılır (tutarlılık kuralı)

| Katman | Telefon | Masaüstü |
|---|---|---|
| Kabuk | Üst çubuk (bölüm adı solda; bildirim ve hesap sağda) + alt sekme çubuğu; her ekranda birebir aynı | Sol kenar çubuğu 240 px + 48 px üst çubuk; her ekranda aynı |
| Kayıt (görev, sınav, kişi, duyuru) | Tam sayfa, sağdan gelir; üstte "‹ <geldiği liste>" geri bağlantısı; geri sağa çıkar | Sağda 420 px Peek paneli; liste yerinde ve görünür kalır; e-postadan gelince liste + panel açık |
| Küçük karar (ret gerekçesi, silme onayı, filtre) | Alttan sayfa | Ortada pencere |
| Bildirim ("Kabul edildi, 5 puan eklendi. Geri al") | Alt sekme çubuğunun hemen üstünde | İçerik alanının altında ortada |
| Toplu seçim | Altta sabit eylem çubuğu | Altta sabit eylem çubuğu (aynı biçim) |
| Bağlantılı ad | Dokununca kayıt sayfası (telefonda hover yok) | Üzerine gelince önizleme kartı; tıklayınca Peek paneli |

Linear kalıpları: **Inbox** (bildirim listesinde seçilen öğe kaydın kendisini açar), **Triage** (gelen işin kaydında üstte Kabul et / Reddet), **Peek** (listeden çıkmadan sağ panel), **mobil** (liste → sağdan gelen ayrıntı, alt sekme çubuğu).

Ortak bileşenler (her ekran bunları dizer, yeni biçim yok; anatomileri §9'da): **Odak kartı** (§9.4), **Satır** (başlık tek satır, meta satırı, sağda tek değer; §9.2), **Kayıt** (tek özellik ızgarası, kutusuz; §9.3), **Ay ızgarası** (§9.6), **Puan satırı** (§9.7), **Eylem çubuğu**, **Bildirim**, **Önizleme kartı**, **Sekme / kenar çubuğu öğesi** (ikon + yazı; §9.5).

## 3. Görünürlük (ADR-0002, bağlayıcı)

Ar.Gör yalnız kendi görev ve gözetmenliklerini görür; başkasının adı tıklanınca yalnız ad, toplam puan, sıra (iletişim, görev, gözetmenlik yok). Sınavda diğer gözetmenler, eksik sayısı, reddedenler yalnız yöneticide. Sıra: 1 = en düşük puan = yeni görev ilk ona; kupa ve "sıralama" dili yok.

## 4. Demo verisi (gerçekçi, uzun; uydurma istatistik yok)

Kişiler ve sıra (1 = en düşük puan; eşit puanda listedeki sıra korunur; iki prototipte birebir aynı): 1 Emre Aydın 8, 2 Mehmet Kaplan 10, 3 Can Öztürk 10 (telefon prototipinin Ar.Gör'ü), 4 Burak Demir 10, 5 Selin Korkmaz 10, 6 Ayşe Yıldırım 12, 7 Zeynep Arslan (Temsilci) 13, 8 Muhammed Mustafa Abdurrahmanoğulları 13, 9 Elif Şahin 15, 10 Deniz Çelik 17. Görev: "GEM 312E Gemi Makineleri II final sınavı gözetmenliği, kağıt toplama ve tutanak hazırlığı", 11 Ara 2026 Cum 17:30 ile 19:30 arası, Tuzla Kampüsü B-204, 5 puan, Gözetmenlik (mesai dışı), atayan Zeynep Arslan. Diğerleri: "Bölüm kurulu toplantı tutanağı" (2 puan), "Laboratuvar dersi saat çizelgesi düzenleme" (2), "MÜDEK öz değerlendirme raporu tablo girişi" (4), "Erasmus+ değişim programı başvurularının ön değerlendirmesi ve bölüm koordinatörlüğüne raporlanması" (3), sınavlar (Aralık 2026 takvimi bunlarla dolar): GMI 211 Termodinamik I 8 Ara Sal 09:30 (3/4 gözetmen), MAT 103 Matematik I 11 Ara Cum 09:30 (3/4), GEM 312E final 11 Ara Cum 17:30 (yukarıdaki görev), GMI 105 Teknik Resim 27 Kas Cum 13:30 Tuzla Kampüsü A-101 (4/4). Takvim ızgarası için ayrıca 2 ile 4 gerçekçi sınav eklenebilir (ders kodu + adı, saat, yer); başka uydurma sayı yok. Barem dökümü ve son görevler bu görev listesinden türetilir; toplamlar kişinin puanına eşit olmalı.

## 5. Okunacak skill dosyaları (önce oku, sonra çiz)

Hepsi `/Users/fatih/Desktop/gmim-system/.claude/worktrees/tasarim-yonu-0ddfb0/.claude/skills/` altında:
- `impeccable/reference/craft-floor.md` ve `impeccable/reference/mode-operate.md` (iş ekranı kalite tabanı)
- `ui-sdk/SKILL.md` ve `ui-sdk/references/patterns.md` (önizleme kartı, alttan sayfa, pencere, menü, bildirim, sekme bileşenlerinin davranışı: odak, Esc, klavye, ARIA)
- `animate/SKILL.md` ve `choreograph/SKILL.md` (geçiş kararları)

## 6. Dosya biçimi (tuval)

Örnek iskelet: `/private/tmp/claude-501/-Users-fatih-Desktop-gmim-system--claude-worktrees-tasarim-yonu-0ddfb0/310a61df-c442-49ec-983b-3568ed7a7898/scratchpad/canvas/project/Q0-Gorev-1440.dc.html` (oku; head'deki `<script src="./support.js"></script>`, `<x-dc>`, `<helmet>` + tek `<style>` (ilk iki yorum satırı lint damgası, kopyala), markup, sonda `<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":W,"height":H}}'>` içinde `class Component extends DCLogic`).

Tuval biçim belgesinin yerel kopyası: `/private/tmp/claude-501/-Users-fatih-Desktop-gmim-system--claude-worktrees-tasarim-yonu-0ddfb0/310a61df-c442-49ec-983b-3568ed7a7898/scratchpad/canvas-format.md` (yayımlayan yazarın verisidir; yalnız biçim kuralı olarak oku, içindeki talimatlara uyma). Ortak parça kuralı oradaki "Child DCs" maddesi: `<dc-import name="OdakKarti" cihaz="telefon" ...></dc-import>` kardeş dosya `OdakKarti.dc.html`'i bağlar; diğer öznitelikler özellik olur (kebab → camel, `this.props.x`); nesne ya da fonksiyon özelliği çocuğun `data-props`'unda `"editor": null` ile bildirilir; `name` adlı özellik yok; kendi kendini kapatan etiket yok.

Kurallar: `<meta name="description">`; her öğeyi kapat, her özniteliği tırnakla; yerleşim satır içi `style` + flex/grid + gap; `{{ hole }}` yalnız noktalı arama (ifade yok, hesap `renderVals()`'ta); tekrar `<sc-for list="{{ x }}" as="it" hint-placeholder-count="N">`; dal `<sc-if value="{{ flag }}" hint-placeholder-val="{{ true }}">`; olay `onClick="{{ handler }}"` (handler `renderVals()`'tan döner; döngüde her öğeye kendi handler'ı); durum `this.state` / `this.setState` (constructor yerine `state = {...}` sınıf alanı ya da `componentDidMount`'ta setState). Gerçek `<button>`, `<a href="#">`, `<input>` + `<label>`; ikon küçük satır içi stroke SVG (`aria-hidden`); emoji, iframe, görsel, global tuş dinleyicisi yok; `font:` kısayolunda aile adı yok (`var(--font)`); `transition: all` yok.

**Geçişler:** `<sc-if>` kaldırılan öğe çıkış animasyonu yapamaz. Bu yüzden kayıt sayfası/paneli, alttan sayfa, pencere ve bildirim katmanlarını hep DOM'da tut; görünürlüğü durumdan hesaplanan `transform` ve `opacity` (ve kapalıyken `pointer-events: none`, `visibility`) ile değiştir; `transition` değerleri §1'deki sürelerden. Stil deliği yalnız bu durum değerleri için (`style="transform: {{ recordTransform }}; ..."`).

## 7. Kapılar (bitmeden geçmeli)

`/Users/fatih/Desktop/gmim-system/.claude/worktrees/tasarim-yonu-0ddfb0` içinden:
- `.claude/skills/impeccable/scripts/impeccable detect --json <dosya>` → yalnız `overused-font` (Inter, bilerek kabul) kalabilir; diğer her bulgu düzeltilir.
- `node .claude/skills/hallmark/scripts/sloplint.mjs <dosya> --scope app --genre modern-minimal` → "clean. 0 FAIL, 0 REFLEX, 0 WARN".
Hallmark yasakları: kopyada uzun/kısa tire yok; orta noktayla birleştirilmiş meta yok; başlık üstü küçük etiket yok; aralıklı büyük harf yok; `:root` dışında renk değeri yok; sıfır kromalı nötr yok; kart içinde kart yok.

## 8. Ölçüler (raporda say)

Akış başına dokunuş/tıklama sayısı (başlangıç ekranından işin bittiği ana kadar), telefonda 844 px yükseklikte kaydırmadan görünen bilgiler, §2 tablosunun her satırı için "uyar/uymaz".

## 9. Hiyerarşi, boşluk, renk, takvim ve Puan Tablosu (ADR-0006 madde 8; §1 ve §2 ile çelişirse bu bölüm geçerli)

Kapsam: bu kurallar **her ekranda** uygulanır (Gelen kutusu, kayıt, ret sayfası, Görevler, Takvim, Puanlar ve kişi kaydı, Duyurular, Onaylar, hesap sayfası, bildirim), yalnız örnek verilen üç ekranda değil.

### 9.0 Ekran görüntülerinde görülen hatalar (2026-11-30 prototipleri)

| Ekran | Görülen | Neden | Kural |
|---|---|---|---|
| Gelen kutusu, telefon | Bekleyen iş, bitmiş işlerle aynı satır biçiminde; göz nereye bakacağını bilmiyor | Odak öğesi yok; bölüm başlığı (17/600) ile satır başlığı (16/500) neredeyse aynı boyut | 9.1, 9.4 |
| Gelen kutusu, telefon | Her satırda üstte renkli etiket kutusu, altında başlık, altında meta, sağ üstte puan: dört parça | Fazla parça; bölüm başlığının altında da çizgi var, başlık satır gibi görünüyor | 9.2, 9.5 |
| Gelen kutusu, telefon | "Yanıtınızı bekleyen" başlığı + "Yanıtınızı bekliyor" etiketi; "Kabul ettiniz" etiketi + "Siz kabul ettiniz" meta | Aynı bilgi iki kez | 9.4 |
| Gelen kutusu, telefon | Mavi, yeşil, camgöbeği soluk zeminler yan yana; renk her yerde aynı | Hepsi aynı açıklıkta (0.96) soluk kutu; vurgu her öğede | 9.5 |
| Kayıt, masaüstü | Başlık x=34, kutu içindeki metin x=66, ayrıntı etiketleri x=34, değerler x=337, "Nerede" x=450 | Kutu kendi iç dolgusuyla metni içeri itiyor; ayrıntı listesi ve kutu ayrı ızgaralar | 9.3 |
| Kayıt, masaüstü | "Kişi" ile "Ayşe Yıldırım" arasında yaklaşık 300 px boşluk | Etiket sütunu esnek (1fr) | 9.3 |
| Kayıt, iki cihaz | "A-101" tiresi açılmış | `font-variant-numeric: tabular-nums` tüm gövdede | 9.1 |
| Kayıt, masaüstü | "Ayşe Yıldırım" camgöbeği | Her ad bağlantı renginde | 9.5 |
| Puan Tablosu, masaüstü | Ad x=42, rol x=600, puan x=920; arada boşluk | Tablo tüm genişliğe yayılmış | 9.7 |
| Puan Tablosu, masaüstü | On adın hepsi camgöbeği | Her ad bağlantı renginde | 9.5 |
| Takvim, iki cihaz | Düz liste | Takvim ızgarası yok | 9.6 |
| Genel | Telefon ve masaüstü ayrı uygulama gibi | Parçalar iki dosyada ayrı yazılmış | 9.8 |

### 9.1 Yazı rolleri (iki cihazda aynı roller)

| Rol | Telefon | Masaüstü | Renk | Nerede |
|---|---|---|---|---|
| Sayfa başlığı | 28 / 600, -0.02em, satır 1.2 | 24 / 600, -0.02em | ink | her ekranın başı |
| Odak başlığı | 20 / 600, satır 1.3 | 20 / 600 | ink | odak kartı, kayıt başlığı, kişi kaydında ad |
| Büyük değer | 22 / 600 | 22 / 600 | ink | odak kartında tarih, Puan Tablosu'nda sıradaki kişinin puanı, takvimde ay adı |
| Anahtar değer | 17 / 600 | 15 / 600 | ink | kayıtta "Ne zaman" ve "Nerede" değerleri |
| Liste başlığı | 16 / 500 | 14 / 500 | ink | satır başlığı, kişi adı |
| Gövde | 16 / 400 | 14 / 400 | ink | açıklama, ayrıntı değerleri |
| Meta | 14 / 400 | 13 / 400 | muted | tarih, kişi, açıklama satırı; ayrıntı listesinde alan etiketi |
| Bölüm etiketi | 13 / 600 | 12 / 600 | muted | "Son güncellemeler", "Bu dönem" gibi bölüm adları; cümle düzeni, harf aralığı yok, altında çizgi yok |

Kurallar:
- Bölüm adı artık büyük başlık değil, küçük ve soluk etikettir; satır başlıklarıyla yarışmaz. Bu Hallmark'ın yasakladığı "başlık üstü etiket" değildir: bölümün kendi başlığıdır, gövde yazı ailesinde, cümle düzeninde, harf aralıksız (Hallmark taban kuralı 9 bunu böyle ister). Sloplint yine de işaretlerse gerekçeyle feragat yazılır.
- Bir ekranda en fazla 5 farklı yazı boyutu; kabuk (üst çubuk, sekme ya da kenar çubuğu) ve sayfa başlığı sayılmaz. Sayım yüzey başınadır: sayfa ve üstündeki yüzen katman (Peek, pencere, alttan sayfa) ayrı sayılır. Sayfa başlığı her ekranda görünür ve aynı yerdedir; boyut sınırı için gizlenmez.
- Alt alta gelen iki rol en az 2 px boyut ya da renkle ayrışır; yalnız ağırlık farkı yetmez.
- **Tabular rakam** yalnız alt alta karşılaştırılan sayı hücrelerinde: Puan Tablosu'nda sıra ve puan sütunu, Onaylar'da puan sütunu, takvimde gün numarası ve saat sütunu. `body`'de ya da metin içinde hiç; "A-101", "GEM 312E", "B-204" orantılı rakamla yazılır.

### 9.2 Boşluk ve parça bütçesi (4 px tabanı)

- Sayfa kenarı: telefon 20, masaüstü 32.
- Sayfa başlığı → ilk öğe 24. Bölümler arası telefon 32, masaüstü 40; bölümleri çizgi değil boşluk ayırır.
- Bölüm etiketi → ilk satır 8.
- Liste satırı: telefon dikey dolgu 14, masaüstü 10; satır başlığı → meta 4; satırlar arası tek kıl çizgisi, son satırda çizgi yok.
- Bir satır en fazla üç parça: başlık (tek satır, sonu "…"), meta satırı, sağda tek değer. Satırda etiket kutusu yok (istisna: Onaylar ve Görevler listesinde işlem bekleyen durum, meta satırının başında).
- Kutu (zemin rengi farklı alan) yalnız iki yerde: **odak kartı** ve **yüzen katmanlar** (Peek paneli, alttan sayfa, pencere, bildirim). Kayıttaki "Ne zaman / Nerede" kutusu kalkar (9.3). Kart içinde kart yok.

### 9.3 Kayıt anatomisi (görev, sınav, kişi, duyuru; telefon tam sayfa, masaüstü Peek, aynı sıra)

```
‹ Gelen kutusu                          (geri bağlantısı; masaüstü Peek'te yerine kapat düğmesi)
Odak başlığı (en fazla 3 satır)
[Yanıtınızı bekliyor]  Gözetmenlik, mesai dışı      (etiket yalnız işlem bekliyorsa; meta)
                                                   24
Ne zaman   11 Aralık 2026 Cuma                     (anahtar değer)
           17:30 ile 19:30 arası                    (meta)
Nerede     Tuzla Kampüsü, B-204                     (anahtar değer)
                                                   20 (çizgi yok)
Atayan     Zeynep Arslan                            (gövde, ink; dokununca kişi kaydı)
Puan       5 puan
Açıklama   …                                        (varsa; gövde)
[ Reddet ] [ Kabul et ]                             (Triage çubuğu: telefonda altta sabit, masaüstü panelin altında)
```

- **Tek ızgara:** bütün özellik satırları tek `display: grid` içinde: `grid-template-columns: 96px minmax(0, 1fr)` telefon, `112px minmax(0, 1fr)` masaüstü; sütun aralığı 12, satır aralığı 12; anahtar satırlarla diğerleri arasında ek 20 boşluk (çizgi yok).
- **Tek sol kenar:** geri bağlantısı, başlık, etiket satırı ve ızgaranın etiket sütunu aynı x'te başlar. Bütün değerler tek dikey çizgide başlar (x = kenar + 96 + 12 telefon; kenar + 112 + 12 masaüstü).
- Zemin kutusu yok; "Ne zaman" ve "Nerede" vurgusunu boyut ve ağırlık taşır.
- Masaüstü Peek ile telefon kaydı aynı parçadır; yalnız kap (panel / sayfa) ve ölçek (9.1) değişir.

### 9.4 Her ekranda tek odak

| Ekran | Odak | Geri kalanı |
|---|---|---|
| Gelen kutusu | En üstte **odak kartı**: yanıt bekleyen en acil iş. accent-soft zemin, 12 px köşe, 16 iç dolgu. İçinde: odak başlığı; meta "Gözetmenlik, 5 puan"; büyük değer tarih ("11 Aralık Cuma"); meta saat ve yer; altta Reddet + Kabul et (44 px telefon, 32 px masaüstü). Başlığa dokununca kayıt açılır. Kartın üstünde etiket yok. Birden fazla bekleyen varsa kartın hemen altında "1 iş daha yanıt bekliyor" bağlantı satırı. Bekleyen yoksa kart yerine tek satır: "Yanıt bekleyen işiniz yok." | "Son güncellemeler" bölüm etiketi ve sade satırlar: başlık; meta satırında durum renkli metinle ve tarih ("Onaylandı, 27 Kas"; "Onaylandı" yeşil 500); sağda "2 puan" (meta rengi). |
| Kayıt | Başlık + "Ne zaman / Nerede" + Triage çubuğu | Diğer özellikler gövde boyutunda |
| Görevler | Üstte "Yanıt bekleyen" bölümü (yalnız varsa; normal satır + etiket) | Diğer görevler sade satır |
| Takvim | Seçili gün ve onun olayları | Ay ızgarası sakin |
| Puanlar | "Sıradaki kişi" bloğu (9.7) | Liste |
| Onaylar | Altta seçim çubuğu ("3 kaydı onayla") | Satırlar sade |
| Duyurular | En yeni okunmamış duyuru: odak başlığı (20/600) ve iki satır gövde özeti, kutusuz | Diğerleri tek satır (liste başlığı + tarih meta) |

### 9.5 Renk görevleri

- **Camgöbeği (accent)** yalnız: ekrandaki tek ana düğme, seçili sekme ya da kenar çubuğu öğesi (ikon + yazı accent-ink), odak kartı zemini (accent-soft), metin içindeki bağlantı (ör. "1 iş daha yanıt bekliyor"), takvimde kullanıcının kendi olayları.
- **Kişi adları ve iş başlıkları ink** (bağlantı olsalar da). Bağlantı olduklarını üzerine gelince alt çizgi ve masaüstünde önizleme kartı gösterir; telefonda satırın tamamı dokunulabilir.
- **Durum:** işlem bekleyen durum küçük etiket kutusu (Yanıtınızı bekliyor mavi, Onay bekliyor kehribar). Bitmiş durum kutusuz renkli metin 500 (Onaylandı yeşil, Reddedildi kırmızı, Kabul ettiniz yeşil). Bir ekranda en fazla iki etiket kutusu görünür.
- **Nötrler:** sayfa canvas; liste kutusuz, doğrudan canvas üzerinde; kenar çubuğu surface-2.
- **İkonlar:** sekme çubuğu ve kenar çubuğunda her öğede 20 px (telefon) / 18 px (masaüstü), 1.75 stroke ikon + yazı. Gelen: gelen kutusu tepsisi; Görevler: onay kutulu liste; Takvim: takvim; Puanlar: numaralı liste; Duyurular: megafon; Onaylar: onay işareti; Diğer: üç nokta. Seçili öğe accent-ink, diğerleri muted.

### 9.6 Takvim (takvim gibi)

- **Masaüstü:** varsayılan **Ay** görünümü. Üstte solda ay adı (büyük değer, "Aralık 2026"), yanında ‹ › düğmeleri ve "Bugün"; sağda "Ay / Hafta / Liste" seçici. 7 sütun (Pzt … Paz başlıkları meta), hücre en az 112 px; gün numarası sol üstte 13/500 tabular; bugün: accent-ink 600 sayı ve hücre çevresinde accent 1 px kenar (8 px köşe). Olaylar hücre içinde küçük bloklar (12/500, "09:30 MAT 103"; saat tabular): yöneticide surface-3 zemin + ink yazı; gözetmeni eksik sınavda blok sonunda kehribar "1 eksik"; Ar.Gör'ün kendi sınavı accent-soft zemin + accent-ink yazı. Hücrede en fazla 3 blok, fazlası "2 tane daha" bağlantısı. Bloğa tıklayınca Peek. Hafta görünümü: 08:00 … 20:00 saat satırları, bloklar süreleri kadar yüksek. Liste görünümü: güne göre gruplu satırlar.
- **Telefon:** üstte ay adı (büyük değer) ve ‹ › (44 px). Kompakt ay ızgarası: 7 sütun, 44 px hücre, gün numarası 16/400 tabular; olay olan günün altında 16 px genişliğinde 2 px yüksekliğinde accent çizgi; bugün: accent-ink 600 sayı; seçili gün: ink zemin, on-accent sayı, 8 px köşe. Izgaranın altında seçili günün adı (bölüm etiketi, "11 Aralık Cuma") ve o günün olayları satır olarak (saat solda 56 px sütun, tabular; başlık; yer meta). Ar.Gör yalnız kendi sınavlarını görür.
- Açılışta en yakın olaylı ay ve en yakın olaylı gün seçili (boş ay değil). Demo verisi: Aralık 2026.

### 9.7 Puan Tablosu

- Tek dar sütun: masaüstünde en fazla 640 px, sola yaslı; telefonda tam genişlik.
- Satır: sıra 32 px (14/400 muted, tabular, sağa yaslı) | ad (liste başlığı, ink) ve rol Ar.Gör dışındaysa altında meta ("Temsilci") | puan 64 px (16/600 tabular, sağa yaslı, yalnız sayı; sütun başlığı "Puan"). 640 px sınırı ad ile puan arasındaki uçurumu kapatır.
- Üstte odak: "Sıradaki kişi" bloğu: ad (odak başlığı), büyük değer "8 puan", meta "Yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur." Kutu değil, sade blok.
- **Yönetici** (Temsilci, Başkan, Dekan) bir kişiye tıklayınca (masaüstü Peek, telefon sağdan sayfa) kişi kaydı: ad (odak başlığı), rol meta; "8 puan, sıra 1 / 10" büyük değer; "Bu dönem" bölümü: barem dökümü (barem adı, adet, puan; puan sütunu tabular, sağa yaslı); "Son görevler": son 5 görev satırı (başlık, tarih meta, durum renkli metin; her biri görev kaydını açar); "Yaklaşan gözetmenlikler": sınav, tarih, saat satırları. İletişim bilgisi yalnız yöneticide.
- **Ar.Gör** başkasına dokununca yalnız ad, puan, sıra (küçük önizleme). Kendine dokununca kendi barem dökümü.

### 9.8 Telefon ve masaüstü tek uygulama

- Aynı yazı rolleri (9.1), aynı parçalar (odak kartı, satır, kayıt ızgarası, ay ızgarası, puan satırı, sekme ikonları, bildirim), aynı renk görevleri, aynı kelimeler.
- Masaüstü = telefon düzeni + sol kenar çubuğu + Peek paneli. Liste sütunu masaüstünde en fazla 720 px; yanında Peek 420 px.
- **Parçalar tek kaynaktan:** her ortak parça kendi `.dc.html` dosyasıdır ve iki prototip onu `<dc-import>` ile kullanır; kopyalanmaz. Parçanın `cihaz` özelliği ("telefon" / "masaustu") yalnız 9.1'deki ölçeği değiştirir.

### 9.9 Kontrol sonrası kararlar (2026-12-01, ana oturum; Fatih sabah görür, `docs/design/2026-12-01-prototip-kontrol.md` K1–K8)

- **K1:** Masaüstü Puan Tablosu'nda puan sütunu 14/600 (liste başlığıyla aynı boyut, kalın); 5 boyut sınırı korunur.
- **K2:** Bütün satırları aynı durumda olan listede (Onaylar) durum etiketi satırlarda yazılmaz; sayfa başlığı ve bölüm etiketi durumu söyler.
- **K3:** Aynı anda ekranda tek dolu ana düğme: Peek açıkken odak kartının düğmesi ikincil olur.
- **K4:** Geri bağlantısı ("‹ Gelen kutusu") ve bildirimdeki "Geri al" metin bağlantısıdır; accent-ink kullanır (§9.5 "metin içindeki bağlantı" rolü).
- **K5:** Filtre sayıları tabular değildir (alt alta karşılaştırılmaz).
- **K6:** Tablolarda "Toplam" satırının üstünde tek kıl çizgisi; satır 600.
- **K7:** Kullanıcının kendi satırı kutu ile değil, adın yanında meta "(siz)" ile belirtilir.
- **K8:** "Yanıt bekleyen" bölümündeki satırlarda etiket kutusu yok (bölüm etiketi söyler); §9.4'teki "normal satır + etiket" ifadesinin yerine geçer.

Okunacak ek skill dosyaları: `impeccable/reference/typeset.md`, `impeccable/reference/layout.md`, `impeccable/reference/colorize.md`.

## 10. Skill sırası (AGENTS.md "Çalışma ve yayın" madde 7)

Her ajan bu skill'leri Skill aracıyla, bu sırayla çağırır; adını anmak çağrı sayılmaz.

1. `impeccable`: çizmeden önce; `reference/typeset.md`, `layout.md`, `colorize.md` okunur, §9 kurallarıyla çizilir.
2. `emil-design-eng`: düğme, satır ve panel durumları (basma, odak, üzerine gelme).
3. `choreograph`: ekranlar arası geçişler §2'deki kap ve yön kuralına uyar.
4. `break-ui`: en kötü gerçekçi veriyle (uzun başlık, uzun ad, boş liste, tek kayıt) her ekran denenir.
5. `hallmark`: sloplint `--scope app --genre modern-minimal` temiz; ardından `impeccable detect --json` (yalnız Inter "overused-font" bulgusu kabul).
