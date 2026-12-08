# ADR-0031 — DESIGN.md mutabakat kararları (E3.6 bilet 01)

**Status:** Accepted; Değişti: ADR-0042, madde 8 (madde 6: "Gün gün" düz listesi ve adlı istisnası kalkar; görünüm seçici Gün / Hafta / Ay olur, Gün tek günlük saat ızgarası + Bu hafta önümde ile çalışır ve Benim, Kişi, Ar.Gör yüzleri varsayılan Hafta ile açılır)

**Date:** 2026-12-06

## Context

DESIGN.md mutabakatı (`docs/istisare/2026-12-06-tasarim-yonetisimi/mutabakat.md`) 100 satırın 32'sini güncel değil buldu ve 9 karar istedi. İkisi E3.5'te verildi (Görevlendirme sırası kuyruk yerleşiminde: E3.5 bilet 10; Görevler ve Duyurular E4'e kadar Peek'te: bilet 11, ADR-0029 madde 2 ve 9). Kalan 7 karar öneriyle sunuldu (E3.6 bilet 01; dayanak Linear ölçümü `docs/design/linear-referans/README.md` ve DESIGN.md kuralları).

Fatih'in kararı (2026-12-06): "evet hepsini onaylıyorum".

## Decision

1. **Tek kaynak.** DESIGN.md arayüz ve kullanım için tek güncel kaynaktır; karar kaydı gerekçedir ve aynı commit'te DESIGN.md'ye işlenir. Tuval otoritesi kalkar (ADR-0006 madde 7 değişir); tuvalin yerel kopyası (`docs/design/tuval/`) tarihseldir.
2. **Telefon üst çubuğu başlığı** kendi yazı rolüdür: "çubuk başlığı" 17/600, yalnız telefon üst çubuğunda; `key-value` ödünç alınmaz. Masaüstünde liste sayfası başlığı 44 px başlık satırında 13/500; büyük başlık (`page-title`) yalnız kayıt sayfasında.
3. **Dar listede satır.** Liste 768 px'ten darsa (telefon ya da 400 px kuyruk bölmesi) satır iki satırdır (başlık + meta), en az 56 px; genişte tek satır, 44 px. "40 px" ifadesi kalkar. Kuyruk, Personel ve Görevlendirme sırası bu tek kurala uyar.
4. **Takvim'de tek ana eylem:** "Sınav ekle" ana düğme; "Program ekle" sayfa başındaki "⋯" menüsünde.
5. **İçerik paneli:** kıl çizgi ve tek, çok hafif gölge (Linear ölçümü); ADR-0013 madde 2 metni buna göre okunur.
6. **Takvim görünümü:** "Ay / Hafta / Gün gün"; ay ızgarası her zaman var; liste görünümü gün gün çizelgedir. "Liste biçiminde takvim kullanma" kuralı "takvimi yalnız liste olarak verme" anlamındadır. Varsayılan görünüm E5'te.
7. **Kenar çubuğunda seçili öğe:** `surface-selected` zemin + `accent-ink` ikon ve yazı, 600; sol kenar çizgisi yok.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | hepsi (satır kuralı, sayfa başı); Takvim (eylem, görünüm) |
| Kalıplar | liste satırı, sayfa başı, kenar çubuğu öğesi, içerik paneli |
| Ortak parçalar | satır, sayfa başı (telefon başlık rolü), gezinme öğesi, takvim ızgarası seçicisi |
| Değişen kararlar | ADR-0006 madde 7; ADR-0013 madde 2 (metin); ADR-0012 yazı rolleri (yeni rol) |
| DESIGN.md | ön bölüm (yazı rolleri), Overview :196, Typography, Layout :288–:292, Elevation, Takvim :420–:422, Navigation :455, Don'ts :506 |

## Alternatives considered

- Tuval otoritesi kalsın: seçilmedi; erişilemiyor, güncel olmayan satırların kökü.
- Kuyrukta da tek satır 44 px: seçilmedi; 400 px'te başlık ve meta sığmıyor, kesilir.
- Panelde gölge kalksın: seçilmedi; Linear ölçümü hafif gölgeyi gösteriyor, kod zaten böyle.
- Seçili gezinme öğesinde zemin kalksın: seçilmedi; Linear seçili öğeyi hafif zeminle işaretliyor.

## Consequences

- E3.6 bilet 08 ADR-0006 ve ADR-0013'ün durum satırlarını işaretler; bilet 09 DESIGN.md satırlarını bu kararlara göre düzeltir.
- Kod değişikliği gerektirenler (çubuk başlığı rolü, dar liste satırı 56 px, Takvim "Program ekle" menüde) E3.6 bilet 09'un "kodda tutmuyor" satırlarıyla birlikte yapılır.

## Migration impact

- Belgeler: DESIGN.md, ADR-0006, ADR-0013 durum satırları, `docs/INDEX.md`.
- Kod: sayfa başı parçası (telefon başlık rolü), satır parçası (dar liste), Takvim sayfa başı.
