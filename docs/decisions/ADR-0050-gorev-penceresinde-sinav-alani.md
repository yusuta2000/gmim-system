# ADR-0050 — Görev penceresinde Sınav alanı: var olan sınav ya da dersten yeni sınav, tek seçicide (taslak)

**Status:** Proposed

**Date:** 2026-12-09

> Taslak: prototip 7. turda denenir; Fatih ekranı onaylayınca Accepted olur ve DESIGN.md kataloğu aynı commit'te değişir.

## Context

Karar verilmiş ihtiyaç: tek görev penceresi; sınav gözetmenliği bir görevdir, "Sınav ekle, görev ekle ayrı ayrı değil" ([sözleşme §15](../istisare/2026-12-09-amac-ve-yol/sozlesme.md)); pencerede var olan sınav seçilir ya da dersten yeni sınav kurulur (§20 madde 6); amaç bugün iki ayrı adım olan sınav ekleme ve gözetmen atamayı tek adıma indirmek ([taslak](../istisare/2026-12-09-amac-ve-yol/taslak.md), "Ata (sınav + gözetmen)").

Katalogda karşılığı eksik: `gorev-penceresi` satırı seçici olarak `PropertySelect`'i ve ders seçicisinin kodda/adda aramasını verir (`DESIGN.md` Kalıp kataloğu, bölüm 4), ama bir seçicide iki tür satırı (sınav ve ders) ve seçilemeyen satırı tanımlamaz. Prototip 6. turda bu boşluk kendi satır sınıfı, sağda "Yeni sınav" / "Dolu" yazıları ve yerinde oluşturma satırlarıyla dolduruldu; sonuç portalın geri kalanına benzemedi (Fatih: "berbat"). Canlıdaki ders seçicisi (`src/features/calendar/components/exam-form.tsx:185-207`) `PropertySelect` + `PropertyItem`'ı olduğu gibi kullandığı için uyumlu.

## Decision (öneri)

1. **Sınav alanı tek `PropertySelect`.** Barem sınavla ilgiliyse (`isExamRelated`) açılır. Yer tutucu "Sınav seçin veya dersten yeni sınav kurun"; arama kodda ve adda (`matchesCourseText`). Neden: tek görev penceresi ve "yeni pencerede var olan sınav seçilir ya da dersten yeni sınav kurulur" (Fatih, sözleşme §15, §20 madde 6); katalog `gorev-penceresi` satırı seçici olarak `PropertySelect` verir (`DESIGN.md:640`).
2. **Satırlar yalnız `PropertyItem`, olduğu gibi.** Kendi satır sınıfı yok. Neden: 6. turun kendi satır sınıfı portala benzemedi (Fatih: "berbat"); canlıdaki ders seçicisi iyi, çünkü kataloğa uyuyor (Fatih, sözleşme §25–26; `exam-form.tsx:185-207`).
   - Sınav satırı: `lead` ders kodu, `name` ders adı, `hint` tarih ve saat (portalın biçimiyle, `src/lib/format.ts`), `figure` eksik gözetmen (`{n} eksik`) ya da dolu.
   - Ders satırı: canlıdaki ders seçicisinin aynısı, `lead` kod, `name` ad.
