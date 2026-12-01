# 2026-12-01 — Giriş ekranı AB2

## Context

Fatih giriş ekranının animasyonlu ve özenli olmasını istedi. İstişare: [`2026-12-01-giris-ekrani-istisare.md`](../../superpowers/specs/2026-12-01-giris-ekrani-istisare.md). Hareket istisnası: [ADR-0007](../../decisions/ADR-0007-giris-ekrani-imza-hareketi.md).

## Objectives

- Tuvalde yönleri göstermek, Fatih'in seçtiği yönü denetleyip koda geçirmek.
- Form ilk karede kullanılabilir; LCP artışı ≤ 50 ms; 390 px'te kaydırmadan giriş; azaltılmış hareket desteği.

## Starting state

`main` @ 1bd2712, temiz ağaç. Eski tuval (başka kuruluş) bu oturumdan açılamadı; yeni tuval: https://claude.ai/artifact/1ixxuR34AtAaNLDqSh4bDs.

## Work completed

- Tuvalde A, B, C, D ve üç B×A karışımı (Opus orta efor alt ajanlar). Fatih AB2'yi seçti; C ve D tuvalden kaldırıldı.
- AB2 impeccable (tek bağlam, Fatih'in isteği) ve Codex dış göz (gpt-6.2-sol, high, salt okunur) ile denetlendi; bulgular tuvalde düzeltildi.
- Kod: `src/app/portal-client.tsx` AB2 düzeni; `src/app/academic-term.ts` (dönem tarihten, veritabanı okumadan); `src/app/page.tsx` dönemi verir; `src/app/globals.css` "Giriş ekranı" bölümü; `DESIGN.md` Motion istisna notu; değişiklik kaydı.

## Why these choices were made

- Dönem veritabanından değil tarihten: giriş sayfası Neon'a gitmeden çizilir (hız ilkesi). Güz Eyl–Oca, Bahar Şub–Haz, Yaz Tem–Ağu, İstanbul saatine göre.
- "Giriş yap" boşken de basılabilir; eksik alan kendi altında adlandırılır ve odak oraya gider (devre dışı düğme neyin eksik olduğunu söylemiyordu).
- Bölüm değişimi bağlantı: `/?department=<öbürü>` (+`next`), JS'siz de çalışır; `?bolum=sec` seçim ekranı korunur.
- Ortak `Input`/`Button` bileşenleri kullanıldı (girdi 44 px, düğme `min-h-11`); tuvaldeki 40 px ölçü yerine sistem.
- Sunucu hatası şifre alanının altında kaldı (mevcut test ve erişilebilirlik bağlantısı); Codex'in "form düzeyinde" önerisi uygulanmadı.

## How it was implemented

Kapak sunucuda çizilir; hareketler yalnız CSS (`login-*` keyframes, `--d` gecikmeleri). Bölüm kodu `key={department}` ile yeniden bağlanıp alttan girer. Azaltılmış harekette genel kural süreleri keser, `.login *` gecikmeleri sıfırlar.

## Verification and evidence

- `bunx vitest run`: 131 dosya / 1930 test geçti (yeni: `academic-term.test.ts` 3, `portal-client.test.tsx` +4, `page.test.tsx` +1; önce kırmızı görüldü).
- `bun run typecheck`, `bun run lint`, `bun run build` geçti (bir build Google Fonts erişimi yüzünden düştü, tekrarında geçti).
- Tarayıcı (dev, staging verisi): 1440×900'de iki sütunun çizgileri 105/809 px'te hizalı, yatay/dikey kaydırma yok; 375×812'de sayfa tam ekran (scrollHeight 812), boş gönderimde "E-posta adresinizi yazın." ve odak e-postada; "DUİM’e geç" adresi, çerezi ve başlığı değiştirdi; konsol hatası yok.
- LCP (yerel production build, headless Chromium, 5 soğuk yükleme ortancası): 1440×900 hareketli 52 ms / hareketsiz 44 ms; 390×844 44 / 44 ms. LCP öğesi formdaki bölüm satırı.

## Data, security, and environment impact

Veri yazımı yok, şema değişmedi, yeni bağımlılık yok. Ölçüm için `playwright-core` yalnız geçici çalışma klasörüne kuruldu.

## Commits and deployments

Henüz commit yok; Fatih onayı bekleniyor.

## Decisions created or superseded

[ADR-0007](../../decisions/ADR-0007-giris-ekrani-imza-hareketi.md) (yeni).

## Remaining work and explicit blockers

- Commit ve push (Fatih). Push sonrası canlıda 390 ve 1440 kontrolü.
- `/review-animations` yalnız kullanıcı başlatabilir; istenirse çalıştırılır.
- 320 px ve büyütülmüş metin denenmedi.

## Instructions for the next session

Tuval kopyası `docs/design/tuval/giris/`; giriş ekranına dokunmadan önce ADR-0007 ve istişare dosyasını oku.

## Addenda
