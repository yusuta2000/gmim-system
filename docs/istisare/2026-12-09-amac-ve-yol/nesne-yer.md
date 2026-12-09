# Nesne başına görünüş envanteri (2026-12-09)

Yöntem: yalnız kod okundu (statik). Tarayıcıda çalıştırılmadı; "tıklanınca" sütunu kodun söylediğidir, ekran görüntüsüyle doğrulanmadı. Yol önekleri: `src/features/` = `F/`, `src/components/design-system/` = `DS/`, `src/components/entity/` = `E/`.
Prototip yolları (`app/(portal)/calendar/prototip`, `app/(portal)/tasks/prototip`, `?variant=a|c` ile Takvim Bölüm yüzü ve Görevler, `E/prototype-record-opening.tsx`) sayıma girmedi; `variant=b` ya da parametresiz = bugünkü davranış (dosya başlığı bunu yazıyor).

## 0. Açılış kapları (tabloda kısaltma)

Tablo hücrelerinde "açılır" dediğim yer şu kaplardan biridir. Eşikler: `bölme eşiği` = ≥1280 px ve ince imleç (`useQueueSplit`); `masaüstü imleç` = `useDesktopPointer` (≥1024 px ve ince imleç). Seçim `E/record-opening.ts:28-36` tablosundan.

| Kısaltma | Ne | Adres | Kaynak |
|---|---|---|---|
| BÖLME | `QueueLayout` sağ bölmesi, kaynak ekranın içinde | `?kayit=task:<id>` (Onaylar), `/people/<id>` (Personel), `/points/<id>` (Sıra); replace | approvals-screen.tsx:413, people-screen.tsx:166, points-screen.tsx:167 |
| SAYFA-yol | tam sayfa `RecordContainer mode="page"`, kaynak ekranın menüsü altında, push | yol değişir (`/people/<id>`, `/points/<id>`, `/tasks/<id>`, `/announcements/<id>`, `/calendar/exams/<id>`) | E/record-navigation.tsx:72-81 |
| SAYFA-acik | aynı, ama aynı yolda `?acik=<tür>:<id>` | yol aynı, sorgu değişir | E/open-record-host.tsx:22-82 |
| PEEK | listenin üstüne binen `RecordContainer mode="panel"` | `?acik=` (Gelen kutusu, `/tasks`, `/announcements` üstünde) ya da kaydın kendi yolu (`/tasks/<id>`, `/announcements/<id>`) | E/record-navigation.tsx:83-102 |
| YIĞIN | bölmenin içinde, açık kaydın üstünde basamak ("‹ ad", "Kendi ekranında aç") | `?acik=` | E/record-stack-step.tsx:27-80 |
| ÖNİZLEME | ad üstünde 400 ms sonra `HoverPreview` kartı; tıklama bağlantıyı izler | yok | DS/hover-preview.tsx:11, E/entity-link.tsx:16 |
| POPOVER | Takvim olay kartı (`EventCardPopover`), içinde "Aç" düğmesi | yok (Aç basınca SAYFA-acik) | DS/month-grid.tsx:488 |
| — | bağlantı yok, hiçbir şey olmaz | yok | |

Eşik altı ve telefonda BÖLME ve PEEK yerine SAYFA olur (`openingFor`, record-opening.ts:39-44; Görevler/Duyurular kayıt sayfasında `desktop = imleç`, record-navigation.tsx:56).
Kayıt kaynak ekranda açılış tablosu (ADR-0029 m2 + m9 + ADR-0042): Kuyruk/Rehber/Sıra = BÖLME; Takvim = SAYFA-acik (her genişlikte); Gelen kutusu, Görevler, Duyurular = PEEK; Ayarlar = SAYFA. Duyuru kendi adresinde açılır (m1 istisnası).

Katalog sütunu kısaltmaları: LS Liste satırı (`Row`), SS Sıra satırı (`PointRow`), BA Bağlantılı ad (`EntityLink`), OK Odak kartı, ÖK Önizleme kartı, OlK Olay kartı (`MonthGrid` kart yuvası), KGÇ Kişi × gün çizelgesi (`RosterGrid`), KB Kuyruk bölmesi, TSK Tam sayfa kayıt, Peek, KY Kayıt yığını, BB Bölüm başı, D Durum. "yok" = DESIGN.md "Kalıp kataloğu" ve `src/test/kalip-manifestosu.ts` içinde karşılığı yok. Not: katalog ekran/kalıp düzeyindedir; kayıt gövdesinin parçaları (`RecordGrid`, `PersonRecord`, `RelatedTasks`, `MonthGrid`) "kalıp değildir" der (DESIGN.md Kalıp kataloğu, 1. tablo altı), bu yüzden gövdeleri "gövde parçası" diye yazdım, "yok" saymadım. Satır/çip/küçük blok düzeyi (ör. takvim olay bloğu, gün paneli kişi satırı) katalogda adlı satır değildir; onlara "yok" yazdım.

---

## 1. KİŞİ

Rol: A = Ar.Gör, Y = yönetici (admin/baskan/dekan), A+Y = ikisi.

