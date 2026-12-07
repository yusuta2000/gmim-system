# Portal yenileme — istişare ve plan (ambition Adım 2)

**Tarih:** 2026-11-30 · **Tür:** istişare (iş, Fatih "yap" deyince başlar) · **Durum:** onay bekliyor

**E3.6 değişiklik bildirimi (2026-12-07):** yeni düzene göre gözden geçirildi, şu değişti: tuval bağlayıcı değil; arayüz ve kullanım için tek güncel kaynak DESIGN.md, karar kaydı gerekçedir ([ADR-0031](../../decisions/ADR-0031-design-md-mutabakat-kararlari.md) madde 1). A3'ün DESIGN.md'si kalıp kataloğunu taşır; yeni biçim önce katalogda aranır, tasarım skill'leri yalnız karşılığı olmayanı seçer ([ADR-0033](../../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md), ADR-0027 daraldı). Onaylanan "yerinde önizleme" (B) katalogda Peek adlı istisnadır; liste ve kayıtta hedef kuyruk bölmesidir.

## 1. İstenen ve önerim

**İstenen:** repo + proje + site iyileştirmesi; bug'lar; görünüş, akış, motion, tasarım, UX/UI. Yerel veritabanı ile ekranları gezmek. CLAUDE.md/AGENTS.md düzeni. Repo-yerel tasarım skill'leri. "TS → React'e geçmeli mi?" sorusu. Grilling/DDD gerekir mi?

**Alanın en iyisi burada istenmeyen neyi yapardı:** yeniden tasarıma başlamadan **önce ölçerdi**. Her ekranın üç genişlikte ekran görüntüsü, erişilebilirlik taraması (axe), Lighthouse ve üç ana iş akışının tıklama sayısı = "önce" fotoğrafı. Sonra gerçek kullanıcıların (Begüm, Sinan) en çok yaptığı iş üzerinden öncelik koyardı; görsel cila en son gelir.

**Önerim:** 5 aşama, her biri ayrı commit/push ile canlıya çıkabilir:
- **A0 Zemin:** yerel PostgreSQL + sahte veri; CLAUDE.md/AGENTS.md ve CURRENT.md eskimiş satırları; repo artığı temizliği (liste onaylı).
- **A1 Ölçüm (önce fotoğrafı):** Playwright ile tüm rotalar × 375/768/1440 ekran görüntüsü, axe, Lighthouse; bug listesi.
- **A2 Bug'lar:** A1 listesinden, her biri test-önce.
- **A3 Tasarım yönü:** Impeccable `init` → PRODUCT.md + DESIGN.md; `critique`/`audit` ile sıralı bulgu; tek grilling oturumu (yön kararları).
- **A4 Uygulama:** token/tipografi/boşluk → ekran ekran cila → motion (framer-motion zaten kurulu, kullanılmıyor) → sonra ölçümü tekrarla.

### Ek 2 (Fatih onayı, 2026-11-30): bağlantılı içerik + yerinde önizleme, role göre

**Onaylanan yorum: A + B, Notion gibi.** (A) Ekrandaki her ad/kayıt tıklanabilir bağlantı (kişi, görev, sınav, duyuru, onay); (B) üzerine gelince/tıklayınca bulunduğun yerden çıkmadan önizleme (hover card / yan panel), "aç" ile tam sayfaya atlama. **Role göre:** yönetici (admin/baskan/dekan) ve Ar.Gör (user) farklı şey görür; önizleme ve bağlantı, kişinin görme yetkisi olan veriyi açar, olmayanı açmaz.

### Ek 3 (Fatih, 2026-11-30): görünürlük — "herkes herkesin işini görebiliyor"

