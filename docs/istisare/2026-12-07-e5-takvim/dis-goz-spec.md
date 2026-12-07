# E5 spec ve biletleri: dış göz (2026-12-08)

Kapsam: [spec](../../specs/2026-12-08-e5-takvim.md), `.scratch/e5-takvim/issues/01–10`, ADR-0039, sözleşme §16–22, skill incelemesi; kod ve DESIGN.md ile karşılaştırıldı. Hiçbir dosya değişmedi. Plan yazanın sonucuna güvenilmedi; her olgu koddan yeniden bakıldı.

## ENGELLEYİCİ (uygulamadan önce düzelt)

**B1. Hücreden ekleme, bugünkü kodla yapılamıyor; "sınav gözetmenliği" ne demek tanımsız.**
- Hikâye 6 ve bilet 04 "görev penceresi ya da sınav formu, kişi ve gün dolu" diyor. Ama `ExamForm` bir sınav yaratır; şemada kişi yok (`src/features/calendar/schemas.ts:13-24`: courseCode, courseName, date, timeSlot, requiredSupervisors…), gözetmen sonradan `SupervisorForm` ile eklenir. "Mert Demir için sınav formu" diye bir şey yok.
- `TaskCompose({ open, onOpenChange })` hiç öz nitelik almıyor (`src/features/tasks/components/task-compose.tsx:54`); kişi ve tarih `useTaskForm` içinde durumdan (`assistantId` null, tarih bugün) geliyor (`task-form.tsx:30-40`). "Önceden dolu" için bu API değişir; oysa spec (Dosya sahipliği, bilet 04 "Pencerenin içi değişmez (E6)") görev penceresinin içini E6'ya bırakıyor ve TaskCompose "kendi kabını çiziyor" diye kalıp testinde izinli sapma listesinde (`kalip-uygunlugu.test.ts` IZIN).
- Saat: `Task` modelinde saat alanı yok (`prisma/schema.prisma:53-74`; yalnız `date` ve serbest metin `hoursWorked`). Bilet 06 ("kişi, gün ve saat dolu") ve 07 / hikâye 40 ("o saate kayıt bildir") için saatin yazılacağı yer yok.
- Düzeltme: spec'e tek paragraf: hücre/dilim ne açar (yalnız görev mi; sınavda "gözetmen ekle" için o günün sınavlarından seçim mi), saat görevde nereye gider (not mu, hiç mi), ve TaskCompose'a hangi iki öz nitelik girer (E6 ile çakışmayı sahibi belirleyerek); bilet 04'ten önce bu prefactor ayrı bilet olsun.

