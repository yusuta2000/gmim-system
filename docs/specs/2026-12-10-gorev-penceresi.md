# Görev penceresi: prototipten gerçek koda (2026-12-10)

## Problem Statement

Temsilci görev atamayı, Ar.Gör görev bildirmeyi ve sınav gözetmenliğini bugün ayrı yollardan yapıyor; sınav ekleme ile gözetmen atama iki ayrı adım. Görev penceresi prototipi (`prototip/gorev-penceresi` dalı, 12 tur, kararlar `docs/istisare/2026-12-09-amac-ve-yol/sozlesme.md` §15–§35) bunu tek pencerede çözdü. Prototip atılacak bir kopyadır; bu spec onu ortak parçalarla ve testlerle gerçek `TaskCompose`'a geçirir.

## Solution

Tek görev penceresi (`TaskCompose`, `features/tasks`), prototipin son hâliyle (`ec8483a` … `eafd9ec`): Barem + Puan; sınav baremiyle Sınav alanı (o günün sınavları + Dersler; var olan sınav ya da dersten yeni sınav, ikisi de aynı alanları kendi değerleriyle açar); Kişi; Tarih · Başlangıç saati · Süre; Not; Atama biçimi; eksik alan basınca söylenir. Ortak parçalar `src/components/design-system/` altına girer, DESIGN.md kalıp kataloğu ve kararlar aynı commit'lerde değişir.

## Kararlar (nedenleriyle sözleşmede)

| Konu | Karar | Kayıt |
|---|---|---|
| Kap | Masaüstünde ortada pencere 40rem, telefonda alttan sayfa | §16, §34 |
| Barem | Barem görevin adıdır; ayrı "Görev adı" alanı yok | §17.1 |
| Süre | Görevde Yok · 0,5 · 1 · 2 · 3 · 5 · 7 · 10 saat; sınavda 0,5–3 saat; yazılabilir | §17, §24 |
| Sınav alanı | Tek `PropertySelect`; "{gün} sınavları" + "Dersler"; satır `PropertyItem` | ADR-0050, §27–§33 |
| Şube | Bir derse birden çok sınav; var olan sınav seçilince alanlar o sınavın değerleriyle açılır ve değişir | §33, GLOSSARY "Şube" |
| Dolu sınav | Seçilebilir, ek alan yok | §30 |
| Alan kenarı | Etiket, ipucu ve hata kutunun iç yazısıyla aynı kenarda (`fieldTextInset`) | §32 |
| Seçici | Tek kaydırma çubuğu; arama, sıra/kod ve ad aynı kenarda | §35 |
| Erişilebilirlik | Tab bütün alanlardan geçer; seçici çerçevesinde odak halkası; eksik alan basınca söylenir | §34 |

**Fatih'in kararları (2026-12-10, sözleşme §36):**

1. Dolu sınava atama gözetmen sayısını değiştirmez; sunucunun dolu sınavı reddetmesi (`src/app/api/exam-supervisors/route.ts:62`, 409) kalkar. Reddedilen: sayıyı kendiliğinden artırmak.
2. "Barem dışı" tek seferlik iştir; tekrarlanan iş için Temsilci Puan Baremleri'nden barem ekler. Reddedilen: ayrı "Görev adı" alanı. Barem dışı seçilince zorunlu "Görev başlığı" alanı açılır; başlık Görevler ve Onaylar'da görünür (§36 madde 5; kullanıma göre ileride yeniden bakılır).
3. Gözetmenliğin sunucuda ayrı yoldan ve hep "yanıt bekliyor" atanması açık iş (`docs/status/acik-isler.md`); bu spec'in dışında. Pencerede sınav baremiyle atama biçimi bu iş kapanana kadar sunucunun yaptığıyla uyumlu kalır.

## Biletler ve dosya sahipliği

| Bilet | İş | Dosyalar | Bağımlı | Uygulayıcı |
|---|---|---|---|---|
| 01 | Ortak seçici ve alan | `design-system/property-select.tsx`, `field.tsx`, testleri; DESIGN.md "Field" ve "Kalıp kataloğu" satırları; ADR | — | Neon |
| 02 | Tarih, saat, süre seçicileri | `design-system/date-field.tsx`, `time-field.tsx`, `duration-field.tsx`, testleri; DESIGN.md katalog satırı; ADR | — | Neon |
| 03 | Sunucu: dolu sınava atama reddi kalkar | `app/api/exam-supervisors/` ve testleri | — | Neon |
| 04 | Görev penceresi | `features/tasks/components/task-compose.tsx`, `task-form.tsx`, yeni `exam-field.tsx`, testleri; ADR-0050 Accepted; changelog | 01, 02 | Neon |

`design-system/index.ts` ve DESIGN.md 01 ile 02'de birlikte değişir; birleştirmeyi ana oturum yapar.

## Kanıt

`bun run test`, `bun run build`, `bun run docs:check` yeşil; `src/test/kalip-uygunlugu.test.ts` ikinci bir görev penceresi bulmaz; tarayıcıda prototip ölçüm betikleri (`.scratch/prototip-gorev/olc-*.mjs`) gerçek pencerede aynı sonucu verir (Tab 16 durak, odak halkası, tek kaydırma, kenar farkı 0).

## Etki

Etki taraması ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere (masaüstü ve telefon): görev penceresi; `Field` ve `PropertySelect` kullanan bütün formlar ve seçiciler |
| Kalıplar | `gorev-penceresi`, `pencere` (Field), `alttan-sayfa` |
| Ortak parçalar | `Field` (etiket kenarı), `PropertySelect` (tek kaydırma, kenar, grup, `disabled`), yeni tarih/saat/süre alanları |
| Değişen kararlar | ADR-0050 (Proposed → Accepted, bilet 04) |
| DESIGN.md | "Components" Field; "Kalıp kataloğu" `gorev-penceresi` satırı; yeni alan parçaları |

## Out of Scope

- Takvim "Sınav ekle" penceresinin (`exam-form.tsx`) bu pencereye katılması (kişisiz sınav ekleme ayrı bir soru).
- Ar.Gör'ün "sınav + kendim gözetmen" bildirimi.
- Elle ders yazma yolu (katalogda ve sınavda olmayan ders).
