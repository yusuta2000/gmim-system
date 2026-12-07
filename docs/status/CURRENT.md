# Güncel Proje Durumu

**Son doğrulanan tarih:** 2026-12-07

**Son doğrulanan uygulama commit'i:** `b3f8569` · Güncel barem onayı, temsilci puanı, ilgili bölümün yenilenmesi ve eski gözetmene sınav bildirimi. [Canlı ve staging yayın kontrolleri](https://github.com/yusuta2000/gmim-system/commits/main/).

Bu dosya projenin tek güncel durum panosudur. Logbook ve archive kayıtları tarihsel kanıttır; aktif iş listesi değildir.

## Ortamlar

- Production: `https://itudfportal.vercel.app`
- İzole staging: `https://itudfportal-staging.vercel.app`
- Staging ayrı Neon branch ve ayrı Vercel projesi kullanır.
- GMİM staging demo profilleri 200–500 puana ve 58–150 toplam göreve yayılıyor. Ar.Gör ve Temsilci test hesaplarının ikisi de 400 puanda, sırasıyla 72 ve 132 onaylı görevli. [Ölçüm](../logbook/2026/2026-12-04-staging-gorev-yogunlugu.md).
- Production üzerinde E2E hesabı veya test verisi oluşturulmaz.

## Tamamlanan ana yetenekler

- GMİM/DUİM bölüm izolasyonu ve `user`, `admin`, `baskan`, `dekan` rol yetkilendirmesi.
- HttpOnly session ve Argon2 password hash temeli.
- Görev, puan, onay, dönem, içe aktarma, sınav, program, duyuru ve personel akışları.
- Responsive AppShell, dashboard, tasks, points, calendar ve yönetim rotaları.
- Mobil dashboard/görev taşma düzeltmeleri.
- İzole staging üzerinde yedi rol/bölüm hesabı ve tekrar kullanılabilir hesap reset aracı.
- İnsan ve AI için canonical README/index/current/logbook/ADR/runbook proje hafızası ve executable doküman doğrulaması.
- Generated/upload/local DB/tool artifactlerinin Git'ten çıkarılıp ignored yerel klasörlerde korunması.
- Tracked teknik doküman ve kullanım kılavuzu üreticilerinden gerçek/default credential değerlerinin kaldırılması.
- Ana takip Excel'inden bölüme özel tam görev/puan yeniden-eşitlemesi: `scripts/sync-gmim-from-excel.mjs` (dry-run/yedekli) ve portal `/api/sync-workbook` + import ekranı kartı.
- Yöneticiler (temsilci/başkan/dekan) kendilerine atanan görevi Görevler ekranından kabul/ret edebilir.
- E-posta bildirimleri (Gmail SMTP, `src/lib/email.ts`): görev ataması ve gözetmenlik → atanan kişi; kabul/ret ve onay bekleyen görev → bölüm temsilcileri; görev onayı → görev sahibi; duyuru → bölümün tüm aktif ar.gör/temsilcileri (BCC). İşlemi yapan dahil; başkan/dekan mail almaz. Başarılı gönderim Vercel Logs'ta `E-posta gönderildi`. Ayar yalnız production Vercel projesinde (`GMAIL_USER`, `GMAIL_APP_PASSWORD`); staging mail atmaz.
- Yurtdışı Telafisi (`/management/absence`): dönen kişiye, aralıkta tüm süre bulunanlardan en az puan alanın puanı temsilci onayıyla eklenir.
- Puanı temsilci belirlesin: ar.gör puansız kayıt bildirebilir; Onaylar ekranında temsilci puanı girer/düzeltir ve onaylar.
- Gözetmenlik: Takvim'de sınava tıklayınca ayrıntı penceresi (gözetmen durumları, reddedenler, "Gözetmen ekle"). Gözetmenlik `assigned` görevdir; puan kabulde eklenir, ret/silme kişiyi sınavdan çıkarır (bağ: görev notunda `[SINAV] <examId>`). Puan, atamada seçilen barem kategorisinden gelir (öneri: `features/calendar/barem.ts`, gün/saate göre); aynı gün ikinci sınavda onay, aynı derste çift puan uyarısı; "Sınavı sil" bekleyenleri kaldırır, kabul edilenleri korur.
- Takvim (2026-12-03): sınav/görev tıklanınca yerinde kart (telefonda alttan), görevler takvimde "tüm gün", yönetici için "Kimin takvimi" ve Personel'de "Takvimini gör", gözetmen seçicide boş/dolu; Ar.Gör kendi sınavındaki diğer gözetmenleri adıyla görür; Temsilci başka Temsilcinin rolünü kaldırabilir (ADR-0002 9a, 1a, 1b). Kanıt: [logbook](../logbook/2026/2026-12-03-takvim-kart-ve-kisi-takvimi.md).
- ui-sdk (2026-12-03): `@ui-sdk/core` ve `@ui-sdk/react` 0.1.0-beta.23 sabit sürüm (ADR-0004 3a). Takvimde etkinlik kartı Popover, telefon kartı Drawer (sürükleyerek kapanır), gözetmen seçici Select (arama, iki satır, bir Esc bir katman). Kanıt: [logbook](../logbook/2026/2026-12-03-ui-sdk-takvim-gecisi.md).
- Tema (2026-12-04, ADR-0018): Sistem (varsayılan, cihaz ayarını canlı izler), Açık, Koyu; hesap menüsü ve Hesap ekranı. Koyu temada durumlar, bölüm tonu, seçili/üzerine gelme zeminleri ve yüzen katmanlar kendi değerinde.
- Yöneticilere her ekranda "?" kullanım yardımı (`components/app-shell/page-help-content.ts`).
- Raporlar (`/management/reports`, yalnız yöneticiler): "Değişiklikler" (`src/features/reports/changelog.ts`; her kullanıcıya görünen değişiklikte en üste kayıt eklenir) ve "Gözetmenlik kontrol listesi" (`/api/reports/exam-supervision`). "Düzeltme planı" sekmesi yalnız Y.Tarık MUTLU ve Sinan COŞKUN hesaplarına görünür (e-posta kontrolü `features/reports/server/load-report.ts`; diğer herkese `/api/reports/fix-plan` 404): 2026-09-01'den beri çift kayıt ve yanlış barem puanları için adım adım düzeltme önerisi ve kişi bazında puan etkisi. "Seçilenleri düzelt" düğmesi seçilen satırları uygular (`/api/reports/fix-plan/apply`, aynı iki hesap): çift kayıtta görevi siler (`deleteTask`), yanlış puanda `correctTaskPoints` ile görevin puanını/baremini düzeltir, onaylıysa toplamı farkı kadar değiştirir, kişiye bildirim gider, görev notuna düzeltme yazılır; kapalı dönem ve arada değişen görevler atlanır. Henüz gerçek veride çalıştırılmadı.