Fatih'in "Park View" dediği ekran henüz netleşmedi. Koddan ilk bulgular (salt okuma):
- `GET /api/tasks`: user yalnız kendi görevini alır (`assistantId: user.id`) — doğru.
- `GET /api/points`: herkes herkesin adını + toplam puanını görür; kategori ayrıntısı yalnız yöneticiye — sıralama tasarım gereği mi, karar gerekli.
- `GET /api/exams`: **rol kontrolü yok**; her oturumlu kullanıcı bölümdeki tüm sınavları, gözetmen adlarını ve gözetmenlik görev durumlarını (kabul/ret) alır → Takvim'de herkes kimin reddettiğini görebilir.
- `GET /api/people`, `pending-duty`: yalnız yönetici — doğru.

**Fatih düzeltmesi (2026-11-30):**
- **Takvim/görevlendirme kuralı:** Ar.Gör yalnız **kendisiyle ilgili** sınav görevlendirmelerini görür. Başka kişilerin görevlendirmelerini (kim atanmış, kim kabul/ret etmiş) yalnız **Ar.Gör temsilcileri (admin) ve yöneticiler (baskan/dekan)** görür. Bugün herkes görüyor → hata. ("Görevler ekranı doğru" yorumum eksikti: görev listesi kişiye özel ama Takvim aynı bilgiyi herkese açıyor.)
- **Puan Tablosu:** bir kısmı herkese açık, bir kısmı yalnız yöneticiye. Hangi sütun/alanın hangi tarafta olacağı A1.0 matrisinde Fatih'le satır satır kararlaştırılacak.
- **CLAUDE.md/AGENTS.md eksikliği:** rol-görünürlük kuralları ve güncel arayüz yapısı rehberde yok (hâlâ "arayüz tek dosya `page.tsx`" diyor); ajanlar bu yüzden rol farkını gözden kaçırıyor. A0.4'te rehbere "Kim neyi görür" bölümü eklenecek, kaynak A1.0 matrisi.

**Yeni adım A1.0 (yeniden tasarımdan önce):** rol × ekran × veri **görünürlük matrisi** (4 rol × 9 ekran × 40+ uç). Her hücre: ne görünüyor / ne görünmeli / karar. Kaynak: API `select`+`where`, ekran bileşenleri, staging'de 4 rolle gerçek istek. Hakem: her uç için rol testi (vitest), `user` ile başka kişinin verisini isteyen negatif testler.

### Ek (Fatih, 2026-11-30): ulaşılabilirlik — YORUM DOĞRULANMADI (Ek 2 ile çözüldü)

> Fatih: aşağıdaki "komut paleti / tık sayısı" yorumu onun kastettiği değil ("zaten 2–5 tıkla ulaşıyoruz"). Notion örneği: "direkt buradan tak diye orayı görebiliyorsun veya tıklayınca direkt o sayfaya atlayabiliyorsun"; "motion benzeri" bir katman. Aday yorumlar: (A) bağlantılı içerik + önizleme (hover/peek), (B) yerinde görme/yapma (inline aç/onayla), (C) bağlam koruma. Fatih'in somut örneğiyle netleşecek; o zamana kadar aşağıdaki maddeler taslak.

Eski taslak yorum: "aradığına kaç adımda varırsın"

Erişilebilirlik yalnız sayfa içi (kontrast, etiket) değil; **gezinme mesafesi**. Bugün bir kayda ulaşmak için geri-geri-ileri 5–7 adım gerekebiliyor. Hedef Notion/Linear/Raycast gibi:
- **Komut paleti (⌘K / Ctrl+K):** kişi, görev, sınav, duyuru, ekran adı yaz → doğrudan aç. `cmdk` paketi ve `components/ui/command.tsx` zaten kurulu, hiçbir yerde kullanılmıyor.
- **Derin bağlantı:** her kayıt (görev, sınav, kişi, onay) kendi adresiyle açılır; bildirimden, paletten, tablodan tek tıkla.
- **Bağlam içinde önizleme:** listeden çıkmadan yan panelde (sheet) ayrıntı; kapatınca aynı yere dönülür.
- **Son ziyaret edilenler + kısayollar** palette üstte.
- **Ölçü:** A1'de 10 sık hedef için "ana sayfadan kaç tık" tablosu; hedef her biri ≤2 tık veya ⌘K + yazı + Enter.

