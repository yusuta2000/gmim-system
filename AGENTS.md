# AGENTS.md — İTÜ DF Ar.Gör Portalı

İTÜ Denizcilik Fakültesi GMİM ve DUİM araştırma görevlilerinin görev, puan, sınav gözetmenliği, program ve duyurularını yöneten portal. Resmi olmayan, iş kolaylaştıran bir yan proje; süreç hafif tutulur (ADR-0003). Tek ajan rehberi bu dosyadır (ADR-0005). İletişim Türkçe ve kısa.

- Canlı: https://itudfportal.vercel.app · Staging: https://itudfportal-staging.vercel.app
- Repo: `github.com/yusuta2000/gmim-system` (sahibi yusuta2000; Fatih `avaarree-create` ile ortak çalışır; yayın/erişim sorunları sahibine iletilir)
- Stack: Next.js 16, React 19, TypeScript, Prisma 6, PostgreSQL (Neon), Vercel, Vitest, Bun.

## Çoğu talep kod gerektirmez

Dekan hocanın taleplerinin çoğu siteye **Temsilci** hesabıyla girip arayüzden yapılır. Kod yazmadan önce talebi bu tabloyla karşılaştır; buradaysa kullanıcıyı arayüze yönlendir.

| Talep | Arayüzde |
|---|---|
| Yeni araş. gör. ekle · pasife al / çıkar · şifre sıfırla | Personel |
| Görev atama / puan ekleme | Görevler → görev oluştur |
| Bekleyen görevleri onayla/reddet | Onaylar |
| Duyuru yap / müsaitlik sor | Duyurular |
| Sınav ekle + gözetmen ata | Takvim |
| Yeni barem (kategori) ekle | Puan Baremleri |
| Dönem başı puan sıfırla / taşı | Dönem Yönetimi |
| Excel'den toplu görev/puan aktar | Veri Aktarımı → "Ana takip dosyası ile tam senkron" (önizle → onayla) |
| Puanları/sıralamayı Excel indir | Puan Tablosu → indirme |

Kod gerekenler: mevcut baremi değiştirme/silme, düzensiz/tek seferlik veri aktarımı (`scripts/sync-gmim-from-excel.mjs`, varsayılan dry-run), arayüz metni/görünümü, yeni özellik, hata düzeltme, veritabanında toplu düzeltme.

## Bulmak

| Ne | Nerede |
|---|---|
| Sayfalar (rota başına) | `src/app/(portal)/<rota>/`; yönetim ekranları `management/` altında |
| Sunucu uçları | `src/app/api/<uç>/route.ts` (uç testleri aynı klasörde `*.test.ts`) |
| Özellik mantığı ve ekran bileşenleri | `src/features/<alan>/` (sunucu tarafı `server/`) |
| Kabuk, gezinme, tasarım sistemi, ui | `src/components/{app-shell,navigation,design-system,ui}/` |
| Oturum, parola, rol ve bölüm yetkisi | `src/lib/auth/`, `src/lib/authorization/` |
| Veritabanı yapısı · migration'lar | `prisma/schema.prisma` · `prisma/migrations/`, `prisma/migration-drafts/` |
| Bakım, içe aktarma, seed, doğrulama betikleri | `scripts/` |
| T3 Code'da Gemini'ye bilet koşusu verme (model, düzey, brif, sabah kapısı) | `docs/runbooks/t3-gemini-kosusu.md` |
| Belge haritası · tek güncel durum | `docs/INDEX.md` · `docs/status/CURRENT.md` |
| Kararlar · operasyonlar · oturum kanıtı | `docs/decisions/` · `docs/runbooks/` · `docs/logbook/YYYY/` |
| Mimari, görünürlük matrisi | `docs/architecture/` |
| Spec ve planlar (niyet; durum kanıtı değil) · eski belgeler | `docs/superpowers/` · `docs/archive/` |
| İstişare: karar öncesi çözümleme, `ambition` sözleşmesi, ölçüm (ADR-0030) | `docs/istisare/<tarih>-<konu>/` |
| Derin teknik ayrıntı, API listesi | `SISTEM_DOKUMANTASYONU.md` |
| Yöneticinin okuduğu değişiklik listesi | `src/features/reports/changelog.ts` |

`src/app/page.tsx` yalnız giriş noktasıdır; arayüz yukarıdaki klasörlerdedir.

## Roller ve kim neyi görür (ADR-0002)

