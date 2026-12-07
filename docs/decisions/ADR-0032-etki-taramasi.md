# ADR-0032 — Etki taraması: karar ve spec neye dokunduğunu tabloyla yazar

**Status:** Accepted

**Date:** 2026-12-07

## Context

Kaçış analizi (`docs/istisare/2026-12-06-tasarim-yonetisimi/kacis-analizi.md`) 82 düzeltmenin 18'inin, karar yazılırken etkisinin taranmamasından kaçtığını buldu: karar tek ekranın merceğiyle yazıldı, aynı tipteki öbür ekranlar, ortak parçalar ve değiştirdiği önceki kararlar gözden kaçtı. Sonuç: 8 karar kaydı başka kararla değişmiş ama "Accepted" duruyor; DESIGN.md'nin 100 satırının 32'si güncel değil. E3.6 spec'i (`docs/specs/2026-12-06-e3-6-tasarim-duzeni.md`, K1) bunu bir tablo ve makine denetimiyle kapatmayı istedi.

## Decision

1. **Etki bölümü.** Her yeni karar kaydı ve spec bir `## Etki` bölümü taşır. Bölüm beş satırlık bir tablodur: Ekran tipleri, Kalıplar, Ortak parçalar, Değişen kararlar (madde düzeyinde), DESIGN.md (değişen bölümler). Dokunmayan satıra "yok" yazılır; satır atlanmaz. Biçim karar kaydı şablonunda (`docs/decisions/TEMPLATE.md`).
2. **Karşı işaret.** Bir karar kaydı önceki bir kararı değiştiriyorsa, değişen kaydın **Status** satırına aynı değişiklikte "Değişti: ADR-(yeni kayıt), madde N" yazılır.
3. **DESIGN.md anılması.** Etki tablosunun DESIGN.md satırı "yok" değilse DESIGN.md aynı değişiklikte bu kaydın numarasını anar (karar gerekçedir, DESIGN.md sonucudur).
4. **Belge denetimi** (`bun run docs:check`) üçünü denetler. Kesim açıktır: karar kayıtlarında numara **ADR-0032 ve sonrası**; spec'lerde dosya adındaki tarih **2026-12-06'dan sonra**. Eski kayıtlar ve spec'ler muaftır; geriye dönük yalnız durum satırları düzelir (E3.6 bilet 08).
5. **Spec'te yalnız bölüm denetlenir.** Spec niyettir; değiştirdiği karar, spec'in uygulamasında yazılan karar kaydıyla değişir. Bu yüzden karşı işaret ve DESIGN.md anılması karar kaydında aranır, spec'te yalnız Etki bölümünün ve beş satırının varlığı.
6. **Kapılar.** Spec kapısı (ekran listesi §6) ve bilet takibi belgesinin spec bölümleri bu tabloyu ister.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok (belge düzeni; ekrana dokunmaz) |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | yok (karar kaydı şablonu ve belge denetimi genişler; önceki bir kararın maddesi değişmez) |
| DESIGN.md | yok |

## Alternatives considered

- **Yalnız şablon, denetim yok:** seçilmedi. Kaçış analizi "yazılı olan kullanılmıyor, kullanılıp kullanılmadığı kontrol edilmiyor" diyor; denetimsiz bölüm boş kalır ya da atlanır.
- **Eski kayıtları da denetlemek:** seçilmedi. 31 kayda geriye dönük etki tablosu yazmak bugünkü bilgiyle geçmişi yeniden yazmak olur; karşı işaret eksikliği bilet 08'de ayrıca kapanır.
- **Kesimi tarihle koymak (karar kayıtları için):** seçilmedi. Aynı gün yazılmış eski ve yeni kayıtlar ayrılamaz; numara kesin.
- **Spec'te de karşı işareti aramak:** seçilmedi. Spec yazıldığında değişecek karar henüz değişmemiştir; işaret, kararı değiştiren karar kaydı yazılınca konur.
- **Karşı işareti git geçmişinde "aynı commit" olarak denetlemek:** seçilmedi. Belge denetimi çalışma ağacını okur; aynı commit kuralı AGENTS.md ve şablonda yazılı kalır, denetim yalnız sonucun (işaretin) varlığına bakar.

## Consequences

- Yeni karar kaydı ya da spec Etki bölümü olmadan `docs:check`'ten geçmez; beş satırdan biri eksikse de geçmez.
- Değişen kararın durum satırı işaretsiz kalırsa ya da DESIGN.md'yi değiştiren karar DESIGN.md'de anılmazsa `docs:check` düşer.
- Denetim satırın varlığına bakar, içeriğin doğruluğuna bakmaz: "yok" yazılıp dokunulan bir ekran atlanabilir. Bu, inceleme (code-review) ve kalıp uygunluk testinin işidir.

## Migration impact

- Belgeler: `docs/decisions/TEMPLATE.md` (Etki bölümü, durum satırı biçimi), `docs/design/urun-temeli/ekran-listesi.md` §6, `docs/agents/issue-tracker.md`, `GLOSSARY.md` (etki taraması), `docs/INDEX.md`.
- Kod: `scripts/lib/project-docs-validation.ts` (etki taraması denetimi), `src/lib/docs/project-docs-validation.test.ts`.
- Veri ve şema: yok.

## Evidence

- Spec: `docs/specs/2026-12-06-e3-6-tasarim-duzeni.md` (K1, Testing Decisions).
- Kaçış analizi: `docs/istisare/2026-12-06-tasarim-yonetisimi/kacis-analizi.md`.
- Kırmızı örnekler (E3.6 bilet 02): Etki bölümü silinmiş ADR-0032 (`impact_section_missing`), işaretsiz değişen karar (`impact_counter_mark_missing`), DESIGN.md'yi anıp DESIGN.md'de anılmayan kayıt (`impact_design_md_mention_missing`); üçü de `docs:check`'i düşürdü, geri alındı.
