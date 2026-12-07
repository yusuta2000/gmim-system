# ADR-0038 — Temsilci telefondaki kabulü şemasız tek adımda kaydeder (Q3)

**Status:** Accepted

**Date:** 2026-12-07

## Context

Ürün temeli nesne haritasında (`docs/design/urun-temeli/nesne-haritasi.md` §2, §4, §7 Q3, 2026-12-04 onaylı) ve temsilci görüşmesinde (`docs/istisare/2026-12-07-sinan-gorusmesi/sozlesme.md` madde 5–6, §9.2) iki sürtünme saptandı:

1. Temsilci başkası adına "Kayıt bildir" seçtiğinde görev kendi Onaylar kuyruğuna düşüyor, tekrar onaylamak zorunda kalıyordu.
2. Temsilci "Görev ata" seçtiğinde kişi portala girip onaylayana kadar görev `Yanıt bekliyor` kalıyor; telefonda anlaşılan görev tek adımda puanlanamıyor ve önceden atanmış görevde kişi adına yanıt verilemiyordu.

Veritabanı şeması (`prisma/schema.prisma`) repo sahibinin ayrı migration paketindedir (ADR-0003). Q3'ün kabul kaydı şema değişikliği gerektirmez; kimin kaydettiği görev notuna yazılır (Ş1 değişiklik kaydı gelince oraya taşınır).

## Decision

1. **Görev penceresi (`TaskCompose`) yöneticide tek akıştır.** Üstteki "Görev ata / Kayıt bildir" seçicisi yönetici için kalkar; baş satırı `GMİM › Yeni görev` olur (ADR-0021 madde 3 değişir). Yönetici başkası için görev oluştururken özellik satırının (tek satır, ADR-0021) altında iki açık radyo seçeneği görür: **Kişinin yanıtını bekle** (`kind: 'assign'`) ve **Kişi kabul etti, puanı ekle** (`kind: 'accepted'`, varsayılan). Tek ana düğme: **Görev oluştur**. Yönetici kendi adını seçerse radyo gizlenir, `Puanı temsilci belirlesin` açılır ve düğme **Onaya gönder** (`kind: 'report'`) olur (kendi görevini doğrudan puanlamaz). Ar.Gör görünümü değişmez.
2. **Doğrudan kabul (`POST /api/tasks`, `kind: 'accepted'`).** Yalnız aynı bölümdeki yöneticiler (ve iki bölümde Dekan) başkası adına çağırabilir; `user` rolü ve yöneticinin kendi adına çağrısı **403** döner. Görev tek transaction'da `status: 'approved'`, `source: 'temsilci_assigned'` olarak oluşur, puan > 0 ise `totalPoints` artar, görev notuna `Kabul kaydı: <Ad> (<Tarih>)` eklenir, kişiye uygulama içi bildirim gider, **e-posta gönderilmez**.
3. **Yanıt bekleyen görevde kişi adına yanıt (`PUT /api/respond-task`, `TaskTriage`).** Aynı bölümdeki yöneticiler başkasının `assigned` görevini mevcut `TaskTriage` çubuğundaki **Kabul et** ve **Reddet** (gerekçeyle) ile yanıtlayabilir (`GET /api/tasks/[id]` yöneticiye `consequence: { kind: 'accept_on_behalf', points, totalAfter }` döner). Kabulde not izi `Kabul kaydı: <Ad> (<Tarih>)`, rette `[RET_SEBEBI]` içine `(Kaydeden: <Ad>, <Tarih>)` eklenir; kişiye uygulama içi bildirim gider, **e-posta gönderilmez**. `user` rolü başkası adına çağırırsa **403**, başka bölümdeki yönetici **403** döner.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere (Görev penceresi — kenar çubuğu kalemi ve Görevler); tüm kayıt açan ekranlar (Görevler, Personel, Takvim, Görevlendirme sırası, Gelen kutusu, Onaylar — `TaskTriage` üzerinden) |
| Kalıplar | `gorev-penceresi` (`TaskCompose`), kayıt gövdesi parçası `ActionBar` (`TaskTriage`) |
| Ortak parçalar | yok (`TaskCompose`, `TaskTriage` ve `TaskRejectPage` görev modülünde; `src/components/design-system/` API'si değişmedi) |
| Değişen kararlar | ADR-0021 madde 3 ("İşin türü baş satırında seçilir" ve ana düğme "Görev ata" → yönetici için baş satırı sabit `Yeni görev`, iki açık radyo seçeneği, tek ana düğme `Görev oluştur`) |
| DESIGN.md | Kalıp kataloğu `gorev-penceresi` satırı kaynak kararlarına ADR-0038 eklenir |

## Alternatives considered

- **Baş satırına 3. işlem türü ("Kabul edildi kaydet") eklemek:** reddedildi. Temsilci mevcut 2 seçenek arasında bile yanılıyordu; 3. seçenek karmaşayı büyütür.
- **Alt çubukta "Kişi kabul etti" anahtarı (`Switch`):** reddedildi. Kapalı hâlinin anlamı belirsiz ("kişi reddetti mi, yanıt mı beklenecek?"). İki açık radyo seçeneği iki ihtimali aynı anda görünür kılar.
- **Yanıt bekleyen görevde yalnız tek düğme ("Onayla") koymak:** reddedildi. `assigned` görev zaten `Reddet` + `Kabul et` aksiyonuna sahip; mevcut `TaskTriage` çubuğunu korumak hem yeni kelime uydurmayı önler hem telefonda reddi de destekler.

## Consequences

- Temsilcinin en sık işi (T-1) iki adımdan tek adıma iner; Onaylar kuyruğuna temsilcinin kendi girdiği işler düşmez; gereksiz atama e-postaları azalır.
- Kimin kaydettiği şemasız olarak görev notunda saklanır; Ş1 (değişiklik kaydı) geldiğinde ayrı alana taşınabilir.
- Mevcut `POST /api/tasks` istemcileri (`kind: 'assign'` ve `kind: 'report'`) geriye dönük uyumlu kalır.

## Migration impact

- Şema ve veri değişikliği yok (`prisma/schema.prisma` dokunulmadı).
- Kod: `src/features/tasks/task-notes.ts`, `src/features/tasks/schemas.ts`, `src/features/tasks/server/task-service.ts`, `src/app/api/respond-task/route.ts`, `src/app/api/tasks/[id]/route.ts`, `src/features/tasks/components/{task-form,task-compose,task-record,task-reject-page}.tsx`, `src/components/app-shell/page-help-content.ts`, `src/features/reports/changelog.ts`.
- Belgeler: `ADR-0021` (karşı işaret), `DESIGN.md`, `docs/INDEX.md`, logbook.

## Evidence

- Onaylı kararlar: `docs/design/urun-temeli/nesne-haritasi.md` (§7 Q3), `docs/istisare/2026-12-07-sinan-gorusmesi/sozlesme.md` (madde 5–6, §9.2).
- Testler: `src/features/tasks/task-notes.test.ts`, `src/app/api/task-routes.test.ts`, `src/app/api/tasks/[id]/route.test.ts`, `src/app/api/visibility-matrix.test.ts`, `src/app/api/write-matrix.test.ts`, `src/features/tasks/components/task-compose.test.tsx`, `src/features/tasks/components/tasks-screen.characterization.test.tsx`, `src/features/tasks/components/task-record.test.tsx`, `src/test/kalip-uygunlugu.test.ts`.
- Oturum kanıtı: [logbook](../logbook/2026/2026-12-07-q3-temsilci-kabul-kaydi.md).