Tek veritabanı, `department` alanı (`GMIM` / `DUIM`) ile ayrılır: GET uçları `?department=` ile filtreler, create uçları gövdede `department` alır. Roller: `user` = Ar.Gör; `admin` = Ar.Gör Temsilcisi; `baskan` = Bölüm Başkanı; `dekan` = fakülte geneli, iki bölümü de görür (tek dekan hesabı; DUİM'de "Dekan & Bölüm Bşk." görünür). "Yönetici" = admin/baskan/dekan.

- Takvim/sınavlar: Ar.Gör yalnız kendisinin görevli olduğu sınavları ve kendi durumunu görür; gözetmen adları, kabul/ret durumları yöneticide.
- Puan Tablosu: herkes aktif kişilerin adı, toplamı ve sırasını görür; Ar.Gör yalnız kendi kategori dökümünü. Başkalarının dökümü, pasif kişiler ve Excel indirme yöneticide.
- İletişim bilgisi (e-posta/telefon) yalnız yöneticide; Ar.Gör başkalarının yalnız adını görür.
- Görevler: Ar.Gör yalnız kendi görevlerini görür. Barem/puan ekleme `admin` ve üstü.
- `password` ve `passwordHash` hiçbir API yanıtında yer almaz.
- Kural API'de uygulanır (`select`/`where`); arayüzde gizlemek yetmez. Her yeni uç bu kurala göre yazılır ve `user` rolüyle negatif test alır. Ayrıntı: `docs/architecture/2026-11-30-gorunurluk-matrisi.md`.

## Çalışma ve yayın (ADR-0003)

İki kişi aynı `main` dalına push eder; yayın = `git push origin main`, Vercel canlıyı ve staging'i kendisi yayınlar.

1. İşe başlarken `git pull origin main`.
2. Değişiklik: en küçük, geri alınabilir adım; commit birimi, mesaj biçimi ve geri alma [`docs/runbooks/commit-birimi.md`](docs/runbooks/commit-birimi.md) (ADR-0048). Kod işinde önce isteği ya da hatayı gösteren test. Oturum biterken yarım iş commit'lenmiş olarak kendi dalında durur.
3. Push'tan hemen önce: `git pull origin main` → ilgili testler (`bun run test`) + `bun run build` → Fatih'in onayı → `git push origin main`. Push sonrası Vercel sonucuna GitHub commit durumundan bakılır.
4. Push reddedilirse (`non-fast-forward`): `git pull origin main`, çakışmayı çöz, yeniden push. Geçmiş her zaman korunur; `--force` kullanılmaz.
5. Büyük bir parçaya başlamadan repo sahibine tek satır haber verilir. Kullanıcılara ayrıca duyuru yapılmaz.
6. Birbirinin dosyasına dokunmayan işler ayrı oturumlarda paralel yürür; ana oturum koordine eder ve birleştirir.
7. Her spec ve oturum brifi bir **"Skill sırası"** bölümü taşır: hangi skill, hangi adımda, hangi sırayla; adım → skill eşlemesi [`docs/agents/skill-haritasi.md`](docs/agents/skill-haritasi.md) (ADR-0052). Listedeki her skill Skill aracıyla çağrılır; adının geçmesi çağrı sayılmaz.

## Yerel çalışma (staging verisiyle)

Yerel geliştirme staging veritabanına (`e2e-staging` Neon branch'i) bağlanır; production'a karşı yerel çalışılmaz.

- Bağlantı `.env.local` içinde (gitignored); test hesapları `local-e2e-credentials.json` içinde (gitignored). İçeriklerini terminale, sohbete veya belgeye yazdırma; kodla oku.
- Dev sunucusu: `bun run dev` (port 3000; `.claude/launch.json` içinde `gmim-dev`).
- Ekranları dolu görmek için sahte veri: `bun scripts/seed-staging-demo.ts` (dry-run), `--commit` ile yazar. Betik `.test` olmayan e-posta görürse durur.
- Hesap üretme/sıfırlama ve rol testleri: `docs/runbooks/staging-e2e.md`.

## Tasarım işi (ADR-0004)

`DESIGN.md` arayüz ve kullanım (UI + UX) için tek güncel kaynaktır; karar kaydı gerekçedir. Kural değişince ikisi aynı commit'te değişir. Ekran işi niyetini önce `DESIGN.md` "Kalıp kataloğu"nda bulur ve satırdaki parçayı kullanır; karşılığı yoksa iş durur, yeni kalıp karar kaydıyla girer (ADR-0033). Prototip `prototype` skill'iyle kurulur: tek soru, 2–3 yapıca farklı seçenek, gerçek ekranın üstünde `?variant=` ile; ekran kopyalanmaz.

Repo içi skill'ler `.claude/skills/` altındadır (gitignored, yalnız Fatih'in bilgisayarında; kaynak ve commit'ler `.claude/skills/KAYNAKLAR.md`); `21st-ui-reference` ve `21st-ui-review` git'te izlenir, araçları `npx -y @21st-dev/cli`, arama Fatih'in 21st girişini ister (ADR-0046). **Hangi adımda hangi skill: [`docs/agents/skill-haritasi.md`](docs/agents/skill-haritasi.md)** (ADR-0052); ekran dosyasına yazmadan önce oradaki kapı skill'lerinden biri çağrılır (yeni yüzey ve yeni görünüşte `impeccable`), Fatih'e ekran göstermeden önce `better-interface`. Tasarımın ana otoritesi `impeccable`; denetim `hallmark`; hareket için Emil Kowalski seti (`animate`, `choreograph`, `review-animations` …). Yeni ve yenilenen bileşenlerde `@ui-sdk/react` kademeli ve sabit sürümle kullanılır. React ve Next.js kodu yazarken ve incelerken `vercel-react-best-practices`, ortak tasarım sistemi parçasının API'sinde `vercel-composition-patterns` (ADR-0036). Tarayıcı özelliği, CSS, hız ve tarayıcı desteği kararlarında önce `modern-web-guidance`; bileşen davranışı (klavye, odak, açılır pencere) `ui-sdk`'dan. Linear görünüş ve kabukta örnektir (ADR-0006 madde 6): her ad/kayıt tıklanabilir, yalnız görme yetkisi olan veri gösterilir. Kayıt açılışında ve Takvim'de örnek değildir: kayıtlarımız birkaç satırlık, Takvim'in Linear'da karşılığı yok.

## Agent skills

Spec, bilet ve uygulama Matt Pocock skill'leriyle yürür. Zincir: `wayfinder` (karar haritası) → `/to-spec` → `/to-tickets` → `/implement-spec`. Bunları Fatih yazar; model çağıramaz.

**ambition ile zincir.** Fatih'in çağırdığı skill'in akışı yürür (zincirin skill'leri, `improve-ui`); çatışmada o geçer. `ambition` bu akışın içinde derinlik ve çıta aracıdır: anlaşma metni ve ek soru turu eklemez. Zincir dışında yeni plan, tahmin, ölçüm ya da öneri `ambition` ile başlar.

### Bilet takibi

Biletler `.scratch/<is>/issues/` altında yerel markdown dosyalarında, spec'ler git içinde `docs/specs/` altında. Bkz. `docs/agents/issue-tracker.md`.

### Bilet etiketleri

Beş varsayılan rol (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`), bilet dosyasının `Status:` satırında. Bkz. `docs/agents/triage-labels.md`.

### Alan belgeleri

Tek bağlam: `GLOSSARY.md` kökte, ADR'ler `docs/decisions/` altında. Yeni bir terim (alan kavramı ya da arayüz kalıbı) ortaya çıkınca oturum onu o anda `GLOSSARY.md`'ye ekler: Türkçe terim, tanım, `_Avoid_` ve sektördeki İngilizce adı (`_Sektör adı_`); düzenleme `domain-modeling` skill'iyle yapılır. Ayrıca `PRODUCT.md` ölçütleri ve `docs/design/urun-temeli/` okunur. Bkz. `docs/agents/domain.md`.

## Kim karar verir

| Ajan verir, ADR'ye yazar, tek satırla bildirir | Fatih verir |
|---|---|
| uygulama ayrıntısı, test, varsayılan, biçim | her commit ve push |
| onaylı planın sıradaki adımı | production'a veri yazma (dry-run sayıları gösterildikten sonra) |
| geri alınabilir teknik karar | silme, toplu değişiklik, puan sıfırlama |
| | veritabanı yapısı (migration'ı canlıya, Fatih'in onayı ve Neon geri dönüş noktasıyla ana oturum uygular; erişim verilene kadar repo sahibi; ADR-0044) |
| | yeni bağımlılık, servis ya da araç; görünürlük kuralları; bu dosya |

Kararlar verildiği anda `docs/decisions/` altına ADR olur; kayıtlı karar tekrar sorulmaz. **Her karar nedeniyle kaydedilir** ([ADR-0051](docs/decisions/ADR-0051-her-karar-nedeniyle-kaydedilir.md)): ADR'de her madde "Neden:" taşır ve elenen seçenek nedeniyle yazılır (`bun run docs:check` arar); istişare sözleşmesinde ve prototip turunda karar satırı karar + neden (Fatih'in sözü ya da kanıt) + elenen seçenektir. Öneri vermeden önce o konunun kararları nedenleriyle okunur ve öneri dayandığı kararı madde numarasıyla anar.

## Altın kurallar

1. **Bölüm sınırı.** GMİM talebinde yalnız `GMIM` verisi, DUİM talebinde yalnız `DUIM` verisi değişir.
2. **Önce dry-run.** Veri yazan her betik önce yazmadan çalışır; sayılar doğrulanır, sonra `--commit`.
3. **Sır yok.** Parola, hash, token, session, bağlantı adresi ve gerçek giriş bilgisi terminale, sohbete, belgeye, ekran görüntüsüne ve commit'e girmez; yeni sırlar `.env*` ya da Vercel secret yönetiminde kalır. Production veritabanı bilgisi repoda yoktur.
4. **Şema değişikliği ayrı adımdır.** `prisma/schema.prisma` değişikliği gözden geçirilmiş migration ister; `prisma migrate deploy` ayrı ve açık onaylı bir adımdır. Varsayılan iş, şemaya dokunmadan yapılır.
5. **Production'da test yok.** Test hesabı ve deneme verisi yalnız staging'de.
6. **Kırık build yayınlanmaz.** `bun run build` geçmeden push yok.
7. **Açtığını kapat.** Chrome, Playwright, remote-debugging pencereleri ve süreçleri iş bitince kapatılır.
8. **Kopuk geçiş yok (ADR-0029).** Kayıt kaynak ekranda açılır, menü değişmez; açılış biçimi ADR'nin tablosundan alınır. Geçiş ekleyen ya da değiştiren iş, gezinme yürüyüşüne satır ekler ve yürüyüşü geçirir (`docs/specs/2026-12-06-e3-5-gezinme-kurali.md`).

## Oturum

**Başta:** çok maddeli istekte işe başlamadan maddeler numaralı, madde başına bir satır Fatih'e geri okunur; madde sayısı mesajdaki istek sayısına eşittir. `docs/INDEX.md` ve `docs/status/CURRENT.md`; işle ilgili runbook; `CURRENT.md`'nin bağladığı logbook/ADR/spec. Sonra `git status`, dal, son commit'ler, upstream. İsteği tamamlanmış işlerle karşılaştır; doğrulanmış işi eski plandaki açık kutu yüzünden tekrarlama. Bilinmeyen untracked dosyaları koru.

**Sonda:** teslim git içinde tıklanabilir bir yoldadır (commit'li dosya ya da bağlantı); git dışı yerel yol yalnız ek olarak verilir.
1. Değişiklikle orantılı test/build/tarayıcı doğrulaması.
2. Kullanıcıya görünen her değişiklikte `src/features/reports/changelog.ts` dizisinin **en üstüne** kayıt: tarih, `major`/`minor`, eklenenler, "eskiden → şimdi" düzeltmeler, kullanım talimatı. Yöneticiler bunu Raporlar → Değişiklikler'de okur; günlük Türkçeyle, dosya adı ve teknik terim olmadan yaz.
3. Anlamlı oturumda `docs/logbook/YYYY/` altına append-only kayıt (`docs/logbook/TEMPLATE.md` başlıkları).
4. Güncel gerçek değiştiyse `docs/status/CURRENT.md`; belge eklendi/taşındıysa `docs/INDEX.md`.
5. `bun run docs:check` → 0 hata; stage'de sır ya da geçici dosya yok.
6. Fatih bu oturumda bir şeyi düzelttiyse `docs/status/duzeltme-defteri.md`'ye satır: ders → halka → kontrol (dosya yolu) ya da kabul edilen risk.
7. Kod incelemesi (`code-review`) standartlarını `docs/agents/code-review.md`'den alır: önce makine kapısı, ekran işinde tasarım uyumu ekseni.
