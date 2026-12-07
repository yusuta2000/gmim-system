# ADR-0027 — Görsel biçim kararı tasarım skill'leriyle verilir

**Status:** Accepted; Değişti: ADR-0033, madde 2 (madde 1 ve 2: tasarım skill'leri yalnız katalogda karşılığı olmayan biçimi seçer)

**Date:** 2026-12-05

## Context

E2 spec'i (Görevlendirme sırası), paydan sapmayı iki yönlü bir çubukla göstermeyi "uygulama kararı" olarak yazdı. Çubuğun renk, ölçek ve orta çizgisi de spec'te sabitti. Bu karardan önce hiçbir tasarım skill'i çalışmadı. Spec'in çıta örnekleri (PagerDuty, Greenwich AWP) bellekten yazıldı, ekranlarına bakılmadı.

Uygulama oturumu `impeccable` ve `dataviz` skill'lerini çağırdı, ama biçim spec'te karar olduğu için yalnız ayrıntıyı belirledi. Bilet kaydı: "Spec gereği iki yön tek nötr ton". Brifteki "spec ile çelişirse dur" kuralı da skill'in olası itirazını kararsız bıraktı.

ADR-0004'e göre tasarımın ana otoritesi `impeccable`'dır. Önümüzde beş ekran spec'i var (E3–E7).

Fatih, 2026-12-05: bu konuda ya esneklik sağlanacak ya da spec yazılırken düzgünce yazılacak.

## Decision

1. **Kararı veren skill'ler ve sırası:**
   - `impeccable`: ekranın işi ve bir bilginin nasıl gösterileceği. Grafik mi, sayı mı, yerleşim mi, hiçbiri mi? (`shape` ya da `critique`)
   - `dataviz`: yalnız görsel bir sayı gösterimi seçildiyse, onun çizimi: biçim, ölçek, renk, koyu tema.
   - Ardından ayrıntı (`better-accessibility`, `better-writing`) ve denetim (`hallmark`, `improve-ui`).
2. **Spec görsel biçimi iki yoldan biriyle yazar:**
   - **Açık bırakır:** İhtiyacı ve ölçütü yazar; biçimi uygulayan oturumun `impeccable` ve `dataviz` adımlarına bırakır. Seçim ve gerekçe bilete yazılır. Açık bırakılan biçim için "spec ile çelişirse dur" kuralı geçerli değildir.
   - **Karar olarak yazar:** Yalnız şu üçü sağlandıysa:
     - spec yazılmadan önce o skill'ler çalıştı;
     - çıta örnekleri kaynağından açılıp bakıldı;
     - gerekçe ve elenen seçenekler spec'te duruyor.
3. **E2'de uygulama:** Sapmanın biçimi açılır. Bilet 07 biçimi `impeccable` ve `dataviz` ile yeniden seçer; bugünkü çubuk adaylardan biridir.

Kural `docs/design/urun-temeli/ekran-listesi.md` §6'da, "Spec'te mutlaka bulunacaklar" listesindedir.

## Alternatives considered

- **Her spec'te biçimi önceden skill'lerle karara bağlamak.** Tek başına seçilmedi: spec yazımını uzatır; çoğu biçim kararı uygulamada gerçek ekrana bakılarak daha iyi verilir. Kural bunu bir seçenek olarak bırakır.
- **Biçimi hiçbir zaman spec'e yazmamak.** Seçilmedi: bazı ekranlarda biçim işin kendisidir (E1'deki kuyruk gibi) ve spec'te karar olarak durmalıdır.

## Consequences

- Uygulayan oturum açık bırakılan biçimde gerçekten seçim yapar. Seçim ve gerekçe bilette olduğu için Fatih ve görsel inceleme neye bakacağını bilir.
- Spec'te karar olarak yazılan biçimin kanıtı spec'in kendisinde durur.
- E2 bir bilet uzar (07).

## Migration impact

- Kod değişmez.
- E2 spec'inin "Sapmanın görsel biçimi" maddesi ve skill sırası güncellendi. Bilet 07 eklendi, bilet 06 ona bağlandı.
- Ekran listesi §6'ya kural eklendi.

## Evidence

- `docs/specs/2026-12-05-e2-gorevlendirme-sirasi.md`
- E2 bilet 04 yorumları (yerel `.scratch/e2-gorevlendirme-sirasi/issues/`)
- ADR-0004 (tasarım otoritesi)
