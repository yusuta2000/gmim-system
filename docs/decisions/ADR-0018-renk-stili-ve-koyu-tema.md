# ADR-0018 — Renk stili "Camgöbeği, tek aile", tam koyu tema, tema sistem ayarını izler

**Status:** Accepted

**Date:** 2026-12-04

## Context

improve-ui renk turu (rapor ve istişare: [`2026-12-04-renk-stili-ve-koyu-tema-istisare.md`](../superpowers/plans/2026-12-04-renk-stili-ve-koyu-tema-istisare.md)). Koyu tema ilk kez ölçüldü (`local-artifacts/olcum/2026-12-04-renk-koyu/`, 80 ölçüm): axe 0 hata, ama 80 ekranın 36'sında koyu tema daha az yazı rengi taşıyor (açık 380 → koyu 289). `globals.css` `.dark` bloğunda 18 token "koyu karşılık yok" notuyla başka bir değere bağlı:

- K1: dört durumun yazısı ve zemini koyuda aynı beyaz yazı ve kart zemini.
- K2: bölüm tonlu zemin (`dept-soft`: odak kartı, takvimde kendi sınavın) koyuda kart zemini.
- K3: koyuda kenar çubuğu (0.185) ana panelden (0.170) açık; Linear koyuda çerçeve 0.144 < panel 0.177 < yüzen 0.204 (`docs/design/linear-referans/README.md`, "Koyu tema").
- K4: koyuda `surface-hover` = çizgi, `hairline-strong` = `hairline`, vurgu üzerine gelme = vurgu.
- K5: yüzen katman gölgesi koyu mürekkep tonunda; koyu zeminde görünmüyor.

Tema yalnız elle seçiliyor; ilk açılış her zaman açık. DESIGN.md "Varsayılan sistem tercihi" diyordu, uygulanmamıştı. Açık temada 8 renk sRGB dışındaydı. Gri tonlar ton 250, vurgu 192: Linear gri tonlarını kendi vurgusunun tonundan alıyor.

Fatih, 2026-12-04: "bütün kararlar önerilerin gibi olsun, K5 dahil" (rapordaki seçenekler: A/B/C/D stil; tema için üç seçenek).

## Decision

1. **Renk stili A, "Camgöbeği, tek aile".** Vurgu GMİM camgöbeği kalır (ADR-0006 madde 6). Açık temanın gri tonları ve yazıları ton 195'e çekilir (kroma değişmez, çok düşük). Bütün renkler sRGB içinde: kroma sığana kadar düşürülür, ton ve açıklık sabit.
2. **Koyu temanın her token'ı kendi koyu değerini taşır.** `.dark` bloğunda "koyu karşılık yok" kalmaz. Koyu katman sırası: çerçeve 0.150 < panel 0.175 < kart/yüzen 0.205 < üzerine gelme 0.255 < çizgi 0.290 < güçlü çizgi 0.360. Durumlar koyuda kendi tonunda (zemin L≈0.28, yazı L≈0.80); bölüm tonlu zemin L 0.270; vurgu üzerine gelince açılır.
3. **Koyu yüzen katman:** 1 px %10 beyaz kenar + `0 2px 32px` siyah %35 gölge (Linear ölçümünden). Panel gölgesi koyuda siyah tonda.
4. **Tema üç seçenekli: Sistem (varsayılan), Açık, Koyu.** Kayıt yoksa ya da "Sistem" seçiliyse telefonun/bilgisayarın ayarı geçerli ve ayar değişince sayfa izler. CSS tarafında tek geçiş yolu kalır: `html.dark` sınıfı.
5. Ölçüt (sonraki turlar için): **bir ekranın koyu temadaki yazı rengi sayısı açık temadakinden az olmaz;** axe bunu göremez.

## Alternatives considered

- B "Sıcak kâğıt, petrol", C "Lacivert", D "Mürekkep" (ana düğme siyah, bölüm rengi küçük işaretlerde): raporda çizildi. C ve D ADR-0006 madde 6'yı geri alırdı; D GMİM/DUİM ayrımını zayıflatır. B denenebilir bir görünüş, ama kimliği korumanın getirisi daha yüksek. Yeniden önerilmez, Fatih isterse açılır.
- Tema "Açık varsayılan + Sistem seçeneği": çoğu kişi seçeneği görmez; telefonu koyu olan Ar.Gör beyaz ekranla karşılaşmaya devam eder.

## Consequences

Açık temada fark çok küçük. Koyu temada durumlar, bölüm tonu, üzerine gelme ve yüzen katmanlar okunur hâle gelir. Telefonu koyu olan kişiler artık siteyi koyu açar; koyu tema birincil temalardan biri olur (ADR-0006 "açık tema birincil" maddesi "açık tema tasarımın ilk ölçüsü" anlamına daralır). DUİM'de "atanmış" durumu (ton 258) bölüm vurgusuyla (255) aynı renkte: bu karardan önce de böyleydi, ayrı iş.

## Migration impact

`src/app/globals.css` (`:root` ve `.dark`), `DESIGN.md` ön bölümü ve kontrast notu, `src/lib/theme.ts`, `src/app/layout.tsx` ilk boyama betiği, `portal-toolbar.tsx` hesap menüsü, `account-screen.tsx`, token ve tema testleri. Ekran bileşenleri değişmez. Veri ve API etkilenmez. Eski `gmim_theme` kayıtları (`light`/`dark`) geçerli kalır.

## Evidence

Spec: [`2026-12-04-renk-ve-koyu-tema-spec.md`](../superpowers/specs/2026-12-04-renk-ve-koyu-tema-spec.md). Ölçüm: `local-artifacts/olcum/2026-12-04-renk-koyu/` (önce), `…-renk-sonra-*` (sonra).
