# 2026-12-10 — Sınav bir görevdir: model, arka yüz ve gece koşusu

## Context

Görev penceresi prototipi bitti ve biletlere (01–04) bölündü. Fatih iki konuyu düzgünce (yara bandı değil) istedi: "sınav bir görevdir" modeli ve pencerenin arka yüzü ([spec 1](../../specs/2026-12-10-sinav-bir-gorevdir.md), [spec 2](../../specs/2026-12-10-gorev-penceresi-arka-yuz.md)). Gece Fatih bilgisayar başında değildi: "anlamlı atomic commit … bitince main merge ve push; şema onayı veriyorum sen et".

## Objectives

- İki spec'i biletlere bölüp T3 Neon'a (Gemini 4 Neon, orta düzey) vermek.
- Görev + Atama modelini kurmak, sınava ayrı yol bırakmamak, belgelerdeki çelişkileri gidermek.
- Staging'de şema + taşıma, uçtan uca doğrulama; main'e birleştirip push.

## Starting state

`main` 4b82eca, çalışma ağacında bugünkü belgeler commit'siz. `gorev-penceresi/birlesik` 01–03'ü, `gorev-penceresi/04-pencere` pencereyi taşıyordu.

## Work completed

- Main'de bugünkü belgeler üç commit (ADR-0051 neden kuralı; skill haritası ADR-0052 ve ADR-0046; görev penceresi sözleşmesi, ADR-0050, iki spec, açık işler).
- ADR-0055 (`gorev-penceresi/birlesik` dalında, `docs/decisions/ADR-0055-sinav-bir-gorevdir-gorev-ve-atama.md`): Görev (`Task`, tablo `Gorev`) ve Atama (`Assignment`, tablo `Atama`); eski tablolar yanında kalır; kimlik korunur; saat/süre alanı; barem `asksCourse`/`asksPeopleCount`; tek uç ailesi; canlıya geçiş sırası.
- Biletler (`.scratch/gorev-penceresi/issues/`): 05 şema + taşıma, 06 yazma servisi ve uçlar, 06b okuma uçları, 07 ekranlar, 08 puan/rapor/Excel/betikler, 09 belge süpürmesi. 05 ∥ 09, sonra 06, sonra 06b ∥ 08, sonra 07. Hepsi `resolved`.
- Claude düzeltmeleri (birleşik dalda): kişi silinirken eski tablo satırları ve boş kalan görev de silinir; Prisma işlem süresi varsayılanı 20 sn (var olan sınav görevini düzenleyip atama staging'de 5 sn'yi aşıp 500 veriyordu); Takvim tahtasında aynı kişinin aynı görevdeki ikinci ataması ikinci kart açmaz.
- Main'e 01–03 birleşti (ortak seçici ve alan, tarih/saat/süre alanları, dolu sınava atama). 04–09 ve ADR-0055 `gorev-penceresi/birlesik` dalında bekliyor.

## Why these choices were made

- **Yeni tablolar yanında, eskiler yerinde (ADR-0055 madde 2):** canlıdaki eski sürüm push anına kadar eski tablolara yazar; geri dönüş eski tablolarla mümkün.
- **Yeni model main'e gitmedi:** canlı veritabanına bu gece erişim yok (Neon konsolunda oturum yok; ADR-0044 erişimi henüz verilmedi). Kod main'e girerse Vercel yayınlar, canlı site `Gorev`/`Atama` tablolarını bulamaz ve kırılır. ADR-0055 madde 10 sırası: önce canlıya migration ve taşıma, sonra push.
- **04 de beklemede:** pencere bugün eski uçlara sıralı istek gönderiyor; Fatih'e önerilen sıra 04'ün arka yüzle birlikte gitmesiydi.

## How it was implemented

Her bilet ayrı worktree'de (`.claude/worktrees/gp-0N-*`, `node_modules` ve `.agents` ana kopyaya kısayol), `t3 thread start … --provider antigravity --model gemini-4-neon --option thought_level=medium --wait`. Brif üreteci `.scratch/gorev-penceresi/brif.sh` (ADR-0045 biçimi). Her biletten sonra Claude raporu, commit'leri ve kapıyı denetleyip `gorev-penceresi/birlesik`'e birleştirdi; çakışmalar `docs/INDEX.md` ve `visibility-matrix.test.ts`'te çözüldü.