3. **İki grup:** "{gün} sınavları" (yalnız seçilen günün sınavları, bilgi olarak; yoksa grup yok) ve "Dersler" (katalog sırasıyla, her ders kendi satırıyla her zaman açık: seçince yeni sınav kurulur). Başka günün sınavı listede yer almaz. Neden: Fatih, "9 Aralık'a tıkladığım halde 12 Aralık sınavının bilgilendirmesine gerek yok; sadece o günün sınavı varsa bilgisi verilir" ([sözleşme §29](../istisare/2026-12-09-amac-ve-yol/sozlesme.md)); bir ders 3–5 şubeye açılır, dersin bir sınavı olması (dolu bile olsa) o derse yeni sınav kurmayı kapatmaz (§27). Sınav satırının `hint`'i öğretim üyesini de taşır.
4. **Dolu sınav seçilebilir, ek alan yok:** satırda "Dolu" yalnız bilgi; seçilince başka alan, açıklama ya da sayı açılmaz. Neden: Fatih, "istediği kadar dolu olabilir; sen bu sınavı tamamen eklenemez hâle getirmişsin" ([sözleşme §30](../istisare/2026-12-09-amac-ve-yol/sozlesme.md)); gözetmen sayısını artıran alanı da reddetti (§29). Sunucunun dolu sınav denetimi (`src/app/api/exam-supervisors/route.ts:62`) birleştirmede bu karara göre değişir.
5. **Ders satırı seçilince yeni sınav kurulur:** pencerenin Tarih · Başlangıç saati · Süre satırı sınavın zamanı olur (Süre 0,5–3 saat, sözleşme §24 kararı); Sınıf, Öğretim üyesi, Gerekli gözetmen aynı ızgarada açılır. Katalogda olmayan ders: "Listede yok, elle yazın" boş durumu (canlıdaki gibi) ve Ders kodu / Ders adı alanları. Neden: sınav ekleme ile gözetmen atama bugün iki ayrı adım (`taslak.md`, "Ata (sınav + gözetmen)"); saat başlangıç + süre ile, görevdeki gibi (Fatih, sözleşme §24 madde 5); ders üç kez sorulmaz (Fatih, §24 madde 4).
6. Grup başlığının görünüşü `PropertySelect` içinde bir kez tanımlanır (DESIGN.md metin rolleri); ekran kendi başlık sınıfını yazmaz. Neden: görünüş tek yerde kalsın, bir yerde değişen her yerde değişsin (Fatih, sözleşme §15 "Tek kaynak"); rol `section-label`, DESIGN.md bölüm adı rolü (`DESIGN.md:309`).

## Etki

Etki taraması ([ADR-0032](ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere (masaüstü ve telefon): görev penceresi |
| Kalıplar | `gorev-penceresi` (Sınav alanı satırı eklenir) |
| Ortak parçalar | `PropertySelect` (grup başlığı), `PropertyItem` (`disabled`) |
| Değişen kararlar | yok (taslak) |
| DESIGN.md | yok (taslak). Kabul edilince: Kalıp kataloğu bölüm 4 `gorev-penceresi` satırı |

## Alternatives considered

- **Yeni sınav ayrı "Sınav ekle" penceresinde kalır:** katalog zaten var, ama §15 kararını ve işin amacını bozar (iki adım kalır). Reddedildi.
- **Yaklaşan sınavı olan derse yeni sınav kurulmasın (7. tur):** şubeleri yok sayıyordu (Fatih, §27).
- **Dolu sınav seçilir, gözetmen sayısı alanı açılır (8. tur):** Fatih reddetti, akış kalabalık (§29).
- **Dolu sınav seçilemez (7. ve 9. tur):** Fatih reddetti, "istediği kadar dolu olabilir" (§27, §30).
- **Dersin yaklaşan sınavları ders satırının altında (8. tur):** başka günün sınavı bilgisi gereksiz (Fatih, §29).
- **Dolu sınavı olan dersin satırı kapanır (7. tur):** şubeleri yok sayıyordu (Fatih, §27).
- **Seçicide yerinde oluşturma satırları ("… · Yeni sınav" her satırda, "“…” ile yeni sınav"):** 6. turda denendi; satır başına tekrar eden yazı ve iki tür satır görünüşü dağıttı.
- **Alanın üstünde "Var olan sınav · Yeni sınav" seçimi:** `SegmentedSwitch` katalogda görünüm seçicisidir, form içi seçim değil; yeni kalıp olurdu.

## Consequences

Seçici tek parça kalır; ders seçicisi Takvim'deki "Sınav ekle" ile aynı satırı taşır. `PropertyItem`'a `disabled` eklemek parça API'sini değiştirir (`vercel-composition-patterns`).

## Migration impact

Prototip (`prototip/gorev-penceresi`) 7. tur; gerçek koda geçişte `TaskCompose` ve `exam-form.tsx`'in ders seçicisi aynı parçaları kullanır.

## Evidence

- Canlı ders seçicisi: `src/features/calendar/components/exam-form.tsx:185-207`; Fatih'in ekran görüntüsü (2026-12-09).
- 6. tur: `prototip/gorev-penceresi` `68ae7ee`, `7df74bb`; ekranlar `.scratch/prototip-gorev/ekran-tur6b/`, `ekran-tur6c/`.
- `PropertyItem` API: `src/components/design-system/property-select.tsx:25`.
