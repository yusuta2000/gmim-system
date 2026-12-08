# ADR-0043 — Takvimin görsel uyumu: seçili gün, sayfa başı, açık ızgara, tek biçim

**Status:** Accepted

**Date:** 2026-12-08

## Context

E5 sonrası Takvim (Bölüm · Hafta) Fatih'e "güzel ama değil; site dizaynıyla aynı gibi ama değil; 3–4 farklı dünya" hissi verdi. improve-ui ölçümü (`local-artifacts/olcum/takvim-uyum-*`, rapor `local-artifacts/olcum/takvim-uyum-rapor.html`) yazı boyutlarının sitenin geri kalanıyla aynı olduğunu, ayrışmanın çizgi, kenar ve ritimde olduğunu gösterdi:

- Seçili gün sütunu `surface-selected` ile boyanıyor; bu zemin (L 89.0) çizgiyle (L 89.6) neredeyse aynı, sütunda çizgiler kayboluyor. Koyu temada da sıra aynı (0.288 / 0.290). `surface-selected` liste satırı için yapıldı; çizgilerin altına serilmesi rolünün dışında.
- Sayfa başı üç satır (başlık, seçiciler, `figure` dönem başlığı); diğer liste ekranlarında iki. `figure` sitede sayı rolü ("8 puan").
- 1366 px'te kişi satırları 57 ve 75 px; boş hücre düğmesi 44 px sabit, uzun satırda 19 px tıklanmayan şerit (62 boş hücrenin 26'sı).
- Izgara dört yanı çizgili kutu; başlık 273, kişi adı 284, lejant 291 px: üç sol kenar. Görevler'de tek kenar.
- Aynı bilgi farklı görünümde: kişi adı 13/500 ve 13/450; ders üç biçim; saat mor kutulu, kısa çizgili ve uzun çizgili; tarih altı biçim; durum ızgarada ikon, kayıtta sözcük.
- Bölüm (`RosterGrid`) ile Benim/Ar.Gör (`MonthGrid`) yüzlerinde gün başlığı, bugün işareti ve hafta sonu zemini farklı; Gün görünümünde iki saatlik sınav iki kutu; iki seçici aynı satırda farklı boyda.

Bağımsız görsel inceleme (Opus, kör) 25 bulgu verdi; doğrulananlar bu kararın içinde.

## Decision

