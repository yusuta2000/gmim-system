# DESIGN.md mutabakatı — temel konfigürasyon denetimi

Tarih: 2026-12-06 · Sözleşme: [sozlesme.md](sozlesme.md) v3, K2 · Tür: ölçüm (konfigürasyon denetimi, ISO 10007 "functional/physical configuration audit": belge ↔ karar ↔ kod).

**Özne.** `DESIGN.md` (509 satır, son değişiklik `d5b21e7`, 2026-12-06 08:21; ADR-0029 ve ADR-0030 ondan sonra). DESIGN.md ve kod bu işte değişmedi.

**Yöntem.**
- DESIGN.md satır satır okundu. Her kural üç yerle karşılaştırıldı: ADR-0001…0030 (Decision, Consequences, Status), `docs/design/urun-temeli/*` ve `PRODUCT.md`, kod (`src/app/globals.css`, `src/components/design-system/*`, `nav-config.ts`).
- Ön bölümdeki 59 renk token'ı betikle `globals.css` ile karşılaştırıldı. Sonuç: 0 fark.
- Kodda ölçülen sapmalar [envanter.md](envanter.md)'den alındı ve yeniden ölçülmedi.
- "Ölçülmedi" yazan satır yalnız belge düzeyinde kontrol edildi.

**Durum sözlüğü:**
- **geçerli:** kayıtlı kararlarla ve kodla uyuşuyor.
- **eski:** sonraki bir kayıtlı karar satırı değiştirdi; düzeltmek için yeni karar gerekmez.
- **çelişen:** kayıtlı bir kararla çatışıyor. İkisinden hangisinin geçerli olduğu açık değil, ya da kod üçüncü bir şey yapıyor.
- **iç çelişki:** DESIGN.md'nin iki satırı birbirini tutmuyor.
- **kodda tutmuyor:** kural güncel ama uygulama farklı.

