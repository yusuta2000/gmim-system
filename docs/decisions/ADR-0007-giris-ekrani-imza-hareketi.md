# ADR-0007 — Giriş ekranı imza hareketi istisnası

**Status:** Accepted

**Date:** 2026-12-01

## Context

Fatih giriş ekranının "Awwwards gibi", animasyonlu olmasını istedi. `DESIGN.md` "Sayfa yüklenirken orkestre giriş animasyonu" kullanmayı yasaklıyor; PRODUCT ilke 1 hız hissini öne koyuyor. Oturum 7 gün sürer (`src/app/api/login/route.ts:8`), giriş ekranı kişi başı yaklaşık haftada bir görülür.

## Decision

Giriş ekranı (`/`) tek "imza" ekranıdır. Orada:

- bölüm rengiyle boyanan deniz haritası derinlik eğrisi motifi (SVG), bir kez çizilerek gelir (≤ 1,6 s) ve sabitlenir (2026-12-08: 44 s sonsuz kayma WCAG 2.2.2 ve Hallmark kapı 18 gereği kaldırıldı; tek seferlik çizim ve bölüm rengi geçişi korundu);
- form öğeleri ≤ 500 ms içinde sırayla belirir; alanlar ilk karede kullanılabilir, hiçbir hareket girişi bekletmez;
- bölüm değişiminde renk 400 ms'de geçer; gönderim yükleniyor, hata (hafif sarsıntı) ve başarı durumlarını gösterir;
- azaltılmış harekette motif durur, yalnız 150 ms opaklık kalır;
- yeni bağımlılık yok (SVG + CSS).
- 2026-12-08 (`improve-ui` + Hallmark, Fatih onayı 1-A, 2-A, 3-A): masaüstünde sağ paneldeki üst "Erişim" bandı kaldırıldı ve form dikey ortalandı; "Şifrenizi mi unuttunuz?" yalnız giriş formunda görünür; bölüm satırlarında sağ yön oku ve şifre alanında erişilebilir göster/gizle düğmesi eklendi; dar telefonda (320 px / %130 yazı) kapak yüksekliği `min-height` ile esner.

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