## 2. Tür

**Derinlik** (ana): iş çok iyi yapılsın; ölçülebilir önce/sonra.
**Menzil** (ikincil): gemi bakımındaki "durum tespiti → iş listesi → tersane → sörvey" düzeni yeniden tasarıma birebir uyar. Ayrıca usability testing (kullanıcı araştırması) aracı.
**Yükseklik:** uymaz; sonuç tek seferlik iyileştirme, kalıcı otomasyon değil. İstisna: A1 ölçüm betiği kalıcı kalır, her büyük değişiklikte tekrar koşar.

## 3. Çıta

- **Linear** (iş takip): yoğun bilgi, sakin görünüm, klavye öncelikli, ölçülü motion.
- **GitHub Primer / Vercel dashboard:** tablo + durum rozeti + onay akışı olan yönetim ekranlarında erişilebilirlik ve tutarlılık standardı.
- **Bizim çıtayı aştığımız yer:** alana özel akış. Gözetmenlik atama → kabul → puan zinciri ve "kim ne kadar puan aldı" görünürlüğü tek bakışta. Linear bunu bilmez.

## 4. Ekip ve gerilim

- **Ürün tasarımcısı:** heuristic evaluation (Nielsen 10), akış haritası, boş/hata durumları.
- **Ön yüz mühendisi:** bileşen tutarlılığı, bundle, Core Web Vitals, kullanılmayan 25+ shadcn bileşeni.
- **Erişilebilirlik denetçisi:** axe, klavye, odak, kontrast (CURRENT.md açık kapısı).
- **Operasyon/veri sorumlusu:** canlı veri, iki kişilik `main`, bölüm izolasyonu.

**Gerilimler:** tasarımcı "motion ve görsel kimlik" ister; erişilebilirlik "reduced-motion ve kontrast" der; operasyon "her push canlı, küçük adım" der. Çözüm: motion yalnız durum değişimini anlatır (onay, ekleme, silme), süs değil; her aşama ayrı commit.

**Hasımın sorusu — "Başarısız oldu. Neden?"**
1. Güzelleştirdik ama Begüm/Sinan'ın işi yavaşladı (yeni yerleşim alışkanlığı bozdu).
2. Büyük yeniden tasarım tek seferde push edildi, bir akış kırıldı, canlı veride hata.
3. Arkadaşın (yusuta2000) aynı dosyalarda çalıştı, conflict cehennemi.
4. 12 skill kuruldu, her biri farklı estetik dayattı, tutarsız sonuç.
Önlemler: önce/sonra ölçüm + gerçek kullanıcıya 3 görevlik deneme; aşama başına commit; çalışmaya başlamadan arkadaşa "UI'ye bakıyorum" mesajı; tasarım otoritesi tek skill (Impeccable), diğerleri yardımcı.

## 5. Ham madde, yöntem, alet

