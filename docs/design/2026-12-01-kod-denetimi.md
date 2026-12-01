# Kod denetimi: yeniden tasarım öncesi envanter (2026-12-01)

**Hizmet ettiği sonuç:** tasarımın (DESIGN.md, prototip brifi §9, tuval) bütün uygulamaya güvenle uygulanması. **Ölçü:** her faz sonunda `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build` yeşil; rol görünürlüğü testleri her GET ucunda var; ekranda kaybolan davranış 0. **Bu belgeyle verilecek karar:** uygulama spec'inin faz sırası ve her fazda önce yazılacak testler.

Yöntem: salt okunur. `src/`, `prisma/`, `scripts/` değişmedi, commit yok. Kanıt aletleri: dört temel komut; içe aktarma grafiği betiği (`rg` + Node, yeni bağımlılık yok; giriş noktası = `src/app` altındaki `page/layout/error/loading/route` dosyaları); kapalı lint kurallarını uyarı olarak açan `eslint` koşusu; `tsc --noImplicitAny --noUnusedLocals --noUnusedParameters`; `modern-web-guidance legacy-scan`; satır satır kod okuma. Tarayıcıda yeni ölçüm yapılmadı; ekran gözlemleri `2026-11-30-ekran-elestirisi.md` belgesinden alındı ve öyle işaretlendi.

Kısaltmalar: **Y** = yönetici (admin, baskan, dekan). **AG** = Ar.Gör (`user`). Bulgu numaraları **K01…K30**.

## 1. Temel durum (komutlar gerçekten koşuldu)

| Komut | Sonuç | Son satırlar |
|---|---|---|
| `bun run test` | Geçti | `Test Files  48 passed (48)` · `Tests  255 passed (255)` · `Duration  5.50s` |
| `bun run typecheck` | Geçti | `$ tsc --noEmit` · çıkış 0, hata yok |
| `bun run lint` | Geçti | `$ eslint src` · çıkış 0, uyarı yok |
| `bun run build` | Geçti | `✓ Compiled successfully in 2.3s` · `✓ Generating static pages using 9 workers (50/50)` · 49 rota satırı, sayfaların hepsi `ƒ (Dynamic)` |

Notlar:
- Build `.env.local` ile çalıştı (`- Environments: .env.local`). Ortam kaynaklı hata yok.
- Build uyarısı: `Next.js inferred your workspace root, but it may not be correct` (worktree içinde iki `bun.lock` var). Bu worktree'ye özgü; canlı build'i etkilemez. `turbopack.root` ile susturulabilir (K28).
- Test sayısı: 48 test dosyası, 255 test (vitest sayımı). `it(`/`test(` satırı sayısı 209; fark döngülü testlerden.
- "Lint yeşil" az şey söyler: `eslint.config.mjs:11-46` 25 kuralı kapatıyor (ör. `no-unreachable`, `react-hooks/exhaustive-deps`, `no-unused-vars`). Bu kurallar uyarı olarak açılınca 15 uyarı çıktı (14 kullanılmayan değişken, 1 `react-hooks/purity`; çoğu `components/ui` ve bilinçli `_` adları). Gerçek ölü içe aktarmalar: `calendar-screen.tsx:7` `addDays`, `:39` `Users`. `tsc` sıkı modda yalnız 3 hata verdi (bu ikisi ve `scripts/lib/project-docs-validation.ts:3`). `noImplicitAny: false` (`tsconfig.json`), `reactStrictMode: false` (`next.config.ts:5`). Bkz. K13.

## 2. Ekran envanteri

Tuval parçaları: odak kartı (`OdakKarti`), satır (`Satir`), kayıt ızgarası (`KayitIzgara`), eylem çubuğu (`EylemCubugu`), ay ızgarası (`AyIzgara`), puan satırı (`PuanSatiri`), kişi kaydı (`KisiKaydi`), bildirim (`Bildirim`, işlem sonrası "Geri al" bildirimi), sekme/kenar çubuğu öğesi (`NavOge`), Peek, alttan sayfa, pencere. Kapsam kaynağı: `docs/design/2026-12-01-prototip-kontrol.md` ekran listeleri (telefon 01–16, masaüstü 01–17).

| # | Yol | Kim görür | Ana bileşen | Veri | Tasarım parçaları | Tuval |
|---|---|---|---|---|---|---|
| 1 | `/` (bölüm seçimi + giriş) | oturumsuz; oturum varsa yönlendirir (`src/app/page.tsx:7`) | `src/app/page.tsx`, `src/app/portal-client.tsx` | `POST /api/login` | iki satır (bölüm seçimi), tek sütun form, alan altında hata | Hayır |
| 2 | `/dashboard` | herkes; Y ve AG için farklı içerik (`api/dashboard/route.ts:60-62`) | `features/dashboard/components/dashboard-screen.tsx` | `GET /api/dashboard` | AG: odak kartı + eylem çubuğu + satır ("Gelen kutusu"); Y: odak kartı (onay/gözetmen açığı) + puan satırı (sıra şeridi) + satır | Evet (tel 01, 06; mas 01, 16) |
| 3 | `/tasks` | herkes; AG yalnız kendi görevi (API) | `features/tasks/components/tasks-screen.tsx`, `task-form.tsx` | `GET /api/tasks`, `GET /api/assistants` (Y), `GET /api/categories`, `POST /api/tasks`, `PUT /api/respond-task`, `DELETE /api/delete-task` | satır, "Yanıt bekleyen" bölümü, alttan sayfa (filtre), pencere (ret gerekçesi, görev formu) | Kısmen (tel 07, 08; görev oluşturma formu yok) |
| 4 | `/tasks/[id]` | **yok** | yok | yok (`GET /api/tasks/[id]` yok) | kayıt ızgarası + eylem çubuğu; masaüstünde Peek | Evet (tel 02, 16; mas 02) |
| 5 | `/calendar` | herkes; AG yalnız kendi sınavları (API, ADR-0002) | `features/calendar/components/calendar-screen.tsx` (içinde `ExamCard`) | `GET /api/exams`, `GET /api/weekly-schedule`, `GET /api/people?mode=options`, `GET /api/categories`, `POST /api/exams`, `POST /api/supervisor-assign`, `POST /api/exam-supervisors`, `POST/DELETE /api/weekly-schedule`, `DELETE /api/exams` | ay ızgarası, satır (gün olayları), Peek (sınav), pencere (gözetmen ekle, sınav ekle), alttan sayfa (tel) | Kısmen (Ay/Hafta/Liste, sınav Peek, gözetmen ekle var; "Haftalık program" sekmesi, sınav ve program ekleme formu yok) |
| 6 | `/points` | herkes; döküm Y'de herkes, AG'de yalnız kendisi; pasifler ve Excel Y | `features/points/components/points-screen.tsx` | `GET /api/points`, `GET /api/export-excel?type=ranking` | odak ("Sıradaki kişi"), puan satırı, kişi kaydı (Peek / sağdan sayfa) | Evet (tel 10-12; mas 07, 08); Excel düğmesi ve pasifler bölümü yok |
| 7 | `/announcements` | herkes; yazma/silme Y | `features/announcements/components/announcements-screen.tsx` | `GET/POST/PUT/DELETE /api/announcements` | odak (en yeni okunmamış), satır, kayıt (duyuru), pencere (yeni duyuru, silme onayı) | Kısmen (tel 13-14, mas 14; yorum yazma ve yeni duyuru formu yok) |
| 8 | `/people` | Y (sayfa AG'yi `/tasks`'a atar, `people/page.tsx:7`) | `features/people/components/people-screen.tsx` | `GET /api/people`, `POST /api/add-assistant`, `PUT /api/toggle-active`, `PUT /api/toggle-role`, `PUT /api/reset-password`, `DELETE /api/remove-assistant`, `POST /api/pending-duty` | satır (tablo), "⋯" menü, kişi kaydı Peek, pencere | Kısmen (mas 15; ekleme, parola sıfırlama, daimi görev, kaldırma yok) |
| 9 | `/management/approvals` | Y (`management/layout.tsx:7`) | `features/approvals/components/approvals-screen.tsx` | `GET/PUT /api/approve-task`, `GET/PUT /api/pending-duty` | satır, eylem çubuğu (çoklu seçim), pencere (ret gerekçesi), bildirim ("Geri al") | Kısmen (mas 03, 11, 12; daimi görev değişikliği yok) |
| 10 | `/management/import` | Y | `features/management/import/import-screen.tsx` | `POST /api/sync-workbook` (`mode=preview`, `mode=commit` + `previewHash`) | sayfa başlığı, satır tablosu (sayılar tabular), pencere (tehlikeli onay), bildirim | Hayır |
| 11 | `/management/categories` | Y | `features/management/categories/categories-screen.tsx` | `GET/POST /api/categories` | satır (ad + sağda puan), pencere (yeni barem) | Hayır |
| 12 | `/management/periods` | Y | `features/management/periods/periods-screen.tsx` | `GET /api/points`, `POST /api/reset-period` | kayıt ızgarası (etki özeti), pencere (yazarak onay + parola) | Hayır |
| 13 | `/management/absence` | Y | `features/management/absence/absence-screen.tsx` | `GET /api/points`, `GET/POST /api/absence-compensation` | form satırı, puan satırı listesi (seçimli), eylem çubuğu, pencere | Hayır |
| 14 | `/management/reports` | Y; "Düzeltme planı" sekmesi iki hesap (`reports/page.tsx:7`, `load-report.ts:19-25`) | `features/reports/reports-screen.tsx`, `features/reports/changelog.ts` | `changelog.ts` (sabit), `GET /api/reports/exam-supervision`, `GET /api/reports/fix-plan`, `POST /api/reports/fix-plan/apply` | sekme, satır, açılır-kapanır bölüm; düzeltme planı: eylem çubuğu (seçim) + pencere | Hayır |
| 15 | Kabuk: kenar çubuğu, alt gezinme, üst çubuk | herkes; yönetim grubu Y (`nav-config.ts:48-50`) | `components/app-shell/*`, `components/navigation/*` | `GET /api/notifications` | sekme/kenar çubuğu öğesi; hesap menüsü | Evet (NavOge; tel 15 "Hesap") |
| 16 | Bildirim listesi (zil) | herkes | `components/app-shell/portal-toolbar.tsx:136-179` | `GET/PUT /api/notifications` | satır + pencere/alttan sayfa | Kısmen (tuvaldeki "Bildirim" parçası işlem sonrası bildirimdir; zil listesi metin taramasında görülmedi) |
| 17 | Şifre değiştir, tema, çıkış | herkes | `portal-toolbar.tsx:181-211` | `POST /api/change-password`, `POST /api/logout` | "Hesap" sayfası (tel 15) | Kısmen (Hesap ekranı var; şifre formu ayrıntısı yok) |
| 18 | Yardım "?" | yalnız Y (`portal-toolbar.tsx:123`) | `page-help.tsx`, `page-help-content.ts` | sabit metin | pencere / alttan sayfa | Hayır |
| 19 | Yükleniyor / hata | herkes | `(portal)/loading.tsx`, `(portal)/error.tsx`, ekran içi iskeletler | yok | iskelet içeriğin şeklinde; hata satırı + "Yeniden dene" | Hayır |

