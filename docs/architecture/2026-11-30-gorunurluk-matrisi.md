# Rol görünürlük matrisi (2026-11-30)

**Kaynak:** salt-okunur kod denetimi (alt ajan, 34 route dosyası, tüm HTTP metotları) + ana oturumda iki kritik iddianın elle doğrulanması (`assistants/route.ts:22-41`, `notifications/route.ts:23`). Veritabanı/ağ kullanılmadı.

**Hedef kural (Fatih, 2026-11-30):** `user` (Ar.Gör) yalnız kendisiyle ilgili gözetmenlik/görev bilgisini görür. Başkalarının görevlendirmesi, kabul/ret durumu yalnız `admin`/`baskan`/`dekan`. Puan tablosunun bir kısmı herkese, bir kısmı yöneticiye açık (ayrım kararlaştırılacak).

Muhafızlar: `requireRole` (`src/lib/authorization/roles.ts:4`), `assertDepartmentAccess` (`src/lib/authorization/department.ts:4`; dekan iki bölüm).

## İhlaller (önem sırası)

| # | Sorun | Yer | Düzeltme yönü |
|---|---|---|---|
| 1 | `GET /api/assistants` rol kontrolsüz: user bölümdeki herkesin e-posta, telefon, son 5 görevinin tam satırı (notlar, ret gerekçesi, kim atadı), daimi görevler, bekleyen değişiklikler | `src/app/api/assistants/route.ts:18-44` (elle doğrulandı) | `requireRole` yönetici; user için yalnız `{id,name,role,isActive}` |
| 2 | `GET /api/exams` rol kontrolsüz: user tüm sınavların gözetmen adlarını, kabul/bekleyen durumunu, reddedenleri alır; Takvim diyaloğu bunları gösterir | `src/app/api/exams/route.ts:36-63`; ekran `src/features/calendar/components/calendar-screen.tsx:145-160` | user için `supervisors` yalnız kendisi, `declined: []`, `categoryId: null` |
| 3 | Parola sütunları (`password`, `passwordHash`) yanıtta tarayıcıya gidiyor | `notifications/route.ts:23` (her kullanıcı, her yoklamada; elle doğrulandı), `:68`, `approve-task/route.ts:64`, `pending-duty/route.ts:21`, `supervisor-assign/route.ts:116`, `features/tasks/server/task-service.ts:101,221` | `assistant: true` → `select: { id, name }` |
| 4 | Yönetici başka bölümün daimi görevini düzenleyebilir/silebilir; user isteğine başkasının `dutyId`'si konabilir | `pending-duty/route.ts:62-68`, `:84`, `:153-159` | `duty.assistantId === assistantId` kontrolü |
| 5 | Kategoriler iki bölümde ortak ama her yönetici ekleyebilir; gövde doğrulanmıyor | `categories/route.ts:27-34` | dekan'a sınırla veya bölüm alanı + zod |
| 6 | User pasif kişilerin puanını da görüyor | `points/route.ts:35` | Puan tablosu ayrım kararıyla birlikte |

**Bugünkü durum (2026-12-01, B2a):** `GET /api/assistants` yukarıdaki düzeltme yönünden daha kısıtlıdır: `user` 403 alır, hiçbir alan dönmez; ad listesi yöneticiye `GET /api/people?mode=options` ile gelir. Her GET ucunun rol ve bölüm davranışı `src/app/api/visibility-matrix.test.ts` ile kilitlidir.

## Doğru çalışanlar

`GET /api/tasks` user'a yalnız kendi görevi (`tasks/route.ts:49-53`); `GET /api/points` ayrıntıyı yalnız yöneticiye (`:33`); `people`, `pending-duty` GET, `export-excel`, `reports/*`, tüm `management/*` sayfaları ve personel işlemleri yönetici; `respond-task` yalnız kendi görevi; `weekly-schedule` GET user'a yalnız kendi kayıtları.

## Ekranlar

