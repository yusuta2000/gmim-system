# Spec: Sınavı ve gözetmenini yerinde düzenlemek

Tarih: 2026-12-01 · Durum: kararlar onaylı (K1–K3); dış göz denetimi işlendi (§10); uygulama başladı · İstişare: [`2026-12-01-duzenleme-acigi-istisare.md`](2026-12-01-duzenleme-acigi-istisare.md)

**Hizmet ettiği sonuç:** temsilci, tarihi değişen bir sınavı ya da gelemeyen bir gözetmeni silip yeniden yapmadan, tek ekranda düzeltir; puanlar ve görevler tutarlı kalır.
**Ölçü:** sil-yeniden-yap ihtiyacı sıfır; düzenleme sonrası çift puan ya da sınavsız (yetim) gözetmenlik görevi oluşmaz (testle kanıtlanır).
**Bu çıktıyla verilecek karar:** spec onaylanınca uygulama alt ajanlarla başlar.

## 1. Sorun (kanıtlı)

- Sınavı güncelleyen uç yok: `src/app/api/exams/route.ts` → `GET POST DELETE`; `src/app/api/exams/[id]/route.ts` → yalnız `GET`.
- Sınav paneli yalnız "Gözetmen ekle", "Uygun gözetmenleri ata", "Sınavı sil" sunar (`src/features/calendar/components/supervisor-form.tsx`).
- Sil-yeniden-yap veri bozar: `DELETE /api/exams` kabul edilmiş gözetmenlik görevini puanıyla korur ama sınav bağı kopar; yeni sınav 0 gözetmenle başlar; aynı kişi yeniden atanırsa aynı iş için ikinci puan alır.
- Gözetmeni çıkarmanın tek yolu Görevler'de görevi silmek (`deleteTask`, `src/features/tasks/server/task-service.ts:380`); panelden görünmez, değiştirme yolu hiç yok.
- Gözetmenlik görevi sınavın ders adını, saatini ve tarihini **kopyalar** (`supervision.ts` `addSupervisor`: `description`, `hoursWorked`, `date`). Sınav değişirse kopyalar eskir.
- Gözetmenin durumu ayrı bir alanda değil, bağlı görevin durumundan türetilir (`exam-view.ts`: görev `assigned` ise "yanıt bekliyor", değilse "kabul etti"). Bağ: görev notu `[SINAV] <examId>`.

## 2. Kapsam

İçeride:
1. Sınav düzenleme (tüm alanlar) ve bağlı gözetmenlik görevlerine yayılım.
2. Barem önerisi değişirse temsilciye sorup uygulama.
3. Gözetmeni sınavdan çıkarma.
4. Gözetmeni başka kişiyle değiştirme (tek işlem).
5. Yazma matrisi ve görünürlük testleri, changelog, "?" yardım metni, logbook.

Dışarıda (ayrı spec sırası, istişare §5c): haftalık program/görev/kişi/barem düzenleme, Excel'den sınav programı, sınav kopyala, hatırlatma, takas isteği, telefon takvimi (.ics aboneliği; o spec kullanıcıya özelliği tanıtan hatırlatmayı da kapsar, ör. ilk gözetmenlik atamasında "Takvimine ekle" önerisi), değişiklik geçmişi, geri al, sürükle-bırak.

Şema değişmez (AGENTS.md altın kural 4). `Exam.updatedAt` zaten var.

## 3. Davranış

### 3.0 Ortak bütünlük kuralları (dış göz denetimi sonrası, §10)

