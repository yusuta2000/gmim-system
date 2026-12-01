# Spec: Telefon ve masaüstü, her biri kendi kuralıyla

Tarih: 2026-12-01 · Durum: dış göz denetimi işlendi (§10); uygulamaya hazır · Kanıt: [`docs/design/2026-12-01-telefon-masaustu-denetimi.md`](../../design/2026-12-01-telefon-masaustu-denetimi.md) (kod taraması T01–T18, ekran ölçümü M1–M16, yeni bulgular T19–T25)

**Hizmet ettiği sonuç:** telefonda ve masaüstünde her iş, o cihazın alışılmış yolundan bulunur ve yapılır; kimse çıkışı, kaydet düğmesini ya da yardımı aramak zorunda kalmaz.
**Ölçü:** denetimin başarısız ve karma ölçümleri aynı, repoda duran bir betikle yeniden koşulur ve eşiği geçer; iPhone simülatöründe klavye, yakınlaşma ve güvenli alan denetimi geçer.
**Bu çıktıyla verilecek karar:** yok; kararlar kayıtlı (ADR-0006) ya da ajan kararı (§8).

## 1. İlke

Telefon ve masaüstü aynı ekranın küçüğü-büyüğü değildir (Fatih, 2026-12-01). Kural kaynağı: Apple HIG, Material 3, WCAG 2.2.
- **Telefon:** başparmakla, alttan; birincil eylem her zaman görünür; klavye içeriği örtmez; dokunma hedefi ≥44 px; odaklanınca sayfa kendiliğinden yakınlaşmaz (yazı ≥16 px).
- **Masaüstü (fare):** yoğun, klavyeyle gezilir, önizleme yan panelde; hedefler 32–36 px kalabilir (ADR-0006 madde 7).
- **Dokunmatik büyük ekran (iPad, dokunmatik dizüstü):** masaüstü yerleşimi, dokunma boyutları. Boyut kararı genişliğe (`lg:`) değil, herhangi bir dokunmatik imleç olup olmadığına (`any-pointer-coarse`) bağlanır. Gezinme biçimi (önizleme mi sayfa mı) mevcut `useDesktopPointer` kuralında kalır. Tailwind 4.1.18'de `pointer-fine`, `pointer-coarse`, `any-pointer-coarse` yerleşik (Codex doğruladı).

## 2. Kapsam

| Paket | Bulgular | Özet |
|---|---|---|
| **P2 Alttan açılan sayfa ve kabuk altyapısı** | T03, T04, T07, T09, T14, T22, T24, T25 | Klavye hesabı, sabit eylem bölümü, kapatma düğmesi, kısa ekranda çubuklar, güvenli alan, uzun düğme etiketi, bildirimin örtmesi; ortak pencere gövdesi (isteğe bağlı alt bölüm) |
| **P1 Hesap ve yardım** | T01, T02, T18 | Telefonda avatar, masaüstü menüsüyle aynı öğeleri alttan açılan sayfada açar; "Bu sayfada yardım" telefonda; eski ortalanmış pencere taşmaz |
| **P3 Dokunma boyutları ve girdiler** | T05, T06, T15, T16, T19, C2, C3, K20 (tarih filtresi görünür etiketi) | Dokunmatikte 44 px, girdilerde 16 px, girdi ipuçları, Onaylar'da "puan" birimi, Görevler tarih filtresinde görünür Başlangıç/Bitiş |
| **P4 Masaüstü düzeni** | T20, T23 | 1024–1279 px'te önizleme açıkken liste daralmaz; Görevler kaydı kapanınca odak açan satıra döner |

Dışarıda (gerekçe ve bedel):
- **T08 Android geri hareketiyle alttan sayfayı kapatma:** Next.js yönlendiricisi, `router.replace` ile yazılan filtreler, kapanışı engelleyen bekleyen istekler ve Sınav düzenle → Barem geçişiyle çakışır; doğru kurulumu işaretli geçmiş girdisi ve `popstate` eşleşmesi ister, ve Chromium `history.back()` gerçek geri hareketini sınamaz. Bedel: ücretsiz Android Studio emülatörü ile ayrı iş. Bu işte açık sayfada geri hareketi bugünkü gibi davranır.
- **T21 sınav formu 207 px:** ölçümde kesilme yok; ertelendi.
- **T10 yönetici sekmeleri:** ADR-0006 madde 7 ile kayıtlı (Gelen, Görevler, Onaylar, Puanlar, Diğer); değişmez.
- T11 kesilen başlık, T12 masaüstü kısayolları, T13 CLS (0,022 < 0,1), T17 geniş ekran boşluğu: değişiklik yok.