**Doğrulanan iddialar:**
- **Proje zaten React.** `package.json`: `next ^16.2.6`, `react ^19.0.0`, TypeScript. TypeScript bir dil, React bir arayüz kütüphanesi; birbirinin alternatifi değil. Geçiş gerekmez. (Kanıt: package.json dependencies.)
- **CLAUDE.md eskimiş:** "Arayüz tek dosya: `src/app/page.tsx`" diyor; dosya 10 satır, arayüz `src/app/(portal)/*` + `src/features/*` + `src/components/*` altında. CURRENT.md "son commit `118414d`" diyor; HEAD `0962ea1` (reports commit'leri sonra geldi). `cmp CLAUDE.md AGENTS.md` → aynı.
- **Yerel ortam:** `.env` yok, `psql` yok, Docker yok, Homebrew var. `.claude/` tamamen `.gitignore`'da → repo-yerel skill'ler otomatik olarak yalnız bu bilgisayarda kalır, arkadaşa gitmez.
- **Motion:** `framer-motion ^12` kurulu, `src` içinde hiçbir dosya import etmiyor.
- **Bileşen:** `src/components/ui` 47 dosya; kullanılan ~22.

**Repo artığı adayları (silme önerisi, onaysız dokunulmaz):** `.zscripts/` (Z.ai şablon kalıntısı), `Caddyfile`, `examples/websocket`, boş `mini-services/`, `z-ai-web-dev-sdk` bağımlılığı (kullanım kontrol edilecek), paket adı `nextjs_tailwind_shadcn_ts`, `scripts/generate-guide.js` + `.cjs` ikilisi, Python import betikleri, kullanılmayan shadcn bileşenleri.

**Güvenlik bulgusu:** `scripts/seed.ts` gerçek ad, İTÜ e-postası ve **telefon numaraları** içeriyor; repo public. Yerel seed için ayrı **sahte** veri dosyası yazılmalı; mevcut dosyanın temizlenmesi + git geçmişi ayrı karar (çerçeve dışı satırında).

**Skill değerlendirmesi (GitHub API, 2026-11-30):**

| Repo | Ne | Bu proje için | Karar önerisi |
|---|---|---|---|
| pbakaus/impeccable (119k★) | Tasarım sözlüğü; `critique`, `audit`, `polish`, slop dedektörü; mevcut arayüzde en güçlü | Çok uygun | **Kur (ana otorite)** |
| Nutlope/hallmark (63k★) | Anti-slop, tema kataloğu, gerçek tarayıcıda lint | Kısmen; açılış sayfası odaklı | Kur, yalnız audit için |
| Leonxlnx/taste-skill (123k★) | Art direction, referans görsel | Kısmen | İkinci tercih; Hallmark ile çakışır, birini seç |
| vercel-labs/ui (8k★, beta) | Klavye/odak/popup davranış kütüphanesi `@ui-sdk/react` + `ui-sdk` agent skill'i | Radix ile örtüşür | **Fatih kararı (2026-11-30): kullanılacak.** Kademeli: yeni ve yenilenen bileşenlerde; Radix'i tek seferde sökmek yok. Beta → sürüm sabitlenir. |
| DavidHDev/react-bits (53k★) | Animasyonlu React bileşenleri | Seçici: sayılar, liste geçişleri | Kopyala-yapıştır, bağımlılık değil |
| oil-oil/oil-motion | Scroll/mouse animasyonu | Pazarlama sitesi için | Düşük; yalnız giriş ekranı |
| VoltAgent/awesome-design-md (130k★) | 84 gerçek sitenin DESIGN.md çözümlemesi (renk, token, kural); linear.app, notion, vercel, raycast, airtable, cal dahil | Yön seçimi için referans | Kurma; A3'te 3–4 adayı (linear.app, notion, raycast, vercel) yan yana karşılaştır, bizim DESIGN.md'ye ilham |
| juliobsz/skills (awwwards/jury) | Ödüllük pazarlama sitesi | Yönetim paneli değil | Kurma |
| cth9191/site-clone | URL'den birebir kopya | Gerek yok | Kurma |
| cth9191/animate, blender-to-web, apekshik/anymachine, Nyxera0x/blueprint | Canvas video, 3D | İlgisiz | Kurma |

**Zaten kurulu ve işe yarayan:** `frontend-design`, `ui-ux-pro-max`, `playwright` eklentileri; `mattpocock-skills:grilling`, `domain-modeling`, `diagnosing-bugs`, `tdd`, `prototype`; `fable-mode`. "Metacog" adlı skill bulunamadı (`~/.claude/skills`, plugin cache taraması); büyük ihtimalle `fable-mode` + mattpocock ailesi kastediliyor.

**Grilling / DDD:** Alan zaten belgeli (SISTEM_DOKUMANTASYONU Bölüm 14, CURRENT.md). Tam DDD gereksiz. Hafif `domain-modeling` ile **GLOSSARY.md** (barem, gözetmenlik, telafi, dönem, temsilci…) arayüz metinlerini tutarlı yapar → A3'e dahil. Grilling tek oturum: A3'te tasarım yönü kararları için.

## 6. Yeni bilgi hipotezi (tahmin)

- A1 ölçümünde en çok bug **boş/hata durumları ve mobil diyaloglarda** çıkacak, ana akışlarda değil. Tahmin: 8–15 bulgu, ≤3'ü işlevsel bug.
- En büyük UX kazancı görsel değil **Görevler/Onaylar akışında tıklama azaltma** olacak.
- axe ilk taramada ≥10 ihlal (çoğu kontrast + etiket).

## 7. Tasarım (adımlar)

| # | Adım | Bitti ölçütü / alet çıktısı |
|---|---|---|
| A0.1–2 | ~~Yerel PostgreSQL~~ → **staging (e2e-staging) kullanıldı** (2026-11-30): `.env.local`, salt-okunur doğrulama (7/7 `.test` hesap, 1 görev), sıfırlama yerine yalnız 7 hesabın şifresi güncellendi | **Bitti:** 7 hesap yerelde `POST /api/login` → 200 |
| A0.3 | Staging'e sahte demo veri (kişi, görev, sınav, duyuru; `.test` e-postalar) — staging şu an neredeyse boş | Her ekran dolu görünür; 4 rolle ekran görüntüsü |
| A0.4 | CLAUDE.md=AGENTS.md eskimiş satırlar; CURRENT.md commit; INDEX | `cmp` aynı; `bun run docs:check` 0 hata |
| A0.5 | Repo artığı silme (onaylı liste) | `bun run build` + `test` geçer |
| A1 | `scripts/ui-baseline.ts` (Playwright): rotalar × 3 genişlik × 4 rol; axe; Lighthouse | `docs/ux/baseline-2026-12/` görüntü + rapor; bug listesi |
| A2 | Bug'lar, her biri önce test | vitest kırmızı→yeşil; push sonrası Vercel "completed" |
| A3 | Impeccable `init` → PRODUCT.md, DESIGN.md; `critique`+`audit`; GLOSSARY.md; tek grilling | Sıralı bulgu listesi; DESIGN.md token tablosu |
| A4 | Token/tipografi → ekran ekran → motion (reduced-motion saygılı) | A1 betiği tekrar: axe ihlali ↓, Lighthouse ↑, görsel diff |

### Çalışma sırası (Fatih "bismillah", 2026-11-30)

| Sıra | İş | Durum |
|---|---|---|
| 1 | Staging bağlantısı + 7 test hesabı | **Bitti** |
| 2 | Skill'ler repo içine: impeccable, hallmark, ui-sdk (`.claude/skills/`, gitignored, kaynak/commit `.claude/skills/KAYNAKLAR.md`) | **Bitti** (yeni oturumda yüklenmesi doğrulanacak) |
| 2b | Emil Kowalski skill'leri (emil-design-eng, find-animation-opportunities, animate, review-animations, choreograph, ask-sonner, break-ui, animation-performance) | **Bitti**; 2026-11-30 oturumunda yüklendiği görüldü |
| 3 | Staging'e sahte demo veri: `scripts/seed-staging-demo.ts` (dry-run varsayılan, `.test` dışı e-posta varsa durur) | **Bitti**: 14 demo kişi, 118 görev, 4 sınav, 9 gözetmen, 3 duyuru |
| 4 | Ajan rehberi: Claude Code yalnız-AGENTS.md projede AGENTS.md'yi kendiliğinden yüklüyor (Tersane'de `claude -p` ile kanıtlandı) → öneri: AGENTS.md tek kaynak, CLAUDE.md kaldırılır (onay + `validate-project-docs` eşitlik kuralı + arkadaşa haber). İçerik: güncel yapı, "Kim neyi görür", skill'ler, staging | Karar bekliyor |
| 5 | Görünürlük + güvenlik düzeltmeleri, test-önce: [`görünürlük matrisi`](../../architecture/2026-11-30-gorunurluk-matrisi.md) ihlal 1–5 (assistants, exams/Takvim, parola sütunları, pending-duty bölüm, kategoriler) → ilk push; arkadaşa önceden haber | **Öncelik yükseldi** (canlıda sızıntı) |
| 6 | Ölçüm: 4 rol × 3 genişlik ekran görüntüsü, axe, Lighthouse (A1) | |
| 7 | Bug'lar (A2) | |
| 8 | Tasarım yönü: impeccable init → PRODUCT.md/DESIGN.md, critique/audit; awesome-design-md'den linear.app/notion/raycast/vercel karşılaştırması; tek grilling (A3) | |
| 9 | Uygulama: token/tipografi → ekranlar → Notion tarzı bağlantı + önizleme (rol bazlı, ui-sdk) → motion; ölçümü tekrarla (A4) | |
| 10 | Repo artığı temizliği — liste gösterilip onayla (A0.5) | Uygun anda |

