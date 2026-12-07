# ADR-0021 — Görev penceresi: sıra kişi listesinde, puan tek soru

**Status:** Accepted; Değişti: ADR-0038, madde 3

**Date:** 2026-12-04

## Context

improve-ui görev penceresi turu (`task-compose.tsx`) iki ürün sorunu ölçtü. Temsilci "Kişi"yi açınca sıra ve puan yok; liste ne ada ne sıraya göre dizili (Puan Tablosu'nda 1., 2., 3. sıradakiler listede 2., 8., 10. ad). Puan dört kontrolde soruluyor ("Kategori yok", "0 puan", "Puanı temsilci belirlesin", değişen açıklama) ve hiçbiri seçilmezse görev sessizce 0 puanla gidiyor (`task-form.tsx:62`). `DESIGN.md` "Sıra şeridi"ni görev atama penceresinde kişi seçiminin üstünde istiyordu; bu hiç uygulanmamıştı. Seçenekler, projenin bileşenleriyle kurulan bir prototipte 48 durumda ölçüldü (`local-artifacts/olcum/2026-12-04-gorev-pencere-tur3-prototip/`). Fatih önerileri onayladı ("önerilerin güzel", 2026-12-04).

## Decision

1. **Sıra kişi listesinin içinde.** Görev penceresinde "Kişi" açılınca liste görevlendirme sırasına göre dizilir (`features/points/rank.ts` ile aynı sıra, Puan Tablosu verisinden); her satırda sıra, ad, puan. Arama kutusu var. Kimse kendiliğinden seçilmez. Pencerede ayrı sıra şeridi yok. `DESIGN.md` "Sıra şeridi" maddesi buna göre değişir.
2. **Puan tek soru: "Barem".** Tek düğme; boşken "Barem" yazar. Listenin başında "Barem dışı, puanı yaz" ve (yalnız kayıt bildirirken) "Puanı temsilci belirlesin"; sonra baremler, puanları sağda hizalı. Puan kutusu yalnız "Barem dışı" seçilince görünür ve odağı alır. Hiçbiri seçilmezse gönderim durur: "Barem seçin ya da barem dışı puanı yazın." 0 puan isteyen "Barem dışı"nı seçip 0 yazar. API kuralı değişmez.
3. **Pencerede adlar tek:** "Barem" (kategori değil), "Görev başlığı", ana düğme işin fiili ("Görev ata" / "Onaya gönder"). İşin türü (Görev ata / Kayıt bildir) baş satırında seçilir, özellik satırında değil.
4. **Açılan listeler** ui-sdk Select ile düğmeye bağlı açılır; telefonda alttan tam genişlik (`presentation="auto"`).
5. **Masaüstünde pencere ekranın üst kısmına sabit**, yalnız aşağı uzar; hatalar özellik satırının altında toplanır, satırı kaydırmaz.

## Alternatives considered

- Sıradaki 3 kişi pencerede ayrı blok (DESIGN.md'nin eski yeri): pencere 289 → 419 px uzuyor, "Kayıt bildir"de gizlenmesi gerekiyor, 4. sıradaki için yine liste açılıyor.
- Bugünkü kontrolleri tutup yalnız sessiz 0'ı kapatmak: dört parça ve açıklama cümlesi kalıyor.

## Consequences

Kişi seçimi artık iki yerde aynı bileşenle (takvimdeki gözetmen seçicisi ve görev penceresi) ama iki ayrı uygulamada; tek modüle toplamak ayrı iş (`improve-codebase-architecture`). Görev penceresi Puan Tablosu sorgusunu açılışta yükler (yönetici). Excel aktarımı ve API'nin 0 puan varsayılanı değişmez.

## Migration impact

Şema ve veri yok. Değişen: `task-compose.tsx`, `task-form.tsx`, `schemas.ts` (hata metni), testler, `DESIGN.md`, değişiklik günlüğü.

## Evidence

Spec: [2026-12-04-gorev-penceresi-spec.md](../superpowers/specs/2026-12-04-gorev-penceresi-spec.md). Ölçüm: `local-artifacts/olcum/2026-12-04-gorev-pencere-tur3-once/`, `…-tur3-prototip/proto.json`.
