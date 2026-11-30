# 2026-11-30 — Tasarım yönü, eleştiri ve tasarım dili

## Context

Portal yenilemesi için tasarım yönü gerekiyordu (ADR-0004: araçlar ve yön). Ana oturum bu işi yan oturuma verdi: yalnız belge ve analiz, `src/` değişmez. Görünürlük kuralları ADR-0002'den, çalışma düzeni ADR-0003'ten gelir.

## Objectives

- `impeccable init` ile `PRODUCT.md` ve `DESIGN.md`.
- Her ana ekranın, iki rolde, 390 ve 1440 px'te eleştirisi ve denetimi.
- Linear, Notion, Raycast ve Vercel karşılaştırması; token'larıyla tek yön.
- Notion tarzı bağlantılı içerik ve önizleme spec'i.
- Sıralı bulgular ve aşamalı plan: `docs/design/2026-11-30-ekran-elestirisi.md`.
- Fatih'in kararları ADR-0006'ya.

## Starting state

Branch `claude/tasarim-yonu-0ddfb0`, `798f3ef` üzerinden açıldı. Aynı gün `origin/main` (`548a1c3`, CLAUDE.md'nin kaldırılması dahil) üzerine hızlı ileri alındı; çakışma yoktu. Yerel dev sunucusu staging verisiyle çalıştı.

## Work completed

- `PRODUCT.md`, `DESIGN.md` (Linear tek referans, token'lar, bağlantılı içerik ve önizleme kuralları, "her şey nereden açılır" tablosu).
- `docs/decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md` (madde 1–7).
- `docs/design/2026-11-30-ekran-elestirisi.md`: ilk 10 bulgu, Nielsen ve audit puanları, Hallmark, Modern Web Guidance, hareket ve break-ui tabloları, aşamalı plan.
- `docs/design/prototip-brifi.md`: prototip ajanlarının ortak kuralları; §9 Fatih'in hiyerarşi, boşluk, renk, takvim ve Puan Tablosu geri bildirimi; §10 skill sırası.
- `docs/superpowers/specs/2026-11-30-tutarli-akis-istisare.md`: kap ve hareket kuralı.
- Ekran görüntüleri `docs/design/screens/`, ölçüm verisi ve betikleri `docs/design/`.
- Tasarım tuvali https://claude.ai/artifact/47zHvJqJZKHNTZvUMH3X1f: onaylı "Tasarım dili" sayfası ve iki oynatılabilir prototip; kaynak kopyalar `docs/design/tuval/`.
- 2026-12-01 gecesi: Fatih'in hiyerarşi, renk, boşluk, takvim ve Puan Tablosu geri bildirimi brif §9'a kural olarak yazıldı (ADR-0006 madde 8, 9). Sıralı alt ajanlarla: belge çelişkileri düzeltildi; 9 ortak parça (`NavOge`, `OdakKarti`, `Satir`, `KayitIzgara`, `EylemCubugu`, `AyIzgara`, `PuanSatiri`, `KisiKaydi`, `Bildirim`) tek kaynak olarak yazıldı; telefon ve masaüstü prototipleri bu parçalardan yeniden kuruldu; bağımsız kontrol 11 kural ihlalini düzeltti, 8 karar (K1–K8) öneriyle alındı (brif §9.9, `docs/design/2026-12-01-prototip-kontrol.md`). Tuval sürüm 35. Fatih: "şimdi güzel oldu".

## Why these choices were made

- İlk 20 pano "kopuk" bulundu: aynı kayıt farklı kaplarda açılıyordu, bildirim farklı yerlerdeydi, A/B seçenekleri yan yanaydı. Bu yüzden önce gezinme ve hareket kuralı, sonra tek önerilen yön, sonra ekranlar.
- Linear tek referans (ADR-0006 madde 6): işin yoğun liste, triage ve önizleme kalıbına en yakın ürün. Markası değil sistemi alınır.
- Gerçek kullanıcıyla test yok (madde 5); hakem ölçülebilir kontroller ve Fatih'in tuvale bakışı.

## How it was implemented

Playwright betikleri (node; giriş sayfa içi fetch ile) ekran görüntüsü, sayfa geçiş süresi ve break-ui verisi topladı. Production build yerel olarak ölçüldü. impeccable critique iki bağımsız alt ajanla, audit ve Hallmark ayrı çalıştı. Prototipler tuval biçiminde (`.dc.html`), tek pano içinde durum ve CSS geçişiyle yazıldı.

## Verification and evidence

- `docs/design/metrics-dev.json`, `docs/design/metrics-prod-nav.json` (ilk ziyaret 1,1–2,1 sn, tekrar 65 ms).
- Tuval dosyalarında Hallmark sloplint temiz; impeccable dedektöründe yalnız Inter uyarısı (bilerek kabul).
- `bun run docs:check` bu kayıt şablona çevrildikten sonra çalıştırıldı.

## Data, security, and environment impact

Production'a dokunulmadı. Staging verisi yalnız okundu. Sır, parola ya da bağlantı bilgisi belgeye ve ekran görüntüsüne girmedi. Migration yok.

## Commits and deployments

Tasarım işi 2026-12-01'de `claude/tasarim-yonu-0ddfb0` dalına commit edildi ve dala push edildi (Fatih: "her adımda commit ve push et"). main'e birleştirme ve deploy yok.

## Decisions created or superseded

- Yeni: `docs/decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md`.

## Remaining work and explicit blockers

- Tasarımın uygulamaya geçirilmesi: `docs/superpowers/plans/2026-12-01-tasarim-uygulama-sozlesme.md`.
- Prototipler gerçek tuval ortamında Fatih tarafından gezilecek.
- Uygulama Faz 0a'dan başlar.
- Yeni belgelerin `docs/INDEX.md` kaydı ana oturumda.

## Instructions for the next session

Önce `DESIGN.md`, `docs/design/prototip-brifi.md` (§9 ve §10) ve ADR-0006'yı oku. Eski 20 panoyu yeniden çizme; tuvalde "Eski taslaklar" sayfasında arşivde. Seçenek gösterme, tek önerilen yönle ilerle.

## Addenda

Yok.