**B2. Gemini'nin okuyacağı skill'ler yok.**
- Spec "Skill'ler `.agents/skills/` altından SKILL.md okunarak uygulanır" diyor. `.agents/skills/` 14 skill içeriyor (animate, better-*, break-ui, improve-*, …); `impeccable`, `hallmark`, `tdd`, `vercel-react-best-practices`, `vercel-composition-patterns`, `ui-sdk`, `modern-web-guidance`, `code-review`, `better-motion` yok (`ls .agents/skills`). `tdd` ve `code-review` `.claude/skills/` içinde de yok (eklenti skill'i).
- Her biletin "Skill sırası" bunlardan birkaçını ister ve "okunan SKILL.md bilet notunda" kanıtı şart; yerine getirilemez, ya Gemini uydurur ya durur.
- Düzeltme: başlamadan `.agents/skills/` kopyalanıp eksikler (tdd dahil) eklensin ya da biletlerin skill sırası Gemini'nin gerçekten okuyabildiği setle yeniden yazılsın.

**B3. "Boş" tanımı amaca ters çalışabilir ve ölçülmemiş.**
- Spec: "o gün kişinin sınavı, görevi ya da dersi yoksa boş" (gün düzeyinde). Haftalık ders kaydı yinelenir ve dönem sınırı yok (`WeeklySchedule` yalnız `dayOfWeek`+`timeSlot`, schema.prisma:118-128); dersi olan herkes her hafta içi günü "dolu" olur, "kim boş" cevabı çoğu gün boş kalır. Bugünkü kod bu yüzden saat bazlı: `supervisorConflicts` ders ve sınavı saat çakışmasıyla, aynı günü ayrıca sayıyor (`availability.ts:17-30`).
- Görev tarihi çoğunlukla geriye dönük puan bildirimidir (`kind: 'report'`); saatsiz, gün boyu "dolu" saymak yanlış pozitif üretir. `pending` (onay bekleyen) ve `assigned` (kabul bekleyen) görevin dolu sayılıp sayılmayacağı yazılı değil; `reddetti` sınav gözetmeni artık `supervisors` içinde değil, ayrı `declined` listesinde (`exam-view.ts:57-59`): hücrede görünür mü, o kişi boş mu, tanımsız.
- Düzeltme: spec'te üç durum (müsait / yalnız ders, saati yazılı / dolu) ve her durumun hangi kayıt tür ve statüsünden geldiği yazılsın; yazmadan önce staging ya da dry-run verisinde GMİM için "boş kişi sayısı/gün" ölçülsün (ölçü: Testing Decisions "0 ek adım" bunu zaten ister, ama alet yok).

## ÖNEMLİ

**Ö1. Pano ucunun gerekçesi yanlış, ucun biçimi yok.**
- "Bugünkü görev listesi sayfalı (en çok 50)" doğru (`src/features/tasks/schemas.ts:9`, `/api/tasks`), ama takvim bu ucu kullanmıyor: `GET /api/calendar/tasks` sayfasız aralık ucu, yöneticiye bölümün tamamını döner, reddedileni ve sınava bağlı görevi eler (`src/app/api/calendar/tasks/route.ts:20-52`). Yeni uç gerekçesi "tek yanıtta kişi + sıra + sınav + görev + ders" olmalı; mevcut sorguları yeniden kullanması (`rankPeople` `rank.ts:15`, `lastTaskDate` `/api/points` `route.ts` ve `readPeriodTasks`, `loadExamViews`) yazılmalı.
- Yok: yol adı, sorgu parametreleri, en geniş aralık sınırı (sınırsız `from`/`to` = yük), yanıt şekli, hangi kişiler (`/api/points` `role in ['admin','user']`, pasif yok; Başkan/Dekan sırada değil, `route.ts:31`), Dekan başka bölüm.
- `lastTaskDate` dönem kapsamlıdır (`period-tasks`), dönem sıfırlanınca herkes `null`; "{n} gün önce" için `null` ve gelecek tarihli görev (negatif gün) metni tabloda yok.
- Düzeltme: ucu ad, parametre, sınır ve alan listesiyle yaz; `visibility-matrix.test.ts` kayıtlı uç listesine eklenmesi bilete girsin (orada `calendar/tasks` gibi tek tek kayıtlı: `visibility-matrix.test.ts:194`).

**Ö2. Bölüm'ün kullanıcıya görünen metin tablosu eksik; "{n} gözetmen" mevcut kuralla çelişiyor.**
- ADR-0017 madde 4 ve DESIGN.md:404, 644: gözetmen sayısı her yerde "3 atandı · 2 gerekli" (orta nokta yasağının tek istisnası). Spec `{n} gözetmen`; hikâye 11 "gerekli sayı, gözetmenler, durumları" ister, n'nin atanan mı gerekli mi olduğu yok. Bugünkü yönetici "N eksik" göstergesi (`month-grid.tsx:missingWords`) tabloda hiç yok; hikâye 41 ise ADR-0002 1a'nın (Ar.Gör kendi sınavında atanan/gereken sayıyı görür) tersini söylüyor.
- Tabloda olmayıp ekranın ihtiyaç duyduğu metinler (uygulayıcı "dur ve sor" kuralıyla her birinde duracak): yükleniyor/hata ("Sınavlar alınamadı", pano ucu hatası), boş bölüm, kişisiz hafta, "Bugün", ‹ › ve görünüm adları (aria), "Boş değil" hücre adı, durum ikonu adları, "Sil" onayı, "Program ekle", Görev ekle ↔ bugünkü "Görev oluştur / Yeni görev / Görev bildir" (`tasks-screen.tsx:113`, `task-compose.tsx:107`), "Takvimini gör" sonrası ekran.
- Düzeltme: tabloyu eksik durumlarla tamamla ve gözetmen sayısı biçimini ADR-0017 m4 ile hizala (ya da ADR-0017'yi değiştirdiğini Etki'de yaz).

**Ö3. Adres ve eski bağlantılar kırılıyor; açık kayıt parametresi tanımsız.**
- Yeni adres `?yuz&gorunum&tarih`. Bugün `date`, `view` (`week|agenda`), `person`, `domain=schedule` ve açık kayıt için `acik=<kind>:<id>` var (`calendar-screen.tsx`, `calendar-month.tsx:12-14`, `record-links.ts:67`). `person-actions.tsx:53` ("Takvimini gör") `?date=…&person=<id>` üretir; `gezinme-kurali.test.ts:170` ve `calendar-screen.characterization.test.tsx` (satır 23, 156, 319, 386-393) bu adreslere kilitli. Spec ne bu kapıların akıbetini ne eski adreslerin yönlendirilmesini ne `acik` ile gün panelinin birlikte nasıl taşındığını yazıyor.
- "Haftalık program" sekmesi (`domain=schedule`, `WeeklySchedule` listesi: görme, ekleme, silme) spec'te yeri belirtilmeden duruyor; "program görme, ekleme, silme yerinde kalır" yalnız cümle. Bugünkü silme zaten orada var (`weekly-schedule.tsx:30,58`).
- Düzeltme: adres tablosu (eski → yeni, `person` ve `domain` kaderi, `acik`), ve bu iki test dosyasının değişeceği bilete yazılsın.

**Ö4. Bilet 09 var olmayan bir kayıt türünü varsayıyor.**
- "Ders bloğuna basınca açılan kayıt": ders için kayıt türü yok (`RecordKind = 'task'|'exam'|'person'|'announcement'`, `record-links.ts:2`); bugün ders kartı yalnız gövde, eylemsiz (`calendar-month.tsx:82-85`). Yeni kayıt türü ADR-0029 madde 1/ADR-0033 m3 ister (DESIGN.md:480 "Barem kayıt türü değil" gibi bir satır).
- Düzeltme: ya "Sil" olay kartında (`olay-karti`) tanımlansın (kayıt türü eklenmeden) ya da ders kaydı için ADR; bilet 09'un blok bağı 02 yerine gün paneli (03) olsun.

**Ö5. Yeni kalıp sayısı ve ADR eşleşmiyor (ADR-0033 m3).**
- Spec "yeni karar kaydı: renk token'ları ve kişi × gün kalıbı için ADR" (bir). Etki tablosu yeni kalıp olarak yalnız kişi × gün çizelgesini sayıyor. Biletler ise ayrıca yeni "Takvim'in gün bölmesi" katalog satırı (03), yeni "saat ızgarası" (06) ve MonthGrid'de Ar.Gör "Gün" görünümü (07: `MonthGridView` yalnız `month|week|list`, `month-grid.tsx:19`; "Gün gün" listesi kalkıp yerine saat ızgarası + "Bu hafta önümde" gelmesi yeni kip) istiyor. ADR-0033 m3 her yeni kalıp için "var olan neden yetmiyor" kanıtlı karar ister; `MonthGrid` zaten 08–20 saat sütunlu hafta ve "Tüm gün" satırı çiziyor (`month-grid.tsx:575-600`), saat ızgarasının "yeni parça" olduğu iddiası bu kanıt olmadan duruyor.
- Ayrıca `src/test/kalip-manifestosu.ts:73` `/calendar` satırı `peek … bitis: 'E5'` ve satır 42 `olay-karti`; yeni kalıplar manifestoya girmeden `kalip-uygunlugu.test.ts` kırmızı; ekran dosyalarında ham piksel yasak (sticky 44 px satır, 32 px sütun, 20 px blok), bilet bunu anmıyor. Hiçbir bilet manifesto güncellemesini listelemiyor.
- Düzeltme: ADR sayısı ve numaralarını (ADR-0036/0038 çakışması beklenirken) spec'e yaz; manifesto + katalog güncellemesi her ilgili biletin kutusu olsun.

**Ö6. "Sol kenar şeridi yok" dayanağı yanlış okunmuş.**
- Spec "Sol kenar şeridi yok (ADR-0031 madde 7)" der; ADR-0031 m7 yalnız **kenar çubuğunda seçili öğeyi** kapsar (`ADR-0031…md:21`). Skill incelemesi tam tersini önermişti ("şerit kalır, takvim için adlı istisna", Çelişen öneriler) ve tür renklerinin 3:1 kanıtı şerit sütununa dayanır. Sozlesme §20/22 ve ADR-0039'da şeridi kaldıran bir Fatih kararı bulunmuyor.
- Düzeltme: ya Fatih kararı kaydı (şerit yok) eklensin ya şerit adlı istisnayla geri gelsin; yoksa tür zemini (`0.930`) yüzeye karşı ~1.2:1 kalır ve blok sınırı işaret taşımaz.

**Ö7. Dar genişlik çelişkisi tanımsız (1280 ve 390).**
- Hikâye 24 ("hafta hücresinde iş adı okunur") ile 1280'de 200 px kişi sütunu + panel: skill incelemesi break-ui #7 gün sütununu ~68 px hesapladı, çözüm ("panel kayar ya da 5 gün") spec'e geçmedi. 1024–1279 aralığında panel düzeni de yok (QUEUE_SPLIT eşiği ≥1280 ve ince imleç, `media.ts:13`).
- Kanıt kapısı her bilette 390 px ekran görüntüsü ister; telefon Bölüm yalnız bilet 08'de geliyor. 02–07'de 390 px'te ne çiziliyor (eski ay ızgarası mı?) yazılı değil; aynı biçimde 02 sonrası "Gün" ve "Ay" seçenekleri 05/06'ya kadar neye çıkıyor.
- Düzeltme: 1280 ve 390 için ara durumlar (gizli seçenek ya da bugünkü ızgaraya düşüş) her biletin "Kapsam dışı" satırına.

**Ö8. Bilet dilimleri: 02 çok büyük, kanıt kutuları kalıp metni.**
- 02 tek biletle: pano saf işlevi + yeni uç + yeni ızgara parçası + adres/yüz/görünüm yeniden yapısı + ana düğme/menü + yapışkan kaydırma + Benim anahtarı. Tek bağlam penceresine sığmaz, ve içinde dikey olarak ayrılabilen iki parça var: (a) pano işlevi + uç + negatif testler (arayüzsüz, kendi başına doğrulanır), (b) ekran.
- Prefactor: `CalendarScreen` bugün `domain`/`person`/`view` ile `CalendarMonth`'a bağlı (`calendar-screen.tsx`); iki yüz (Bölüm/Benim) için ekranı bölen ve adres şemasını koyan ön bilet (davranış aynı) 02'den önce gerekir, aksi hâlde 01–07 hepsi aynı dosyaya çarpışır.
- Bilet 01 (renk) `MonthGrid`'in tür dalını değiştirirken `tone: 'own'` (Ar.Gör kendi sınavı, `dept-soft`) ve `openEventId` (`bg-dept`) ne olacak yazmıyor (`month-grid.tsx:120-123, 544`).
- Engel kenarları: 04→02, 05→03, 06→04, 07→01+06, 08→03+04+07, 09→02 tutarlı; 07'nin 06'ya bağı gerçek değil (07 yeni saat ızgarası kullanıyor ama `MonthGrid` haftası zaten saat ızgarası), 09'un 03'e (panelde ders) bağı eksik.
- Kanıt kapısı beş satırı her bilette (09 dahil) aynen kopyalanmış; 09 için 1440/1280/390 × 2 rol × açık/koyu anlamsız ağırlık.

## KÜÇÜK

- Hikâye 34 / Q4 "sınava bağlı olmayan gözetmenlik görevi" nasıl tanınır? Marker (`[SINAV] id`) yoksa görevi gözetmenlik yapan bir alan yok; kategori adıyla mı? Spec tanımlamıyor (`exam-task.ts` yalnız bağlı olanı bilir).
- Ar.Gör haftası kaç gün (skill incelemesi: 5 / 7), hafta sonu sınavı görünür mü: spec susuyor.
- Açılış tarihi: DESIGN.md "en yakın olaylı gün" (`nearest-event.ts`); spec varsayılan `tarih`'i vermiyor (bugün mü).
- Bölüm·Ay çip taşması (kaç çip, "+N" biçimi 32 px'te) ve gün özetinde "ders" sayısının kişi mi satır mı sayıldığı tanımsız.
- `{puan} puan · {n} gün önce` tablosunda orta nokta yazılı ("orta noktasız" notu var ama Gemini hücreyi harfiyen kopyalayabilir); lejant satırında da `·` ayraç.
- Hikâye 15 ("kişi adına basınca kişi kaydı") ile "Takvimini gör" ve `PersonMonthSummary` ("bu ay N gözetmenlik, N görev, toplam puan", `calendar-screen.tsx:150-170`) kalkıyor mu; ADR-0002 1b "kişinin sınav, görev, derslerini görür" artık satır içi hücrelerle mi sağlanıyor?
- Bugün göstergesi: spec "accent-ink + 1 px accent kenar"; skill incelemesi `dept-ink` + alt çizgi önerdi (bugün sütun zemini 1.11:1 zayıf); `dept` ile `accent` arasında seçim yok.
- Skill incelemesinin "1.12:1" (`month-grid.tsx:121-123`) iddiası: yeniden hesapta `surface-hover` (0.958) ile `surface-sunken` (0.970) 1.04:1; yön doğru, sayı yaklaşık, tür tonları gerçekten ayırt edilmiyor.
- Tür tarama (yokluk) için desen (açı, genişlik, renk) tanımsız; "yeni parça" olarak Gemini uydurur.
- Spec "Başlamadan: E3.7 dalı main'e birleşmeli": `git status` main'de kirli; E3.7 merge bilet 01'den önce bir kapı olarak yazılmamış.

## Hasım sorusu: "E5 bitti ama başarısız oldu. Neden?"

1. **Kim boş hâlâ görünmüyor** (B3). Ders ve geriye dönük görev gün boyu "dolu" saydığı için ızgara dolu, temsilci yine telefona sarılıyor. Değişecek: boşluk tanımı üç duruma, ders saatli gösterim; ölçü gerçek veriyle önce koşulur.
2. **Hücreden ekleme yarım kalır** (B1). En çok istenen kolaylık (Cmt 19 Mert) ya yalnız görev için çalışır, saat düşer ya da Gemini sınav formuna kişi alanı uydurur. Değişecek: ekleme akışı spec'te yazılı, TaskCompose öz niteliği ayrı prefactor biletle E6'ya haber verilerek.
3. **Ekran okunmaz ve uygulayıcı sessizce uydurur** (B2, Ö2, Ö7). Skill'ler yok, metin tablosu eksik, 1280/390 çözülmemiş: hafta hücrelerinde adlar yine kesik (Fatih'in ilk şikâyeti), Gemini eksik metni kendi yazar. Değişecek: skill seti, tablo, ara durum kuralları.

## Doğrulanan iddialar

- Veritabanında yokluk modeli yok: `prisma/schema.prisma` (ResearchAssistant, Task, Exam, ExamSupervisor, WeeklySchedule…); yokluk için model ya da alan bulunamadı. Doğru.
- Görevin saati yok: `Task` yalnız `date` (schema.prisma:58) ve metin `hoursWorked`. Doğru.
- Görev listesi ucu en çok 50: `src/features/tasks/schemas.ts:9`, `pageSize.max(50)`. Doğru (ama takvim bu ucu kullanmıyor, bkz. Ö1).
- `slotsOverlap` var: `src/features/calendar/availability.ts:12`. Doğru.
- Yöneticinin telefon sekmeleri bugün Gelen · Görevler · Onaylar · Sıra · Diğer (Takvim yok): `src/components/navigation/nav-config.ts:51` (`managerTabs`) ve `getPhoneTabs`. Doğru.
- `MonthGrid` blok tonları: `src/components/design-system/month-grid.tsx:120-123`. Doğru (skill incelemesi 121-123 yazmış, bir satır oynak).
- Görevlendirme sırası tek yerde: `src/features/points/rank.ts:15` `rankPeople`; `lastTaskDate` ve `rank` yönetici alanları `/api/points`'te var. Doğru.
- Ar.Gör kendi sınavında diğer gözetmenlerin adını görür (`coSupervisors`): `src/features/calendar/server/exam-view.ts:49-55`. Doğru.
- `GET /api/weekly-schedule` Ar.Gör'e yalnız kendi satırlarını döner (`route.ts:23-25`); silme ucu ve arayüz mevcut (`route.ts:91`, `weekly-schedule.tsx:30`). Doğru.
- ADR-0029 m2 Takvim satırı bugün "önizleme kabı, geçici istisna m9"; manifesto `/calendar … peek … E5`. Doğru.
- Önceki prototip ve ek dosyalar (`src/features/calendar/prototip/`, `src/app/(portal)/calendar/prototip/`) mevcut ve izlenmiyor. Doğru.