Sayım: 14 rota (13 var + 1 eksik kayıt rotası), 5 kabuk/katman yüzeyi. Tuval kapsamı: 4 evet, 8 kısmen, 7 hayır.

### Tuvalde olmayan ekranlara tasarım nasıl uygulanır

| Ekran | Uygulama |
|---|---|
| Giriş ve bölüm seçimi | Başlık üstü 64 px ikon kutusu kalkar (eleştiri: `icon-tile-stack`). Bölüm seçimi iki **satır** olur (ad + tam bölüm adı meta). Bölüm rengi `[data-department]` ile gelir. Hata alan altında, `role="alert"`. Tek ürün adı "İTÜ DF Ar.Gör Portalı" (`portal-client.tsx:43,45` üç ayrı ad kullanıyor). |
| Dönem Yönetimi | Tek odak: etki özeti **kayıt ızgarası** (Aktif kişi, Toplam puan, İşlem). Seçim iki satır (radyo). Yazarak onay + parola bir **pencere**de. Tehlikeli düğme tek dolu düğme. Önce K02 düzelir. |
| Puan Baremleri | Tek sütun, en fazla 640 px, **satır**: ad (liste başlığı), açıklama (meta), sağda puan (tabular). "Yeni barem" **pencere**. Kart ızgarası kalkar. Not: baremler iki bölümde ortak; bu bilgi sayfa başlığı altında meta. |
| Veri Aktarımı | Adımlı tek sütun: dosya seç → önizleme tablosu (satır, sayı sütunları tabular, sağa yaslı) → uyarılar satır olarak → "Senkronize et" bir **pencere**de tekrar onay. Engelleyen durum (`orphansWithTasks`) odak kartı tonunda tek blok. Sonuç **bildirim** ile. `border-amber-500/40` (`import-screen.tsx:58`) token'a döner. |
| Yurtdışı Telafisi | Üstte form satırı; altta **puan satırı** listesi (seçim kutusu + ad + puan). En düşük satır meta ile işaretlenir ("en düşük"), renkli metinle değil. "Telafi puanını ekle" **eylem çubuğu**; `window.confirm` yerine **pencere**. |
| Raporlar | Sekmeler korunur. "Değişiklikler" açılır-kapanır satırlar (eleştiri P3). Kontrol listesi: bölüm etiketi + satır. Düzeltme planı: Onaylar ile aynı seçim + **eylem çubuğu** + **pencere** deseni. |
| Personel yönetimi | Tablo **satır**ı + satır başına "⋯" menü; kişi kaydı **Peek**'te. Kaldır, menünün sonunda ve ayrı tehlike pencereli. Uzun e-postaya `overflow-wrap:anywhere`. |
| Bildirim listesi | Zil bir **alttan sayfa** (tel) / açılır panel (masaüstü). Her bildirim bir **satır**; dokununca kayda gider (K05). |
| Yardım "?" | AG'ye de açılır (eleştiri Nielsen 10). Pencere yerine alttan sayfa (tel). |
| Hesap (şifre, tema, çıkış) | Üst çubuktaki 4 ikon tek hesap menüsüne iner (eleştiri Faz 2); telefonda tuvaldeki "Hesap" ekranı. |
| Haftalık program | Takvim içinde ayrı sekme olarak kalır; gün başına bölüm etiketi + satır (saat 56 px tabular sütun). |
| Yükleniyor / hata / boş | İskelet sayfanın şeklinde, kabuğun içinde (K10). Boş durum metni role göre (K23). |

## 3. Tuvalde gösterilmeyen ve korunması gereken davranış