Şema, sunucu, yetki değişmez. Yeni bağımlılık yok.

## 3. Davranış

### P2 Alttan açılan sayfa ve kabuk altyapısı
- **Klavye (T03, T22):** tek kanca, kabukta bir kez. `visualViewport` `resize` ve `scroll` olaylarında ve odak değişiminde görünür alanın alt sınırını (`offsetTop + height`) hesaplar ve sabit yüzeylerin konumunu buna göre CSS değişkenine yazar; tahmini sabit eşik kullanılmaz. Android'de `interactiveWidget: resizes-content` düzeni zaten küçülttüğü için aynı yükseklik ikinci kez düşülmez (`visualViewport.height` ile `innerHeight` farkına bakılır). Klavye açıkken alt sekme çubuğu gizlenir ve kayıt alt eylem çubuğunun sekme payı sıfırlanır. Kapsadığı yüzeyler: `DecisionDialog`, kayıt alt eylem çubuğu (`record-container.tsx`), telefonda kayıt sayfası olarak açılan Reddet (`task-reject-page.tsx`).
- **Ortak pencere gövdesi (T04 ve P1 için):** `DecisionDialog` telefonda üç bölümlü: başlık sabit, içerik ayrı kayar, alt bölüm sabit (güvenli alan dolgulu). Alt bölüm **isteğe bağlı** olur (yardım gibi eylemsiz içerik ve kendi gönder düğmesini çizen şifre formu için). Mevcut görev, sınav ve diğer formlarda Enter ile gönderme, gönderme sırasında kapanmama ve kapanınca odak dönüşü değişmez (mevcut testler + yeni test).
- **Kapatma (T07):** bildirim sayfası başlık satırında görünür "Kapat" (≥44 px). Sürüklenmeyen çizili tutamaç kaldırılır.
- **Kısa ekran (T09):** telefon ve `max-height: 500px` iken üst çubuk sayfayla kayar (`app-shell.tsx`); kayıt sayfasında yalnız bir sabit alt yüzey kalır (alt sekme çubuğu gizlenir, kayıt eylem çubuğu kalır). M4 hesabı güvenli alanı da katar.
- **Güvenli alan (T14):** `viewport-fit=cover`; üst çubuk, alt çubuk, alttan sayfa, ana içerik ve giriş ekranı dört kenarda `env(safe-area-inset-*)` dolgusu alır.
- **Uzun düğme etiketi (T24):** eylem çubuğunda metin sığmazsa düğmeler alt alta dizilir (birincil üstte); metin kesilmez.
- **Bildirim (T25):** bildirimleri çizen `NoticeHost` (`notice.tsx`) konumu, açık bir alttan sayfa varken üste alınır; dikey ve yatayda bildirimle sayfanın başlığı, alanları ve eylemleri arasında kesişim 0 px (ölçülür).
- **Kayıt kapsayıcı boyutları:** `record-container.tsx` geri bağlantısı ve düğmeleri dokunmatikte ≥44 px.

### P1 Hesap ve yardım
- Telefonda avatar düğmesi alttan sayfa açar. Başlık: ad ve rol. Satırlar (≥48 px, bu sırayla): Hesap (sayfaya gider), Şifre değiştir, Koyu/Açık temaya geç, Bu sayfada yardım (yalnız sayfanın yardımı varsa), ayırıcı, **Çıkış yap**. Öğe listesi bir kez tanımlanır; masaüstü menüsü ve telefon sayfası onu çizer.
- Şifre değiştir ve Bu sayfada yardım telefonda P2'nin ortak gövdesiyle (alt bölümsüz) açılır; masaüstünde mevcut pencere `max-h-[calc(100dvh-3rem)] overflow-y-auto` alır (T18). Menüden pencereye geçişte odak pencereye, kapanınca avatar düğmesine döner.
- Avatar ve masaüstü hesap düğmesi dokunmatikte ≥44 px (`portal-toolbar.tsx:117`).
- Hesap sayfasında yardım listesinde kişinin geldiği sayfanın yardımı en üstte ve açık (T02).
- Ölçüt: M1 — telefonda avatar → "Çıkış yap" 2 dokunuş, kaydırma 0, 320×568'de de.

