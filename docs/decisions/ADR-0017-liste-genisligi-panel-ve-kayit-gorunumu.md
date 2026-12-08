# ADR-0017 — Liste tam genişlik, panel üstüne biner, kayıt değerleri tek stil, takvim kartı "Aç"

**Status:** Accepted; Değişti: ADR-0024, madde 2; ADR-0028, madde 5; ADR-0029, madde 2 ve 9 (madde 2: panel listenin üstüne yalnız Gelen kutusunda biner; Takvim'in Peek istisnası ADR-0042 ile kalktı; Onaylar, Personel ve Sıra kuyruk yerleşimini, Görevler ve Duyurular E4'e kadar Peek'i kullanır); Değişti: madde 4, ADR-0042 (telefonda Takvim olay kartı kalkar, dokununca kayıt doğrudan tam sayfa açılır)

**Date:** 2026-12-04

## Context

improve-ui tur 2 ölçümü (`local-artifacts/olcum/2026-12-03-tur2/`), 8 ekran × 2 rol × 5 cihaz + açık durumlar üzerinde yapıldı:

- 8 ekranda içerik 5 farklı genişlikte duruyor (sağ kenar 849–1399 px). Ana düğme sayfadan sayfaya 550 px kayıyor. Sınır 17 yerde, 5 ayrı değerle yazılı. DESIGN.md "liste sütunu en fazla 720 px" diyor; onaylı Faz 2 planının L paketi "masaüstünde kalkar" diyor.
- 1280 px ve üstünde kayıt paneli (Peek) açılınca içerik sağdan 452 px daralıyor (`globals.css`, `body:has(...) #main-content`). Takvim hücreleri 160'tan 100 px'e iniyor, düğmeler 420 px kayıyor.
- Panelde değer sütunu iki stilde: "Ne zaman/Nerede" 15/600 en koyu, diğerleri 14/450. Arada 20 px boşluk var. Bu kayıt ızgarası tasarlanırken (brief §9.3, "KayitIzgara") bilerek seçilmişti. Linear'da bütün değerler tek stilde (13/500), önizleme başlığı 18/500.
- Takvimde sınav önce kart açıyor (150 ms büyüyerek, ADR-0013 madde 5'e aykırı). Kartın kalemi "Düzenle" adını taşıyor ama paneli açıyor; panelde ayrıca "Düzenle" var.

Rapor seçenekleri çizili sundu; Fatih 2026-12-04'te dördünde de önerilen seçeneği onayladı ("evet").

## Decision

1. **Liste tam genişlik (1-A).** Masaüstünde liste, tablo ve ızgaralar panelin tamamını kullanır. Liste satırı masaüstünde tek satırdır: ad solda; meta, durum ve değer sağda; satır 44 px. Telefonda iki satır kalır. Ana eylem düğmesi her sayfada panelin sağ üstündedir. Okuma bloğu (paragraf, form, odak kartı) tek bir okuma genişliği token'ıyla sınırlanır; ekran kendi sayısını yazmaz.
2. **Panel üstüne biner (2-X).** Kayıt paneli açılınca içerik daralmaz; panel listenin ya da takvimin üstünde yüzer (Linear). Açık kayıt listede ve takvimde işaretlenir.
3. **Kayıt değerleri tek stil (3-B).** Kayıt ızgarasında bütün değerler aynı rolde. Anahtar satırlar sıralamada önde kalır, ama büyük/koyu stil ve fazladan boşluk kalkar. Panel ve pencere başlıkları bir basamak küçülür (`focus-title` 20/600 → 18/500). Kayıt eylemleri (düzenle; sil "•••" menüsünde) panel başında, kapatma düğmesinin yanında durur. Bu, brief §9.3'teki "anahtar değer" stilinin yerini alır.
4. **Takvim kartı kalır, "Aç" olur (4-K1).** Sınava tıklayınca kart masaüstünde anında açılır. Kartın kayda götüren düğmesi "Aç" yazar. Kart, paneldeki ilk satırları aynı biçimle gösterir. Gözetmen sayısı her yerde "3 atandı · 2 gerekli" biçiminde yazılır.

Uygulama ayrıntısı (ajan kararı): ADR-0009'un üç sorusu ayrı kalır: yerleşim genişliğe, dokunma boyutu dokunmatiğe, katman türü (Peek, açılır menü, önizleme kartı) genişlik + ince imlece bakar. JS'te her sorgu bir kez yazılır (`design-system/media.ts`). Rapordaki "tablette karışık katmanlar" bulgusu yeniden sınandı ve bu kurala uygun çıktı.

## Alternatives considered

- **1-B, her sayfada 720 px sütun:** sağda 400 px boşluk kalır; takvim istisna olarak kalır; satır iki satır olduğu için ekrana daha az kayıt sığar.
- **2-Y, panel açılınca yer aç (bugünkü):** tam genişlik listeyle her listeyi takvim gibi sıkıştırır.
- **3-A, anahtar satırlar büyük kalır:** öne çıkarma korunur, ama değer sütununda iki stil ve görünmeyen bölüm sınırı kalır.
- **4-K2, doğrudan panel:** tek adım, ama takvimde hızlı bakış için her seferinde panel açılır ve sağdaki günleri örter.

## Consequences

Liste ekranları dikeyde ve yatayda daha çok kayıt gösterir; düğmeler yerinde durur. Panel, tam genişlik listede satırların sağ ucunu (meta, değer) örter. Açık satırın işareti ve adı görünür kalır. `focus-title` değişikliği pencere ve panel başlıklarının hepsine yansır. DESIGN.md'nin "720 px" ve kayıt ızgarası satırları güncellenir. Eski sekme bileşeni (`ui/tabs.tsx`) kullanılmaz hâle gelince silinir (Fatih kart 2 ile onayladı).

## Migration impact

Yalnız arayüz: `globals.css` token ve kuralları, `app-shell`, `row`, `page-header`, `record-grid`, `record-container`, liste ekranlarının sarmalayıcıları, takvim kartı. Veri, API ve şema yok.

## Evidence

Rapor (karar aracı, geçici): `$TMPDIR/arayuz-inceleme-20261204-0010.html`; örneği skill'de `assets/ornek-rapor-kararlar.html`. Ölçüm: `local-artifacts/olcum/2026-12-03-tur2/once/olcum.json`, `…/panel/panel.json`. Spec: [2026-12-04-improve-ui-tur2-spec.md](../superpowers/specs/2026-12-04-improve-ui-tur2-spec.md). İlgili: ADR-0009, ADR-0012, ADR-0013, ADR-0016.
