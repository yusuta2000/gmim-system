# ADR-0012 — Linear ölçülerine hizalama: metin rolü, renk sözlüğü, hareket token'ı

**Status:** Accepted; Değişti: ADR-0018, madde 1 (madde 2: `ink-secondary` tonu 255 yerine 195)

**Date:** 2026-12-03

## Context

Linear tek tasarım referansıdır (ADR-0006 madde 6). 2026-12-03'te Linear'ın gerçek uygulaması tarayıcının hesapladığı stil değerleriyle ölçüldü ([linear-referans](../design/linear-referans/README.md)). Bizim 8 ekran aynı tarifle ölçüldü (32 ölçüm). Fatih: "bizimki kaba geliyor, tasarım tarzını Linear benzeri yapalım". Ölçülen farklar:

- Linear metni üç koyuluk basamağında yazar (LCH L 9.8 başlık · 19.6 gövde/değer · ~38 meta/etiket). Biz iki basamakta yazıyoruz (8.3 · 36).
- Linear'ın normal ağırlığı 450; bizimki 400. Inter bizde sabit 400/500/600 dosyalarıyla yükleniyor.
- Bölüm etiketi Linear'da 13/500 soluk; bizde 12/600 soluk.
- Liste başlığı Linear'da 13/500; bizde masaüstünde 14/500.
- Linear'da önizleme (Peek) ve listeden kayda geçiş animasyonsuz; bizde Peek 260 ms kayarak açılıyor.
- DESIGN.md'nin "label" rolü ve süre token'ları (`--dur-*`) belgede var, kodda yok; ekranlar aynı değerleri elle yazıyor.

## Decision

1. **Metin rolü üç kararı birlikte taşır: boyut, ağırlık, koyuluk.** Rol yardımcıları (`text-page-title` … `text-section-label`, yeni `text-label`) varsayılan rengi de verir. Ekran yalnız farklı bir anlam gerektiğinde rengi ezer.
2. **Üç koyuluk basamağı:** `ink` (başlık, liste başlığı, değer vurgusu) · yeni `ink-secondary` `oklch(0.320 0.013 255)` (gövde metni) · `ink-muted` (meta, bölüm etiketi, alan etiketi). `ink-subtle` kaldırılır, kullanımları `ink-muted`'a gider. Koyu tema: `dark-ink-secondary` `oklch(0.840 0.008 255)`.
3. **Ağırlık:** Inter değişken yazı tipi olarak yüklenir. `body` ve `meta` 450, `list-title` ve `label` 500, `section-label` ve başlıklar 600.
4. **Masaüstü boyutları:** `list-title` 14 → 13 px, `section-label` 12 → 13 px (ağırlık 600 kalır). Telefon boyutları değişmez (ADR-0009).

   *Düzeltme (aynı gün, bağımsız görsel inceleme):* bölüm etiketi önce 13/500 yapılmıştı; 13/450 meta satırından ayırt edilemediği görüldü (DESIGN.md: "yalnız ağırlık farkı yetmez"). Linear grupları zeminli bantla ayırıyor, bizde bant yok; bu yüzden 600 korunur. Bant Faz 2'de (sayfa düzeni) gelirse yeniden bakılır.
5. **Renk sözlüğü tek katman:** bileşenler yalnız anlam token'ı kullanır. Form ve işlem hatası `danger`; `status-rejected-*` yalnız "reddedildi" durumu içindir. `ui/` klasörünün shadcn adları anlam token'ına yönlenmiş takma ad olarak kalır; kullanımı 0 olan "geçiş: E4" takma adları silinir (E4 kararı: "kullanım 0 olunca silinir").
6. **Hareket:** DESIGN.md'deki süreler CSS token'ı olur (`--dur-press` 120 · `--dur-micro` 150 · `--dur-short` 200 · `--dur-modal` 240 · `--dur-panel` 260 · `--dur-row` 220); ekranlar ve `ds-*` kuralları süreyi token'dan alır. Değerler değişmez; hareketin sahibi Emil seti (ADR-0011).
7. **Peek masaüstünde animasyonsuz açılır ve kapanır** (ince imleç, ≥ 1024 px). Gerekçe: Linear'da ölçülen değer "animasyon yok" ve Emil'in sıklık kuralı (günde onlarca açılan yüzey hareket etmez). Telefondaki alttan/yandan gelen kayıt sayfası hareketi kalır (mekânsal süreklilik).
8. **Hover vurgusu anında gelir, `--dur-micro` ile söner** (Linear `highlightFadeIn 0`, `highlightFadeOut 150ms`). Satır ve gezinme öğelerinde.

## Alternatives considered

- Linear'ın süre token'larını (100/250/350 ms) olduğu gibi almak: DESIGN.md'nin Emil ilkeleriyle seçilmiş süreleri zaten Linear'ın aralığında; ADR-0011 hareketi Emil'e verdi. Yalnız ölçülen iki davranış (Peek, hover) alındı.
- Gövdeyi Linear gibi 15 px yapmak: liste ve ayrıntıda 14 px okunaklı ve ölçülen tek büyük fark değil; değişiklik her ekranın yüksekliğini değiştirir.
- Rengi rol yardımcısına koymayıp ayrı sınıf bırakmak: bugünkü durum; 16 yerde aynı etiket dizesini doğurdu.

## Consequences

Metnin çoğu bir basamak açılır, liste başlığı küçülür; ekranlar daha sakin ve Linear'a yakın görünür. Rol yardımcısı renk taşıdığı için açık renk ezmesi (`text-ink-muted` vb.) Tailwind sıralamasında rol yardımcısından sonra gelmelidir; bu, build çıktısında doğrulanır. Değişken yazı tipi üç sabit dosyanın yerine tek dosya indirir.

## Migration impact

`globals.css`, `DESIGN.md` (ön bölüm ve tablolar), `layout.tsx` (yazı tipi), token testleri. Ekranlarda elle yazılmış ağırlık ve renk ezmeleri spec'teki adımlarla temizlenir. Veri ve API etkilenmez.

## Evidence

[Linear ölçümü](../design/linear-referans/README.md) · ölçüm betiği `local-artifacts/olcum-araclari/arayuz-katman.mjs` · spec [2026-12-03-arayuz-derinlestirme-spec](../superpowers/specs/2026-12-03-arayuz-derinlestirme-spec.md).
