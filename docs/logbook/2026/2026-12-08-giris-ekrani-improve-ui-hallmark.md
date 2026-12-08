# 2026-12-08 — Giriş ekranı improve-ui ve Hallmark iyileştirmesi

## Context

Portal giriş sayfası (`/`, AB2 editoryal kapak) `improve-ui` + `Hallmark` ile dokuz katmanda ve 37 tarayıcı koşusunda ölçüldü. Fatih’e görsel karar raporu sunuldu; Fatih **1-A, 2-A, 3-A** seçeneklerini ve karar istemeyen 5 düzeltmeyi onayladı. İlgili kararlar: [ADR-0007](../../decisions/ADR-0007-giris-ekrani-imza-hareketi.md), [ADR-0041](../../decisions/ADR-0041-giris-kapagi-baslik-olcegi.md).

## Objectives

- Dar telefonda (320 px) ve Android büyük yazıda (%130) kapak alt metninin kesilmesini gidermek (WCAG 1.4.4 / 1.4.10).
- Telefonda derinlik halkalarının "2026–2027 Güz" ve üst çizgiyle çakışmasını kaldırmak.
- Masaüstünde ölü "Erişim" üst bandını kaldırıp formu dikey ortalamak; "Şifrenizi mi unuttunuz?" notunu yalnız giriş formunda göstermek; 1920 px’te içerik ve 12 sütun rehberini hizalı sınırlamak (1-A).
- 44 saniyelik sonsuz kaymayı kaldırıp tek seferlik 1,3 s çizimle sabitlemek (2-A, WCAG 2.2.2 + Hallmark Floor 18).
- Bölüm satırlarına yön oku, şifre alanına erişilebilir göster/gizle düğmesi eklemek (3-A).
- Koyu tema çizgi uyumunu, hata + odak rengini, tipografi/token temizliğini (`--font-mono`, `text-wrap: pretty`/`balance`, `gap: 16px`, rol ezmesi, `aria-disabled`) tamamlamak.

## Starting state

Dal: `e5-takvim`, `d6558d3` üstünde (ağaçta ilgisiz takvim uyum dosyaları dokunulmadan korundu). Önce ölçümünde (`local-artifacts/olcum/giris-hallmark-once/olcum.json`, 37 koşu): axe 0, `overflowX` 0; ancak 320 px ve 360-%130’da kapak metni kesiliyordu, telefonda grafik üst yazıya biniyordu, koyu temada sol/sağ çizgi 7.95:1 / 1.35:1 ayrışıyordu, `impeccable detect` canlıda `straggler` ve statikte `Sfmono-Regular` veriyordu, Hallmark `sloplint` `REFLEX 24b` (`gap: 14px`) ve `REFLEX 26b` (`:disabled`) veriyordu.

## Work completed

- `src/app/portal-client.tsx`: `.login-drift` kaldırıldı, statik `CHART` JSX modül düzeyine taşındı, `Field`/`Row` doğrudan içe aktarıldı, ölü `.login-panel-head` kaldırıldı, `.login-panel-foot` yalnız `department` seçiliyken gösterildi, bölüm satırlarına nötr `ChevronRight` yön oku eklendi, şifre alanına `aria-pressed` + sabit `aria-label="Şifreyi göster"` ile 44×44 göster/gizle düğmesi eklendi, gönderimde `disabled={locked}` + dönen ikonsuz "Giriş yapılıyor" (`DESIGN.md:395`), `switch-department` için `aria-disabled` görünür stili ve klavye engeli eklendi, `text-body text-ink-muted` ezmesi `text-meta` ile düzeltildi.
- `src/app/globals.css`: `@theme inline` içine `--font-mono: ui-monospace, monospace` eklendi; `[aria-invalid="true"]:focus-visible { outline-color: var(--danger); }` küresel odak kuralının yanına kondu; `.login-cover` sabit `height` yerine tek `min-height` + `overflow: clip`; `.login-chart` mobilde üst bandın altında başlatıldı; `.login-rule` `border-top` + `--dark-hairline-strong` / `--hairline-strong` ile eşitlendi; `.login-title` `overflow-wrap: break-word; min-width: 0; text-wrap: balance;`, `.login-lede` `text-wrap: pretty` + `--fs-focus-title`; `.login-panel` `gap: 16px`; masaüstü `.login-panel-main` dikey ortalandı; 1920 px’te `.login-body` ve `.login-guides` 792 px’te hizalandı; `@keyframes login-drift` silindi; tüm giriş animasyonları `var(--ease-out)` kullanır.
- `src/components/design-system/row.tsx`: `trailing?: ReactNode` desteği (`!value && !aside` korumasıyla 3 parça kuralı korunur).
- `src/app/portal-client.test.tsx`, `src/app/globals.test.ts`, `src/components/design-system/row.test.tsx`: önce kırmızı testler yazıldı, uygulama ve inceleme düzeltmeleri sonrası yeşil.
- `docs/decisions/ADR-0007-giris-ekrani-imza-hareketi.md`, `DESIGN.md`, `src/features/reports/changelog.ts`, `docs/INDEX.md`, `docs/status/CURRENT.md` güncellendi.

