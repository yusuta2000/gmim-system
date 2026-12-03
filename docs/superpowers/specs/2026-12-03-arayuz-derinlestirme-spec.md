# Arayüz derinleştirme ve Linear hizası — spec (2026-12-03)

**Hizmet ettiği sonuç:** portal Linear kadar sakin ve tutarlı görünsün; bir tasarım kuralı tek yerde değişsin, her ekrana gitsin.
**Ölçü:** aynı ölçüm betiğiyle (`local-artifacts/olcum-araclari/arayuz-katman.mjs`) önce/sonra: metin koyuluk basamağı 2 → 3, normal ağırlık 400 → 450, ekran başına yazı boyutu ≤ 5, axe 0 ihlal korunur, yatay taşma 0 korunur; kodda elle yazılmış ağırlık (ui/ dışı) ~68 → ≤ 10, etiket dizesi kopyası 16 → 0, elle hata satırı ~15 → 0.
**Bu belgeyle verilen karar:** altı adayın sırası ve kimin hangi dosyada çalışacağı. Tasarım kararları [ADR-0012](../../decisions/ADR-0012-linear-olculerine-hizalama.md).

Kaynak: [arayüz mimarisi raporu](../../logbook/2026/2026-12-03-arayuz-derinlestirme.md) (rapor HTML'i geçici klasörde; özeti logbook'ta) · [Linear ölçümü](../../design/linear-referans/README.md) · ADR-0006, ADR-0009, ADR-0010, ADR-0011.

## Adaylar ve sıra

| # | Aday | Yapan | Sıra |
|---|---|---|---|
| T | Temel: metin rolleri, üç koyuluk basamağı, değişken Inter, renk sözlüğü, süre token'ları, Peek ve hover (aday 1 token kısmı, 3, 6) | ana oturum | 1, tek başına (her şey buna dayanır) |
| A | Alan modülü + form ve işlem ekranlarında rol temizliği (aday 2) | alt ajan, Opus orta efor | 2, paralel |
| B | Durum modülü + takvim dosyalarında rol temizliği (aday 5) | alt ajan, Sonnet orta efor | 2, paralel |
| C | Başlık ve rol temizliği: kabuk, kayıt, puan, rapor, hesap (aday 1 ekran kısmı) | alt ajan, Sonnet orta efor | 2, paralel |
| D | Silme: kullanılmayan `ui/` dosyaları, ölü modüller, `framer-motion` (aday 4) | ana oturum | 3, Fatih onayladı (2026-12-03), yapıldı |
| R | Review: kod incelemesi + bağımsız arayüz incelemesi + hareket incelemesi + ölçümün tekrarı | ana oturum + alt ajanlar | 4 |

Paralel kural: A, B ve C aynı çalışma klasöründe, birbirinin dosyasına dokunmadan çalışır. Her biri yalnız kendi dosyalarının testlerini koşar (`bunx vitest run <yollar>`); tam test ve build R'de bir kez koşulur. Commit yok; commit ve push Fatih'in onayıyla R'den sonra.

## Dosya sahipliği

- **T:** `src/app/globals.css`, `src/app/layout.tsx`, `DESIGN.md`, `src/components/design-system/design-tokens.test.ts`, `src/app/globals.test.ts`.
- **A:** yeni `src/components/design-system/field.tsx` (+ test, `index.ts` dışa aktarımı), `src/app/portal-client.tsx`, `src/features/tasks/components/{task-form,tasks-screen,task-record}.tsx`, `src/features/calendar/components/{exam-form,supervisor-actions}.tsx`, `src/features/dashboard/components/{inbox-user,inbox-manager}.tsx`, `src/features/approvals/components/approvals-screen.tsx`, `src/features/people/components/people-screen.tsx`, `src/features/management/{absence/absence-screen,periods/periods-screen,categories/categories-screen,import/import-screen}.tsx`, `src/features/announcements/components/{announcements-screen,announcement-record}.tsx`; bunların testleri.
- **B:** `src/components/design-system/{status,row,record-grid,month-grid}.tsx`, `src/features/calendar/components/{event-card,exam-record,calendar-month,calendar-screen}.tsx`; bunların testleri. `index.ts`'e yalnız kendi yeni dışa aktarımı.
- **C:** `src/components/app-shell/{app-shell,portal-toolbar,route-error}.tsx`, `src/components/design-system/{action-bar,focus-card,nav-item,notice,person-record,point-row,record-container,section-label,page-header}.tsx`, `src/components/entity/entity-records.tsx`, `src/components/navigation/{desktop-sidebar,more-list}.tsx`, `src/features/account/account-screen.tsx`, `src/features/points/components/points-screen.tsx`, `src/features/reports/reports-screen.tsx`, `src/app/not-found.tsx`, `src/app/parcalar/showcase.tsx`, görev ret sayfası (`task-reject-page.tsx`); bunların testleri.
- `index.ts` çakışması: A ve B yalnız kendi satırlarını ekler; T bitince dosya sabittir.