## Verification and evidence

- Staging: migration `prisma/migrations/20261210120000_gorev_atama` (yalnız CREATE/ADD) uygulandı; taşıma dry-run → commit → dry-run: 131 eski görev satırı, 5 sınav, 10 gözetmen → 123 görev, 131 atama, 5 sınav görevi, 6 saat çevrildi, 0 çevrilemeyen; kişi başı onaylı puan toplamı eski = yeni (0 fark); ikinci koşu aynı sayılar.
- Uçtan uca (staging, `.scratch/gorev-penceresi/dogrulama/uctan-uca.mjs`): tek gönderimle yeni sınav görevi + kişi + "kabul etti" → 201, kişinin puanı +4; görev kaydı ve Takvim saat 09:30, 90 dk; var olan görevi düzenle + ikinci kişi (yanıt bekle) → 201; eski damga → 409; temizlikten sonra puanlar eski hâlinde, görev silindi.
- Ekran: Takvim (yönetici, Ar.Gör, telefon) ve Puan Baremleri görüntüleri `.scratch/gorev-penceresi/dogrulama/`; konsolda yalnız beklenen 409 kaldı.
- Birleşik dal: `bun run test` 3020+ test yeşil (bilinen atlama `fix-plan.postgres.test.ts`), `typecheck`, `lint`, `docs:check` temiz.

## Data, security, and environment impact

- Staging veritabanına migration `20261210120000_gorev_atama` (yalnız CREATE/ADD) uygulandı ve taşıma `--commit` ile çalıştı; eski tablolar değişmedi. Uçtan uca denemenin yazdığı görev ve atamalar silindi, puanlar eski hâlinde.
- Canlı veritabanına dokunulmadı (erişim yok). Sır terminale, belgeye ya da commit'e girmedi; `.env.local` yalnız git dışı çalışma kopyalarına kopyalandı.

## Commits and deployments

- `main`: c9a2c83, cbc4973, 100da10 (belgeler), 054db55 (01–03 birleşmesi), f23f2f0 (değişiklik günlüğü), a4a3b7a (durum); push `12637df..a4a3b7a`.
- `gorev-penceresi/birlesik` (push edilmedi): ADR-0055, biletler 04–09'un commit'leri, Claude düzeltmeleri 2acb978, 4fe4e47, e2c2cf2.

## Decisions created or superseded

ADR-0055 (dalda, Accepted); ADR-0050 madde 5 ve ADR-0008/ADR-0014'ün sınavı ayrı nesne sayan maddeleri ADR-0055'le değişti (dalda).

## Remaining work and explicit blockers

- Canlıya geçiş: Neon geri dönüş noktası → migration → taşıma dry-run sayıları → `--commit` → `gorev-penceresi/birlesik`'i main'e birleştir ve push → taşıma bir kez daha (ADR-0055 madde 10). Erişim (ADR-0044) ya da yeni hesaba taşınma gerekiyor.
- Eski tabloların silinmesi ayrı karar (Fatih).
- Gönderim şemasında eski adlar (`description`, `hoursWorked`) diğer alanların yanında kabul ediliyor; pencere yeni adlara geçince kaldırılmalı.
- Takvim görünüş modeli içeride hâlâ "exam" adını taşıyor (ders bilgili görevin görünüşü); ad temizliği ayrı küçük iş.
- Gönderim süresi yerelden staging'e 5,3 sn; canlıda Vercel ve Neon aynı bölgedeyse kısa olmalı, yayından sonra ölçülmeli.

## Instructions for the next session

Önce `docs/status/acik-isler.md` #64: canlı erişim ya da yeni hesap hazırsa ADR-0055 madde 10 sırasını izle. `gorev-penceresi/birlesik` main'le güncel tutulur; birleşmeden önce `bunx prisma generate` dalın şemasıyla çalıştırılır (ortak `node_modules`).

## Addenda

yok
