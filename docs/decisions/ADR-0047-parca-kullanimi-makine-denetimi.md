# ADR-0047 — Katalog parçası ve ortak işlev kullanımı makineyle denetlenir

**Status:** Accepted

**Date:** 2026-12-10

## Context

Görev penceresi prototipi (2026-12-09) 2. ve 3. turda katalog parçaları yerine kendi `Labeled`, `SearchableSelect`, Radix penceresini ve `type="number"`ı yazdı; ortak `isExamRelated` yerine kendi `isSupervision`'ını kurdu (`prototip/gorev-penceresi`, `535a604`). Kalıp uygunluğu testi (`src/test/kalip-uygunlugu.test.ts`) bunları yakalamadı: kalıbın kabını (kayıt açan ekran, açılış tablosu, kip) ve ham değeri denetler, parçanın yerine yazılmış kopyayı denetlemez. 4. turda brif parçaları adıyla verdi ve ajan uydu (`e7c687c`). Yani kural yazılıydı ama makine yoktu; brif boşluğu doldurdu. Ölçüm: [`docs/istisare/2026-12-10-ajan-sistemi/olcum.md`](../istisare/2026-12-10-ajan-sistemi/olcum.md).

Tasarım kapısı hook'u (`.claude/hooks/tasarim-kapisi.sh`) alt ajanın tool çağrısında ana oturumun kaydına bakıyordu: Claude Code alt ajanın çağrısında `transcript_path` olarak ana oturumun kaydını verir, alt ajanı yalnız `agent_id` ile ayırır. Ana oturum `impeccable` çağırdıysa alt ajan çağırmadan geçiyor, çağırmadıysa alt ajan kendi çağrısıyla da geçemiyordu.

## Decision

1. `src/test/parca-kullanimi.test.ts` ekran kodunda (`src/` altında, parçanın kendi evi hariç) şu kopyaları yakalar ve iletisinde kullanılacak parçayı adıyla söyler: pencere kabı (Radix/ui-sdk dialog, drawer, `<dialog>` → `DecisionDialog`), form etiketi (`<label … text-label>`, `ui/label` → `Field`), kendi aramalı seçicisi (`…Select`/`…Combobox` bileşeni, `PropertySelect` çizmeyen dosya → `PropertySelect`), sayı alanı, `normalizeTr` ve `isExamRelated` kopyası, Türkçe tarih biçimi ya da İstanbul günü kopyası (`src/lib/format.ts`).
2. Bugünkü sapmalar (`ee91816`, 19 satır) `IZIN` listesindedir; liste yalnız küçülür, her satır bitiş işini söyler. Yeni sapma testi düşürür. Kuralın yanlış pozitifi kuralı daraltarak düzeltilir, `IZIN`'e eklenerek değil.
3. Yeni kodda `type="number"` yazılmaz; sayı alanı metin alanı + `inputMode="numeric"`dir. Gerekçe: tarayıcının +/- oku Chrome'da var, Safari'de farklı, tekerlek değeri değiştirebilir (`docs/istisare/2026-12-07-ui-sdk-ve-skill-taramasi/sozlesme.md:118`); Fatih görev penceresi incelemesinde oku tasarıma aykırı buldu (`docs/istisare/2026-12-09-amac-ve-yol/sozlesme.md:177`). Bugünkü 4 alan görünüşü değiştirdiği için kendi ekran işinde (E6) değişir.
4. Tasarım kapısı alt ajanın çağrısında alt ajanın kendi kaydına (`<oturum>/subagents/agent-<agent_id>.jsonl`) bakar; ana oturumun `impeccable` çağrısı alt ajanın yerine geçmez. Davranış `src/test/tasarim-kapisi.test.ts`'te; hook dosyası git'e alınır (`git add -f`, `.claude` gitignored).
5. Brif şablonu (`docs/agents/brif.md`) ve bilet şablonu (`docs/agents/issue-tracker.md`) "Parçalar ve ortak işlevler" satırını taşır; liste bu testin kurallarıyla aynıdır. Prototip brifi de bu şablondan yazılır.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok (denetim; ekran değişmez) |
| Kalıplar | `pencere`, `gorev-penceresi`, `alttan-sayfa`: parça kullanımı denetlenir; kayıt gövdesinin `Field` parçası |
| Ortak parçalar | `DecisionDialog`, `Field`, `PropertySelect`; ortak işlevler `normalizeTr`, `isExamRelated`, `src/lib/format.ts` (değişmez) |
| Değişen kararlar | yok (kalıp kataloğu kararının madde 2 ve 3'ünü makineye bağlar, değiştirmez) |
| DESIGN.md | "Kalıp kataloğu" okuma kuralına bir madde (ADR-0047) ve "Don't"a `type="number"` satırı |

## Alternatives considered

- **ESLint `no-restricted-imports` / `no-restricted-syntax`:** içe aktarma ve JSX yasağı için doğru alet, ama temel çizgi (`IZIN` yalnız küçülür) ve ortak işlev kopyası (gövde imzası) için ek eklenti gerekir; yeni bağımlılık Fatih'in kararı. Var olan Vitest kalıbı (gezinme kuralı, kalıp uygunluğu) aynı işi bağımlılıksız yapar.
- **Yalnız brif:** 4. tur gösterdi ki brif yeterli olabilir; ama brifi yazan da atlayabilir (2. ve 3. tur). Makine brifi yazanı da denetler.

## Consequences

- Regex tabanlıdır: kopya başka bir biçimle yazılırsa (etiket `text-label` olmadan) kaçar. Her kural için yakaladığı ve yakalamadığı örnek fixture testinde; prototipin gerçek 3. ve 4. tur satırları fixture'dır.
- Prototip dalı da `bun run test`'ten geçmelidir; brif şablonu bunu ister.

## Migration impact

Kod değişmez. `IZIN`'deki 19 satır kendi ekran işlerinde kapanır.

## Evidence

- Kırmızı → yeşil: `docs/logbook/2026/2026-12-10-ajan-sistemi.md`.
- Ölçüm: `docs/istisare/2026-12-10-ajan-sistemi/olcum.md`.
- Hook girdisi: Claude Code `BaseHookInput` (`agent_id` yalnız alt ajanda; `transcript_path` ana oturumun), Context7 `anthropics/claude-code`.
