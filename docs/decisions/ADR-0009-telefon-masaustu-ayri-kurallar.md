# ADR-0009 — Telefon ve masaüstü kendi kurallarıyla

**Status:** Accepted; Değişti: ADR-0017, madde 2; ADR-0024, madde 1 ve 2; ADR-0029, madde 2 ve 9 (madde 5: önizleme bugün yalnız Takvim ve Gelen kutusunda listenin üstüne biner; Onaylar, Personel ve Sıra kuyruk yerleşimini kullanır)

**Date:** 2026-12-01

## Context

Telefonda avatar yalnız Hesap sayfasına gidiyor, çıkış o sayfanın en altında kalıyordu; ölçüm (denetim §5) 16 kontrolün 9'unda başarısızlık gösterdi: kaydet düğmesi ilk ekranda değil, yatay telefonda sabit çubuklar ekranın yarısı, dokunmatik büyük ekranda 20–41 px hedefler, iPhone'da 14 px girdiler. Fatih: telefon ve masaüstü aynı yapılamaz, her biri kendi kullanım ve erişilebilirlik kurallarına uymalı.

## Decision

1. Boyut kararı ekran genişliğine değil dokunmatik imlece bağlanır: dokunmatik imleç varken (`any-pointer-coarse`) hedefler ≥44 px ve girdiler 16 px; yalnız fare varken masaüstü boyutu (32–36 px, 14 px). Gezinme biçimi (önizleme mi sayfa mı) mevcut `useDesktopPointer` kuralında kalır.
2. Hesap menüsünün öğeleri bir kez tanımlanır; masaüstünde açılır menü, telefonda alttan açılan sayfa aynı listeyi çizer.
3. Klavye tek kancada ele alınır: `visualViewport` görünür alt sınırı sabit yüzeylere uygulanır; Android'de `resizes-content` ile çift düşme yapılmaz; klavye açıkken alt sekme çubuğu gizlenir.
4. Ortak karar penceresi telefonda başlık–içerik–alt bölüm olarak ayrılır; alt bölüm isteğe bağlıdır.
5. 1024–1279 px'te önizleme listenin üzerine biner; ≥1280 yan yana kalır.
6. Açık bir alttan sayfa varken bildirim üstte gösterilir.
7. Android geri hareketiyle alttan sayfayı kapatma bu işte yapılmaz; Android emülatörüyle ayrı iş.

## Alternatives considered

- Boyutu `lg:` genişliğiyle sürdürmek: iPad yatay ve dokunmatik dizüstünde parmakla basılamayan hedefler bırakır.
- Telefon için ayrı Hesap sayfası düzeni (çıkışı üste almak): sık işler yine kaydırma ister; menüyle aynı listeyi alttan sayfada açmak hem tutarlı hem 2 dokunuş.
- Geri hareketini `history.pushState` ile hemen eklemek: filtreler (`router.replace`), bekleyen işlemler ve iç içe pencerelerle çakışır; gerçek cihaz testi olmadan güvenli değil.

## Consequences

Dokunmatik dizüstünde fare kullanılırken de 44 px görünür (kabul). Ortak pencere değişikliği bütün formlara dokunur; mevcut form testleri ve yeni Enter/gönderme testleri korur.

## Migration impact

Şema ve sunucu değişmez. Telefon/masaüstü ölçüm betiği `docs/design/olcum/` altına alınır.

## Evidence

- Spec: [`docs/superpowers/specs/2026-12-01-telefon-masaustu-duzeltme-spec.md`](../superpowers/specs/2026-12-01-telefon-masaustu-duzeltme-spec.md)
- Denetim ve ölçüm: [`docs/design/2026-12-01-telefon-masaustu-denetimi.md`](../design/2026-12-01-telefon-masaustu-denetimi.md)