## Son doğrulama kanıtı

- 2026-12-08 · Ana oturum. E5 Takvim kararlaştı: amaç "işi dağıtırken kimin ne zaman müsait olduğunu göstermek"; eksen role göre ([ADR-0039](../decisions/ADR-0039-takvim-ekseni-role-gore.md)); sıra E3.7 → E5 → E4. Gerçek parçalarla geliştirme prototipi (`/calendar/prototip`, git dışı tutulur, E5 bilet 14'te silinir). [Spec](../specs/2026-12-08-e5-takvim.md) ve 14 bilet (`.scratch/e5-takvim/`), gece koşusu brifi (`.scratch/e5-takvim/YONETIM.md`, Gemini/T3 Code). E3.7 main'e birleşti, dalı silindi; ADR numara çakışmaları çözüldü. Gemini'nin `67c49b3` commit'inin kırdığı gezinme kuralı testi düzeldi. Fizik 1 teşhisi koddan yapıldı (veri doğrulaması açık). [İstişare](../istisare/2026-12-07-e5-takvim/sozlesme.md).
- 2026-12-07 · E3.6 tasarım düzeni bitti; Fatih kapattı ve main'e birleşti (push yok). Açılış hâli ölçümü E3.7'nin ilk biletine devredildi. DESIGN.md arayüz ve kullanım için tek kaynak ve kalıp kataloğu (ADR-0031, 0033), etki taraması `docs:check`'te (ADR-0032), kanıt kapısı (ADR-0034: kalıp testi, envanter, skill kanıtı), düzeltme defteri. Kabul sınavı: kalıp testi ve envanter E3.5 öncesi `e2ce3d4`'te Sıra yan kabını ve Görevler tam sayfasını **kırmızı** verdi (liste + kayıt masaüstü 2 → 4), uçta **yeşil**. İkinci, bağımsız mutabakat 27/27 kapalı; işaretsiz değişmiş karar kaydı 8 → 0; üzerine gelme genişliği 3 → 1. Açık işlere değişiklik bildirimi yazıldı. 2918 test, typecheck, build, docs:check temiz. Yeni karar ADR-0035 (anahtar tam yuvarlak). [Kanıt](../logbook/2026/2026-12-07-e3-6-tasarim-duzeni.md).
- 2026-12-06 · E3.5 bilet 09 ikinci geçiş, `worktree-agent-ac163231ad3933c0b` dalında `e3-5-gezinme` (`bcb8051`) üstünde; push yok. Gezinme yürüyüşü (GMİM, Ar.Gör ve Temsilci; Fatih'in kararıyla başkan, Dekan ve DUİM koşulmaz): 36 geçiş ölçüldü, kopuk **0**, kopuk satır 0/99 (denetimde 24/35). Düzeltilenler: "Kendi ekranında aç"ın geri adı kaynak ekran ("‹ Gelen kutusu"), telefonda duyuru açılınca odak başlığa, Personel ve Sıra bölmesinde onay bekleyen görevin karar çubuğu. G40 ölçüm adresi bilet 13'e göre (G40b eklendi). Kural testinin izin listesi boş. Yardım metinleri ve değişiklik günlüğü yazıldı. Kayıt: [logbook](../logbook/2026/2026-12-06-e3-5-gezinme-uygulama.md).
- 2026-12-06 · E3 main'e birleşti (yerel, push yok; `1aaaf99`); main'de 2710 test, build, docs:check temiz. E3.5 gezinme denetimi: 42 geçiş, 35'i her rolde ve iki genişlikte ölçüldü, 24'ü kopuk; kök nedenler: kişi kaydının tek adresi Personel ekranı, kaydın kaynağa değil kendi listesine dönmesi, oturumu atlayan tetikler. Kural ADR-0029 (kayıt kaynak ekranda açılır, menü değişmez), AGENTS.md altın kural 8. Spec ve 9 bilet `ready-for-agent` (bağımsız okumanın 3 engelleyici ve 11 önemli bulgusu işlendi); kod değişmedi. [Kanıt](../logbook/2026/2026-12-06-e3-5-gezinme-denetimi.md).
- 2026-12-05 · Ana oturum. E1 ve E2 yerel main'e birleşti (push yok; main origin'den 71 commit ileride). E3 Tek kişi kaydı ve Personel rehberi `claude/e3-kisi-kaydi-ve-rehber-f4003d` dalında yerelde doğrulandı (12 commit, 01–07 resolved); birleştirme Fatih'in onayını ve ADR-0027'nin main'e commit'ini bekliyor. Yeni kararlar: ADR-0026 (geliştirme sunucusunda Turbopack disk önbelleği kapalı), ADR-0027 (görsel biçimi tasarım skill'leri seçer). Sıradaki iş E3.5 gezinme denetimi ve kuralı (ekran listesi), sonra E4. [Kanıt](../logbook/2026/2026-12-05-ana-oturum-e2-e3-koordinasyon.md).
- 2026-12-05 · E3 Tek kişi kaydı ve Personel rehberi, `claude/e3-kisi-kaydi-ve-rehber-f4003d` dalında yerelde doğrulandı (main `644f1b3` üstünde); main'e birleştirme ve push Fatih'in gözünü bekliyor (ADR-0028). Kişi kaydı tek adreste (`/people/<id>`), kişi için önizleme paneli yok, geri bağlantısı kaynağın adıyla; Personel geniş ekranda solda kişiler sağda kayıt; kayıtta adalet şeridi ve bu dönemin bütün görevleri ("Tümü" yerinde); yönetim işleri kayıt başında da. Adres biçimi 4 → 1, kap 3 → 1, T2 kişi tarafı 2 → 1 ekran değişimi (kayıtta bütün görevlere 0), bağlam kaybı 1 → 0. Test 2709 geçti; tip, lint, build temiz; docs:check ve belge testi yalnız ADR-0027 bağlantısında düşüyor (ADR-0027 main'e commit'lenmeyi bekliyor). Taşma 0 (320–1440, açık/koyu). [Kanıt](../logbook/2026/2026-12-05-e3-kisi-kaydi-ve-rehber.md).
- 2026-12-05 · E2 Görevlendirme sırası, `claude/e2-gorevlendirme-sirasi-8814e0` dalında yerelde doğrulandı (main `5373cf7` üstünde); main'e birleştirme ve push Fatih'in gözünü bekliyor. Puan Tablosu → Görevlendirme sırası: eşit pay, paydan sapma (yalnız işaretli sayı; Fatih çubuğu ve şeridi istemedi), bu dönem görev sayısı ve son görev, "Sizin yeriniz", Excel'de aynı sütunlar (ADR-0025; biçim ADR-0027'ye göre bilet 07'de seçildi). H1 2/3 → 3/3, D1 hayır → evet, Y8 dil notu kapandı. Test, tip, lint, build, docs:check temiz; taşma 0 (320–1440, açık/koyu). [Kanıt](../logbook/2026/2026-12-05-e2-gorevlendirme-sirasi.md).
- 2026-12-04 · E1 Onaylar kuyruğu, `e1-onaylar-kuyrugu` dalında yerelde doğrulandı; main'e birleştirme ve push Fatih onayını bekliyor (ADR-0024). Masaüstünde liste ve kayıt yan yana, kaydın içinde kişinin dönem görevleri ve benzerleri, "Tümü" yerinde, telefonda tam sayfa kayıt. T-5: ekran değişimi 2 → 0, ulaşılabilir görev 1/30 → 30/30, karar çubuğu her adımda, bağlam kaybı 0. 2644 test, tip, lint, build, docs:check; bağımsız görsel inceleme bulguları düzeltildi. [Kanıt](../logbook/2026/2026-12-04-e1-onaylar-kuyrugu.md).
- 2026-12-04 · Yerelde doğrulandı, commit bekliyor. Mimari derinleştirme A–E (Raporlar onaylı etki, eski gözetmen ataması, ortak seçici, Görev geçmişi, açılış kaynağına dönüş). 151 dosyada 2516 test, tip, lint, build, docs:check; Temsilci ve Dekan ile 1440/390 tarayıcıda geçmiş ve dönüş yolu. İzole PostgreSQL yarışı yapılamadı (makinede PostgreSQL yok). [Kanıt](../logbook/2026/2026-12-04-mimari-inceleme.md#2026-12-04--uygulama-ve-doğrulama).
- 2026-12-04 · Ürün temeli onaylandı, yalnız belge; kod değişmedi. PRODUCT.md'ye amaçlar ve ölçütler eklendi. Yeni belgeler: iş envanteri, nesne haritası, değişmezler, gezinme modeli, ekran listesi. Yeni karar ADR-0023. Yürüyüşte 12 ölçütün 8'i tutmuyor. Sıradaki iş E1, Onaylar kuyruğu. Şema paketi (Ş1–Ş3) repo sahibine gidecek. [Kanıt](../logbook/2026/2026-12-04-urun-temeli.md).
- 2026-12-04 · Personel kişi kaydı ve görev önizlemesi yerelde doğrulandı (ADR-0022). Görev masaüstünde sağda, telefonda alttan açılıyor. Beş tarayıcı profilinde kişi, kaydırma ve odak korundu. 150 dosyada 2481 test, lint, tip, build ve belge kontrolü geçti. [Kanıt](../logbook/2026/2026-12-04-personelden-gorev-ayrintisi-incelemesi.md#2026-12-04--uygulama-ve-doğrulama).
- 2026-12-04 · Yerelde doğrulandı, commit bekliyor. Görev penceresi (ADR-0021): kişi listesi görevlendirme sırasına göre (sıra, ad, puan, arama), puan tek "Barem" sorusu ve barem/puan seçilmeden görev gönderilmiyor, tür baş satırında, pencere masaüstünde üstten sabit, telefonda listeler alttan. 36 durum önce/sonra ölçüldü (açılan liste düğmenin 4 px altında, ekranda; hata hâlinde pencere yerinde); 2481 test, tip, görev dosyalarında lint temiz. [Kanıt](../logbook/2026/2026-12-04-gorev-penceresi.md).
- 2026-12-04 · Yerelde doğrulandı. Puan önizlemesi ve Hesap ortak puan özeti ve döküm kullanıyor, Hesap ayarları dökümün üstünde. Zil bildirimlerinde yatay kaydırma kalktı ve eşleşen onay bildirimi ilgili görevi açıyor. 180 Puan ve Hesap, 32 bildirim durumu ölçüldü. [Puan ve Hesap](../logbook/2026/2026-12-04-puan-onizlemesi-ve-hesap-incelemesi.md) · [Bildirim](../logbook/2026/2026-12-04-bildirim-paneli.md).
- 2026-12-04 · Renk stili "Camgöbeği, tek aile", tam koyu tema ve Sistem/Açık/Koyu tema (ADR-0018). Koyu temada her rol kendi değerinde; aynı 80 ekranda koyu yazı rengi sayısı 289 → 380 (açıkla eşit), koyuda eksik renkli ekran 36 → 0, taşma 0; sarsma testi 7/7; 149 dosyada 2460 test, lint, tip, build, docs:check. [Kanıt](../logbook/2026/2026-12-04-renk-ve-koyu-tema.md).
- 2026-12-04 · Yerelde doğrulandı. improve-ui tur 2 (ADR-0017): listeler masaüstünde tam genişlik ve tek satır, ana düğme her sayfada aynı yerde, kayıt paneli sayfayı itmiyor ve görünüm satırının altında açılıyor, kayıt değerleri tek stil ve eylemler panel başında, takvim kartı anında ve "Aç", sayfa boyu pencere boyunda. 148 dosyada 2445 test, tip, lint, build, docs:check; 90 satırlık önce/sonra ölçümü (axe 2 → 1, taşma 0) ve sarsma testi (7/7). [Kanıt](../logbook/2026/2026-12-04-improve-ui-tur2.md).
- 2026-12-03 · Yerelde doğrulandı, main'e gönderildi. Arayüz Linear ölçülerine hizalandı (ADR-0012): metin rolü boyut + ağırlık + koyuluk taşır, üç koyuluk basamağı, değişken Inter, süre token'ları, masaüstü Peek animasyonsuz; tek Alan ve Durum modülü; 38 kullanılmayan `ui/` dosyası ve `framer-motion` silindi. 141 dosyada 2360 test, lint, tip kontrolü, build, docs:check ve 32 ekranlık önce/sonra ölçüm (axe 0) geçti. [Kanıt](../logbook/2026/2026-12-03-arayuz-derinlestirme.md).
- 2026-12-03 · Yayın paketi `b3f8569`. Güncel barem teklifi yeniden onaylanıyor, temsilci puanı yazımdan önce denetleniyor, görev yanıtı doğru bölümü yeniliyor ve eski gözetmen sınav değişikliği bildirimi alıyor. 141 dosyada 2370 test, lint, tip kontrolü, build ve izole PostgreSQL ile Chromium doğrulaması geçti. [Kanıt](../logbook/2026/2026-12-03-mimari-derinlestirme-ucuncu-inceleme.md#2026-12-03--uygulama-ve-doğrulama).
- 2026-12-03 · Yerelde doğrulandı. Görevler’in ön yüklemesi, gözetmen uygunluğu, gerçek görev kararı puanı ve tam sınav kimliğiyle arama. 141 dosyada 2350 test, lint, tip kontrolü, build ve Chromium kontrolleri geçti. [Kanıt](../logbook/2026/2026-12-03-mimari-derinlestirme-ikinci-inceleme.md#2026-12-03--uygulama-ve-doğrulama).
- 2026-12-03 · `44d8124` yayın paketi: Açık sınav kaydı ve bölüm listesi birlikte yenileniyor, Takvim gerçek sınava bağlı görevleri ortak kuralla ayırıyor, Raporlar yarışta değişen düzeltmeyi atlıyor ve kayıt gezinmesi ortak davranışı kullanıyor. 141 dosyada 2328 test, lint, tip kontrolü, build, yerel PostgreSQL ve Chromium doğrulaması geçti. [Kanıt](../logbook/2026/2026-12-03-mimari-derinlestirme-kararlari.md#2026-12-03--uygulama-ve-doğrulama)
- 2026-12-03: Kişi takvimi aynı ayı ve tek görev isteğini kullanıyor. Baremli 0 puanlı bekleyen görevin kayıt ve önizleme kararları açıldı. Gözetmen atamasının ortak kontrolleri ile barem ve aynı gün okumaları sınav kilidinin alındığı işlemde. 141 dosyada 2313 test, tip kontrolü, lint, build, izole PostgreSQL ve Temsilci/Ar.Gör tarayıcı doğrulaması geçti. [Kanıt](../logbook/2026/2026-12-03-ambition-mimari-istisare.md#2026-12-03--uygulama-ve-doğrulama).
- 2026-12-03: `vitest` 141 dosya / 2272 test, `tsc`, `eslint` geçti; yerel dev + staging verisiyle Temsilci 1440 ve Ar.Gör 390/1440 tarayıcı denemesi (yazma yok).
- 2026-11-30: `vitest` 48 dosya / 255 test, `tsc`, `eslint`, `docs:check`, `next build` geçti; Vercel production + staging success; dağıtılmış staging'de ADR-0002 kuralları Ar.Gör/Temsilci hesaplarıyla doğrulandı.
- 2026-11-18: `vitest` 39 dosya / 193 test, `tsc`, `next build` geçti; üç commit Vercel production ve staging'de deploy edildi.
- 2026-10-28: `vitest` 38 dosya / 184 test, `tsc`, `next build` geçti; dört commit Vercel production ve staging'de deploy edildi.
- 2026-10-21: `vitest` 37 dosya / 171 test, `tsc`, `next build`, docs doğrulaması geçti; production'da test görevi maili İTÜ adresine ulaştı.
- `bun run docs:check`: 0 hata.
- `bun run test`: 36 test dosyası, 172 test geçti.
- `bun run typecheck`: geçti.
- `bun run lint`: geçti.
- `bun run build`: Next.js 16.2.10 ile 43 rota üretildi.
- Chrome staging: yedi hesabın girişi, bölüm sınırları ve dekan geçişi geçti.
- Chrome staging: dashboard/tasks 320, 375, 390, 768, 1024 ve 1440 px genişliklerde yatay taşma üretmedi.
- Chrome staging: 2 puanlık görev oluşturma → temsilci onayı → puan yansıması geçti.

## Açık kapılar

- Rol görünürlüğü (ADR-0002) canlıda; giriş güvenliği (pasif kişi girişi, oturum iptali, deneme sınırı, şifre uzunluğu) ve Next.js 16.2.11 yaması ayrı spec bekliyor.
- Git geçmişinde staging dışı Neon parolası (güncel ağaç temiz): production rotation repo sahibinde.
- Giriş ekranı AB2 (koyu editoryal kapak, ADR-0007) yerelde uygulandı, testler ve build geçti; commit/push Fatih onayını bekliyor. Kanıt: [`2026-12-01-giris-ekrani-ab2.md`](../logbook/2026/2026-12-01-giris-ekrani-ab2.md).
- Arayüz yenilemesi main'de: 43 fazın E3a–E3d, E4 (silme listesi, Fatih onayı) ve D4u (karar 11) dışındakiler bitti. Spec §5 karar 18–21 ve D7 özet kutuları Fatih onaylı (2026-12-01). Kanıt ve açık işler: [`2026-12-01-tasarim-uygulama.md`](../logbook/2026/2026-12-01-tasarim-uygulama.md).
- Staging Vercel projesine `PORTAL_URL` eklenmeli (staging e-postaları canlıya bağlantı vermesin); production'a `FIX_PLAN_EMAILS` tanımlanmalı (repo sahibi, spec §5 karar 5 ve 20).
- Portal mailleri İTÜ filtresinde Junk'a düşüyor: kullanıcı bazında güvenilir gönderen veya İTÜ BİDB whitelist.
- Görev bildirimi WhatsApp'tan (Fatih, 2026-12-07): görev atanınca Temsilci "WhatsApp'ta bildir" ile kişinin sohbetini hazır mesaj ve görev bağlantısıyla açar (`wa.me`, ücretsiz, API yok). Ekran listesinde sahibi yok (E4 görev kaydı ve E6 görev penceresi bildirim işi değil); ayrı iş olarak istişare → spec → bilet zinciriyle açılacak. Ön not: [istişare taslağı](../istisare/2026-12-07-whatsapp-bildirim/sozlesme.md) (telefon doluluğu ölçülmedi; otomatik gönderim için Meta Cloud API ayrı karar).
- Telafi aracı, araç öncesi elle eklenen telafileri tanımaz (Tarık 13.07–09.10.2026 için tekrar "ekle" yapılmamalı).
- Hız hissi (ADR-0037, 2026-12-07): eşitleme motoru yok; sıra sunucu bölgesi düzeltmesi → ölçüm → TanStack Query iyileştirmeleri (kayıt bağlantısında önceden yükleme, kuyruk ve takvimde pencereye dönünce tazeleme, iyimser güncelleme yalnız puan ve durum dışı işlemlerde; puan/kabul/onay sunucu onayından sonra). Uygulama bileti açılmadı.
- Temsilcinin kendi bildirdiği **kendi** görevini onaylaması engellenmiyor; kural kararı bekliyor. (Başkası adına telefondaki kabulü kaydetmek ayrı konu: nesne haritası Q3–Q4, 2026-12-04'te karara bağlı.)
- Temsilci görüşmesi (2026-12-07): 17 madde ayıklandı ve yerine bağlandı; önerilen sıra Fizik 1 sınavının 5 ayrı kaydının salt okuma teşhisi → temsilcinin telefondaki kabulü kaydetmesi (nesne haritası Q3, 2026-12-04'te karara bağlı, uygulanmadı, şema istemez) → E5 takvimin yönetici tarafı dağıtım panosu → tam resmi adlar → barem açıklamaları. Her E'den önce aynı oturumda `grill-with-docs` sonra `/to-spec` önerildi (to-spec soru sormuyor). Kendime Notlar şema paketine Ş4 olarak önerildi. Sıra ve kararlar Fatih'te. [İstişare](../istisare/2026-12-07-sinan-gorusmesi/sozlesme.md). Fatih kararı: görev başlığı baremden gelir, süre yarım saat aralıklı listeden seçilir (E6). Tarih alanları tarayıcının kendi seçicisi (6 yer), katalogda kalıp yok: [ui-sdk ve skill taraması](../istisare/2026-12-07-ui-sdk-ve-skill-taramasi/sozlesme.md). ADR-0036: Vercel React kural skill'leri kuruldu ve bilet/inceleme akışına bağlandı; UI/UX Pro Max alınmadı; "Form parçaları" (tarayıcıya bırakılmış 33 denetim: tarih 6, saat 4, sayı 4, açılır liste 7, arama 4, onay kutusu 3, açılır bölüm 2, ipucu ~7; tarayıcıya göre farklı görünür) E6'dan önce ayrı iş.
- E1 Onaylar kuyruğundan kalanlar: kuyruk satırı 61 px (44 px değil), klavyeyle karar ve kuyruk sayacı (çıta farkı), toplu karar 409'unda hata kaybolması, gerçek cihazda klavye denemesi, `AcademicPeriod` tablosu staging'de yok. [Ayrıntı](../logbook/2026/2026-12-04-e1-onaylar-kuyrugu.md#remaining-work-and-explicit-blockers).
- MAT sınavının elle açılmış gözetmenlik görevleri sınava bağlı değil (0/4); temsilci arayüzden silip "Gözetmen ekle" ile yeniden ekleyecek.
- Sınav ve gözetmen düzenleme (ADR-0008) ve telefon/masaüstü uyumu (ADR-0009) tamamlandı ve yayında (08ac473, Vercel canlı + staging başarılı): [logbook](../logbook/2026/2026-12-01-sinav-duzenleme-ve-telefon.md). iPhone simülatörü doğrulaması `sudo safaridriver --enable` iznini bekliyor; Android geri hareketiyle alttan sayfayı kapatma (T08) Android emülatörüyle ayrı iş. Sınav düzenleme işinin dışında bırakılanlar:
  - Kapalı dönem koruması gözetmenlik görevlerinde fiilen çalışmıyor: `periodId` sütunu yalnız taslak migration'da, gözetmenlik görevine dönem yazılmıyor. Dönem kuralı ayrı spec (şema adımı repo sahibinde).
  - Eşzamanlı tıklama yarışlarının gerçek veritabanında testi (bugün yalnız mock testleri var); staging'e karşı ayrı test düzeni gerekir.
  - Sil-yeniden-yap ile sınavla bağı kopmuş (yetim) kabul edilmiş gözetmenlik görevlerini bulan salt okuma sorgusu.
  - Ar.Gör'ün kabul ettiği gözetmenlikten "gelemiyorum" ile çıkma yolu.
  - Diğer düzenleme açıkları (haftalık program, görev, kişi bilgisi, barem; silmede geri al; değişiklik geçmişi) ve eksik özellikler (Excel'den sınav programı, sınav kopyala, hatırlatma, takas): [istişare §5b–5c](../superpowers/specs/2026-12-01-duzenleme-acigi-istisare.md).
  - Telefon takvimi aboneliği (.ics, kişiye özel gizli adres; şema değişikliği ister) ve kullanıcıya bu özelliği tanıtan hatırlatma (ör. ilk gözetmenlik atamasında "Takvimine ekle").
- Geçmiş gözetmenlik puanları (çift kayıt, eski sabit 4 puan): portalda Raporlar → "Gözetmenlik kontrol listesi" (salt okunur); düzeltmeyi temsilci (Sinan) Görevler ekranından elle yapacak.
- `SISTEM_DOKUMANTASYONU.md` Bölüm 10 güvenlik açıkları listesi eskimiş (Argon2/session/auth tamamlandı); güncellenmeli.
- Workbook senkron prod'a deploy edildi; kalan: gerçek hesapla UI'da önizleme→commit tam dumanı ve DUİM için ilk senkron.
- Portal senkron ucuna (script'teki gibi) DB-tarafı yedek/rollback eklenmesi değerlendirmesi.
- (Tamamlandı) Kullanılmayan eski `/api/import-excel` uç + flat parser/servis/testleri tamamen kaldırıldı; Prisma `ImportBatch`/`ImportLog` modelleri reset-period audit'i kullandığı için korundu.
- Keyboard-only focus, dialog ve live-region derin testi.
- Production Core Web Vitals ölçümü için uygun DevTools aracı.
- Login/AI rate limiting için onaylı dayanıklı ortak store.
- Eski tracked giriş bilgilerinin dış sistemlerde rotation/revocation doğrulaması.
- Neon production credential rotation, eski credential reddi ve erişim log incelemesi.
- Dönem/constraint/import migration için backup-derived anonim staging provası ve ayrı production-write onayı.
- Production deploy sonrası gerçek hesapla altı viewport tekrar kontrolü.

## Çalışma sınırları

- Specs/plans tamamlanmış işin kanıtı değildir.
- 2026-07-13'te kontrollü bir production veri yazımı yapıldı (GMİM görev/puan yeniden-eşitleme, yalnız GMİM `Task`); ayrıntı ve kanıt logbook'ta. DUİM, kişiler ve şifreler değişmedi.
- Bilinmeyen untracked kullanıcı dosyası sınıflandırılmadan silinmez.
- Credential değeri dokümana, terminal çıktısına, sohbete veya commit'e yazılmaz.
- Repository current tree içindeki gerçek giriş/database connection değerleri temizlenmiştir; Git geçmişi ve dış rotation ayrı kapıdır.

## İlgili kanıt ve prosedürler

- Tasarım uygulaması (gün oturumu, Z ölçümü): [`2026-12-01-tasarim-uygulama.md`](../logbook/2026/2026-12-01-tasarim-uygulama.md); [spec](../superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md), [iş sözleşmesi](../superpowers/plans/2026-12-01-tasarim-uygulama-sozlesme.md), [hızlı plan](../superpowers/plans/2026-12-01-hizli-plan.md), [kod denetimi](../design/2026-12-01-kod-denetimi.md)
- Rol görünürlüğü, AGENTS.md, yenileme başlangıcı: [`2026-11-30-role-visibility-agents-md-and-redesign-start.md`](../logbook/2026/2026-11-30-role-visibility-agents-md-and-redesign-start.md)
- Gözetmenlik baremi seçimi, aynı gün uyarısı, sınav silme: [`2026-11-24-exam-barem-same-day-warning-and-delete.md`](../logbook/2026/2026-11-24-exam-barem-same-day-warning-and-delete.md)
- Sınav ayrıntıları, kabul tabanlı gözetmenlik ve yönetici yardımı: [`2026-11-18-exam-supervision-and-page-help.md`](../logbook/2026/2026-11-18-exam-supervision-and-page-help.md)
- Yurtdışı telafisi, puanı temsilcinin belirlemesi ve mail akışları: [`2026-10-28-absence-compensation-and-mail-flows.md`](../logbook/2026/2026-10-28-absence-compensation-and-mail-flows.md)
- Yönetici görev yanıtı ve e-posta bildirimleri: [`2026-10-21-manager-task-response-and-email-notifications.md`](../logbook/2026/2026-10-21-manager-task-response-and-email-notifications.md)
- GMİM workbook senkron ve yeniden-eşitleme: [`2026-07-13-workbook-sync-and-gmim-resync.md`](../logbook/2026/2026-07-13-workbook-sync-and-gmim-resync.md)
- Program closeout/staging kanıtı: [`2026-07-12-portal-program-closeout-and-staging.md`](../logbook/2026/2026-07-12-portal-program-closeout-and-staging.md)
- Dependency audit: [`2026-07-12-dependency-audit.md`](../logbook/2026/2026-07-12-dependency-audit.md)
- Repository/dokümantasyon geçişi: [`2026-07-12-repository-documentation-cleanup.md`](../logbook/2026/2026-07-12-repository-documentation-cleanup.md)
- Staging runbook: [`staging-e2e.md`](../runbooks/staging-e2e.md)
- Onaylı proje hafızası tasarımı: [`2026-07-12-project-memory-and-logbook-design.md`](../archive/completed-work/2026-07-12-project-memory-and-logbook-design.md)
- Tamamlanmış uygulama planı: [`2026-07-12-project-memory-and-logbook.md`](../archive/completed-work/2026-07-12-project-memory-and-logbook.md)
