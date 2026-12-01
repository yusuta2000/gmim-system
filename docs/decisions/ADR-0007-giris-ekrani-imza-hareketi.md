# ADR-0007 — Giriş ekranı imza hareketi istisnası

**Status:** Accepted

**Date:** 2026-12-01

## Context

Fatih giriş ekranının "Awwwards gibi", animasyonlu olmasını istedi. `DESIGN.md` "Sayfa yüklenirken orkestre giriş animasyonu" kullanmayı yasaklıyor; PRODUCT ilke 1 hız hissini öne koyuyor. Oturum 7 gün sürer (`src/app/api/login/route.ts:8`), giriş ekranı kişi başı yaklaşık haftada bir görülür.

## Decision

Giriş ekranı (`/`) tek "imza" ekranıdır. Orada:

- bölüm rengiyle boyanan deniz haritası derinlik eğrisi motifi (SVG), bir kez çizilerek gelir (≤ 1,6 s) ve çok yavaş kayar;
- form öğeleri ≤ 500 ms içinde sırayla belirir; alanlar ilk karede kullanılabilir, hiçbir hareket girişi bekletmez;
- bölüm değişiminde renk 400 ms'de geçer; gönderim yükleniyor, hata (hafif sarsıntı) ve başarı durumlarını gösterir;
- azaltılmış harekette motif durur, yalnız 150 ms opaklık kalır;
- yeni bağımlılık yok (SVG + CSS).

Uygulamanın içindeki ekranlarda `DESIGN.md` hareket kuralı aynen geçerlidir.

## Alternatives considered

- Kuralı her yerde korumak: giriş ekranı istenen ilk izlenimi vermez.
- Canvas/WebGL arka plan: eski telefonda takılma ve yük riski; reddedildi.

## Consequences

Giriş ekranı LCP'si önce/sonra ölçülür (hedef ≤ +50 ms). Motif yalnız giriş ekranında yaşar; başka ekrana taşınmaz.

## Migration impact

Yok (tasarım kararı; veri ve şema değişmez). `DESIGN.md` Motion bölümüne istisna notu uygulama sırasında eklenir.

## Evidence

Fatih'in onayı ("ok canvasta örneğini göster", 2026-12-01). İstişare: `docs/superpowers/specs/2026-12-01-giris-ekrani-istisare.md`. Tuval: https://claude.ai/artifact/1ixxuR34AtAaNLDqSh4bDs, kopya `docs/design/tuval/giris/`.
