# ADR-0013 — Linear sayfa düzeni (masaüstü ve telefon) ve tek köşe ölçeği

**Status:** Accepted; Değişti: ADR-0031, madde 5 (madde 2: içerik paneli kıl çizgi ve tek, çok hafif gölge taşır); ADR-0035, madde 1 (madde 1: tam yuvarlak listesine anahtar girer)

**Date:** 2026-12-03

## Context

Faz 1 (ADR-0012) yazı, renk ve hareketi Linear'a hizaladı. Fatih: "sayfa düzeninde de Linear'ı örnek alalım", "telefon da değişmeli, masaüstü ile kopukluk olmasın", "bazı yerlerde köşe kıvrımlı, bazı yerlerde sivri; kıvrımlar bile farklı oranda". Linear'ın sayfa iskeleti ve açılan katmanları ölçüldü ([Linear referansı](../design/linear-referans/README.md), "Sayfa düzeni ve açılan katmanlar"). Köşe denetimi (`local-artifacts/olcum-araclari/kose-denetimi.mjs`): ekranda 0, 4, 8, 10, 12 px; kodda ayrıca 6 (`rounded-md`), 14 (`rounded-xl`), 3 px ve tanımsız `rounded-overlay` (takvim kartı köşesiz açılıyor). Kabuk (kenar çubuğu, üst çubuk) köşesiz.

## Decision

1. **Tek köşe ölçeği, üç değer:** 8 px (düğme, giriş, satır, sekme, durum etiketi, kenar çubuğu öğesi) · 12 px (yüzen katmanlar: menü, kart, önizleme, pencere, bildirim, odak kartı; ve içerik paneli) · tam yuvarlak (avatar, nokta, sayaç). 4 px `tag` ve diğer bütün değerler kalkar. Tablo ve takvim ızgarası hücreleri köşesizdir (ızgara çizgisi).
2. **Masaüstü kabuk:** sayfa zemini bir ton koyu; kenar çubuğu bu zeminde, kutusuz. İçerik **gömülü panelde** (8 px boşluk, 12 px köşe, kıl çizgisi). **Ortak üst çubuk kalkar:** bölüm, bildirim ve hesap kenar çubuğunun başına taşınır.
3. **Panel başlığı:** her sayfanın 44 px yapışkan başlık satırı; solda konum/başlık (`list-title`), sağda o sayfanın eylemleri. Liste sayfalarında büyük sayfa başlığı kalkar; büyük başlık yalnız kayıt sayfasında (`page-title`).
4. **Telefon aynı dili konuşur:** üst çubuk sayfanın başlığını ve eylemlerini taşır (bölüm adı değil); içerikte ayrı büyük başlık yok; alt sekme çubuğu kalır. Boyutlar ADR-0009'daki dokunmatik kurallara uyar (44 px hedef, 16 px giriş).
5. **Açılan katmanların hareketi:** sık açılanlar (menü, sağ tık, filtre, önizleme kartı) masaüstünde animasyonsuz; onay penceresi perdeli kalır (Linear ölçümü + Emil sıklık kuralı, ADR-0011).

## Alternatives considered

- Telefonu olduğu gibi bırakmak: Fatih reddetti (kopukluk).
- Durum etiketini 4 px tutmak: Linear'da 3–5 px değerleri çok seyrek; kontrolle aynı 8 px tek "küçük köşe" verir.

## Consequences

Kabuk (`app-shell`, `portal-toolbar`, `desktop-sidebar`, `mobile-bottom-nav`) ve `PageHeader` değişir; ekranlar `PageHeader` üzerinden aldıkları için ekran kodu az değişir. Liste sayfaları dikeyde ~70 px kazanır.

## Migration impact

Kod: kabuk, `PageHeader`, köşe token'ları, `ui/` kalıntılarının köşe sınıfları, menü hareketi. Veri ve API yok. DESIGN.md Layout, Shapes, Motion bölümleri.

## Evidence

[Linear referansı](../design/linear-referans/README.md) · köşe denetimi `local-artifacts/olcum/kose-denetimi.json` · spec [Faz 2](../superpowers/specs/2026-12-03-linear-sayfa-duzeni-spec.md).