- **Sınav kilidi:** sınava ve gözetmenlerine yazan her yol tek transaction içinde önce sınav satırını kilitler (`SELECT … FROM "Exam" WHERE id = $1 FOR UPDATE`, ortak `lockExam(tx, examId)`), sınavı ve gözetmen sayısını kilit altında okur. Kapsam: yeni `PATCH`, `POST .../barem`, `DELETE`/`PUT /api/exam-supervisors` ve mevcut `POST /api/exam-supervisors`, `POST /api/supervisor-assign`, `DELETE /api/exams`. Böylece eski tarihli görev ya da kapasite aşımı oluşamaz. E-postalar transaction bittikten sonra gönderilir.
- **Koşullu yazma:** puanı değiştiren her silme/güncelleme, okuduğu `status` ve `points` değerini `where` koşuluna koyar ve `count === 1` bekler; değilse 409 "Görev bu arada değişmiş". Mevcut `deleteTask` da böyle düzeltilir (kabul ile silme yarışında puan yanlış kalmasın).
- **Tek aktif bağ:** bir kişinin bir sınavda en çok bir aktif (reddedilmemiş) gözetmenlik görevi olur. Çıkarma bu tek göreve bağlanır; birden fazla aktif görev bulunursa 409 ve hiçbir şey değişmez. Reddedilmiş görev geçmiş olarak kalır. Mevcut `deleteTask`, **reddedilmiş** bir gözetmenlik görevini silerken `ExamSupervisor` satırını silmez (kişi sonradan yeniden eklenmiş olabilir).
- **Dönem:** davranış bugünküyle aynı kalır: dokunulan her görev için mevcut `assertTaskPeriodOpen` çağrılır; `periodId` sütunu ya da bağı yoksa kontrol yapılmaz (`periodId` yalnız taslak migration'da, `prisma/migration-drafts/202607110002…`). Gözetmenlik görevleri `periodId` almadığı için dönem sınırını aşan taşıma engellenmez; bu iş dönem kuralı eklemez (§9).
- **Tarih sözleşmesi:** tarih `YYYY-MM-DD` olarak alınır, UTC gece yarısı saklanır; `day`, bildirim metni ve aynı gün kontrolü aynı kuralla üretilir.
- **Sıfır puan:** `addSupervisor` içindeki `category?.points || 4` sıfır puanlı baremi 4'e çeviriyor; `??` ile düzeltilir (değiştirme yolu bu fonksiyonu kullanıyor).

### 3.1 Sınav düzenleme — `PATCH /api/exams/[id]`

- Yetki: `admin`, `baskan`, `dekan`; `assertDepartmentAccess(user, exam.department)`. `user` → 403. Başka bölüm → 403. Yok → 404.
- Gövde: `createExamSchema` alanlarının kısmi hâli (`department` hariç; bölüm değiştirilemez) + zorunlu `expectedUpdatedAt` (ISO). Gönderilmeyen alan değişmez. Sürüm yazma anında koşullu doğrulanır (`updateMany where { id, updatedAt: expected }`, `count === 1`); değilse → 409 `CONFLICT` "Sınav bu arada değişmiş; sayfayı yenileyin". Yönetici için `GET /api/exams/[id]` ve sınav listesi yanıtı `updatedAt` taşır (Ar.Gör yanıtı değişmez).
- `day` istemciden alınmaz; sunucu `date`'ten türetir (UTC gün, `exam-form.tsx` `dayNameOf` ile aynı kural; ortak yardımcıya taşınır).
- `requiredSupervisors`, sınavdaki mevcut gözetmen sayısının (bekleyen + kabul eden) altına inemez → 400 "Önce N gözetmeni çıkarın".
- Tek transaction içinde:
  1. Sınavı güncelle.
  2. Bağlı görevleri bul: `source: 'auto_assigned'`, `linkedExamId(notes) === exam.id`, `status !== 'rejected'`.
  3. Bağlı görevlerden biri kapalı dönemdeyse tüm düzenleme → 409 "Kapalı dönemdeki gözetmenlik etkilenir; düzenleme yapılamaz" (mevcut `assertTaskPeriodOpen` kuralı; dönem ataması `periodId` mevcut kodda nasıl yapılıyorsa öyle kalır, düzenleme `periodId`'ye dokunmaz).
  4. Görevlerde `description` (`Gözetmenlik: <kod> - <ad>`), `hoursWorked` (`timeSlot`), `date` güncellenir. Puan ve kategori **burada değişmez** (§3.2).
  5. Tarih, saat ya da sınıf değiştiyse her bağlı göreve sahip kişiye bildirim: başlık "Sınav Bilgisi Değişti", metin "ERS 1 Engine Room Simulator sınavı 2 Aralık 16:30-17:00'dan 9 Aralık 16:30-17:00'a taşındı." (yalnız değişen alanlar yazılır), `relatedId: exam.id`. Yalnız ders adı/kodu/hoca/not değiştiyse bildirim yok.
- Transaction sonrası (yanıtı bekletmeden, mevcut `after()` kalıbı): aynı kişilere e-posta, görev bağlantısıyla.
- **Kabul etmiş gözetmen** tarih değişince kabul ve puanıyla kalır; yalnız haber alır. (Karar K1, onay bekliyor.)
- Yanıt: güncel sınav görünümü (yeni `updatedAt` dahil) + `notified: number` (yazılan portal bildirimi sayısı) + `sameDay: string[]` + `barem: null | { toId, toName, toPoints, tasks: [{ taskId, assistantId, assistantName, status, fromCategoryName, fromPoints }] }`.
  - `sameDay`: yeni günde aynı kişinin başka sınav gözetmenliği (`sameDayExamDuties`, düzenlenen sınavı hariç tutmak için `excludeExamId` parametresi alır). Engellemez; kaydetme sonucunda gösterilir. Haftalık program çakışması için yeni bir şey yapılmaz: panelin mevcut "Program çakışması var" satırı yeni saatle kendiliğinden yeniden hesaplanır.
  - `barem`: yeni sınav bilgisiyle önerilen kategori (`examBaremOptions(...).suggestedId`, aktif kategorilerden, sunucuda) ile kategorisi farklı aktif bağlı görevler varsa doldurulur; görev başına eski kategori ve puan gösterilir; yoksa `null`.

### 3.2 Barem farkını uygulama — `POST /api/exams/[id]/barem`

- Gövde: `{ categoryId, expectedUpdatedAt }`. İstemci görev listesi **göndermez**; sunucu, sınav kilidi altında bu sınavın aktif bağlı görevlerinden kategorisi `categoryId`'den farklı olanları kendisi bulur (kaynak `auto_assigned`, tam `[SINAV] <examId>` işareti, sınavın bölümü). Yetki §3.1 ile aynı; `categoryId` aktif bir kategori olmalı.
- Sınav sürümü `expectedUpdatedAt` ile eşleşmezse 409 (temsilci eski bir öneriyi uygulamasın).
- Her görev için `correctTaskPoints` mantığı aynı transaction içinde çalışır: onaylı görevde kişinin toplamı fark kadar değişir, görev notuna düzeltme yazılır, kişiye bildirim gider. Kapalı dönemdeki görev atlanır, yanıtta `skipped` olarak döner.
- Tekrar gönderim etkisizdir: ikinci çağrıda farklı kategorili görev kalmadığı için puan ve bildirim yazılmaz.
- Temsilci "Şimdilik değiştirme" derse hiçbir şey değişmez.

### 3.3 Gözetmeni çıkarma — `DELETE /api/exam-supervisors?examId=&assistantId=`

- Yetki §3.1 ile aynı.
- Kişinin bu sınava bağlı görevi varsa görev silme yolu kullanılır (`deleteTask` mantığı: onaylıysa puan düşer, kapalı dönemde 409, `ExamSupervisor` satırı silinir). Bağlı görevi yoksa (eski elle eklenmiş kayıt) yalnız `ExamSupervisor` satırı silinir.
- Kişiye bildirim: "Gözetmenlik Kaldırıldı — <ders> sınavındaki gözetmenliğiniz temsilci tarafından kaldırıldı. [Puan düştüyse: N puan düşürüldü.]" (genel "Görev Silindi" metni yerine bu yazılır).
- Kabul etmiş kişi çıkarılırsa puanı düşer. (Karar K2, onay bekliyor.)

### 3.4 Gözetmeni değiştirme — `PUT /api/exam-supervisors`

- Gövde: `{ examId, fromAssistantId, toAssistantId, confirm?: boolean }`.
- Tek transaction: §3.3 çıkarma + `addSupervisor` ile ekleme. Yeni kişinin barem kategorisi eski kişinin görevindeki kategoridir (yoksa §3.1'deki önerilen).
- `toAssistantId` aktif, aynı bölümde, rolü `user`/`admin`, sınavda zaten değil; değilse 400.
- Yeni kişinin aynı gün başka sınav gözetmenliği varsa ve `confirm` yoksa → mevcut `CONFIRM_REQUIRED` kalıbı (`/api/exam-supervisors` POST ile aynı mesaj ve davranış).
- Bildirim + e-posta: çıkan kişiye §3.3 metni; giren kişiye mevcut atama bildirimi ve maili.

### 3.5 Görünürlük (ADR-0002)

Yeni uçların tümü yazma ucu. Her yeni yöntem için test: `user` 403; bölüm dışı temsilci/başkan 403; dekan iki bölümde başarılı; başka bölümün kişisini değiştirme girdisi 400 ve etkisiz. Başarı ve hata yanıtları kişiden yalnız `id` ve `name` taşır; e-posta/telefon/parola yok. `write-matrix.test.ts` ve `visibility-matrix.test.ts` yeni uçlarla genişler.

## 4. Arayüz

- **Düzenle:** sınav kaydında (panel ve tam sayfa) yönetici için "Düzenle". `ExamForm` düzenleme kipine geçer: başlık "Sınavı düzenle", alanlar mevcut değerlerle dolu, düğme "Değişiklikleri kaydet". Tarih/saat/sınıf değişince formun altında canlı not: "N gözetmene haber verilecek." Gerekli gözetmen alanının alt sınırı mevcut gözetmen sayısıdır (ipucu metniyle).
- Kaydedince: başarı bildirimi "Sınav güncellendi, N gözetmene haber verildi." `sameDay` doluysa bildirimde ayrıca "Aynı gün başka sınavı olan: …" satırı.
- `barem` doluysa karar penceresi: "Barem önerisi değişti: <eski ad> (X puan) → <yeni ad> (Y puan). Bekleyen A ve kabul eden B gözetmene uygulansın mı? Kabul edenlerin toplam puanı fark kadar değişir." Düğmeler: "Uygula" / "Şimdilik değiştirme".
- **Gözetmen satırı:** her ad satırında işlem menüsü (Personel ekranındaki "… için işlemler" kalıbı): "Değiştir", "Çıkar".
  - Çıkar → karar penceresi; metin sonucu söyler: bekleyen için "Görevi kaldırılır, puan verilmemişti."; kabul eden için "N puanı düşer." Tehlikeli eylem görünümü.
  - Değiştir → pencere: aday listesi (mevcut `candidates` süzgeci) + "Değiştir"; aynı gün uyarısı mevcut "Yine de ata" penceresiyle.
- 409 `CONFLICT` → "Sınav bu arada değişmiş" bildirimi + kaydı yeniden yükle.
- Önbellek: tüm yeni mutasyonlar `invalidateFor(queryClient, 'examChanged' | 'supervisorAssigned', department)`; sınav kaydı anahtarı liste anahtarının altında olduğu için ayrıca tazelenir.
- Telefon/tablet: kayıt tam sayfa; pencereler mevcut `DecisionDialog` (alttan açılan sayfa) kalıbıyla.
- Hareket: yeni hareket eklenmez; mevcut pencere/panel geçişleri kullanılır. Tasarım geçişi yalnız yerleşim, metin ve odak sırasını denetler.

## 5. Kabul ölçütleri (her biri test ya da tarayıcı kanıtı)

1. `PATCH` `user` → 403; başka bölüm temsilcisi → 403; yanlış `expectedUpdatedAt` → 409.
2. Tarihi değişen sınavda bağlı bekleyen ve kabul edilmiş görevlerin `date`/`hoursWorked` değeri yeni değer; reddedilmiş görev değişmez; `day` tarihten türer.
3. Yalnız tarih/saat/sınıf değişiminde bildirim yazılır; ad düzeltmesinde yazılmaz.
4. `requiredSupervisors` mevcut gözetmen sayısının altına → 400.
5. Kapalı dönemdeki bağlı görev → 409, hiçbir şey değişmez.
6. Hafta içi 10:00 → Cumartesi 10:00 taşımada yanıtta `barem` dolu; `POST .../barem` sonrası kabul eden kişinin `totalPoints` değeri farkı kadar değişir.
7. Kabul etmiş gözetmeni çıkarmak puanını düşürür ve `ExamSupervisor` satırını siler; bekleyeni çıkarmak puana dokunmaz.
8. Değiştirme tek transaction: çıkarma, ekleme, puan ve bildirim yazıları aynı `tx` üzerinden yapılır (test: tüm yazılar `$transaction` geri çağrısının `tx`'iyle; ekleme hata atınca yanıt hata, e-posta gönderilmez). Gerçek veritabanında geri alma ve yarış testi bu işin dışında (§10).
9. Düzenleme ve değiştirme sonrası aynı sınav için aynı kişide birden fazla aktif gözetmenlik görevi yoktur; ret → yeniden ekleme → kabul ve çıkar → yeniden ekle akışlarında tek aktif görev ve tek puan.
9a. Koşullu yazma: kabul ile çıkarma yarışında `deleteMany` koşulu eşleşmezse 409, puan değişmez (mock: `count: 0`).
9b. Reddedilmiş eski görevi silmek, aynı kişinin yeniden eklenmiş `ExamSupervisor` satırını silmez.
9c. Barem ucu tekrar çağrılınca ikinci bildirim ve puan farkı yazmaz; sıfır puanlı barem 0 puan yazar.
9d. Kısmi PATCH gönderilmeyen alanları korur; `2026-12-09` tarihi her saat diliminde Çarşamba ve 9 Aralık olarak kalır.
10. Yerel dev sunucusunda (staging verisi) temsilci hesabıyla: sınavı taşı → panel yeni tarihte, gözetmen sayısı aynı; Ar.Gör hesabıyla görev yeni tarihte ve bildirim var. Ekran görüntüsü logbook'ta.
11. `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run docs:check` geçer.

## 6. Uygulama planı (alt ajanlarla, sırayla)

Model kuralı: Sonnet orta efor varsayılan; para/puan tutarlılığı ve transaction tasarımı Opus orta efor. Fable/Astra kullanılmaz. Her alt ajanın brifi bu spec'in ilgili bölümünü, dokunacağı dosyaları ve bitti ölçütünü taşır. Alt ajanlar commit atmaz; ana oturum her adımı denetleyip ayrı commit önerir.

| # | İş | Model · efor | Dosyalar | Bitti ölçütü |
|---|---|---|---|---|
| A | Sunucu temeli: `lockExam`, bağlı görev yardımcıları, tek-aktif-bağ çıkarma, `deleteTask` koşullu silme + ret düzeltmesi, sıfır puan düzeltmesi, ortak tarih/gün yardımcısı; `PATCH /api/exams/[id]`; `POST .../barem`; mevcut `POST /api/exam-supervisors`, `POST /api/supervisor-assign`, `DELETE /api/exams` sınav kilidine alınır; yönetici DTO'suna `updatedAt` | Opus · medium | `src/features/calendar/server/*`, `src/features/calendar/{schemas,types}.ts`, `src/features/tasks/server/task-service.ts`, `src/app/api/exams/**`, `src/app/api/exam-supervisors/route.ts` (yalnız POST), `src/app/api/supervisor-assign/route.ts`, ilgili `*.test.ts` | Kabul 1–6, 9–9d testleri önce kırmızı, sonra yeşil; mevcut testler yeşil |
| B | `DELETE` ve `PUT /api/exam-supervisors` (A'nın yardımcılarını kullanır) | Sonnet · medium | `src/app/api/exam-supervisors/route.ts`, `exam-schedule-routes.test.ts` | Kabul 7–9a testleri yeşil |
| C | Yazma/görünürlük matrisleri (§3.5'in tüm rol testleri) | Sonnet · medium | `src/app/api/write-matrix.test.ts`, `visibility-matrix.test.ts` | yeni yöntemler için §3.5 testleri yeşil |
| D | Arayüz: `ExamForm` düzenleme kipi, "Düzenle", gözetmen menüsü, barem penceresi, 409 akışı; önbellek; bileşen testleri | Sonnet · medium | `src/features/calendar/components/*`, `src/lib/query-invalidation.ts` (gerekirse) | `exam-record.test.tsx` ve karakterizasyon testleri yeşil |
| E | Tasarım geçişi + tarayıcı doğrulaması (masaüstü, 375 px) | Sonnet · medium | yalnız D'nin dosyaları | Kabul 10, ekran görüntüleri |
| F | Kod incelemesi (`code-review` skill: standart + spec ekseni) ve Codex ile ikinci göz | Opus · medium + Codex `gpt-6.2-sol` high | salt okuma | bulgular listesi; gerçek olanlar düzeltildi |
| G | Changelog, "?" yardım, logbook, `CURRENT.md`, ADR (K1, K2) | ana oturum | `src/features/reports/changelog.ts`, `src/components/app-shell/page-help-content.ts`, `docs/**` | `bun run docs:check` 0 hata |

A ve B aynı dosyalara dokunduğu için sırayla. A+B bitince yanıt biçimi sabittir; C ve D farklı dosyalara dokunduğu için paralel. E, D'den sonra. Alt ajanlar bu oturumun içinde çalışır; harici oturum yok.

## 7. Skill sırası

1. Spec ve brifler: `ambition` (yazıldı) → dış göz: Codex CLI `gpt-6.2-sol` high.
2. A ve B: `ambition` (brif ve ölçüt) → `mattpocock-skills:codebase-design` (seam: sınav-görev yayılımı tek modülde) → `mattpocock-skills:tdd` (her kabul ölçütü önce kırmızı test).
3. C: `mattpocock-skills:tdd`.
4. D: `ui-sdk` (menü ve pencere davranışı, klavye/odak) → `modern-web-guidance` (form, tarih/saat alanları) → `mattpocock-skills:tdd`.
5. E: `impeccable` (critique + polish) → `hallmark` (denetim; mevcut ekran olduğu için yalnız denetim kipinde) → `emil-design-eng` (basma/odak durumları) → `break-ui` (uzun ders adı, 20 gözetmen, sıfır aday).
6. F: `mattpocock-skills:code-review` → Codex ikinci göz.
7. G: `mattpocock-skills:domain-modeling` (K1/K2 ADR) → `mattpocock-skills:pr` gerekmez (doğrudan `main`, ADR-0003).

## 8. Kararlar

- K1 (Fatih, onaylandı 2026-12-01): tarihi değişen sınavda kabul etmiş gözetmen kabul ve puanıyla kalır, haber alır.
- K2 (Fatih, onaylandı 2026-12-01): kabul etmiş gözetmen çıkarılınca puanı düşer.
- K3 (Fatih, onaylandı 2026-12-01): kapsam yalnız sınav ve gözetmen; diğer düzenleme açıkları ayrı spec sırasıyla.
- Ajan kararları (ADR'ye yazılır): iyimser eşzamanlılık (`expectedUpdatedAt`); bildirim yalnız tarih/saat/sınıf değişiminde; barem farkı otomatik uygulanmaz; bölüm değiştirilemez.

## 9. Riskler

- `assertTaskPeriodOpen` `periodId` sütununu çalışma anında kontrol ediyor; düzenleme bu kontrolü atlamamalı.
- E-postalar İTÜ'de Junk'a düşüyor (`CURRENT.md`): portal içi bildirim asıl kanal; panelde değişiklik görünür.
- Dönem sınırını aşan taşıma engellenmez (gözetmenlik görevlerinde `periodId` yok); dönem sıfırlama ile düzenleme yarışı bu işin dışında.

## 10. Dış göz denetimi (Codex `gpt-6.2-sol`, high, 2026-12-01)

10 bulgu; ham çıktı oturum çalışma alanında. Kararlar:

| # | Bulgu | Sonuç |
|---|---|---|
| 1 | Kabul–çıkarma/barem yarışında `totalPoints` yanlış kalabilir (`deleteTask` yalnız ID ile siliyor) | Alındı: §3.0 koşullu yazma, kabul 9a |
| 2 | Dönem koruması sınır aşımını önlemiyor; `periodId` atanmıyor | Doğrulandı (sütun yalnız taslak migration'da). Davranış bugünküyle aynı kalır, açıkça yazıldı (§3.0, §9); yeni dönem kuralı yok |
| 3 | Sürüm kontrolü tek başına yetmez; atama yolları aynı sınavda sıralanmıyor | Doğrulandı (`exam-supervisors/route.ts:28-60` transaction dışı). Alındı: §3.0 sınav kilidi, koşullu sürüm yazımı |
| 4 | Barem ucu istemcinin görev listesini doğrulamıyor | Daha sade çözüldü: istemci görev göndermez, sunucu bulur (§3.2); rol testleri §3.5 |
| 5 | Eski ret kaydı yeniden eklenen kişinin satırını sildirebilir | Alındı: §3.0 tek aktif bağ, kabul 9, 9b |
| 6 | Barem teklifi karışık kategori ve tekrar gönderimi ifade etmiyor; sıfır puan | Alındı: görev başına eski kategori/puan, sürüm kontrolü, etkisiz tekrar, `??` düzeltmesi |
| 7 | `updatedAt` DTO'da yok; tarih sözleşmesi zorlanmıyor | Alındı: §3.1, §3.0, kabul 9d |
| 8 | Mock ile geri alma/yarış kanıtlanamaz | Kısmen: aynı `tx` ve koşullu `where` testle doğrulanır; gerçek PostgreSQL yarış testi **dışarıda** (bedeli: staging'e karşı ayrı test altyapısı) |
| 9 | Uyarı sunumu örtüşüyor; `sameDayExamDuties` kendini ayıklayamıyor | Alındı: §3.1 `excludeExamId`, §4 sadeleşti |
| 10 | Dosya sahipliği eksik; C ve D paralel olabilir; efor | Alındı: tablo güncellendi, C‖D. Efor: Fatih'in kuralıyla orta kalır (Opus orta, Sonnet orta) |
