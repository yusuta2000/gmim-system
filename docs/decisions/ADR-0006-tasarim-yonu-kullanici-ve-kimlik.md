# ADR-0006 — Tasarım yönü: öncelikli kullanıcı, kurumsal kimlik, hız önceliği

**Status:** Accepted; Değişti: ADR-0013, madde 1 (madde 7: köşe 4/8/12 yerine 8/12/tam); ADR-0031, madde 1 (madde 7: tuval bağlayıcı değil, DESIGN.md tek kaynak); telefon sekmesi adı "Puanlar" → "Sıra" E2 spec'iyle (`docs/specs/2026-12-05-e2-gorevlendirme-sirasi.md`); madde 7: Triage çubuğu kaydın üstünde → kabın altında yapışkan, DESIGN.md mutabakatıyla (`docs/istisare/2026-12-06-tasarim-yonetisimi/mutabakat.md` satır 67)

**Date:** 2026-11-30

## Context

Yeniden tasarım (ADR-0004) için `impeccable init` PRODUCT.md yazarken koddan çıkarılamayan üç soru Fatih'e soruldu.

## Decision

1. **Öncelikli kullanıcı:** Ar.Gör (telefonda) ve yöneticiler (masaüstünde) **eşit önceliklidir**. Her ekran iki sahnede de ölçülür (390 px ve 1440 px). *Güncelleme (Fatih, 2026-12-04):* öncelik artık [PRODUCT.md, Amaçlar ve ölçütler](../../PRODUCT.md#amaçlar-ve-ölçütler) bölümünde. Temsilci'nin dağıtım işi ile herkesin kendi işi birinci; adalet görünürlüğü ve denetim ikinci. Temsilci aynı zamanda Ar.Gör'dür. Telefon ve bilgisayar Ar.Gör için de eşittir, çünkü giriş çoğunlukla e-postadan oluyor. İki sahnede ölçme kuralı sürer.
2. **Kurumsal kimlik:** resmi İTÜ logosu/renkleri zorunlu değil. "İTÜ DF Ar.Gör Portalı" adı ve bölüm rengi yeter. Mevcut renkler korunmak zorunda değil; tonlar ve uyum yenilenebilir.
3. **"Yavaş" hissi önceliği:** (a) sayfa geçişlerindeki boş/iskelet bekleme ilk sırada; ardından (b) işlem sonrası tepkinin gecikmesi/görünmemesi ve (c) giriş ve ilk açılış. Uygulama planı bu sırayı izler.
4. **Ar.Gör'ün telefondaki "gelen görev" akışı en üst öncelik** (kullanılabilirlik: mobil yön bulma / bilgi hiyerarşisi). Bir görev veya gözetmenlik geldiğinde Ar.Gör portalı telefonda e-postadan ya da bildirimden açınca neyin nerede olduğunu anlamıyor; masaüstü biraz daha iyi. Gereksinim: e-posta/bildirimden **tek dokunuşla o görevin kendisine** (kayıt sayfası veya önizlemesi) inilir; 390 px'te kaydırmadan tek ekranda ne, ne zaman, nerede, kim atadı, kaç puan ve Kabul et / Reddet görünür. Bitti ölçütü: e-postadan "kabul edildi"ye en fazla 2 dokunuş (oturum açıkken); 390 px'te ne, ne zaman, nerede, atayan, puan ve Kabul et / Reddet kaydırmadan görünür (Playwright ile ölçülür). Uygulama planında Faz 0'ın ilk maddesi.
5. **Gerçek kullanıcıyla anket veya test yok.** Ar.Gör'lere ve temsilcilere bir şey sorulmaz (SUS anketi, 5 saniye testi, görev denemesi yok). Her bitti ölçütü bizim ölçebildiğimiz kontrollerle yazılır: akış başına dokunuş/tıklama sayısı, 390 px'te kaydırmadan görünen içerik, Playwright süre ölçümleri, impeccable ve Hallmark kapıları, axe. Tek insan kontrolü Fatih'in tuvale bakmasıdır.
6. **Tek tasarım referansı Linear** (görünüş, etkileşim ve kalite çıtası). Kaynak: awesome-design-md `design-md/linear.app/DESIGN.md`. Notion ve Primer artık referans değil. İzlenen Linear kalıpları: Inbox (bildirim → kaydın kendisi), Triage (kabul/ret), Peek (yerinde önizleme), mobil uygulama (liste → sağdan gelen ayrıntı). Linear'dan sistem alınır (tek vurgu, yüzey basamakları ve kıl çizgileri, yoğun satırlar, 4/8/12 px köşe, 32 px masaüstü kontrol), markası alınmaz: vurgu rengi GMİM camgöbeği kalır, Linear'ın lavanta rengi kullanılmaz. Açık tema birincil (telefon, gündüz); koyu tema Linear'ın koyu basamaklarından. *Güncelleme (Fatih, 2026-12-04):* Linear görünüşün ve etkileşim kalitesinin çıtası olarak kalır. Alan modelinin çıtası ise nöbet ve görev dağıtımı ürünleri: Planning Center, Tes Timetable cover, PagerDuty Fairness, akademik iş yükü modelleri. Ayrıntı ürün temeli haritasında ve [nesne haritasında](../design/urun-temeli/nesne-haritasi.md).
7. **Tasarım dili onaylandı** (Fatih, 2026-11-30: "güzeller beğendim tasarım dilini"). Tuvaldeki "Tasarım dili" sayfası (https://claude.ai/artifact/47zHvJqJZKHNTZvUMH3X1f, `project/Dil.dc.html`) bağlayıcıdır: Inter, tek vurgu GMİM camgöbeği, düşük kromalı durum etiketleri (madde 8 ile daraltıldı: kutu yalnız işlem bekleyen durumda), köşe 4/8/12 px, kontrol 32 px masaüstü / 44 px telefon, iki düğme türü, Triage çubuğu kaydın üstünde, "her şey nereden açılır" tablosu ve hareket süreleri. Sayfayla birlikte onaylananlar: Ar.Gör telefon sekmeleri Gelen, Görevler, Takvim, Puanlar, Duyurular; Temsilci telefon sekmeleri Gelen, Görevler, Onaylar, Puanlar, Diğer; tabular rakam yalnız puan/sıra sütunlarında (madde 8: takvimde gün ve saat sütunu da); ikincil düğme kenarı dekoratif (etiket kontrastı yeterli). Bundan sonra her ekran ve prototip bu sayfaya uyar; eski tuval panoları "Eski taslaklar" sayfasında arşivdir.
8. **Prototip geri bildirimi bağlayıcı kural olur** (Fatih, 2026-11-30, iki kez iletildi). Prototipler "genel olarak güzel" ama hiyerarşi, renk uyumu, yazı ve boşluk yüzünden yapay görünüyor; telefon ile masaüstü ayrı uygulama gibi. Kurallar `docs/design/prototip-brifi.md` §9'da ve her ekranda uygulanır, yalnız örnek verilen ekranlarda değil: tek odak (Gelen kutusunda odak kartı), yazı rolleri ve boyut farkı, kutu sayısı en aza, kayıtta tek sol kenar ve tek özellik ızgarası ("Ne zaman / Nerede" kutusu kalkar), bitmiş durumlar kutusuz renkli metin, kişi ve iş adları mürekkep renginde (camgöbeği yalnız ana düğme, seçili gezinme, odak kartı ve metin içi bağlantı), Takvim telefonda ve masaüstünde ay ızgarası, Puan Tablosu en fazla 640 px ve yönetici kişiye tıklayınca barem dökümü, son 5 görev ve yaklaşan gözetmenlikler. Madde 7'deki "düşük kromalı durum etiketleri" bununla daralır: etiket kutusu yalnız işlem bekleyen durumda. Tabular rakam yalnız alt alta karşılaştırılan sayı sütunlarında (puan, sıra, saat sütunu); "A-101" gibi metinde hiç.
9. **Çalışma biçimi:** ana oturum koordine eder; işler Sonnet ve Opus (orta efor) alt ajanlarla **sırayla** yürür (önce ortak parçalar, sonra telefon, sonra masaüstü, sonra bağımsız kontrol). Fatih ara adımlarda onay vermez; commit ve push yine onun kararıdır.

## Alternatives considered

- Yalnız Temsilci masaüstünü veya yalnız Ar.Gör telefonunu öncelemek: reddedildi (1c).
- İTÜ resmi kimliği: gerekmiyor (yan proje).

## Consequences

DESIGN.md renk paleti mevcut lacivert/altın/camgöbeğini birebir korumaz; bölüm rengi tek vurgu olarak kalır, nötrler ve durum renkleri yeniden ayarlanır. Uygulama planının ilk maddesi gelen görev akışı (madde 4), ardından algılanan hız (önbellek, iskelet yerine anında içerik, işlem geri bildirimi). Her tasarım önerisi 390 ve 1440 px'te, uzun Türkçe demo veriyle gösterilir.

## Migration impact

Yok (tasarım kararı; veritabanı değişmez).

## Evidence

Madde 8 ve 9: Fatih'in 2026-11-30 mesajları ve üç ekran görüntüsü (Gelen kutusu telefon, kayıt masaüstü, Puan Tablosu masaüstü). Madde 7: Fatih'in tuvali inceledikten sonraki onayı (bu oturum). Madde 5 ve 6: Fatih'in kararları (ana oturum üzerinden, 2026-11-30). Madde 4: Fatih'in kararı (ana oturum üzerinden, 2026-11-30); kanıt `src/components/app-shell/notification-link.ts:12-15` (bildirimler genel listelere gidiyor: `/tasks`, `/calendar?domain=exams`), `src/lib/email.ts:3,18` (e-postadaki tek bağlantı sitenin kökü, yani bölüm seçimi ve giriş ekranı), eleştiri bulgusu 6. Madde 1–3: Fatih'in 2026-11-30 cevabı: "1c 2b … 3 ilk hissettiğim a idi ama hepsi diyebiliriz belki." PRODUCT.md, `docs/design/2026-11-30-ekran-elestirisi.md`.
