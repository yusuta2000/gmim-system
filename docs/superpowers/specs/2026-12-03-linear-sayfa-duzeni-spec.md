# Faz 2 — Linear sayfa düzeni ve tek köşe ölçeği — spec (2026-12-03)

**Hizmet ettiği sonuç:** portalın iskeleti Linear gibi okunsun; telefon ve masaüstü aynı dili konuşsun.
**Ölçü:** köşe denetimi (`kose-denetimi.mjs`) ekranda yalnız 8 / 12 / tam değerleri; ölçüm betiği (`arayuz-katman.mjs`) axe 0, taşma 0; liste sayfasında ilk satırın üst kenarı masaüstünde ≤ 110 px (bugün ~190), telefonda ≤ 120 px; ekran görüntüsü çiftleri Linear referans görüntüleriyle yan yana.
**Kararlar:** [ADR-0013](../../decisions/ADR-0013-linear-sayfa-duzeni-ve-kose.md). Ölçümler: [Linear referansı](../../design/linear-referans/README.md).

## Paketler ve sıra

| # | Paket | Sıra | Dosyalar |
|---|---|---|---|
| K | Tek köşe ölçeği | 1 (hemen; küçük) | `globals.css` köşe token'ları, `ui/{tabs,input,textarea,toast,skeleton,hover-card}.tsx`, `month-grid.tsx` (`rounded-overlay`), `app-shell.tsx` (atla bağlantısı), `tasks/page.tsx`, `status.tsx`, `segmented-switch.tsx`, DESIGN.md Shapes |
| S | Masaüstü kabuk + panel başlığı | 2 | `app-shell.tsx`, `portal-toolbar.tsx`, `desktop-sidebar.tsx`, `page-header.tsx`, `globals.css` (zemin) |
| T | Telefon kabuk | 3 (S'den sonra, aynı dosyalar) | `app-shell.tsx`, `portal-toolbar.tsx`, `mobile-bottom-nav.tsx`, `page-header.tsx` |
| G | Görünüm satırı (sekme + aramalı filtre menüsü) | 4, paralel | `tasks-screen.tsx`, `approvals-screen.tsx`, `calendar-screen.tsx`, yeni design-system modülü |
| L | Liste: tam genişlik, sayılı grup bandı, masaüstünde tek satır | 4, paralel | `row.tsx`, `section-label.tsx`, liste ekranlarının sarmalayıcıları |
| I | Gelen kutusu masaüstünde iki sütun | 5 | `dashboard-screen.tsx`, `inbox-*.tsx`, `record-container.tsx` |
| M | Sağ tık menüsü (görev satırı) + sık katmanlar animasyonsuz | 5, paralel | `row.tsx` (L'den sonra), `menu.tsx`, `globals.css` (`.ds-menu`) |
| R | Review + ölçüm | 6 | — |

S ve T aynı dosyalara dokunduğu için sıralı. G ve L ayrık dosyalarda paralel. I ve M, L'nin `row.tsx` değişikliği bitince.

## K — Tek köşe ölçeği

`--radius-tag` kalkar; `rounded-tag` kullanımları `rounded-control` olur. `rounded-overlay` = 12 px tanımlanır (ya da kullanım `rounded-panel`'e çevrilir). shadcn `--radius-sm/md/lg/xl` 8/8/12/12'ye eşlenir. `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-[3px]` ui dışı ve kalan `ui/` dosyalarında token'a çevrilir. İç içe kutuda iç köşe dıştan büyük olmaz. Kabul: köşe denetimi + `design-tokens.test.ts` köşe testi.

## S — Masaüstü kabuk

- Sayfa zemini `--canvas`'tan bir ton koyu: yeni token yerine mevcut `surface-sunken` kullanıldı (aynı iş; ADR-0016 uygulaması); kenar çubuğu bu zeminde, kenarlıksız.
- `main` gömülü panel: `m-2 ml-0`, 12 px köşe, kıl çizgisi, `--float-shadow` değil Linear'ın tek hafif gölgesi.
- Ortak üst çubuk masaüstünde kalkar; bölüm adı, bildirim ve hesap menüsü kenar çubuğunun başına (Linear'daki çalışma alanı satırı gibi).
- `PageHeader` panelin 44 px yapışkan başlık satırı olur: solda başlık `text-list-title`, `meta` başlığın yanında ya da kalkar (karar uygulamada, ekran görüntüsüyle), sağda `actions`. Odak dönüşü (`focus` hedefi `h1`) korunur: `h1` görünür küçük başlıktır.
- Kayıt sayfalarındaki büyük başlık (`RecordGrid` başlığı) değişmez.

## T — Telefon kabuk

Üst çubuk = sayfa başlığı + eylemler + bildirim/hesap; içerikteki 28 px başlık kalkar; alt sekme çubuğu kalır. **Linear'ın telefon uygulaması tarayıcıda açılmıyor:** Fatih'ten Linear iOS uygulamasının Inbox, liste, kayıt ve menü ekran görüntüleri istenir; gelmezse masaüstü ölçümlerinden türetilir ve rapora "türetildi" yazılır.


**Uygulama (2026-12-03 gece):** Linear iOS görüntüsü gelmedi; masaüstünden türetildi. Üst çubuk: solda avatar (hesap sayfası), ortada sayfa başlığı (`PageHeader` başlığı telefonda çubuğa yerleşir: `max-lg:fixed`, `text-key-value`, taşarsa "…"; yatay telefonda sayfada kalır), sağda zil ve kalem. Bölüm adı kalktı; dekan bölümü hesap sayfasından değiştirir. İçerikte büyük başlık yok; meta satırı ve eylemler sayfanın başında kalır. Telefonda gömülü panel yok (dar ekran). Kanıt: `local-artifacts/olcum/telefon-t/`, `local-artifacts/olcum/durum-matrisi-t/`.
## G, L, I, M

- **G:** solda görünüm sekmeleri (`SegmentedSwitch`), sağda filtre düğmesi; filtre menüsü en üstte arama alanıyla (Linear filtre menüsü). Telefonda mevcut alttan çekmece kalır, aynı sekme satırı üstte.
- **L:** liste `max-w-180` kalkar (masaüstü); bölüm adı Linear'daki gibi hafif zeminli bant + sayı ("Onay bekleyen 3"); masaüstünde satır tek satır (başlık solda, meta ve değer sağda), 44 px. Telefonda iki satır kalır (okunurluk).
- **I:** masaüstünde solda 400 px liste, sağda seçili kaydın ayrıntısı; açılışta en acil iş seçili (odak kartının görevi). ADR-0006 madde 8 "tek odak" bununla korunur; madde 8'e not düşülür.
- **M:** görev satırında sağ tık menüsü: Aç, Kabul et / Reddet (yetkiye göre), Bağlantıyı kopyala; her öğede klavye kısayolu yazılır. Menü, sağ tık ve önizleme kartı masaüstünde animasyonsuz; onay penceresi perdeli.

## Skill sırası

1. K: `better-ui` → `tdd`.
2. S, T: `better-layout` → `impeccable` (layout) → `ui-sdk` (menü, odak) → `tdd` → `better-accessibility`.
3. G, L: `codebase-design` → `better-layout` → `tdd`.
4. I, M: `ui-sdk` → `better-accessibility` → `improve-animations` (Emil, hareket) → `tdd`.
5. R: `code-review` → `better-interface` (bağımsız görsel inceleme, yalnız ekran görüntüleriyle) → ölçüm betikleri.

## Çerçeve dışı

⌘K komut menüsü (Fatih: erişilebilirlik kısayol sayısı değil). Silinen `ui/` dosyalarının bağımlılıklarını `package.json`'dan kaldırmak (ayrı onay).
