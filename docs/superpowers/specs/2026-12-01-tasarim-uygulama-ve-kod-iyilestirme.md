# Spec: tasarımı bütün uygulamaya uygulama ve kodu iyileştirme

**Tarih:** 2026-12-01 · **Durum:** dış göz işlendi, uygulamaya hazır · **Dal:** `claude/tasarim-yonu-0ddfb0` · **Sözleşme:** [iş sözleşmesi](../plans/2026-12-01-tasarim-uygulama-sozlesme.md) · **Ana girdi:** [kod denetimi](../../design/2026-12-01-kod-denetimi.md) · **Tasarım:** [DESIGN.md](../../../DESIGN.md), [prototip brifi](../../design/prototip-brifi.md), [ekran eleştirisi](../../design/2026-11-30-ekran-elestirisi.md) · **Kurallar:** [ADR-0002](../../decisions/ADR-0002-rol-gorunurlugu.md), [ADR-0004](../../decisions/ADR-0004-arayuz-yenileme-arac-ve-yon.md), [ADR-0006](../../decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md), [görünürlük matrisi](../../architecture/2026-11-30-gorunurluk-matrisi.md)

**Hizmet ettiği sonuç:** onaylı Linear tabanlı tasarımın bütün ekranlara kırılmadan geçmesi ve kodun sağlamlaşması. **Ölçü:** bölüm 1'deki bitti durumu. **Bu belgeyle verilecek karar:** sabah Fatih'in dalı main'e birleştirip birleştirmeyeceği (bölüm 5).

**Okuyucu:** bu spec'i fazları tek tek yürüten ajanlar (Opus ve Sonnet, orta efor, sırayla, gece boyunca insan yok). Her ajan: önce bölüm 2 ve 3'ü okur, sonra yalnız kendi fazını. Faz bitince bölüm 6'ya bir satır ekler.

---

## 1. Amaç ve ölçü

Tuvaldeki tasarım (`docs/design/tuval/`, brif §9, ADR-0006 madde 7-8) uygulamanın bütün ekranlarına, tuvalde olmayan yönetim ekranları ve giriş dahil, aynı parçalarla uygulanır; tuvalin göstermediği davranış (kod denetimi bölüm 3) korunur; denetimdeki kırıklar, kopyalar ve gevşetilmiş denetimler kapatılır. **Bitti durumu (hepsi ölçülür):**

| # | Ölçü | Bugün | Hedef | Ölçen alet | Z ölçümü (2026-12-01) |
|---|---|---|---|---|---|
| 1 | Ekranların tasarım sistemi parçalarıyla çizilmesi | 0 / 19 yüzey | 19 / 19 (denetim bölüm 2 envanteri) | Faz kaydı + `rg "@/components/design-system" src/features src/app` | 41 dosya `@/components/design-system` içe aktarıyor (`rg -l`); yüzey yüzey sayım faz kaydında |
| 2 | Rol görünürlüğü ve yetki testi | GET uçlarının bir kısmında, dağınık | Her GET ucu ve her yazan uç (POST/PUT/PATCH/DELETE) × 4 rol × iki bölüm matris testlerinde | `src/app/api/visibility-matrix.test.ts`, `src/app/api/write-matrix.test.ts` | iki matris dosyası var (`visibility-matrix.test.ts`, `write-matrix.test.ts`), yeşil |
| 3 | P0/P1 bulgular | K01, K02, K03, K04, K05, K06, K07 (kod kısmı), K25, K30 açık | Hepsi kapalı (K07 bölge kısmı karar) | Faz kaydı | K01–K06, K25, K30 faz kaydında kapalı; K07 yalnız kod kısmı (bölge karar 3: taşınmaz) |
| 4 | Test sayısı | 48 dosya, 255 test | ≥ 75 dosya, ≥ 420 test | `bun run test` son satırı | 130 dosya, 1919 test |
| 5 | Kapalı lint kuralları | 25 kural kapalı | `no-unused-vars`, `react-hooks/exhaustive-deps`, `no-unreachable` hata düzeyinde açık, 0 uyarı | `bun run lint` | `no-unused-vars` ve `exhaustive-deps` hata düzeyinde; lint sonucu Z satırında |
| 6 | Kopya mantık | istemci fetch+hata okuma 23, tarih biçimi 23, rol adı 4, durum etiketi 5 yer | her biri 1 modül | denetim 4.2 grep'leri | istemci fetch 2 yerde (`api-client.ts`, `use-logout.ts`); tarih biçimi hâlâ 8 dosyada `toLocale*`; durum etiketi hâlâ 3 yerde; rol adı kopyaları kalmadı (`Araştırma Görevlisi` 2 dosya, `nav-config.ts`, `layout.tsx`) |
| 7 | Değişen arayüz dosyalarında detektörler | ölçülmedi | sloplint `0 FAIL, 0 REFLEX`; impeccable detect yalnız `overused-font` | bölüm 3.2 komutları | impeccable `[]`; sloplint 3 FAIL (hepsi `components/ui/sidebar.tsx`, E4 adayı), 0 REFLEX, 2 WARN |
| 8 | Gelen görev akışı (ADR-0006 madde 4) | e-posta kök sayfaya gidiyor | Oturum açıkken e-postadan "kabul edildi"ye 2 dokunuş; oturumsuzken bağlantı girişe `next` ile gider, girişten sonra aynı kayıt açılır; 390×844'te ne, ne zaman, nerede, atayan, puan, Kabul et, Reddet kaydırmadan görünür; kabul sunucuda yazılmış olarak doğrulanır | `docs/design/olcum/gelen-akis.mjs` (iki yol) | `gelen-akis.mjs`: açık yol 1 dokunuş, kapalı yol girişe gidip aynı kayda döndü; kabul yazımı denenmedi |
| 9 | Yatay taşma ve erişilebilirlik | gerçek veride 0, worst-case'de 2 ekran | gerçek ve worst-case veride 0 px; axe yeni ihlal 0 | `ekran.mjs`, `breakui.mjs` | 280 satırda yatay taşma 0 px; axe yalnız 4 satırda (`/reddet` not-found h1); konsol hatası yalnız 4 satırda (404 kaynak) |

Yeşil çizgi her fazın sonunda: `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build` geçer.

---

## 2. Değişmezler (her faz korur)

Bir faz bunlardan birini bozmak zorunda kalırsa durur, bölüm 6'ya "DURDU" yazar, sonraki faza geçmez.

