# Kod incelemesi: standartlar

`code-review` skill'i bu repoda "Standards" kaynaklarını bu dosyadan alır ve tasarım uyumu eksenini ekler ([ADR-0034](../decisions/ADR-0034-kanit-kapisi.md)).

## Önce makine kapısı

İnceleme makine kapısı yeşilken başlar. Kapı: `bun run test` (kalıp uygunluk testi dahil), `bun run typecheck`, `bun run lint`, `bun run docs:check` → 0 hata; ekran işinde ayrıca envanter karşılaştırması ve skill listesi (bilet şablonundaki kanıt kapısı, `issue-tracker.md`). Kırmızı kapı varken inceleme ajanı açılmaz: önce kapı düzelir. İnceleme makinenin göremediğine bakar.

## Standards ekseninin kaynakları

Hepsi Standards alt ajanının brifine girer:

- **`AGENTS.md`**: altın kurallar; rol görünürlüğü (kural API'de `select`/`where`, her yeni uçta `user` rolüyle negatif test); "Sonda" listesi. Ayrıntı: `docs/architecture/2026-11-30-gorunurluk-matrisi.md`.
- **`DESIGN.md` "Kalıp kataloğu" ve "Ekran tipleri ve gezinme"**: ekran kodu niyetin katalog satırındaki parçayı kullanır. Katalogda olmayan kalıp, ortak parçaya yeni kip, ikinci bir biçim ya da ekran dosyasında elle piksel, yazı boyutu, ağırlık, renk kesin ihlaldir; karar kaydı yoksa kalıp testi bunun çoğunu yakalar, inceleme kalanını.
- **Sözlük kuralı** (`domain.md` "Sözlüğün dilini kullan"): kullanıcıya görünen metin, test adı, bilet başlığı, alan tipi ve değişken adı `GLOSSARY.md` terimini kullanır. Sözlüğün `_Avoid_` dediği eş anlamlı kesin ihlaldir; sözlükte olmayan yeni alan terimi "boşluk mu, icat mı" diye işaretlenir.
- **`docs/decisions/`**: değişikliğin dokunduğu alanın karar kayıtları. Çelişki karar ve madde numarasıyla yazılır.
- **React ve Next.js kuralları** ([ADR-0036](../decisions/ADR-0036-react-kural-skilleri.md)): `.ts`/`.tsx` değişikliğinde `vercel-react-best-practices` kurallarının CRITICAL ve HIGH kümeleri (istek şelalesi, paket boyutu, sunucu tarafı) brife girer; MEDIUM ve altı yalnız değişen dosyada. `src/components/design-system/` parçasının dışa açık API'si değiştiyse `vercel-composition-patterns`. Bulgu kural kimliğiyle yazılır (ör. `async-parallel`).

## Üçüncü eksen: tasarım uyumu

Ekran dosyasına (`src/features/**/components/`, `src/app/(portal)/`, `src/components/`) dokunan değişiklikte Standards ve Spec ile birlikte üçüncü bir alt ajan koşar ve rapor `## Tasarım uyumu` başlığıyla üçüncü sütun olur.

Brifine yalnız şunlar girer: diff komutu ve commit listesi; `DESIGN.md` kalıp kataloğu, "Ekran tipleri ve gezinme" ve adlı kurallar (Named Rules, Do's and Don'ts); varsa envanter koşusunun `yan-yana.html` ve `ekran/` görüntüleri. Uygulayıcının özeti, odak önerisi ve "şuraya bak" çerçevesi brife girmez: odaklanan Standards ajanı sapmayı kaçırmıştı (`docs/istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md`).

Brifin istediği rapor: değişen her ekran için niyet → katalog satırı (kimlik) → kullanılan parça; katalogla ya da adlı bir kuralla uyuşmayan her yer kuralın adıyla ve diff parçasıyla. 400 kelimeyi geçmez.

Görünüşün kalitesi (bağımsız görsel inceleme, Fatih'in gözü) bu eksenin işi değildir; gezinme modeli §8'de, makine kapısından sonra.