| # | Ekran (rota) · rol | Dosya:satır · parça | Alanlar (sıra) | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| K1 | Personel `/people` · Y | F/people/components/people-screen.tsx:91 · `Row` (`aside` = `Menu` "⋯") | ad · "rol, e-posta" (`wrapMeta` bölme dışında) · ⋯ menü (Bölüm yönetimi satırında menü yok) | BÖLME (replace `/people/<id>`, eşik üstü) / SAYFA-yol push (eşik altı, telefon) | LS + KB |
| K2 | Görevlendirme sırası `/points` · A+Y | F/points/components/points-screen.tsx:131 · `PointRow` (DS/point-row.tsx:50-125, `queue` kipi) | sıra no · ad (+ "(siz)" kendi satırı, + rol yalnız Temsilci) · puan (kalın) · paydan sapma · görev sayısı · son görev. Dar liste: üst satır sıra/ad/puan, alt satır "sapma / görev / son" | BÖLME (replace `/points/<id>`) / SAYFA-yol (push) | SS + KB |
| K3 | Görevlendirme sırası, "Pasif kişiler" · Y (API pasifleri yalnız yöneticiye verir; A için doğrulanmadı) | points-screen.tsx:154 · `Row` | ad · "Sırada değil" · puan | K2 ile aynı | LS (K2'den ayrı biçim) |
| K4 | Görevlendirme sırası başı, "Sıradaki kişi" · A+Y | points-screen.tsx:98-104 · elle `section` (`SectionLabel` + `p`) | ad (kesik) · puan (figür, büyük) · "Son görevi <gün>" / "Bu dönem görevi yok" | bağlantı değil: hiçbir şey | yok |
| K5 | Görevlendirme sırası başı, "Sizin yeriniz" · A+Y (yalnız sırada olan okuyucu) | points-screen.tsx:106-113 · elle `section` | "Görev sırası r / n" · puan (figür) · sapma cümlesi | hiçbir şey | yok |
| K6 | Gelen kutusu `/dashboard` · Y | F/dashboard/components/inbox-manager.tsx:52 · `PointRow embedded` (ilk 5, `app/api/dashboard/route.ts:21`) | sıra no · ad (+ "(siz)") · "N puan" (sönük, tek sütun; sapma/görev/son yok) | PEEK (`?acik=person:<id>`; masaüstü imleç) / SAYFA-acik (telefon, tablet) | SS (kalıp tablosu bu kullanımı sayar) |
| K7 | Kişi kaydı: Personel sağ bölme/sayfa, Sıra sağ bölme/sayfa, Gelen kutusu/Görevler/Duyurular Peek, Takvim SAYFA-acik, Onaylar/Personel/Sıra YIĞIN adımı · A+Y | E/entity-records.tsx:124 `PersonBody` → DS/person-record.tsx:45 `PersonRecord`; kap: F/people/components/personnel-record-page.tsx:17 (Personel, Sıra), E/open-record-host.tsx:22 (Peek, Takvim), E/record-stack-step.tsx:27 (adım) | ad (h1/h2) + ⋯ menü (Y) · rol (Temsilci vb.) · puan (figür) + "Görev sırası r / n" / "Sırada değil" · sapma / "Bu dönemki görev" / "Son görev" · Barem dökümü tablosu · "Bu dönemin görevleri" (`PeriodTasks`) · Yaklaşan gözetmenlikler · Daimi görevler · İletişim. Alan görünürlüğü API'ye göre (A başkasının dökümünü, görevini, iletişimini görmez; kayıtta açıklama paragrafı çıkar, entity-records.tsx:171-178) | kaynak ekranın kapında (yukarıdaki tablo) | gövde parçası (`PersonRecord`) |
| K8 | Önizleme kartı, her `EntityLink` adının üstünde · A+Y, yalnız masaüstü imleç | E/entity-records.tsx:211 `EntityPreview` + DS/hover-preview.tsx:11 | ad · tek satır "rol, N puan, sıra r / n" | ÖNİZLEME (kart); tıklama = adın bağlantısı | ÖK |
| K9 | Çizgi içi ad bağlantısı: görev kaydı "Kişi"/"Atayan" (F/tasks/components/task-record.tsx:85-86), olay kartı (F/calendar/components/event-card.tsx:50,61), gün paneli (department-day-panel.tsx:106,129,167), roster kişi hücresi (department-calendar-face.tsx:384,574) · A+Y (Ar.Gör'e göre kayıt içeriği süzülür) | E/entity-link.tsx:16 · `EntityLink` | yalnız ad (ink, üstüne gelince altçizgi) | kaynak ekranın kabı (BÖLME/PEEK/SAYFA-acik/YIĞIN); `/points` ve `/people` kaynağında ad = seçim (replace); ÖNİZLEME de açılır | BA |
| K10 | Sınav kaydı, gözetmen satırı (exam-record.tsx:48-64) ve "Reddedenler" (:65-76) · Y; A başkalarının yalnız adını görür ("Diğer gözetmenler", :87-91) | F/calendar/components/exam-record.tsx · elle `span` + `EntityLink` + `RosterGrid.StatusIcon` + `SupervisorRowMenu` | ad · durum simgesi + sözcük ("kabul/bekliyor…", "reddetti") · ⋯ (Değiştir / Çıkar). A: yalnız ad listesi | ad = K9 gibi; ⋯ = pencere | BA + `Menu`; satırın kendisi yok |
| K11 | Takvim Bölüm yüzü, kişi hücresi · Y | DS/roster-grid.tsx:300 `RosterGrid.PersonCell`; çağrı department-calendar-face.tsx:383, 573 | ad (bağlantı) · puan ("N puan") · "X gün önce" / "Bugün" / "Görev yok" (calendar-board.ts:248) | ad: SAYFA-acik (`?acik=person:<id>`) | KGÇ (hücre parçası) |
| K12 | Takvim Bölüm yüzü, seçili gün paneli, "Görevlendirme sırası" listesi · Y | F/calendar/components/department-day-panel.tsx:142-237 · elle `li` + `CellAddMenu` + `EntityLink` + `RosterGrid.Item` | ad (bağlantı) · "Boş" ya da o günün işleri (saat + çip) · puan yok · satırın tamamı "ekle" menüsü tetikleyicisi | ad: SAYFA-acik; satır: Menü (masaüstü) / alttan sayfa (telefon) | yok |
| K13 | Düz metin ad: Görevler satırı meta (tasks-screen.tsx:185-195, Y ve başkasının görevi), Onaylar satırı meta (approvals-screen.tsx:292-), Daimi görev satırı meta (:327), Gelen kutusu son güncellemeler meta (inbox-parts.tsx:47, Y), odak kartı meta (inbox-manager.tsx:136), Haftalık program meta (weekly-schedule.tsx:54, Y), Raporlar satırı başlığı | `Row`/`FocusCard` meta metni | "ad, gün" / "gün, ad" / "ad, ne zaman" (sıra ekrandan ekrana değişiyor) | bağlantı değil: hiçbir şey (satırın hedefi görevdir) | LS meta, kişi bağlantısı yok |
| K14a | Kişi seçici: Görev penceresi (F/tasks/components/task-compose.tsx:143-171) · Y | `PropertySelect` + `PropertyItem` | sıra no (lead) · ad · "N puan"; sıraya göre dizili | seçim | `PropertySelect` (Görev penceresi satırı) |
| K14b | Kişi seçici: gözetmen ata (F/calendar/components/supervisor-actions.tsx:60-105 `CandidatePicker`) · Y | `PropertySelect` + `PropertyItem` | ad · uygunluk ipucu ("boş", "dersi var"…); "O saatte boş" / "Meşgul" grupları; sıra/puan yok | seçim | yok (pencere içi) |
| K14c | Yerel `<select>` ile kişi seçimi: Takvim "Kimin takvimi" (calendar-screen.tsx:177-187), Görevler süzgeci (tasks-screen.tsx:232, `FilterFields`), Yurtdışı telafisi (absence-screen.tsx:82-90) · Y | yerel `<select>` | yalnız ad | seçim | yok |
| K15 | Takvim Kişi yüzü, kişi özeti (F/calendar/components/person-calendar-face.tsx:33-47) · Y | elle `p` | "Ad: bu ay N gözetmenlik, M görev, toplam P puan." tek cümle | hiçbir şey | yok |
| K16 | Hesap `/account` · A+Y (puanı olan) | F/account/account-screen.tsx:45, 63 · `PersonPointsSummary`, `PersonPointsBreakdown` (DS/person-points.tsx:12,47) | kendi ad + rol satırı · puan + sıra · sapma / görev / son · Barem dökümü | hiçbir şey | Hesap satırı (ayarlar tipi); gövde parçası |
| K17 | Yurtdışı telafisi karşılaştırma listesi (absence-screen.tsx:111) · Y | `Row selectable` | ad · "en düşük, <not>" · puan · onay kutusu | kutu: seçim değiştirir; satır bağlantı değil | LS |
| K18 | Raporlar kişi özeti (reports-screen.tsx:165), veri aktarımı önizleme satırı (import-screen.tsx:92), atlanacak sayfalar (:82-83) · Y | `Row` | ad · "N düzeltme" / "Excel n görev, şimdi m görev" / "Sistemde hesabı yok…" · değer ("+4" / "a → b") | hiçbir şey | LS |
| K19 | Bildirim paneli satırı kişiye bağlı değil | — | — | — | — |

Notlar (Kişi):
- Telefon/masaüstü dalı: K1/K2 satırı kapları eşik altı SAYFA'ya döner; K8 telefonda yok (`HoverPreview` imleç yoksa tetikleyiciyi olduğu gibi döndürür, hover-preview.tsx:15); K12 satır menüsü telefonda alttan sayfa (cell-add-menu.tsx:29 yorumu); K2 `PointRow` satırı 768 px altında iki satıra düşer (point-row.tsx:35-44; satırın kendi genişliğine bakar, cihaza değil).
- Doğrulanmadı: K3 için Ar.Gör'ün pasif listeyi görüp görmediği (API'ye bağlı; `points-screen.tsx:82` ekranda süzmüyor). K12 listesinin sırası (`detail.people`, calendar-board.ts) okunmadı.

**Özet (Kişi):** 20 ayrı biçim (K1–K18; K14 üçe bölündü: a, b, c; K9 çizgi içi ad ve K13 düz metin ad ayrı sayıldı). Ortak tek alan "ad"; geri kalanı değişiyor: puan 12 yerde (K2, K3, K4, K5, K6, K7, K8, K11, K14a, K15, K16, K17), sıra numarası 5 yerde (K2, K6, K7, K8, K14a), "son görev" 4 yerde ve 4 ayrı yazımla (K2 "Son görev" sütunu, K4 "Son görevi <gün>", K7 "Son görev", K11 "X gün önce"), sapma 4 yerde (K2, K5, K7, K16).
Açılış davranışı: 6 ayrı (BÖLME, PEEK, SAYFA-yol, SAYFA-acik, YIĞIN adımı, ÖNİZLEME) + 3 "tıklanmaz" biçimi (düz metin, K4/K5/K15, seçici).

---

## 2. GÖREV

| # | Ekran (rota) · rol | Dosya:satır · parça | Alanlar (sıra) | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| G1 | Görevler `/tasks` · A+Y | F/tasks/components/tasks-screen.tsx:178-195 · `Row` | başlık (açıklama) · meta: Y ve başkasının görevinde "kişi, gün", yoksa "gün" (bekleyen: "11 Aralık Cuma" `weekday`; biten: "11 Ara" `short`) · değer "N puan" · durum etiketi yalnız süzgeçli bölümde (`tagged`) | masaüstü imleç: PEEK, adres `/tasks/<id>` + süzgeçler kalır; telefon/tablet: SAYFA-yol `/tasks/<id>` | LS; açılış Peek (adlı istisna, E4'e kadar) |
| G2 | Gelen kutusu · A | F/dashboard/components/inbox-user.tsx:66 · `FocusCard` | başlık (3 satıra kesik) · "barem, N puan" · figür: gün "11 Aralık Cuma" · "saat, yer" · Reddet / Kabul et · "N iş daha yanıt bekliyor" (→ `/tasks?status=assigned`, komutla ekran değişir) | başlık: PEEK (`?acik=task:<id>`) / telefonda SAYFA-acik | OK |
| G3 | Gelen kutusu · Y | inbox-manager.tsx:131 · `FocusCard` (yönetici "Onay bekleyen kayıt") | başlık · "kişi, barem, N puan" (puansızsa "kişi, puanı siz belirleyin") · figür gün · Reddet / Onayla ("Puan ver" → `/management/approvals`) · "N kayıt daha onay bekliyor" | başlık PEEK / SAYFA-acik | OK |
| G4 | Gelen kutusu "Son güncellemeler" · A+Y | inbox-parts.tsx:38 · `Row` | başlık · durum (biten: renkli metin "Onaylandı, …") · meta: A "kaç gün önce" (`relative`), Y "kişi, kaç gün önce" · değer "N puan" (reddedilende yok) | PEEK (`?acik=task:<id>`) / SAYFA-acik | LS |
| G5 | Onaylar `/management/approvals` · Y | F/approvals/components/approvals-screen.tsx:292 · `Row selectable` + `aside` (puan kutusu) | onay kutusu · başlık · meta "gün (`list` biçimi "11 Ara 2026"), kişi[, puanı siz belirleyin]" · sağ: düzenlenebilir "[N] puan" ya da açık kayıtta "N puan" metni | satır (kutu değil): BÖLME (`?kayit=task:<id>`, replace) / eşik altı SAYFA (kayıt sayfası) | LS + KB |
| G6 | Onaylar "Daimi görev değişiklikleri" · Y | approvals-screen.tsx:327 · `Row` + `aside` (Reddet/Onayla) | görev adı (daimi görev) · "kişi, değişiklik türü" | satır bağlantı değil | LS (Görev nesnesi değil: Daimi görev; yine de aynı satır) |
| G7 | Görev kaydı gövdesi · A+Y: Görevler PEEK/SAYFA (F/tasks/components/task-record-page.tsx:21), Onaylar BÖLME/sayfa, Takvim SAYFA-acik, Personel/Sıra YIĞIN, Gelen kutusu PEEK | F/tasks/components/task-record.tsx:68 `TaskRecordBody` → `RecordGrid` (DS/record-grid.tsx:46); alt çubuk `TaskTriage` (:145) / `TaskReview` (:235) | başlık · durum + köken + barem adı (`kind`) · Ne zaman (gün; sınavsa sınav günü + saat aralığı) · Nerede · Kişi (bağlantı, kendi görevinde yok) · Atayan (bağlantı) · Sınav (bağlantı, Y) · Puan · Ret sebebi · Açıklama (not) | kaynak ekranın kabı | gövde parçası (`RecordGrid`) |
| G8 | Telefonda reddetme sayfası `/tasks/<id>/reddet` · A (Y başkası adına) | F/tasks/components/task-reject-page.tsx:51 `RejectStep` · `RecordContainer mode="page"` | "Neden reddediyorsunuz?" · görev açıklaması · uyarı cümlesi · gerekçe alanı · Vazgeç/Reddet. Masaüstünde aynı iş `DecisionDialog` (task-record.tsx:145-) | sayfa; kendi adresi | TSK ("kayıt sayfası" değil, form); Pencere/Alttan sayfa |
| G9 | Kişi kaydı ve Onaylar kaydı içinde "Bu dönemin görevleri" / "<Ad> bu dönem görevleri" · Y; A kendi kaydında | F/tasks/components/period-tasks.tsx:73,91-103 → DS/related-tasks.tsx:109 · `RelatedTasks` içinde `Row` | başlık · "kısa gün, barem adı" (Yurtdışı Telafisi'nde "kısa gün, Yurtdışı Telafisi") · "N puan" · durum etiketi · "Benzer" işareti (bildirim kipi). Üstte "Tümü (N)"/"Daralt", arama, sayfalar | YIĞIN basamağı (`?acik=task:<id>`, pencerenin içinde) | LS (gövde parçası `RelatedTasks`) |
| G10 | Takvim Benim/Kişi yüzü, görev olayı · A (yalnız kendi), Y | F/calendar/components/calendar-month.tsx:45 `taskEvent` → DS/month-grid.tsx `EventBlock` (:404, :743, :821) / `EventList` (:583) | "Tüm gün" · durum simgesi · açıklama (blok: kısa) | masaüstü: POPOVER (`TaskCardBody`: Gün, Kişi [Y], Durum, "Puan: N, barem" — "puan" sözcüğü yok, event-card.tsx:45-53) → "Aç" SAYFA-acik; telefon: doğrudan SAYFA-acik bağlantısı | OlK |
| G11 | Takvim Bölüm yüzü, görev çipi · Y | department-calendar-face.tsx:434, 518, 635 · `RosterGrid.Item kind="task"` (DS/roster-grid.tsx:361) | durum simgesi · açıklama (ay görünümünde yalnız harf) · başlık/aria "açıklama, durum" | SAYFA-acik (`?acik=task:<id>`) | KGÇ (çip parçası) |
| G12 | Takvim Bölüm yüzü, gün paneli "İşler" (department-day-panel.tsx:117-131) ve kişi satırında çip (:193) · Y | elle `li` + `EntityLink` + `RosterGrid.Item` + `StatusIcon` | "Tüm gün" · durum simgesi + sözcük · başlık (bağlantı) · kişi (bağlantı) | SAYFA-acik; ÖNİZLEME de var | yok |
| G13 | Bildirim paneli `portal-toolbar` · A+Y | components/app-shell/notification-panel.tsx:134 `NotificationRow` (elle `Link`) | okunmadı noktası · başlık (görev adı ya da cümle) · göreli zaman · ikinci satır tür · mesaj (2 satıra kesik, "Devamını oku") | kaynak ekran = zilin basıldığı ekran: o ekranın kabı (kaynak ekranda açılış, `useRecordLink`); kayıt dışı bildirim ekrana gider | yok (katalogda bildirim satırı yok) |
| G14 | Raporlar kontrol listesi `/management/reports` · Y | F/reports/reports-screen.tsx:24 `TaskLine` · `Row` | açıklama · "süre, durum" · alt: "Takvim'den girilmiş / Görevler ekranından girilmiş", "Barem: …" · "N puan" | hiçbir şey | LS |
| G15 | Takvim kart içeriği "Gözetmenlik görevi" sınav olarak görünür (bkz. §3) | — | — | — | — |

Notlar (Görev):
- Telefon/masaüstü dalı: G1 (PEEK ↔ SAYFA-yol); G2–G4 (PEEK ↔ SAYFA-acik); G5 (BÖLME ↔ SAYFA); G10 (POPOVER ↔ doğrudan bağlantı); G8 (masaüstü pencere ↔ telefon sayfa, `useDesktopPointer`, task-record.tsx:145-); `Row` iki satır/bir satır geçişi satırın kendi genişliğine bakar (@min-list-wide/row, row.tsx:80-93): aynı `Row` Peek'te ve bildirim panelinde iki satırdır.
- Görevler'de görev kendi yolunda (`/tasks/<id>`) açılır; diğer üç Peek ekranında `?acik=` ile (E/record-opening.ts:78-82). Görevler'den açılan görevden bir kişi/sınava basınca `?acik=` basamak olur, görev paneli altında kapanır (open-record-host.tsx:44-50, task-record-page.tsx:44); runtime'da doğrulanmadı.
- Doğrulanmadı: gözetmenlik görevinin açıklama metni (kullanıcının "bağ görev notunda `[SINAV] <id>`" notu nesne-haritasi.md:§3).

**Özet (Görev):** 14 ayrı biçim (G1–G14). Satır olarak (`Row`) 6 farklı alan seti (G1, G4, G5, G9, G6, G14); odak kartı 2 (G2, G3); kayıt 1 gövde ama 5 ayrı kapta; takvimde 3 ayrı çip/blok/kart (G10, G11, G12).
Açılış davranışı: PEEK (adres yolu), PEEK (`?acik=`), BÖLME (`?kayit=`), SAYFA-yol, SAYFA-acik, YIĞIN, POPOVER→SAYFA-acik, ÖNİZLEME, "tıklanmaz" = 9.

---

## 3. SINAV (ve gözetmenlik)

Gözetmenlik ayrı nesne değildir (nesne-haritasi.md §1, Q6: sınava bağlı görev). Kodda iki yerde görünür: (a) görev olarak G1/G4/G7…, (b) sınavın gözetmen satırı olarak (aşağıda S4, S8, S9). Bu ikisi aynı olgunun farklı görünüşüdür.

| # | Ekran (rota) · rol | Dosya:satır · parça | Alanlar (sıra) | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| S1 | Sınav kaydı gövdesi · A (kendi gözetmenliği) + Y: Takvim SAYFA-acik / `/calendar/exams/<id>`, Peek (Gelen kutusu, Görevler, Duyurular), YIĞIN (Onaylar, Personel, Sıra) | F/calendar/components/exam-record.tsx:39 `ExamRecordBody` → `RecordGrid`; kap `ExamRecordContent` (:123), `ExamRecordPage` (:151) | başlık "KOD Ad" · "Sınav" + (A'da) durum · Ne zaman (gün + saat) · Nerede · Hoca · **Y:** Gözetmen "n / m", Eksik, Gözetmenler (K10 satırları), Reddedenler · **A:** Gözetmen sayısı (kendi + diğerleri), Diğer gözetmenler · Uyarı (program çakışması) · Açıklama; Y'de altta `SupervisorForm` (Gözetmen ata, uygunları ata, düzenle/sil) | kaynak ekranın kabı | gövde parçası |
| S2 | Takvim Benim/Kişi yüzü, ay hücresi bloğu · A (kendi), Y | DS/month-grid.tsx:404 `EventBlock`; olay üretimi calendar-month.tsx:19-41 | saat · durum simgesi · ders kodu · "N gözetmen eksik" (yalnız Y) | masaüstü POPOVER → SAYFA-acik; telefon doğrudan SAYFA-acik | OlK |
| S3 | Takvim Benim/Kişi yüzü, hafta/gün zaman bloğu | month-grid.tsx:772-790 hafta, :836-858 gün (`EventBlock positioned`) | saat · durum simgesi · ders kodu · ders adı · "N gözetmen eksik" | S2 ile aynı | OlK |
| S4 | Takvim Benim yüzü telefon günü ve Gün görünümünün "Bu hafta önümde" listesi | month-grid.tsx:583 `EventList` (elle) | saat sütunu (56 px) · durum simgesi + tam başlık · yer, "N gözetmen eksik" | telefon doğrudan SAYFA-acik; masaüstü POPOVER | yok (elle `li`) |
| S5 | Takvim Bölüm yüzü, hücre çipi · Y | department-calendar-face.tsx:434, 502, 635 · `RosterGrid.Item kind="exam"` | durum simgesi · ders kodu (ay: harf) | SAYFA-acik | KGÇ |
| S6 | Takvim Bölüm yüzü, gün paneli sınav girdisi · Y | department-day-panel.tsx:84-115 · elle `li` + `EntityLink` + `StatusIcon` | saat + sınıf · başlık (bağlantı) · "n / m gözetmen" + eksik · gözetmen listesi (simge + ad bağlantısı + durum sözcüğü) | başlık: SAYFA-acik; ÖNİZLEME | yok |
| S7 | Gelen kutusu "Gözetmeni eksik sınav" · Y | inbox-manager.tsx:86 `FocusCard` | etiket · "KOD Ad sınavında N gözetmen eksik" · "Sınav, n / m gözetmen" · figür gün · "saat, yer" · Gözetmen ekle (komut: Takvim'e geçer) · "N sınavda daha gözetmen eksik" | başlık PEEK/SAYFA-acik; düğme: ekran geçişi (`useScreenCommand`) | OK |
| S8 | Görev kaydı içinde "Sınav" satırı (task-record.tsx:88) · Y; görev kaydının "Ne zaman/Nerede" sınav verisiyle dolar (:75-78) | `RecordGrid` satırı + `EntityLink kind="exam"` | "KOD Ad" | kaynak ekranın kabı | BA |
| S9 | Kişi kaydı "Yaklaşan gözetmenlikler" (entity-records.tsx:130-141 → person-record.tsx:68) · Y, kişinin kendisi | `Row` (`RowSection`) | "KOD Ad" · "kısa gün, saat" · durum (bekleyen/onaylı, köken "atama") | YIĞIN (`?acik=exam:<id>`) | LS |
| S10 | Önizleme kartı (entity-records.tsx:220-222) | `EntityPreview` | "KOD Ad" · "kısa gün, saat" | ÖNİZLEME | ÖK |
| S11 | Sınav penceresinin "Ders" seçici (F/calendar/components/exam-form.tsx:185-199) · Y | `PropertySelect`/`PropertyItem` (GMİM'in ders listesi; DUİM elle yazar) | kod · ad | seçim | Görev penceresi satırı `PropertySelect`'i anar; sınav penceresi için ayrı satır yok |
| S12 | Gözetmen ata penceresi başlığı (supervisor-form.tsx:208-209), gözetmen çıkarma/değiştirme pencereleri · Y | `DecisionDialog` | başlık "Gözetmen ata" + açıklama "KOD Ad" | pencere | Pencere |
| S13 | Bildirim satırı (bkz. G13) | | | | yok |

Notlar (Sınav): S2/S3/S4/S5/S6 aynı sınavı beş farklı biçimle gösterir (blok, zaman bloğu, liste satırı, çip, panel girdisi). Aynı "çip + kart" ikilisi Bölüm yüzünde yok: Bölüm yüzünde çip doğrudan kaydı açar (POPOVER yok); Benim/Kişi yüzünde çip POPOVER açar. Ar.Gör'e yalnız Benim yüzü açıktır (calendar-screen.tsx:156-173); Bölüm ve Kişi yüzü yöneticide (`canManage`).
Doğrulanmadı: gözetmenlik görev satırının Görevler listesindeki başlık metni.

**Özet (Sınav):** 12 ayrı biçim (S1–S12; S13 tekrar). Aynı veri: ders kodu+adı, gün+saat, yer, gözetmen sayısı. Her biçim farklı alan alt kümesi gösteriyor. Eksik gözetmen iki ayrı yazımla: "N eksik" (`formatMissing`, lib/format.ts:88; S1 Eksik satırı, S2/S3/S4 blok ve liste, S6 panel) ve "KOD Ad sınavında N gözetmen eksik" (S7, inbox-manager.tsx:88); sayı "n / m gözetmen" (`supervisorCount`) S1, S6, kart, S7'de. Eksik bilgisi yalnız yöneticide.
Açılış davranışı: POPOVER→SAYFA-acik, doğrudan SAYFA-acik, PEEK, BÖLME/YIĞIN, SAYFA-yol (`/calendar/exams/<id>`), ÖNİZLEME, komut (S7 düğme), "tıklanmaz" = 8.

---

## 4. DERS (haftalık program girdisi, `WeeklySchedule`)

Ders kaydı açılmaz: kayıt türü değildir (`RecordKind` = task|exam|person|announcement, lib/record-links.ts:2). Bu yüzden her görünüşün tıklanınca davranışı "kayıt açmaz".

| # | Ekran (rota) · rol | Dosya:satır · parça | Alanlar (sıra) | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| D1 | Takvim "Haftalık program" alanı `/calendar?domain=schedule` · A (kendi girdileri) + Y (hepsi) | F/calendar/components/weekly-schedule.tsx:25-77; satır :49 elle `li`; gün başlığı `SectionLabel` | gün adı (bölüm başı) · başlangıç saati (56 px sütun) · açıklama · meta "[kişi, ]saat aralığı" · çöp kutusu düğmesi (Y) | satır tıklanmaz; çöp: silme penceresi | LS'e benzer ama elle; katalogda yok |
| D2 | Takvim Benim/Kişi yüzü, ders olayı · A, Y | calendar-month.tsx:59 `lessonEvents` → `EventBlock` / `EventList` | saat · açıklama (kısa) | masaüstü POPOVER (`LessonCardBody`, event-card.tsx:57: "Her Pazartesi, saat", Kişi (bağlantı), "Kaynak: Haftalık program"; Y'de "Dersi sil" ⋯, hiç "Aç" düğmesi yok); telefon: bağlantısız satır (`div`) + Y'de ⋯ | OlK (kart) |
| D3 | Takvim Bölüm yüzü, ders çipi · Y | department-calendar-face.tsx:518 (gün görünümü), 651 (hafta/ay) · `RosterGrid.Item kind="lesson"` | açıklama (ay: harf) | gün görünümünde tıklanmaz (`div`); hafta/ay'da `button` ve günü seçer (`selectDay`, :659-) | KGÇ |
| D4 | Takvim Bölüm yüzü, gün paneli kişi satırı içinde ders · Y | department-day-panel.tsx:173-231 | saat · çip · "⋯ Dersi sil" menüsü | menü: silme penceresi | yok |
| D5 | Sınav kaydı "Uyarı: Program çakışması var" (exam-record.tsx:110) ve gözetmen seçici uygunluk ipucu (supervisor-actions.tsx:95-101) · Y | `RecordGrid` satırı / `PropertyItem hint` | sözcük | hiçbir şey / seçim | yok |

Not (Ders): sınav penceresindeki "Ders" seçici (S11) başka bir şeydir: ders kataloğu (kod+ad), haftalık program girdisi değil; kodda ikisi de "ders" diye anılıyor.

**Özet (Ders):** 5 ayrı biçim (D1–D5; D5 dolaylı), asıl görünüş yeri 4 (D1–D4): liste satırı, takvim bloğu+kart, çip, panel satırı. Açılış davranışı: yok / "kayıt açmaz"; üç ayrı etkileşim: POPOVER kartı (D2), günü seç (D3 hafta/ay), tıklanmaz (D1, D3 gün, D4 çip). 3 ayrı tepki.

---

## 5. GÜN

Gün nesne değildir (nesne-haritasi.md'de yok); takvimde seçilebilir bir birim, listelerde tarih metnidir. Seçim adreste `date=` ile taşınır (replace).

| # | Ekran · rol | Dosya:satır · parça | Alanlar | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| T1 | Benim/Kişi yüzü, ay görünümü (masaüstü) · A+Y | DS/month-grid.tsx:371-420 `gridcell`: gün numarası `button` + en çok 3 `EventBlock` + "+N daha" | gün no (seçiliyse rozet) · bloklar (saat, durum simgesi, kod/ad, eksik) | gün düğmesi: `date=` replace, hücre seçili; "+N daha": Hafta görünümüne geçer | yok (`MonthGrid` gövde parçası) |
| T2 | Benim/Kişi yüzü, hafta (masaüstü) | month-grid.tsx:690-780 `WeekColumns` | sütun başlığı "Pzt 7" (tıklanmaz `span`), "Tüm gün" satırı, saat ekseni, zaman bloğu | başlık tıklanmaz | yok |
| T3 | Benim/Kişi yüzü, gün görünümü (masaüstü) | month-grid.tsx:801-878 `DayColumns` + `aside "Bu hafta önümde"` | Tüm gün, saat ekseni; sağda ileri günler: gün adı (h4) + `EventList` | tıklanmaz (olaylar: POPOVER) | yok |
| T4 | Benim yüzü telefon | month-grid.tsx:277-333 `day-strip` (7 gün düğmesi) + `phoneDays` (seçili gün ve ertesi gün: h3 "11 Aralık Cuma" + `EventList` / "Bu gün iş yok") | hafta günü kısaltması · gün no · olay işareti çizgisi | düğme: `date=` replace | yok |
| T5 | Bölüm yüzü, kişi × gün tablosu başlıkları (masaüstü) · Y | department-calendar-face.tsx:355, 359, 548 · `RosterGrid.ColumnHeader` (DS/roster-grid.tsx:209) | "Pzt" + gün no (ay: sıkışık dikey); seçili/bugün rozeti; hafta sonu zemini | düğme: `selectDay` → `date=` replace; ay görünümünde ve 1024–1279 px'te gün paneli açılır (state) | KGÇ |
| T6 | Bölüm yüzü telefon/<1024 px, gün şeridi (department-calendar-face.tsx:330 · `RosterGrid.DayStrip`, DS/roster-grid.tsx:583) | hafta günü · gün no · "iş var" çizgisi | `date=` replace, altta gün paneli | KGÇ |
| T7 | Bölüm yüzü gün paneli (department-day-panel.tsx:30-244 · `RosterGrid.Panel`) | h3 "11 Aralık Cuma" · özet etiketi · "İşler" listesi (S6, G12) · "Görevlendirme sırası" listesi (K12) · Kapat / "‹ Hafta|Ay" | paneli: masaüstü hafta görünümünde sabit (≥1280 px+imleç), ay/orta genişlikte düğmeyle | yok (panel) |
| T8 | Haftalık program günleri (weekly-schedule.tsx:41-47) | `SectionLabel` "Pazartesi" … (tarih yok) | gün adı | yok | BB |
| T9 | Tarih metni: Görev satırı (`weekday` "11 Aralık Cuma" / `short` "11 Ara"), Onaylar (`list` "11 Ara 2026"), odak kartı figürü (`weekday`), kişi kaydı (`short`), Gelen kutusu güncellemeleri (`relative`), olay kartı "Ne zaman" (`weekday`), kayıt "Ne zaman" (`long`/`weekday`), Haftalık program (yalnız gün adı) | `formatDay` (lib/format.ts:19) altı biçim + `formatDateTime relative` | | yok |

**Özet (Gün):** 8 yapısal biçim (T1–T8) + tarih metninin 6 biçimi (T9). Açılış/tepki: `date=` replace (T1, T4, T5, T6), panel durumu (T5 ay/orta genişlik, T6), tıklanmaz (T2, T3, T8). Seçili gün gösterimi 3 farklı: ay hücresi rozet (`selected-day-badge`), `day-strip` siyah zemin (`bg-ink`), kolon başlığı rozeti (`CalendarDayHeaderLabel`). Telefonda gün şeridi kodda iki kez yazılı: `MonthGrid` içinde elle (month-grid.tsx:277-322) ve `RosterGrid.DayStrip` (roster-grid.tsx:583-): aynı yapı, aynı sınıf dizisi, iki kopya.

---

## 6. BAREM (`PointCategory`)

Barem kayıt türü değildir (ADR-0029 m1; `RecordKind` yok), kendi kayıt görünümü yoktur. Hiçbir görünüşü tıklanmaz.

| # | Ekran · rol | Dosya:satır · parça | Alanlar | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| B1 | Puan baremleri `/management/categories` · Y | F/management/categories/categories-screen.tsx:38 · `Row` | ad · açıklama (meta) · "N puan" (değer) | hiçbir şey | LS |
| B2 | Görev penceresi barem seçici · A+Y | F/tasks/components/task-compose.tsx:173-194 · `PropertySelect`/`PropertyItem` | ad · "N puan" (figür); özel: "Barem dışı, puanı yaz", "Puanı temsilci belirlesin"; tetikleyici sonekinde ", N puan" | seçim | Görev penceresi |
| B3 | Gözetmen ata (kayıtta ve pencerede) · Y | F/calendar/components/supervisor-form.tsx:142, 226 · yerel `<select>` | "ad, N puan (önerilen)" | seçim | yok |
| B4 | Görev kaydı: barem adı rozet satırında (`kind`), puan ayrı satır (task-record.tsx:78, :89) · A+Y | `RecordGrid` | durum · barem adı · … · "Puan: N puan" | hiçbir şey | gövde parçası |
| B5 | Dönemin görevleri satırı (period-tasks.tsx:98) · Y | `Row` meta | "kısa gün, barem adı" / "Barem yok" | hiçbir şey | LS |
| B6 | Barem dökümü tablosu: kişi kaydı (person-record.tsx:63), Hesap (account-screen.tsx:63) · Y (kişi kaydı), A (kendi Hesabı) | DS/person-points.tsx:47 `PersonPointsBreakdown` (`<table>`) | Barem · Adet · Puan · "Döküm toplamı" | hiçbir şey | gövde parçası |
| B7 | Görevler süzgeci (tasks-screen.tsx:237, `FilterFields`) · A+Y | yerel `<select>` | yalnız ad ("Tüm kategoriler"; etiket "Kategori") | seçim | yok |
| B8 | Gelen kutusu odak kartı meta (inbox-user.tsx:70, inbox-manager.tsx:136) | `FocusCard` meta | "barem, N puan" (virgülle) | — | OK |
| B9 | Takvim görev kartı "Puan" satırı (event-card.tsx:52) | `Line` | "N, barem adı" ("puan" sözcüğü yok) | — | OlK |
| B10 | Raporlar görev satırı alt metin (reports-screen.tsx:27) · Y | `Row detail` | "Barem: ad" | — | LS |

Not: "barem" sözcüğü yerine B1'de "Puan baremleri", B7'de "Kategori", B1 diyalogunda "Kategori adı"/"Yeni görev kategorisi" geçiyor (categories-screen.tsx:70-74).

**Özet (Barem):** 10 biçim; hiçbirinin kendi açılışı yok = tek açılış davranışı: "açılmaz/seçilir". En çok farklılaşan: puanın yazımı ("N puan", "N" yalnız, tablo sütunu, virgülle ", N puan"), adın yanında açıklama yalnız B1'de.

---

## 7. DUYURU

| # | Ekran · rol | Dosya:satır · parça | Alanlar | Tıklanınca | Katalog |
|---|---|---|---|---|---|
| U1 | Duyurular `/announcements`, öne çıkan en yeni okunmamış (yoksa en yeni) · A+Y | F/announcements/components/announcements-screen.tsx:82-90 · elle `Link` bloğu (`data-part="focus-announcement"`), `FocusCard` değil | başlık (h2, odak başlığı boyu) · içerik 2 satır · "yazan, kısa gün" | PEEK (masaüstü imleç) / SAYFA-yol (`/announcements/<id>`) | yok (`FocusCard` kalıbı "Gelen kutusu'na özel"; bu ekranın karşılığı yok) |
| U2 | Duyurular "Önceki duyurular" · A+Y | announcements-screen.tsx:62 · `Row` | başlık · "yazan, kısa gün" · (değer, durum yok; okunmadı noktası yok) | U1 ile aynı; açık kayıtta satır `current` | LS |
| U3 | Duyuru kaydı gövdesi · A+Y: PEEK/SAYFA-yol (F/announcements/components/announcement-record-page.tsx:19) | F/announcements/components/announcement-record.tsx:18 `RecordGrid` + elle `p` + yorum `li` (:44) + `CommentForm` | başlık · "Duyuru" · Yayın (uzun gün) · Yazan · metin · Yorumlar: "yazan, rol, göreli zaman" + metin (elle `li`, `Row` değil) · yorum alanı · (Y) "⋯ Duyuruyu sil" | kendi sayfası | gövde parçası |
| U4 | Bildirim paneli satırı (notification-panel.tsx:134), duyuru bildirimi | elle `Link` | başlık · göreli zaman · mesaj | zil: `/announcements/<id>` (m1 istisnası: duyuru kendi adresinde) | yok |
| U5 | Yeni duyuru penceresi (announcements-screen.tsx:93-130) · Y | `DecisionDialog` | form | pencere | Pencere |

Notlar: duyuru `isOpenRecordKind` değil, bu yüzden ÖNİZLEME kartı yok (E/entity-link.tsx:19). Gelen kutusunda duyuru görünüşü yok. Duyurunun açılışı ADR-0029 m1 adlı istisnası ("Duyuru kendi adresinde açılır", DESIGN.md Adlı istisna tablosu).

**Özet (Duyuru):** 5 biçim (U1–U5; U5 form). Açılış: PEEK, SAYFA-yol (aynı bağlantı iki kap), zilden aynı adres; kayıt yığını/bölme yok. 2 ayrı davranış.

---

## 8. Nesne başına sayı özeti

Sayma kuralı: "biçim" = aynı nesnenin kodda ayrı yazılmış gösterimi (farklı parça, ya da aynı parça farklı alan seti); form/pencere hariç; iskelet, boş ve hata durumu hariç. "Açılış" = tıklanınca ayrı kap/adres etkisi (kısaltma tablosu §0). Sayılar benim gruplamamdır; satır numaraları tablolarda.

| Nesne | Biçim | Açılış davranışı | Not |
|---|---|---|---|
| Kişi | 20 (K1–K18; K14a/b/c ayrı) | 6 + tıklanmaz | satır parçası 4 farklı (`Row`, `PointRow` iki kipte, elle blok, `PropertyItem`) |
| Görev | 14 | 9 | `Row` altı farklı alan setiyle |
| Sınav (+gözetmenlik) | 12 | 8 | 5 farklı takvim gösterimi |
| Ders | 4 asıl + 1 dolaylı | 0 kayıt; 3 tepki | kayıt türü değil |
| Gün | 8 + 6 tarih metni | 3 tepki | gün şeridi iki kopya |
| Barem | 10 | 0 (açılmaz) | kayıt türü değil |
| Duyuru | 4 + form | 2 | `FocusCard` kullanmaz |

## 9. En çok farkın olduğu üç yer

1. **Kişi: aynı kişinin satırı 6 ekranda 6 farklı alan setiyle** (K1 ad + "rol, e-posta"; K2 sıra·ad·puan·sapma·görev·son; K3 ad·"Sırada değil"·puan; K6 sıra·ad·"N puan"; K11 ad·puan·"X gün önce"; K12 ad·"Boş"/işler). Puan 9 yerde, "son görev" 4 sözcükle ("Son görev", "Son görevi", "son", "X gün önce"). Sözleşme §5'in "aynı bilgi üç biçimde" bulgusu kodda 6'ya çıkıyor.
2. **Sınav: 5 takvim gösterimi + 3 kayıt gösterimi, açılışı 3'e bölünmüş.** Benim yüzünde çip POPOVER kartı açar, Bölüm yüzünde çip doğrudan kaydı açar, Bölüm gün panelinde ad bağlantısı + ÖNİZLEME; telefonda Benim yüzünde bağlantı. "Eksik gözetmen" iki ayrı yazımla ("N eksik" bloklarda ve panelde, tam cümle odak kartında) ve yalnız yönetici için.
3. **Kayıt açılış kapı: 7 kap, kaynak ekrana göre.** Aynı görev kaydı Onaylar'da BÖLME (`?kayit=`), Görevler'de PEEK (kendi yolunda), Gelen kutusunda PEEK (`?acik=`), Takvim'de SAYFA-acik, Kişi kaydında YIĞIN; Duyuru ve Görev kendi yolunda, Takvim ve Gelen kutusu `?acik=` ile. Gün seçimi de aynı: üç ayrı seçili-gün biçimi, iki kopya gün şeridi.

## 10. Katalogda karşılığı olmayan görünüşler

Satır/çip/blok düzeyinde (kalıp kataloğunda adlı satır yok; kalıpların altındaki elle yazılmış parçalar):
- K4, K5 Sıra başı blokları ("Sıradaki kişi", "Sizin yeriniz"); "Eşit pay" bloğu aynı kalıp (points-screen.tsx:98-120).
- K9'daki çizgi içi kullanımlar katalogda var (BA); K10 gözetmen satırı (exam-record.tsx:48-76) yok.
- K12 gün paneli kişi satırı, S6 gün paneli sınav girdisi, G12 gün paneli iş satırı (department-day-panel.tsx:76-240); `RosterGrid.Panel` kalıp tablosunda yalnız "Kişi × gün çizelgesi" parçası olarak geçer.
- K14b/K14c ve B3, B7 seçiciler (yerel `<select>`, `CandidatePicker`); katalog yalnız "Görev penceresi / `PropertySelect`" satırını verir.
- K15 kişi özeti cümlesi (person-calendar-face.tsx:33).
- S4 `EventList` satırı (month-grid.tsx:583) ve D1 haftalık program satırı (weekly-schedule.tsx:49): ikisi de "saat sütunu + başlık + meta" `Row`'a benzer ama elle.
- U1 öne çıkan duyuru bloğu (announcements-screen.tsx:82); U3 yorum satırı (announcement-record.tsx:44).
- G13/U4 bildirim satırı (notification-panel.tsx:134): `Row` değil, ayrı elle satır.
- T6/T4 gün şeridi (iki kopya), T9 tarih biçimleri.
- G9 `RelatedTasks` altındaki "Tümü (N)", arama ve sayfalama düzeni (DS/related-tasks.tsx): kalıp tablosunda "gövde parçası" olarak geçer, adlı satır yok.
- S11 sınav penceresi ders seçici: "Görev penceresi" satırının `PropertySelect`'ine benzer, adlı satır yok.

Kalıp düzeyinde katalogla çatışma:
- G1 ve U1/U2 Peek açılışı: katalogda Peek "adlı istisna" (bitiş E4); Görevler'de kendi yolunda `/tasks/<id>`, öbür ekranlarda `?acik=`.
- Gelen kutusu Y: K6 `PointRow` katalog "Sıra satırı… Gelen kutusu (yönetici, ilk 5)" satırında geçiyor: katalogda var.
- Sıra satırının iki kipi (`queue` ve `embedded`) tek `PointRow` içinde; "yeni kip yalnız karar kaydıyla" (DESIGN.md okuma kuralı); kayıt var mı doğrulanmadı.

Kapsam dışı: `app/(portal)/calendar/prototip/*`, `app/(portal)/tasks/prototip/*`, `E/prototype-record-opening.tsx`, `F/calendar/components/prototype-exam-pane.tsx`, `prototype-lesson-pane.tsx` (prototip; `?variant=a|c`).
