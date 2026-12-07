# ADR-0033 — "Var olanı kullan" varsayılandır: kalıp kataloğu, adlı istisna, ADR-0027 daralır

**Status:** Accepted

**Date:** 2026-12-07

## Context

Mutabakat ve kaçış analizi (`docs/istisare/2026-12-06-tasarim-yonetisimi/`) sapmanın karar düzeyinde üretildiğini gösterdi: ADR-0029 madde 2 tablosu Sıra'ya Kuyruk ve Rehber'den ayrı satır verdi ve "görünüşü `impeccable` seçer" dedi; ADR-0027 görsel biçimi her seferinde skill'e bırakıyor. "Önce var olan parçayı kullan" kuralı hiçbir yerde yoktu. Sonuç: `QueueLayout` (Onaylar ve Personel kullanıyor) varken Sıra için ayrı bir yan kap yazıldı, 1280 px'te satır iki satıra düştü (`DESIGN.md` "768 px ve üstünde tek satır" ile çelişti).

Sözleşme karar 2 ve E3.6 spec'i K2: kalıp kataloğu ve "var olanı kullan" varsayılanı; ADR-0027 buna göre daralır.

Tuval otoritesinin kalkması bu kaydın konusu değildir: ADR-0031 madde 1 verdi ve ADR-0004 madde 6 ile ADR-0006 madde 7'yi o kayda göre işaretledi.

## Decision

1. **Var olanı kullan varsayılandır.** Yeni bir ekran işi önce DESIGN.md'deki kalıp kataloğunda niyetini bulur (niyet → ekran tipi → kalıp → parça → kullanan ekranlar → ne zaman kullanılmaz → kaynak karar) ve satırdaki tasarım sistemi parçasını kullanır. Parça yoksa ya da yetmiyorsa iş durur; çözüm yeni görünüş değil, aşağıdaki madde 3'tür.
2. **ADR-0027 daralır.** `impeccable` ve `dataviz` yalnız katalogda karşılığı olmayan biçimi seçer (ADR-0027 madde 1). Katalogda karşılığı olan biçim için spec "açık bırakır" yolunu kullanamaz, parçayı adıyla yazar (madde 2). ADR-0027'nin geri kalanı değişmez: iki yolun kapıları (skill'ler önce çalışır, çıta kaynağından açılır, gerekçe ve elenenler yazılır) karşılıksız biçim için aynen geçerlidir; ADR-0029'daki "görünüşünü `impeccable` seçer" cümlesi de bu sınırla okunur.
3. **Yeni kalıp yalnız karar kaydıyla.** Kataloğa kalıp ya da parça eklemek, mevcut birini ayırmak ya da yan kap gibi ikinci bir biçim yazmak yeni bir karar kaydı ister; kayıt "var olan neden yetmiyor" sorusunu somut kanıtla (hangi parça, hangi ekran, ne ölçüldü) cevaplar ve Etki tablosunu (ADR-0032) doldurur.
4. **Adlı istisna kuralı.** Bir kalıbın hedef dışı kullanımı yalnız adlı istisna olarak yaşar: her istisnanın bitiş işi ve gerekçesi yazılıdır; kalıp başına en çok iki istisna; yeni istisna yeni kalıp gibi karar kaydı ister. İstisna, hedefe ulaşmanın yolu olarak kullanılamaz.
5. **Kalıp kimlikleri tek kaynaktır.** Katalogdaki kalıp kimlikleri kalıp uygunluk testindeki manifestoyla aynıdır; test eşleşmeyi denetler (E3.6 K3).

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | yok (kural yeni işlerin nasıl kurulacağını belirler; ekranın bugünkü hâline dokunmaz) |
| Kalıplar | tümü: kalıp kataloğu DESIGN.md'de kalıp kimliği taşıyan tek liste olur; yeni kalıp ve adlı istisna kuralları |
| Ortak parçalar | yok (parçalar değişmez; kullanımları zorunlu hâle gelir) |
| Değişen kararlar | ADR-0027 madde 1 ve 2 (daralır); ADR-0029 madde 2 ("Görünüşü `impeccable` seçer" cümlesi daralır: yalnız katalogda karşılığı olmayan biçim) |
| DESIGN.md | kalıp kataloğu bölümü (E3.6 bilet 10 ve 11), "Do" listesinde "var olanı kullan" satırı |

## Alternatives considered

- **ADR-0027'yi olduğu gibi bırakmak:** seçilmedi. Her biçim kararı skill'e açık kaldığı sürece aynı niyet için ikinci bir parça yazmak kuralın içinden yapılabilir; sapma ADR-0029 Sıra satırında bu yolla doğdu.
- **ADR-0027'yi kaldırmak:** seçilmedi. Katalogda karşılığı olmayan biçim (sapma görseli gibi) için skill'e dayanan iki yol hâlâ gerekli.
- **Yalnız belge, test yok:** seçilmedi. "Var olanı kullan" belgede yazılı kalırsa denetlenmez; kalıp uygunluk testi (K3) ve kimlik eşleşmesi bu yüzden kuralın parçasıdır.
- **Adlı istisnaya sayı sınırı koymamak:** seçilmedi. Sınırsız istisna kataloğu boşaltır; "kalıp başına en çok iki" ölçülebilir ve aşıldığında karar ister.

## Consequences

- E4–E7 spec'leri açılış biçimini ve kalıbı katalogdan alır, yorumlamaz; karşılığı yoksa yeni kalıp kararıyla başlar.
- Skill'ler (`impeccable`, `dataviz`) bir ekran işinde artık ilk adım değildir; ilk adım katalog taramasıdır. Karşılıksız biçim seçimi daha az sık, daha gerekçeli olur.
- Katalog bakım ister: parça değişince kalıp satırı ve manifesto aynı değişiklikte güncellenir; aksi hâlde kalıp testi düşer.
- Risk: katalog eksikse "var olan" yanlış seçilebilir. Bu, inceleme ve envanter ölçümünün işidir; katalogdaki "ne zaman kullanılmaz" sütunu bunu azaltır.

## Migration impact

- Belgeler: ADR-0027 durum satırı; DESIGN.md kalıp kataloğu ve Do satırı (bilet 10 ve 11), `docs/design/urun-temeli/ekran-listesi.md` §6, AGENTS.md "Tasarım işi" (K2), `docs/INDEX.md`.
- Kod: kalıp uygunluk testi ve manifesto (E3.6 K3).
- Veri ve şema: yok.

## Evidence

- Spec: `docs/specs/2026-12-06-e3-6-tasarim-duzeni.md` (K2, K3).
- İstişare: `docs/istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md` (karar 2, §7.4), `mutabakat.md` (U18), `kalip-katalogu-taslak.md`, `kacis-analizi.md`.
- Onay: Fatih'in 2026-12-06'da onayladığı spec, `docs/specs/2026-12-06-e3-6-tasarim-duzeni.md`, Implementation Decisions → K2 ("ADR-0027 daralır"). Tuval kararı: E3.6 bilet 01, ADR-0031 madde 1.
- Karşı işaret: ADR-0027 ve ADR-0029 durum satırları; belge denetimi `impact_counter_mark_missing` kontrolü.