**Araçlar:** Codex CLI (`codex-cli 0.172.0`, kurulu) ikinci göz incelemesi ve bağımsız küçük işler için; Fatih'in "Canvas" dediği tuval → adım 8'de tasarım taslakları (Design artifact tuvali). Canva bağlayıcısı bu oturumda yok.

**Çalışma düzeni:** ana iş bu oturumda, sırayla. Her mantıklı parça: `git pull` → değişiklik → test + `next build` → onay → commit/push → GitHub'da Vercel durumu → changelog kaydı. Veritabanı yapısı değişmez (canlı migration arkadaşta). Oturum sonunda logbook.

## 8. Ölçü

- **Tahmin (sonuçtan önce):** bkz. Bölüm 6.
- **Hedef (çıtanın ötesi):** axe kritik/ciddi ihlal 0; Lighthouse erişilebilirlik ≥95, performans ≥90 (mobil); 3 ana akışta tıklama ≥%25 az; 320–1440 px yatay taşma 0.
- **Dış hakem:** axe + Lighthouse + Playwright görsel diff (makine); Begüm ve Sinan'a 3 görevlik deneme (insan); vitest + `next build`.

## 9. Önerdiğim kararlar (Fatih'e ayrılmış)

1. **Başlangıç:** A0 (yerel DB + belge düzeni) hemen; A1 ölçüm ardından. → öneri: evet.
2. **Ana tasarım skill'i:** Impeccable; yardımcı Hallmark (yalnız audit). Taste-skill, awwwards, 3D/canvas olanlar kurulmaz. → **Fatih onayladı (2026-11-30):** Impeccable + Hallmark repo içine; Taste Hallmark varken fazlalık.
3. **Skill yeri:** `.claude/skills/` (repo-yerel, gitignored → arkadaşa gitmez). → öneri: evet.
4. **React'e geçiş:** yok (zaten React). → öneri: kapat.
5. **Repo artığı silme:** A0.5'te liste gösterilip onayla. → öneri: evet.
6. **Arkadaşa haber:** büyük UI işine başlamadan "UI yenilemesine başlıyorum" mesajı. → öneri: Fatih atar.

## 10. Çerçeve dışı

- `scripts/seed.ts` içindeki gerçek telefon/e-posta: dosya temizliği + git geçmişi temizliği (force push gerektirir, CLAUDE.md'de yasak → arkadaşla ortak karar).
- Neon credential rotation, rate limiting, İTÜ Junk mail sorunu (CURRENT.md açık kapıları).
- Temsilcinin kendi görevini onaylaması kural kararı.
- `SISTEM_DOKUMANTASYONU.md` Bölüm 10 güncellemesi.