1. **Seçili gün başlıkta rozetle işaretlenir; sütun boyanmaz.** Bütün takvim ızgaralarında (`RosterGrid` hafta/ay/gün başlığı, `MonthGrid` hafta/ay) seçili günün numarası `ink` zemin ve `on-accent` yazıyla rozet içinde durur (telefon gün şeridiyle aynı renk dili; şeridin kendisi değişmez). Üç başlık yapısında yeri: Bölüm hafta/ay gün düğmesinin sayısı; Bölüm gün görünümünde sütunlar saat olduğu için rozet yok, seçili gün dönem adındadır; `MonthGrid` haftada gün başlığının sayısı (başlık seçili günü bilmeye başlar), ayda hücredeki tarih düğmesinin sayısı. `aria-pressed` gün düğmesi olan yerde kalır. Seçili sütunun hücreleri zemin almaz; çizgiler her günde aynı. Bugün işareti değişmez (`accent-ink` 600 sayı + 1 px accent kenar, ADR-0042 madde 4). `surface-selected` takvimde yalnız açık kaydın iş kutusunda kalır (ADR-0042 madde 4).
2. **Sayfa başı: başlık satırı + tek araç satırı.** Masaüstünde araç satırı soldan sağa: yüz seçici (`Bölüm`/`Benim`; Ar.Gör'de `Sınavlar`/`Haftalık program`) · `Bugün` · ‹ › · dönem adı · sağda görünüm seçici. Dönem adı `list-title` (13/500, tabular) olur; `figure` takvimde kullanılmaz, sayı rolüne döner. `Bugün` dönem adının önünde durduğu için görünüm değişince yer değiştirmez. Aynı satırdaki iki seçici aynı boyutu taşır (Görevler'in durum seçicisiyle aynı). Benim/Kişi yüzlerinde dönem grubu bugün `MonthGrid`'in içinde; ızgara bu grubu araç satırına verecek bir yuva ya da denetimli prop taşır (yeni kip değil). Kişi yüzünün kişi seçicisi yüz seçicinin yanında durur. 1024–1279 px'te satır sığmazsa görünüm seçici sağda sabit kalır, dönem grubu kısalmaz, kişi seçicisi kısalır. Telefon başının yerleşimi bu kararın dışındadır (ADR-0013 madde 4); telefonda da dönem adı `figure`'dan `list-title`'a iner.
3. **Izgara açık; içerik tek sol kenarda.** Takvim ızgaraları (`RosterGrid`, `MonthGrid`) dış sol ve üst çizgi taşımaz; ilk sütunun metni (kişi adı, köşe başlığı, saat etiketi) sayfa başlığıyla aynı sol kenardan başlar. Lejant da aynı kenardadır. Gün ve satır çizgileri kalır.
4. **Takvimde her bilgi türü tek görünüm.** Biçimleyiciler `src/lib/format.ts`'teki var olanlardır (`formatDay`, `formatWeekRange`, `formatMonth`, `formatTimeSlot`); yenisi yalnız eksik biçim için aynı dosyaya eklenir, takvim bileşeninde elle biçim yazılmaz. Görsel biçim ile sesli biçim (`spoken`) ayrı kalır. Tek rol:
   - kişi adı her yerde `list-title` (13/500, `ink`);
   - iş, ızgarada ve gün panelinin kişi satırlarında aynı iş kutusu (`RosterGrid.Item`); tam ad yalnız başlıkta;
   - saat aralığı her yerde `HH:MM–HH:MM` (uzun çizgi), `meta` rengi, renkli kutusuz; renk yalnız iş kutusunda;
   - tarih: aralık `7–13 Aralık 2026`, ay aşan aralık `28 Aralık 2026 – 3 Ocak 2027`, tek gün `10 Aralık Perşembe`, sütun `Per 10`, menü başlığı `{kişi}, {gün} {ay}`;
   - durum her yerde ADR-0042 madde 2'deki ikonla; sözcük yer olan yerde (gün paneli İşler, kayıt) ikonun yanında.
5. **Kişi hücresi tek satır, boş hücrenin tamamı tıklanır.** Kişi adının altındaki puan ve son görev bilgisi tek satırdır (sığmazsa son görev kesilir, tam metin kişi kaydında). 1280–1439 px'te kişi sütunu 10rem. Boş hücredeki ekleme düğmesi dolu hücredeki görünmez düğme gibi hücrenin tamamını kaplar, köşesizdir.
6. **Lejant iş kutusunun aynısı.** Lejant öğeleri ızgaradaki iş kutusuyla aynı köşe, zemin ve yazıyı taşır. Ay görünümünde iş kutusu harf gösterdiği için lejant harfi de gösterir (`S Sınav`, `G Görev`, `D Ders`, `Y Yokluk`); tür anlamı yalnız renge bırakılmaz.
7. **Bölüm ve Benim yüzleri aynı gün başlığını ve hafta sonu zeminini kullanır.** `MonthGrid` gün başlığı `RosterGrid.ColumnHeader` kuralını izler (gün adı `meta`, sayı `list-title`, bugün ve seçili gün madde 1). Hafta sonu zemini iki ızgarada aynı token'dır. `Tüm gün` etiketi kırılmaz.
8. **Çok saatli iş Gün görünümünde tek iş olarak okunur.** Bölüm · Gün ızgarasında saat hücreleri korunur (her saatin işleri, çakışması ve ekleme düğmesi yerinde kalır). Birden çok saate yayılan iş başladığı saatte adıyla, devam ettiği saatlerde aynı renkte, adsız ve aradaki boşluğu kapatan devam parçasıyla çizilir; aynı saatteki başka iş onun altında durur. `colSpan` kullanılmaz (dış göz: çakışan işi ve saatlik eklemeyi kaybettirir).
9. **Ana düğmeden açılan sınav penceresi seçili günle açılır.** `Sınav ekle` (sayfa başı) sınav formunu etkin yüzün çözdüğü seçili günle açar (Bölüm: adres ya da bugün; Benim/Kişi: ızgaranın seçili günü), saatler boş (E5-06 başlangıç değeri).
10. **Hafta sonu genişliği belgesi koda uyar.** ≥ 1440 px'te de hafta sonu sütunları 4.75rem'dir (kod `globals.css:501–506`). Eşit genişlik 1440 px'te çizildi ve hafta içi iş adlarını kestiği için seçilmedi. DESIGN.md ve ADR-0042 madde 5 bu değerle düzeltilir.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Takvim (Bölüm, Benim, Kişi yüzleri; Ar.Gör takvimi), masaüstü; telefonda yalnız madde 1 (gün şeridi zaten rozet) ve madde 4 (biçim) |
| Kalıplar | `kisi-gun-cizelgesi` (Kişi × gün çizelgesi), MonthGrid olay takvimi, sayfa başı (44 px başlık + araç satırı) |
| Ortak parçalar | `RosterGrid` (ColumnHeader, Cell, Viewport, PersonCell, EmptyCellButton, Item, Legend, Panel), `MonthGrid` (gün başlığı, hafta sonu, saat sütunu), `SegmentedSwitch` (boyut kullanımı), `src/lib/format.ts` biçimleyicileri (genişler) |
| Değişen kararlar | ADR-0042 madde 2 (durum sözcüğü gün paneli İşler'de ve kayıtta ikonun yanında görünür); ADR-0042 madde 5 (hafta sonu daralma aralığı: ≥ 1440 px'te de 4.75rem); ADR-0042 madde 8 (Benim yüzü gün başlığı ve hafta sonu zemini RosterGrid kuralıyla). ADR-0042 madde 4'teki açık kayıt ve bugün kuralları korunur |
| DESIGN.md | Tipografi tablosu `figure` satırı ("takvimde ay adı" çıkar); "Takvim" bölümü (seçili gün işareti, sayfa başı araç satırı, açık ızgara, biçim kuralları, lejant, hafta sonu genişliği); renk "Yüzeyler" satırında `surface-selected` takvim notu |