**"Çözüldü" sütunu (2026-12-07, E3.6 bilet 09):** güncel olmayan ve kodda tutmayan 45 satırın her biri ya DESIGN.md'yi düzelten commit'i ("metin: <commit>") ya da kalan kod işini ("kod gerekiyor: dosya, ne değişecek, karar") taşır; ikisi birlikte de olabilir. Kararlar ADR-0029 ve ADR-0031'den alındı. Sonuç: 33 satır yalnız metinle, 8 satır metin + kod işiyle, 4 satır yalnız kod işiyle kapanır; geçerli 55 satırda "—". Kod işlerinin sahibi ana oturumdur; bu bilet kodu değiştirmedi. **2026-12-07, E3.6 bilet 15:** "kod gerekiyor" satırlarının hepsi kod commit'iyle kapandı (#49 metinle).

"Fatih kararı" sütunu yalnız gerçekten yeni bir karar gerekiyorsa "evet" der. Kayıtlı bir kararın metne işlenmesi "hayır"dır (AGENTS.md "Kim karar verir": onaylı kararın uygulanması ajandadır).

## 1. Satır tablosu

### Ön bölüm (YAML, :1–192)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 1 | :4–63 | 59 renk token'ı (açık + koyu) | geçerli | `globals.css` ile betik karşılaştırması, 0 fark | — | hayır | — |
| 2 | :64–124 | Yazı rolleri (boyut, ağırlık, satır yüksekliği) | kodda tutmuyor (küçük) | `body`: lineHeight 1.5 ister, masaüstünde 14/20 px = 1.43 (`globals.css:224–225`). `mono`: IBM Plex Mono yüklenmiyor; `layout.tsx:7` yalnız Inter yüklüyor | "`body` masaüstünde 14/20 px; `mono` sistem eş aralıklı yüzüne düşer" — ya da kod düzeltilir | hayır (uygulama ayrıntısı) | metin: b7d4431 |
| 3 | :125–129 | Köşe: control 8, panel 12, overlay 12, full | geçerli | ADR-0013 m1; `globals.css:80–88`. Not: `--radius: 0.625rem` (10 px, `globals.css:202`) kalıntı; kullanımı bulunmadı, silinmesi önerilir | — | hayır | — |
| 4 | :130–138 | Boşluk ölçeği 4…48 | geçerli (ölçülmedi) | — | — | hayır | — |
| 5 | :183–187 | `peek-card` 360 px | iç çelişki + kodda tutmuyor | Adı "Peek" ama tanımladığı şey önizleme kartı; Peek paneli 420 px (:288). Kod: `hover-preview.tsx:30` `w-70` = 280 px | "`hover-card`: 360 px, `surface`, 12 px köşe" (ad düzelir, kod 360'a döner) | hayır | metin: b7d4431; kod: 7bfa78d (`hover-preview.tsx` 360 px, `w-90`) |
| 6 | :140–191 | Diğer bileşen token'ları (düğme, durum, odak kartı, kenar çubuğu) | geçerli | ADR-0013 m1 (durum köşesi `control` 8); `status.tsx:39` | — | hayır | — |

### Overview (:194–220)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 7 | :196 | Onaylı görsel kaynak tuvaldir; çelişirse tuval geçerli | çelişen | Tuval başka org'da, erişilemiyor (sözleşme §1, bellek "tuval-adresleri"); yerel kopya `docs/design/tuval/` okunmuyor; ADR-0006 m7 | "Arayüz ve kullanım için tek güncel kaynak bu dosyadır; ADR gerekçedir ve aynı commit'te buraya işlenir; tuval tarihsel kopyadır." | **evet** (sözleşme karar 1) | metin: b7d4431 |
| 8 | :200 | Yön: düz zemin, kutusuz liste, tek vurgu | geçerli | ADR-0006 m6–8 | — | hayır | — |
| 9 | :202 | Tek referans Linear | eski | ADR-0006 m6 güncellemesi (2026-12-04): Linear yalnız görünüş ve etkileşimin çıtası; alan modelinin çıtası Planning Center, PagerDuty vb. | "Linear görünüş ve etkileşim çıtasıdır; alan modelinin çıtası nöbet/dağıtım ürünleridir (ADR-0006 m6)." | hayır | metin: b7d4431 |
| 10 | :209 | Köşe 4/8/12; etiket 4 px | eski + iç çelişki | ADR-0013 m1 4 px'i kaldırdı; :310 ve ön bölüm etiketi 8 px'e koyuyor; kod 8 px | "Köşe 8 / 12 px ve tam yuvarlak; etiket 8 px (ADR-0013 m1)." | hayır | metin: b7d4431 |
| 11 | :212 | Kalıplar: sağ panelde yerinde önizleme, telefonda sağdan gelen ayrıntı | eski | ADR-0024, ADR-0028 m5, ADR-0029 m1–2 ve m9: kuyruk ve rehber bölmesi, kayıt kaynak ekranda açılır; Peek yalnız Gelen kutusu ve Takvim'de geçici | "Inbox, Triage, kuyruk/rehber bölmesi; kayıt kaynak ekranda açılır (ADR-0029); telefonda liste → tam sayfa kayıt." | hayır | metin: b7d4431 |
| 12 | :214 | İmza nesnesi: Sıra ekranında, ana sayfada ve atama penceresinde aynı satır parçası | kodda tutmuyor | `PointRow` yalnız `inbox-manager.tsx` ve `points-screen.tsx`'te; görev penceresi (`task-compose.tsx`) kendi listesini çiziyor. ADR-0021 m1 pencereyi ayrıca tanımlıyor | "Üç yerde aynı yön (1 = en düşük puan); Sıra ve ana sayfa `PointRow`, pencere ADR-0021 listesi." | hayır | metin: b7d4431 |
| 13 | :216 | Masaüstü = telefon + kenar çubuğu + Peek paneli | eski | ADR-0029 m2 (kap, kaynak ekranın tipine göre seçilir) | "Masaüstü = telefon düzeni + kenar çubuğu + ekran tipinin kayıt kabı (Katalog)." | hayır | metin: b7d4431 |
| 14 | :218–220 | Korunanlar / bırakılanlar | geçerli | ADR-0006 m8 | — | hayır | — |

### Colors (:222–253)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 15 | :224, :228–229 | Kısıtlı strateji; vurgu yalnız ana düğme, seçili gezinme, odak kartı, bağlantı, kendi olay, odak halkası | geçerli | ADR-0006 m8, ADR-0018 m1 | — | hayır | — |
| 16 | :230 | "Bugünkü hata: `--primary` `:root`'ta çözülüyor" | eski | Düzeltilmiş: `globals.css:297–306`, `[data-department]` kapsamında yeniden tanımlanıyor | "Vurgu `[data-department]` kapsamında `--primary` dahil yeniden tanımlanır." (hata cümlesi çıkar) | hayır | metin: b7d4431 |
| 17 | :234–236 | Nötr roller, üç metin basamağı, `control-border` | geçerli | ADR-0012 m2, ADR-0018 | — | hayır | — |
| 18 | :237 | Kontrast değerleri | geçerli (yeniden hesaplanmadı) | ADR-0018; `design-tokens.test.ts` | — | hayır | — |
| 19 | :241–248 | Durum tablosu; kutu yalnız işlem bekleyen durumda; ekranda en fazla iki kutu | geçerli | ADR-0006 m8; `status.tsx` | — | hayır | — |
| 20 | :252 | Tek vurgu: ekranda en fazla bir dolu vurgu düğmesi | geçerli (ölçülmedi) | Takvim'de iki eylem var (envanter 6); ikisinin de dolu olup olmadığı ölçülmedi | — | hayır | — |
| 21 | :253 | Kırmızı dolu düğme yalnız silme onayında | geçerli | — | — | hayır | — |

### Typography (:255–284)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 22 | :257–259 | Inter tek aile; Plex Mono teknik etikette | kodda tutmuyor (küçük) | Plex Mono yüklenmiyor (#2) | "Mono: sistem eş aralıklı yüzü" ya da yazı tipi yüklenir | hayır | metin: b7d4431 |
| 23 | :265 | `page-title` her ekranın başında; 28/600 telefon, 24/600 masaüstü | eski | ADR-0013 m3–4: liste sayfasında büyük başlık yok; 44 px başlık satırında `list-title`, telefonda üst çubuk. Kod `page-header.tsx:20`: masaüstü 13/500, telefon 17/600 (`key-value`). Envanter 6: 42/42 örnek tabloyla çelişiyor | "`page-title` yalnız kayıt sayfasında; sayfa başlık satırı masaüstü `list-title`, telefon üst çubuğu 17/600." | **evet**: telefon üst çubuk başlığının rolü (`key-value` ödünç) hiçbir ADR'de yazılı değil; sözleşme v3 "sayfa başlığı mutabakatta karar" | metin: b7d4431; kod: a4279fa (`text-bar-title` rolü `globals.css`te; `page-header.tsx` telefonda onu kullanır, ADR-0031 m2) |
| 24 | :266–267 | `focus-title` 18/500; `figure` 22/600 | geçerli | ADR-0017 m3 | — | hayır | — |
| 25 | :268 | `key-value` yalnız odak kartında tarih | kodda tutmuyor | Telefon sayfa başlığında da kullanılıyor (`page-header.tsx:20`); #23'e bağlı | #23 kararından sonra kullanım yeri eklenir | hayır (#23'e bağlı) | kod: a4279fa (telefon başlığı `bar-title`; `key-value` yalnız odak kartında) |
| 26 | :269–274 | `list-title`, `body`, `meta`, `section-label`, `label`, `mono` | geçerli | ADR-0012 m3–4; `globals.css:322–378`; envanter 2 ve 5 (satır ve bölüm rolleri her yerde uygun) | — | hayır | — |
| 27 | :276 | Rol yardımcısı rengini kendisi verir | geçerli | ADR-0012 m1 | — | hayır | — |
| 28 | :280–284 | Bölüm adı soluk; en fazla 5 boyut; tabular yalnız sayı sütununda; üst etiket yok; tek tarih biçimi | geçerli (5 boyut ve tarih ölçülmedi) | ADR-0006 m8; envanter 5 | — | hayır | — |

### Layout (:286–295)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 29 | :288 (kabuk) | Zemin `surface-sunken`; kenar çubuğu 240; gömülü panel 8/12; 44 px başlık satırı | geçerli | ADR-0013 m2–3, ADR-0016; `globals.css:205–208` | — | hayır | — |
| 30 | :288 (satır) | Masaüstünde liste satırı tek satır, 44 px | iç çelişki + kodda tutmuyor | :292 masaüstü 40 px der. Kod: `Row` 44, `PointRow` 39, 400 px kuyruk listesinde `Row` 61 px iki satır (envanter 2). E1 logbook'unda "61 px vs 44 px" kararı açık | "Masaüstü satır 44 px tek satır; 400 px kuyruk listesinde iki satır (başlık + meta), en az 56 px" — ya da kuyrukta da tek satır | **evet** (E1'den açık kalan karar) | metin: b7d4431; kod: dcf1f64, 9b9c2e0 (`PointRow` genişte 44 px ve tek zemin taşıyıcısı; dar listede 61 ve 81 px ölçüldü, E3.6 bilet 15 ölçümü; ADR-0031 m3) |
| 31 | :288 (eylem, okuma genişliği) | Ana eylem sağ üstte; `--read-w` 720 | geçerli | ADR-0017 m1; `globals.css:174` | — | hayır | — |
| 32 | :288 (Peek) | Peek 420 px yüzer, listenin üstüne biner; açık kayıt işaretli | çelişen | Kapsamı daraldı: ADR-0029 m2 Görevler'i tam sayfa, Sıra'yı yan kap yaptı; m9 Peek'i yalnız Takvim ve Gelen kutusunda geçici bıraktı. Kod: Görevler tam sayfa, Sıra yan kap, Duyurular'da Peek (envanter 1) | "Peek yalnız Gelen kutusu ve Takvim'de, kendi ekran işlerine kadar (ADR-0029 m9); diğer ekranlar Katalog'daki kabı kullanır." | **evet** (sözleşme karar 3 ve 4: Sıra kuyruğa mı, Görevler Peek'e mi) | metin: b7d4431 |
| 33 | :288 (Onaylar) | Onaylar'da Peek yok; kuyruk ≥1280 + ince imleç | geçerli ama eksik | ADR-0024 m1; Personel de aynı parçayı kullanıyor (ADR-0028 m5) ama satırda yazmıyor | "Onaylar (kuyruk) ve Personel (rehber) aynı bölmeyi kullanır (`QueueLayout`)." | hayır | — |
| 34 | :288 (token) | Ölçüler yalnız token'dan; bileşende sayı yok | kodda tutmuyor | `record-grid.tsx:70` `grid-cols-[96px_…]`/`[112px_…]`; `RecordContainer side` eksi kenar boşlukları (sözleşme §1) | — (kural kalır; kod düzelir) | hayır | kod: b4e8dfd (etiket sütunu `--key-w` token'ı: `record-grid`, `person-record`, iskelet); `RecordContainer side` kipi E3.5 bilet 10'da kalktı, eksi kenar boşluğu yok |
| 35 | :288 (telefon sekmeleri) | Ar.Gör: Gelen, Görevler, Takvim, Sıra, Duyurular; Temsilci: Gelen, Görevler, Onaylar, Sıra, Diğer | geçerli | `nav-config.ts:50–51`. Not: gezinme-modeli §4 E5 için başka sıra ve Temsilci'ye Takvim öngörüyor (uygulanmadı) | — (E5 kendi metnini getirir) | hayır | — |
| 36 | :288 (telefon üst çubuk) | Üst çubukta yalnız bölüm adı, bildirim, hesap menüsü | eski | ADR-0013 m4: üst çubuk sayfa başlığını ve eylemleri taşır, bölüm adını değil; kod öyle (envanter 6) | "Telefonda üst çubuk sayfa başlığını, bildirimi ve hesap menüsünü taşır; eylemler başlığın altında." | hayır | metin: b7d4431 |
| 37 | :288 (gezinme ikonları) | İkon + yazı, 20/18 px, seçili `accent-ink` | geçerli (ölçülmedi) | — | — | hayır | — |
| 38 | :289 | Sayfa başı: `page-title` + açıklama + en fazla bir ana eylem | eski + kodda tutmuyor | ADR-0013 m3 (başlık satırı `list-title`); Takvim'de iki eylem: "Sınav ekle", "Program ekle" (envanter 6) | "Sayfa başı = 44 px başlık satırı: solda başlık, sağda en fazla bir ana eylem; ikincisi menüye girer." | **evet** (Takvim'in iki eylemi kural dışı mı, adlı istisna mı) | metin: b7d4431; kod: 24e0a44 (`calendar-screen.tsx` "Program ekle" sayfa başı "⋯" menüsünde, ADR-0031 m4) |
| 39 | :290–291 | Kutusuz liste; kutu yalnız odak kartı ve yüzen katmanlar; satır üç parça, istisna Sıra tablosu | geçerli | ADR-0006 m8, E2 | — | hayır | — |
| 40 | :292 | Satır 40 / 56 / 44 px | iç çelişki | #30 ile aynı | #30 kararına göre tek sayı | (#30) | metin: b7d4431 |
| 41 | :293 | Boşluk ölçüleri; bölüm etiketi → ilk satır 8 | kodda tutmuyor (tek yer) | `related-tasks.tsx`'te alt boşluk 0 ve "Tümü (N)" etiket satırında (envanter 5) | — (kural kalır) | hayır | kod: e897246 (`related-tasks.tsx` etiket → ilk satır 8 px; "Tümü (N)" etiket satırına taşar) |
| 42 | :294 | Durum URL'de; `?peek=gorev:<id>`; geri tuşu önizlemeyi kapatır | eski | ADR-0029 m6: açık kayıt `acik=<tür>:<id>`, ekran seçimi kendi yerinde (`kayit=`, kişi yolu); eski `?peek=` yönlenir | "Filtre, sekme, sayfa, seçim ve açık kayıt adreste (`acik=<tür>:<id>`, ADR-0029 m6); geri, kapat ve Esc aynı yere döner." | hayır | metin: b7d4431 |
| 43 | :295 | Mobil filtreler: arama + "Filtreler" alttan panel | geçerli (ölçülmedi) | — | — | hayır | — |