1. **Rol görünürlüğü API'dedir (ADR-0002).** Ar.Gör yalnız kendi görev ve gözetmenliklerini görür; başkasının yalnız adı, toplam puanı, sırası. İletişim bilgisi, başkalarının dökümü, pasif kişiler, Excel indirme yöneticide. Yanıtta `password` ve `passwordHash` hiç yok. Yeni her uç önce matris testine satır alır, `user` rolüyle negatif test alır. Arayüzde gizlemek yetmez.
2. **Bölüm sınırı.** Her sorgu `department` ile süzülür; yalnız `dekan` iki bölümü görür. Dekanın `?department=` parametresi her yeni bağlantıda korunur (`portalHref`).
3. **Şema değişmez.** `prisma/schema.prisma` ve `prisma/migrations/` dokunulmaz. Bir iş şema gerektiriyorsa yapılmaz, bölüm 5'e yazılır.
4. **Production'a dokunulmaz.** Production veritabanına bağlanılmaz, production'da test hesabı açılmaz, `main`'e push yok. Yerel çalışma yalnız staging verisiyle (bölüm 3.2 adım 3'teki staging kanıtı).
5. **Yeşil çizgi.** Commit'ten önce dört komut geçer. Kırık build commit'lenmez.
6. **Sır yok.** `.env.local` ve `local-e2e-credentials.json` içeriği yalnız kodla okunur; terminale, belgeye, ekran görüntüsü adına, commit'e yazılmaz. Gerçek kişilerin e-posta adresleri belgeye yazılmaz.
7. **Eski adresler çalışır.** `/dashboard`, `/tasks`, `/calendar` (ve `?domain=`, `?view=`, `?date=` parametreleri), `/points`, `/announcements`, `/people`, `/management/*` aynı adreste açılır. Bir ekranın adı değişirse (ör. "Ana Sayfa" → "Gelen kutusu") adres değişmez. Taşınan adres olursa eski adres `redirect` eder ve testi olur.
8. **Arayüz metni kuralları.** Kopyada uzun ya da kısa tire yok; orta noktayla birleştirilmiş meta yok ("Can Öztürk, 27 Kas" virgülle); başlık üstü küçük etiket yok; aralıklı büyük harf yok; emoji yok; hitap "siz"; tek ürün adı "İTÜ DF Ar.Gör Portalı"; sıra dili: "1 = en düşük puan = yeni görev ilk ona", kupa ve "sıralama/başarı" dili yok; tarihler yalnız `src/lib/format.ts` ile (C4'ten sonra).
9. **Değişiklik notu.** Kullanıcıya görünen her fazda `src/features/reports/changelog.ts` dizisinin **en üstüne** bir kayıt: tarih, `major`/`minor`, eklenenler, "eskiden → şimdi", kullanım. Yöneticinin anlayacağı günlük Türkçe; dosya adı, kod, teknik terim yok.
10. **Silme ve yeni bağımlılık Fatih'in kararıdır.** Bir dosyayı, dizini, dışa aktarımı ya da paketi silmek ve yeni paket eklemek bu spec'te yalnız Fatih onayından sonra yapılır (E4 ve bölüm 5). Bir dosyanın içini yeniden yazmak silme sayılmaz. Bir faz kullanılmaz hale getirdiği dosyayı yerinde bırakır ve bölüm 6 "Not" sütununa yazar.
11. **Başarı yalnız sunucu onayından sonra söylenir.** Bildirim ("Kabul edildi, 5 puan eklendi.") ve durum değişimi istek başarıyla dönünce gösterilir; istek sürerken düğme "Gönderiliyor" durumundadır. Erteleme ve iyimser başarı yok. "Geri al" yalnız sunucuda testli bir ters işlem varsa görünür; bugün hiçbir işlemde yok (bölüm 5 karar 11), bu yüzden tuvaldeki "Geri al" bilinçli olarak çizilmez.
12. **Bilinmeyen dosyaya dokunma.** Sınıflandırılmamış untracked dosyalar korunur. `dev.log`, `local-artifacts/`, `.hallmark/`, `.impeccable/` stage edilmez.

---

## 3. Çalışma döngüsü (her faz)

### 3.1 Başlangıç

```sh
cd /Users/fatih/Desktop/gmim-system/.claude/worktrees/tasarim-yonu-0ddfb0
git status -sb                       # temiz olmalı; değilse bölüm 6'ya yaz ve dur
git fetch origin
git log --oneline HEAD..origin/main  # main'de yeni commit varsa:
git merge --no-edit origin/main      # çakışma çıkarsa: git merge --abort, bölüm 6'ya yaz, dalda devam et
BASE=$(git rev-parse HEAD)           # fazın taban commit'i; bölüm 6'ya yazılır, review bunu kullanır
bun run test 2>&1 | tail -4          # "önce" test sayısı
```

Sonra fazın **Skill sırası** tablosundaki skill'leri Skill aracıyla, yazılı adımda çağır. Adını anmak çağrı sayılmaz. İstisna: `review-animations` Skill aracıyla çağrılamıyor (`disable-model-invocation: true`); onu `.claude/skills/review-animations/SKILL.md` dosyasını Read ile okuyup uygularsın.

### 3.2 Uygulayıcı

**(a) Önce test.** `mattpocock-skills:tdd` döngüsü: fazın "Önce yazılacak testler" listesinden bir test yaz, kırmızı gör, en az kodla yeşile çevir, sonrakine geç (dikey dilim; hepsini önce yazma). Var olan davranışı değiştiren fazda önce **karakterizasyon testi** (bugünkü çıktıyı sabitleyen test) yeşil yazılır, sonra değişiklik. Uç değiştiren her fazda önce matris testine satır eklenir.

Test yazım kuralları (bu repoda):
- Yerleşim `src/**/*.test.ts(x)`, Vitest + jsdom. Statik çıktı için `renderToStaticMarkup` (mevcut örnek `src/features/calendar/components/exam-card.test.tsx`). Tıklama, klavye, odak için `src/test/render.tsx` yardımcısı (A1'de yazılır: `react-dom/client` `createRoot` + `act`; yeni paket yok).
- Uç testleri `vi.mock('@/lib/db')` ve `vi.mock('@/lib/auth/session')` ile yazılır; yanıt alanları `src/test/prisma-projection.ts` `project()` ile Prisma'nın `select`/`include`'una göre şekillenir (örnek `src/app/api/dashboard/route.test.ts`).
- Test davranışı arayüzden doğrular: görünen metin, rol (`role`, `aria-*`), `href`, `data-part` / `data-status` gibi parçanın kendi arayüzü olan öznitelikler. Tailwind sınıf adı ya da kaynak metni aranmaz (K14).
- Beklenen değer bağımsız kaynaktan gelir: brif §4 demo verisi, DESIGN.md, ADR. Kodun hesabını testte yeniden yapma.
- Test adları İngilizce (repo düzeni); bu spec'teki adlar aynen kullanılır.
- `next/font/google` Vitest'te çalışmaz. A1, `src/test/setup.ts`'e `vi.mock('next/font/google', ...)` ekler (her yazı tipi `{ variable: '--font-...', className: '' }` döner). Yazı tipinin gerçekten yüklendiği testle değil build çıktısıyla doğrulanır. Kök layout testlerinde `<html>`/`<body>` çizimi yerine layout'un ürettiği içerik ağacı sınanır.
- Uç testleri reddedilen istekte yazma olmadığını da doğrular: `db.<model>.create|update|delete*` ve `$transaction` mock'u çağrılmamıştır.

**(b) Doğrula.**

```sh
bun run test && bun run typecheck && bun run lint && bun run build
```

Beklenen: dördü çıkış 0; build son satırlarında `✓ Compiled successfully`. Arayüz fazında ayrıca **ekran kontrolü**:

1. Araç kurulumu (worktree başına bir kez; dizin gitignored):
   ```sh
   mkdir -p local-artifacts/olcum-araclari
   [ -f local-artifacts/olcum-araclari/package.json ] || echo '{"private":true}' > local-artifacts/olcum-araclari/package.json  # yoksa bun add kök package.json'ı değiştirir
   [ -d local-artifacts/olcum-araclari/node_modules/playwright-core ] || (cd local-artifacts/olcum-araclari && bun add playwright-core@1.57.0 axe-core@4.11.1)
   cp docs/design/olcum/*.mjs local-artifacts/olcum-araclari/
   ```
   Betikler kopyadan koşar, çünkü `playwright-core` ve `axe-core` betiğin yanındaki `node_modules`'tan çözülür. Chromium: `~/Library/Caches/ms-playwright/chromium-1248` (betiklerde sabit yol).
2. Dev sunucu: Bash `run_in_background: true` ile `bun run dev` (port 3000). Hazır olmasını uyku döngüsü olmadan bekle:
   ```sh
   curl --retry 40 --retry-delay 2 --retry-connrefused -s -o /dev/null -w '%{http_code}\n' http://localhost:3000/
   ```
   Beklenen `200`.
3. **Staging kanıtı (boole; adres ve sır yazdırmaz).** Dev sunucuyu başlatmadan önce:
   ```sh
   bun -e "const fs=require('fs');const first=fs.readFileSync('.env.local','utf8').split('\n')[0];const m=JSON.parse(fs.readFileSync('local-e2e-credentials.json','utf8'));console.log(first.includes('e2e-staging') && m.baseUrl==='https://itudfportal-staging.vercel.app')"
   ```
   Beklenen tek satır `true` (`.env.local` ilk satırındaki "e2e-staging" notu ve e2e manifestinin `baseUrl`'i; 2026-12-01'de ikisi de doğrulandı). `false` ise dur: dev sunucu açılmaz, staging'e veri yazılmaz, bölüm 6'ya "staging kanıtlanamadı" yazılır. İkinci kanıt: ekran betiği e2e hesabıyla girer; production'da test hesabı yoktur (altın kural 5). Giriş 200 dönmezse ekran kontrolünü yapma, bölüm 6'ya "görsel doğrulama yapılamadı" yaz, sonraki arayüz fazına geçme (B ve E fazları yürüyebilir).
4. Ekran görüntüsü ve ölçü (F00'da yazılan betik):
   ```sh
   bun local-artifacts/olcum-araclari/ekran.mjs --base http://localhost:3000 --creds local-e2e-credentials.json \
     --out local-artifacts/olcum/<FAZ> --accounts e2e-user-gmim,e2e-admin-gmim \
     --routes <fazın rotaları> --widths 390x844,1440x900
   ```
   Beklenen `local-artifacts/olcum/<FAZ>/olcum.json` içinde her satırda: `overflowX: 0`, `axe: []` (ya da F00 tabanındaki ihlallerin alt kümesi), `fontSizes.length <= 5` (kabuk hariç `main` ve her yüzen katman ayrı), `primaryButtons <= 1`, `statusTags <= 2`, `minTargetPx >= 44` (390'da), `consoleErrors: 0`.
5. Tuvalle karşılaştır: değişen her ekranın PNG'sini (her rol, 390×844 ve 1440×900) ve fazın tablosundaki tuval görüntülerini (`docs/design/screens/tuval/...`) Read ile aç. Ekranlar F00'da staging'e basılan demo veriyle doludur; boşsa önce F00'daki tohum adımını yeniden koş. Piksel farkı gerekmez. Brif §9 denetim listesine göre fark yaz: tek sol kenar (§9.3), yazı rolleri ve en fazla 5 boyut (§9.1), tek odak (§9.4), renk görevleri (§9.5; adlar ink, camgöbeği yalnız ana düğme, seçili gezinme, odak kartı, metin içi bağlantı), tabular rakam yalnız sayı sütunlarında, kart içinde kart yok, K1-K8. Brife aykırı her farkı düzelt; tuvalde olmayan ama verinin zorladığı farkı (ör. gerçek veride boş alan) bölüm 6 "Not"a yaz.
6. Detektörler (değişen dosyalar + token ve parça dosyaları birlikte; tek dosya taranırsa "`:active` hiçbir yerde yok" yanlış uyarısı çıkar):
   ```sh
   CHANGED=$(git diff --name-only $BASE -- '*.tsx' '*.css')
   node .claude/skills/hallmark/scripts/sloplint.mjs $CHANGED src/app/globals.css src/components/design-system --scope app --genre modern-minimal
   .claude/skills/impeccable/scripts/impeccable detect --json $CHANGED
   ```
   Beklenen: sloplint son satırı `0 FAIL, 0 REFLEX` (WARN varsa her biri gerekçesiyle bölüm 6'ya); impeccable `[]` ya da yalnız `overused-font` (Inter, bilerek kabul). Her ikisi `.tsx` dosyasını doğrudan okur (denendi, 2026-12-01). Oturumsuz sayfa için URL taraması: `impeccable detect --json --viewport 390x844 http://localhost:3000/`. Sloplint `--url` kipi puppeteer ister, kurulu değil; kullanma.
7. Kapat: `lsof -ti tcp:3000 | xargs kill` ve `lsof -i tcp:3000` boş. Betikler tarayıcıyı kendisi kapatır; `pgrep -f "Chrome for Testing"` boş olmalı (altın kural 7).

macOS'ta `timeout` komutu yok. Uzun sürebilecek her komutu süre sınırıyla çalıştır: `perl -e 'alarm shift; exec @ARGV' 900 bun run build`.

**(c) Dış göz.** Fazı yazmayan ayrı bir ajan (Sonnet, orta efor) `mattpocock-skills:code-review` skill'ini çağırır: taban `$BASE`, Spec ekseni = bu dosyanın ilgili faz bölümü + bölüm 2. Rapor iki eksende (Standards, Spec) bulgu listesi. **Arayüz fazında ayrıca görsel eksen:** gözden geçiren, uygulayıcının `local-artifacts/olcum/<FAZ>/` altındaki PNG'lerini (her rol, iki genişlik) Read ile açar, fazın tablosundaki tuval PNG'siyle yan yana koyar ve brif §9'a göre farkları listeler: tek odak (§9.4), yazı rolleri ve en fazla 5 boyut (§9.1), tek sol kenar (§9.3), kutular (§9.2: kutu yalnız odak kartı ve yüzen katman, kart içinde kart yok), renk görevleri (§9.5), K1-K8. Her fark "brife aykırı" ya da "veri farkı" diye işaretlenir; brife aykırı olan gerçek bulgudur.

**(d) Bulguları kapat.** "Gerçek bulgu": bölüm 2 ihlali, fazın kabul ölçütünün karşılanmaması, test eksikliği, AGENTS.md ya da brif kuralı ihlali, hata. Belgelenmemiş zevk tercihi bulgu değildir, bölüm 6 "Not"a yazılır. Uygulayıcı (ya da ayrı düzeltici) her gerçek bulguyu kapatır, (b)'yi yeniden koşar. En fazla iki review turu; ikinci turda kapanmayan bulgu bölüm 6'ya "açık" yazılır.

**(e) Commit ve push.** Mantıklı her adım ayrı commit; conventional mesaj (`feat(ui):`, `fix(api):`, `test:`, `refactor:`, `chore:`, `docs(spec):`). Mesajın son satırı çalışan modelin adıyla: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` (Sonnet ajanı kendi model adını yazar). Push yalnız dala:

```sh
git status --short        # yalnız fazın dosyaları; sır ya da geçici dosya yok
git push origin claude/tasarim-yonu-0ddfb0
```

Push reddedilirse `git pull --no-rebase origin claude/tasarim-yonu-0ddfb0`, çakışmayı çöz, yeniden push; `--force` yok. Bu dal için commit ve push yetkisi Fatih'in 2026-12-01 talimatından gelir ("her adımda commit ve push", sözleşme §1); `main` için yoktur.

**(f) Faz kaydı.** Bölüm 6'ya bir satır ekle ve ayrı commit'le: `docs(spec): faz kaydı <FAZ>`.

### 3.3 Duruş koşulları (insan yok)

| Durum | Ne yapılır |
|---|---|
| Bir test iki denemede yeşile dönmüyor | `mattpocock-skills:diagnosing-bugs` çağır; yine olmazsa değişikliği geri al (`git restore`), bölüm 6'ya "DURDU" + neden, sonraki faza geçme |
| İş şema, production verisi, yeni paket ya da silme gerektiriyor | yapma; bölüm 5'e karar maddesi ekle; fazın kalanını yap |
| Görünürlük kuralının kendisi belirsiz (ADR-0002'de yok) | API'yi daha kısıtlı tarafta bırak, bölüm 5'e yaz |
| Sır bulundu ya da hedef staging olarak kanıtlanamadı | dur, bölüm 6'ya yaz (sırrın değerini yazmadan) |
| Faz tek koşuda bitmiyor | bitmiş kısmı commit + push; kalanı bölüm 6'ya "<FAZ>-kalan" diye yaz; sıradaki ajan önce onu bitirir |

---

## 4. Fazlar

### 4.0 Ortak yapı

**Sıra bağlayıcıdır:** F00 → A1 → A2a → A2b → B2a → B2b → A3 → A4 → A5 → A6 → B1 → B3 → C1 → C2 → C3 → C4a → C4b → C5a → C5b → C6 → D1 → D2a → D2b → D3 → D4 → D5a → D5b → D6 → D7 → D8 → D9 → D10 → D11 → D12 → D13 → D14 → E1 → E2 → E3a → E3b → E3c → E3d → E4 → Z. Karar bekleyen faz: D4u (bölüm 5 karar 11; onaysız yapılmaz). Gece ne kadar biterse o kadar; sıra atlanmaz. Neden bu sıra: yazan uçların matris testi (B2b) A5, D4, D9 ve E3'ten önce; lint kuralları (A6) D kodundan önce. A ve B fazları görünüşü az değiştirir; ilk birleştirme adayıdır (bölüm 5 karar 1).

**Faz boyu:** bir faz en fazla ~12 değişen kaynak dosyaya dokunur (test dosyaları hariç). Uygulayıcı başta `git diff --stat` tahminini yapar; sınır aşılacaksa 3.3'teki "<FAZ>-kalan" kuralı uygulanır.

**Tuval parçası → kod bileşeni** (tek kaynak; ekranlar bunları dizer, kopyalamaz):

| Tuval (`docs/design/tuval/`) | Kod | Yol | Arayüz (props) |
|---|---|---|---|
| `NavOge` | `NavItem` | `src/components/design-system/nav-item.tsx` | `{ icon, label, href, selected, count? }` |
| `OdakKarti` | `FocusCard` | `.../focus-card.tsx` | `{ title, href, meta, figure, detail, actions, moreHref?, moreLabel?, emptyText?, muted? }` |
| `Satir` | `Row` | `.../row.tsx` | `{ title, href?, meta, value?, status?, perspective?, selectable?, selected?, onSelectedChange? }` |
| `KayitIzgara` | `RecordGrid` | `.../record-grid.tsx` | `{ title, status?, kind, keyRows: {label, value, detail?}[], rows: {label, value}[], description? }` |
| `EylemCubugu` | `ActionBar` | `.../action-bar.tsx` | `{ note?, secondary?, primary, floating? }` |
| `AyIzgara` | `MonthGrid` | `.../month-grid.tsx` | `{ month, events, selectedDay, today, view, onSelectDay, onOpenEvent, onMonthChange, onToday, onViewChange }`; olay `{ id, date, time, label, tone: 'own' \| 'default', missing? }` |
| `PuanSatiri` | `PointRow` | `.../point-row.tsx` | `{ rank, name, role?, points, href?, self?, header? }` |
| `KisiKaydi` | `PersonRecord` | `.../person-record.tsx` | `{ name, role?, points, rank, total, breakdown?, recentTasks?, upcomingSupervisions?, contact? }`; bölüm yalnız veri verildiyse çizilir (görünürlüğü API belirler) |
| `Bildirim` | `notify()` + `NoticeHost` | `.../notice.tsx` | `notify(text, { undo? })`; Sonner üzerinde; `undo` yalnız sunucuda testli ters işlem varsa verilir (değişmez 11) |
| durum etiketi / metni | `StatusTag`, `StatusText` | `.../status.tsx` | `{ status, perspective: 'self' \| 'manager' }` |
| sayfa başlığı, bölüm etiketi | `PageHeader`, `SectionLabel` | `.../page-header.tsx`, `.../section-label.tsx` | `{ title, actions? }`, `{ children }` |
| boş, hata, iskelet | `EmptyLine`, `ErrorBlock`, `ListSkeleton`, `RecordSkeleton` | `.../empty-line.tsx`, `.../error-block.tsx`, `.../skeletons.tsx` | `{ text }`, `{ message, onRetry }` |
| pencere / alttan sayfa | `DecisionDialog` | `.../decision-dialog.tsx` | `{ open, onOpenChange, title, description?, children, actions }`; telefonda alttan sayfa, masaüstünde ortada pencere (tek bileşen, CSS) |
| Peek / kayıt sayfası | `RecordContainer` | `.../record-container.tsx` | `{ mode: 'panel' \| 'page', backHref?, backLabel?, onClose?, children }` |
| önizleme kartı | `HoverPreview` | `.../hover-preview.tsx` | `{ trigger, children }`; dokunmatikte çizilmez |
| "⋯" ve hesap menüsü | `Menu` | `.../menu.tsx` | `{ trigger, items: {label, onSelect, danger?}[] }` |
| bağlantılı ad | `EntityLink` | `src/components/entity/entity-link.tsx` | `{ kind: 'task' \| 'exam' \| 'person' \| 'announcement', id, children }` (alan bilgisi bildiği için design-system dışında) |

`src/components/design-system/index.ts` hepsini dışa aktarır. Parçalar API tiplerini bilmez; ekran DTO'yu parçanın props'una çevirir (denetim 4.3).

**Telefon / masaüstü (`cihaz`):** tuvaldeki `cihaz` özelliği kodda **prop değildir**. Her parça tek bileşendir; ölçek CSS değişkenleriyle gelir. Değişkenler `:root`'ta telefon değeriyle tanımlanır, `@media (min-width: 1024px)` içinde masaüstü değerine döner (kabuk zaten `lg` = 1024'te kenar çubuğuna geçiyor). `@media (pointer: coarse)` kontrol yüksekliğini 44 px'te tutar (1024 px tablet). Davranış farkı (Peek paneli ya da tam sayfa; önizleme kartı ya da doğrudan gezinme) yalnız `RecordContainer`, `EntityLink`, `HoverPreview` ve `DecisionDialog`'da, `matchMedia('(min-width: 1024px) and (pointer: fine)')` ile; sunucu ilk çiziminde telefon davranışı.

**Token (C1'de kurulur, tek kaynak `DESIGN.md` önsözü):**
- `src/app/globals.css` `:root`: DESIGN.md `colors` anahtarlarının hepsi aynı adla `--<ad>` (ör. `--canvas`, `--ink-muted`, `--accent-gmim-soft`, `--status-pending-bg`, `--dark-ink`). `oklch(...)` değeri yalnız `:root`'ta (sloplint kapı 48). Brif kısa adları (`--surface-1` vb.) tanımlanmaz.
- Bölüm rengi: `[data-department="GMIM"]` ve `[data-department="DUIM"]` yalnız `var()` atar: `--dept`, `--dept-hover`, `--dept-soft`, `--dept-ink`. `data-department` yoksa GMİM. `data-department` kabuk kökünde (`app-shell.tsx`) ve giriş sayfasında.
- shadcn takma adları yeni token'lara bağlanır: `--primary: var(--dept)`, `--primary-foreground: var(--on-accent)`, `--ring: var(--dept)`, `--background: var(--canvas)`, `--foreground: var(--ink)`, `--muted-foreground: var(--ink-muted)`, `--border: var(--hairline)`, `--input: var(--control-border)`, `--destructive: var(--danger)`, shadcn `--accent: var(--surface-hover)` (shadcn'de `accent` üzerine gelme zeminidir; bölüm rengi değildir).
- Koyu tema: `.dark` bloğu ham token'lara `var(--dark-*)` atar; DESIGN.md'de koyu karşılığı olmayan token en yakın koyu token'a bağlanır ve satır sonunda `/* koyu karşılık yok: <ad> */` yazılır. Koyu temanın tasarımı bu spec'in dışında (bölüm 8); amaç bugünkü koyu tema düğmesini kırmamak.
- Tailwind 4: `@theme inline` içinde `--color-<ad>: var(--<ad>)`; yazı rolleri `@utility text-page-title { font-size: var(--fs-page-title); ... }` (8 rol, brif §9.1, telefon ve masaüstü değerleri); köşe `--radius-tag` 4, `--radius-control` 8, `--radius-panel` 12; tek gölge `--shadow-float`; hareket `--ease-out`, `--ease-drawer`. `tailwind.config.ts` okunmuyor (`@config` yok); düzenlenmez.
- Yazı tipi: `next/font/google` Inter 400/500/600, `subsets: ['latin', 'latin-ext']` (Türkçe), değişken `--font-sans` (Vitest'te mock'lu; bkz. 3.2 test kuralları). Geist kalkar. IBM Plex Mono yalnız bir ekran `mono` rolünü kullanırsa yüklenir (bugün plan yok).
- Eski adlar (`--surface-muted`, `--text-primary`, `--text-secondary`, `--brand-navy`, `--brand-gold`, `--department`, `--success*`, `--warning*`, `--info*`, `--sidebar*`, `--chart-*`) geçiş için yeni token'a takma ad olur, satırına `/* geçiş: E4 */`; kullanım 0 olunca E4 silme listesine girer.

**Tuvalde olmayan ekranlar** (yönetim, giriş, hesap, bildirim listesi, yardım, hata/404): yeni biçim icat edilmez; yalnız yukarıdaki parçalar kullanılır. Kurallar denetim bölüm 2 "Tuvalde olmayan ekranlara tasarım nasıl uygulanır" tablosundadır; her D fazı ilgili satırı bağlayıcı sayar. Ek kurallar: sayfa başına tek dolu ana düğme; tehlikeli işlem `DecisionDialog` içinde `danger` düğmeyle (danger rengi yalnız orada); tablo yerine `Row` listesi, sayı sütunu sağa yaslı ve tabular; form tek sütun, etiket alanın üstünde, hata alanın altında `role="alert"`; `window.confirm` hiçbir yerde.

**Tuval görüntüleri** (F00 sonrası `docs/design/screens/tuval/`; kısaltma: T = `telefon/`, M = `masaustu/`): her D fazının tablosunda.

---

### F00. Hazırlık: referans görüntüler ve ölçüm aletleri

- **Amaç:** sonraki fazların tuvalle karşılaştırabilmesi ve aynı ölçüyü alabilmesi.
- **Model:** Sonnet, orta.
- **Dosyalar:**
  - Oluştur: `docs/design/screens/tuval/telefon/`, `.../masaustu/` (kaynak: `/private/tmp/claude-501/-Users-fatih-Desktop-gmim-system--claude-worktrees-tasarim-yonu-0ddfb0/310a61df-c442-49ec-983b-3568ed7a7898/scratchpad/shots/telefon/` ve `.../masaustu/`, `break/` alt dizini dahil; ayrıca `.../shots/dil-*.png` → `docs/design/screens/tuval/dil/`). Kaynak silinmişse: bölüm 6'ya yaz; karşılaştırma tuval kaynaklarından (`docs/design/tuval/*.dc.html` içindeki değerler) yapılır.
  - Oluştur: `docs/design/olcum/ekran.mjs` (`capture.mjs` temelli, parametreli). Argümanlar: `--base`, `--creds`, `--out`, `--accounts` (kimlik listesi, `local-e2e-credentials.json` `accounts[].id`), `--routes`, `--widths`, `--senaryo giris-hatasi` (yanlış parolayla giriş, alan altı hata görünür mü). Her rota×hesap×genişlik için PNG (`<rota>-<hesap>-<genişlik>.png`) ve `olcum.json` satırı: `overflowX`, `fontSizes` (`main` ve her açık yüzen katmanda ayrı, `header`/`nav` hariç, hesaplanmış `font-size` kümesi), `primaryButtons` (zemini `--dept` olan görünür düğme sayısı), `statusTags` (`[data-tag]` sayısı), `minTargetPx` (`main` içindeki `a, button, input, [role=checkbox]` en küçük kutu yüksekliği), `axe` (ihlal kimlikleri), `contentReadyMs`, `consoleErrors`. Parola ve e-posta hiçbir çıktıya yazılmaz.
  - Oluştur: `docs/design/olcum/gelen-akis.mjs`. 390×844, `e2e-user-gmim`. Hesabın yanıt bekleyen görevini `/api/tasks` ile bulur; yoksa ve `--hazirla` verildiyse `e2e-admin-gmim` olarak staging'de başlığı "E2E" ile başlayan bir görev atar (tercihen bir sınava gözetmen atayarak, böylece görevde saat ve yer olur). İki yol ölçer:
    - **Oturum açık** (`--yol acik`): `/tasks/<id>` açar (dokunuş 1 = e-posta bağlantısı), kaydırmadan görünürlüğü ölçer: başlık (`h1`), "Ne zaman", "Nerede" (görevde yer varsa), "Atayan", "Puan", "Kabul et", "Reddet"; `--kabul` verilirse "Kabul et"e basar (dokunuş 2), bildirim metnini bekler ve sonra `/api/tasks/<id>` ile durumun **sunucuda** değiştiğini doğrular.
    - **Oturumsuz** (`--yol kapali`): çerezsiz yeni bağlamda `/tasks/<id>` açar; adres `/?next=%2Ftasks%2F<id>` (ve bölüm parametresi) olmalı; bölüm seçili gelmezse bölüm satırına dokunur; e-posta ve parolayı kodla doldurur, gönderir; son adres `/tasks/<id>` olmalı ve aynı görünürlük ölçülür.
    Çıktı JSON: `{ taskId, path, taps, landedOnLogin, nextKept, returnedToRecord, visibleWithoutScroll: {...}, maxBottom, scrollY, notice, serverStatusAfter }`.
  - **Staging'e demo veri (görsel karşılaştırma için):** önce bölüm 3.2 adım 3'teki boole kanıtı `true` olmalı. Sonra `bun scripts/seed-staging-demo.ts` (dry-run; çıktıdaki sayılar bölüm 6'ya). Yalnız dry-run betiğin kendi korumasını geçtiyse (veritabanında `.test` olmayan e-posta yok; betik aksi hâlde "Durdu" der) `bun scripts/seed-staging-demo.ts --commit`. Production'a hiçbir koşulda yazılmaz; betik durursa yazma yok, bölüm 6'ya "demo veri basılamadı" ve görsel karşılaştırma veri farkıyla yapılır.
  - Değiştir: yok (src'ye dokunulmaz).
- **Önce yazılacak testler:** Vitest testi yok (alet işi). Yerine aletin kendi kırmızısı: `gelen-akis.mjs` bugün iki yolda da **başarısız** olmalı (kayıt sayfası yok, 404; oturumsuz yolda `next` yok). Bu sonuç A2a'nın kırmızı testidir; bölüm 6'ya yazılır.
- **Kabul:**
  - `bun local-artifacts/olcum-araclari/ekran.mjs ... --accounts e2e-user-gmim,e2e-admin-gmim --routes /dashboard,/tasks,/calendar,/points,/announcements,/people,/management/approvals,/management/reports --widths 390x844,1440x900 --out local-artifacts/olcum/F00` → 32 PNG + `olcum.json`; bu **taban**dır.
  - `ekran.mjs --senaryo giris-hatasi` → `errorVisible: false` (K01 bugün böyle; A1 bunu `true` yapar).
  - `gelen-akis.mjs --hazirla --yol acik` → `/tasks/<id>` 404, `taps: null`; `--yol kapali` → `nextKept: false`.
  - Demo veri basıldıysa taban görüntülerinde Puan Tablosu'nda 10 kişi ve Aralık 2026 sınavları görünür.
  - `bun run docs:check` → 0 hata.
- **Kapatır:** yok (zemin). **Risk:** görüntüler repoya ~4 MB ekler → kabul (görsel gerçeğin kalıcı kopyası); `.png` dışında dosya kopyalanmaz.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | çok adımlı alet işi, doğrulama zinciri |
| `modern-web-guidance` | `ekran.mjs` ölçülerini yazmadan önce: `search "measure interaction to paint"`, `search "accessibility audit automated"` | ölçü tanımları güncel olsun |
| `mattpocock-skills:code-review` | 3.2 (c), ayrı ajan | dış göz |

---

### A1. İşlem geri bildirimi ve giriş hatası

- **Amaç:** işlem sonuçları ve giriş hatası görünür olsun (K01, eleştiri #1).
- **Model:** Sonnet, orta.
- **Dosyalar:** Değiştir `src/app/layout.tsx` (Radix `Toaster` yerine `@/components/ui/sonner` `Toaster`; konum: telefonda alt sekme çubuğunun hemen üstü, masaüstünde içerik alanının altı ortası, brif §2), `src/components/ui/sonner.tsx` (gerekirse konum ve tema; `next-themes` sağlayıcısı yok, `useTheme` varsayılanı kabul), `src/app/portal-client.tsx` (hata alan altında). Oluştur `src/test/render.tsx`, `src/app/portal-client.test.tsx`, `src/app/api/login/route.test.ts`, `src/app/layout.test.tsx`. Değiştir `src/test/setup.ts` (`vi.mock('next/font/google', ...)`; bkz. 3.2 test kuralları). Radix üçlüsü (`ui/toast.tsx`, `ui/toaster.tsx`, `hooks/use-toast.ts`) yerinde kalır, E4 listesine.
- **Önce yazılacak testler:**
  - `src/app/layout.test.tsx` › `mounts the Sonner toaster`: kök layout'un `body` içeriğinde Sonner bölgesi var (işareti önce `<Toaster />`'ı tek başına çizerek belirle; font mock'u sayesinde içe aktarma kırılmaz).
  - `src/app/portal-client.test.tsx` › `shows the server error under the password field when login fails`: `fetch` 401 `{ error: 'E-posta veya şifre hatalı' }` → `role="alert"` metni bu; parola alanında `aria-invalid="true"` ve `aria-describedby` bu öğeyi gösterir.
  - › `shows a Turkish message when the response is not JSON`: 504 HTML gövde → "Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin."
  - `src/app/api/login/route.test.ts` › `returns 401 with a Turkish message for a wrong password`; › `rejects a non-dekan user logging into the other department` (bugünkü kod `login/route.ts:26-31`; durum kodunu oradan oku); › `lets dekan log into both departments`; › `never returns password or passwordHash`; › `sets the session cookie on success`; › `inactive user can currently log in (K16, decision pending)` (karakterizasyon; karar gelirse değişir).
- **Kabul:** yeşil çizgi; test sayısı ≥ +8; `ekran.mjs --senaryo giris-hatasi` → `errorVisible: true`; ekran kontrolü `/` 390 ve 1440.
- **Kapatır:** K01; K30'un `login` kısmı; eleştiri #1.
- **Risk:** iki toaster aynı anda → yalnız Sonner bağlı kalır (Radix bileşeni layout'tan çıkar). Sonner alt sekme çubuğunu örter → `mobileOffset` ile üstüne alınır, ekran görüntüsüyle bakılır.
- **Changelog:** evet ("İşlem sonuçları ve yanlış şifre uyarısı artık ekranda görünüyor.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:tdd` | test yazmadan önce | kırmızı → yeşil |
| `ask-sonner` | `Toaster`'ı bağlamadan önce | konum, çift toaster, alt çubuk üstü |
| `modern-web-guidance` | form hatası yazmadan önce: `search "accessible form error message"` | `aria-describedby`, `aria-invalid` doğru kalıp |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### A2a. Görev kaydı adresi ve oturumsuz dönüş (gelen görev akışı, en üst öncelik)

- **Amaç:** bir görevin kendi adresi olsun; bağlantı oturum açıkken de kapalıyken de o kayda varsın (ADR-0006 madde 4, K05, eleştiri #6).
- **Model:** Opus, orta.
- **Dosyalar (8 kaynak):**
  - Oluştur `src/lib/record-links.ts` (+test): `recordHref(kind, id, department?)` tek yer; bildirim, e-posta ve sonra `EntityLink` bunu kullanır. Bu fazda yalnız `task`; diğer türler kayıt sayfası gelene dek **liste adresine** döner (`exam` → `/calendar`, `person` → `/points`, `announcement` → `/announcements`); D5b, D7, D8 kendi türünü kayıt adresine çevirir ve testini günceller.
  - Oluştur `src/app/api/tasks/[id]/route.ts` (+`route.test.ts`). Kural: oturum yoksa 401; `user` yalnız kendi görevi (`assistantId === user.id`), değilse **404** (varlık sızmasın); yönetici `assertDepartmentAccess`; açık `select`: `id`, `description`, `status`, `points`, `date`, `hoursWorked`, `createdAt`, `notes`, `category { name }`, `assignedBy`, `assistant { id, name }`. E-posta, telefon, parola yok.
  - **Sınav birleşimi:** gözetmenlik görevi `supervision.ts:addSupervisor` tarafından yazılır ve `notes` alanı `examMarker(exam.id)` (`[SINAV] <examId>`) ile başlar; `linkedExamId(notes)` sınav kimliğini verir (`api/exams/route.ts:51` aynı yolu kullanır). Uç, bu kimlikle sınavı okur ve yalnız şu alanları ekler: `exam { id, courseCode, courseName, date, timeSlot, classroom }`. Diğer gözetmenler, sayılar, durumlar eklenmez (ADR-0002 madde 1). Ret gerekçesi `splitTaskNotes` ile ayrışır, işaret metni yanıtta görünmez.
  - **Sınav kimliğiyle gelen bağlantı:** eski bildirimler `relatedId` olarak sınav kimliği taşır (`supervision.ts:84`). `id` bir görev değilse uç, oturumdaki kişinin `notes`'u `[SINAV] <id>` ile başlayan görevini arar; bulursa o görevi döndürür (istemci adresi `/tasks/<görevId>`'ye çevirir), bulamazsa 404.
  - Oluştur `src/app/(portal)/tasks/[id]/page.tsx`, `src/features/tasks/components/task-record.tsx` (en sade kayıt: başlık, ne zaman (sınavdan tarih ve saat, yoksa görev tarihi), nerede (sınavdan derslik; yoksa satır yok), atayan, puan, açıklama, Kabul et / Reddet mevcut `respond-task` mutasyonuyla; Reddet gerekçe ister; bildirim sunucu yanıtından sonra). D2a bunu yeniden çizer; bu fazda bile 390×844'e kaydırmasız sığar.
  - **`next` kaybolmayacak yerde:** Oluştur `src/proxy.ts` (Next 16'da `middleware.ts`'in yeni adı; önce `node_modules/next/dist/docs/` ya da `context7` ile adı ve imzayı doğrula). Portal yollarında (`/dashboard`, `/tasks/:path*`, `/calendar/:path*`, `/points/:path*`, `/announcements/:path*`, `/people`, `/management/:path*`, `/account`, `/more`) `itudf_session` çerezi yoksa `/?next=<yol+sorgu>` adresine yönlendirir; çerez varsa istek başlığına `x-portal-path` ekler. Değiştir `src/app/(portal)/layout.tsx`: oturum geçersizse (çerez var, oturum yok ya da süresi dolmuş) düz `redirect('/')` yerine `x-portal-path` ile `/?next=...`. Böylece layout ile sayfa arasındaki yönlendirme yarışı `next`'i düşüremez; sayfa kendi yönlendirmesini yapmaz.
  - Değiştir `src/app/portal-client.tsx` (girişten sonra geçerli `next`'e; yoksa herkes `/dashboard`, eleştiri #6; `next` içinde `department` varsa bölüm önceden seçili gelir), `src/app/page.tsx` (oturum varsa ve `next` geçerliyse oraya).
- **Önce yazılacak testler:**
  - `api/tasks/[id]/route.test.ts` › `returns the user's own task`; › `returns 404 and no task fields when a user asks for another user's task`; › `returns 403 to an admin of the other department`; › `lets dekan read both departments`; › `returns 401 without a session`; › `never returns password, passwordHash, email or phone`; › `adds course, date, time slot and classroom from the linked exam of a supervision task`; › `adds no other supervisors or counts to the exam`; › `resolves an exam id to the user's own supervision task`; › `returns 404 for an exam id the user does not supervise`.
  - `record-links.test.ts` › `builds /tasks/<id> and keeps ?department= for dekan`; › `returns the list address for kinds without a record page`.
  - `src/proxy.test.ts` › `redirects a portal path without a session cookie to /?next=<path and query>`; › `passes requests with a session cookie and sets x-portal-path`; › `leaves /, /api and static files alone`.
  - `src/app/(portal)/layout.test.tsx` › `redirects an expired session to /?next=<x-portal-path>`.
  - `portal-client.test.tsx` › `goes to next after login when next is an internal path`; › `ignores next values that leave the site` (`https://dis.example`, `//dis.example`, `/\\dis.example`); › `sends every role to /dashboard when next is missing`; › `preselects the department carried in next`.
- **Kabul:** yeşil çizgi; `gelen-akis.mjs --hazirla --yol acik --kabul` → `taps: 2`, `visibleWithoutScroll` hepsi `true`, `maxBottom <= 844`, `scrollY: 0`, `notice` dolu, `serverStatusAfter` kabul edilmiş durum; `gelen-akis.mjs --hazirla --yol kapali` → `landedOnLogin: true`, `nextKept: true`, `returnedToRecord: true`; ekran kontrolü `/tasks/<id>` user 390 ve 1440.
- **Kapatır:** K05 (kayıt adresi), eleştiri #6 (giriş yönü), ADR-0006 madde 4'ün ilk ölçüsü.
- **Risk:** yeni uç görünürlük kuralına girer → önce testler, 404 kuralı. Açık yönlendirme → yalnız `/` ile başlayıp `//` ve `/\` ile başlamayan yol. Proxy her istekte çalışır → yalnız çerez varlığına bakar, veritabanına gitmez.
- **Changelog:** evet ("Görevin kendi sayfası var; oturumunuz kapalıysa girişten sonra aynı görev açılıyor.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | birden çok yüzey (yeni uç, proxy, giriş) |
| `mattpocock-skills:tdd` | her dilimde | |
| `mattpocock-skills:codebase-design` | `record-links.ts` arayüzünü yazmadan önce | tek kayıt adresi dikişi |
| `modern-web-guidance` | `next` kontrolünden önce: `search "prevent open redirect"` | güvenli yönlendirme kalıbı |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### A2b. Bildirim ve e-posta bağlantıları kayda

- **Amaç:** bildirim ve e-postadaki bağlantının A2a'daki kayıt adresini taşıması (K05).
- **Model:** Sonnet, orta.
- **Dosyalar (7 kaynak):** Değiştir `src/components/app-shell/notification-link.ts` (+test; `relatedId` ve tür ile `recordHref`; `exam_assigned` bildiriminde `relatedId` sınav kimliğidir, `/tasks/<sınavId>` adresi A2a'daki çözümle kişinin gözetmenlik görevine varır), `src/lib/email.ts` (+test; `PORTAL_URL` önce `process.env.PORTAL_URL`, yoksa bugünkü canlı adres; bağlantı `recordHref` ile, görevin bölümü parametre olarak), görev e-postası çağıranları `src/features/tasks/server/task-service.ts:149,161,225,316`, `src/features/calendar/server/supervision.ts` (`addSupervisor` oluşturduğu görevin kimliğini döndürür: `{ message, taskId }`; `mailSupervisor(assistant, message, taskId)` e-postaya `/tasks/<taskId>` koyar), `mailSupervisor`/`addSupervisor` çağıranları `src/app/api/supervisor-assign/route.ts` ve `src/app/api/exam-supervisors/route.ts` (çağrı yerlerini `rg -n "addSupervisor|mailSupervisor" src` ile doğrula), `src/app/api/announcements/route.ts:83` (şimdilik `/announcements`; D8 kayda çevirir).
- **Önce yazılacak testler:** `notification-link.test.ts` › `links a task notification with relatedId to /tasks/<id>`; › `links an exam assignment notification to the user's supervision task path`; › `falls back to the list when relatedId is missing`. `email.test.ts` › `task assignment mail links to /tasks/<id>`; › `supervision mail links to the created supervision task id`; › `uses PORTAL_URL from the environment when set`. `exam-schedule-routes.test.ts` › `supervisor assignment passes the new task id to the mail`.
- **Kabul:** yeşil çizgi; staging'de bir gözetmen ataması sonrası `gelen-akis.mjs --yol acik` bildirim bağlantısıyla da kayda varır (bildirim listesinden ilk bağlantıyı açan `--kaynak bildirim` seçeneği F00 betiğine eklenir).
- **Kapatır:** K05 (bağlantı kısmı).
- **Risk:** `addSupervisor` dönüş tipinin değişmesi iki ucu etkiler → mevcut `exam-schedule-routes.test.ts` önce yeşil, sonra değişiklik.
- **Changelog:** evet ("E-postadaki ve bildirimdeki bağlantı artık görevin kendisini açıyor.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### A3. Tek istemci isteği modülü ve Türkçe hatalar

- **Amaç:** 23 kopyalanmış fetch + hata okumasını tek modüle indirmek (K06).
- **Model:** Sonnet, orta.
- **Dosyalar:** Oluştur `src/lib/api-client.ts` (+test): `apiFetch<T>(url, init?)`; `init.json` verilirse gövde ve başlık; yanıtı önce metin okur, JSON değilse güvenli; hata `ApiError { status, code, message }`. Kod → Türkçe: `UNAUTHENTICATED` "Oturumunuz kapandı. Yeniden giriş yapın.", `FORBIDDEN` "Bu işlem için yetkiniz yok.", `BAD_REQUEST` "Gönderilen bilgi eksik ya da hatalı.", `NOT_FOUND` "Kayıt bulunamadı.", JSON olmayan ya da 5xx "Sunucuya ulaşılamadı. Biraz sonra yeniden deneyin.", ağ hatası "Bağlantı kurulamadı. İnternet bağlantınızı kontrol edin."; sunucunun Türkçe `message`/`error` metni (büyük harfli kod değilse) aynen. 401'de bir kez `/?next=<şimdiki yol>`. Değiştir: denetim K06 satırındaki 23 yer (`reports-screen.tsx`, `approvals-screen.tsx`, `portal-toolbar.tsx`, `use-points.ts`, `people-screen.tsx`, `use-people.ts`, `use-dashboard.ts`, `announcements-screen.tsx`, `use-announcements.ts`, `categories-screen.tsx`, `task-form.tsx`, `tasks-screen.tsx`, `use-tasks.ts`, `use-task-reference-data.ts`, `absence-screen.tsx`, `periods-screen.tsx`, `portal-client.tsx`, `calendar-screen.tsx`, `use-calendar.ts`, `import-screen.tsx`). Sunucu: İngilizce mesajlar Türkçeye `notifications/route.ts`, `weekly-schedule/route.ts`, `approve-task/route.ts`; `sync-workbook/route.ts:69` iç hata metni istemciye gitmez.
- **Önce yazılacak testler:** `api-client.test.ts` › `returns parsed JSON on success`; › `turns a 504 HTML page into a Turkish ApiError instead of a SyntaxError`; › `maps FORBIDDEN to the Turkish message`; › `keeps a Turkish server message`; › `redirects once to /?next=<path> on 401`; › `reports a connection message on network failure`. Uç: `remaining-surface-routes.test.ts` (ya da ilgili uç testi) › `notification errors are Turkish`; `sync-workbook/route.test.ts` › `does not send internal error text on 500`.
- **Kabul:** yeşil çizgi; `rg -n "\.json\(\)" src/features src/components src/app/portal-client.tsx -g '!*.test.*'` → 0 satır; `rg -n "'[A-Z][a-z]+ (is|are|not|required)" src/app/api -g '!*.test.*'` → 0 İngilizce kullanıcı mesajı.
- **Kapatır:** K06 (istemci ve üç uç; tek sunucu hata zarfı E3a-E3d'de).
- **Risk:** davranış farkı (ör. bir ekran hata gövdesindeki ek alanı okuyordu: `CONFIRM_REQUIRED`, `previewHash`) → `ApiError` gövdeyi `data` alanında taşır; bu ekranlar için karakterizasyon testi önce.
- **Changelog:** evet ("Hata mesajları Türkçe ve anlaşılır; oturum kapanınca giriş sayfası açılıyor.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | 23 yer, kaçırma riski |
| `mattpocock-skills:codebase-design` | `apiFetch` arayüzünden önce | derin modül, küçük arayüz |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### A4. Önbellek anahtarları ve geçersiz kılma tablosu

- **Amaç:** işlemden sonra listelerin hemen yenilenmesi (K03); iyimser güncellemenin zemini.
- **Model:** Sonnet, orta.
- **Dosyalar:** Oluştur `src/lib/query-invalidation.ts` (+test): `invalidationsFor(event, department): QueryKey[]`; olaylar `taskCreated`, `taskResponded`, `taskApproved`, `taskDeleted`, `examChanged`, `supervisorAssigned`, `announcementChanged`, `peopleChanged`, `categoryChanged`, `periodReset`, `importCommitted`, `absenceAdded`, `notificationsRead`. Anahtarlar alan modüllerinden gelir: `features/tasks/queries/task-keys.ts`, `features/calendar/queries/calendar-keys.ts`, `features/people/queries/people-keys.ts`, `features/announcements/queries/announcement-keys.ts`; eksikler için aynı biçimde `features/points/queries/point-keys.ts`, `features/dashboard/queries/dashboard-keys.ts`, `features/management/categories/category-keys.ts` (barem tek anahtar). Değiştir: `task-keys.ts:5-7,13`, `approvals-screen.tsx:33` (`['pending-tasks']`), `import-screen.tsx:47`, `calendar-screen.tsx:269,283,296,316`, `categories-screen.tsx:16`, `use-task-reference-data.ts:23` ve her mutasyonun `onSuccess`'i `invalidationsFor` kullanır.
- **Önce yazılacak testler:** `query-invalidation.test.ts` › `taskResponded invalidates task lists, dashboard, points and calendar of that department`; › `taskApproved invalidates approvals, tasks, points and dashboard`; › `every invalidated key is a prefix of a key some query actually uses` (alan anahtar fabrikalarının ürettiği örneklerle; anahtarı testte elle yazma); › `categories have one key used by the three screens`.
- **Kabul:** yeşil çizgi; `rg -n "queryKey: \[" src/features src/components` → 0 (satır içi anahtar dizisi yok).
- **Kapatır:** K03.
- **Risk:** fazla geçersiz kılma gereksiz istek doğurur → tablo yalnız etkilenen alanları sayar; test bunu sabitler.
- **Changelog:** evet ("Kabul, onay ve silme sonrası listeler hemen güncelleniyor.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:codebase-design` | tablo arayüzünden önce | "neyi bayatlatır" tek yerde |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### A5. Sıra hesabı, ana sayfa sayıları, dönem taşıma, oturum önbelleği

- **Amaç:** ürünün çekirdek kavramı "sıra"nın her yerde aynı olması ve puan yazan işlemin istemciye güvenmemesi (K04, K02, K07 kod kısmı).
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/features/points/rank.ts` (+test): `rankPeople(people)` → artan puan, eşitlikte bugünkü sıra alanı (`points/route.ts:34`'teki eşitlik kuralını önce oku ve karakterizasyonla sabitle), pasifler hariç, `{ id, rank, total }`. Değiştir `src/app/api/points/route.ts` (rank.ts'yi kullanır, çıktı aynı), `src/app/api/dashboard/route.ts` (yönetici listesi artan; Ar.Gör bekleyen sayısı gerçek sayı `:110`; gözetmen açığı `take: 6` yerine bütün yaklaşan sınavlar üzerinde sayım `:139,143`), `src/features/periods/server/period-service.ts` ve `src/app/api/reset-period/route.ts` (taşınacak puanlar işlem içinde veritabanından; gövdedeki `carryOverPoints` yok sayılır), `src/features/management/periods/periods-screen.tsx` (artık göndermez), `src/lib/auth/session.ts` (`getSessionUser` React `cache()` ile).
- **Önce yazılacak testler:** `rank.test.ts` › `gives rank 1 to the lowest total`; › `keeps list order on equal totals` (brif §4: Mehmet 10 = 2, Can 10 = 3, Burak 10 = 4, Selin 10 = 5); › `leaves inactive people out`. `dashboard/route.test.ts` › `lists the manager ranking ascending`; › `counts all assigned tasks for the user banner` (3 görev → 3); › `counts missing supervisors across all upcoming exams` (7 sınav, her biri 1 eksik → 7). `period-service.test.ts` › `carries over database totals even if the body sends forged points`; › `touches only the requested department`. `points/route.test.ts` › `ranks match rankPeople for the demo list` (karakterizasyon önce).
- **Kabul:** yeşil çizgi; ekran kontrolü `/dashboard` admin 1440 (sıra 1 en düşük puan).
- **Kapatır:** K04, K02, K07 (oturum önbelleği; bölge kısmı bölüm 5).
- **Risk:** K02 canlı puana dokunan işlem → staging'de dönem sıfırlama **çalıştırılmaz** (test verisini bozar); kanıt birim testleri. `cache()` test edilmez (React istek kapsamı Vitest'te yok); gerekçe bölüm 6'ya.
- **Changelog:** evet ("Ana Sayfa'daki sıra artık Puan Tablosu ile aynı: 1 en düşük puan.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | puan yazan işlem |
| `mattpocock-skills:domain-modeling` | `rank.ts` adlandırmadan önce | "sıra" teriminin tek anlamı; yeni karar çıkarsa ADR |
| `mattpocock-skills:codebase-design` | `rankPeople` arayüzü | üç farklı sıra yazımı tek modüle |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### A6. Lint kurallarını geri açma

- **Amaç:** D fazlarının kodu baştan denetimli yazılsın (K13'ün lint kısmı; dış göz 9c).
- **Model:** Sonnet, orta.
- **Dosyalar:** `eslint.config.mjs` (`no-unused-vars` `_` önekini yok sayarak, `react-hooks/exhaustive-deps`, `no-unreachable` hata düzeyinde) ve uyarı veren dosyalar (denetim: ölü içe aktarmalar `calendar-screen.tsx:7,39`; dış göz denemesinde 3 hata). Ölü `components/ui` dosyalarındaki uyarılar silinmez; `eslint.config.mjs` içinde bu dosyalara yol bazlı geçici istisna yazılır, satırına `/* E4 silme listesi */`.
- **Önce yazılacak testler:** yok (kural değişikliği); kanıt lint çıktısı.
- **Kabul:** `bun run lint` 0 hata, 0 uyarı; yeşil çizgi.
- **Kapatır:** K13 (lint kısmı; `noImplicitAny` ve `reactStrictMode` E2'de).
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### B1. Arayüz test zemini

- **Amaç:** tasarım değişirken davranışın kırılmadığını kanıtlayan testler (K14; sözleşme "kodu kırmadan" ölçüsü).
- **Model:** Sonnet, orta.
- **Dosyalar:** Yeniden yaz (aynı yolda, kaynak metni aramadan): `src/features/dashboard/components/dashboard-responsive.test.ts`, `src/features/tasks/components/tasks-responsive.test.ts`, `src/features/tasks/components/tasks-respond.test.ts`, `src/components/design-system/accessibility-primitives.test.ts` (`design-tokens.test.ts` C1'de). Oluştur `src/test/fixtures.ts` (brif §4 demo verisi: 10 kişi, görevler, sınavlar) ve ekran başına `*.characterization.test.tsx`: `features/dashboard/components/`, `features/tasks/components/`, `features/calendar/components/`, `features/points/components/`, `features/announcements/components/`, `features/people/components/`, `features/approvals/components/`, `features/management/{import,categories,periods,absence}/`, `features/reports/`. Sorgu hook'ları `vi.mock` ile fixture döner.
- **Önce yazılacak testler (bu fazın işi):** her ekran için en az: › `user sees <ekranın Ar.Gör bölümleri>` ve `user does not see <yönetici eylemleri>` (metin ve rol ile); › `manager sees <yönetici eylemleri>`; › `shows the empty state text`; › `shows an error with a retry button`; › `shows a status region while loading`. Denetim bölüm 3'teki davranışlardan ekranı ilgilendirenler ayrıca: Görevler `keeps filters in the URL`; Takvim `keeps domain, view and date in the URL`, `same-day warning asks to confirm`, `barem suggestion is preselected`; Onaylar `points field is editable before approval`; Dönem `requires typed confirmation and password`; Aktarım `commit requires a preview hash`; Telafi `sends expectedPoints`; Raporlar `fix-plan tab hidden for other accounts`.
- **Kabul:** yeşil çizgi; test sayısı ≥ +50. İki bilinçli bozma (commit'lenmez, sonra `git restore`): (1) bir ekranda bütün `className` değerlerini boşalt → karakterizasyon testleri **geçer**; (2) Ar.Gör görünümünde bir yönetici eylemini aç (ör. `canManage = true`) → en az bir test **kırılır**. İki sonucu bölüm 6'ya yaz.
- **Kapatır:** K14 (tasarım testleri; `seed-security` ve `e2e-account-manifest` testleri kalır).
- **Risk:** D fazlarında metin değişince test kırılır → bu bilinçlidir; D fazı hangi metnin neden değiştiğini kendi test listesinde yazar.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:tdd` | her ekranda | arayüzden test, sınıf adından değil |
| `ui-sdk` | klavye/odak testlerinden önce (`references/` içindeki test bölümü) | ARIA ve odak testi kalıbı |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### B2a. Görünürlük matrisi: okuyan uçlar (GET)

- **Amaç:** her GET ucunun her rol ve bölümde ne döndürdüğünü tek testte kilitlemek (K30, ADR-0002 madde 7). A2a'dan sonra, A3'ten önce.
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/test/visibility-fixtures.ts` (her satırda bütün alanlar: `password`, `passwordHash`, `email`, `phone`, başkasının görevleri ve gözetmenlikleri, pasif kişi), `src/test/apply-where.ts` (mock `findMany`/`findFirst`/`count` çağrısındaki `where`'i fixture'a uygulayan küçük süzgeç: eşitlik, `in`, `some`, `startsWith`, `NOT`; `prisma-projection.ts` ile birlikte), `src/app/api/visibility-matrix.test.ts`, `src/app/api/logout/route.test.ts`, `src/app/api/session/route.test.ts`.
- **Matris:** uçlar `absence-compensation`, `announcements`, `approve-task`, `assistants`, `categories`, `dashboard`, `exams`, `export-excel` (`type=ranking|tasks|exams`), `notifications`, `pending-duty`, `people` (varsayılan ve `mode=options`), `points`, `reports/exam-supervision`, `reports/fix-plan`, `session`, `tasks`, `tasks/[id]`, `weekly-schedule` (`api/route.ts` ve `ai-classify` hariç: çağrısız, E4 listesinde). Roller `user`, `admin`, `baskan`, `dekan` × kendi bölüm / öbür bölüm, ayrıca oturumsuz. Her hücre: durum kodu; yanıtın bütün anahtarları (derin) izin listesinin alt kümesi; `password`/`passwordHash` hiçbir yerde; `user` için başkasının `email`/`phone`'u, görevi, gözetmenlik durumu yok; `points` için `user` pasif kişi ve başkasının `details`'ini görmez. İzin listesi ADR-0002 ve matris belgesinden yazılır, koddan kopyalanmaz.
- **Önce yazılacak testler:** bu fazın kendisi. Bugünkü kod bir hücrede ADR-0002'ye aykırıysa: kural ADR'de açıkça yazılıysa uç düzeltilir (ayrı commit `fix(api):`); yazılı değilse uç daha kısıtlı tarafa alınmaz, bölüm 5'e karar maddesi yazılır.
- **Kabul:** yeşil çizgi; test sayısı ≥ +60. Bilinçli bozma (commit'lenmez): `people` `mode=options` `select`'ine `email` ekle → matris **kırılır**; geri al.
- **Kapatır:** K30 (okuma kısmı).
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | geniş yüzey |
| `mattpocock-skills:codebase-design` | matris tablosu biçiminden önce | tek tablo, uç başına tekrar yok |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### B2b. Yetki matrisi: yazan uçlar (POST/PUT/PATCH/DELETE)

- **Amaç:** veri ve puan yazan her ucun rol ve bölüm kuralını, bu uçlara dokunan A5, D4, D9 ve E3a-E3d'den **önce** kilitlemek.
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/app/api/write-matrix.test.ts`, `src/app/api/sync-workbook/route.test.ts`. Değiştir `src/app/api/reports/fix-plan/apply/route.test.ts` (`user` → 403). B2a yardımcılarını kullanır.
- **Matris:** uçlar ve metotlar `absence-compensation` POST, `add-assistant` POST, `announcements` POST/PUT/DELETE, `approve-task` PUT, `categories` POST, `change-password` POST, `delete-task` DELETE, `exam-supervisors` POST, `exams` POST/DELETE, `notifications` PUT, `pending-duty` POST/PUT, `remove-assistant` DELETE, `reports/fix-plan/apply` POST, `reset-password` PUT, `reset-period` POST, `respond-task` PUT, `supervisor-assign` POST, `sync-workbook` POST (`mode=preview` ve `mode=commit`), `tasks` POST, `toggle-active` PUT, `toggle-role` PUT, `weekly-schedule` POST/DELETE (metotları `rg -n "export async function (POST|PUT|PATCH|DELETE)" src/app/api` ile doğrula; `login`/`logout` A1 ve B2a'da). Hücreler: oturumsuz → 401; yetkisiz rol → 403; yönetici öbür bölümün kaydına → 403 (dekan hariç); `user` başkasının kaydına (ör. `respond-task` başkasının görevi, `pending-duty` başkasının `dutyId`'si) → 403 ya da 404. Reddedilen her hücrede yazma mock'ları **çağrılmamıştır**. İzinli hücrede yalnız durum kodu ve yazmanın doğru bölümle yapıldığı sınanır (iş mantığı mevcut uç testlerinde).
- **Önce yazılacak testler:** bu fazın kendisi; B2a'daki aykırılık kuralı aynen geçerli.
- **Kabul:** yeşil çizgi; test sayısı ≥ +60. Bilinçli bozma (commit'lenmez): `reset-period`'dan `requireRole`'ü çıkar → matris **kırılır**; geri al.
- **Kapatır:** K30 (yazma kısmı); E3a-E3d'nin güvencesi.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | geniş yüzey |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### B3. Algılanan hız (kod kısmı)

- **Amaç:** sayfa geçişinde boş bekleme ve işlem gecikmesi (ADR-0006 madde 3; K07 kod kısmı, K17, K18, K19; eleştiri #2).
- **Model:** Sonnet, orta.
- **Dosyalar:** Oluştur `src/lib/route-prefetch.ts` (+test): rota → `prefetchQuery` listesi. Değiştir `src/components/navigation/desktop-sidebar.tsx`, `mobile-bottom-nav.tsx` (üzerine gelme, odak, `touchstart`'ta ön yükleme), `src/components/app-shell/query-provider.tsx` (`staleTime` 5 dk; filtreli listelerde `placeholderData: keepPreviousData`), bildirim yoklaması (`portal-toolbar.tsx`: sayfa başına değil `refetchInterval` 60 sn + odakta), `src/app/api/points/route.ts` (`groupBy` kişi ve kategori; K17), `src/features/tasks/queries/use-task-reference-data.ts` (`/api/people?mode=options`; K18; `/api/assistants` çağrısız kalır → E4), `src/app/api/supervisor-assign/route.ts`, `src/app/api/add-assistant/route.ts`, `src/app/api/pending-duty/route.ts` (bildirim `createMany`, e-posta `after()` ile yanıttan sonra; K19).
- **Önce yazılacak testler:** `points/route.test.ts` › `returns the same totals and breakdown for the fixture` (değişiklikten **önce** bugünkü çıktı literal olarak yazılır); `route-prefetch.test.ts` › `has a prefetch entry for every primary navigation href`; `supervisor-assign` testi › `schedules e-mail with after() instead of awaiting it`; › `writes notifications for all assignees`.
- **Kabul:** yeşil çizgi. Hız ölçüsü production build ile: `bun run build`, sonra `bunx next start -p 3000` (arka planda), `bun local-artifacts/olcum-araclari/navtiming.mjs http://localhost:3000 local-e2e-credentials.json local-artifacts/olcum/B3/nav.json 3`; `docs/design/metrics-prod-nav.json` ile karşılaştır. Hedef: ikinci ziyaret ≤ 100 ms; ilk ziyarette içerik tabandan kötü değil. Sayılar bölüm 6'ya.
- **Kapatır:** K17, K18, K19, K07 (istemci kısmı); eleştiri #2'nin kod kısmı.
- **Risk:** `after()` Vercel'de destekli; yerelde çalıştığı testle gösterilir. Bölge taşıma bu fazda yok (bölüm 5 karar 3).
- **Changelog:** evet ("Sayfalar arası geçiş hızlandı.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `modern-web-guidance` | ön yüklemeden önce: `search "prefetch on hover navigation"`, `search "interaction to next paint"` | doğru tetik ve ölçü |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:diagnosing-bugs` | yalnız ölçü tabandan kötüyse | gerileme teşhisi |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C1. Token, yazı tipi, tema

- **Amaç:** tek token kaynağı ve bölüm renginin her yere ulaşması (K21, K09 tema kısmı, K26 `color-scheme`; Hallmark F16; REFLEX 26b; eleştiri #8).
- **Model:** Opus, orta.
- **Dosyalar:** Değiştir `src/app/globals.css` (bölüm 4.0 "Token" kuralları), `src/app/layout.tsx` (Inter; `<meta name="color-scheme" content="light dark">`; ilk boyamadan önce tema betiği `gmim_theme` anahtarını okur, `.dark` ve `color-scheme` uygular), `src/components/app-shell/portal-toolbar.tsx` (tema düğmesi aynı anahtar ve `color-scheme`), `src/components/ui/button.tsx` (iki tür: ana = `--dept` dolu, ikincil = `surface` + `hairline-strong` kenar; yükseklik `--control-h`; `:active` `scale(0.97)` 120 ms; `transition-all` yok; devre dışı opaklık 0.5; hover yalnız `@media (hover: hover) and (pointer: fine)`), `::selection` ve `scrollbar-color` token'dan. `DESIGN.md` önsözüne yalnız DUİM eksikleri (bölüm 5 karar 12'deki türetilmiş değerler). Yeniden yaz `src/components/design-system/design-tokens.test.ts`.
- **Önce yazılacak testler:** `design-tokens.test.ts` › `defines every DESIGN.md color in :root with the same value` (DESIGN.md önsözü satır satır okunur; bağımsız kaynak); › `maps --dept to accent-duim under data-department DUIM and to accent-gmim by default`; › `has no oklch literal outside :root`; › `defines the eight type roles with brief 9.1 phone and desktop sizes` (telefon 28/20/22/17/16/16/14/13, masaüstü 24/20/22/15/14/14/13/12); › `does not set tabular-nums on body`. `layout.test.tsx` › `has a color-scheme meta and a theme script before the body content`; › `uses the Inter variable on body`.
- **Kabul:** yeşil çizgi; sloplint `src/app/globals.css src/components/ui/button.tsx` → `0 FAIL, 0 REFLEX`; ekran kontrolü bütün rotalar user/admin 390/1440 (renkler değişir, yerleşim değişmez); axe'de yeni kontrast ihlali 0. Tuval: `docs/design/screens/tuval/dil/*`.
- **Kapatır:** K21, K09 (tema), K26 (`color-scheme`); eleştiri #8 (renk kısmı).
- **Risk:** shadcn `accent` adı çakışması → bölüm 4.0'daki eşleme; her ekran görünüşü değişir → yerleşim değişmez, yalnız renk/yazı; karşılaştırma F00 tabanıyla.
- **Changelog:** evet, `major` değil `minor` ("Yeni renkler ve yazı tipi; bölüm rengi her yerde aynı.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | her ekranı etkiler |
| `impeccable` | token yazmadan önce; `reference/typeset.md`, `reference/colorize.md` oku | ana tasarım otoritesi |
| `modern-web-guidance` | tema betiğinden önce: `search "dark mode color scheme"`, `search "prevent theme flash"` | `color-scheme`, `light-dark()` kararı |
| `mattpocock-skills:tdd` | | |
| `emil-design-eng` | düğme durumlarından önce | basma, üzerine gelme, devre dışı |
| `hallmark` | sloplint koşusundan önce | denetim kapısı (Fatih ADR-0004'te adını verdi) |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C2. Gezinme: kenar çubuğu, sekme çubuğu, "Diğer"

- **Amaç:** tuvaldeki tek kabuk gezinmesi (NavOge; ADR-0006 madde 7 sekmeleri).
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/components/design-system/nav-item.tsx` (+test), `src/app/(portal)/more/page.tsx` (yönetici "Diğer": kalan öğeler satır olarak + Hesap; Ar.Gör `/dashboard`'a yönlenir). Değiştir `src/components/navigation/nav-config.ts` (+test), `desktop-sidebar.tsx` (açık zemin `surface-sunken`, 240 px), `mobile-bottom-nav.tsx` (yazı ≥ 12 px), `navigation-icons.tsx` (brif §9.5 ikonları, lucide: `Inbox`, `ListChecks`, `CalendarDays`, `ListOrdered`, `Megaphone`, `Check`, `Users`, `Ellipsis`; 20 px telefon, 18 px masaüstü, 1.75 stroke), `src/components/app-shell/app-shell.tsx` ve `app-shell.test.tsx`.
- **Gezinme tablosu (bağlayıcı):** Ar.Gör telefon: Gelen, Görevler, Takvim, Puanlar, Duyurular. Yönetici telefon: Gelen, Görevler, Onaylar, Puanlar, Diğer. Masaüstü (herkes): Gelen kutusu, Görevler, Onaylar (Y, bekleyen sayısı), Takvim, Puan Tablosu, Duyurular, Personel (Y); altında "Yönetim" bölüm etiketiyle Veri Aktarımı, Puan Baremleri, Dönem Yönetimi, Yurtdışı Telafisi, Raporlar (Y; bölüm 5 karar 10). Adresler değişmez.
- **Önce yazılacak testler:** `nav-config.test.ts` › `gives a user the phone tabs Gelen, Görevler, Takvim, Puanlar, Duyurular`; › `gives a manager the phone tabs Gelen, Görevler, Onaylar, Puanlar, Diğer`; › `never gives a user a management href`; › `makes every management item reachable from /more`; › `orders the desktop sidebar as the canvas`. `nav-item.test.tsx` › `marks the selected item with aria-current=page`; › `reads the count with an accessible label`; › `NavItem prefetches its route on hover, focus and touchstart` (B3'teki ön yükleme `NavItem`'a taşınırken korunur; `route-prefetch.ts` mock'lanır). `more/page.test.tsx` › `redirects a user to /dashboard`.
- **Kabul:** yeşil çizgi; ekran kontrolü bütün rotalar user/admin 390/1440; `minTargetPx >= 44` (390). Tuval: T 01, 07, 09, 10, 13, 15; M 01, 03, 04, 07.
- **Kapatır:** eleştiri Faz 2 kabuk kısmı; K20 (11 px alt gezinme yazısı); denetim 4.2 "etkin gezinme öğesi" kopyası.
- **Risk:** yöneticinin telefonda Takvim sekmesi kalkar → "Diğer" içinde; Ar.Gör'de "Daha" menüsü kalkar (5 sekme yeter).
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce; `reference/layout.md` | |
| `ui-sdk` | `references/patterns.md` gezinme/sekme bölümü | `aria-current`, klavye |
| `mattpocock-skills:tdd` | | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C3. Üst çubuk, hesap, hata ve yükleniyor ekranları

- **Amaç:** üst çubukta yalnız bölüm adı, bildirim ve hesap (tuval); hata ve yükleniyor kabuk içinde doğru (K10).
- **Model:** Opus, orta.
- **Dosyalar:** Değiştir `src/components/app-shell/portal-toolbar.tsx` (zil + avatar; masaüstünde avatar `Menu`: Şifre değiştir, Tema, Bu sayfada yardım, Çıkış; telefonda avatar `/account`; dekan için bölüm adı bölüm seçici olur, `?department=` korunur, `portal-toolbar.tsx:111-121` davranışı), `app-shell.tsx` (tek ürün adı; `data-department` kökte), `src/app/(portal)/error.tsx` (içerik bloğu, ikinci `<main>` yok), `src/app/(portal)/loading.tsx` (ek sol boşluk yok, iskelet sayfa şeklinde). Oluştur `src/app/(portal)/account/page.tsx`, `src/features/account/account-screen.tsx` (ad, rol `roleLabel`, bölüm, şifre değiştir formu, tema, yardım, çıkış; herkes), `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx` (Türkçe; `/dashboard` bağlantısı). Geçici `Menu`: `src/components/ui/dropdown-menu.tsx` (Radix; C5a'da `menu.tsx` arkasına alınır).
- **Önce yazılacak testler:** › `dekan sees a department switch that keeps the current path`; › `other roles see the department name only`; › `error boundary renders a retry block without a second main`; › `not-found shows Turkish text and a link to /dashboard`; › `account page offers password change, theme, help and logout to every role`; › `help is available to the user role` (eleştiri Nielsen 10); `change-password/route.test.ts` mevcut testleri yeşil kalır.
- **Kabul:** yeşil çizgi; ekran kontrolü `/dashboard`, `/account`, olmayan bir adres (`/yok`) user/admin 390/1440. Tuval: T 15; M 01 üst çubuk.
- **Kapatır:** K10; eleştiri #8 (tek ad), Faz 2 "tek hesap menüsü".
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `ui-sdk` | menü yazmadan önce, `references/patterns.md` menü | klavye, odak, Esc |
| `modern-web-guidance` | `search "accessible dropdown menu"` | |
| `mattpocock-skills:tdd` | | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C4a. Biçim modülü ve liste parçaları

- **Amaç:** tarih, durum, rol metninin tek modülde olması ve liste ekranlarının temel parçaları (K11 istemci; denetim 4.2, 4.3).
- **Model:** Opus, orta.
- **Dosyalar (≤ 10 kaynak):** Oluştur `src/lib/format.ts` (+test), `src/components/design-system/{index.ts, page-header.tsx, section-label.tsx, status.tsx, row.tsx, empty-line.tsx, error-block.tsx, skeletons.tsx}` (her biri `*.test.tsx`), `src/app/parcalar/page.tsx` (parça vitrini; `NODE_ENV === 'production'` ise `notFound()`; ekran karşılaştırması için; C4b, C5a ve C5b buna ekler). Kesin değerler parçanın tuval dosyasındaki `<style>`'dan okunur (`docs/design/tuval/Satir.dc.html`), token adlarıyla yazılır.
- **`format.ts` arayüzü:** `formatDay(dateOnly, 'short' | 'long')` (sınav tarihi gibi saatsiz alan; bugünkü veride gece yarısı UTC, `timeZone: 'UTC'` ile), `formatDateTime(ts, 'short' | 'long' | 'relative')` (`timeZone: 'Europe/Istanbul'`), `formatPoints(n)` ("5 puan"), `roleLabel(role, department)` (DUİM dekan "Dekan & Bölüm Bşk."; Ar.Gör "Ar.Gör."), `statusLabel(status, perspective)`. Önce 23 çağrı yerinin bugünkü biçimini oku; çıktı farkı varsa brif örnekleri kazanır ("11 Aralık 2026 Cuma", "27 Kas").
- **Durum eşlemesi:** `assigned` → self "Yanıtınızı bekliyor" / manager "Yanıt bekliyor" (kutu, mavi); `pending` → "Onay bekliyor" (kutu, kehribar); `approved` → "Onaylandı" (renkli metin); `rejected` → "Reddedildi" ya da kişi kendisi reddettiyse "Reddettiniz"; kişinin kabul ettiği ve onay bekleyen görev self'te "Kabul ettiniz". Geçişleri `task-service.ts`'ten çıkar ve tabloyu test olarak yaz; `completed` için bugünkü "Tamamlandı" korunur.
- **Önce yazılacak testler:** `format.test.ts` › `formats a date-only exam day without shifting it` (`2026-12-11T00:00:00Z` → "11 Aralık 2026 Cuma"); › `formats a late-evening timestamp in Istanbul time` (`2026-12-11T21:30:00Z` → 12 Aralık); › `labels the DUİM dekan as Dekan & Bölüm Bşk.`; › `uses one wording per status and perspective` (tablo). `status.test.tsx` › `boxes only waiting statuses and renders finished ones as colored text` (`data-tag` yalnız bekleyende). `row.test.tsx` › `renders the title as a link with the full title available`; › `puts a waiting tag at the start of the meta line`; › `in selection mode the whole row is the checkbox label`. `error-block.test.tsx` › `calls onRetry from the Yeniden dene button`. `skeletons.test.tsx` › `exposes a status role while loading`.
- **Kabul:** yeşil çizgi; ekran kontrolü `/parcalar` 390 ve 1440 (admin hesabıyla); tuval: `docs/design/screens/tuval/dil/*`, T 01, 07; M 02. Sloplint ve detect `src/components/design-system` temiz.
- **Kapatır:** K11 (istemci kısmı, zemin), K20 kısmen (satır dokunma alanı, seçim kutusu 44 px).
- **Risk:** parçanın API tipine bağlanması → parça yalnız düz props alır.
- **Changelog:** yok (henüz ekranda değil).

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce; `reference/typeset.md`, `layout.md`, `colorize.md`, `craft-floor.md` | |
| `mattpocock-skills:codebase-design` | parça ve `format.ts` arayüzlerinden önce | derin modül, küçük props |
| `mattpocock-skills:domain-modeling` | durum ve rol kelimelerinden önce | tek sözcük; karar çıkarsa ADR |
| `mattpocock-skills:tdd` | | |
| `emil-design-eng` | satır durumları | üzerine gelme, basma, odak |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C4b. Kayıt, odak ve puan parçaları

- **Amaç:** kayıt ızgarası, odak kartı, eylem çubuğu, puan satırı ve kişi kaydının kodda tek yerde olması.
- **Model:** Opus, orta.
- **Dosyalar (≤ 7 kaynak):** Oluştur `src/components/design-system/{record-grid.tsx, focus-card.tsx, action-bar.tsx, point-row.tsx, person-record.tsx}` (her biri `*.test.tsx`); değiştir `index.ts`, `src/app/parcalar/page.tsx`. Değerler `docs/design/tuval/{KayitIzgara,OdakKarti,EylemCubugu,PuanSatiri,KisiKaydi}.dc.html` `<style>`'ından.
- **Önce yazılacak testler:** `record-grid.test.tsx` › `renders key rows first and other rows after in one grid`; › `has no tabular-nums on text values like B-204`. `focus-card.test.tsx` › `shows one line when empty`; › `shows the more link as 'N iş daha yanıt bekliyor'`. `action-bar.test.tsx` › `renders at most one primary button`; › `shows a busy state while the action is pending`. `point-row.test.tsx` › `marks the current user with (siz) meta`; › `right-aligns rank and points as tabular numbers`. `person-record.test.tsx` › `draws only the sections it receives`.
- **Kabul:** yeşil çizgi; ekran kontrolü `/parcalar`; tuval T 01, 02, 10, 11, 12; M 02, 07, 08.
- **Kapatır:** brif §9.3, §9.4, §9.7 için parça zemini.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:codebase-design` | arayüzlerden önce | |
| `mattpocock-skills:tdd` | | |
| `emil-design-eng` | düğme ve kart durumları | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C5a. Pencere, menü, bildirim

- **Amaç:** küçük karar penceresi (telefonda alttan sayfa), menü ve bildirimin tek yerde olması (brif §2).
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/components/design-system/{notice.tsx, decision-dialog.tsx, menu.tsx}` (+test); değiştir `index.ts`, `src/app/layout.tsx` (A1'deki `Toaster` → `NoticeHost`), `src/components/app-shell/portal-toolbar.tsx` (C3'teki geçici menü → `menu.tsx`), `/parcalar`. Bağdaştırıcı bugün Radix: `components/ui/dialog.tsx`, `sheet.tsx`, `dropdown-menu.tsx`; `@ui-sdk/react` kararı gelince yalnız bu parçaların içi değişir (bölüm 5 karar 8). `notify(text, { undo? })`: `undo` verilmezse düğme yok (değişmez 11). Hareket: brif §1 süreleri (pencere 240/180 ms, bildirim 200 ms, 5 sn), yalnız `transform` ve `opacity`; azaltılmış harekette 150 ms opaklık.
- **Önce yazılacak testler:** `decision-dialog.test.tsx` › `closes on Escape and returns focus to the trigger`; › `traps focus while open`; › `uses the title as the accessible name`. `notice.test.tsx` › `shows the text without an undo button by default`; › `shows Geri al only when an undo handler is given`; › `announces politely`. `menu.test.tsx` › `opens with Enter, moves with arrows, closes with Escape`.
- **Kabul:** yeşil çizgi; `/parcalar` ekran kontrolü (katmanlar açık); tuval M 11, 12; T 04, 08.
- **Kapatır:** eleştiri Nielsen 4 (iki onay deseni tek pencereye).
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `ui-sdk` | her parçadan önce; `references/patterns.md` (dialog, menu, toast) | davranış kaynağı (ADR-0004 madde 7) |
| `modern-web-guidance` | `search "modal dialog focus management"` | platform kuralları |
| `ask-sonner` | `notice.tsx`'ten önce | Sonner sarmalama, konum |
| `animate` | geçiş değerlerinden önce | süre, eğri, kesilme |
| `mattpocock-skills:codebase-design` | bağdaştırıcı dikişinden önce | |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### C5b. Peek kabı ve önizleme kartı

- **Amaç:** kaydın masaüstünde sağ panelde, telefonda tam sayfada aynı parçayla açılması; ada gelince önizleme (brif §2, eleştiri 5b).
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/components/design-system/{record-container.tsx, hover-preview.tsx}` (+test); değiştir `index.ts`, `/parcalar`. Bağdaştırıcı `components/ui/hover-card.tsx`. Panel 420 px, 260/200 ms ease-drawer; önizleme açılış gecikmesi 400 ms, kapanış 150 ms.
- **Önce yazılacak testler:** `record-container.test.tsx` › `panel mode keeps the list usable and moves focus into the panel`; › `Escape closes the panel and focus returns to the opening row`; › `page mode renders a back link with the list name`. `hover-preview.test.tsx` › `links content with aria-describedby and sets no aria-expanded on the trigger`; › `does not render on a coarse pointer`.
- **Kabul:** yeşil çizgi; `/parcalar` ekran kontrolü; tuval M 02, 08, 17; T 02.
- **Kapatır:** eleştiri 5b önizleme kartı kuralları; denetim 4.3 "Peek kabı" dikişi.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `ui-sdk` | `references/patterns.md` (popover, dialog) | |
| `modern-web-guidance` | `search "hover card tooltip"` | Safari desteği, ARIA |
| `choreograph` | panel + liste geçişinden önce | |
| `animate` | süreler | |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### C6. Bağlantılı içerik ve Peek

- **Amaç:** her ad ve kayıt tıklanabilir, yerinde önizleme; yalnız görme yetkisi olan veri (ADR-0004 madde 5, eleştiri #7).
- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/components/entity/entity-link.tsx`, `src/components/entity/peek-host.tsx` (`?peek=<tür>:<id>` okur, `RecordContainer` panelinde doğru kaydı çizer), `src/app/api/people/[id]/summary/route.ts`, `src/app/api/exams/[id]/route.ts` (+testler). Değiştir `src/app/api/visibility-matrix.test.ts` (yeni satırlar **önce**). `src/lib/record-links.ts` bu fazda değişmez: kayıt sayfası olmayan türler liste adresine gider, masaüstünde Peek `?peek=` ile açılır; `exam` → `/calendar/exams/<id>` D5b'de, `person` → `/points/<id>` D7'de, `announcement` → `/announcements/<id>` D8'de, sayfa geldiği fazda çevrilir (arada 404 yok).
- **Görünürlük:** kişi özeti `user` için başkası: `{ id, name, totalPoints, rank, total }`; kendisi: + barem dökümü; yönetici: + rol, iletişim, döküm, son 5 görev, yaklaşan gözetmenlikler. Sınav: `user` yalnız gözetmeni olduğu sınav (değilse 404), gözetmen listesinde yalnız kendisi; yönetici tam.
- **Önce yazılacak testler:** matris satırları (kırmızı), sonra uçlar. `entity-link.test.tsx` › `renders an ink link to the record page`; › `keeps ?department= for dekan`; › `on a desktop pointer opens the peek instead of navigating`; › `on a phone navigates to the record address from record-links` (bugün liste adresi). `peek-host.test.tsx` › `opens the record named in ?peek= and closes by removing it`.
- **Kabul:** yeşil çizgi; ekran kontrolü `/points?peek=person:<id>` user ve admin 1440 (Ar.Gör yalnız ad/puan/sıra); tuval M 08, 17; T 11, 12.
- **Kapatır:** eleştiri #7; denetim bölüm 3 "dekanın bölüm değiştirmesi" riski.
- **Changelog:** evet ("Adlara tıklayınca kişi ve kayıt yerinde açılıyor.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | yeni veri yüzeyi |
| `mattpocock-skills:tdd` | matris satırları önce | |
| `mattpocock-skills:codebase-design` | `peek-host` ile `record-links` arayüzünden önce | |
| `ui-sdk` | önizleme kartı davranışı | |
| `modern-web-guidance` | `search "hover card tooltip"` (C5b'de arandıysa sonucu yeniden kullan) | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### D fazları: ortak kurallar

- Ekran dosyası parçaları dizer; yeni renk, boyut, gölge, köşe yazılmaz (yalnız token ve parça).
- B1 karakterizasyon testleri ekran değişmeden önce yeşildir. Bir metin tuval gereği değişirse fazın test listesinde "değişen metin" olarak yazılır ve test aynı commit'te güncellenir.
- Her D fazı kendi rotalarını user ve admin hesaplarıyla 390×844 ve 1440×900'de ölçer; ayrıca bir kez `e2e-admin-duim` ve `e2e-dekan` ile 1440 (bölüm rengi ve bölüm seçici).
- Görüntü ve yer bilgisi: liste satırında uzun başlık tek satır ve "…", tam metin kayıtta ve `title` özniteliğinde. Görev açıklaması listede masaüstünde 1, telefonda 2 satır (bölüm 5 karar 13).
- Ekran başına `break-ui` ile en kötü veri (uzun ad "Muhammed Mustafa Abdurrahmanoğulları", 150 karakter başlık, uzun e-posta, boş liste, tek kayıt): `bun local-artifacts/olcum-araclari/breakui.mjs http://localhost:3000 local-e2e-credentials.json local-artifacts/olcum/<FAZ>/break` → taşma 0.

### D1. Gelen kutusu (Ana Sayfa)

- **Model:** Opus, orta. **Rota:** `/dashboard` (adres aynı, başlık "Gelen kutusu").
- **Dosyalar:** Değiştir `src/features/dashboard/components/dashboard-screen.tsx` (Ar.Gör ve yönetici görünümleri ayrı dosyaya bölünebilir: `inbox-user.tsx`, `inbox-manager.tsx`), `src/app/api/dashboard/route.ts` (odak görevi: en yakın tarihli yanıt bekleyen iş, tarih, saat, yer, puan; diğer bekleyen sayısı; son güncellemeler), `src/components/app-shell/page-help-content.ts` (ad "Gelen kutusu").
- **Ar.Gör:** `FocusCard` (başlık kayda gider; Reddet → `DecisionDialog` gerekçe; Kabul et → düğme "Gönderiliyor", sunucu onaylayınca bildirim "Kabul edildi, 5 puan eklendi."; "Geri al" yok, değişmez 11); "N iş daha yanıt bekliyor" bağlantısı; "Son güncellemeler" `Row` listesi. **Yönetici:** `FocusCard` (onay bekleyen sayısı ya da gözetmen açığı, en acil olan), "Sıradaki görevliler" ilk 5 `PointRow` (artan, kupa yok), son güncellemeler; K3: Peek açıkken kartın düğmesi ikincil.
- **Önce yazılacak testler:** `dashboard/route.test.ts` › `picks the user's earliest assigned task as focus`; › `counts the other waiting tasks`; › `returns no contact fields to the manager list`. Ekran › `user with two waiting tasks sees the focus card and '1 iş daha yanıt bekliyor'`; › `user with none sees 'Yanıt bekleyen işiniz yok.'`; › `accepting from the focus card shows the notice only after the server confirms`; › `a failed accept keeps the card and shows the error`; › `manager strip lists ranks ascending without trophy wording`. Değişen metin: "Ana Sayfa" → "Gelen kutusu".
- **Kabul:** yeşil çizgi; ekran kontrolü; `gelen-akis.mjs` hâlâ geçer. Tuval: T 01, 06, break/b1, b3, b4; M 01, 16, b8-1280-gelen, b10-gelen-bos, b11-gelen-onay-odak.
- **Kapatır:** eleştiri #4 (ana sayfa kısmı), #6; Hallmark "imza nesnesi" bulgusu.
- **Changelog:** evet, `major` ("Gelen kutusu: yanıt bekleyen iş en üstte, tek dokunuşla kabul.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | | |
| `emil-design-eng` | odak kartı düğmeleri | |
| `choreograph` | kabul sonrası kartın çıkışı ve sıradakinin gelişi | |
| `break-ui` | ekran kontrolünde | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D2a. Görev kaydı: çizim ve yerleşim

- **Model:** Opus, orta. **Rota:** `/tasks/[id]`; masaüstünde `/tasks?peek=task:<id>` ve `/tasks/[id]` (liste + açık panel).
- **Dosyalar:** Değiştir `src/features/tasks/components/task-record.tsx` (`RecordGrid` + `ActionBar`; telefonda Triage çubuğu altta sabit, masaüstünde panel altında; Kabul et basılınca "Gönderiliyor", bildirim sunucu onayından sonra), `src/app/(portal)/tasks/[id]/page.tsx` (≥ 1024: Görevler listesi + `RecordContainer` paneli; < 1024: tam sayfa, "‹ <geldiği liste>").
- **Önce yazılacak testler:** › `shows title, when, where, assigner, points in this order`; › `hides 'Nerede' when the task has no place`; › `accept shows the notice after the server confirms and the status becomes 'Kabul ettiniz'`; › `a failed accept keeps the buttons and shows the error`; › `desktop record page shows the tasks list and the panel`.
- **Kabul:** yeşil çizgi; `gelen-akis.mjs --hazirla --yol acik --kabul` → `taps: 2`, hepsi görünür, `maxBottom <= 844`, `serverStatusAfter` kabul edilmiş; `--yol kapali` → `returnedToRecord: true`. Tuval: T 02, 03, 16, break/b2-uzun-kayit; M 02, 12.
- **Kapatır:** ADR-0006 madde 4 bitti ölçütü; brif §9.3.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | en üst öncelikli akış |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | | |
| `ui-sdk` | Triage çubuğu ve panel odak sırası | |
| `choreograph` | sayfanın sağdan gelişi, panel | |
| `animate` | süreler (260/200 ms) | |
| `break-ui` | uzun başlık | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D2b. Görev kaydı: sonuç notu ve ret akışı

- **Model:** Opus, orta. **Rota:** `/tasks/[id]`, yeni `/tasks/[id]/reddet` (telefon).
- **Dosyalar:** Değiştir `src/app/api/tasks/[id]/route.ts` (sonuç notu: kendi bekleyen görevinde `pointsIfAccepted`, `rankNow`, `rankAfter`; yöneticiye onay sonucu, kişinin yeni toplamı; `rank.ts` ile), `task-record.tsx` (not satırı `ActionBar` `note`'u). Oluştur `src/app/(portal)/tasks/[id]/reddet/page.tsx` (telefonda tam sayfa gerekçe, T 04); masaüstünde ret `DecisionDialog` (M 11).
- **Önce yazılacak testler:** matris: › `consequence fields appear only on the user's own waiting task and for managers` (B2a satırı önce). Uç › `returns the accept consequence for the user's own waiting task` (fixture: Can 10 puan, sıra 3; +5 → yeni sıra fixture listesinden); › `returns the approval consequence to a manager`. Ekran › `shows 'Kabul ederseniz 5 puan eklenir, sıranız 3'ten 9'a çıkar.' from the API values`; › `reject requires a reason of at most 500 characters`; › `phone reject page returns to the record after sending`.
- **Kabul:** yeşil çizgi; ekran kontrolü (kayıt ve ret sayfası). Tuval: T 02, 04, 05; M 02, 11.
- **Kapatır:** brif §9.3 Triage notu.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:tdd` | matris satırı önce | |
| `impeccable` | ret sayfasını çizmeden önce | |
| `ui-sdk` | ret penceresi | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D3. Görevler listesi, filtre, görev formu

- **Model:** Sonnet, orta. **Rota:** `/tasks`.
- **Dosyalar:** Değiştir `src/features/tasks/components/tasks-screen.tsx` (bölümler: yönetici "Onay bekleyen"; "Yanıt bekleyen" (K8: bölümde etiket kutusu yok); "Son sonuçlananlar"; filtre telefonda `DecisionDialog` alttan sayfa, masaüstünde satır içi; filtreler URL'de kalır), `task-form.tsx` (`DecisionDialog`; üç kip korunur: ata, kayıt bildir, puanı temsilci belirlesin).
- **Önce yazılacak testler:** › `keeps filters in the URL and restores them on back`; › `still offers the three create modes`; › `user sees only own sections`; › `clamps long descriptions in the list`; › `form errors appear under the field`.
- **Kabul:** yeşil çizgi; ekran kontrolü. Tuval: T 07, 08, break/b6-bos-gorev; M 02 (liste).
- **Kapatır:** eleştiri persona "6 filtre ~400 px"; break-ui #3.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `modern-web-guidance` | form ve filtreden önce: `search "accessible form validation"` | |
| `mattpocock-skills:tdd` | | |
| `break-ui` | ekran kontrolünde | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D4. Onaylar

- **Model:** Opus, orta. **Rota:** `/management/approvals`.
- **Dosyalar:** Değiştir `src/features/approvals/components/approvals-screen.tsx` (seçilebilir `Row`, K2: satırda durum etiketi yok; puan sütunu tabular ve düzenlenebilir; altta `ActionBar` "3 kaydı onayla"; Reddet → gerekçe `DecisionDialog`; istek sürerken çubuk "Gönderiliyor", sunucu onaylayınca bildirim "3 kayıt onaylandı." ve satırlar listeden çıkar; "Geri al" yok (değişmez 11); daimi görev değişiklikleri bölümü korunur), `src/app/api/approve-task/route.ts` (toplu: gövde `{ taskIds, action, points? }`, tek işlem (transaction), her kimlik için bölüm kontrolü; tekli gövde geriye uyumlu).
- **Önce yazılacak testler:** B2b'deki `approve-task` satırları yeşil kalır ve toplu gövde için genişler: › `rejects the whole batch if one task belongs to another department (admin)`; › `user gets 403 and nothing is written`. Uç › `approves several tasks in one transaction`; › `single taskId body still works`. Ekran › `selecting three rows shows '3 kaydı onayla'`; › `reject asks for a reason and sends it`; › `the notice appears only after the server confirms`; › `a failed batch keeps the rows selected and shows the error`; › `pending duty changes are still listed and approvable`.
- **Kabul:** yeşil çizgi; ekran kontrolü. Tuval: M 03, 11, 12, b2-uzun-onaylar-peek, b3-bos-onaylar, b4-tek-onaylar (tuvaldeki "Geri al" bilinçli olarak yok).
- **Kapatır:** K25 (gerekçesiz ret ve toplu işlem; geri alma D4u kararına bağlı); eleştiri #5.
- **Risk:** ret gerekçesinin saklanacağı alan: bugün `appendRejectionReason` (`task-notes.ts:3`) `notes`'a yazıyor; aynı yol kullanılır, şema değişmez.
- **Changelog:** evet ("Onaylar: toplu onay ve gerekçeli ret.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | toplu yazma işlemi |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | uç testleri önce | |
| `ui-sdk` | seçim ve klavye | |
| `ask-sonner` | bildirim | |
| `choreograph` | onaylanan satırların çıkışı (220 ms), yanıt geldikten sonra | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D4u. Sunucu tarafı geri alma (yalnız karar 11 onayıyla)

- **Durum:** Fatih onay vermeden yapılmaz; gece sırası bu fazı atlar.
- **Model:** Opus, orta.
- **Amaç:** kabul ve onay için testli ters işlem; ancak o zaman bildirimde "Geri al" görünür.
- **Dosyalar:** Oluştur `src/app/api/undo-task-action/route.ts` (+test) ya da mevcut uçlara `action: 'undo'`; iş mantığı `src/features/tasks/server/task-service.ts`'te tek işlem içinde: durumu önceki hâline döndürür, eklenen puanı düşer, bildirimi geri alır; yalnız işlemi yapan kişi, yalnız 10 dakika içinde, yalnız durum o işlemden sonra değişmediyse. Değiştir D1, D2a ve D4 ekranları (`notify(..., { undo })`).
- **Önce yazılacak testler:** B2b'ye yeni satırlar (önce): › `only the actor can undo, within the time limit`; › `undo of another department's task is 403`. Uç › `undoing an accept restores the waiting status and the points`; › `undoing an approval removes the added points in one transaction`; › `undo after a later change is refused`.
- **Kabul:** yeşil çizgi; staging'de `gelen-akis.mjs --kabul` sonrası geri alma, `serverStatusAfter` yeniden bekleyen.
- **Kapatır:** K25'in geri alma kısmı; tuvaldeki "Geri al".
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | puan yazan ters işlem |
| `mattpocock-skills:tdd` | matris satırları önce | |
| `mattpocock-skills:domain-modeling` | "geri alma" kuralının adı ve sınırı | karar ADR'ye |
| `ask-sonner` | bildirim eylemi | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D5a. Takvim I: ay ızgarası parçası

- **Model:** Opus, orta.
- **Dosyalar:** Oluştur `src/components/design-system/month-grid.tsx` (+test), `src/features/calendar/nearest-event.ts` (+test: açılış ayı ve günü); değiştir `index.ts`, `/parcalar` (fixture verisiyle ay, hafta ve liste görünümü). Değerler `docs/design/tuval/AyIzgara.dc.html`'den. Ekran bu fazda değişmez.
- **Önce yazılacak testler:** `nearest-event.test.ts` › `opens on the nearest month with events and selects the nearest event day` (bugün 2026-12-01, olaylar 8 ve 11 Aralık → Aralık, 8); › `falls back to the latest past event when none is upcoming`. `month-grid.test.tsx` › `shows at most three blocks and 'N tane daha'`; › `marks the user's own exam with the own tone`; › `shows '1 eksik' only when the data says so`; › `moves day focus with arrow keys`; › `uses tabular numbers only for day numbers and times`.
- **Kabul:** yeşil çizgi; `/parcalar` ekran kontrolü 390 ve 1440. Tuval: T 09, break/b5-bes-takvim; M 04, b5-bes-sinav-ay, ay-test-ay.
- **Kapatır:** brif §9.6 parça zemini.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `ui-sdk` | ızgara klavye kalıbı | |
| `modern-web-guidance` | `search "accessible calendar grid"` | |
| `mattpocock-skills:tdd` | | |
| `break-ui` | beş sınavlı gün | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D5b. Takvim I: ay görünümü ve sınav kaydı

- **Model:** Opus, orta. **Rota:** `/calendar`, yeni `/calendar/exams/[id]`.
- **Dosyalar:** Oluştur `src/features/calendar/components/calendar-month.tsx`, `src/features/calendar/components/exam-record.tsx`, `src/app/(portal)/calendar/exams/[id]/page.tsx` (veri C6'daki `GET /api/exams/[id]`). Değiştir `src/features/calendar/components/calendar-screen.tsx` (kapsayıcıya iner; `ExamCard` testi `exam-record` yerine taşınır, aynı iddialarla), `src/lib/record-links.ts` (`exam` → `/calendar/exams/<id>`; testi güncellenir).
- **Önce yazılacak testler:** › `user empty state does not suggest adding an exam` (K23); › `manager empty state offers adding an exam`; › `keeps domain, view and date in the URL`; › `exam record shows only the user's own supervision status to a user`; › `record-links sends exam to /calendar/exams/<id>`.
- **Kabul:** yeşil çizgi; ekran kontrolü `/calendar`, `/calendar/exams/<id>` user/admin. Tuval: T 09; M 04, 06, b7-1280-takvim-peek.
- **Kapatır:** K23; eleştiri #10.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | 471 satırlık dosya bölünüyor |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | karakterizasyon önce | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D6. Takvim II: hafta, liste, haftalık program, sınav ve gözetmen formları

- **Model:** Opus, orta. **Rota:** `/calendar` (`view=week|list`, haftalık program sekmesi).
- **Dosyalar:** Değiştir `calendar-screen.tsx` ve D5b'de bölünen dosyalar; oluştur gerekirse `src/features/calendar/components/{calendar-week.tsx, calendar-list.tsx, weekly-schedule.tsx, exam-form.tsx, supervisor-form.tsx}`.
- **Korunacak davranış (denetim bölüm 3):** barem önerisi (`barem.ts`) önceden seçili ve değiştirilebilir; aynı gün uyarısı `CONFIRM_REQUIRED` → "Yine de ata"; otomatik atama yalnız yöneticide; sınav silme penceresi kabul edilen sayıları yazar; haftalık program Ar.Gör'de yalnız kendi kayıtları.
- **Önce yazılacak testler:** › `preselects the barem suggestion and lets it change`; › `asks 'Yine de ata' on a same-day conflict and resends with confirmation`; › `offers auto assign only to managers`; › `delete dialog states accepted supervisions are kept`; › `weekly schedule shows only own entries to a user`; › `week view places blocks by time` (saat sütunu tabular).
- **Kabul:** yeşil çizgi; ekran kontrolü. Tuval: M 05, 10, 13, b6-bes-sinav-hafta, ay-test-hafta, ay-test-liste.
- **Kapatır:** denetim bölüm 2 "Haftalık program" satırı; `window.confirm` kalmaz.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | riskli davranışlar |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | karakterizasyon önce | |
| `ui-sdk` | formlar ve pencere | |
| `modern-web-guidance` | `search "date and time input"` | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D7. Puan Tablosu ve kişi kaydı

- **Model:** Opus, orta. **Rota:** `/points`, yeni `/points/[id]`.
- **Dosyalar:** Değiştir `src/features/points/components/points-screen.tsx` (en fazla 640 px; "Sıradaki kişi" bloğu; `PointRow`; K1 masaüstü puan 14/600; K6 toplam satırı; K7 "(siz)"; yönetici: "Pasif kişiler" bölümü ve `Menu` içinde Excel indirme `type=ranking`), `src/features/points/components/point-row.test.tsx` (yeni parçaya taşınır). Oluştur `src/app/(portal)/points/[id]/page.tsx` (telefonda kişi kaydı; veri C6 kişi özeti ucundan). Değiştir `src/lib/record-links.ts` (`person` → `/points/<id>`; testi güncellenir).
- **Önce yazılacak testler:** › `record-links sends person to /points/<id>`; › `shows the next person block with rank 1, points and the rule text`; › `user opening another person sees only name, points and rank`; › `user opening self sees own breakdown`; › `manager sees breakdown, last five tasks and upcoming supervisions`; › `Excel download and inactive section are manager only`.
- **Kabul:** yeşil çizgi; ekran kontrolü (user ve admin, kişi kaydı açık). Tuval: T 10, 11, 12; M 07, 08, 09, b9-1280-kisi-uzun.
- **Kapatır:** brif §9.7, K1, K6, K7; ADR-0006 madde 8 Puan Tablosu kısmı.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | görünürlük |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | | |
| `break-ui` | uzun ad | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D8. Duyurular ve duyuru kaydı

- **Model:** Sonnet, orta. **Rota:** `/announcements`, yeni `/announcements/[id]`.
- **Dosyalar:** Değiştir `src/features/announcements/components/announcements-screen.tsx` (odak: en yeni okunmamış, 20/600 başlık + iki satır özet, kutusuz; diğerleri tek satır; yeni duyuru ve silme `DecisionDialog`; gövdede `overflow-wrap: anywhere`; yorum ve müsaitlik sorma davranışı korunur). Oluştur `src/app/(portal)/announcements/[id]/page.tsx`. Değiştir `src/lib/record-links.ts` (`announcement` → `/announcements/<id>`) ve `src/app/api/announcements/route.ts` e-posta bağlantısı (A2b'deki geçici liste adresi yerine kayıt).
- **Önce yazılacak testler:** › `record-links sends announcement to /announcements/<id>`; › `announcement mail links to the announcement record`; › `newest unread announcement is the focus`; › `others are single lines with a date`; › `manager can create and delete with a confirmation dialog`; › `user sees no create or delete`; › `opening marks as read` (karakterizasyon); › `a long URL in the body wraps`.
- **Kabul:** yeşil çizgi; ekran kontrolü; break-ui taşma 0. Tuval: T 13, 14, break/b7-duyuru-hepsi-okundu; M 14.
- **Kapatır:** break-ui #2; brif §9.4 Duyurular.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | | |
| `break-ui` | uzun bağlantı | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D9. Personel

- **Model:** Opus, orta. **Rota:** `/people`.
- **Dosyalar:** Değiştir `src/features/people/components/people-screen.tsx` (`Row` listesi; satır başına `Menu` "⋯": Parola sıfırla, Temsilci yap/kaldır, Pasife al/Aktif et, Daimi görev, en sonda Kaldır → danger `DecisionDialog`; kişi kaydı Peek; uzun e-postada `overflow-wrap: anywhere`, `min-width: 0`), `src/app/api/remove-assistant/route.ts` (7 silme tek `db.$transaction`; sayı `_count`; K08).
- **Önce yazılacak testler:** B2b'deki `remove-assistant`, `toggle-*`, `reset-password`, `add-assistant` satırları değişiklikten önce ve sonra yeşil. Uç › `removes everything in one transaction`; › `leaves all records when a step fails`; › `counts tasks without loading them`. Ekran › `menu lists Kaldır last and asks for confirmation`; › `add assistant sends the current department`; › `user is redirected to /tasks` (bugünkü `people/page.tsx:7` davranışı; karakterizasyon).
- **Kabul:** yeşil çizgi; ekran kontrolü admin 390/1440; break-ui taşma 0. Tuval: M 15.
- **Kapatır:** K08; eleştiri #9.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | kalıcı silme işlemi |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | uç testi önce | |
| `ui-sdk` | menü | |
| `break-ui` | uzun e-posta | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D10. Bildirim listesi, hesap, yardım

- **Model:** Sonnet, orta. **Rota:** kabuk; `/account`.
- **Dosyalar:** Değiştir `src/components/app-shell/portal-toolbar.tsx` (zil: telefonda alttan sayfa, masaüstünde panel; her bildirim `Row`; dokununca `recordHref` ile kaydı açar ve okundu yapar), `src/features/account/account-screen.tsx` (T 15'e göre), `src/components/app-shell/page-help.tsx`, `page-help-content.ts` (yeni adlar; Ar.Gör metinleri).
- **Önce yazılacak testler:** › `a notification row opens its record and marks it read`; › `the unread count has an accessible label`; › `there is help content for every navigation href` (mevcut `page-help.test.ts` genişler); › `help opens for the user role`.
- **Kabul:** yeşil çizgi; ekran kontrolü (zil açık). Tuval: T 15.
- **Kapatır:** eleştiri Nielsen 10; Linear "Inbox" kalıbı.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | | |
| `ui-sdk` | alttan sayfa ve panel | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D11. Yönetim I: Dönem Yönetimi ve Puan Baremleri (tuvalde yok)

- **Model:** Sonnet, orta. **Rota:** `/management/periods`, `/management/categories`.
- **Kurallar:** denetim bölüm 2 tablosundaki iki satır bağlayıcı. Dönem: etki özeti `RecordGrid` (Aktif kişi, Toplam puan, İşlem); seçim iki satır (radyo); yazarak onay + parola `DecisionDialog`'da; tek dolu düğme tehlikeli düğme. Barem: en fazla 640 px `Row` (ad, açıklama meta, sağda puan tabular); "Yeni barem" `DecisionDialog`; sayfa başlığı altında meta "Baremler iki bölümde ortaktır."
- **Dosyalar:** Değiştir `src/features/management/periods/periods-screen.tsx`, `src/features/management/categories/categories-screen.tsx`, `src/app/api/categories/route.ts` (zod; Türkçe hata; K15; yetki ADR-0002 madde 5: `admin` ve üstü, değişmez).
- **Önce yazılacak testler:** uç › `rejects an empty name with 400 and a Turkish message`; › `rejects negative or non-numeric points`; › `user gets 403`. Ekran › `period reset needs the typed phrase and the password`; › `the only filled button on the period screen is the dangerous one`; › `new barem opens in a dialog`.
- **Kabul:** yeşil çizgi; ekran kontrolü admin. Tuval: yok; kural kaynağı denetim bölüm 2 ve bölüm 4.0.
- **Kapatır:** K15.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce; `reference/mode-operate.md` | tuvalsiz iş ekranı |
| `mattpocock-skills:tdd` | | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D12. Yönetim II: Veri Aktarımı ve Yurtdışı Telafisi (tuvalde yok)

- **Model:** Sonnet, orta. **Rota:** `/management/import`, `/management/absence`.
- **Kurallar:** Aktarım: adımlı tek sütun (dosya seç → önizleme satırları, sayılar tabular ve sağa yaslı → uyarılar satır → "Senkronize et" `DecisionDialog` ikinci onay); `orphansWithTasks` varsa odak kartı tonunda tek engel bloğu; sonuç `notify`; `border-amber-500/40` token'a döner. Telafi: üstte form satırı; altta seçilebilir `PointRow` listesi; en düşük satır meta "en düşük"; "Telafi puanını ekle" `ActionBar`; `window.confirm` yerine `DecisionDialog`; seçim kutusu telefonda 44 px.
- **Dosyalar:** Değiştir `src/features/management/import/import-screen.tsx`, `src/features/management/absence/absence-screen.tsx`.
- **Önce yazılacak testler:** › `commit needs the preview hash and a second confirmation`; › `orphans with tasks block the commit with one message`; › `absence preview recomputes when the flag changes` (karakterizasyon); › `absence sends expectedPoints`; › `the lowest person is marked with 'en düşük'`.
- **Kabul:** yeşil çizgi; ekran kontrolü admin.
- **Kapatır:** K20 (16 px seçim kutusu, `window.confirm`); denetim bölüm 4.4 sabit renk.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce; `reference/mode-operate.md` | |
| `mattpocock-skills:tdd` | | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D13. Raporlar (tuvalde yok)

- **Model:** Sonnet, orta. **Rota:** `/management/reports`.
- **Dosyalar:** Değiştir `src/features/reports/reports-screen.tsx` (sekmeler korunur; "Değişiklikler" açılır-kapanır satırlar, en yenisi açık; başlık sırası h1 → h2 → h3; düzeltme planı Onaylar'daki seçim + `ActionBar` + `DecisionDialog` deseni; metinde kişi adı yok, "yetkili hesaplar"), `src/features/reports/server/load-report.ts` (yetkili hesaplar önce `FIX_PLAN_EMAILS` ortam değişkeninden, virgülle; yoksa bugünkü iki hesap; bölüm 5 karar 5).
- **Önce yazılacak testler:** › `fix plan tab is visible only to accounts in FIX_PLAN_EMAILS`; › `falls back to the current accounts when the variable is missing`; › `the screen text names no person`; › `changelog entries are collapsible and the newest is open`; › `headings are in order`.
- **Kabul:** yeşil çizgi; ekran kontrolü admin; axe `heading-order` 0.
- **Kapatır:** K22 (kod kısmı); eleştiri P3 Raporlar.
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `impeccable` | çizmeden önce | |
| `mattpocock-skills:tdd` | | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### D14. Giriş ve bölüm seçimi (tuvalde yok)

- **Model:** Opus, orta. **Rota:** `/`.
- **Kurallar:** başlık üstü ikon kutusu kalkar; tek ad "İTÜ DF Ar.Gör Portalı"; bölüm seçimi iki `Row` (kısa ad + tam bölüm adı meta); seçilen bölüm `data-department`; form tek sütun, hata alan altında (A1); `next` korunur (A2a).
- **Dosyalar:** Değiştir `src/app/portal-client.tsx`, `src/app/page.tsx` (seçili bölüm sunucuda çerezden okunur ve istemciye prop olarak gelir; ilk çizimde `localStorage` okunmaz; eski `gmim_selected_dept` değeri bir kez çereze taşınır; K09 hidrasyon kısmı).
- **Önce yazılacak testler:** › `server markup and first client render match` (aynı props'la iki çizim karşılaştırılır); › `department rows show short and full names`; › `choosing a department sets data-department`; › `next survives the department choice`; A1 ve A2a giriş testleri yeşil kalır.
- **Kabul:** yeşil çizgi; ekran kontrolü `/` 390/1440 (oturumsuz); `impeccable detect --json --viewport 390x844 http://localhost:3000/` ve 1440 → yalnız `overused-font`; `icon-tile-stack` 0.
- **Kapatır:** K09 (bölüm seçimi), eleştiri dedektör `icon-tile-stack`, #8 (tek ad).
- **Changelog:** evet.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | herkesin ilk ekranı |
| `impeccable` | çizmeden önce | |
| `modern-web-guidance` | `search "login form autofill"` | `autocomplete`, hata kalıbı |
| `mattpocock-skills:tdd` | | |
| `hallmark` | detektör adımında | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

---

### E1. Hareket ve cila

- **Model:** Opus, orta.
- **Dosyalar:** `src/app/globals.css` (hareket token'ları, `prefers-reduced-motion`), C5a ve C5b parçaları, `row.tsx` (çıkış), `button.tsx`; break-ui'nin bulduğu ekran dosyaları.
- **İş:** eleştiri bölüm 6 tablosu (1 bildirim, 2 onaylanan satırın çıkışı, 3 önizleme ve panel, 4 düğme, 5 durum değişimi: iyimser değil, yanıt geldikten sonra renk geçişi 150 ms; istek sürerken düğmede "Gönderiliyor", değişmez 11); reddedilenler listesi uygulanmaz (sekme geçişi, sayı sayma, stagger, takvim kaydırma, shimmer). K20 kalanları.
- **Önce yazılacak testler:** › `reduced motion keeps only a 150 ms opacity transition` (CSS ayrıştırma); › `no transition: all anywhere in src` (CSS ve sınıf taraması bir kez, sonra kural olarak `eslint` ya da test).
- **Kabul:** yeşil çizgi; `rg -n "transition-all|transition: all" src` → 0; breakui bütün ekranlarda taşma 0; ekran kontrolü bütün rotalar.
- **Kapatır:** K20 kalan; eleştiri bölüm 6.
- **Changelog:** evet ("Geçişler daha yumuşak.").

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `find-animation-opportunities` | başta, salt okunur | eksik hareketleri ve reddedilecekleri ayırmak |
| `animate` | her harekette | karar sırası |
| `choreograph` | satır çıkışı + kardeşlerin kapanması | |
| `review-animations` | bitince; Skill aracıyla çağrılamaz, `.claude/skills/review-animations/SKILL.md` Read ile okunup uygulanır | |
| `animation-performance` | takılma görülürse | yalnız `transform`/`opacity` |
| `break-ui` | her ekranda | |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### E2. Denetim araçları (kalan)

- **Model:** Sonnet, orta.
- **Dosyalar:** (lint kuralları A6'da açıldı) `tsconfig.json` (`noImplicitAny: true` denenir; 20'den fazla hata çıkarsa açılmaz, sayı bölüm 6'ya), `next.config.ts` (`reactStrictMode: true`; `turbopack.root`, K28), `src/lib/email.ts:20` (yalnız alıcı sayısı ve konu, K27), `calendar-screen.tsx` ve `exam-supervision-report.ts:87` `toSorted()` (K26).
- **Önce yazılacak testler:** `email.test.ts` › `logs the recipient count and subject, not the addresses`.
- **Kabul:** yeşil çizgi; `bun run lint` 0 uyarı, 0 hata; build günlüğünde "inferred your workspace root" uyarısı yok; Inter'in yüklendiği build çıktısıyla doğrulanır (`rg -l "Inter" .next/static/css` en az bir dosya).
- **Kapatır:** K13 (kalan), K26 (kalan), K27, K28.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:tdd` | | |
| `mattpocock-skills:code-review` | 3.2 (c) | |

### E3a-E3d. Sunucu derin modülleri (uç grupları)

- **Model:** Opus, orta (E3a); Sonnet, orta (E3b, E3c, E3d: aynı kalıbın mekanik uygulaması).
- **E3a dosyaları:** Oluştur `src/lib/api/with-route.ts` (+test): `withRoute(handler, { roles?, department? })` oturum, rol, bölüm, tek hata zarfı `{ error: KOD, message: Türkçe }`, günlük; `src/lib/authorization/resolve-department.ts` (+test): `resolveDepartment(user, raw)` (zod; dekan iki bölüm; K24). Sonra okuyan uçlar: `dashboard`, `points`, `people`, `people/[id]/summary`, `session`, `exams/[id]`, `tasks/[id]`, `export-excel`.
- **E3b:** `tasks`, `respond-task`, `approve-task`, `delete-task`, `categories`, `announcements`, `notifications`, `weekly-schedule`.
- **E3c:** `exams`, `exam-supervisors`, `supervisor-assign`, `pending-duty`, `absence-compensation`, `reset-period`, `sync-workbook`.
- **E3d:** `add-assistant`, `remove-assistant`, `toggle-active`, `toggle-role`, `reset-password`, `change-password`, `login`, `logout`, `assistants`, `reports/exam-supervision`, `reports/fix-plan`, `reports/fix-plan/apply`. Parola ayıklama (`delete user.password`) yerine `select` (denetim 4.2: `add-assistant`, `assistants`, `login`, `toggle-active`, `toggle-role`).
- **Her grup:** önce B2a ve B2b matrisleri ve uç testleri yeşil; grup tek commit; sonra bütün testler. Bir grupta kırılma olursa yalnız o grup geri alınır, bölüm 6'ya yazılır.
- **Önce yazılacak testler (E3a):** `with-route.test.ts` › `returns 401 envelope without a session`; › `returns 403 envelope for a wrong role`; › `returns a Turkish 500 envelope and logs without leaking the error`; `resolve-department.test.ts` › `rejects unknown department values`; › `lets dekan pick either department`; › `ignores the parameter for other roles and uses their own`. E3b-E3d: yeni test yok; matrisler güvence. Bir uçta matris hücresi eksik bulunursa önce o satır eklenir.
- **Kabul:** yeşil çizgi; matrisler her grupta yeşil; `rg -n "catch \(error\)" src/app/api -g 'route.ts'` sayısı her grupta azalır (bölüm 6'ya önce/sonra).
- **Kapatır:** K11 (sunucu), K24; denetim 4.2 parola ayıklama; K06'nın tek hata zarfı kısmı.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | her grubun başında | geniş yüzey |
| `mattpocock-skills:codebase-design` | E3a, `withRoute` arayüzünden önce | 33 kopyanın tek dikişi |
| `mattpocock-skills:tdd` | E3a | |
| `mattpocock-skills:code-review` | her grubun sonunda 3.2 (c) | |

### E4. Temizlik (Fatih onayıyla)

- **Model:** Sonnet, orta.
- **Gece yapılan (onaysız):** her silme grubu için kanıt. Yerel geçici dalda (push yok): `git switch -c temizlik-deneme`, grubu `git rm`, `bun run typecheck && bun run test && bun run build`, sonucu kaydet, `git switch claude/tasarim-yonu-0ddfb0 && git branch -D temizlik-deneme`. Gruplar: denetim 4.1 tablosu (`components/ui` erişilmeyenleri; C5a ve C5b bağdaştırıcılarının kullandıkları hariç: `dialog`, `sheet`, `hover-card`, `dropdown-menu`, `popover`), Radix toast üçlüsü, `status-badge.tsx` ve testi, `portal-session.tsx`, `app-shell.tsx` `embedded` prop'u, kullanılmayan dışa aktarımlar, `src/app/api/route.ts`, `src/app/api/ai-classify/route.ts`, `/api/assistants` (B3 sonrası çağrısızsa), `tailwind.config.ts`, `Caddyfile`, `examples/websocket`, `mini-services/`, geçiş token takma adları (kullanım 0 olanlar), kullanılmayan bağımlılıklar (`bun remove` ayrı denenir). Çıktı: bölüm 6 "Not" sütununda grup başına "geçti/kırıldı" tablosu ve bölüm 5 karar 7 güncellenir.
- **Onaydan sonra:** her grup ayrı commit (`chore: remove <grup>`), bağımlılık kaldırma ayrı commit; her commit'ten önce yeşil çizgi.
- **Önce yazılacak testler:** yok (silme); koruyan testler: matris, karakterizasyon, B1.
- **Kabul:** onaylanan her grup için yeşil çizgi; `bun run build` çıktısında rota sayısı yalnız silinen uçlar kadar azalır.
- **Kapatır:** K12.
- **Changelog:** yok.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | silme kanıtı |
| `mattpocock-skills:code-review` | onaydan sonraki commit'lerde 3.2 (c) | |

### Z. Kapanış

- **Model:** Sonnet, orta.
- **İş:** bütün rotalar × 7 e2e hesabı × iki genişlik son ekran koşusu (`local-artifacts/olcum/Z`); `gelen-akis.mjs`; bölüm 1 tablosunun "bugün" sütunu yanına ölçülen değer; `docs/logbook/2026/2026-12-0X-tasarim-uygulama.md` (`docs/logbook/TEMPLATE.md` başlıkları); `docs/status/CURRENT.md`; `docs/INDEX.md` (bu spec, sözleşme, denetim bağlantıları); AGENTS.md "Çoğu talep kod gerektirmez" tablosunda ekran adı değiştiyse yalnız öneri olarak bölüm 5'e yazılır (AGENTS.md değişikliği Fatih kararı; tek ajan rehberi AGENTS.md, ADR-0005); changelog kayıtları tutarlı mı.
- **Kabul:** `bun run docs:check` → 0 hata; yeşil çizgi.

| Skill | Adım | Neden |
|---|---|---|
| `fable-mode` | başta | |
| `mattpocock-skills:code-review` | belgeler için 3.2 (c) | |

---

## 5. Kararlar (sabah Fatih'e)

Gece ajanlar her maddede "gece" sütunundakini yapar. Yeni karar çıkarsa bu tabloya satır eklenir.

| # | Karar | Öneri | Gece |
|---|---|---|---|
| 1 | Dalı main'e birleştirme ve canlı yayın | İki adım: önce A ve B fazları (düzeltme ve test; görünüş az değişir), sonra C ve D bittiğinde tasarım. Her adımdan önce: repo sahibine tek satır haber (AGENTS.md madde 5); geri dönüş etiketi `git tag pre-tasarim-<adım> origin/main` ve `git push origin pre-tasarim-<adım>`; Vercel önizlemesinde (karar 2 doğrulandıktan sonra) `gelen-akis.mjs` iki yol. Birleştirme `--no-ff` tek merge commit'i; sorun çıkarsa `git revert -m 1 <merge>` ve Vercel'de önceki canlı yayına "Instant Rollback". | Hiçbir şey main'e gitmez; yalnız dala push. |
| 2 | Vercel önizleme ortamının veritabanı | Önizlemeye girmeden önce Vercel'de Preview ortam değişkenlerinin staging'i gösterdiği doğrulansın; production'ı gösteriyorsa önizlemede tıklanan her işlem canlı veriye yazar. | Ajanlar önizleme adresine girmez. |
| 3 | Fonksiyon bölgesi (K07, eleştiri #3) | Vercel fonksiyonları `fra1` ve Neon `eu-central-1` **birlikte** taşınsın; yalnız fonksiyonu taşımak her sorguyu okyanus ötesine çıkarır ve yavaşlatır. Karar repo sahibinin. | `vercel.json` yazılmaz. |
| 4 | Pasif kişi giriş yapabilir mi (K16) | Hayır: pasif kişi giremez; pasife alma ve parola sıfırlama açık oturumları kapatır. | Yapılmaz; A1 bugünkü davranışı karakterizasyon testiyle yazar. |
| 5 | Düzeltme planı yetkisindeki iki sabit e-posta (K22) | Vercel'de `FIX_PLAN_EMAILS` ortam değişkeni tanımlansın, sonra koddaki yedek liste kaldırılsın (repo herkese açık). | D13 ortam değişkenini okur, yoksa bugünkü iki hesap (davranış aynı); metinde ad yok. |
| 6 | Arayüzsüz Excel türleri (`tasks`, `exams`) | Puan Tablosu "İndir" menüsüne eklensin (yöneticiye; uç rol testleri zaten var). | Uç aynen kalır; menüde yalnız sıralama. |
| 7 | Silmeler (K12, denetim 4.1) | E4 listesinde "geçti" olan grupların hepsi silinsin; bağımlılık temizliği ayrı commit. | E4 yalnız kanıtlı liste üretir; silme yok. |
| 8 | Yeni bağımlılık `@ui-sdk/react` (ADR-0004 madde 3) | Bugünkü sürüm `0.1.0-beta.23`, yayın tarihi 2026-11-30 (bir günlük). En az iki hafta bekleyip tam sürümle (`@ui-sdk/react` + `@ui-sdk/core`, `^` yok) eklensin; C5a ve C5b bağdaştırıcıları teker teker değişsin. | Paket eklenmez; C5a ve C5b Radix bağdaştırıcılarıyla, ui-sdk davranış kurallarına göre yazılır. |
| 9 | Test için `@testing-library/react` | Gerek yok; `src/test/render.tsx` yeterli. | Paket eklenmez. |
| 10 | Kenar çubuğu yönetim öğeleri | Tuvaldeki 7 öğe + altında "Yönetim" etiketi ve 5 öğe; ileride az kullanılan dördü tek "Ayarlar" sayfasında toplanabilir (eleştiri bölüm 9). | C2 "Yönetim" etiketli düzeni uygular. |
| 11 | "Geri al" | Erteleme yok: başarı yalnız sunucu onayından sonra söylenir (değişmez 11). "Geri al" yalnız sunucuda testli ters işlem varken görünür; bugün hiçbir işlemde yok. Öneri: kabul ve onay için testli sunucu tarafı geri alma, D4'ten sonra ayrı faz D4u (Opus): işlemi yapan kişi, 10 dakika içinde, durum sonradan değişmediyse; tek işlem içinde puanı geri düşer. | D1, D2a, D4 "Geri al" göstermez; D4u yapılmaz. Tuvaldeki "Geri al" bilinçli olarak eksik kalır. |
| 12 | DUİM eksik token'ları | DESIGN.md'de yalnız `accent-duim` ve `accent-duim-soft` var. GMİM farklarıyla türetilmiş: `accent-duim-hover` `oklch(0.430 0.110 255)`, `accent-duim-ink` `oklch(0.440 0.105 255)`, `dark-accent-duim` `oklch(0.720 0.110 255)`. Not: DUİM vurgusu "Yanıt bekliyor" etiketinin tonuyla (255) aynı; DUİM ekranında etiketle vurgu karışabilir, sabah bakılmalı. | C1 bu değerleri DESIGN.md'ye ve CSS'e ekler. C1 aynı yöntemle `dark-danger` `oklch(0.720 0.150 27)` türetti (koyu vurgu gibi L 0.72; üstünde dark-canvas yazı 7.2:1), çünkü koyu temada tehlike düğmesinin yazısı okunmuyordu. |
| 13 | Uzun görev açıklaması listede | Masaüstünde 1, telefonda 2 satır; tam metin kayıtta (eleştiri bölüm 7). | Bu uygulanır. |
| 14 | Giriş e-postasında büyük/küçük harf (K29) | Önce production verisinde aynı adresin farklı yazımı var mı repo sahibi baksın; yoksa girişte küçük harfe çevrilsin. | Yapılmaz. |
| 15 | Ret gerekçesinin saklanması (D4) | Bugünkü yol yeterli: `appendRejectionReason` gerekçeyi görevin `notes` alanına yazıyor (`task-notes.ts:3`); ayrı alan gerekmez. | Şemaya dokunulmaz; D4 aynı yolu kullanır. |
| 16 | E-posta bağlantısında bölüm parametresi | Görev e-postası bağlantısı görevin bölümünü taşısın (`?department=`), giriş sayfası bölümü önceden seçsin; Ar.Gör'ün bölümü zaten sabit olduğu için yalnız dokunuş azaltır. | A2a ve A2b uygular; parametre dekan dışındaki rollerde yetki vermez (A2a testi). |
| 17 | Temsilcinin Dekan ve Bölüm Başkanı hesaplarına yetkisi (B2b) | Bugün bir Temsilci kendi bölümündeki Bölüm Başkanı'nın ve (GMİM'de kayıtlı) Dekan'ın parolasını sıfırlayabiliyor ve onları pasife alabiliyor; parola sıfırlama, Temsilcinin Dekan hesabıyla girip iki bölümü görmesine yol açabilir. Rol değiştirme ve silme zaten reddediliyor. ADR-0002'de yazılı değil. Dış göz bunu yetki yükseltmesi olarak doğruladı (Başkan → Dekan ve Temsilci → Temsilci de). Öneri: parola sıfırlama ve pasife alma yalnız hedefin rütbesi çağıranınkinden kesin düşükse (Temsilci yalnız Ar.Gör hesaplarında); ADR-0002'ye madde olarak eklendi. | Uygulandı (kısıtlayıcı, ADR-0002 ek madde 8): parola sıfırlama ve pasife alma yalnız hedefin rütbesi çağırandan kesin düşükse; Fatih 2026-12-01 sabahı onayladı. |
| 18 | Duyuruda "okunmamış" (D8) | Şemada duyuru okuma kaydı yok. Öneri: ileride duyuruya okuma tablosu; şimdilik duyuru, o duyuruya ait okunmamış bildirim varken okunmamıştır. | Uygulandı (şema yok): okunmamış = ilgili "Yeni Duyuru" ya da yorum bildirimi okunmamış; kayıt açılınca bu bildirimler okundu olur. Bildirimi olmayan yönetici için en yeni duyuru öne çıkar. |
| 19 | Telafi listesinde seçim (D12) | `PointRow` seçim ve meta taşımıyor; spec "seçilebilir PointRow" diyor. | Aynı liste parçası `Row` (seçilebilir, meta, değer) kullanıldı; PointRow'a seçim eklenmedi. |
| 20 | `FIX_PLAN_EMAILS` Vercel'de tanımlansın (D13, karar 5'in devamı) | Tanımlandıktan sonra koddaki yedek iki hesap kaldırılsın (repo herkese açık). | Kod değişkeni okur, yoksa yedek liste; Vercel paneli repo sahibinin. |
| 21 | Temsilcinin başka bir Temsilciyi Ar.Gör'e indirmesi (D9 gözden geçirme) | Bugün izinli: "Temsilciliği kaldır" uç tarafında yalnız Dekan ve Başkan hedefleri için reddediliyor; karar 17 yalnız parola sıfırlama ve pasife almayı kısıtladı. Öneri: rol değiştirme de karar 17 kuralına bağlansın (Temsilci yalnız Ar.Gör'ü Temsilci yapabilir, başka Temsilciyi indiremez; Başkan ve Dekan indirebilir) ve matris testine satır alsın. Görünürlük/yetki kuralı olduğu için Fatih'in kararı. | Fatih onayladı (2026-12-01). Uygulandı: `toggle-role` `assertCanManageAccount` çağırır (Temsilci → Temsilci 403), Personel menüsü rol düğmesini aynı kurala göre gizler; matris ve ekran testleri. ADR-0002 madde 9. |

---

**2026-12-01 sabahı Fatih:** bölge taşınmaz (karar 3: olduğu gibi kalır). `claude/**` dalları Vercel'de otomatik yayın üretmez (`vercel.json`, gece her küçük push iki projede build başlatıp günlük sınırı doldurdu). Faz F00–D2a main'e birleştirildi (`f1e5df2`, geri dönüş etiketi `pre-tasarim-2026-12-01`); canlı yayın Vercel sınırı yüzünden bekliyor.

## 6. Faz kaydı

Her faz bir satır ekler (bölüm 3.2 f). "Testler" sütunu `bun run test` son satırından: dosya ve test sayısı.

| Faz | Commit(ler) | Testler (önce → sonra) | Review sonucu | Not |
|---|---|---|---|---|
| F00 | 7f868e2, 99fe75a, f9f2a78 | 48/255 → 48/255 | Ana oturum denetimi (uygulama kodu yok): betiklerde sır yok, package.json ve bun.lock değişmedi | Staging tohumu yazıldı (14 kişi, 118 görev, 4 sınav). Taban kırmızılar: giriş hatası görünmüyor (K01), /tasks/<id> 404, oturumsuz yol girişe gitmiyor. Tuval görüntüleri 6,5 MB. |
| A1 | ff628da, 5f2540b, b326384 | 48/255 → 51/265 | Sonnet: gerçek bulgu yok | K01 kapandı. Giriş hatası iki genişlikte görünüyor. Bütün sayfa bildirimleri artık görünür; şifre değiştirme hatası ham İngilizce metin gösteriyor (A3). /tasks'ta birden fazla ana düğme var (D3). |
| A2a | 948602d, e7ade6c, 18f2774, bba8f38, 1738e89, 83b60ca | 51/265 → 58/313 | Sonnet: 2 güvenlik bulgusu (açık yönlendirme, sahte notla sınav ayrıntısı) kapandı, testle | K05 (kayıt adresi), eleştiri 6. E-postadan kabul 2 dokunuş; oturumsuz yol girişe gidip kayda dönüyor. B2b için: task-service.ts:269 ve :342 notlardaki [SINAV] işaretine güvenip gözetmen kaydı siliyor (source: auto_assigned kontrolü eklenmeli). Staging'de iki gerçek gözetmen ataması yapıldı. |
| A2b | 6bab222, 4031107, 42c7177 | 58/313 → 58/327 | Sonnet: engelleyici yok; 2 düşük bulgu (PORTAL_URL doğrulama, bölüm değeri) kapandı | K05 bağlantı kısmı. Bildirim ve e-posta bağlantıları kayda gidiyor; eski bildirimler (sınav kimliği) kişinin kendi gözetmenlik görevine çözülüyor. Karar: staging PORTAL_URL ayarı (runbook'a yazıldı). Build ana oturumda doğrulandı. |
| B2a | 30a10e1, 6f85b51, d3bf19d | 58/327 → 62/654 | Sonnet: testler gerçek koruma (kasıtlı kırma yeniden üretildi); 1 orta (başkalarının serbest metni) ve 2 düşük bulgu kapandı | K30 okuma yarısı. 18 GET ucu × 7 hesap × kendi/diğer bölüm × oturumsuz. Sızıntı bulunmadı, API değişmedi. |
| B2b | f643030, 669d9bf, 4745be2, f448092, fccac54, 4cd1408, ff47f6b | 62/654 → 65/1182 | Sonnet: 1 yüksek (karar 17 yetki yükseltme) kapandı, kısıtlayıcı kural; 2 düşük kayıtçı açığı kapandı | K30 yazma yarısı. Güvenlik: sahte [SINAV] notuyla gözetmen kaydı silme kapandı; parola sıfırlama ve pasif yapma yalnız alt rütbeye (ADR-0002 ek). Sabah onayı: karar 17. |
| A3 | 7428e37, 79df12a, 7233301, 116d47e, 24cafe4, ca6ff1d | 65/1182 → 68/1206 | Sonnet: engelleyici yok; 4 düşük bulgu (testler, pageshow, kalan dosyalar) kapandı | K06. Tek apiFetch, Türkçe hatalar, süresi dolan oturum girişe. Canlı hata bulundu ve düzeltildi: araç çubuğundaki şifre değiştirme POST gönderiyordu, uç yalnız PUT kabul ediyordu; hiç çalışmıyordu. Sunucu hata gövdesinin tek biçime inmesi E3'te. |
| A4 | 41e406c, 4bc2d8e, 7521dde | 68/1206 → 68/1220 | Sonnet: 3 bulgu (kişi silme, gözetmenlik raporu, rol değişikliği genişliği) kapandı | K03. Tek anahtar modülü ve tek yenileme tablosu. Canlı hatalar giderildi: barem eklenince görev formu ve takvim eski kalıyordu; takvim işlemleri görev listesini, görev işlemleri Onaylar kuyruğunu yenilemiyordu. 21 kaynak dosya (sınır üstü, kabul ölçütü gereği). |
| A5 | 4105dfd, c6b3430, b269755, 1033db4, e768ea9, d85c4bd, 04bdbca, 7084af7, a886739 | 68/1220 → 72/1240 | Sonnet: engelleyici yok; dönem taşıma güncel veride birebir aynı (koddan akıl yürütme); 2 düşük bulgu kapandı | K02, K04, K07 (kod kısmı). Tek sıra modülü (puan tablosu, ana sayfa, Excel). Ana sayfa sıralaması artık sıradaki 5 kişi. Ar.Gör bekleyen görev sayısı gerçek. Dönem taşıma tarayıcıdan puan almıyor. React cache() memoizasyonu Vitest'te sınanamıyor (istek kapsamı yok). |
| A6 | 4cdd38c | 72/1240 → 72/1240 | Ana oturum: fark okundu (4 dosya, kural değişikliği ve 4 küçük düzeltme); ayrı review gerekmedi | K13 lint kısmı. no-unused-vars, exhaustive-deps, no-unreachable hata olarak açık; kapatma yorumu eklenmedi. |
| B1 | 8fbea4a, 1196dd6, db6a6f0, 3fed76d, 884435d, 97f8f3e | 72/1240 → 86/1419 | Sonnet: engelleyici yok; sahte sunucu sessiz 404 ve yapıya bağlı seçiciler düzeltildi | K14. 14 ekran için davranış testleri; className silindiğinde hepsi geçiyor, Ar.Gör'e yönetici eylemi açılınca kırılıyor. Ekranlara birkaç erişilebilir ad eklendi. B1-kalan: yükleme durumu bölgesi yok (D fazları); bildirimler, hesap, yardım, giriş testleri D10 ve D14'te. |
| B3 | b1a5f4c, 8a79379, 45c7842, 43e3067, 9f04a4a | 86/1419 → 89/1455 | Sonnet: 2 gerçek bulgu (5 dk tazelik gecikmesi, gözetmen atamasında yarım kalma) kapandı; e-postalar sırayla | K07 istemci, K17, K18, K19, eleştiri 2 kod kısmı. Üretim derlemesinde ilk ziyaret Takvim 1931 → 1262 ms, Puan 1415 → 432 ms (400 ms üzerine gelme); dönüşler ≤ 68 ms. Tazelik: Onaylar, görevler, takvim, ana sayfa 30 sn; zil yeni bildirimde ilgili listeyi yeniler. Toplu gözetmen ataması tek işlemde. Kalan gecikme veritabanı bölgesinden (karar 3). |
| C1 | 090c02f, 8450eb8, 34f03f6, 69567c1, f0625fc, 81c32a3, e340dda, 07f1f2c | 89/1455 → 91/1468 | Sonnet: engelleyici yok; 38 renk değişkeni DESIGN.md ile birebir; 3 düşük bulgu (hover kapsamı, koyu tema sil düğmesi, bildirim teması) kapandı | K21, K09 tema, K26, eleştiri 8 renk. Tek token kaynağı, Inter, açık kenar çubuğu, DUİM kendi mavisi (pencere ve bildirim dahil), tema yanıp sönmez. sloplint 0 FAIL ilk kez. Bildirim rozeti 10 → 12 px. Koyu tema tasarımı ayrı iş (spec §8). |
| C2 | f65d4ed, fccca9d, e6f667f, 2f1bb6c | 91/1468 → 93/1488 | Sonnet: engelleyici yok; 2 bulgu (Ar.Gör onay sayısı isteği testi, seçili ve üzerine gelinen satır ayrımı) kapandı | K20. NavItem tek parça (telefon sekmesi ve kenar çubuğu satırı). Kenar çubuğu 7 öğe + Yönetim grubu; telefon 5 sekme (ADR-0006 madde 7); yönetici için /more. Gelen şimdilik /dashboard (D1). Kenar çubuğu altındaki ad ve rol C3'te üst çubuğa taşınacak. |
| C3 | 3d20d12, e7e35be, 09b9661, 93cf70a, 923c0fc, 71c7354 | 93/1488 → 98/1520 | Sonnet: engelleyici yok; yardım metninde Ar.Gör'ün görmediği düğme adı (Kayıt bildir) düzeltildi; yardım metinleri artık ekran etiketlerine karşı test ediliyor; Temsilci yalnız kendi dökümü testi | K10, eleştiri 8 (tek ürün adı). Üst çubuk (telefon 56, masaüstü 48 px), hesap menüsü, /account, dekan bölüm geçişi, Türkçe hata/yükleniyor/404. Hesap tablosu başlığı 'Onaylı görevler' (puan API'si dönem değil tüm onaylıları topluyor). |
| C4a | 46144b7, d4cdf4e, eb84f61, 3bccfb4, 191b1b7, 870e867, aa995c4, 31d4dd9 | 98/1520 → 108/1544 | Sonnet: engelleyici yok; 4 küçük bulgu (köken eşlemesi testleri, değer sütunu tabular, saat kayması, masaüstü seçim hedefi) kapandı | K11 temel, K20 kısmen. format.ts (İstanbul saati, gün kaymaz), Status/StatusTag/StatusText, Row, PageHeader, SectionLabel, boş/hata/iskelet parçaları, /parcalar vitrini (üretimde 404). Bulunan hata: tailwind-merge yazı rollerini renk sanıp boyut sınıfını düşürüyordu; düzeltildi. Staging demo verisinde source 'assigned' kaldı: yeniden tohum gerekir (önce dry-run). |
| C4b | d5ec525, 142b159, 428998a, 65dab39, 209d581, 66061e8, 6e36089 | 108/1544 → 113/1569 | Sonnet: engelleyici yok; tohum silme kapsamı yalnız demo; 3 bulgu (boş döküm, kod metni değiştirme, tohum toplamları) kapandı | RecordGrid (tek ızgara, tek sol kenar), ActionBar, FocusCard (K3 muted), PointRow (K7), PersonRecord (K6). Staging yeniden tohumlandı (assigned kaynak kalmadı). D7 için: gizli veri undefined geçirilir, [] değil. |
| C5a | 2f22e7f, 6615f0c, c6a9d3d, 88bae0c, 56b5893, b62bbaa, e22cd55, b68f39d, 947276f, 2cc2baa, b2bf22a | 113/1569 → 116/1588 | Sonnet: engelleyici yok; 2 bulgu (silmeden sonra odak, klavye ile alttan sayfa) ve çift gönderim testi kapandı; ana oturum hızlı çift basışa kilit ekletti (Telafi'de çift puan riski) | Nielsen 4 (window.confirm kalktı). DecisionDialog (telefon alttan sayfa, masaüstü 480 px pencere), Menu, notify/NoticeHost, Emil süreleri. Bekleyen: klavye davranışı gerçek telefonda denenmedi. Not: Turbopack dev eski CSS verdi; ekran kontrolü webpack ile. ui/sonner.tsx kullanılmıyor (E4). |
| C5b | 7f275d1, 6428321, 07e030c, b942bd6 | 116/1588 → 119/1610 | Sonnet: engelleyici yok; 6 bulgu (landmark main dışında, masaüstü derin bağlantıda telefon görünümü, telefon geri, dolgu ölçümü, adaptör, Escape testleri) kapandı | Eleştiri 5b. RecordContainer (masaüstü 420 px kip dışı panel, telefon sağdan sayfa), HoverPreview (yalnız fare), useDesktopPointer. Panel açıkken 1024/1180/1280 px'te satır panelin altına girmiyor. Telefonda liste hemen gelirse çıkış animasyonu kısalıyor (bilinçli). C6 için: ?peek= bağlantısı scroll: false ile. |
| C6 | f2b9167, 951fc26, 73997e4, ada1f59, 48715a5, 380af27, 24aa0f2, 47d29d6 | 119/1610 → 122/1696 | Sonnet: ADR-0002 sızıntısı yok (kasıtlı kırma yakalandı); 1 orta (DUİM yöneticisi Dekan kaydında 403) ve 3 düşük bulgu kapandı | Eleştiri 7. Yeni uçlar: /api/people/[id]/summary, /api/exams/[id] (matris satırları önce). EntityLink, PeekHost (?peek=tür:id). Telefonda sayfa kenarı 20 px. Kısıtlayıcı seçim: Ar.Gör, Başkan ve Dekan kaydında yalnız adı görür. |
| D1 | 7357249, cd24ef8, c4dc760, 815db81 | 122/1696 → 122/1716 | Sonnet: 1 görsel bulgu (iki sağ kenar) kapandı; ana oturum görüntüleri de inceledi | Eleştiri 4 (ana sayfa), 6. Gelen kutusu /dashboard'da: tek odak kartı (Ar.Gör yanıt bekleyen iş, Temsilci gözetmen açığı ya da en eski onay), Son güncellemeler, yöneticide Sıradaki görevliler. Odak kartından kabul 1 dokunuş; e-postadan 2. Yöneticinin bekleyen kaydı reddederken gerekçe gönderilmiyor (uç almıyor) → D4. Gözetmen ekle şimdilik takvime götürüyor → D6. |
| D2a | 10da45b, dc1d2bd, 7cee2a0, ea05d46 | 122/1716 → 122/1723 | Sonnet: 1 gerçek bulgu (yan panelde boş eylem şeridi) kapandı; kabul akışı ölçümü kayda alındı | ADR-0006 madde 4 kabulü, brif §9.3, Fatih'in kayıt ekranı eleştirisi. Tek kayıt bileşeni üç kapta (telefon sayfası h1, masaüstü liste+panel, Peek). 390x844'te kaydırmadan başlık, Ne zaman, Nerede, Atayan, Puan, Kabul et, Reddet; e-postadan 2 dokunuş. |
| D2b | a94b205, 3d24ad1, 4cb8674 | 122/1723 → 122/1736 | hat sonu (ana oturum) | Brif §9.3 Triage notu. Kayıt kabulün sonucunu söylüyor ("Kabul ederseniz 5 puan eklenir, sıranız 3'ten 9'a çıkar."; sayılar sunucudan, Türkçe ek format.ts). Telefonda Reddet ayrı sayfa /tasks/[id]/reddet (spec gereği; tuval T 04 alttan sayfa çiziyor), masaüstünde pencere. Uç yöneticiye bekleyen kayıtta onay sonucunu (yeni toplam) veriyor; yönetici çubuğu D4'te (onay ucu gerekçe alınca). /tasks masaüstünde 3 ana düğme (eski liste, D3). Staging: H1 görevi oluşturuldu. |
| D3 | 77eaaac, 1531ce3, 1b52abc | 122/1736 → 122/1741 | hat sonu (ana oturum) | Eleştiri persona "6 filtre ~400 px", break-ui #3. Görevler bölümlü Row listesi (Ar.Gör: Yanıt bekleyen, Diğer görevler; yönetici: Onay bekleyen, Yanıt bekleyen, Son sonuçlananlar); her bölüm kendi durumlarını ister (uç artık status=a,b alıyor). Telefonda filtre alttan sayfa (Göster ile birlikte uygulanır), masaüstünde satır içi; filtreler adreste. Görev formu DecisionDialog'da, tek sütun, hata alanın altında; üç kip korundu. Listeden Kabul/Reddet ve çöp kutusu kalktı: yanıt ve silme görev kaydında (Görevi sil, danger pencere). Yardım metni (/tasks iki satır) buna göre güncellendi: page-help-content.ts hat 3'ün dosyası, birleştirmede bakılmalı. break-ui taşma 0 (worst/empty, 390/1440); ekran: 1 ana düğme, axe 0, konsol 0 (user, admin, admin-duim, dekan). |
| D4 | 59d6238, 01427da, 0fe7a61, d163a25 | 122/1741 → 123/1786 | Sonnet: güvenlik ya da veri bütünlüğü hatası yok; 2 orta (işlem süresi, 100'den fazla toplu seçim) kapandı: tek istekte en fazla 25 kayıt, işlem süresi 20 sn, Tümünü seç ilk 25'i seçip söylüyor; eksik testler (yinelenen kimlik, toplu dışı puan) eklendi | K25 (gerekçesiz ret ve toplu işlem; geri alma D4u). Onaylar seçilebilir Row listesi, puan satırda düzenlenir, altta yüzen ActionBar ("3 kaydı onayla"), Reddet gerekçe penceresi; bildirim sunucu onayından sonra. approve-task toplu gövde, tek işlem, önce bütün kimlikler denetlenir; ret artık gerekçe istiyor (Gelen kutusu yönetici kartı da gerekçe soruyor). Bekleyen kayıtta yönetici çubuğu ("Onaylanırsa 4 puan eklenir, X 14 puana çıkar.") kayıt sayfasında ve Peek'te. Row'a isteğe bağlı aside eklendi. Satırdaki Peek simgesi tuvalde yok ama notları okumak için gerekli (AGENTS.md Linear gezinme); bilinçli. Satır çıkış animasyonu (220 ms) yapılmadı, E1'e. Staging: H1 görevleriyle toplu onay ve gerekçeli toplu ret denendi (200, durumlar yazıldı). |
| D5a | f01c0f8, c534267 | 122/1723 → 124/1739 | hat sonu (ana oturum) | Brif §9.6 parça zemini. MonthGrid tek parça: telefonda 44 px gün düğmeleri ve seçili günün sınavları, masaüstünde ay hücreleri (en çok 3 blok ve 'N tane daha'), hafta sütunları (08-20, çakışan sınavlar yan yana) ve liste. Gün odağı ok tuşlarıyla (roving tabindex, ay dışında tuş tarayıcıya kalır). format.ts'e ay, kısa gün ve hafta aralığı adları; nearestEvent açılış günü. /parcalar ?gorunum=hafta/liste. break-ui: 320 px'te 7x44 px taşıyordu, düğme genişliği 'w-full max-w-11' ile düzeldi. Ekran: taşma 0, axe 0 (390, 1440, 320). Showcase sayfa geneli ölçüleri (boyut 7, ana düğme 4) vitrin olduğu için geçerli değil. |
| D5b | 67c2219, 0b715da, c16f00e | 124/1739 → 124/1744 | hat sonu (ana oturum) | K23, eleştiri #10. Takvim MonthGrid ile (ay, hafta, liste; adres sözcükleri aynı: view=week, view=agenda). Tarih yoksa en yakın sınav günü açılır; bugün İstanbul saatine göre. Sınavın kendi adresi /calendar/exams/<id> (masaüstü fare: takvim + panel; telefon: tam sayfa); Peek aynı kaydı ve yönetici araçlarını çizer. Eski sınav kartı kayda taşındı, testleri aynı iddialarla exam-record.test.tsx'te. Değişen metin: 'Yanıtınız bekleniyor' → 'Yanıtınızı bekliyor', 'Atananlar' → 'Gözetmenler', ad · durum → ad, durum. Boş takvim Ar.Gör'e sınav eklemeyi önermiyor. Yönetici araçları (barem, ata, ekle, sil) davranışı aynı, görünüşü D6'da forma dönüşür. Ekran: 16 satır (user/admin × 4 rota × 390/1440) taşma 0, axe 0, konsol 0, boyut ≤5, ana düğme ≤1. |
| D6 | 326d042 | 124/1744 → 124/1751 | hat sonu (ana oturum); sunucu kodu değişmedi, ayrı gözden geçirme gerekmedi | Denetim §2 'Haftalık program' satırı; window.confirm takvimde yok. Sınav ekle ve Program ekle DecisionDialog içinde form: tarih ve saat seçicileri (başlangıç, bitiş), gün tarihten okunur, hata alanın altında, eksik alanla istek gitmez. Gözetmen formu sınav kaydında: önerilen barem seçili ve değiştirilebilir, Uygun gözetmenleri ata yalnız yöneticide, aynı gün uyarısı 'Yine de ata', silme penceresi kabul edilen gözetmenliklerin korunduğunu yazar. Haftalık program gün başına satırlar (56 px saat sütunu); Ar.Gör satırlarında ad yok; silme artık onay penceresiyle. Değişen metin: 'Sınavı sil?' → 'Bu sınav silinsin mi?', barem 'ad · N puan' → 'ad, N puan', 'Saat' alanı → Başlangıç/Bitiş. Ekran: 16 satır user/admin + DUİM admin ve dekan 1440, taşma 0, axe 0, konsol 0. Staging'e 3 'H2 ' program kaydı ekleyip görüntüledim ve sildim. Not: bun run build iki kez 'next/font/google' hatasıyla düştü, yeniden denemede geçti (yazı tipi indirme, kodla ilgisiz). |
| D7 | f175147, e19f6f9, f73ee98 | 124/1751 → 124/1755 | hat sonu (ana oturum) | Brif §9.7, K1, K6, K7; ADR-0006 madde 8 Puan Tablosu kısmı. Tek dar sütun (640 px), 'Sıradaki kişi' bloğu, PointRow listesi ((siz) adın yanında, Temsilci rolü altında), satır kişinin kaydını açar: /points/<id> (masaüstü fare: liste + panel; telefon: tam sayfa); kayıt Peek'in kişi kaydı, ne görüneceğine özet ucu karar verir. Yönetici: 'İndir' menüsünde sıralama Excel'i, 'Pasif kişiler' bölümü. Kaldırılan: üstteki Aktif kişi/Toplam/Ortalama özet kutuları ve satır içi açılan döküm (tuvalde yok; döküm artık kişi kaydında). Değişen metin: 'Bu bir başarı sıralaması değildir...' → 'Yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur.', 'Pasif kullanıcılar' → 'Pasif kişiler', 'Siz' kutusu → '(siz)'. Menu parçasına indirme öğesi (düz bağlantı; yönlendirici Excel'i önceden çekmesin). Kişi kaydı başlığındaki odak halkası kaldırıldı (C6'dan kalan). Sıradaki kişinin adı 5 boyut sınırı için liste başlığı rolünde (tuvalde odak başlığı). Ekran: user/admin × 3 rota × 390/1440 ve DUİM admin, dekan 1440: taşma 0, axe 0, konsol 0, boyut ≤5; break-ui en kötü ve boş veride 7 ekran × 2 genişlik taşma 0. Sloplint: menu.tsx REFLEX 26b (':disabled yok') bilerek bırakıldı: menü öğeleri hiç devre dışı olmaz, düz <a> eklenince detektör dosyayı form denetimi sayıyor. |
| D8 | c02e637 | 122/1723 → 123/1739 | hat sonu (ana oturum) | break-ui #2, brif §9.4 Duyurular. Duyuru kaydı /announcements/<id> (telefon sayfa, masaüstü panel); e-posta ve zil buraya bağlanıyor. Gözden geçirme düzeltmesi: yalnız sunucunun yazdığı duyuru bildirimleri ("Yeni Duyuru", "Duyurunuza Yorum Geldi") ya da announcement türü kayda gider, başlığında duyuru geçen görev bildirimi görevi açar; Dekan başka bölümün duyuru kaydını da açar (diğerleri yalnız kendi bölümünü). Okunmamış = o duyuruya ait okunmamış bildirim (şema yok); kayıt açılınca ilgili bildirimler okundu olur. Yeni duyuru ve silme DecisionDialog; yorum kayıtta. Ölçüm local-artifacts/olcum/H3-D8, H3-D8-kayit, H3-D8-break: taşma 0, axe 0. Changelog: Duyurular'da en yeni okunmamış duyuru üstte, diğerleri tek satır; her duyurunun kendi sayfası ve bağlantısı var; yeni duyuru ve silme pencerede. |
| D9 | 1d8c750, 2dce3aa, f9852e1, 96ef65b, decd0b6 | 123/1786 → 124/1792 | Sonnet: engelleyici yok; 1 gerçek bulgu (duyuruya yorum yazmış kişiyi kaldırma yabancı anahtar yüzünden 500 veriyordu) kapandı, testle: yorumlar aynı işlemde siliniyor, duyuru yazmış kişi 409 ile pasife yönlendiriliyor. Temsilcinin başka Temsilciyi indirmesi karar 21 olarak §5'e yazıldı | K08 (7 silme tek işlemde, sayı _count ile), eleştiri #9. Personel Row listesi (yönetim ve araştırma görevlileri bölümleri), ad kişi kaydını Peek'te açar, satır menüsü: Parola sıfırla, Temsilci yap/kaldır, Pasife al/Aktif et, Daimi görevler, en sonda Kaldır (danger pencere). Menü karar 17'ye uyuyor. Uzun e-posta kesilmiyor, sarılıyor (Row'a wrapMeta). Tuvaldeki puan sütunu yok: yönetim listesi puansız (people/route.test.ts), puan Peek'te. Ortak test aracı apply-where _count öğrendi. break-ui taşma 0 (worst/empty); ekran: admin 390/1440, admin-duim ve dekan 1440, axe 0, konsol 0. |
| D10 | 09943ce | 123/1739 → 123/1751 | hat sonu (ana oturum) | Eleştiri Nielsen 10, Linear Inbox kalıbı. Zil: telefonda alttan sayfa, masaüstünde üst çubuğun altında panel; her bildirim Row (okunmamışta nokta ve gizli "Okunmamış"); satıra dokunmak kaydı açar ve okundu yapar, hedefi olmayan bildirim satıra basınca okunur; Tümünü okundu işaretle korundu. Row'a onClick ve unread eklendi. Hesap sayfası (C3'te yapılmıştı) T 15 ile karşılaştırıldı, değişiklik gerekmedi. Yardım metinleri C3'te güncel ve etiket testli; yardım penceresi eski Dialog kabında kaldı (kap değişimi E fazına). Ölçüm local-artifacts/olcum/H3-D10 (zil açık, iki rol, iki genişlik): taşma 0, axe 0. Changelog: Bildirim listesi yenilendi: bildirime dokununca ilgili görev, sınav ya da duyuru doğrudan açılır ve bildirim okunmuş sayılır; okunmamışlar nokta ile ayrılır. |
| D11 | 5e15b7f | 123/1751 → 124/1768 | hat sonu (ana oturum; D11 ayrı) | K15. Dönem: etki özeti RecordGrid, işlem seçimi iki satır (satırın tamamı hedef, 390'da 44 px), yazarak onay ve parola DecisionDialog'da, tek dolu düğme tehlikeli düğme (danger), başarı yalnız sunucu yanıtından sonra, kapanışta parola temizlenir. Barem: 640 px Row listesi, Yeni barem DecisionDialog'da; boş puan alanı artık 0 diye gitmiyor (null gider, sunucu reddeder). Uç: ad boş/160 üstü, puan tam sayı 0..1000 dışı, açıklama 500 üstü 400 ve Türkçe mesaj; user 403. PageHeader'a meta eklendi. Yetki aynı (admin ve üstü). Ölçüm local-artifacts/olcum/H3-D11 (+dialog, +break): taşma 0, axe 0, min hedef 44. Not: dönem düğmesi artık iki adım (Yeni döneme geç → pencerede onay). Changelog: Dönem Yönetimi ve Puan Baremleri yeni görünümde: dönem geçişi önce bir seçim, sonra pencerede bölüm adını yazma ve parola ile onaylanır; yeni barem pencerede eklenir ve puan alanı boş bırakılırsa 0 yerine hata gösterilir. |
| D12 | 4f14b2e | 124/1768 → 124/1773 | hat sonu (ana oturum) | K20 (16 px kutu, eski onay), denetim 4.4 sabit renk (border-amber). Aktarım: tek sütun adımlar (dosya, önizleme satırları sağa yaslı tabular, atlanacak sayfalar satır, tek engel bloğu odak kartı tonunda), Senkronize et ikinci onayı DecisionDialog (danger), başarı notify, hata pencerede. Telafi: form, seçilebilir Row listesi (PointRow seçim ve meta taşımıyor; aynı liste parçası Row kullanıldı, seçim kutusu satırın tamamı, 390'da 44 px), en düşük satır meta en düşük, ActionBar + onay penceresi, hata pencerede. Ölçüm local-artifacts/olcum/H3-D12 (+break): taşma 0, axe 0. Not: aktarım önizlemesi staging'de dosya yüklenmeden görsel doğrulanamadı (yalnız boş durum ve testler); telafi önizlemesi gerçek veriyle ölçüldü. Changelog: Veri Aktarımı ve Yurtdışı Telafisi yeni görünümde: senkron için önizlemeden sonra ayrıca bir onay penceresi açılır; telafide kişi satırlarına dokunarak işaretleyebilir, en düşük puanlı kişi satırda yazar. |
| D13 | 5dcd526 | 124/1773 → 125/1786 | hat sonu (ana oturum) | K22 (kod kısmı), eleştiri P3 Raporlar. Değişiklikler: açılır satırlar, en yenisi açık, başlık sırası h1 → h2 → h3 (axe heading-order 0). Kontrol listesi: SectionLabel bölümleri, Row listeleri. Düzeltme planı: seçilebilir Row (sorun ve elle adımlar satırın içinde), ActionBar, DecisionDialog (danger), sonuç ve atlananlar tek notify'da, hata pencerede; metinde kişi adı yok (yetkili hesaplar). Yetkili hesaplar FIX_PLAN_EMAILS (virgüllü) ortam değişkeninden, yoksa ya da boşsa bugünkü iki hesap (karar 5); .env.example'a eklendi. Row'a detail (kesilmeyen satır) ve ReportsScreen sekmeleri telefonda alt satıra sarılıyor. Ölçüm local-artifacts/olcum/H3-D13 (+break): taşma 0, axe 0. sloplint WARN F1: kontrol listesi açıklamasında düz kesme işareti (Takvim'den), projenin metin biçimiyle aynı, bilerek. Bulunan hata: Next'in derleyicisi JSX'te bir ifadeden sonra gelen ve &apos; ya da &quot; içeren metnin baştaki boşluğunu siliyordu (GMIMbölümünün); iki ekranda düz tırnağa çevrildi, repoda başka örnek yok. Changelog: Raporlar yenilendi: Değişiklikler listesi açılıp kapanır (en yenisi açık), kontrol listesi ve düzeltme planı Onaylar ekranı gibi satırlardan seçilir; düzeltme planını kimin görebileceği artık sunucu ayarından gelir ve ekranda kişi adı yazmaz. |
| D14 | 4457a98, 02fec87 | 124/1792 → 124/1799 | hat sonu (ana oturum) | K09 (bölüm seçimi), eleştiri dedektörü icon-tile-stack, #8 (tek ad). Giriş ekranında tek ad "İTÜ DF Ar.Gör Portalı", ikon kutusu ve kart yok, bölüm seçimi iki Row (kısa ad, tam ad); seçim adreste (?department=) ve çerezde (portal_department), sunucu ilk çizimde okur; eski gmim_selected_dept değeri hidrasyondan sonra bir kez çereze taşınır. Hidrasyon testi kasıtlı kırmayla doğrulandı (ilk çizimde localStorage okuyunca kırılıyor). next bölüm seçiminden geçer. Form: autocomplete username/current-password, name, required, hata alan altında. Ekran (oturumsuz): 4 adres × 390/1440, taşma 0, axe 0, konsol 0, 390'da en küçük hedef 44. impeccable detect URL 390/1440: []. gelen-akis --yol kapali: girişe next ile iniyor, bölüm satırından sonra kayda dönüyor (returnedToRecord true); ölçüm aracı yeni bölüm satırını izleyecek biçimde güncellendi. sloplint 1 WARN (F16 caret-color): genel tema globals.css'te, bu fazın dosyası değil, E1'e. Göster/gizle parola düğmesi yok (dışarıda). Ana oturum gözden geçirmesi: 2 bulgu kapandı (fc62055, testle): çerez e-posta bağlantısındaki bölümü eziyordu (sıra artık adres, next, çerez); Bölüm değiştir next'te bölüm varken ekranı değiştirmiyordu (bolum=sec iken next ve eski kayıt yok sayılıyor). Tarayıcıda: çerez DUIM + GMIM bağlantısı → GMIM formu; Bölüm değiştir → iki satır, çerez silindi; gelen-akis kapalı yol kayda dönüyor. Testler 124/1799 → 124/1802. |
| E1 | 4d61e17, 1635b30, ef5a9d4, ffc5106 | 129/1904 → 130/1913 | Sonnet: engelleyici yok; 1 orta (Onaylar'da geri dönen satırın sonraki çıkışta yine solması) ve 2 düşük (odak body'ye düşüyordu, hareket azaltma testinde öncelik denetimi yok) kapandı, testle | K20 kalan, eleştiri bölüm 6. Onaylar'da satır çıkışı sunucu yanıtından sonra 220 ms (azaltılmış harekette 150 ms solma), kardeşler boşluğu kapatıyor; çıkış bitince odak sayfa başlığına. transition-all 0 (src/components/ui yedi dosya adlandırılmış özelliğe). İmleç bölüm renginde (sloplint F16 kapandı). Durum etiketi rengi 150 ms. Ölçüm local-artifacts/olcum/E1 (21 rota × 2 rol × 2 genişlik) ve E1/break (108 ekran): taşma 0, axe 0. D7 odak çerçevesi yeniden çekildi, yok. E1-kalan: yardım ve parola pencereleri eski Dialog kabında (DecisionDialog arayüzü değişmeden taşınamıyor). |
| E2 | f13f037, e6e9cbf, cc36014, eaa57fc, d946ad6 | 130/1913 → 130/1919 | Sonnet: engelleyici yok; 2 orta (sınav yanıtında bölüm alanı için user eksi testi yoktu; sıkı kipte derin bağlantılı Peek odağı panel dışına kayabiliyordu) kapandı, testle ve kasıtlı kırmayla | K26 (toSorted), K27 (e-posta kaydında yalnız alıcı sayısı ve konu), K28 (turbopack.root; kök uyarısı yok), noImplicitAny açıldı (0 hata), reactStrictMode açıldı (yazan efektler tek tek tarandı: hepsi korumalı ya da idempotent). Hat 2 kalanları: takvim imkânsız tarihi reddediyor; Dekan diğer bölümün sınavında gözetmen listesinde sınavın bölümünü görüyor (bölüm alanı yalnız yöneticiye). Not: e-posta hata kaydı ham hata nesnesini yazıyor (E2 öncesi; nodemailer hatası alıcı taşıyabilir) → dışarıda. |
| Z | 3950b6c | 130/1919 → 130/1919 | belgeler; yeşil çizgi ve ölçüm kanıtı logbook'ta | Son koşu 280 satır (20 rota × 7 hesap × 2 genişlik): taşma 0, hedef ≥ 44; sınırı aşanlar: Gelen kutusu 6 yazı boyutu, /tasks ve /points/<kişi> etiket sayısı, /reddet not-found h1, sidebar.tsx geçiş kuralı (E4 adayı). gelen-akis iki yol geçti. Changelog tutarlı; yalnız 'sunucu' sözcüğü 2 kayıtta geçiyor. AGENTS.md tablosundaki ekran adları geçerli, öneri yok. |

---

## 7. Skill sırası (genel, AGENTS.md madde 7)

| Sıra | Skill | Ne zaman |
|---|---|---|
| 0 | `ambition` | plan, spec ya da alt ajan brifi yazmadan önce (Fatih'in genel kuralı): bu spec'in güncellenmesi, faz brifleri, D4u gibi yeni faz yazımı; tek satırlık düzeltme ve defter işinde gerekmez |
| 1 | `fable-mode` | her fazın başında |
| 2 | `mattpocock-skills:tdd` | her kod fazında, ilk testten önce |
| 3 | `mattpocock-skills:codebase-design` | yeni modül ya da dikiş (A2a, A3, A4, A5, B2a, C4a, C4b, C5a, C6, E3a) |
| 4 | `mattpocock-skills:domain-modeling` | terim kararı (A5 sıra, C4a durum ve rol, D4u geri alma) |
| 5 | `modern-web-guidance` | tarayıcı, CSS, form, erişilebilirlik, hız kararından önce (`npx -y modern-web-guidance@latest search "<2-5 kelime İngilizce>"` → `retrieve "<id>"`) |
| 6 | `ui-sdk` | klavye, odak, açılır pencere, menü, ızgara davranışından önce |
| 7 | `impeccable` | her arayüz fazında çizmeden önce |
| 8 | `emil-design-eng`, `animate`, `choreograph`, `ask-sonner` | durum, geçiş, bildirim işlerinde (faz tablolarında) |
| 9 | `break-ui` | D fazlarında ekran kontrolünde |
| 10 | `hallmark` | arayüz fazının detektör adımında (sloplint) |
| 11 | `review-animations` (Read ile), `find-animation-opportunities`, `animation-performance` | E1 |
| 12 | `mattpocock-skills:diagnosing-bugs` | test iki denemede yeşile dönmezse ya da ölçü geriler |
| 13 | `mattpocock-skills:code-review` | her fazın sonunda, ayrı Sonnet ajanı |

---

## 8. Dışarıda kalan

- **Koyu tema tasarımı:** DESIGN.md'de koyu token'lar eksik; C1 yalnız bugünkü düğmenin kırılmamasını ve ilk boyamada doğru temayı sağlar. En iyi sonuç: Linear koyu basamaklarından tam koyu palet ve iki genişlikte görüntü (bedel: bir tasarım fazı + tuval sayfası).
- **Bölge taşıma ve gerçek kullanıcı hız ölçümü:** karar 3; Vercel Speed Insights ya da `web-vitals` ile canlı ölçüm (bedel: bir paket ve panel; yeni bağımlılık kararı).
- **Şema gerektiren işler:** görev açıklamasına uzunluk sınırı (break-ui #5) ve ret gerekçesi alanı; ayrı migration ve repo sahibi onayı.
- **ui-sdk'ya geçiş:** karar 8 sonrası bağdaştırıcı değişimi; testler hazır.
- **768 ve 1024 px ara genişlikler:** ekran kontrolü yalnız 390 ve 1440; en iyi sonuç Z fazında 768 ve 1024 eklemek (bedel: koşu süresi iki katı).
- **Klavye ve ekran okuyucu derin testi:** birim testleri ve axe dışında elle VoiceOver denemesi yok (CURRENT.md açık kapısı).
- **Gerçek kullanıcı testi:** ADR-0006 madde 5 gereği yok.
- **Tuval görüntülerinin kaynağı:** geçici dizinde; F00 repoya almazsa yeniden üretmek tuval çalışma ortamı ister.

---

## Dış göz (Sonnet, 2026-12-01)

Bakılan: spec, kod, `bun run test` (48 dosya, 255 test, geçti), `bun run docs:check` (0 hata), `eslint` ile üç kuralı açma denemesi (3 hata). Skill adları, betik yolları (`.claude/skills/hallmark/scripts/sloplint.mjs`, `impeccable`, `review-animations/SKILL.md`), `docs/design/olcum/*.mjs`, `local-e2e-credentials.json` ve yedi e2e kimliği gerçek.

1. **Oturumsuz e-posta bağlantısı `next`'i kaybeder (A2).** Sorun: spec yönlendirmeyi sayfaya koyuyor, ama `src/app/(portal)/layout.tsx:9` oturum yoksa düz `redirect('/')` yapıyor. App Router'da layout ve sayfa paralel çizilir; hangi yönlendirme kazanır belli değil. Sayfa fonksiyonunu doğrudan çağıran birim testi yeşil kalır, gerçek akış kırılır. `gelen-akis.mjs` yalnız oturum açıkken ölçüyor; oturum 7 gün (`login/route.ts:8`), yani çoğu e-posta açılışı oturumsuz olabilir. Çözüm: `next` yönlendirmesini tek yere (layout, `headers()` ile yol) koy; Playwright'ta "oturumsuz `/tasks/<id>` → giriş → kayıt sayfası" adımı ekle.

2. **"Geri al" ertelemesi başarıyı sunucudan önce söylüyor (karar 11; D1, D2, D4).** Kabul isteği 5 sn bekler, bildirim "5 puan eklendi" der. Telefonda uygulama kapatılınca `pagehide` her zaman ateşlenmez; istek düşerse kişi kabul ettiğini sanır, puan yazılmaz. `gelen-akis.mjs --kabul` yalnız bildirim metnini bekliyor, sunucu durumuna bakmıyor. Çözüm: betik 6 sn sonra `/api/tasks`'tan durumu doğrulasın; testler `failed deferred accept restores the state and shows an error` ve `401 during flush redirects to login` içersin; onay (puan yazan) için erteleme yerine hemen gönderip ayrı geri alma seçeneği Fatih'e sorulsun.

3. **Yazan uçlar rol matrisinde yok (B2, A5, D4, D9, E3).** B2 yalnız GET uçlarını kilitliyor (satır 359). A5 `reset-period`, D4 toplu `approve-task`, D9 `remove-assistant` puan ve veri yazıyor; E3 bütün uçları (yazanlar dahil) yeniden sarıyor ve tek güvencesi GET matrisi. Çözüm: B2'ye yazma matrisi: `reset-period`, `approve-task`, `respond-task`, `remove-assistant`, `toggle-*`, `reset-password`, `categories`, `sync-workbook` için rol × bölüm × 401/403, E3'ten önce.

4. **Tasarım uyumu gözle ve boş veriyle ölçülüyor (madde 5 sorusu).** Staging `e2e-staging` "schema-only" dal (`docs/runbooks/staging-e2e.md`); tuval brif §4'teki 10 kişilik demo veriyle çizildi. Karşılaştırma boş ekranı dolu tuvalle kıyaslar. Piksel farkı yok; `code-review` ajanı kod okur, PNG açmaz. Çözüm: staging'e (yalnız staging) brif §4 verisini basan betik, ya da `src/test/fixtures.ts` ile ekranları çizen `/parcalar/ekran/<ad>` rotası; `pixelmatch` (gitignored araç dizininde) ile tuval PNG'sine karşı ekran başına fark oranı eşiği; review ajanına "PNG çiftini aç" zorunluluğu.

5. **`CLAUDE.md` yok (Z, satır 3).** `git ls-files` yalnız `AGENTS.md` gösteriyor; `cmp AGENTS.md CLAUDE.md` hata verir. Çözüm: Z'den `cmp` ve "ikisine de" ifadesini çıkar.

6. **Staging kanıtı zayıf (3.2 adım 3, değişmez 4).** "E2e girişi 200 dönerse staging" denmiş; bu veritabanını kanıtlamaz. `.env.local` başındaki "Staging (e2e-staging)" notu ve manifest `baseUrl` (`itudfportal-staging`) kullanılabilir. Çözüm: betik `.env.local` ilk satırında `e2e-staging` arar, boole yazar (adres yazmaz); yoksa dur.

7. **A2'nin veri kaynağı eksik.** `Task` modelinde yer ve saat yok (`schema.prisma:53-74`); "Nerede" sınavdan `linkedExamId(notes)` ile gelir, A2 `select` listesinde sınav birleşimi yok. D1 odak kartı da saat ve yer istiyor. `supervision.ts:59` gözetmenlikte `Task` yazıyor, yani spec'in "yazmıyorsa" şartı boş; `mailSupervisor(assistant, message)` (satır 88) görev kimliği almıyor, imza ve çağıranlar değişir. Çözüm: A2'ye "yer ve saat sınavdan, görünürlük: yalnız kendi görevi" ve imza değişikliğini yaz.

8. **"Küçük" fazların içinde büyük iş var.** C4 (13 parça, `format.ts`, durum tablosu, vitrin, ~25 test dosyası, 10 tuval dosyasından değer okuma), C5 (5 odak tuzaklı katman), D2 (API sonucu, bölünmüş panel rotası, iki ret akışı), D5 (471 satırlık dosya bölme + MonthGrid), B2 (≥ +70 test, `applyWhere`), E3 (~33 uç). Tek koşuda bitmezler. Çözüm: baştan C4a/C4b, D2a/D2b, E3 grupları ayrı faz; faz başına en çok ~12 değişen dosya sınırı.

9. **Sıra çakışmaları.** (a) B3 ön yüklemeyi `desktop-sidebar`/`mobile-bottom-nav`'a koyuyor, C2 bunları `NavItem`'a çeviriyor; korunduğunu sınayan test yok. Çözüm: C2'ye `NavItem prefetches on hover, focus and touchstart`. (b) C6 `EntityLink`'i `/points/<id>` ve `/calendar/exams/<id>`'ye çeviriyor, sayfalar D5/D7'de; arada 404. Çözüm: `record-links` sayfa gelene dek liste adresi döndürsün (A2'deki yöntem). (c) Lint kuralları E2'de, yani D kodu korumasız yazılıyor; denemede yalnız 3 hata çıktı. Çözüm: eslint kısmını A5'ten hemen sonra al.

10. **`next/font/google` Vitest'te çalışmaz.** `layout.tsx:2` Geist'i ondan alıyor; A1'in `layout.test.tsx` ve C1'in "Inter değişkeni" testi içe aktarmada kırılır. Çözüm: `src/test/setup.ts`'e `vi.mock('next/font/google')`; font doğrulamasını testle değil build çıktısıyla yap; `<html>` çizimi için yalnız `body` içeriğini sına.

11. **Sürüm geri dönüşü yok (bölüm 5 karar 1).** Birleştirme kararı için geri dönüş planı yazılmamış. Çözüm: birleştirmeden önce `git tag pre-tasarim`, her adım ayrı birleştirme, Vercel önizlemesinde `gelen-akis.mjs` koşusu.

**Soru 1, en iyi ekip ne yapardı?** Belirli veriyle (demo tohum) piksel düzeyi görsel regresyon, oturumsuz uçtan uca e-posta akışı ve geri dönüş etiketi. Spec üçünü de gözle ya da yalnız oturum açıkken ölçüyor (madde 1, 4, 11).

**Yürütülebilirlik:** F00, A1, A3, A4, B1, E2, Z tek koşuda biter. A2 ve B2 sınırda (madde 1, 3, 7, 8). C4, D2, D5, E3 bölünmeden bitmez. E4 çalışır; grup başına `build` ile uzun sürer, arka planda ve süre sınırıyla koşulmalı.

### Dış göz sonrası değişiklikler

1. **Oturumsuz bağlantı:** A2 ikiye bölündü. A2a'da `next` yönlendirmesi sayfadan alındı; `src/proxy.ts` (çerez yoksa `/?next=`) ve `(portal)/layout.tsx` (oturum geçersizse `x-portal-path` ile `/?next=`) tek yerde yapar. Testleri yazıldı: proxy, layout, giriş sonrası dönüş. `gelen-akis.mjs` artık iki yolu ölçüyor: `--yol acik` ve `--yol kapali` (girişe `next` ile iner, girişten sonra kayda döner). Bölüm 1 ölçü 8 güncellendi.
2. **"Geri al" ertelemesi:** kaldırıldı. Yeni değişmez 11: başarı yalnız sunucu onayından sonra söylenir; istek sürerken "Gönderiliyor". "Geri al" yalnız testli ters işlem varsa görünür; bugün hiçbirinde yok. Karar 11 yeniden yazıldı. Önerilen sunucu tarafı geri alma ayrı faz D4u (Opus) olarak eklendi; onay olmadan yapılmaz. D1, D2a, D4, C5a (`notify` varsayılanda düğmesiz) ve E1 (iyimser durum yok) buna göre değişti. `gelen-akis.mjs --kabul` durumu sunucudan doğrular (`serverStatusAfter`).
3. **Yazan uçlar:** B2 ikiye bölündü: B2a (GET) ve B2b (bütün POST/PUT/PATCH/DELETE uçları: rol × bölüm × 401/403, reddedilende yazma mock'u çağrılmamış). İkisi de A3'ten, dolayısıyla A5, D4, D9 ve E3a-E3d'den önce. Bölüm 1 ölçü 2 güncellendi.
4. **Görsel uyum ve boş veri:** F00'a staging demo verisi adımı eklendi (`seed-staging-demo.ts` önce dry-run; `--commit` yalnız boole staging kanıtı `true` ve betiğin kendi koruması geçtiyse). Ekran kontrolü her rol, 390×844 ve 1440×900 PNG ister. 3.2 (c)'ye görsel eksen eklendi: gözden geçiren PNG'leri Read ile açar, tuval PNG'siyle yan yana koyar, brif §9'a göre farkları listeler. Piksel farkı kullanılmadı (koordinatör kararı).
5. **`CLAUDE.md`:** Z'den `cmp` ve `CLAUDE.md` çıkarıldı (ADR-0005). AGENTS.md değişikliği yalnız öneri olarak bölüm 5'e yazılır.
6. **Staging kanıtı:** 3.2 adım 3, `.env.local` ilk satırındaki "e2e-staging" notunu ve e2e manifestinin `baseUrl`'ini karşılaştıran tek satırlık boole komutu oldu (adres ve sır yazdırmaz; 2026-12-01'de `true`). `false` ise dev sunucu açılmaz, staging'e yazılmaz.
7. **A2 veri kaynağı:** A2a'ya sınav birleşimi eklendi: görev `notes` `[SINAV] <examId>` işaretiyle (`examMarker`, `linkedExamId`, `supervision.ts`) sınava bağlanır; yanıta yalnız ders, tarih, saat, derslik girer. Sınav kimliğiyle gelen eski bildirim bağlantısı kişinin kendi gözetmenlik görevine çözülür. A2b'de `addSupervisor` görev kimliğini döndürür, `mailSupervisor(assistant, message, taskId)` e-postaya `/tasks/<taskId>` koyar; çağıranlar ve testleri yazıldı.
8. **Büyük fazlar bölündü:** A2 → A2a/A2b, B2 → B2a/B2b, C4 → C4a/C4b, C5 → C5a/C5b, D2 → D2a/D2b, D5 → D5a/D5b, E3 → E3a/E3b/E3c/E3d (uç listeleriyle). 4.0'a "faz başına en çok ~12 değişen kaynak dosya" sınırı eklendi; kalan iş "<FAZ>-kalan" olarak kaydedilir.
9. **Sıra çakışmaları:** (a) C2'ye `NavItem prefetches its route on hover, focus and touchstart` testi eklendi. (b) `record-links` kayıt sayfası gelene dek liste adresi döndürür; `exam` D5b'de, `person` D7'de, `announcement` D8'de çevrilir (C6 artık çevirmez). (c) Lint kuralları E2'den A6'ya (A5'ten hemen sonra) taşındı; E2 kalan denetimlerle sınırlandı.
10. **`next/font/google` Vitest'te:** 3.2 test kurallarına ve A1'e `src/test/setup.ts` mock'u eklendi; layout testleri yalnız `body` içeriğini sınar; yazı tipinin yüklendiği E2'de build çıktısıyla doğrulanır.
11. **Geri dönüş:** karar 1'e birleştirme öncesi `pre-tasarim-<adım>` etiketi, `--no-ff` tek merge commit'i, `git revert -m 1` ve Vercel "Instant Rollback", önizlemede `gelen-akis.mjs` iki yol koşusu eklendi.

Ayrıca: genel Skill sırası tablosunun başına `ambition` eklendi (Fatih'in genel kuralı). Karar 15 güncellendi (ret gerekçesi bugün `appendRejectionReason` ile `notes`'a yazılıyor; şema gerekmez); karar 16 eklendi (e-posta bağlantısında bölüm parametresi).