## T — Temel (ADR-0012)

1. `layout.tsx`: Inter `weight` kaldırılır (değişken yazı tipi).
2. `:root`: `--ink-secondary`, `--dark-ink-secondary`; `ink-subtle` kaldırılır (DESIGN.md ön bölümü ve token testi birlikte).
3. Rol yardımcıları renk taşır: başlık rolleri ve `list-title`, `key-value`, `figure` → `ink`; `body` → `ink-secondary`; `meta`, `section-label`, `label` → `ink-muted`. Ağırlık: `body`/`meta` 450; `list-title`/`label`/`section-label` 500. Masaüstü `list-title` 13 px, `section-label` 13 px. Yeni `text-label`.
4. Doğrulama: rol yardımcısı + açık renk ezmesi (`text-meta text-ink`) yan yana kullanıldığında ezme kazanır — build çıktısında sıra kontrol edilir; kazanmıyorsa rol rengi `:where()` ile düşük öncelikli verilir.
5. Süre token'ları `--dur-*` `@theme static` içinde; `ds-*` kuralları ve `pressable` token'dan okur.
6. Peek: `(min-width: 1024px) and (pointer: fine)` içinde `.ds-peek` açılış/kapanış animasyonu `none`.
7. Hover: `.ds-row` ve gezinme öğesinde `:hover` geçiş süresi 0, temel durumda `--dur-micro`.
8. Hata rengi: `--danger` form hatası; kontrast ölçülür (≥ 4.5:1 surface ve canvas üstünde).
9. Kullanımı 0 olan "geçiş: E4" takma adları silinir (liste raporda).

Bitti: token testleri geçer; DESIGN.md tabloları ADR-0012 ile aynı.

## A — Alan modülü

Interface (tasarım alt ajanda kesinleşir, önce ui-sdk `Field` incelenir): `Field({ label, hint?, error?, children })` — kontrolün `id`, `aria-describedby`, `aria-invalid` bağlarını kendisi kurar; hata satırı `role="alert"`, `text-meta text-danger`; etiket `text-label`. Kontrol görünüşü tek yerde (`fieldControl` ya da ui-sdk Field.Control): yükseklik `--control-h`, dokunmatikte 16 px yazı (ADR-0009), odak çerçevesi genel kural. Ret gerekçesi üçlüsü (etiket + metin alanı + hata) aynı modülle.
Her sahip dosyada: elle etiket dizesi, kontrol dizesi ve hata satırı modüle geçer; elle `font-*`, `text-status-rejected-ink` (hata anlamında), `text-ink-subtle` temizlenir; rolün zaten verdiği renk ve ağırlık tekrar yazılmaz.
Testler: modülün interface'i üzerinden (etiket tıklayınca odak, hata okunur ve alana bağlı, dokunmatik boyut sınıfı); ekran testleri geçmeye devam eder.

## B — Durum modülü