### P3 Dokunma boyutları ve girdiler
- Boyut küçültmeleri (`lg:size-9`, `lg:h-9`, `lg:min-h-8`, `min-h-8`, `h-6` …) dokunmatik imleç varken uygulanmaz: varsayılan ≥44 px, küçültme `any-pointer-coarse` yokken. Liste: denetim T06, T19, C3 dosya:satırları; ayrıca `src/components/design-system/{point-row,focus-card,month-grid}.tsx`, `src/components/entity/entity-records.tsx`, `src/features/management/{periods,categories}`. Ölçüt: M2 1180 dokunmatikte 44 px altı öğe 0 (odakta görünen "Ana içeriğe geç" hariç).
- Girdilerde yazı dokunmatik imleç varken 16 px (T05): `Input`, `Textarea`, Onaylar puan girdisi, Takvim'in yerel tarih/saat alanları (`exam-form.tsx` `controlClass`). Fare ile 14 px kalabilir.
- Onaylar puan kutusu telefonda birimini gösterir (T16).
- Girdi ipuçları (T15, C2): ad soyad `autoCapitalize="words"`, ders kodu `autoCapitalize="characters"`, onay sözcüğü `autoCapitalize="characters" autoCorrect="off" spellCheck={false}`, başlık alanlarında `enterKeyHint`, çalışma süresi `autoComplete="off"`.
- Görevler tarih filtresinde görünür "Başlangıç" / "Bitiş" etiketleri (K20; bugün yalnız `aria-label`/`title`, `tasks-screen.tsx:249-250`).

