# ADR-0023 — Adalet görünürlüğü: paydan sapma, yokluk ve geri çevirme

**Status:** Accepted; kısmen uygulandı (E2: madde 1 sütunları, 2, 6; madde 3 ve önceki dönemler ertelendi; ayrıntı [ADR-0025](ADR-0025-esit-pay-ilk-surum-ve-donem-basi.md))

**Date:** 2026-12-04

## Context

PRODUCT.md'nin "Amaçlar ve ölçütler" bölümü herkes için bir amaç koyuyor: dağıtımın adil olduğunu görebilmek. H1 ölçütü bunu şöyle tarif ediyor: "Neden yine ben?" sorusunun cevabı kişinin kendi ekranında görülür.

[ADR-0002](ADR-0002-rol-gorunurlugu.md) madde 2'ye göre Ar.Gör bugün herkesin adını, toplam puanını ve sırasını görüyor; kendi barem dökümünü görüyor. 2026-12-04 yürüyüşü H1'in tutmadığını gösterdi: eşit paya göre yer hiçbir ekranda yok.

Bu oturumda iki yeni kavram tanımlandı: yokluk ve geri çevirme ([GLOSSARY.md](../../GLOSSARY.md), [nesne haritası](../design/urun-temeli/nesne-haritasi.md)). Bunların görünürlük kuralı da yazılı değildi.

Kararları Fatih verdi, 2026-12-04. Kaynak: ürün temeli haritası, "Ar.Gör'e adalet görünürlüğü" ve "İş envanteri" biletleri.

## Decision

1. **Paydan sapma, herkese açık ve adıyla.** Ar.Gör, bölümdeki her aktif kişi için şunları görür:
   - ad ve dönem puanı;
   - görevlendirme sırası;
   - eşit paydan sapma;
   - bu dönemki görev sayısı;
   - son görev tarihi.

   Bu bilgiler yalnız bu dönem için gösterilir. Kişi kendi önceki dönemlerini görür.
2. **Barem dökümü yalnız kişinin kendisine açık.** Bu kural ADR-0002 madde 2'deki gibi kalır. Başkalarının barem dökümünü yalnız yöneticiler görür. Gerekçe: zor işler baremde daha çok puan getiriyor, bu yüzden adalet puanla okunur. Döküm açılırsa tartışma barem seçimine kayar.
3. **Eşit pay**, bölümün dönem puanının kişilerin dönemde bulunduğu süreye göre bölünmesiyle bulunur.
   - Kısa yokluk eşit payı değiştirmez.
   - Uzun yokluk değiştirir; uzunluğun sınırı Yurtdışı Telafisi kuralıdır.
4. **Yokluk** (yer, neden, süre):
   - yöneticiler (Temsilci, Bölüm Başkanı, Dekan) görür;
   - kişi kendi yokluğunu görür;
   - diğer Ar.Gör'ler görmez.
5. **Geri çevirme** (sayı, neden, kabul oranı):
   - yöneticiler görür;
   - kişi kendi geri çevirmelerini görür;
   - diğer Ar.Gör'ler görmez.
   - Onaylanmama (Temsilci'nin bir bildirimi kabul etmemesi) geri çevirme değildir ve orana sayılmaz.
6. **Pasif kişiler** ADR-0002'deki gibi yalnız yöneticilere görünür.

Kural API'de uygulanır. Her yeni uç `user` rolüyle negatif test alır; bu, ADR-0002'nin genel kuralıdır.

## Alternatives considered

- **Bugünkü gibi bırakmak** (ad, puan, sıra). "Sen hep bana veriyorsun" itirazını cevaplamıyor.
- **Görev sayısı ve son görev tarihini eklemek, paya göre yer olmadan.** Kişi en son kime iş gittiğini görür, ama payının altında mı üstünde mi olduğunu görmez.
- **Greenwich AWP tarzı.** Kişi kendi yerini net görür, bölümü ise adsız bir dağılım olarak görür. Fatih seçmedi: "başkası da az almış mı?" sorusu açık kalıyor.
- **Herkesin barem dökümünü açmak.** Yukarıdaki 2. maddede anlatılan nedenle seçilmedi.

## Consequences

- Ar.Gör'ün göreceği bilgi artar, ama hepsi puandan ve tarihten türetilir. İletişim bilgisi, yokluk ve geri çevirme kapalı kalır.
- Eşit payın hesabı tek yerde yapılmalı. Puan Tablosu, kişi kaydı ve atama listesi aynı değeri gösterir.
- Yokluk ve geri çevirme bugün portalda yok. Bu ADR yalnız görünürlüklerini önceden belirler; özelliklerin kendisi ayrı spec'lerle gelir.

## Migration impact

Kod değişmedi. Uygulama için gerekenler:
- `/api/points` ucuna görev sayısı, son görev tarihi ve sapma alanlarının eklenmesi;
- eşit pay hesabı;
- yokluk ve geri çevirme alanları; bunlar şema değişikliği ister.

ADR-0002 madde 2 bu ADR'ye bağlantı verir. Görünürlük matrisi uygulama sırasında güncellenir.

## Evidence

- [PRODUCT.md, Amaçlar ve ölçütler](../../PRODUCT.md#amaçlar-ve-ölçütler)
- [İş envanteri](../design/urun-temeli/isler.md) · [Nesne haritası](../design/urun-temeli/nesne-haritasi.md)
- Yürüyüş ölçümü: `local-artifacts/olcum/urun-temeli/bulgular.md` (yerel)
- Alan araştırması: Greenwich AWP akran karşılaştırması, UQ iş yükü politikası, PagerDuty Fairness. Ayrıntı ürün temeli haritasının araştırma notunda.
