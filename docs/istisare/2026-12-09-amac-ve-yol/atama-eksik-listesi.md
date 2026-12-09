# Görev atama penceresi ve gözetmen atama: eksik listesi (2026-12-09)

Bu belge yalnız eksikleri sıralar; öneri ve tasarım içermez. Kaynak kısaltmaları: **P** PRODUCT.md T1 · **E** ekran listesi E6 kararı · **Y** yürüyüş (`yuruyus-temsilci.md`) · **S** temsilci görüşmesi (`sozlesme.md`) · **D** 21st denetimi · **K** kod gözlemi · **G** görev/gözetmen farkı.

Doğrulama düzeyi: kod okundu; masaüstü tarayıcıda (staging verisi, yerel dev sunucusu, `e2e-admin-gmim`) pencere açılıp odak, Tab sırası, kişi ve barem listeleri, Esc, Enter, dış tıklama ve doğrulama hataları ölçüldü; hiçbir kayıt oluşturulmadı (tek gönderim denemesi kişi seçilmediği için istemci doğrulamasında durdu). **Telefon penceresi tarayıcıda doğrulanmadı.** Dev sunucusu üretim yapısından yavaştır; zamana bağlı ölçümler (K1) yaklaşıktır.

## 1. Pencere ve giriş noktaları (dosya:satır)

Pencere: `TaskCompose`, `src/features/tasks/components/task-compose.tsx:59-296`; form durumu ve gönderim `src/features/tasks/components/task-form.tsx:27-108`; sunucu `src/app/api/tasks/route.ts:25-37`, `src/features/tasks/schemas.ts:34-43`, `src/features/tasks/server/task-service.ts:147-234`.