| Davranış | Kodda nerede | Bugünkü durum | Tasarım bozarsa risk | Bugün koruyan test |
|---|---|---|---|---|
| Giriş + bölüm kapısı | `portal-client.tsx:30-41`, `api/login/route.ts:26-31` | Bölüm seçimi `localStorage`'da; dekan iki bölüme girebilir; hata yalnız toast (görünmüyor, K01) | Yanlış bölüme giriş, hatasız sessiz başarısızlık | **yok** (login route testi yok) |
| Oturum ve yönlendirme | `src/app/page.tsx:7`, `(portal)/layout.tsx:9`, `management/layout.tsx:7`, `people/page.tsx:7` | Sunucu tarafında; AG girişte `/tasks`'a düşer | Yönetim sayfası AG'ye açılır | **yok** (layout testi yok); `lib/auth/__tests__/session*.test.ts` yalnız depo katmanı |
| Dekanın bölüm değiştirmesi | `portal-context.tsx:17-44`, `portal-toolbar.tsx:111-121`, `portalHref` her bağlantıda | `?department=` URL'de; her bağlantı `portalHref` ile ekler | Yeni bağlantılarda (EntityLink, Peek) parametre düşerse dekan yanlış bölümü görür | `components/app-shell/portal-context.test.ts` |
| Bildirim zili ve bağlantıları | `portal-toolbar.tsx:50-66,101-107`; `notification-link.ts:7-19` | Başlık/tür metninden tahmin; `relatedId` kullanılmıyor; listeye gider | Bağlantısız bildirim, yanlış rota | `notification-link.test.ts`, `api/announcement-notification-routes.test.ts` |
| E-posta bağlantıları | `lib/email.ts:3,18`; çağıranlar `task-service.ts:149,161,225,316`, `calendar/server/supervision.ts:89`, `api/announcements/route.ts:83` | Tek bağlantı sitenin kökü | Kabul akışı bağlamsız kalır (ADR-0006 madde 4) | `lib/email.test.ts` (yalnız kök bağlantıyı doğrular) |
| Yardım "?" içeriği | `page-help-content.ts:4-108` | Yalnız Y; 12 sayfa metni | Yeni ekranlarla metin eskir (ör. "Ajanda" adı) | `page-help.test.ts` |
| Excel indirme | `points-screen.tsx:33` → `api/export-excel/route.ts:45` | Yalnız `type=ranking` arayüzde; `tasks` ve `exams` dalları arayüzsüz | Düğme kaybolur | `api/admin-data-routes.test.ts` (rol) |
| Gözetmen atama: barem önerisi | `features/calendar/barem.ts`, `calendar-screen.tsx:115-117,178-183` | Sınavın gün/saat/dersine göre öneri, elle değişir | Önerisiz atama, yanlış puan | `features/calendar/barem.test.ts`, `exam-card.test.tsx` |
| Gözetmen atama: aynı gün uyarısı | `calendar-screen.tsx:300-303,456`; sunucu `CONFIRM_REQUIRED` | Onay penceresi "Yine de ata" | Uyarı kaybolursa çift puan | `api/exam-schedule-routes.test.ts` |
| Otomatik atama + program çakışması | `api/supervisor-assign/route.ts:61-112`, `calendar-screen.tsx:92-97` | En düşük puanlı ve müsait kişiler | Çakışan kişiye görev | `api/exam-schedule-routes.test.ts` |
| Sınav silme (kabul edilenler korunur) | `calendar-screen.tsx:457` | Pencere sayıları yazar | Puan kaybı | `api/exam-schedule-routes.test.ts` |
| Dönem sıfırlama/taşıma | `periods-screen.tsx:27`, `api/reset-period/route.ts`, `period-service.ts:107-113` | Yazarak onay + parola; taşımada puanlar **istemciden** gelir (K02) | Geri alınamaz puan değişimi | `features/periods/server/__tests__/period-service.test.ts`, `api/admin-data-routes.test.ts` |
| İçe aktarma önizle → onayla | `import-screen.tsx:28-55`, `api/sync-workbook/route.ts` | Önizleme hash'i commit'te karşılaştırılır | Önizlemesiz tam silme | `import-export/server/__tests__/workbook-sync.test.ts` (yalnız ayrıştırma); **route testi yok** |
| Yurtdışı telafisi önizle → ekle | `absence-screen.tsx:48-76`, `api/absence-compensation/route.ts` | Önizleme, işaret değişince yeniden hesap; `expectedPoints` kontrolü | Çift telafi | `api/absence-compensation.test.ts` |
| Düzeltme planı iki hesaba sınırlı | `reports/page.tsx:7`, `load-report.ts:19-25`, `api/reports/fix-plan/*` | Sekme yalnız iki e-postaya | Başkasına açılır | `api/reports/fix-plan/route.test.ts`, `apply/route.test.ts` (AG rolü testi yok) |
| Değişiklik notları | `features/reports/changelog.ts`, `reports-screen.tsx:229-256` | Düz metin kartları | Yönetici değişikliği okuyamaz | yok |
| Görev oluşturma (ata / kayıt bildir / puanı temsilci belirlesin) | `task-form.tsx:24-68` | Üç kip; kategori puanı sunucuda | Yanlış puan | `api/task-routes.test.ts` |
| Kabul / ret (gerekçeli) | `tasks-screen.tsx:91-106` | Ret gerekçe ister (500 karakter); kabul onaysız | Gerekçesiz ret | `api/task-routes.test.ts`; `tasks-respond.test.ts` (kaynak metni arar) |
| Onaylar (puan düzenleme) | `approvals-screen.tsx:31-37` | Puan kutusu; "Reddet" gerekçesiz ve geri alınamaz | Yanlış ret | `api/task-routes.test.ts` |
| Daimi görev talepleri | `approvals-screen.tsx:34`, `people-screen.tsx:67-70` | Y doğrudan ekler/siler | Başkasının görevi değişir | `api/pending-duty-route.test.ts` |
| Personel işlemleri | `people-screen.tsx:46-70` | 6 işlem, kalıcı silme dahil | Yanlış silme | `api/personnel-admin-routes.test.ts`, `api/assistant-management-routes.test.ts` |
| Bildirimler (toast) | `src/app/layout.tsx:4,45` | **Sonner bağlı değil**, Radix bağlı ama kullanılmıyor (K01) | Zaten bozuk | yok |
| Yükleniyor / iskelet | her ekranda `*Skeleton`; `(portal)/loading.tsx` | `role="status"` var; `loading.tsx` kabuğun içinde ikinci kez içeri itilir (K10) | Sıçrama, yavaşlık hissi | `accessibility-primitives.test.ts` (kaynak metni regex) |
| Hata sınırı | yalnız `(portal)/error.tsx` | Kabuğun `<main>`'i içinde ikinci `<main>`; kök `error.tsx`, `global-error.tsx`, `not-found.tsx` yok | Giriş sayfasında hata = beyaz ekran | yok |
| Boş durumlar | `dashboard-screen.tsx:106-108`, `tasks-screen.tsx:76`, `points-screen.tsx:44`, `approvals-screen.tsx:37`, `people-screen.tsx:98`, `announcements-screen.tsx:132`, `categories-screen.tsx:24`, `calendar-screen.tsx:211-219` | Var; Takvim'de AG'ye "yeni sınav ekleyin" (K23) | Rolle çelişen metin | yok |
| Formlar ve doğrulama | `noValidate` + sunucu: `announcements-screen.tsx:89`, `calendar-screen.tsx:377`, `people-screen.tsx:88`, `task-form.tsx:71` | Sunucu hatası yalnız toast'ta (görünmüyor); `categories` POST doğrulamasız (K15) | Hata görünmez | API testleri; arayüz testi yok |
| Klavye ve odak | `app-shell.tsx:27-29,50` (içeriğe atla, `tabIndex=-1`); hata sonrası odak: `task-form.tsx:44`, `people-screen.tsx:49`, `announcements-screen.tsx:51`, `calendar-screen.tsx:256` | Rota değişiminde odak taşınmıyor; işlem sonucu duyurulmuyor | Klavye kullanıcısı kaybolur | `app-shell.test.tsx` (kısmi) |
| URL durumu | `tasks-screen.tsx:35-52` (filtreler), `calendar-screen.tsx:227-233` (alan, görünüm, tarih) | Paylaşılabilir URL | Geri tuşu bozulur | yok |
| Rol bazlı gezinme | `nav-config.ts:26-58` | Y'de 12, AG'de 5 öğe | AG yönetim linki görür | `nav-config.test.ts`, `app-shell.test.tsx` |

## 4. Kod sağlığı bulguları

Sütunlar: **Ö** = önem; **Şema?** = düzeltme şema değişikliği olmadan güvenli mi.

