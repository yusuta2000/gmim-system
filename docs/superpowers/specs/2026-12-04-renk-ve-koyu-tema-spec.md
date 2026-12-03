# Spec — Renk stili A, tam koyu tema, Sistem teması (ADR-0018)

**Tarih:** 2026-12-04 · **Karar:** [ADR-0018](../../decisions/ADR-0018-renk-stili-ve-koyu-tema.md) · **Onay:** Fatih, 2026-12-04 ("bütün kararlar önerilerin gibi … spec - implement - review - commit - push")

## Başarı ölçütü

- `bun run test`, `bun run lint`, `bunx tsc --noEmit`, `bun run build` temiz.
- Token testi: DESIGN.md'deki her renk `:root`'ta aynı; `.dark` altında her ham token kendi `dark-*` değerine çözülür (aynı değere düşen iki farklı rol yok: durumlar, soft, hover, hairline-strong, vurgu hover); her yazı çifti ≥ 4.5:1, kontrol kenarı ≥ 3:1, iki temada; koyu katman sırası sunken < canvas < surface < hover < hairline.
- Tema testi: kayıt yok → sistem koyuysa `dark` sınıfı; "Sistem" seçiliyken sistem değişince sınıf değişir; "Açık"/"Koyu" sistemden bağımsız; seçim `gmim_theme`'e yazılır.
- Yeniden ölçüm (koyu ve açık, 8 rota × 2 rol × 5 cihaz): axe 0, taşma 0; koyu yazı rengi sayısı ≥ açık (önce 289 < 380).
- Sarsma testi: koyu durum ve soft token'ları değiştirilince bütün tüketiciler izler.

## Adımlar ve dosya sahipliği (sıralı, ana oturum)

1. **Token (K1–K5 + A):** `src/app/globals.css` (`:root` ham değerler, `.dark` eşlemesi, koyu gölgeler), `DESIGN.md` (ön bölüm renkleri, kontrast notu, "Tema" bölümü), `src/components/design-system/design-tokens.test.ts`.
2. **Tema seçimi:** `src/lib/theme.ts`, `src/app/layout.tsx` (ilk boyama betiği), `src/components/app-shell/portal-toolbar.tsx` (hesap menüsü: "Tema" altında Sistem/Açık/Koyu), `src/features/account/account-screen.tsx`, ilgili testler. Bildirimler (`sonner`) `usePageTheme` ile aynı kaynaktan okur.
3. **Ölçüm betiği:** `.claude/skills/improve-ui/scripts/arayuz-katman.mjs`'e `THEME` ortam değişkeni (DUZELTMELER satırı, Fatih "önerilerin gibi").
4. **Kayıt:** changelog, logbook, CURRENT.md, GLOSSARY (koyu katman sırası, tema seçimi), INDEX.

## Etki alanı

- **Tüketiciler:** `status.tsx` (durum etiketi ve metni), `focus-card.tsx:35`, `month-grid.tsx:121`, `import-screen.tsx:70` (`bg-dept-soft`); `surface-hover` 29 yer, `hairline-strong` 5, `dept-hover` 1, `shadow-float` 7 (bildirim paneli, takvim kartı, gözetmen seçici, görev penceresi, karar penceresi, alt çubuk, ay ızgarası alttan sayfa), `shadow-panel` 1 (ana panel); shadcn takma adları (`--primary`, `--accent`, `--border`, `--input`, `--ring`).
- **Komşular:** kenar çubuğu ↔ ana panel birleşimi (koyuda sıra değişiyor); yüzen katman kenarı ↔ panel çizgisi; odak kartı ↔ panel zemini; giriş kapağı (`.login-cover` `--dark-*` ham değerlerini kullanır: koyu çerçeve değerleri değişince kapak tonu da değişir, kontrol edilir).
- **Bağlar:** `.dark` bloğundaki 18 "koyu karşılık yok" satırı **kopya değer**; her biri kendi `dark-*` token'ına bağlanarak açık bağa çevrilir. Koyu gölge yalnız `:root`'ta tanımlı (bağlam varsayımı: "zemin açık") → `--dark-float-shadow`.
- **Durum matrisi:** açık ve koyu × (Gelen kutusu odak kartı, Görevler listesi, Takvim ay ızgarası + etkinlik kartı açık, bildirim paneli açık, hesap menüsü açık, Onaylar, Puan Tablosu, giriş ekranı) × 1440 / 390 / 360 / 412 / 360-yazı130 × Temsilci / Ar.Gör.

## Kararlar (ajan verdi, kayıtlı)

- Koyu `on-accent` = koyu panel zemini (`dark-canvas`), DESIGN.md'deki kural sürer.
- Tema menüsü: hesap menüsünde tek "Tema: <seçili>" satırı yerine üç seçenekli bir grup (radyo davranışı); telefonda aynı liste alttan sayfada.
- Eski kayıtlar `light`/`dark` geçerli; yeni değer `system`. Kayıt yoksa `system`.

## Skill sırası

1. `better-colors` (değerler ve kontrast; çağrıldı) → 2. `mattpocock-skills:tdd` (her adım önce test) → 3. `modern-web-guidance` (prefers-color-scheme ve ilk boyama) → 4. `mattpocock-skills:code-review` (standart + spec) → 5. görsel inceleme alt ajanı (önce/sonra görüntüleri + `better-interface`) → 6. yeniden ölçüm ve sarsma testi.

## Dışarıda kalan

DUİM'de "atanmış" durum rengi = bölüm vurgusu (ayrı iş). `ui/toast.tsx`, `hooks/use-toast.ts` kullanılmıyor (silme ayrı onay). iOS/Android öykünücüde koyu tema bakışı bu oturumda yapılamazsa logbook'a.
