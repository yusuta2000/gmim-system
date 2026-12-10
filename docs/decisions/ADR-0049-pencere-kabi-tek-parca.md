# ADR-0049 — Pencere kabı tek parça: görev penceresi `DecisionDialog`'un geniş kipine geçer (taslak)

**Status:** Proposed

**Date:** 2026-12-10

> Taslak: görünüşü değiştirir, karar Fatih'indir. Uygulanmadı.

## Context

DESIGN.md "Kalıp kataloğu" iki satırda iki pencere söylüyor: `pencere` → `DecisionDialog` (gerekçe, onay ve **form** pencereleri), `gorev-penceresi` → `TaskCompose`; adlı istisna "Görev penceresi kendi kabını çiziyor" (`TaskCompose` `DecisionDialog` yerine kendi penceresini kurar, bitiş E6). Görev penceresi prototipinin 4. turunda brif `DecisionDialog`'u adıyla verdi, ajan uydu, ama sonuç portalın geri kalanına benzemedi: büyük başlık. Neden ölçüldü:

| | `DecisionDialog` | `TaskCompose` |
|---|---|---|
| Başlık | `text-focus-title` (`decision-dialog.tsx:87`) | `text-meta` |
| Masaüstü genişlik | `lg:w-[30rem]` (`decision-dialog.tsx:83`) | `lg:w-[40rem]` (`kalip-uygunlugu.test.ts` IZIN) |
| Kap değerleri | parça | 6 ham değer `IZIN`'de |

Yani "kurala uydu" ile "doğru göründü" ayrışıyor çünkü katalogdaki pencere parçasının yalnız küçük karar biçimi var; görev penceresinin ihtiyacı olan geniş, sakin başlıklı biçim parçada yok (Hydrogen'in "katalogda eksik" listesi: "`DecisionDialog`'un geniş biçimi yok", `docs/istisare/2026-12-09-amac-ve-yol/sozlesme.md:183`). Ana oturumun kararı tek görev penceresi (görev atama, görev bildirimi, sınav gözetmenliği), ortada modal.

## Decision (öneri)

1. `DecisionDialog` bir kip alır: `size="compose"` (geniş, başlık `text-meta` ya da `text-list-title`, eylemler altta). Kip yeni kalıp değildir; `pencere` kalıbının görev penceresi için biçimidir. Manifestoda `pencere` satırı iki biçimi adıyla söyler.
2. `TaskCompose`'un kendi kabı kalkar; görev penceresi `DecisionDialog size="compose"` içinde `Field` ve `PropertySelect` ile kurulur. Adlı istisna "Görev penceresi kendi kabını çiziyor" ve `kalip-uygunlugu.test.ts`'teki 6 `task-compose.tsx` ham değeri aynı commit'te kalkar; `parca-kullanimi.test.ts` `IZIN`'den `pencere-kabi › task-compose.tsx` çıkar.
3. Katalogdaki `gorev-penceresi` satırının parça hücresi "`DecisionDialog size="compose"` + `Field` + `PropertySelect`" olur.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere (masaüstü ve telefon): Kalem, Görevler, Takvim'den açılan görev/gözetmenlik penceresi |
| Kalıplar | `pencere`, `gorev-penceresi`; adlı istisna "Görev penceresi kendi kabını çiziyor" kalkar |
| Ortak parçalar | `DecisionDialog` (yeni `size` kipi), `TaskCompose` (kabı kalkar) |
| Değişen kararlar | yok (taslak). Kabul edilince: kalıp kataloğu kararının madde 4'ündeki görev penceresi istisnası ve görev penceresi biçimi kararının madde 5'i; Status satırları o commit'te işaretlenir |
| DESIGN.md | yok (taslak). Kabul edilince: "Kalıp kataloğu" adlı istisnalar tablosu ve "4. Yüzen ve açılan katmanlar"; "Components" pencere bölümü |

## Alternatives considered

- **B. Görev penceresi kendi kalıbı kalır:** `gorev-penceresi` satırı `TaskCompose`'un kabını parça olarak adlandırır, `pencere` satırına "görev penceresi hariç" yazılır, istisna kalkar. Çelişki biter ama iki pencere kabı kalır; ajan hangisini seçeceğini satırdan okur. Daha az iş, iki bakım yeri.
- **C. Bugünkü hâl:** iki satır ve istisna. Prototip 4. tur gösterdi ki ajan "pencere" satırına uyunca yanlış görünen sonuç çıkıyor.

Öneri A: tek pencere kabı, ajan için tek doğru cevap.

## Consequences

`DecisionDialog`'a kip eklemek parça API'sini değiştirir (`vercel-composition-patterns`, Opus işi). Telefonda alttan sayfa davranışı aynı kalır.

## Migration impact

`TaskCompose` ve onu açan üç yer; görev penceresi prototipi (`prototip/gorev-penceresi`) bu kararla birleşir.

## Evidence

- `src/components/design-system/decision-dialog.tsx:83-87`; `src/test/kalip-uygunlugu.test.ts` IZIN (task-compose satırları).
- Prototip: `prototip/gorev-penceresi` `e7c687c` (4. tur).
- Ölçüm: `docs/istisare/2026-12-10-ajan-sistemi/olcum.md` (d).
