# ADR-0051 — Her karar nedeniyle kaydedilir

**Status:** Accepted

**Date:** 2026-12-09

## Context

2026-12-09'da Claude, görev penceresinde "yeni sınav ayrı Sınav ekle penceresinde kalsın" önerdi. Öneri, aynı gün kaydedilmiş kararı çiğniyordu: tek görev penceresi, "Sınav ekle, görev ekle ayrı ayrı değil" ([sözleşme §15](../istisare/2026-12-09-amac-ve-yol/sozlesme.md)). Karar kayıtlıydı ama nedeni yanında yazılı değildi (işin amacı `taslak.md`'deki "sınav ekleme ve gözetmen atama iki ayrı adım" satırındaydı); sıkıştırmadan sonra özete güvenildi, karar nedeniyle okunmadı. Aynı turda ADR-0050 taslağının bir maddesi ("aynı derse ikinci sınav kurulmasın") gerekçesiz bir varsayımdı; şubeleri yok sayıyordu (Fatih, §27). Fatih: "her verdiğimiz kararın neden verildiğini de kaydedelim artık … gerekli kural olarak, neresi gerekiyorsa oraya yaz."

Kararın yazıldığı yerler: karar kaydı (`docs/decisions/`), istişare sözleşmesi (`docs/istisare/<tarih>-<konu>/`, ADR-0030), prototip turu (sözleşmeye yazılır), düzeltme defteri (ders → halka → kontrol biçimi nedeni zaten taşır).

## Decision

1. **Karar kaydında her Decision maddesi "Neden:" taşır**: kimin sözü (Fatih'in cümlesi) ya da kanıt (dosya:satır, ölçüm, ekran görüntüsü). "Alternatives considered" boş kalmaz; elenen her seçenek eleniş nedeniyle yazılır. Neden: nedeni yanında olmayan karar, sonraki oturumda okunmadan çiğnendi (Context); ayrıca gerekçesiz bir varsayım karar diye yazıldı.
2. **Belge denetimi bunu yakalar** (`bun run docs:check`): ADR-0050 ve sonrası için maddesinde "Neden" olmayan karar (`decision_reason_missing`) ve boş "Alternatives considered" (`decision_alternatives_missing`). Neden: yalnız metin olan kural okunmadan geçer; bu kuralın ilk hâli AGENTS.md'de tek cümleydi ve Fatih eksik buldu.
3. **İstişare sözleşmesinde ve prototip turunda karar satırı** üç parçayla yazılır: karar, "Neden:" (Fatih'in sözü ya da kanıt), varsa elenen seçenek ve nedeni. Prototip turunun kararları git dışındaki `.scratch` brifinde değil sözleşmede durur. Neden: prototip turları tasarım kararı + ADR + kütüphane parçasını birlikte üretiyor (Fatih, §27 madde 4); brif dosyası git dışında kaybolur.
4. **Öneriden önce okuma:** bir konuda öneri vermeden önce o konunun sözleşme kararları ve ADR'leri nedenleriyle okunur; öneri dayandığı kararı madde numarasıyla anar. Neden: Context'teki hata; kayıt okunmadan öneri verildi.

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok |
| Kalıplar | yok |
| Ortak parçalar | yok |
| Değişen kararlar | yok |
| DESIGN.md | yok |

## Alternatives considered

- **Kuralı yalnız AGENTS.md'ye bir cümle olarak yazmak:** ilk yapılan buydu; Fatih eksik buldu. Şablon ve denetim değişmeden kural okunmadan geçer.
- **Eski ADR'lerin hepsine geriye dönük neden yazmak:** 49 kayıt; çoğunda Context ve Alternatives nedeni zaten taşıyor. Kesim ADR-0050'den başlar; eski kararların nedeni gerektiğinde, o karara dokunan iş yazar.
- **Nedeni yalnız Context'te toplamak:** madde ile neden ayrılınca hangi nedenin hangi maddeye ait olduğu kaybolur; madde başına "Neden:" seçildi.

## Consequences

Her yeni kayıt biraz uzar. Denetim yalnız "Neden" sözcüğünü arar; nedenin doğruluğunu okuyan denetler.

## Migration impact

`docs/decisions/TEMPLATE.md` Decision bölümü; `scripts/lib/project-docs-validation.ts` ve testi; `AGENTS.md` "Kim karar verir"; ADR-0050'nin maddelerine neden eklendi.

## Evidence

- Hata: sözleşme §15, §27; düzeltme defteri 2026-12-09 satırları.
- Denetim testi: `src/lib/docs/project-docs-validation.test.ts` ("decision reasons (ADR-0051)").