| # | Ö | Bulgu | Kanıt (dosya:satır) | Düzeltme yönü | Şema? |
|---|---|---|---|---|---|
| K01 | P0 | İşlem geri bildirimi görünmüyor. 11 dosya `sonner` `toast` çağırıyor; kökte yalnız Radix `Toaster` bağlı ve Radix `toast()` hiçbir yerde çağrılmıyor. Giriş hatası da görünmez. | `src/app/layout.tsx:4,45`; `components/ui/sonner.tsx` içe aktarılmıyor (grafik); `hooks/use-toast.ts:174,194` yalnız `ui/toaster.tsx` kullanıyor; `portal-client.tsx:39` | Sonner `Toaster`'ı kökte bağla; giriş hatasını alan altında göster; Radix üçlüsünü (`ui/toast.tsx`, `ui/toaster.tsx`, `hooks/use-toast.ts`) silme listesine koy (onayla) | Evet |
| K02 | P1 | Dönem "taşı" işlemi puanları istemciden alır ve olduğu gibi yazar. İstemci verisi 30 sn'ye kadar eski olabilir; gövde elle de değiştirilebilir. | `periods-screen.tsx:27` (`carryOverPoints` önbellekteki `/api/points`'ten); `period-service.ts:107-113`; `api/reset-period/route.ts:38-40` | Taşınacak toplamları sunucu işlem içinde veritabanından okusun; `carryOverPoints` alanı kalksın | Evet |
| K03 | P1 | Önbellek anahtarları tutmuyor; işlemden sonra listeler eski kalır. `['tasks', bölüm]` hiçbir sorguya uymaz (gerçek anahtar `['tasks','list',bölüm,filtre]`). `['pending-tasks']` sorgusu yok. Kabul/ret puanları ve takvimi yenilemiyor. Baremler üç ayrı anahtarda. | `task-keys.ts:5-7,13`; `approvals-screen.tsx:33`; `import-screen.tsx:47`; `calendar-screen.tsx:283,296,316`; barem: `categories-screen.tsx:16`, `calendar-screen.tsx:269`, `use-task-reference-data.ts:23` | Tek sorgu anahtarı modülü (alan → anahtar) ve tek "neyi geçersiz kılar" tablosu; iyimser güncellemeden önce şart | Evet |
| K04 | P1 | Ana sayfa (Y) sıralaması ters, AG banner sayısı sabit 1, Y gözetmen açığı yalnız ilk 6 sınavdan sayılıyor. | `api/dashboard/route.ts:132` (`desc`), `:110` (`count: 1`), `:139,143` (`take: 6`); ekran `dashboard-screen.tsx:122-131` | Sıralama `points/route.ts:34` ile aynı kaynaktan; gerçek sayı; açık sayısı `count` sorgusu | Evet |
| K05 | P1 | Bildirim ve e-posta bağlantıları kayda değil listeye gider. `relatedId` yazılıyor ama okunmuyor. Kayıt rotası yok. | `notification-link.ts:11-16`; yazan yerler `task-service.ts:120,129,139,214,300,404`, `supervision.ts:82`, `announcements/route.ts:80`; `email.ts:3,18`; `/tasks/[id]` yok | Rol bilinçli `GET /api/tasks/[id]` + `/tasks/[id]`; `notificationHref` `relatedId` kullanır; e-postada kayıt bağlantısı; girişten sonra `next` adresine dönüş (`portal-client.tsx:37`) | Evet |
| K06 | P1 | İstemci hata okuması 23 yerde kopya ve kırılgan. `response.json()` `ok` kontrolünden önce: JSON olmayan 5xx (ör. zaman aşımı sayfası) `SyntaxError` olur. Kodlar ham gösterilir ("UNAUTHENTICATED", "FORBIDDEN", "BAD_REQUEST"). Oturum bitince girişe yönlendirme yok. API hata biçimi üç türlü; ~20 İngilizce mesaj; bir uç iç hatayı istemciye yazar. | kopyalar: `reports-screen.tsx:60,112,120`, `approvals-screen.tsx:19`, `portal-toolbar.tsx:76`, `use-points.ts:14`, `people-screen.tsx:24`, `use-people.ts:13`, `use-dashboard.ts:14`, `announcements-screen.tsx:26`, `use-announcements.ts:13`, `categories-screen.tsx:21,22`, `task-form.tsx:35`, `tasks-screen.tsx:95`, `use-tasks.ts:22`, `use-task-reference-data.ts:11`, `absence-screen.tsx:29`, `periods-screen.tsx:27`, `portal-client.tsx:36`, `calendar-screen.tsx:74`, `use-calendar.ts:9`, `import-screen.tsx:34`; İngilizce: `notifications/route.ts:38,81,96,112,122`, `weekly-schedule/route.ts:43,87,113,123`, `approve-task/route.ts:24,49,76`; sızıntı: `sync-workbook/route.ts:69` | Tek `apiFetch` modülü (JSON güvenli okuma, kod → Türkçe mesaj, 401'de girişe dönüş); sunucuda tek hata zarfı `{ error: KOD, message: Türkçe }` | Evet |
| K07 | P1 | Algılanan yavaşlık: fonksiyon bölgesi ayarı yok (varsayılan `iad1`), staging veritabanı `us-east-1`; her API isteği önce oturum sorgusu yapar; sayfa başına oturum 2-3 kez okunur (önbelleksiz); veri yalnız istemcide çekilir. | `vercel.json` yok; `.env.local` sunucu adında `us-east-1` (değer yazılmadı); `lib/auth/session.ts:37-42` (`cache()` yok); `(portal)/layout.tsx:8` + `management/layout.tsx:6` + `management/reports/page.tsx:6`; eleştiri ölçümü 1,1–2,1 sn | `getSessionUser`'ı React `cache()` ile sar; gezinmede ön-yükleme; bölge taşıma repo sahibinin kararı (eleştiri Faz 1b) | Evet (bölge taşıma altyapı kararı) |
| K08 | P2 | Personel kaldırma 7 ayrı silme, işlem (transaction) yok; yarıda kalırsa kayıtlar kısmen silinir. Yalnız sayı için tüm görevler yüklenir. | `api/remove-assistant/route.ts:23,36-42` | `db.$transaction`; sayım `_count` ile | Evet |
| K09 | P2 | Hidrasyon uyumsuzluğu ve koyu tema flaşı: `useState` başlangıcı `localStorage` okur; sunucu HTML'i farklı. `color-scheme` meta yok. | `portal-client.tsx:20-24`; `portal-toolbar.tsx:41-44,87-90`; `layout.tsx:40` yalnız `suppressHydrationWarning` | Tema ilk boyamadan önce (çerez veya satır içi betik); bölüm seçimi çerez/URL; `<meta name="color-scheme">` (bölüm 5) | Evet |
| K10 | P2 | Hata ve yükleniyor ekranları kabuğun içinde yanlış: `error.tsx` ikinci `<main>` ve `min-h-dvh` üretir; `loading.tsx` `lg:pl-72` ile zaten kaydırılmış alanı bir daha kaydırır. Kök hata sınırı ve 404 sayfası yok. | `(portal)/error.tsx:8`, `app-shell.tsx:50`; `(portal)/loading.tsx:5`, `app-shell.tsx:31` | `error.tsx` içerik bloğu döndürsün; iskelet ekran şeklinde; `app/error.tsx`, `app/global-error.tsx`, `app/not-found.tsx` | Evet |
| K11 | P2 | Aynı mantık birden çok yerde (bkz. 4.2 tablosu): durum etiketi, tarih biçimi, rol adı, yönetici kontrolü, bölüm adları, kişi seçenekleri ucu, parola ayıklama, uç try/catch kalıbı. | 4.2 | 4.3'teki derin modüller | Evet |
| K12 | P3 | Ölü kod (bkz. 4.1): 30 `ui` dosyası, kullanılmayan `StatusBadge`, işlevsiz Radix toast üçlüsü, tüketicisiz `PortalSessionProvider`, 2 çağrısız uç, eski yapılandırma ve iskele dosyaları, ~30 kullanılmayan bağımlılık. | 4.1 | Liste gösterilir, onayla silinir (Çalışma Kodu 3) | Evet |
| K13 | P2 | Denetim araçları gevşetilmiş: 25 lint kuralı kapalı; `noImplicitAny: false`; `reactStrictMode: false`. "Yeşil" sonuç az şey kanıtlar. | `eslint.config.mjs:11-46`; `tsconfig.json` `"noImplicitAny": false`; `next.config.ts:5` | `exhaustive-deps`, `no-unused-vars`, `no-unreachable` geri açılır (bugün 15 uyarı, temizlenebilir) | Evet |
| K14 | P2 | 7 test dosyası davranış değil kaynak metni ve sınıf adı arar; tasarım bunları davranış değişmeden kırar, gerçek gerilemeyi yakalamaz. | `dashboard-responsive.test.ts:12-19`, `tasks-responsive.test.ts`, `tasks-respond.test.ts:12`, `accessibility-primitives.test.ts:8-45`, `design-tokens.test.ts:8-36`, `lib/auth/seed-security.test.ts`, `lib/auth/e2e-account-manifest.test.ts` (son ikisi tasarım dışı, kalabilir) | Tasarımdan önce render tabanlı karakterizasyon testleriyle değiştir (Faz 1) | Evet |
| K15 | P2 | Barem ekleme gövdesi doğrulanmıyor (boş ad, negatif/NaN puan 500 döner); baremler iki bölümde ortak (matris #5 açık). | `api/categories/route.ts:30-34` | zod şeması + Türkçe hata; yetki kararı ADR-0002 madde 5'e göre | Evet |
| K16 | P2 | Pasif kişi giriş yapabilir; pasife alma ve parola sıfırlama açık oturumları kapatmaz. | `api/login/route.ts:19-25` (`isActive` yok); `session-repository.ts:26-31`; `toggle-active/route.ts:27-30` | **Karar gerekir** (Fatih): pasif = giriş yok mu? Evetse giriş ve oturum sorgusuna `isActive`, işlemlerde oturum silme | Evet |
| K17 | P2 | Puan Tablosu her açılışta bölümün tüm onaylı görevlerini yükler. | `api/points/route.ts:59-63` | `groupBy` (kişi, kategori) ile toplam | Evet |
| K18 | P2 | Kişi seçimi için iki uç var; `/api/assistants` açılır liste için son 5 görevi, daimi görevleri ve bekleyen değişiklikleri döndürür (eleştiri: 23 KB). | `api/assistants/route.ts:18-33`; `use-task-reference-data.ts:18`; karşılığı `api/people/route.ts:29-31` (`mode=options`) | Görev formu `people?mode=options` kullansın; `/api/assistants` çağrısız kalırsa silme listesine | Evet |
| K19 | P3 | İstek içinde sıralı e-posta ve N+1 bildirim yazımı. | `api/supervisor-assign/route.ts:108-112`; `api/add-assistant/route.ts:79-88`; `pending-duty/route.ts:109` | `createMany`; e-postayı yanıt sonrası (`after()`) gönder | Evet |
| K20 | P2 | Erişilebilirlik açıkları: 16 px seçim kutusu (telefonda 44 px değil), 11 px ve 10 px yazı, `window.confirm`, tarih filtrelerinde görünür etiket yok, rota değişiminde odak yok, işlem sonucu duyurulmuyor. | `absence-screen.tsx:136`; `mobile-bottom-nav.tsx:39,55`; `portal-toolbar.tsx:141`; `tasks-screen.tsx:105`, `absence-screen.tsx:151`; `tasks-screen.tsx:68-69` | Parça düzeyinde çöz (satır tıklanabilir alan, pencere, canlı bölge) | Evet |
| K21 | P2 | Üç ayrı token sözlüğü: kod (`--surface`, `--text-primary`, `--department`, `--brand-navy`), DESIGN.md (`canvas`, `ink`, `accent-gmim`, `status-*`), tuval (`--surface-1/2/3`, `--muted`, `--accent`, `--st-onay-bg`). `--primary` ve `--ring` `:root`'ta çözülür, bölüm rengi düğmelere ulaşmaz. Yazı tipi Geist, DESIGN.md Inter. Kenar çubuğu koyu lacivert, DESIGN.md açık. Yazı rol token'ı yok. | `globals.css:6-63,81,103,109`; `layout.tsx:2-14`; `docs/design/tuval/Bildirim.dc.html` `:root`; DESIGN.md önsöz | DESIGN.md adları tek kaynak; tuval adları eşlenir; bölüm token'ları `[data-department]` altında yeniden tanımlanır; `design-tokens.test.ts` yeni adlarla | Evet |
| K22 | P2 | Düzeltme planı yetkisi kodda iki kişisel e-postayla sabit; arayüz metninde iki ad yazıyor. Repo herkese açık. | `features/reports/server/load-report.ts:19-20`; `reports-screen.tsx:154` | Ortam değişkeni ya da rol; metin genel ("yetkili hesaplar") | Evet |
| K23 | P2 | Takvim bugünün ayıyla açılır (olay olmasa da); AG'ye "yeni sınav ekleyin" der. | `calendar-screen.tsx:229-233`; `:216` | Açılışta en yakın olaylı ay ve gün (§9.6); boş metin role göre | Evet |
| K24 | P3 | `?department=` 4 uçta doğrulanmadan tür dönüşümüyle alınır; `departmentSchema` takvim modülünde ama 7 başka modül kullanıyor. | `assistants/route.ts:15`, `approve-task/route.ts:59`, `export-excel/route.ts:17`, `pending-duty/route.ts:22`; `features/calendar/schemas.ts` | `lib/authorization` altında ortak `resolveDepartment(user, raw)` | Evet |
| K25 | P1 | Onaylar'da tek tıkla gerekçesiz ve geri alınamaz ret; toplu işlem yok (eleştiri #5). | `approvals-screen.tsx:37` ("Reddet" doğrudan `mutate`) | Ekran fazında: seçim + eylem çubuğu + ret penceresi + "Geri al" | Evet |
| K26 | P3 | Modern Web Guidance bulguları (bölüm 5). | bölüm 5 | bölüm 5 | Evet |
| K27 | P3 | E-posta alıcıları sunucu günlüğüne yazılıyor. | `lib/email.ts:20` | Yalnız sayı ve konu yaz | Evet |
| K28 | P3 | Worktree build uyarısı (çalışma kökü tahmini). | build günlüğü | `next.config.ts` `turbopack.root` | Evet |
| K29 | P3 | Giriş e-postası büyük/küçük harf duyarlı aranıyor. | `api/login/route.ts:19-21` | Girişte `trim().toLowerCase()` ve veride aynı biçim (önce veri kontrolü) | Evet (veri kontrolü gerekir) |
| K30 | P1 | Rol görünürlüğü testleri eksik ve yayılmış: `login`, `logout`, `session`, `sync-workbook` uçlarının testi yok; `fix-plan/apply` için AG rolü testi yok; GET uçlarının yanıt alanlarını rol başına izin listesiyle doğrulayan ortak test yok. Yeni Peek uçları bu yüzden korumasız doğar. | test eşlemesi: `src/app/api/*.test.ts` ve `*/route.test.ts`; uçsuz: `api/login`, `api/logout`, `api/session`, `api/sync-workbook` | Tek "görünürlük matrisi" testi: her GET ucu × her rol → izinli alan listesi (ADR-0002 madde 7) | Evet |

Önem sayımı: **P0: 1** (K01), **P1: 8** (K02, K03, K04, K05, K06, K07, K25, K30), **P2: 14**, **P3: 7** (K12, K19, K24, K26, K27, K28, K29). Toplam 30.

### 4.1 Ölü kod (grafik betiğiyle bulundu, elle doğrulandı)

Betik: `scratchpad/audit/graph.mjs` (bu oturumun geçici dizini). 172 test dışı dosya, 53 giriş noktası, 140 erişilebilir dosya.

| Grup | Dosyalar | Kanıt | Öneri |
|---|---|---|---|
| Hiçbir rotadan erişilmeyen `ui` (30) | accordion, aspect-ratio, avatar, breadcrumb, calendar, carousel, checkbox, collapsible, command, context-menu, drawer, dropdown-menu, form, hover-card, input-otp, menubar, navigation-menu, pagination, popover, progress, resizable, separator, sidebar, slider, sonner, switch, table, toggle-group, toggle, tooltip | grafik; `separator`, `tooltip`, `toggle` ve `hooks/use-mobile.ts` yalnız başka ölü dosyalardan içe aktarılıyor | `sonner` bağlanır (K01). `drawer` (vaul), `popover`, `hover-card`, `dropdown-menu` Peek/alttan sayfa/menü için ui-sdk kararına kadar bekler. Kalanlar onayla silinir |
| Tasarım sistemi parçası, ekranlarda kullanılmıyor | `components/design-system/status-badge.tsx` | yalnız `status-badge.test.tsx:3` içe aktarıyor | Faz 3'te DESIGN.md "Status tag" olarak yeniden yazılır ve ekranlara bağlanır |
| İşlevsiz ama bağlı | `ui/toast.tsx`, `ui/toaster.tsx`, `hooks/use-toast.ts` | Radix `toast()` hiçbir yerde çağrılmıyor | K01 ile silinir (onayla) |
| Tüketicisiz | `app-shell/portal-session.tsx` (`usePortalSession` hiç çağrılmıyor); `app-shell.tsx:14,23` `embedded` prop'u; `portal-toolbar.tsx:94` `gmim_current_user` silme; `portal-toolbar.tsx:32` `?assistantId=` (API okumuyor) | grep | Kaldır |
| Kullanılmayan dışa aktarımlar | `period-service.ts:38` `getOpenPeriod`, `:129` `summarizePeriodMapping`; `people/types.ts:14` `PersonOption` (takvim kendi kopyasını tanımlıyor, `calendar-screen.tsx:63`); `tasks/schemas.ts:32` `TaskListQuery`; `nav-config.ts:44` `isManager` (dışarıda kullanılmıyor, `lib/authorization/roles.ts:9` ile ikiz) | grafik | Kaldır veya tek kaynağa bağla |
| Çağrısız API uçları | `src/app/api/route.ts` ("Hello, world!"); `api/ai-classify/route.ts` (istemci çağrısı yok, `z-ai-web-dev-sdk` kullanıyor, kullanıcı metni doğrudan istem içine giriyor `:32`) | `rg` çağrı sayımı 0 | Silme önerisi. `api/session` çağrısız ama ölçüm betikleri ve `SISTEM_DOKUMANTASYONU.md` kullanıyor; kalır |
| Arayüzsüz dallar | `api/export-excel/route.ts:22` (`tasks`), `:67` (`exams`) | arayüz yalnız `type=ranking` | Puan Tablosu tasarımında "indirme" menüsüne bağla ya da kaldır (karar) |
| Eski yapılandırma ve iskele | `tailwind.config.ts` (Tailwind 4 `@config` olmadan okumaz; `rg "@config"` boş); `Caddyfile`; `examples/websocket`; `mini-services/` (boş) | grep | Silme önerisi (onayla) |
| Kullanılmayan bağımlılıklar | canlı kodda hiç içe aktarılmayan: `@dnd-kit/*` (3), `@hookform/resolvers`, `@tanstack/react-table`, `@vercel/postgres`, `framer-motion`, `react-markdown`, `zustand`, `tailwindcss-animate`; yalnız ölü `ui` dosyalarında: 18 `@radix-ui/*`, `cmdk`, `embla-carousel-react`, `input-otp`, `next-themes`, `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `vaul`; `z-ai-web-dev-sdk` yalnız ölü uçta | betik sayımı | Faz 7'de `package.json` temizliği (yeni bağımlılık kararı gibi Fatih onayı) |

### 4.2 Tekrarlar (aynı iş birden çok yerde)

| Ne | Kopyalar | Not |
|---|---|---|
| Durum etiketi (metin + renk) | `dashboard-screen.tsx:12-18`, `tasks-screen.tsx:21-24`, `reports-screen.tsx:23`, `calendar-screen.tsx:151-153,161-163`, `approvals-screen.tsx:37` (Badge); kullanılmayan `design-system/status-badge.tsx` | Aynı durum dört farklı metinle yazılıyor ("Yanıt bekliyor", "Kişinin yanıtı bekleniyor", "Yanıtınız bekleniyor") |
| Tarih biçimi | 23 yer: `dashboard-screen.tsx:20,54`, `tasks-screen.tsx:25`, `points-screen.tsx:12`, `approvals-screen.tsx:37`, `portal-toolbar.tsx:165,168`, `announcements-screen.tsx:112,120`, `calendar-screen.tsx:128,420,437,444`, `reports-screen.tsx:24`, `fix-plan.ts:28`, `export-excel/route.ts:32,77` … | Üç biçim karışık: "11 Ara 2026", "11 Aralık 2026", "24.09.2026" (eleştiri Nielsen 4) |
| Rol adı | `desktop-sidebar.tsx:96-101`, `people-screen.tsx:28-33`, `announcements-screen.tsx:30-35`, `export-excel/route.ts:36,59` | Biri "Ar.Gör.", biri "Araştırma Görevlisi"; DUİM dekan istisnası yalnız birinde |
| Yönetici kontrolü | `lib/authorization/roles.ts:9`, `nav-config.ts:44`, `notification-link.ts:9`; satır içi `role !== 'user'`: `tasks-screen.tsx:29`, `task-form.tsx:18`, `calendar-screen.tsx:226`, `announcements-screen.tsx:41`, `portal-toolbar.tsx:123`, `management/layout.tsx:7`, `people/page.tsx:7` | 24 yer |
| Bölüm adları | `portal-client.tsx:12-15`, `app-shell.tsx:17-20` | |
| Etkin gezinme öğesi | `desktop-sidebar.tsx:12-14`, `mobile-bottom-nav.tsx:13-15` | |
| Kişi seçenekleri | `GET /api/assistants` ve `GET /api/people?mode=options`; tipler `people/types.ts:14`, `calendar-screen.tsx:63`, `use-task-reference-data.ts:5` | K18 |
| Parola alanını ayıklama (seçmek yerine silmek) | `add-assistant/route.ts:90`, `assistants/route.ts:36`, `login/route.ts:34`, `toggle-active/route.ts:43`, `toggle-role/route.ts:57` | Yeni alan eklenirse sızar; `select` ile çözülür |
| İstemci fetch + hata okuma | 23 kopya (K06) | |
| Uç hata eşleme kalıbı (`UnauthenticatedError` → 401, `AuthorizationError` → 403, `console.error` → 500) | 33 `route.ts` dosyasının hepsi | Tek sarmalayıcıya uygun |
| Boş durum bloğu | `categories-screen.tsx:24`, `announcements-screen.tsx:132`, `people-screen.tsx:98`, `calendar-screen.tsx:213`, `approvals-screen.tsx:37` | |
| Hata + "Yeniden dene" bloğu | 10+ ekran (`dashboard-screen.tsx:27-38`, `points-screen.tsx:20-22`, `tasks-screen.tsx:76` …) | |
| Sıra hesabı | `points/route.ts:34` (artan), `dashboard/route.ts:132` (azalan, K04), `dashboard/route.ts:83-94` (AG sırası) | Üç farklı yazım; tek "sıra" modülü |

### 4.3 Tasarım sistemi dikişi (seam) nerede olmalı

`codebase-design` dili: amaç küçük arayüzlü derin modüller. Bugün ekranlar 100-470 satırlık tek dosyalar; aynı karar (durum metni, tarih, rol, hata) her ekranda tekrar veriliyor. Bu yüzden değişiklik yerel değil.

| Modül (öneri) | Arayüz | İçinde saklanan | Neden derin |
|---|---|---|---|
| `src/lib/format.ts` | `formatDate(d, 'short'\|'long'\|'relative')`, `formatPoints(n)`, `roleLabel(role, department)`, `statusLabel(status, perspective)` | Türkçe yerel ayar, DUİM dekan istisnası, AG/Y bakış açısına göre durum cümlesi | 23 tarih, 4 rol, 5 durum kopyası tek yere iner |
| `src/lib/api-client.ts` | `apiFetch<T>(url, init?)` | JSON olmayan yanıt, hata kodu → Türkçe mesaj, 401'de girişe dönüş | 23 kopya biter; K06 tek yerde çözülür |
| `src/lib/query-keys.ts` | `keys.tasks.list(...)`, `invalidateAfter('taskResponded', dept)` | Hangi işlemin hangi listeyi bayatlattığı | K03 tek yerde; iyimser güncelleme için temel |
| `src/components/design-system/` | Parçalar alana özgü değil: `Row({title, meta, value, status, href})`, `RecordGrid({rows})`, `FocusCard`, `ActionBar`, `MonthGrid`, `PointRow`, `StatusText`/`StatusTag`, `NavItem`, `Notice` | §9.1 yazı rolleri, §9.2 boşluklar, §9.5 renk görevleri, 44 px hedefler | Ekran DTO'yu parçaya uyarlar; parça hiçbir API tipini bilmez |
| Peek kabı | `<RecordContainer>`: masaüstünde panel, telefonda sayfa/alttan sayfa | Odak tuzağı, Esc ile geri dönüş, `?peek=` | İki adaptör var (panel ve sayfa, §9.3): gerçek dikiş |
| Sunucu: `withRoute(handler, { roles })` | Uç yalnız iş mantığını yazar | Oturum, rol, bölüm, hata zarfı, günlük | 33 kopya; ama tüm uçlara dokunur, ayrı fazda |

Silme testi: bugünkü `StatusBadge` silinse hiçbir karmaşıklık geri gelmez (kullanılmıyor). `format.ts` ve `apiFetch` silinse karmaşıklık 20+ yere geri döner: bunlar yerini hak eder.

### 4.4 Tasarım sistemi durumu (sayılar)

| Ölçü | Değer | Kanıt |
|---|---|---|
| `components/design-system/` | 1 bileşen (`status-badge.tsx`, kullanılmıyor) + 3 test | dizin listesi |
| `components/ui/` | 47 dosya; 17'si canlı, 30'u erişilmez | grafik |
| CSS token'ları | `globals.css` `:root`'ta 51 değişken (shadcn + özel); DESIGN.md'de 35 renk + 10 yazı rolü + 5 köşe + 8 boşluk; eşleşen ad yok denecek kadar az | `globals.css:65-185`, DESIGN.md önsöz |
| Sabit renk (token dışı) | 6: `text-white` 4 (`portal-toolbar.tsx:141`, `app-shell.tsx:35`, `portal-client.tsx:43`×2, `:45`), `border-amber-500/40` 1 (`import-screen.tsx:58`); token dışı `oklch/hex` 0 (ekran kodunda) | `rg` |
| Yazı boyutu | 7 boyut kullanılıyor (`text-xs` 58, `text-sm` 112, `text-base` 13, `text-lg` 14, `text-xl` 3, `text-2xl` 16, `text-3xl` 3); keyfi `text-[10px]`/`[11px]` 3 | `rg` |
| `tabular-nums` | 12 yer, hepsi sayı hücresi ya da metrik; `body`'de yok (§9.1'e uygun başlangıç) | `rg` |
| `transition-all` | `button.tsx:8` (canlı) + 7 ölü `ui` dosyası | `rg` |
| Yazı tipi | Geist (`layout.tsx:2-14`); DESIGN.md Inter + IBM Plex Mono | |

## 5. Modern Web Guidance (legacy-scan)

Komut: `npx -y modern-web-guidance@latest legacy-scan src --json`. Ağ vardı. 168 dosya tarandı, 50 belge/test atlandı, 38 rehber / 52 kesin kural (katalogun ~%20'si). **3 bulgu, üçü de doğrulandı** (2026-11-30 taramasıyla aynı; yeni bulgu yok).

| Bulgu | Yer | Doğrulama | Sonuç |
|---|---|---|---|
| Koyu tema düğmesi `localStorage` + `.dark` sınıfı kullanıyor, `<meta name="color-scheme">` güncellenmiyor | `components/app-shell/portal-toolbar.tsx:88` | `layout.tsx` içinde `color-scheme` meta ve CSS `color-scheme` yok. Kural `keepWhen` koşulu tutuyor | **Kalır** (K09 ile aynı kök) |
| `[...dizi].sort()` yerine `toSorted()` | `features/calendar/components/calendar-screen.tsx:346` | Gerçek dizi kopyası. `tsconfig` `lib: esnext` (ES2023 tipleri var); `toSorted` 2026-12 itibarıyla geniş destekli | **Kalır**, P3, görünmez |
| Aynı | `features/reports/exam-supervision-report.ts:87` | Sunucu kodu (Node 20+), dizi | **Kalır**, P3 |

Yanlış pozitif: yok. Not: tarama katalogun yalnız deterministik kısmını kapsar; Peek (popover/anchor), koyu tema ve form doğrulama kararları tasarım fazında `search`/`retrieve` ile ayrıca alınmalı (eleştiri 5b).

## 6. Önerilen faz kesimi (spec yazarı için girdi)

Kurallar: her faz kendi başına yayınlanır, build ve testler yeşil kalır, tutarlı bir dosya kümesine dokunur. Her fazda önce test yazılır (TDD), sonra kod. Şema değişikliği hiçbir fazda gerekmiyor.

| Faz | İş | Dosyalar / alan | Önce yazılacak testler | Risk |
|---|---|---|---|---|
| **0. Saf düzeltmeler** (eleştiri P0/P1'in tasarımsız kısmı) | Sonner `Toaster` kökte (K01); giriş hatası alan altında; `apiFetch` + sunucu hata zarfı yalnız İngilizce/ham mesajlı uçlarda (K06); sorgu anahtarı modülü ve geçersiz kılma tablosu (K03); ana sayfa sıralaması artan, gerçek sayı, açık sayısı `count` (K04); dönem taşıma sunucuda hesaplanır (K02); `getSessionUser` `cache()` (K07); AG girişte Ana Sayfa'ya (eleştiri #6) | `src/app/layout.tsx`, `components/ui/sonner.tsx`, `src/app/portal-client.tsx`, `src/lib/api-client.ts` (yeni), `src/lib/query-keys.ts` (yeni), `features/*/queries/*`, `api/dashboard/route.ts`, `api/reset-period/route.ts`, `features/periods/server/period-service.ts`, `lib/auth/session.ts` | (a) kök layout `ui/sonner`'ı içe aktarır ve `toast.error` DOM'a düşer (render testi); (b) `apiFetch`: JSON olmayan 504, 401 → giriş, kod → Türkçe; (c) "kabul sonrası puan ve takvim geçersiz", "onay sonrası görev listesi geçersiz" anahtar testleri; (d) `dashboard` route: 1. = en düşük puan, `count` gerçek; (e) `reset-period`: gövdeye sahte `carryOverPoints` konsa da veritabanı değeri yazılır | Düşük. K02 canlı puana dokunur: staging'de dry-run ile doğrula |
| **0a. Kayda giden bağlantılar** (eleştiri Faz 0a, ADR-0006 madde 4) | `GET /api/tasks/[id]` rol bilinçli (AG yalnız kendi görevi); en sade `/tasks/[id]` sayfası (bugünkü bileşenlerle, sonra Faz 5'te yeniden çizilir); `notificationHref` `relatedId` kullanır; e-posta kayıt bağlantısı; girişten sonra `next` adresine dönüş (yalnız iç yol) | `notification-link.ts`, `lib/email.ts`, `task-service.ts` e-posta metinleri, `src/app/(portal)/tasks/[id]/page.tsx` (yeni), `src/app/api/tasks/[id]/route.ts` (yeni), `portal-client.tsx`, `src/app/page.tsx` | (a) `notificationHref` görev/sınav/duyuru için kayıt yolu; (b) e-posta metni `/tasks/<id>` içerir; (c) **AG başkasının görevini isterse 404/403 ve yanıtta alan yok**; (d) `next=https://dış.site` reddedilir | Orta: yeni uç görünürlük kuralına girer |
| **1. Test zemini** | Kaynak metni arayan 5 tasarım testini render testleriyle değiştir (K14); görünürlük matrisi testi: her GET ucu × 4 rol → izinli alan listesi (K30); `login`, `logout`, `session`, `sync-workbook` uç testleri; ekran karakterizasyonu: her ekran için AG ve Y'de görünen bölümler, boş/hata/yükleniyor durumları | `src/**/*.test.ts(x)`, `src/test/` | Bu fazın kendisi testtir. Bitti ölçütü: tasarım sınıf adları değişince hiçbir test kırılmaz, rol sızıntısı eklenince en az bir test kırılır (bilerek bozarak denenir) | Düşük |
| **1b. Algılanan hız** (paralel yürüyebilir) | Kenar çubuğu/alt gezinmede hover/odak ön-yükleme; `staleTime` 5 dk + önceki veri; bildirim yoklaması aralıklı; Puan Tablosu `groupBy` (K17); `/api/assistants` yerine `people?mode=options` (K18); e-posta `after()` ile (K19). Bölge taşıma repo sahibinin kararı | `components/navigation/*`, `app-shell/query-provider.tsx`, `features/*/queries/*`, `api/points/route.ts`, `use-task-reference-data.ts`, `api/supervisor-assign/route.ts` | `points` route: aynı yanıt şekli (karakterizasyon), sorgu sayısı; ön-yükleme hook testi | Düşük; ölçüm `docs/design/olcum/navtiming.mjs` |
| **2. Token, yazı tipi, kabuk** | DESIGN.md token'ları tek kaynak, tuval adları eşlenir (K21); `[data-department]` altında `--primary`/`--ring`; Inter; yazı rolleri utility'leri; açık kenar çubuğu; tek hesap menüsü; tema ilk boyamadan önce + `color-scheme` (K09); `error.tsx`/`loading.tsx` kabuk içinde doğru, kök hata ve 404 (K10); tek ürün adı | `src/app/globals.css`, `src/app/layout.tsx`, `components/app-shell/*`, `components/navigation/*`, `components/ui/button.tsx`, `src/app/error.tsx`, `global-error.tsx`, `not-found.tsx` (yeni) | token testi yeni adlarla (DESIGN.md önsözünden üretilen liste); kabuk render testi: bölüm rengi `[data-department]` altında; hidrasyon testi (sunucu ve istemci ilk render aynı); axe 0 | Orta: her ekran görünüşü değişir; görsel karşılaştırma `olcum/capture.mjs` |
| **3. Tasarım sistemi parçaları** (ekranlardan önce) | `format.ts`, `StatusTag`/`StatusText`, `Row`, `RecordGrid`, `FocusCard`, `ActionBar`, `MonthGrid`, `PointRow`, `PersonRecord`, `Notice` (toast "Geri al"), `NavItem`, `Dialog`/`BottomSheet` sarmalayıcıları; `@ui-sdk/react` sabit sürüm kararı (yeni bağımlılık: Fatih onayı) | `src/components/design-system/*`, `src/lib/format.ts` | Her parça için render testi: §9.1 rolleri, satırda en fazla 3 parça, 44 px hedef (telefon), klavye; `format.ts` tablo testleri (Türkçe ay, DUİM dekan) | Düşük: henüz ekranlara bağlı değil |
| **4. Bağlantılı içerik ve Peek** | `EntityLink`, `PeekCard`, `RecordContainer` (panel/sayfa), `?peek=`; rol bilinçli özet uçları (kişi, sınav); AG için yalnız ad/puan/sıra | `src/components/entity/*` (yeni), `src/app/api/people/[id]/summary/route.ts`, `src/app/api/exams/[id]/route.ts` (yeni) | Görünürlük matrisi testine yeni uçlar **önce** eklenir; Esc odağı geri verir; dekan `?department=` korunur | Orta: yeni veri yüzeyi |
| **5. Ekranlar** (sıra ADR-0006 önceliği) | 5.1 Gelen (Ana Sayfa) + görev kaydı; 5.2 Görevler (filtre alttan sayfası, form penceresi); 5.3 Onaylar (seçim + eylem çubuğu + ret gerekçesi + geri al, K25); 5.4 Takvim (ay ızgarası, en yakın olaylı ay, K23); 5.5 Puan Tablosu + kişi kaydı; 5.6 Duyurular; 5.7 Personel (tablo + "⋯", K08 transaction); 5.8 Hesap + bildirim listesi + yardım (AG'ye de); 5.9 yönetim ekranları (Dönem, Barem + K15, Aktarım, Telafi, Raporlar + K22); 5.10 giriş ve bölüm seçimi | her alt faz kendi `features/<alan>/` dosyaları | Her alt fazdan önce o ekranın Faz 1 karakterizasyon testi yeşil olmalı ve yeni görünüm için davranış testleri (AG/Y farkı, boş/hata, klavye) eklenir; Onaylar için toplu onay uç testi | Ekran başına orta; alt fazlar ayrı yayınlanır |
| **6. Hareket ve cila** | Eleştiri bölüm 6 tablosu; break-ui düzeltmeleri; K20 artakalanlar | `globals.css`, parçalar, ekranlar | `prefers-reduced-motion` karşılıkları; worst-case veri taşma 0 | Düşük |
| **7. Temizlik** | 4.1 silme listesi (onayla), bağımlılık temizliği, lint kurallarını geri açma (K13), `withRoute` sarmalayıcısı (K11 sunucu kısmı), `resolveDepartment` (K24) | `components/ui/*`, `package.json`, `eslint.config.mjs`, `tsconfig.json`, `src/app/api/**` | Faz 1'in matris testi bütün uçlarda yeşil kalır | Orta (`withRoute` tüm uçlara dokunur) |

Bağımlılık sırası: 0 → 0a → 1 → (1b paralel) → 2 → 3 → 4 → 5.x → 6 → 7. Faz 5'in alt fazları birbirinden bağımsızdır; Faz 3 ve 4 bitmeden başlamaz.

## Dışarıda kalan

- Tarayıcıda yeni ölçüm yapılmadı (axe, Playwright, hız). Ekran gözlemleri 2026-11-30 eleştirisinden. En iyi sonuç için Faz 0 sonunda `docs/design/olcum/` betikleri yeniden koşulmalı (bedel: dev sunucu + staging hesabı, yaklaşık bir saat).
- DUİM, `baskan` ve `dekan` ekranları kodla okundu, görüntülenmedi.
- Production fonksiyon bölgesi ve production veritabanı bölgesi doğrulanmadı (yalnız staging `.env.local` sunucu adındaki bölge sözcüğü okundu).
- Hidrasyon uyumsuzluğu (K09) kod okumasıyla bulundu; tarayıcı konsolunda gözlenmedi.
- K16 (pasif kişinin girişi) ve dışa aktarma dallarının kaderi Fatih kararı bekliyor.
- Ölü kod silme ve bağımlılık temizliği yalnız liste olarak önerildi; hiçbir şey silinmedi.