### P4 Masaüstü düzeni
- 1024–1279 px'te önizleme açıkken ana sütun daralmaz; panel listenin üzerine biner (gölgeli); ≥1280 bugünkü yan yana düzen kalır. Önizleme dolgusu `globals.css`'te (P2'den sonra P4 sahiplenir). Ölçüt: M8 1024'te kesilen öğe 0.
- Görevler'de mevcut masaüstü görev rotası (silme eylemiyle) korunur; kayıt kapanınca odak, görev kimliğiyle bulunan açan satıra döner (T23).

## 4. Kabul ölçütleri

1. **Repoda duran ölçüm betiği:** `local-artifacts/olcum-araclari/` altındaki telefon/masaüstü ölçüm betiği `docs/design/olcum/telefon-masaustu.mjs` olarak repoya alınır (mevcut `ekran.mjs` gibi; bağımlılık değil, araç; giriş bilgisi yalnız koddan okunur). Gerçek dikdörtgenlerle M1, M2 (390 ve 1180 dokunmatik), M4 (güvenli alan payıyla), M5 (Android benzetimi), M6 (390, 768, 1180), M7, M8, M10, M11 (yalnız Kapat düğmesi), M14 (Hesap ve iş hedeflerine erişim dokunuş sayısıyla; listenin tamamının sığması aranmaz), M15 ve T24/T25 kesişimleri yeniden koşulur ve eşiği geçer; M3, M12, M13, M16 hâlâ geçer. Sonuç denetim dosyasına "## 6. Düzeltme sonrası ölçüm".
2. Davranış testleri (önce kırmızı): avatar sayfası öğeleri ve sırası = masaüstü menüsü; klavye kancası (`visualViewport` taklidi, Android ikinci düşme yok); alt bölümsüz ortak gövde; mevcut formlarda Enter/gönderme/odak dönüşü korunur; Görevler kaydı kapanınca odak satırda.
3. **iPhone simülatörü (Xcode, iOS 27.2; model ve sürüm kayda geçer):** yazılım klavyesi açık; Safari Web Inspector ile `visualViewport` ve dikdörtgenler okunur; DOM adımları gerekiyorsa `safaridriver`, gerekmezse elle. (a) Görev bildir ve Reddet gerekçesine odakta alan ve birincil düğme klavyenin üstünde; (b) Onaylar puan kutusuna dokunmadan önce ve sonra `visualViewport.scale` = 1; (c) dikey ve yatayda alt çubuk ana göstergeyle, içerik çentikle çakışmıyor; (d) avatar → Çıkış yap 2 dokunuş. Ekran görüntüleri `local-artifacts/olcum/ios/`. Giriş bilgisi hiçbir çıktıya yazılmaz.
4. Masaüstü fare 1440×900'de görünüm değişmez (önce/sonra; fark yalnız T18, T20, T23).
5. `bun run test`, `typecheck`, `lint`, `build`, `docs:check` geçer.

## 5. Uygulama planı (sırayla, ADR-0006 madde 9)

Sonnet orta efor varsayılan; Opus orta efor yalnız P2 (her alttan sayfayı ve kabuğu etkileyen ortak parça; klavye ve odak birlikte). Fable/Astra yok. Alt ajanlar commit atmaz; her paketten sonra ana oturum testleri koşar ve commit önerir.

| Sıra | Paket | Model · efor | Dosya sahipliği |
|---|---|---|---|
| 1 | P2 | Opus · medium | `src/components/design-system/{decision-dialog,action-bar,record-container,notice}.tsx`, `src/components/app-shell/{notification-panel,app-shell}.tsx`, `src/components/navigation/mobile-bottom-nav.tsx`, `src/components/ui/sonner.tsx`, `src/app/layout.tsx`, `src/app/globals.css` (yalnız klavye/güvenli alan/bildirim), `src/features/tasks/components/task-reject-page.tsx`, yeni kanca `src/lib/` |
| 2 | P1 | Sonnet · medium | `src/components/app-shell/{portal-toolbar,page-help}.tsx`, `src/features/account/*`, `src/components/navigation/more-list.tsx` |
| 3 | P3 | Codex CLI `gpt-6.2-sol` high, `-s workspace-write` (mekanik, çok dosyada aynı kural; Fatih 2026-12-01: Codex kotası kullanılabilir) | `src/components/ui/{input,textarea}.tsx`, `src/components/design-system/{point-row,focus-card,month-grid}.tsx`, `src/components/entity/entity-records.tsx`, `src/features/{approvals,people,points,dashboard,announcements,management}/**`, `src/features/tasks/components/{task-form,tasks-screen}.tsx` (yalnız boyut, ipucu, tarih etiketi), `src/features/calendar/components/*` |
| 4 | P4 | Codex CLI `gpt-6.2-sol` high, `-s workspace-write` | `src/components/app-shell/app-shell.tsx` (önizleme düzeni), `src/app/globals.css` (önizleme dolgusu), `src/features/tasks/components/{tasks-screen,task-record-page}.tsx` (odak dönüşü), önizleme kabuğu |
| 5 | Ölçüm betiği repoya + yeniden koşum + tasarım geçişi | Sonnet · medium | `docs/design/olcum/`, denetim dosyası; gerçek sorunda ilgili paketin dosyası |
| 6 | iPhone simülatörü | ana oturum | salt okuma |
| 7 | Kod incelemesi + Codex ikinci göz | Opus · medium + Codex `gpt-6.2-sol` high | salt okuma |

Bir paket başka paketin dosyasına dokunmak zorundaysa durur ve ana oturuma yazar.

## 6. Skill sırası

1. Spec: `ambition` (yazıldı) → Codex dış göz (yapıldı, §10).
2. P2: `mattpocock-skills:codebase-design` (klavye kancası ve ortak gövdenin arayüzü) → `modern-web-guidance` (visualViewport, dialog, güvenli alan) → `ui-sdk` (pencere ve odak; paket kurulu değilse yalnız rehber) → `mattpocock-skills:tdd`.
3. P1: `impeccable` (sayfa yerleşimi) → `modern-web-guidance` → `mattpocock-skills:tdd`.
4. P3, P4 (Codex): Claude skill'leri Codex'te yok; istem, `modern-web-guidance` ve `tdd` yöntemini düz metin olarak taşır (önce kırmızı test, sonra yeşil; platform kararı için MDN/web.dev kaynağı). Ana oturum çıktıyı testle ve diff okumasıyla denetler.
5. Tasarım geçişi: `impeccable` (critique + polish) → `hallmark` (yalnız denetim) → `emil-design-eng` → `break-ui`.
6. İnceleme: `mattpocock-skills:code-review` → Codex.

## 7. Riskler

- `visualViewport` iOS'ta sayfa kaydırmasında da değişir; kanca kaydırma ile klavyeyi alt sınır hesabıyla ayırır, simülatörde doğrulanır (WebKit hata kaydı 259770).
- `any-pointer-coarse` dokunmatik dizüstünde fare kullanırken de 44 px verir; kabul edilir.
- Ortak gövde değişikliği bütün formlara dokunur; mevcut form testleri ve yeni Enter/gönderme testleri korur.

## 8. Kararlar

- Kayıtlı: telefon sekmeleri ADR-0006 madde 7; alt ajanlar sırayla ADR-0006 madde 9.
- Ajan kararları (ADR-0009'a yazılır): boyut `any-pointer-coarse`'a bağlanır; tek öğe listesi iki görünüm; klavye tek kancada `visualViewport` alt sınırıyla; ortak pencere gövdesinde alt bölüm isteğe bağlı; 1024–1279'da önizleme bindirme; açık alttan sayfa varken bildirim üstte; Android geri hareketi bu işin dışında.

## 9. Çerçeve dışı

- T08 Android geri hareketi (Android Studio emülatörüyle ayrı iş).
- Ana ekrana eklenen (PWA) tam ekran kipi.
- T11, T12, T17, T21.

## 10. Dış göz denetimi (Codex `gpt-6.2-sol`, high, 2026-12-01)

| # | Bulgu | Sonuç |
|---|---|---|
| 1 | Klavye hesabı ayrı sabit yüzeyleri görünür tutmaya yetmez; Android'de çift düşme | Alındı: §3 P2 klavye maddesi |
| 2 | Geri geçmişi tasarımı filtreleri ve bekleyen işlemleri bozabilir; `history.back()` gerçek geriyi sınamaz | T08 bu işin dışına alındı (§2, bedel: Android emülatörü) |
| 3 | Dosya sınırları davranışla örtüşmüyor (`app-shell`, `globals.css`, `portal-toolbar:117`, eksik yollar) | Alındı: §5 tablo, P1'e avatar boyutu, yollar düzeltildi |
| 4 | `DecisionDialog` zorunlu birincil eylem istiyor, şifre formu kendi düğmesini çiziyor | Alındı: isteğe bağlı alt bölüm, form davranışı testi |
| 5 | Bildirimi `notice.tsx` `NoticeHost` çiziyor | Alındı: P2'ye verildi, kesişim ölçülür |
| 6 | `?peek=` geçişi görev silme eylemini gizler | Alındı: mevcut rota korunur, odak kimlikle döner |
| 7 | 16/44 px kuralları geniş dokunmatik ve hibrit cihazları kaçırıyor | Alındı: `any-pointer-coarse`, M6'ya 1180 ve yerel alanlar, iOS `scale` ölçümü |
| 8 | Güvenli alan ve kısa ekran birlikte çözülmemiş | Alındı: dört kenar, tek sabit alt yüzey, M4'e güvenli alan payı |
| 9 | Kabul git dışı betiklere dayanıyor; iOS yöntemi | Alındı: betik repoya; Simulator + Web Inspector, gerekirse safaridriver |
| 10 | Tarih filtresi görünür etiketi eksik; M14 ve M8b eşikleri | Alındı: K20 P3'e; M14 erişimle ölçülür; T21 ertelendi |
| 11 | ADR-0006 sekmeleri ve sırayla yürütmeyi bağlıyor | Doğrulandı: K1 sorusu geri çekildi; paketler sırayla |