`status.tsx` tek durum modülü olur: `Status({ status, variant: 'tag' | 'text' })` (eski `StatusTag`/`StatusText` adları geriye uyumlu dışa aktarım olarak kalabilir; A ve C'nin dosyaları onları çağırıyor). Renk + etiket her zaman birlikte. Takvimdeki satır içi `text-status-*-ink` span'ları modüle geçer. `month-grid.tsx:280` ile `calendar-screen.tsx:65`'teki aynı görünüm değiştirici tek modüle iner. Sahip dosyalarda elle `font-*` temizlenir.

## C — Başlık ve rol temizliği

- Sayfa başlığı her ekranda `PageHeader`'dan; elle `<h1 className="text-page-title">` kalmaz (`account-screen`, `more-list`, `not-found`, `route-error`).
- Bölüm adı her yerde `SectionLabel`; elle yazılan 8 bölüm başlığı modüle geçer (gerekirse `SectionLabel`'a tek bir aralık seçeneği eklenir).
- Başlık seviyesi ile görünüş tutarlı: alt seviye üst seviyeden ağır ya da büyük değil (`reports-screen` h3 12/600 > h2 14/500 düzeltilir).
- Odak kartında tarih kart başlığından büyük olmaz (DESIGN.md "figure" satırı buna göre güncellenir: tarih `key-value`).
- Başlık gibi duran ama başlık olmayan metin (`points-screen.tsx:64`, `entity-records.tsx:182`, `account-screen.tsx:106`) ya doğru başlık olur ya rol yardımcısıyla düz metin.
- Elle `font-*` ve renk ezmeleri temizlenir; `status-badge.tsx` dokunulmaz (D'de silinecek).

## D — Silme (onay bekler)

Liste raporda ve sohbette gösterilir: `src/components/ui/` içinde hiçbir ekranın ve design-system modülünün çağırmadığı dosyalar (`grep` çıktısıyla), `status-badge.tsx`, `ActionButtons`, `framer-motion` bağımlılığı. Fatih onaylamadan silinmez.

## R — Review ve doğrulama

1. `bun run test`, `bun run lint`, tip kontrolü, `bun run build`.
2. Ölçüm betiği yeniden (yerel dev sunucusu, staging verisi): önce/sonra tablosu; axe 0; taşma 0; ekran görüntüsü çiftleri.
3. `code-review` (mattpocock): değişiklik bu spec'e ve depo standartlarına göre.
4. Bağımsız arayüz incelemesi: işi yapmayan bir alt ajan, yalnız önce/sonra ekran görüntüleri + `better-interface` kurallarıyla.
5. Hareket: `review-animations` (Emil) Peek ve hover değişikliğine.
6. Bulunanlar düzeltilir, ölçüm tekrarlanır.

## Skill sırası

1. T: `better-typography` → `better-colors` → `improve-animations` (Emil, ADR-0011) → `tdd`.
2. A: `codebase-design` → `ui-sdk` → `better-accessibility` → `tdd`.
3. B: `codebase-design` → `better-colors` → `tdd`.
4. C: `better-typography` → `impeccable` (typeset) → `tdd`.
5. R: `code-review` → `better-interface` → `review-animations` → `break-ui` (yalnız değişen satır ve alanlarda uzun metin).
6. Kayıt: `domain-modeling` (GLOSSARY'ye "Metin rolü", "Alan", "Durum") → changelog → logbook.

## Çerçeve dışı

Arayüz metni envanteri (`better-writing`), kullanılabilirlik yürüyüşü, koyu temanın ölçümü, DUİM/Başkan/Dekan rolleri; liste satırı yüksekliğini 44 px'e çekmek (ölçülmedi).

## Durum (2026-12-03 akşam)

T, A, B, C, D ve R yapıldı; kanıt [logbook](../../logbook/2026/2026-12-03-arayuz-derinlestirme.md). D: 38 `ui/` dosyası, `sonner.test.tsx`, `status-badge.tsx` (+ testi), kart CSS kuralı, kullanımı 0 kalan "geçiş: E4" takma adları ve `framer-motion` silindi. `ActionButtons` kullanıldığı için listeden çıkarıldı.

## Sonraki faz: Linear sayfa düzeni (Faz 2)

Fatih kararı (2026-12-03): **telefon da değişir**; masaüstü ile telefon arasında kopukluk olmamalı (ADR-0009'un boyut kuralları geçerli, düzen ikisinde aynı dili konuşur). Ölçümler [Linear referansı](../../design/linear-referans/README.md) "Sayfa düzeni ve açılan katmanlar". Ayrı spec ile yazılır; ortak üst çubuğun ve liste sayfalarındaki büyük başlığın kalkması dahil.