### Elevation & Depth (:297–306)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 44 | :303, :305–306 | Seviye 0, 2, 3 | geçerli | Seviye 2 = `--float-shadow` (`globals.css:167`), birebir | — | hayır | — |
| 45 | :304 | Seviye 1: `surface-hover` satır üzeri **ve seçili satır** | eski | Seçili satır `surface-selected` (ön bölüm :9; envanter 3b, 10/10 örnek) | "1: `surface-hover` üzerine gelme, `surface-selected` seçili satır." | hayır | metin: b7d4431 |
| 46 | :207, :299 | Panelde gölge yok | kodda tutmuyor | `--panel-shadow` (`globals.css:169`; yorum "Linear, ADR-0013 m2"), oysa ADR-0013 m2 yalnız kıl çizgi diyor | Ya "içerik panelinde tek hafif gölge" ya da gölge kalkar | **evet** (kayıtsız görsel karar) | metin: b7d4431 (kod zaten böyle, ADR-0031 m5) |

### Shapes (:308–310)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 47 | :310 | 8 / 12 / tam; başka değer yok | geçerli | ADR-0013 m1; `--radius` 10 px kalıntısı (#3) | — | hayır | — |

### Motion (:312–348)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 48 | :314, :325 | Hareket yalnız durum değişimi; `ease-in` yok | geçerli | ADR-0011 | — | hayır | — |
| 49 | :320–323 | Eğri token'ları (`--ease-out`, `--ease-in-out`, `--ease-drawer`) | kodda tutmuyor | `--ease-in-out` `globals.css`'te yok (yalnız :89–90'daki ikisi var) | — (token eklenir ya da satır çıkar) | hayır | metin: b7d4431 (token'ı ilk kullanan iş ekler; E3.6 bilet 15 kullanıcı olmadığı için eklemedi) |
| 50 | :331–338 | Süre token'ları | geçerli | `globals.css:92–98`, birebir | — | hayır | — |
| 51 | :340 | Masaüstünde Peek, menü, önizleme kartı ve takvim kartı animasyonsuz; hover anında | geçerli | ADR-0012 m7–8, ADR-0013 m5 | — | hayır | — |
| 52 | :342 | Azaltılmış hareket: genel 0.01 ms kesintisi (`globals.css:200`) yerine bileşen bazında | kodda tutmuyor | Kesinti hâlâ yerinde: `globals.css:449–457`; satır referansı da kaymış | "Azaltılmış hareket: konum ve ölçek kalkar, 150 ms opaklık kalır" (kod bunu sağlayınca) | hayır | metin: b7d4431, 79af5c1; kod: db4c0e4 (genel 0.01 ms kesintisi kalktı; parça bazında 150 ms opaklık, giriş ekranı dahil) |
| 53 | :344 | Giriş ekranı imza hareketi | geçerli | ADR-0007 | — | hayır | — |
| 54 | :348 | Tema: `html.dark`, üç seçenek, koyu katman sırası | geçerli | ADR-0018; `globals.css:241–276` (koyuda `--on-accent` = `dark-canvas`) | — | hayır | — |

