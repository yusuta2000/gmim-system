# Bilet takibi: yerel markdown

Biletler `.scratch/` altında yerel markdown dosyalarında, spec'ler git içinde `docs/specs/` altında tutulur.

`.scratch/` git dışındadır: biletler yalnız bu bilgisayarda durur. Spec'ler ve kararlar git'tedir; repo sahibi de onları görür.

## Kurallar

- **İş başına bir klasör:** `.scratch/<is-kisa-adi>/`.
- **Spec:** `docs/specs/YYYY-MM-DD-<is-kisa-adi>.md`. Biletler spec'e bu yolla bağlanır.
  - Projenin AGENTS.md kuralı gereği her spec şunları taşır: "Skill sırası", dosya sahipliği, etki alanı.
  - **Etki taraması** (ADR-0032): her spec `## Etki` bölümünde beş satırlık tabloyu taşır (ekran tipleri, kalıplar, ortak parçalar, değişen kararlar madde düzeyinde, DESIGN.md bölümleri). Biçim `docs/decisions/TEMPLATE.md`'de. `bun run docs:check` 2026-12-06'dan sonraki spec'lerde bölümü arar; bölümsüz spec düşer.
  - Ekran işinde ayrıca görsel kalite kapısı aranır: `docs/design/urun-temeli/gezinme-modeli.md` §8.
- **Bilet:** her bilet ayrı bir dosyadır, `.scratch/<is-kisa-adi>/issues/<NN>-<kisa-ad>.md`, `01`'den başlayarak numaralanır. Tek dosyada bilet listesi yazılmaz.
- **Durum:** dosyanın başındaki `Status:` satırında tutulur. Etiket adları `triage-labels.md` dosyasında.
- **Yorumlar ve konuşma geçmişi:** dosyanın sonuna, `## Comments` başlığı altına eklenir.

## Bir skill "bilet takibine yayımla" dediğinde

- **Bilet:** `.scratch/<is-kisa-adi>/issues/` altına yeni bir dosya yaz; klasör yoksa oluştur.
- **Spec:** `docs/specs/` altına yaz; `.scratch/<is-kisa-adi>/spec.md` dosyasına yalnız yolunu koy.

## Bir skill "ilgili bileti getir" dediğinde

Verilen yoldaki dosyayı oku. Kullanıcı çoğu zaman yolu ya da numarayı doğrudan verir.

## Wayfinding işlemleri

`/wayfinder` kullanır. Harita bir dosyadır; her bilet için ayrı bir alt dosya vardır.

- **Harita:** `.scratch/<is>/map.md`. Bölümleri: Destination, Notes, Decisions so far, Not yet specified, Out of scope.
- **Alt bilet:** `.scratch/<is>/issues/NN-<kisa-ad>.md`, `01`'den başlayarak numaralanır, soru gövdede yazılır.
  - `Type:` satırı türü söyler: `research`, `prototype`, `grilling` ya da `task`.
  - `Status:` satırı durumu söyler: `open`, `claimed` ya da `resolved`.
- **Engel:** dosyanın başında `Blocked by: NN, NN` satırı. Bilet, listelediği bütün dosyalar `resolved` olunca açılır.
- **Ön cephe:** `.scratch/<is>/issues/` altında açık, engelsiz ve sahipsiz dosyalar. Numarası en küçük olan önce alınır.
- **Sahiplenme:** işe başlamadan önce `Status: claimed` yaz ve kaydet.
- **Kapatma:** cevabı `## Answer` başlığı altına ekle, `Status: resolved` yaz. Sonra haritanın "Decisions so far" bölümüne bir satırlık özet ve bağlantı ekle.

Örnek harita: `.scratch/urun-temeli/map.md`.