- **Takvim:** "Atananlar" (durumlarıyla) ve "Reddedenler" listeleri role bakmadan gösteriliyor (`calendar-screen.tsx:145-160`, diyalog `:440-441`); ay/hafta hücrelerinde gözetmen sayısı herkese (`:425,:432`). Yönetim düğmeleri `canManage` ile gizli (`:164-214`).
- **Puan Tablosu:** herkes ad, puan, sıra (`points-screen.tsx:44,57`); ayrıntı ve Excel yalnız yönetici (`:33,:59-60`).
- **Görevlendirme sırası (eski Puan Tablosu), E2 · 2026-12-05 ([ADR-0023](../decisions/ADR-0023-adalet-gorunurlugu.md), [ADR-0025](../decisions/ADR-0025-esit-pay-ilk-surum-ve-donem-basi.md)):** `GET /api/points` her okuyucuya (Ar.Gör dahil) şunları verir:

  | Alan | Ne | Kim görür |
  |---|---|---|
  | `fairShare` (`share`, `departmentPoints`, `count`, `periodStart`) | Bölümün eşit payı ve hesabı; dönem başı günü | Herkes; aktif kişi yoksa `null` |
  | kişide `deviation` | Toplam puan − eşit pay | Herkes, bölümdeki her **aktif** kişi için |
  | kişide `periodTaskCount` | Bu dönem onaylı görev sayısı (Yurtdışı Telafisi hariç) | Herkes, her aktif kişi için |
  | kişide `lastTaskDate` | Bu dönem son onaylı görevin tarihi ya da `null` | Herkes, her aktif kişi için |
  | kişide `details` (barem dökümü) | Değişmedi | Yönetici herkesinkini; Ar.Gör yalnız kendisininkini |

  Pasif kişiler bugünkü gibi yalnız yöneticiye (ve pasif Ar.Gör'e kendi satırı) gelir; pasif satırda yeni üç alan yoktur. Negatif test: `src/app/api/visibility-matrix.test.ts` (`points` ucu, `user` rolü).
- **Görevler, Ana Sayfa, Yönetim:** kural ile uyumlu.

## Belirlenemeyenler

- Eski `password` sütununda gerçek veride düz metin parola kalıp kalmadığı (production DB kontrolü gerekir; arkadaşa sorulacak).
- `resetPeriod` içinde `carryOverPoints` kimliklerinin bölüm kontrolü; `workbook-sync.ts` yazımları (yalnız bölüm argümanı görüldü).

## Not

UI'nin gizlemesi yetmez: veri ağ yanıtındaysa sızmıştır. Düzeltmeler API'de yapılır, her biri için `user` rolüyle negatif test yazılır.
- **Kişi kaydı, E3 · 2026-12-05 ([ADR-0028](../decisions/ADR-0028-tek-kisi-kaydi-ve-rehber.md)):** `GET /api/people/[id]/summary` okuyucuya göre süzülmüş tek yanıttır.

  | Alan | Ar.Gör, başkası (aktif, sırada) | Ar.Gör, kendisi | Yönetici |
  |---|---|---|---|
  | `id`, `name`, `totalPoints`, `rank`, `total` | Evet | Evet | Evet |
  | `deviation`, `periodTaskCount`, `lastTaskDate` (yalnız tarih; görevin adı ya da kimliği yok) | Evet; `GET /api/points` ile aynı değer | Evet | Evet (aktif, sırada olan kişi) |
  | `breakdown` | Hayır | Evet | Evet |
  | `role`, `isActive`, `department`, `contact`, `recentTasks`, `upcomingSupervisions`, `permanentDuties` | Hayır | Hayır | Evet |

  Bölüm Başkanı ve Dekan sırada değildir: kayıtlarında adalet alanları yoktur (Ar.Gör yalnız adı alır). Pasif kişi ve başka bölüm Ar.Gör'e 404, yöneticiye başka bölüm 403. Negatif test: `src/app/api/visibility-matrix.test.ts` (`people/[id]/summary`, `user` rolü, alan listesi sabit).
- **Dönem görevleri, E3 · 2026-12-05:** `GET /api/tasks?donem=acik` iki kipte çalışır. Bildirim kipi (`benzer`, Onaylar) değişmedi. Kişi kipi (`benzer` yok, kişi kaydı): Ar.Gör yalnız kendi kimliğiyle 200 alır; başka bir kişinin kimliğiyle **404** (önceden kendi görevleri 200 ile dönüyordu). Yönetici bölümünün kişisini, Dekan iki bölümü (kişinin kendi bölümüyle) okur; başka bölüm 404. Yanıttaki `onayliSayi` Görevlendirme sırasındaki `periodTaskCount` ile aynı tanımdır. Negatif test: `src/app/api/task-period-route.test.ts`, `visibility-matrix.test.ts` (`tasks (donem=acik)`).