### Components (:350–455)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 55 | :354–357 | Düğmeler | geçerli (ölçülmedi) | — | — | hayır | — |
| 56 | :361 | Durum etiketi 4 px köşe | eski | ADR-0013 m1; `status.tsx:39` `rounded-control` 8 | "8 px köşe" | hayır | metin: b7d4431 |
| 57 | :365 | Bağlantılı ad: ink, alt çizgi üzerine gelince; yetkisiz düz metin | geçerli | ADR-0004 m5, ADR-0002 | — | hayır | — |
| 58 | :369 | "Diğer ekranlarda Peek E4'e kadar kalır" | çelişen | ADR-0029 m2: Görevler tam sayfa, Sıra yan kap; m9: Peek yalnız Takvim ve Gelen kutusu. Kod ADR-0029'u uyguluyor (Görevler 10 örnek, Sıra 6; envanter 1) | #32 kararına göre tek cümle | **evet** (sözleşme karar 3–4) | metin: b7d4431 |
| 59 | :372 | Önizleme kartı 360 px, 400 ms, tetikleyiciden açılır | kodda tutmuyor | `hover-preview.tsx:30` 280 px | — (kod 360'a döner) | hayır | kod: 7bfa78d (280 → 360 px, #5 ile) |
| 60 | :373 | Ada tıklayınca 420 px panel ya da alttan çekmece (`vaul`); `?peek=`; "Sayfayı aç" | eski | ADR-0028 m2 (kişi için panel yok), ADR-0029 m1–3 ve m6 (kaynak ekranda açılış, `acik=`, "Kendi ekranında aç": `record-stack-step.tsx:115`); gezinme-modeli §3.3 (telefonda tam sayfa); `vaul` kullanılmıyor, alttan sayfa `@ui-sdk/react/drawer` (`record-container.tsx:9`) | "Ada tıklamak kaydı kaynak ekranın kabında açar (Katalog); kapta 'Kendi ekranında aç'." | hayır | metin: b7d4431 |
| 61 | :374 | Yapım: `@ui-sdk/react` popover/hover-card | kodda tutmuyor | `hover-preview.tsx:4` → `ui/hover-card` (`@radix-ui/react-hover-card`) | — (geçiş planı yazılır) | hayır | metin: b7d4431, 79af5c1; kod: 7bfa78d (`ui/hover-card` bağdaştırıcısı `@ui-sdk/react/hover-card`) |
| 62 | :378 | Sıra şeridi: ana sayfada ilk 5; pencerede ayrı şerit yok | geçerli | ADR-0021 m1 | — | hayır | — |
| 63 | :382–386 | Gelen kutusu, odak kartı, e-posta bağlantısı kaydın kendisine | geçerli | ADR-0006 m4, ADR-0020; `FocusCard`. Not: gezinme-modeli §5 Gelen kutusunu ileride kuyruk yapıyor | — | hayır | — |
| 64 | :390 (geçiş) | Kişi kaydına her yerden "sayfa geçişiyle gider" | çelişen | ADR-0029 m1–3 (kaynak ekranda açılır, kayıttan kayda aynı kapta yığılır; ADR-0028 m2–3'ü değiştirdi, ADR-0029 Consequences) | "Kişi kaydı kaynak ekranın kabında açılır; kaynaksız açılışta `/people/<id>`, geri yolu yöneticide '‹ Personel', Ar.Gör'de '‹ Görevlendirme sırası'." | hayır | metin: b7d4431 |
| 65 | :390 (rehber) | Personel rehberi: ≥1280 + fare, `QueueLayout`, seçim yolda | geçerli | ADR-0028 m5 | — | hayır | — |
| 66 | :390 (bölümler) | Kişi kaydı bölümleri ve sırası | geçerli | ADR-0028 m6, bilet 06 | — | hayır | — |
| 67 | :392 | Telefonda tam sayfa, masaüstünde Peek; Triage çubuğu altta | eski | ADR-0029 m2 (masaüstü kabı ekran tipine göre). Not: ADR-0006 m7 "Triage çubuğu kaydın üstünde" diyor; ADR'nin kendisi eski | "Telefonda tam sayfa; masaüstünde kaynak ekranın kabı; Triage çubuğu kabın altında yapışkan." | hayır | metin: b7d4431 |
| 68 | :394–396 | Tek özellik ızgarası 96/112, tek sol kenar, tek değer stili | geçerli | ADR-0017 m3; `record-grid.tsx:70` (sayı bileşende, #34) | — | hayır | — |
| 69 | :397 | Atayan → kişi kaydı (tek adres) | eski | ADR-0029 m3 (aynı kapta yığılır) | "Atayan adı kişi kaydını aynı kapta açar." | hayır | metin: b7d4431 |
| 70 | :401 | Onaylar yerleşimi | geçerli | ADR-0024 m1, m8 | — | hayır | — |
| 71 | :402 | Seçim `?kayit=`; kişi, görev ya da sınav kaydına geçiş adım ekler | eski | ADR-0029 Consequences: ADR-0024 m3 ve m10'daki geçiş artık sağ bölmede yığılıyor | "…kişi, görev ya da sınav kaydı sağ bölmede yığılır (ADR-0029 m3)." | hayır | metin: b7d4431 |
| 72 | :403 | İlişkili görev bölümü; "Tümü (N)" yerinde | geçerli; belgeler arası küçük çelişki | gezinme-modeli :49 "altında" diyor; kod etiket satırında (envanter 5) | "'Tümü (N)' bölüm etiketinin satırında, sağda" (kodu yazıya geçirir) | hayır | — |
| 73 | :404 | Karar çubuğu | geçerli | ADR-0024 m7 | — | hayır | — |
| 74 | :408–416 | Her ekranda tek odak tablosu | eski | "Puanlar" adı artık "Görevlendirme sırası" (E2); Personel satırı yok (ADR-0028); degismezler A5 tabloyu açık tutuyor | "Görevlendirme sırası" adı; Personel: "seçili kişinin kaydı" | hayır | metin: b7d4431 |
| 75 | :420, :423 | Takvim açılışı; telefonda ay ızgarası | geçerli | Not: gezinme-modeli §1 ve E5 "gün gün liste varsayılan" öngörüyor | — (E5 değiştirir) | hayır | — |
| 76 | :422 (görünüm) | Masaüstü "Ay / Hafta / Liste" seçici | iç çelişki | :506 "liste biçiminde takvim kullanma"; kod Liste görünümünü taşıyor (`month-grid.tsx:71–73`); E5 gün gün listeyi varsayılan yapacak | "Ay / Hafta / Liste; liste görünümü gün gün çizelgedir" ya da :506 çıkar | **evet** (E5 yönüyle bağlantılı) | metin: b7d4431; kod: 0adc5b8 (seçici "Ay / Hafta / Gün gün"; görünüm zaten gün gün gruplu, ızgarayla birlikte gösterim E5) |
| 77 | :422 (tık) | "Bloğa tıklayınca Peek" | eski | ADR-0017 m4: kart açılır, düğmesi "Aç". Kod buna uyuyor (`month-grid.tsx`, `event-card.tsx`). Envanter bunu "uymayan" saydı (4 örnek); o sayım düzelmeli | "Bloğa tıklayınca olay kartı; kartta 'Aç' kaydı Takvim'in kabında açar (ADR-0017 m4, ADR-0029 m9)." | hayır | metin: b7d4431 |
| 78 | :427–428, :430–432 | Sıra adresi, baş blokları, sapma işaretli sayı, telefonda iki satır, ekran okuyucu | geçerli | E2, ADR-0023, ADR-0025; Fatih 2026-12-05 | — | hayır | — |
| 79 | :429 | 768 px ve üstünde satır tek satır | kodda tutmuyor | 1280'de yan kap listeyi daraltınca `PointRow` 61 px iki satır (envanter 2) | #80'in kararına bağlı | **evet** (#80 ile) | metin: b7d4431 (dar listede iki satır kuralı; kod 61 px iki satır, uyuyor) |
| 80 | :433 | Kişiye tıklayınca kişi kaydı sayfa olarak açılır; geri "‹ Görevlendirme sırası" | çelişen | ADR-0029 m2 (Sıra: liste daralır, kayıt yanında); kod yan kap. Hata: Temsilci yan kaptaki kişi bağlantısına basınca `/people/<id>`'ye gidiyor, menü Personel'e dönüyor (envanter 4) | Sözleşme karar 3'e göre: "Kişi kaydı Sıra'nın sağ bölmesinde (`QueueLayout`, solda dar satır)" | **evet** (sözleşme karar 3) | metin: b7d4431 |
| 81 | :434 | Ar.Gör başkasının kaydında adalet şeridi | geçerli | ADR-0023 m1–2 | — | hayır | — |
| 82 | :438 | Hesap düzeni | geçerli | ADR-0019 | — | hayır | — |
| 83 | :439 | Bildirim satırı; görev bildirimi Onaylar'da açar | geçerli ama eksik | ADR-0020; ADR-0016 m6'daki "Bugün / Bu hafta / Daha önce" grupları ve 30 gün sınırı yazılı değil | Cümle eklenir | hayır | — |
| 84 | :443 | Tablo ve liste: kıl çizgi, "⋯", çoklu seçim çubuğu listenin altında | geçerli | ADR-0024 m7 | — | hayır | — |
| 85 | :447 | Giriş alanları | geçerli | ADR-0009 m1; `Field` | — | hayır | — |
| 86 | :451 | Toast: Sonner, telefonda sekme çubuğunun üstünde, masaüstünde altta ortada | geçerli ama eksik | `notice.tsx:61`; açık alttan sayfada üstte (ADR-0009 m6) yazılı değil | Cümle eklenir | hayır | — |
| 87 | :455 | Kenar çubuğu iki grup ("Çalışma", "Yönetim"); seçili öğede zemin değişmez; "Ayarlar altında toplanabilir (karar bekliyor)" | kodda tutmuyor + eski | İlk grubun etiketi yok (`nav-config.ts:66` `label: null`); seçili öğe `lg:bg-surface-selected` (`nav-item.tsx:35`); "Ayarlar" kararı gezinme-modeli §1'de verildi | "Seçili öğe: `accent-ink` + 600 + `surface-selected` zemin" ya da kod zemini kaldırır | **evet** (seçili zemin: belge mi, kod mu) | metin: b7d4431 (kod zaten böyle, ADR-0031 m7) |

### Bağlantılı içerik ve önizleme (:457–488)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 88 | :459 | Önizleme yetkiyi aşmaz; süzme API'de | geçerli | ADR-0002 | — | hayır | — |
| 89 | :463–469 | Nereden nereye tablosu: "Tıklayınca (panel)", "Sayfayı aç" adresleri `?peek=` | eski | ADR-0029 m1, m2 tablosu, m6; degismezler A4 | Tablonun yerine ADR-0029 m2'deki açılış tablosu ve m4'teki kaynaksız açılış adresleri gelir | hayır | metin: b7d4431 |
| 90 | :473–477, :479–480 | Önizlemede ne görünür: kişi, görev, duyuru, barem | geçerli | ADR-0023 (degismezler G3 düzeldi). G4 (ret gerekçesi tek alan) Ş2'yi bekliyor | — | hayır | — |
| 91 | :478 | Sınav (Ar.Gör): diğer gözetmenler ve sayılar yok | çelişen + iç çelişki | ADR-0002 m1a: Ar.Gör kendi sınavında gözetmen sayısını ve diğer aktif gözetmenlerin adını görür (`coSupervisors`); :509 da bunu söylüyor | "…kendi durumu ve puanı; gözetmen sayısı ve diğer aktif gözetmenlerin adı (ADR-0002 m1a); kabul/ret durumları, reddedenler yok." | hayır | metin: b7d4431 |
| 92 | :484 | Masaüstü: tık → panel; Esc kapatır, odak geri | eski (tık) / geçerli (Esc) | ADR-0029 m3–4 | "Tık → kaynak ekranın kabı; Esc bir basamak geri, odak açan öğeye." | hayır | metin: b7d4431 |
| 93 | :485 | Telefon: dokunma → alt çekmece | eski | gezinme-modeli §3.3, ADR-0029 m2 (tam sayfa); Takvim istisnası m9 | "Telefon: dokunma → tam sayfa kayıt; Takvim kartı istisna (ADR-0029 m9)." | hayır | metin: b7d4431 |
| 94 | :486–487 | Yükleme iskeleti; yetkisiz istek 403/404, negatif test | geçerli | ADR-0002 | — | hayır | — |
| 95 | :488 | "Gerekli API (bugün yok)": kişi özeti, tek görev, tek sınav | eski | Uçlar var: `src/app/api/people/[id]`, `tasks/[id]`, `exams/[id]` (ADR-0024 ve ADR-0028 Migration impact) | Satır çıkar | hayır | metin: b7d4431 (satır çıktı) |

### Do's and Don'ts (:490–509)

| # | DESIGN.md | Kural (kısa) | Durum | Kaynak | Önerilen yeni metin | Fatih? | Çözüldü |
|---|---|---|---|---|---|---|---|
| 96 | :494 | 390 ve 1440 px'te, iki rolle değerlendir | geçerli ama eksik | Kuyruk eşiği 1280 (ADR-0024 m1); envanter 1280'de 20+ sapma buldu | "390, 1280 ve 1440 px'te" | hayır | — |
| 97 | :495–500 | Bağlantı, geri bildirim, iskelet, sıra yönü, tek odak, tek kaynak | geçerli | — | — | hayır | — |
| 98 | :504–505, :507–508 | Kupa dili, kart içinde kart, `transition: all`, anlamsız kimlik numarası yok | geçerli | — | — | hayır | — |
| 99 | :506 | … "liste biçiminde takvim kullanma" | iç çelişki | #76 | #76 kararına göre | (#76) | metin: b7d4431 |
| 100 | :509 | Ar.Gör'e başkasının bilgisi yok; istisna kendi sınavındaki gözetmenler | geçerli | ADR-0002 m1a; :478 bununla çelişiyor (#91) | — | hayır | — |

**Bölüm kapsaması:** ön bölüm, Overview, Colors, Typography, Layout, Elevation, Shapes, Motion (Tema dahil), Components'in 16 alt bölümü, Bağlantılı içerik, Do's and Don'ts. Atlanan bölüm yok.

### Sayılar

Her satır yalnız ilk yazılı durumuyla sayıldı (betikle, bu dosyadan). Birden çok duruma düşen satırlarda ikinci durum sütunda yazılı.

| Durum | Satır |
|---|---|
| geçerli (eksik notlular dahil) | 55 |
| eski | 21 |
| kodda tutmuyor | 13 (#2, #12, #22, #25, #34, #41, #46, #49, #52, #59, #61, #79, #87) |
| çelişen | 6 (#7, #32, #58, #64, #80, #91) |
| iç çelişki | 5 (#5, #30, #40, #76, #99; #10 ayrıca iç çelişki taşır) |
| **Toplam** | **100** |

Fatih kararı gereken: **11 satır, 9 ayrı karar**: #7 · #23 (#25 bağlı) · #30 (#40 bağlı) · #32+#58 · #38 · #46 · #76 (#99 bağlı) · #79+#80 · #87.

Sözleşmedeki ölçü (b) "DESIGN.md ↔ ADR çelişen satır ≥ 6" doğrulandı: 6 çelişen satır var. Eski ve iç çelişki satırları da eklenince güncel olmayan satır sayısı **32**.

## 2. DESIGN.md'de olmayıp olması gereken UX kuralları

| # | Kural | Kaynak | Neden DESIGN.md'de olmalı |
|---|---|---|---|
| U1 | **Ekran tipleri:** Kuyruk, Rehber, Liste ve kayıt sayfası, Takvim, Sıra, Ayarlar; pencereler (görev, gerekçe/onay). Her tipin masaüstü ve telefon biçimi | gezinme-modeli §1, §5 (20 adres → 6 tip + 2 pencere) | Halka 2: E3.5 Sıra'yı tipe bağlamak yerine ADR'ye ayrı satır yazdı (sözleşme v2) |
| U2 | **Nesne başına tek kayıt görünümü:** içerik her yerde aynı, yalnız kap değişir; iç içe ilişkiler | gezinme-modeli §2, ADR-0028 m1 ve m6 | Kayıt anatomisi (:388) yalnız görünüşü veriyor |
| U3 | **Kayıt kaynak ekranda açılır, menü değişmez;** açılış tablosu (kaynak ekran → eşikte / eşik altında) | ADR-0029 m1–2, AGENTS.md altın kural 8 | Katalogun ana ekseni. Bugün DESIGN.md Peek'i anlatıyor |
| U4 | **Kayıttan kayda aynı kapta yığılır;** "‹ önceki kaydın adı"; yığında var olana basınca yığın kısalır; "Kendi ekranında aç" | ADR-0029 m3, m5 | :390 ve :402 bunun tersini söylüyor |
| U5 | **Geri = kapat = Esc;** kaynaksız açılışın hedefleri (kişi, görev, sınav, duyuru) | ADR-0029 m4, ADR-0028 m3 | — |
| U6 | **Adreste iki katman:** ekran seçimi (`kayit=`, kişi yolu) ve açık kayıt (`acik=`); eski `peek=` yönlendirmesi; bulunamayan kayıt | ADR-0029 m6, ADR-0024 m5 | :294 eski |
| U7 | **Bölüm değişince açık kayıt kapanır** (Dekan) | ADR-0029 m7, ADR-0024 m6 | — |
| U8 | **Her kayıt bağlantısı tek gezinme parçasından geçer;** ekran adrese kendisi itmez | ADR-0029 m8 | Halka 5–6: ekranların kendi geçişini yazmasını kural durdurur |
| U9 | **Kuyruk davranışı:** seçim replace, geçiş push; açılışta ilk bildirim adrese yazılmaz; ok tuşları; telefonda listeden kayda push | ADR-0024 m3, m4, m9, m10 | :402 bunların yalnız bir kısmını taşıyor |
| U10 | **Rehber:** Ar.Gör'de liste çizilmez, kişi sayfası Görevlendirme sırası kalemine bağlanır | ADR-0028 m4 | Menü seçimi kuralı |
| U11 | **Kesilmiş liste yerinde genişler** ("Tümü (N)"), her kayıtta genel kural | gezinme-modeli §3.1 | Bugün yalnız Onaylar ve kişi kaydında yazılı |
| U12 | **Telefonda yan yana bölme yok;** alttan sayfa yalnız pencereler için (Takvim istisnası adlı) | gezinme-modeli §3.3, ADR-0029 m9 | :373 ve :485 alttan çekmece diyor |
| U13 | **Üç medya sorusu ayrı:** yerleşim genişliğe, dokunma boyutu dokunmatiğe, katman türü genişlik + ince imlece bakar; tek yerde (`media.ts`, `useQueueSplit`) | ADR-0009 m1, ADR-0017 uygulama notu, ADR-0024 m8 | Eşiklerin tek kaynağı |
| U14 | **Yüzen katman konumu tetikleyiciden türetilir;** sabit koordinat yok | ADR-0016 m3 | — |
| U15 | **Görev penceresi:** kişi listesi sıraya göre, "Barem" tek soru, adlar, Select telefonda alttan, pencere üstte sabit | ADR-0021 m1–5, ADR-0016 m5 | :378 yalnız şeridi anlatıyor |
| U16 | **Hesap menüsü tek liste, iki biçim;** klavye kancası; açık alttan sayfada bildirim üstte | ADR-0009 m2, m3, m6 | — |
| U17 | **Boş, hata ve bulunamadı durumları:** `EmptyLine`, `ErrorBlock`, `RecordMissing`; kap "bulunamadı" deyip seçime iner | ADR-0029 m6; parçalar `design-system/` | DESIGN.md'de yalnız odak kartının boş satırı var (:382) |
| U18 | **Kalıp kataloğu ve "var olanı kullan":** kalıp → parça; yeni kalıp yalnız ADR ile; skill'ler yalnız katalogda karşılığı olmayan biçimi seçer | sözleşme K2, §7.4; ADR-0027 (daraltılacak) | Halka 3 ve 5'in kök kontrolü ([kalip-katalogu-taslak.md](kalip-katalogu-taslak.md)) |
| U19 | **Görsel kalite kapısı:** yalnız tasarım sistemi parçaları; ölçüm; bağımsız inceleme; Fatih'in gözü | gezinme-modeli §8, ekran-listesi §4 | Bugün spec'lerde, DESIGN.md'de değil |
| U20 | **Kaynak öncelik sırası:** DESIGN.md > ADR (gerekçe) > ürün temeli belgeleri (niyet) > spec | sözleşme karar 1 | :196 yalnız tuval > DESIGN.md sırasını veriyor |
| U21 | **Gezinme yürüyüşü:** geçiş ekleyen iş yürüyüşe satır ekler | ADR-0029 m10 | Do's listesine bir satır |

## 3. Değişmiş ama Status'u işaretsiz ADR'ler

Hepsinin Status satırı yalnız "Accepted". Sözleşme 2 tane sayıyordu (0024, 0028); ölçülen **8**.

| ADR | Değişen madde | Değiştiren | Önerilen Status satırı |
|---|---|---|---|
| ADR-0004 | m4 (referanslar: Notion, Raycast, Vercel), m5 (önizleme + "aç" ile sayfa), m6 (tuval) | ADR-0006 m6 (tek referans Linear); ADR-0029 (açılış biçimi); tuval erişilemiyor | "Accepted; m4 ADR-0006 m6 ile, m5 ADR-0029 ile değişti" |
| ADR-0006 | m7 (tuval bağlayıcı; köşe 4/8/12; "Puanlar" sekmesi; Triage çubuğu kaydın üstünde) | ADR-0013 m1; E2 (ad "Sıra"); DESIGN.md (çubuk altta); sözleşme karar 1 (bekliyor) | "Accepted; m7 köşe ADR-0013 ile, sekme adı E2 ile değişti" |
| ADR-0009 | m5 (1024–1279'da üstüne biner, ≥1280 yan yana) | ADR-0017 m2 (her genişlikte üstüne biner), ADR-0024 (Onaylar), ADR-0029 m2 ve m9 (yalnız Takvim ve Gelen kutusu) | "Accepted; m5 ADR-0017, ADR-0024 ve ADR-0029 ile değişti" |
| ADR-0012 | m2 (`ink-secondary` ton 255) | ADR-0018 m1 (ton 195) | "Accepted; m2 renk tonu ADR-0018 ile değişti" |
| ADR-0016 | m2 (Peek ≥1280'de liste yanında) | ADR-0017 m2, ADR-0024, ADR-0029 | "Accepted; m2 ADR-0017, ADR-0024 ve ADR-0029 ile değişti" |
| ADR-0017 | m2 (panel üstüne biner) | ADR-0024 (Onaylar), ADR-0028 m5 (Personel), ADR-0029 m2 (Sıra, Görevler) | "Accepted; m2 yalnız Takvim ve Gelen kutusunda geçerli (ADR-0029 m9)" |
| ADR-0024 | m2 (diğer ekranlarda Peek E3–E4'e kadar; yalnız kişi için not var), m3 ve m10 (kayıttan geçiş sayfa geçişi) | ADR-0029 m2 ve Consequences | "Accepted; m2 (Görevler, Sıra), m3 ve m10 ADR-0029 ile değişti" |
| ADR-0028 | m2 (kişi için her yerde sayfa geçişi), m3 (kaynağa dönüş) | ADR-0029 Consequences ("madde 2 ve 3 bu kararla değişir") | "Accepted; m2 ve m3 ADR-0029 ile değişti, m1 kaynaksız açılış adresi olarak kalır" |

Doğru işaretli olanlar: ADR-0022 ("Superseded by ADR-0028") ve ADR-0023 ("kısmen uygulandı").

Karara bağlı ve henüz değişmemiş olanlar (işaret gerekmez, izlenir):
- ADR-0027: sözleşme karar 2 onaylanırsa daralır.
- ADR-0029 m2'nin Sıra satırı: sözleşme karar 3.
- ADR-0017 m4: E5.
- ADR-0021 m1: E6.

ADR dışında işaretsiz kalan belgeler:
- `gezinme-modeli.md`: §3 kural 2 ve §1'deki "Peek kalkar" ADR-0029 ile değişti, belgede not yok.
- `degismezler.md`: A1, A2 ve A4 kararlandı (ADR-0024, ADR-0028, ADR-0029), hâlâ "A" duruyor.

## Dışarıda kalan

- Kod düzeyindeki ölçümlerin hepsi envanterden alındı, yeniden ölçülmedi. Envanterin #77 sayımı (Takvim kartı "uymayan") bu mutabakata göre yanlış; düzeltilmesi önerilir.
- "Ölçülmedi" işaretli 9 satır kontrol edilmedi: boşluk, düğme, 5 boyut, tarih biçimi, gezinme ikonları, filtreler, tek vurgu, kontrast. Üst seçenek: envanter betiğine bu kurallar için ölçüm eklenir (~30 dk).
- Önerilen yeni metinler tek cümlelik taslaktır; DESIGN.md'ye işlenmeleri Fatih'in 9 kararından sonra gelir.
- `--radius` 10 px kalıntısı ve `features/points/components/person-record-page.tsx`, ADR-0028'in "kullanılmaz kalır" dediği eski kap olabilir. Kullanımları doğrulanmadı. Bu yüzden silme yalnız öneri olarak duruyor.
- Bu brif `ambition` skill'i çağrılmadan yazıldı; alt ajan Fatih'le ön mutabakat kuramıyor.
