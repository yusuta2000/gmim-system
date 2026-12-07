# ADR-0037 — Hız hissi: eşitleme motoru yok; sıra bölge → ölçüm → TanStack Query iyileştirmeleri

**Status:** Accepted

**Date:** 2026-12-07

## Context

Fatih "sink engine" (eşitleme motoru, sync engine) sordu: Linear'ın anında hissini veren yerel kopya + canlı eşitleme katmanı. Hazır ürünler Zero (Rocicorp, 2026'da 1.0) ve ElectricSQL. Değerlendirme (2026-12-07, sohbet; kaynaklar Evidence'ta):

- Zero sürekli çalışan bir eşitleme sunucusu ister; Vercel'in kısa ömürlü fonksiyonları taşıyamaz → yeni servis, yeni sır, iki gönüllüye bakım.
- Rol görünürlüğü (ADR-0002) bugün API'de (`select`/`where`); eşitleme motorunda eşitleme katmanına taşınır. Hata, başkasının verisini tarayıcıya indirir.
- Ölçek ~10 kişi, birkaç yüz görev. Altyapı istişaresi (2026-12-07, "Altyapı alternatifleri") yavaşlığın asıl nedenini sunucu bölgesi olarak buldu.

Bugünkü TanStack Query kullanımı (`src`, test hariç, `grep`): 96 `useQuery`, 60 `useMutation`; iyimser güncelleme 0 (`onMutate`/`setQueryData` yok); önceden yükleme yalnız menü rotalarında (`src/lib/route-prefetch.ts:69`); pencereye dönünce tazeleme genelde kapalı (`src/components/app-shell/query-provider.tsx:13`, yalnız `portal-toolbar.tsx:62` açık).

Fatih'in kararı (2026-12-07): "bu güzel görünüyor, bunu da ekleyelim".

## Decision

1. **Eşitleme motoru kurulmaz.** Gerçek zamanlı ortak çalışma gerçek bir ihtiyaç olursa yeniden açılır.
2. **Sıra:** (a) sunucu bölgesi düzeltmesi (altyapı istişaresinin önerisi, staging'de önce) → (b) ölçüm: ekran geçişi ve işlem sonrası tepki, önce ve sonra → (c) TanStack Query iyileştirmeleri.
3. **TanStack Query iyileştirmeleri** (v5 belgesi: `optimistic-updates.md`, Context7 `/tanstack/query`):
   - **Önceden yükleme:** kayıt bağlantısının (kişi, görev, sınav adı) üzerine gelince ya da odaklanınca kaydın sorgusu `prefetchQuery` ile ısınır; bugünkü menü önceden yüklemesinin kayıtlara genişlemesi.
   - **Pencereye dönünce tazeleme:** kuyruk ve çizelge sorgularında (Gelen kutusu, Onaylar, Takvim) açılır; genel varsayılan kapalı kalır.
   - **İyimser güncelleme yalnız puan ve durum dışı işlemlerde** (ör. bildirim okundu, süzgeç, ileride not yazma). Puan, kabul, ret, onay ve silme **sunucu onayından sonra** gösterilir: spec 2026-12-01 karar 11 korunur ("Başarı yalnız sunucu onayından sonra söylenir … iyimser başarı yok"). Bu işlemlerde hız, düğmenin anında "Gönderiliyor" olması ve dönüşte ilgili listelerin tek yerden tazelenmesiyle (`src/lib/query-invalidation.ts`) sağlanır.
4. Uygulama işi kendi bileti ve skill sırasıyla açılır (`vercel-react-best-practices`: `bundle-preload`, `client-*` kümeleri; ADR-0036).

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Kuyruk (Gelen kutusu, Onaylar) ve Takvim: pencereye dönünce tazeleme; kayıt bağlantısı olan bütün ekran tipleri: önceden yükleme. Görünüş değişmez |
| Kalıplar | yok (görünüş değişmez) |
| Ortak parçalar | Bağlantılı ad ve önizleme kartı tetikleyicisi önceden yüklemeyi çağırır; `query-provider.tsx` varsayılanı aynı kalır |
| Değişen kararlar | yok (spec 2026-12-01 karar 11 aynen korunur) |
| DESIGN.md | yok |

## Alternatives considered

- **Zero / ElectricSQL ile eşitleme motoru:** yeni sunucu, görünürlük kuralının taşınması, bakım yükü; bu ölçekte darboğaz ağ değil bölge.
- **Her işlemde iyimser güncelleme:** puan bütünlüğünü riske atar ve karar 11'e aykırı.
- **Pencereye dönünce tazelemeyi her yerde açmak:** gereksiz istek; yalnız başkasının değiştirebileceği kuyruk ve çizelgede değerli.

## Consequences

Hız işi yeni servis ve yeni bağımlılık getirmez. Bölge düzeltmesi önce geldiği için iyileştirmenin etkisi ayrı ölçülür. Canlı güncelleme (başkasının değişikliğinin anında görünmesi) yalnız pencereye dönüşte gelir; anlık itme yoktur.

## Migration impact

Kod ve veri değişmez; uygulama ayrı iş. Bölge düzeltmesi altyapı istişaresinin kararına bağlı.

## Evidence

- Zero 1.0: https://infoq.com/news/2026/06/zero-version-1 · ne zaman kullanılır: https://zero.rocicorp.dev/docs/when-to-use
- TanStack Query v5 iyimser güncelleme: https://github.com/tanstack/query/blob/v5.90.3/docs/framework/react/guides/optimistic-updates.md
- Karar 11: [spec 2026-12-01](../superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md) madde 11; DESIGN.md "Yükleniyor" satırı.
- Önceki öneri: [ekran eleştirisi](../design/2026-11-30-ekran-elestirisi.md) "Algılanan hız" satırı.