## Alternatives considered

- **Seçili gün gri kalır, çizgi koyulaşır.** Belge değişmezdi; ama seçili sütunda başka hiçbir yerde olmayan üçüncü bir çizgi koyuluğu doğardı ve gri üç anlam taşımaya devam ederdi (seçili, hafta sonu, kenar çubuğu).
- **Yedi gün eşit genişlik (1280–1439 ve ≥ 1440).** Çizildi: 1366 ve 1440 px'te hafta içi iş adları "GMI …" diye kesiliyor. When I Work eşit genişlik kullanır ama sağda gün paneli yok.
- **Kişi adı ile puan aynı satırda** (Görevlendirme sırası listesi gibi). 1366 px'te adlar kesildi ("Mehmet …"); reddedildi.
- **İş kutularının köşesini küçültmek.** Köşe sitenin ortak 8 px değeri; kutu alçak olduğu için yuvarlak görünüyor. Değiştirilmedi.

## Consequences

- Takvim, sitenin liste ekranlarıyla aynı kenar ve başlık düzenine girer; gün paneli ve ızgara aynı bilgi dilini konuşur.
- Biçim kuralları tek modülde toplanır; yeni takvim parçaları biçimi kendisi yazmaz.
- `RosterGrid` ve `MonthGrid` başlığı ortak kurala bağlanınca iki ızgaranın testleri birlikte değişir.
- 1366 px'te 10 kişi kaydırmadan görünür (satır 57 px, araç satırı tek).

## Migration impact

Şema, API ve veri değişmez. Ekran kodu, DESIGN.md, ADR-0042 Status satırı ve ilgili testler değişir. Uygulama spec'i: [2026-12-08-takvim-uyum](../specs/2026-12-08-takvim-uyum.md).

## Evidence

- İstişare ve ölçüm notu: [sozlesme.md](../istisare/2026-12-08-takvim-uyum/sozlesme.md)
- Ölçüm ve öneri çizimleri (git dışı): `local-artifacts/olcum/takvim-uyum-once/`, `takvim-uyum-genislik-once/`, `takvim-uyum-haller*/`, `takvim-uyum-oneri/`, rapor `takvim-uyum-rapor.html`
- Fatih onayı: 2026-12-08 ("önerilerin güzel, spec ve ticket yaz")
- Dış göz (Codex gpt-6.2-sol, high): [dis-goz-codex.md](../istisare/2026-12-08-takvim-uyum/dis-goz-codex.md); madde 1, 2, 4, 8 ve 9 bu incelemeyle düzeltildi