| Giriş | Yer | Açılışta taşınan |
|---|---|---|
| Kenar çubuğu/üst kalem "Yeni görev" | `task-compose.tsx:19-36` (`NewTaskButton`), `src/components/app-shell/portal-toolbar.tsx:166` | hiçbiri (kişi boş, tarih bugün) |
| Görevler "Görev oluştur / Görev bildir" | `src/features/tasks/components/tasks-screen.tsx:113` (`max-lg:hidden`), pencere `:173` | hiçbiri |
| Takvim hücre menüsü "Görev oluştur" (Bölüm yüzü, masaüstü menü, telefon alttan sayfa) | `src/features/calendar/components/cell-add-menu.tsx:51`; `department-calendar-face.tsx:127-131,714` | kişi + gün |
| Takvim sayfa başı "⋯ → Görev oluştur" / Ar.Gör "Görev bildir" | `src/features/calendar/components/calendar-screen.tsx:130,141,137`; `:101-105` | hiçbiri (`openTaskCompose()` argümansız; `Sınav ekle` seçili günü alıyor, `:133`) |
| Ar.Gör boş gün hücresi | `calendar-screen.tsx:207` | gün |
| Görevlendirme sırası | yalnız üst çubuk kalemi (yürüyüş J5a); sıra ekranında ayrı "Görev ver" yok | hiçbiri |
| Kişi kaydı | `src/features/people/components/person-actions.tsx:55-61` menü: Takvimini gör, Parola sıfırla, Temsilci yap, Pasife al, Daimi görevler, Kaldır; "Görev ver" yok (Y J5b) | yok |
| Prototip kopyaları (aynı `TaskCompose`'u çağırır) | `src/app/(portal)/calendar/prototip/screen.tsx:128,135-140`, `.../department-face.tsx:633`, `src/app/(portal)/tasks/prototip/screen.tsx:212` | aynı |

Gözetmen atama yolları:

| Yol | Yer |
|---|---|
| Takvim hücre menüsü "Gözetmen ata: KOD" → pencere | `cell-add-menu.tsx:52-56`; `supervisor-form.tsx:184-243` (`SupervisorAssignDialog`), açılış `department-calendar-face.tsx:716` |
| Sınav kaydı: barem + kişi + "Gözetmen ekle", "Uygun gözetmenleri ata" | `supervisor-form.tsx:92-161` (`:148`, `:155`), kayıtta `exam-record.tsx:144` |
| Sınav bölmesi (prototip) aday listesi "Ata" | `src/features/calendar/components/prototype-exam-pane.tsx`, `src/app/(portal)/calendar/prototip/exam-pane.tsx` |
| Gözetmeni değiştir / çıkar | `src/features/calendar/components/supervisor-actions.tsx:111-199` (`SupervisorRowMenu`) |
| Gelen kutusu "Gözetmen ekle" (yalnız takvimde sınav gününe götürür, atama yapmaz) | `src/features/dashboard/components/inbox-manager.tsx:94` |
| Seçici | `supervisor-actions.tsx:60-108` (`CandidatePicker`), sıralama `:38-57` + `availability.ts:58-66` |
| Sunucu | elle `src/app/api/exam-supervisors/route.ts:46-90`, otomatik `src/app/api/supervisor-assign/route.ts:12-95`, aday sırası `src/features/calendar/server/exam-duties.ts:59-71` |

## 2. Görev penceresinin bugünkü envanteri

**Alanlar ve sıra (yönetici):** bölüm etiketi + başlık "Yeni görev" ("Görev bildir": Ar.Gör) → Görev başlığı (zorunlu, ≥3 harf, ≤1000; `:134-136`) → Not (isteğe bağlı, ≤1000; `:137-139`) → tek satırda: Kişi (`:143-172`, yalnız yönetici) · Barem (`:173-194`) · Puan kutusu (yalnız "Barem dışı", `:196-213`) · Tarih (`:215-231`) · Süre (`:232-238`) → alan hataları → Atama biçimi radyoları (`:246-272`; yönetici ve kendisi dışında biri) → alt çubuk: "Bir tane daha" anahtarı, "Görev oluştur" (kendisi/Ar.Gör: "Onaya gönder"; bekleme: "Gönderiliyor").

**Kişi seçici (ölçüldü):** satır = sıra no · ad · "N puan" (okuyucuya "K. sırada, N puan"); arama kutusu "Kişi ara"; boş: "Kimse bulunamadı". Staging'de 10 kişi, puanlar 8, 10, 10, 10, 10, 12, 13, 13, 15, 27. Aktif `user` ve `admin` (Temsilci kendisi 7. sırada); Başkan, Dekan, pasifler yok (`use-task-reference-data.ts:27`). Sıra API'den (`/api/points`), pencerede hesaplanmaz (`task-compose.tsx:82-85`). Seçilince tetikleyicide yalnız ad kalır (`PropertyItem` `label` = ad).

**Barem seçici (ölçüldü):** "Barem dışı, puanı yaz", (yalnız kendisi için "Puanı temsilci belirlesin"), ayraç, baremler "ad · N puan" (7 barem; "Gözetmenlik (1 sınav)" ve "Gözetmenlik (mesai dışı)" dahil). Barem açıklaması gösterilmez; `description` alanı yalnız "N puan"ı ekran okuyucuya tekrar eder (`:192`). Seçilince tetikleyici sonunda ", N puan".

**Varsayılanlar:** tarih = `initial.date` ya da bugün (İstanbul günü, `task-form.tsx:13`); kişi = `initial.assistantId` ya da boş; **atama biçimi = "Kişi kabul etti, puanı ekle"** (`task-form.tsx:35`), ikinci radyo, birincisi "Kişinin yanıtını bekle"; barem boş; süre boş.

**"Bir tane daha":** anahtar kapalı başlar, `more` ref'ine yazılır (`:279-282`). Kayıttan sonra: bildirim ("Kabul edildi, N puan eklendi." / "Görev atandı." / "Kayıt onaya gönderildi."), `task.reset()` (hatalar, kişi → açılıştaki kişi, barem boş, **atama biçimi "kabul etti"ye döner**), `form.reset()` (başlık, not, tarih açılış değerine, süre), odak başlığa; anahtar açık kalır. Tarayıcıda doğrulanmadı (kod).

**Doğrulama ve hata metinleri:** "Görev başlığı en az 3 harf olmalı." · "Bir kişi seçin." · "Puanı yazın." · "Barem seçin ya da barem dışı puanı yazın." · sunucu hatasında pencere açık, form altı mesaj (sunucu metni ya da "Görev kaydedilemedi.") · kişi listesi hatası "Kişi listesi alınamadı. Pencereyi kapatıp yeniden deneyin." (`:107`). Alan hataları satırın altında, `aria-describedby` bağlı; ilk hatalı alan odak alır (başlık → kişi → barem → puan; `task-form.tsx:84-88`). Ölçüldü: boş kişi ve baremle gönderimde iki mesaj çıktı.

**Durumlar:** yükleme: kişi düğmesi `assistants`/`points` gelene kadar devre dışı (`:153`), "Görev oluştur" kişi listesi yüklenirken ya da hatalıyken devre dışı (`:287`); boş kişi listesi: "Kimse bulunamadı"; hata: yukarıdaki cümle, yeniden dene düğmesi yok; gönderirken pencere kapatılamaz (`:87-91`), düğme `aria-busy`.

**Klavye ve odak (ölçüldü, masaüstü):** açılışta odak Görev başlığı (`useDialogFocus`, `:70`). Tab sırası: Not → Barem → Tarih (3 durak: gün, ay, yıl) → Süre → Atama biçimi → Bir tane daha → Görev oluştur → Kapat → başlık (pencerede tutulur). Esc: açık seçiciyi kapatır, pencereyi değil (`keepPropertySelectEscape`); seçici kapalıyken pencereyi **dolu da olsa onaysız** kapatır, dış tıklama da (ölçüldü). Enter: başlıkta yeni satır ekler, göndermez (ölçüldü: başlık "…\n"); Cmd/Ctrl+Enter kısayolu kodda yok (`task-compose.tsx`, `task-form.tsx` taraması).

**Telefon (kod):** pencere alttan sayfa (`data-sheet`, `max-h` klavye payı, `:119`); seçiciler `presentation="auto"` ile alt sayfa; Görevler'deki düğme telefonda gizli (`tasks-screen.tsx:113`), yol kalem ve Takvim hücre menüsü. Tarayıcıda açılmadı → **doğrulanmadı**.

## 3. 21st kuralcı denetim (`@21st-dev/cli review`, 6 dosya, `--json`, `--fix` yok)

6 dosya (`task-compose.tsx`, `task-form.tsx`, `supervisor-form.tsx`, `supervisor-actions.tsx`, `cell-add-menu.tsx`, `property-select.tsx`): 3 hata, 0 uyarı, 0 öneri; 3'ü de `focus-outline-none` (güven 0,9). Elle doğrulama:

| Bulgu | Karar |
|---|---|
| `task-compose.tsx:209` puan kutusu `outline-none`, kap (`:197`) odak göstergesi taşımıyor (yalnız `has-aria-invalid:border-danger`) | **Gerçek** (D1) |
| `task-compose.tsx:119` pencere kabı `outline-none` | Yanlış pozitif: kap odak almaz, odak alanlara gider |
| `property-select.tsx:12` arama kutusu `outline-none` | Yanlış pozitif: aynı satırda `focus-visible:outline-2` var |

Başka tasarım denetimi (duyarlılık, dokunma hedefi, hareket) bu araçla bulunmadı; yoklanmadı de değil, aracın kuralları yalnız yukarıdakini işaretledi.

## 4. Eksikler: görev atama penceresi

Etki sütunu Temsilcinin hangi kararını zorlaştırdığını söyler.

| # | Eksik | Kaynak | Kanıt | Etki |
|---|---|---|---|---|
| P1 | Kişi satırında o gün sınav ya da ders çakışması yok | P (T1), E6 | `task-compose.tsx:158-170` yalnız sıra ve puan; Y J1 adım 8 ("çakışma… bilgisi yok"); aynı veri istemcide var (`useCalendarExams`, `useWeeklySchedule`, `supervisor-actions.tsx:39-41`) ama pencere okumuyor | "Kime verirsem o gün boş mu" sorusu için pencere kapanıp Takvime bakılıyor; sıradaki kişiye çakışan iş atanabiliyor |
| P2 | Son görev tarihi yok | P (T1), E6 | `lastTaskDate` API'de var (`src/features/points/types.ts:28`), pencere okumuyor; Y J1 adım 8 | Aynı puanda iki kişiden (10, 10, 10, 10) kime önce verileceği görünmüyor |
| P3 | Sıranın nedeni görünmüyor: eşit puanda eşitliğin bozulması, eşit paydan sapma, dönem görev sayısı yok | P (T1), DESIGN.md:415 | Staging'de 4 kişi 10 puanda, listede 2.–5. sıra; `deviation`, `periodTaskCount` API'de (`points/types.ts:25-27`), pencerede kullanılmıyor | "Neden ikinci" sorusuna pencere cevap vermiyor; adalet gerekçesi Excel'deki gibi kafada |
| P4 | Karar bilgisi yalnız liste açıkken görünür; kişi seçilince tetikleyicide ad kalır (puan, sıra, durum yok) | P (T1), Y | `PropertyItem` `label = name` (`property-select.tsx:36`); Y J5a adım 5-7, Y özet "seçim yapılınca kapanan liste" | Seçimi doğrulamak için listeyi yeniden açmak gerekiyor |
| P5 | Pencere modal; perde Takvim ızgarasını ve gün panelini örter | P (T1), Y | `task-compose.tsx:112,119`; DESIGN.md:343; Y J1 adım 4-7 ("pencere açıkken boş/sıra yok") | Temsilci hücreden açsa da aynı günün diğer kişilerini penceredeyken göremiyor, kişiyi değiştirmek karara kör |
| Y1 | Görevlendirme sırasından açınca sıradaki kişi taşınmıyor (kişi boş) | Y | Y J5a adım 4-5; `NewTaskButton` argümansız (`task-compose.tsx:33`) | Sıra ekranında "sıradaki: Emre" görüp kalemle açan Temsilci kişiyi yeniden seçiyor |
| Y2 | Kişi kaydından ve Kişi yüzü takviminden görev verme yolu yok | Y | Y J5b ("Kişinin takviminden görev ekleme yolu yok", "boş hücreye tıklayınca hiçbir şey açılmaz"); `person-actions.tsx:55-61` | Kişiyi inceleyip karar veren Temsilci karar yerinden atamaya geçemiyor |
| E1 | Görev başlığı baremden gelmiyor; başlık ayrı zorunlu alan, barem ayrıca zorunlu | E6 (karar 19), S 7 | `task-compose.tsx:134-136`, `task-form.tsx:79,82`; ADR-0021 alanı hâlâ iki | Aynı bilgi iki kez yazılıyor; başlığa barem adı yazılıyor (S §11) |
| E2 | Süre serbest metin, yarım saatlik liste yok | E6 (karar 20), S 20 | `task-compose.tsx:235` (`maxLength={100}`); `schemas.ts:39` `hoursWorked: string` | Tutarsız süre metinleri; raporlanamaz |
| E3 | Tarih tarayıcı yerel seçici; 3 Tab durağı; seçici tek tıkla açılıyor ama "kare kare" | E6, S 21 | `task-compose.tsx:218-228` (`type="date"`); DESIGN.md kataloğunda tarih kalıbı yok; Tab ölçümü: gün, ay, yıl ayrı durak | Tarih kararı yavaş; klavyede 3 durak |
| S1 | "Bir tane daha" ne yaptığını söylemiyor; kayıttan sonra atama biçimini sessizce "kabul etti"ye döndürüyor | S 8 | `task-compose.tsx:277-286`, `task-form.tsx:49-54` (`reset` → `'accepted'`); davranış koddan, tarayıcıda doğrulanmadı | Temsilci "yanıtını bekle" seçip arka arkaya girerken ikinci kayıtta puan hemen eklenebilir (geri alınmaz) |
| S2 | Barem açıklaması pencerede yok; seçerken kural görünmez | S 18, S §12/14 | `task-compose.tsx:192`; `PointCategory.description` şemada var (`prisma/schema.prisma:45`, S §12), listede kullanılmıyor | Doğru baremi seçmek Fatih'in hafızasında kalıyor |
| S3 | Atama biçimi sorusu pencerenin sonunda ve varsayılanı "kabul etti" (puanı hemen yazar); ilk radyo "yanıtını bekle" | S §11-12, Q3 | `task-form.tsx:35`, `task-compose.tsx:246-272`; Temsilci iki kez yanlış seçip reddetti (S §11) | Varsayılanla bırakılan yanlış seçim puanı yazıyor; geri alma ayrı iş |
| D1 | Puan kutusu klavye odağı görünmüyor | D | `task-compose.tsx:197-210` | "Barem dışı" puanı klavyeyle yazarken odak yeri belli değil |
| K1 | Kişi düğmesi yükleme bitene dek devre dışı; bu aralıkta gönder ve odak başarısız | K | `task-compose.tsx:153`; ölçüm: dev'de 2,9 sn devre dışı, Tab sırası kişiyi atladı, o aralıkta hata gönderimi odağı `body`'de bıraktı (üretimde süre ölçülmedi) | Hızlı açıp yazan kullanıcı kişi adımını klavye ile geçiyor |
| K2 | Liste hataları: `/api/points` hatasında sıra sessizce kaybolur (kişi listesi sırasız çalışır, uyarı yok); kişi listesi hatasında yeniden dene düğmesi yok | K | `task-compose.tsx:83-85,153,107` | Sırasız listeyle "sıradaki" sanılarak atama yapılabilir |
| K3 | Esc ve dış tıklama dolu pencereyi onaysız kapatır; Enter göndermez, Cmd+Enter yok | K | Ölçüldü; `task-compose.tsx:87-91` | Yanlış tıkta başlık, not ve seçimler kayboluyor |
| K4 | Tarih için istemci doğrulaması yok; alan boşsa istek sunucuya gidiyor | K | `task-form.tsx:73-100` (tarih denetimi yok), `noValidate` (`task-compose.tsx:132`), sunucu `schemas.ts:4`; sonuç ekranı doğrulanmadı | Tarihi silen kullanıcıya alan altı mesaj yerine genel hata |
| K5 | Gözetmenlik baremleri görev penceresinde seçilebilir ve sınava bağlanmadan puan yazar | K, nesne haritası Q6 | Ölçüldü: "Gözetmenlik (1 sınav)", "(mesai dışı)" listede; `task-compose.tsx:191-193` baremleri süzmez; görevde sınav bağı alanı yok | Gözetmenlik puanı sınavsız girilebilir: sınavın gözetmen sayısı ve çakışma hesabı onu görmez (Fizik 1 türü çift kayıt riski) |
| K6 | Takvim "⋯ → Görev oluştur" ve Ar.Gör "Görev bildir" seçili günü taşımıyor | K | `calendar-screen.tsx:130,141` argümansız; `Sınav ekle` günü taşıyor (`:133`) | Haftalık/günlük bakıp "Görev oluştur" diyen kullanıcı bugünün tarihiyle açıyor |
| K7 | Puan kutusu 3 karakter genişliğinde, izin verilen 1000 (4 hane) sığmaz | K | `task-compose.tsx:209` (`w-[3ch]`), `max={1000}` (`:207`) | Barem dışı büyük puan yazılırken görünmez; ölçülmedi |

## 5. Görev atama ile gözetmen atama: aynı iş, farklı yol

| # | Fark | Görev penceresi | Gözetmen atama | Kanıt | Etki |
|---|---|---|---|---|---|
| G1 | Üç ayrı sıralama ölçütü | `totalPoints` sırası (API `rank`) | elle seçici: boşluk durumu → bu ayki gözetmenlik sayısı → ad; otomatik: `totalPoints` artan, çakışanları sonra eler | `task-compose.tsx:85`; `availability.ts:58-66`; `exam-duties.ts:59-64` | Aynı Temsilci, aynı gün: iki yerde iki farklı "sıradaki"; metin "en düşük puanlı" (`supervisor-form.tsx:158`) elle seçici için geçerli değil |
| G2 | Kişi listesindeki bilgi | sıra, puan | uygunluk sözcüğü + bu ay sayısı; sıra, puan, son görev yok | `property-select.tsx:36-47` kullanımı; `supervisor-actions.tsx:95,101`; nesne-yer K14a/K14b | Gözetmen seçerken puan dengesi görünmüyor |
| G3 | Çakışma bilgisi yalnız gözetmen seçicide; yokluk/izin hiçbirinde yok | yok | sınav çakışması, ders, aynı gün sınav | `availability.ts:21-29,45-52`; `availability.ts` içinde yokluk yok; Takvim açıklamasında "Yokluk" türü var (DESIGN.md:458) | Görev ver/gözetmen ver kararlarında aynı veri iki kez, yarım |
| G4 | Atama biçimi: gözetmende "kabul etti" yolu yok | iki radyo; "kabul etti" puanı hemen yazar | her zaman "kabul etmesi bekleniyor" | `src/app/api/exam-supervisors/route.ts:86`; `addSupervisor` bekleyen görev yazar | Telefonda kabul edilen gözetmenliği Temsilci tek adımda kaydedemiyor (Q3, S 5-6) |
| G5 | Alan farkları | başlık, not, kişi, barem (aramalı seçici), tarih, süre | barem (yerel `<select>`, "önerilen"), kişi; tarih sınavdan, başlık yok | `supervisor-form.tsx:140,224` (yerel select); `task-compose.tsx:173-194` | Aynı "barem" iki ayrı denetim; gözetmende önerilen barem var, görevde yok |
| G6 | Önerilen barem yalnız gözetmende; görev penceresi gözetmen baremlerini sınavsız verir | yok (K5) | `examBaremOptions` önerir | `src/features/calendar/barem.ts`; K5 | Yanlış baremle puan yazma riski görev yolunda |
| G7 | Aynı gün uyarısı yalnız gözetmende | yok | "Aynı gün başka sınav / Yine de ata" ikinci pencere (ilk pencere kapanır) | `supervisor-form.tsx:163-169,198-199,234-240` | Görevde aynı gün ek yük uyarısı yok; gözetmende uyarı geldiğinde pencere değişiyor |
| G8 | "Bir tane daha" yalnız görevde; gözetmen penceresi her atamada kapanır, kayıttaki formda açık kalır | var | `SupervisorAssignDialog` `onAssigned` kapatır (`:198`); kayıt formu kişiyi sıfırlar (`:67`) | `supervisor-form.tsx:67,198` | Eksik 3 gözetmenli sınav için pencere 3 kez açılıyor (hücre menüsü yolunda) |
| G9 | "Uygun gözetmenleri ata" kimi seçeceğini önceden göstermez; yalnız sayı ve ad sonuçta, aynı gün sınavı olanlar da atanır | yok | düğme → doğrudan yazar; sonuç "N gözetmen atandı…, bu gün başka sınavı da olanlar: …" | `src/app/api/supervisor-assign/route.ts:49-52,92`; `supervisor-form.tsx:155` | Toplu yazmadan önce önizleme yok; adalet sırası toplu atamada görünmez |
| G10 | Aynı iş dört giriş, dördü ayrı bilgi düzeyinde | pencere | hücre menüsü penceresi, kayıt formu, prototip bölmesi, değiştir penceresi | bkz. bölüm 1 | Aynı sınavda hangi yoldan atandığına göre farklı ölçüt ve uyarı |
| G11 | Reddedenler: otomatik atama onları dışlar; elle seçicide durum doğrulanmadı | n/a | otomatik: `rejected` görevleri eler; elle: yalnız mevcut gözetmenleri eler | `exam-duties.ts:65-70`; `supervisor-actions.tsx:34-35` | Reddeden kişiyi elle yeniden seçmek mümkün olabilir, **doğrulanmadı** |

## 6. Aynı işi yapan ayrı pencereler ve bileşenler

Karar (ürün sahibi, 2026-12-09, koordinatör aktardı): Temsilcinin atama penceresi, Ar.Gör'ün bildirme penceresi ve sınav gözetmeni atama tek görev penceresi olacak; gözetmenlik görevin alt türü. Aşağıda bugünkü ayrı parçalar; yalnız fark, öneri yok.

**Bulgu 1: "Görev bildir" ayrı pencere değil.** Ar.Gör'ün "Görev bildir"i Temsilcinin "Yeni görev"i ile **aynı bileşendir** (`TaskCompose`, `task-compose.tsx:59`); `manager` bayrağı alanları kapatır (`task-form.tsx:29`, `:37`). Temsilci kendisini kişi olarak seçince de aynı "bildir" kipine düşer (`forSelf`). Yani yapısal olarak iki pencere değil üç kip: **Yönetici → başkası** (atama/kabul etti), **Ar.Gör ya da Temsilci → kendisi** (bildir, onaya), ve ayrı bileşenlerdeki gözetmen yolları. "Telafi/bildirim varyantı" olarak görev oluşturan ayrı pencere bulunmadı; ilgili benzer ama ayrı bileşenler tabloda (T3-T5).

| # | Pencere / bileşen | Yer | Kimin için, ne yapar | Sunucu |
|---|---|---|---|---|
| T1 | Görev penceresi, yönetici kipi ("Yeni görev") | `task-compose.tsx:59-296` | yönetici başkası için: kişi, barem, atama biçimi | `POST /api/tasks` `kind: assign | accepted` |
| T2 | Görev penceresi, bildirme kipi ("Görev bildir", "Onaya gönder") | aynı dosya; başlık `:124`, düğme `:288`; girişler `tasks-screen.tsx:113`, `calendar-screen.tsx:141`, kalem `portal-toolbar.tsx:166` | Ar.Gör kendi işini bildirir; Temsilci kendisini seçerse aynı | `POST /api/tasks` `kind: report` (onaya düşer) |
| T3 | Gözetmen ata penceresi | `supervisor-form.tsx:184-243` (`SupervisorAssignDialog`, `DecisionDialog`) | yönetici sınava kişi atar (hücre menüsünden) | `POST /api/exam-supervisors` |
| T4 | Sınav kaydındaki gözetmen bölümü | `supervisor-form.tsx:92-161` (+ prototip: `prototype-exam-pane.tsx`) | aynı iş, kayıt içinde; ek: otomatik atama | `POST /api/exam-supervisors`, `POST /api/supervisor-assign` |
| T5 | Gözetmeni değiştir penceresi | `supervisor-actions.tsx:172-188` | atanmış kişiyi başkasıyla değiştirir | `PUT /api/exam-supervisors` |
| T6 | Yurtdışı telafisi (araç ekranı, pencere değil) | `src/features/management/absence/absence-screen.tsx:31-150` | yönetici bir kişiye telafi puanı ekler (görev değil, puan) | `POST /api/absence-compensation` |
| T7 | Daimi görevler penceresi | `person-actions.tsx:147-190` (`DutiesDialog`) | yönetici kişiye "daimi görev" adı ekler/siler | `POST /api/pending-duty` |
| T8 | Sınav ekle/düzenle penceresi | `src/features/calendar/components/exam-form.tsx:70-225` | sınavı kurar; gözetmen sayısı yazar, kişi atamaz | `/api/exams` |
| T9 | Onaylarda puan kutusu | `approvals-screen.tsx:222` | onaylarken puanı belirler/düzeltir (görev oluşturmaz) | onay ucu |

**Alan karşılaştırması (T1 = T2 aynı bileşen; T3/T4 farkları):**

| Alan | T1 yönetici | T2 bildirme | T3 gözetmen penceresi | T4 sınav kaydı |
|---|---|---|---|---|
| Pencere başlığı | "Yeni görev" (`:124`); kalemin erişilebilir adı her kipte "Yeni görev" (`:27`) | "Görev bildir" (kalem adı yine "Yeni görev") | "Gözetmen ata" + açıklama sınav adı (`:208-209`) | bölüm başlığı "Gözetmen ata" (`:137`) |
| Başlık/ad alanı | Görev başlığı, zorunlu | aynı | yok (sınavdan gelir) | yok |
| Not | var | var | yok | yok |
| Kişi | `PropertySelect` (aramalı), etiket "Araştırma görevlisi", tetikleyici "Kişi" (`:143-156`) | yok (kendisi) | `CandidatePicker` içinde `PropertySelect`, etiket "Gözetmen", yer tutucu "Kişi seçin" (`supervisor-actions.tsx:60-104`), alan görünümü `fieldControl` (kutu) | aynı `CandidatePicker` |
| Kişi listesi içeriği | sıra, puan | — | uygunluk sözcüğü, gruplu ("O saatte boş" / "Meşgul…") | aynı |
| Kişi hata metni | "Bir kişi seçin." | — | düğme devre dışı, metin yok | aynı |
| Barem | `PropertySelect` etiket "Barem", yer tutucu "Barem", süzgeç yok, "Barem dışı" seçeneği (`:173-194`) | aynı + "Puanı temsilci belirlesin" | **yerel `<select>`**, etiket "Puan baremi" + ipucu, "(önerilen)" eki, "Barem bulunamadı" (`:222-229`) | aynı yerel `<select>` (`:138-145`) |
| Barem hata metni | "Barem seçin ya da barem dışı puanı yazın." | aynı | yok; baremsiz düğme devre dışı | aynı |
| Puan elle | "Barem dışı" ile kutu | aynı | yok (barem zorunlu) | yok |
| Tarih | yerel `type="date"`, simge+kutu (`:215-231`) | aynı | yok (sınav günü) | yok |
| Süre | serbest metin "Süre" | aynı | yok | yok |
| Atama biçimi | radyo: "Kişinin yanıtını bekle" / "Kişi kabul etti, puanı ekle" | yok | yok (hep bekle) | yok |
| Ana düğme | "Görev oluştur" | "Onaya gönder" | "Gözetmen ekle" | "Gözetmen ekle" (ikincil düğme) |
| Çoklu giriş | "Bir tane daha" anahtarı | aynı | yok | yok (kişi sıfırlanır) |
| Başarı metni | "Kabul edildi, N puan eklendi." / "Görev atandı." | "Kayıt onaya gönderildi." | "X gözetmen olarak eklendi; kabul etmesi bekleniyor" (`:92` rota) | aynı |
| Aynı gün uyarısı | yok | yok | ikinci pencere "Aynı gün başka sınav" → "Yine de ata" | aynı |
| Hata gösterimi | alan altı (`FormError`), form altı | aynı | `toast.error` (`supervisor-form.tsx:78`) | aynı |
| Kabuk | kendi `DialogPrimitive` kabı (`task-compose.tsx:110-120`, DESIGN.md:602: "kendi kabını çiziyor") | aynı | `DecisionDialog` (30rem, `decision-dialog.tsx:83`) | sayfa içi bölüm |
| Başlangıç odağı | başlık alanı | başlık alanı | `DecisionDialog` varsayılanı (ilk odaklanabilir; doğrulanmadı) | n/a |
| Telefon | alttan sayfa (`data-sheet`) | aynı | alttan sayfa (`DecisionDialog`) | sayfa |
| Genişlik | 40rem (`:119`) | aynı | 30rem | n/a |

**Seçici bileşenleri (aynı iş, farklı parça):**

| Seçici | Görev penceresi | Gözetmen yolları | Diğer ayrı kişi/barem/tarih seçicileri |
|---|---|---|---|
| Kişi | `PropertySelect` + `PropertyItem` lead/figure (`property-select.tsx:36-47`) | `CandidatePicker` (`supervisor-actions.tsx:60`) = `PropertySelect` + gruplu `PropertyItem` hint, görünüm `fieldControl` | yerel `<select>`: telafi (`absence-screen.tsx:84`), Görevler süzgeci (`tasks-screen.tsx:232`), Takvim "Kimin takvimi" (`calendar-screen.tsx:177-187`); Daimi görev: yalnız metin |
| Barem | `PropertySelect` | yerel `<select>` (`supervisor-form.tsx:140,224`) | yerel `<select>`: Görevler süzgeci (`tasks-screen.tsx:240`) |
| Tarih | yerel `type="date"` + gizli takvim simgesi, `showPicker()` (`task-compose.tsx:218-228`) | sınavdan | yerel `type="date"` düz: sınav (`exam-form.tsx:214`), telafi (`absence-screen.tsx:91,94`), Görevler süzgeci (`tasks-screen.tsx:242,245`) |
| Sayı/puan | `<input type=number>` 3 karakter (`task-compose.tsx:198-210`) | yok | Onaylar'da ayrı puan kutusu (`approvals-screen.tsx:222`); sınavda "Gerekli gözetmen" sayı (`exam-form.tsx:215-216`) |
| Süre | serbest metin | yok | sınav saatleri `type="time"` (`exam-form.tsx:218-219`) |

**Fark özeti (ayrı pencereler arasında):**
- F1 Aynı "barem" üç denetim: aramalı `PropertySelect` (görev), yerel `<select>` (gözetmen, Görevler süzgeci).
- F2 Aynı "kişi" iki görünüm: sırayla lead/figure'lı satır (görev) ve gruplu uygunluk satırı (gözetmen); kutu görünümü de ayrı (`propertyBox` / `fieldControl`).
- F3 Alan adı: "Araştırma görevlisi" (görev, telafi) / "Gözetmen" (gözetmen) / "Yeni gözetmen" (değiştir, `supervisor-actions.tsx:182`); yer tutucu "Kişi" / "Kişi seçin".
- F4 Sıra: görev penceresinde başlık→not→kişi/barem/tarih/süre→atama biçimi; gözetmen penceresinde barem→kişi (barem önce), kayıt formunda barem→kişi→düğmeler.
- F5 Doğrulama yeri: görev: istemci, alan altı, ilk hatalı alana odak (`task-form.tsx:84-88`); gözetmen: düğme devre dışı + toast, alan hatası yok.
- F6 Hata ve başarı bildirimi: görev `notify` + `FormError`; gözetmen `sonner` `toast`; telafi `notify` + `FormError`; Daimi görev `notify` + alan hatası ("Görev adı yazın.").
- F7 Kapatma: görev penceresi dolu veriyi onaysız kapatır (K3); gözetmen penceresi gönderirken kapatılamaz (`decision-dialog.tsx:68`), dolu veride kapanma davranışı doğrulanmadı.
- F8 Kalem erişilebilir adı "Yeni görev" Ar.Gör için de; pencere açılınca başlık "Görev bildir" (ad ile başlık uyuşmuyor, `task-compose.tsx:27,124`).
- F9 Telafi ve Daimi görev, görev oluşturmaz ama aynı "kişiye iş/puan yaz" niyetini ayrı ekranda yapar; kişi ve tarih seçicileri üçüncü bir kalıp (yerel `<select>`/`<input type=date>`).
- F10 Kullanılan kabuk: görev penceresi kendi `DialogPrimitive` kabını çiziyor; diğer pencereler `DecisionDialog` (DESIGN.md:602-603 aynı ayrımı kayda geçirmiş).

## 7. Sayım

Görev atama penceresi eksikleri (21): **P** 5 (P1-P5) · **E** 3 (E1-E3) · **Y** 2 (Y1-Y2) · **S** 3 (S1-S3) · **D** 1 (D1; 2 yanlış pozitif sayılmadı) · **K** 7 (K1-K7). Görev/gözetmen farkı: 11 (G1-G11). Ayrı pencere/bileşen: 9 parça (T1-T9), 10 fark (F1-F10); Ar.Gör "Görev bildir" ayrı pencere değil, aynı `TaskCompose`'un kipi. Doğrulanmayanlar: telefon pencere davranışı, K4 sonucu, K7 görünüm, G11, S1 (yalnız kod).