## Why these choices were made

- 44 s sonsuz kaymayı duraklatma düğmesi eklemek yerine kaldırmak (2-A) kapağın sadeliğini koruyarak WCAG 2.2.2 ve Hallmark Floor 18’i çözdü.
- `[aria-invalid="true"]:focus-visible` kuralını `fieldControl` yerine küresel `:focus-visible` yanına koymak tüm hatalı alanlarda tek kaynak sağladı.
- Bağımsız kod incelemesinin 6 bulgusu doğrudan uygulandı: `aria-pressed` ile çelişen değişen `aria-label` sabitlendi, bölüm satırındaki ok `DESIGN.md` "Primary: bölüm vurgusu" kuralına göre nötr `text-ink-muted` yapıldı, `Row` `trailing` prop’una `!value` koruması ve test eklendi, `Chart` modül düzeyine alındı, barrel import kaldırıldı, `.login-panel .login-rule` koyuya özel ezme yerine `--hairline-strong` aldı.

## How it was implemented

TDD akışıyla önce kırmızı testler yazıldı, ardından CSS/bileşen düzenlemeleri uygulandı. Fresh production build üzerinde (`localhost:3001`, çıkışta kapatıldı) 37 koşuluk yeniden ölçüm, `impeccable detect`, Hallmark `sloplint`, 1920 px rehber/sarsma testi (`--fs-focus-title` 18→32 px, `--dark-hairline-strong` kırmızıya izledi) ve iki bağımsız alt ajan incelemesi (kod + kör görsel) yürütüldü.

## Verification and evidence

- `bun run test`: 183 geçti / 1 atlandı (184 dosya), 3.077 test geçti / 7 atlandı.
- `bunx tsc --noEmit`, `bun run lint`, `bun run build`, `bun run docs:check`: 0 hata.
- Yeniden ölçüm (`local-artifacts/olcum/giris-hallmark-sonra/olcum.json`, 37 koşu): axe 0, `overflowX` 0, 320 px ve 360-%130’da 0 kırpma, 390 px’te "Giriş yap" ilk ekranda (normal ve hata hâlinde), `drift: null`, 1920 px `gLeft === bodyLeft (211)` ve `g1Left === titleLeft (259)`.
- `impeccable detect`: statik 0 anti-pattern, canlı 0 anti-pattern + 0 advisory (`straggler` kapandı).
- Hallmark `sloplint`: 0 REFLEX, 0 WARN (yalnız gerçek fakülte/dönem `<dl>` bilgisi için statik 54 yanlış pozitifi).
- Bağımsız kör görsel inceleme: **Onay** (0 gerileme). Bağımsız kod ve tasarım uyumu incelemesi: 6 bulgunun tamamı düzeltildi ve test/build ile doğrulandı.

## Data, security, and environment impact

Veri yazımı, şema değişikliği veya yeni bağımlılık yok. Geçici yerel sunucu ve Chromium süreçleri kapatıldı.

## Commits and deployments

Henüz commit/push yok; Fatih’in onayı bekleniyor.

## Decisions created or superseded

[ADR-0007](../../decisions/ADR-0007-giris-ekrani-imza-hareketi.md) güncellendi (2026-12-08, 1-A / 2-A / 3-A).

## Remaining work and explicit blockers

- Commit ve push (Fatih onayı).
- Gerçek kullanıcılarla giriş görevi süre/hata testi ölçülmedi.

## Instructions for the next session

Giriş ekranına dokunurken [ADR-0007](../../decisions/ADR-0007-giris-ekrani-imza-hareketi.md) ve [ADR-0041](../../decisions/ADR-0041-giris-kapagi-baslik-olcegi.md) kurallarını koru; `portal-client.test.tsx`, `globals.test.ts` ve `motion.test.tsx` testlerini çalıştır.

## Addenda
