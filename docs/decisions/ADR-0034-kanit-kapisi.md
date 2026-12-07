# ADR-0034 — Kanıt kapısı: ekran işi önce makineyle "bitti" der, bilet ve brif bağlam paketini taşır

**Status:** Accepted

**Date:** 2026-12-07

## Context

Kaçış analizi (`docs/istisare/2026-12-06-tasarim-yonetisimi/kacis-analizi.md`) tekrar eden düzeltmelerin bir kısmının doğrulanmamış "bitti" iddiasından (ders N), uygulayıcıya kalıp ve parça verilmemesinden (ders P), alt ajanın model ve efor seçiminin yazılı olmamasından (ders L) ve sözlük dışı terimden (ders M) kaçtığını buldu. Görsel kapı işin sonunda ve insan gözündeydi; code-review'un Standards ajanı DESIGN.md'yi kaynak saydığı hâlde, odak önerisiyle çerçevelendiği için sapmayı kaçırdı (`sozlesme.md`). E3.6 makine aletlerini yazdı: kalıp uygunluk testi (bilet 04), envanter (03), kanıt betiği (05), belge denetimi (02). E3.6 spec'i (`docs/specs/2026-12-06-e3-6-tasarim-duzeni.md`, K3 ve K4) bunların bir kapıya bağlanmasını ve bilet ile brifin kalıbı ve kanıtı kendiliğinden taşımasını istedi.

## Decision

1. **Kanıt kapısı.** Ekran işi "bitti" demeden önce beş çıktı gösterir: kalıp uygunluk testi ve `bun run docs:check` çıktısı; envanter karşılaştırması (artış yalnız onu kabul eden karar kaydıyla); 1440, 1280 ve 390 px ekran görüntüleri (Ar.Gör ve Temsilci, GMİM); biletin skill listesi, eksiksiz; geçiş değiştiyse gezinme yürüyüşü, 0 kopuk. Liste ekran listesi §4 ve gezinme modeli §8'e bağlıdır; biçimi bilet şablonundadır (`docs/agents/issue-tracker.md`).
2. **Önce makine, sonra insan.** Bağımsız görsel inceleme, code-review ve Fatih'in gözü yalnız makine kapısı yeşilken çağrılır ve yalnız makinenin göremediğine, görünüşün kalitesine bakar.
3. **Bilet şablonu.** Her bilet "Kalıp" (DESIGN.md katalog satırı, kullanılacak parçalar, "parça yetmiyorsa dur ve yaz; parçaya kip ekleme") ve "Kanıt" bölümlerini taşır.
4. **Brif şablonu.** Alt ajan brifi `docs/agents/brif.md` şablonuyla yazılır: bilet, spec, katalog satırı, model ve efor, ortak kurallar, kanıt listesi. Brif işaret eder, tekrar yazmaz; ortak kurallar ve rapor biçimi şablonda tek yerdedir.
5. **Code-review standartları.** `docs/agents/code-review.md` Standards ekseninin kaynaklarını sayar: AGENTS.md, DESIGN.md kalıp kataloğu ve gezinme kuralları, sözlük kuralı, karar kayıtları. Ekran dosyasına dokunan değişiklikte üçüncü eksen "tasarım uyumu" koşar; brifi yalnız diff, DESIGN.md kataloğu ve adlı kurallar ile envanter görüntüleridir, uygulayıcının çerçevesi girmez.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok (iş düzeni; ekrana dokunmaz, her ekran işinin kapısı değişir) |
| Kalıplar | yok (katalog değişmez; bilet ve brif katalog satırını anar) |
| Ortak parçalar | yok |
| Değişen kararlar | ADR-0015 madde 3 (bağımsız görsel inceleme zorunlu kalır, ama yalnız makine kapısından sonra ve yalnız görünüşün kalitesine) |
| DESIGN.md | yok |

## Alternatives considered

- **Yalnız insan kapısı (bugünkü §8):** seçilmedi. Kaçış analizinde "bir göz daha" kontrol değildir (kayıt 51); insan gözü işin sonunda, makinenin yakalayabileceği sapmayla meşgul oluyordu.
- **Kanıtı yalnız brifte istemek:** seçilmedi. Brif konuşmada kalır; bilet kalıcıdır ve sonraki okur (code-review, kabul) neyin istendiğini oradan okur.
- **Code-review skill'ini değiştirip üçüncü ekseni içine yazmak:** seçilmedi. Skill dış eklentidir (Matt Pocock seti); standart kaynağı repo belgesinde durursa eklenti güncellemesinde kaybolmaz.
- **Görsel regresyonu (ekran görüntüsü karşılaştırma testi) kapıya almak:** seçilmedi; yeni araç Fatih kararıdır, spec kapsam dışı sayar. Envanter yerel ölçüm olarak kalır.

## Consequences

- Ekran işi biletinde "Kalıp" ya da "Kanıt" boşsa iş tanımlı sayılmaz (`ready-for-agent` olamaz).
- Envanter koşusu 20–30 dakika sürer ve dev sunucusu ister; ekran işi başına bir kez.
- Kapı satırın varlığını ister, kalitesini değil: yeşil makine kapısı güzel ekran demek değildir. Bu boşluğu §8'in 4. ve 5. adımı kapatır.
- E7 sonunda hiç düzeltme yakalamamış satır gözden geçirilir (düzeltme defterinin sona erme ölçütü, spec K6).

## Migration impact

- Belgeler: `docs/agents/issue-tracker.md` (bilet şablonu, kanıt kapısı, E4 örnek bilet), `docs/agents/brif.md` (yeni; brif şablonu, ortak kurallar, E4 örnek brif), `docs/agents/code-review.md` (yeni), `docs/agents/domain.md` (işaret), `docs/design/urun-temeli/ekran-listesi.md` §4, `docs/design/urun-temeli/gezinme-modeli.md` §8, `GLOSSARY.md` (bağlam paketi, kanıt kapısı), ADR-0015 durum satırı, `docs/INDEX.md`.
- Kod, veri ve şema: yok.
- E3.6'nın kendi biletleri eski biçimle yazıldı; geriye dönük değişmez. İlk uygulama E4 biletleri.

## Evidence

- Spec: `docs/specs/2026-12-06-e3-6-tasarim-duzeni.md` (K3, K4, K6 ders L, M, N, P).
- İstişare: `docs/istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md`, `kacis-analizi.md`.
- Aletler: `src/test/kalip-uygunlugu.test.ts`, `docs/runbooks/arayuz-envanteri.md`, `docs/runbooks/skill-kaniti.md`, `docs/runbooks/gezinme-yuruyusu.md`.
- Şablondan üretilmiş örnek: E4'ün ilk ekran işi için bilet (`issue-tracker.md`) ve brif (`brif.md`).
