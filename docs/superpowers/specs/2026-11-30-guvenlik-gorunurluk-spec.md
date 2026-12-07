# Spec — Güvenlik ve rol görünürlüğü paketi

**Tarih:** 2026-11-30 · **Durum:** Onay bekliyor · **Kurallar:** [ADR-0002](../../decisions/ADR-0002-rol-gorunurlugu.md) · **Süreç:** [ADR-0003](../../decisions/ADR-0003-hafif-calisma-ve-yayin-duzeni.md) · **Kanıt:** [görünürlük matrisi](../../architecture/2026-11-30-gorunurluk-matrisi.md)

**E3.6 değişiklik bildirimi (2026-12-07):** yeni düzene göre gözden geçirildi, değişiklik yok: paket API yanıtlarını daraltır, ekran kalıbına ve DESIGN.md'ye dokunmaz. Biletlenince bilet şablonunun "Kalıp" bölümü "—", "Kanıt" bölümü kanıt kapısına göre yazılır ([ADR-0034](../../decisions/ADR-0034-kanit-kapisi.md)); spec 2026-12-06'dan önce yazıldığı için Etki tablosu denetiminden muaftır ([ADR-0032](../../decisions/ADR-0032-etki-taramasi.md)).

## Sorun

Ar.Gör (`user`) bugün başkalarının gözetmenlik görevlerini, kabul/ret durumlarını, iletişim bilgilerini ve son görevlerini alabiliyor; bazı yanıtlar parola sütunlarını tarayıcıya gönderiyor. Canlı sitede geçerli.

## Kapsam

| # | Değişiklik | Dosya | Kabul ölçütü (test) |
|---|---|---|---|
| G1 | `GET /api/exams`: `user` için `where`'e `supervisors: { some: { assistantId: user.id } }`; her sınavda `supervisors` yalnız kendisi, `declined: []`, `categoryId: null`. Yönetici yanıtı değişmez. | `src/app/api/exams/route.ts` | `user` isteği: başkasının görevli olduğu sınav yanıtta yok; kendi sınavında başka gözetmen adı/durumu yok. `admin` isteği: önceki yanıtla aynı. |
| G2 | Takvim ekranı: `user` için "Atananlar"/"Reddedenler" listesi ve gözetmen sayıları gösterilmez; kendi durumu gösterilir. | `src/features/calendar/components/calendar-screen.tsx` | Ar.Gör test hesabıyla Takvim'de yalnız kendi sınavı (demo: GMI 211, 8 Aralık) görünür; başka ad yok (ekran görüntüsü). |
| G3 | `GET /api/assistants` yalnız yönetici (`requireRole`). Tek arayüz çağıranı zaten yalnız yönetici için çağırıyor (`use-task-reference-data.ts:18`, `enabled: includeAssistants`). | `src/app/api/assistants/route.ts` + mevcut test | `user` → 403. Yönetici yanıtı aynı. Eski "user puan tablosunu görür" testi ADR-0002 gereği 403 beklentisine çevrilir (puan tablosu artık `/api/points`). |
| G4 | Parola sütunları yanıtlardan çıkar: `include: { assistant: true }` → `select: { id, name }` (gerekiyorsa `email` yalnız yönetici uçlarında). | `notifications/route.ts:23,68`, `approve-task/route.ts:64`, `pending-duty/route.ts:21`, `supervisor-assign/route.ts:116`, `features/tasks/server/task-service.ts:101,221` | Her uç için test: yanıt JSON'unda `password` ve `passwordHash` anahtarı yok. |
| G5 | `pending-duty`: `dutyId` kişiye ait değilse 403 (doğrudan düzenleme, istek oluşturma ve onay yolları). | `src/app/api/pending-duty/route.ts:62-68,84,153-159` | Başkasının `dutyId`'si ile istek → 403; kendi `dutyId`'si çalışır. |
| G6 | Puan Tablosu: `user` yalnız aktif kişileri görür; kendi kategori dökümünü alır; başkalarının dökümü yok. Yönetici değişmez. | `src/app/api/points/route.ts`, `src/features/points/components/points-screen.tsx` | `user` yanıtı: pasif kişi yok; yalnız kendi satırında `details`. Ekranda Ar.Gör kendi satırını açabilir, başkasınınkini açamaz. |

**Tek yer kuralı (codebase-design):** "yönetici mi" kontrolü bugün 5 dosyada ayrı ayrı yazılmış (`isManager`). `src/lib/authorization/roles.ts`'e tek `isManager(user)` eklenir, değişen uçlar onu kullanır. Dokunulmayan uçlardaki kopyalara bu pakette dokunulmaz.

## Skill sırası (zorunlu, bu sırayla çağrılır)

1. `fable-mode` — iş başında: bitti tanımı + yük taşıyan bilinmeyenler (Gate 1–2).
2. `mattpocock-skills:tdd` — her G için: kırmızı test → düzeltme → yeşil.
3. `mattpocock-skills:codebase-design` — tek `isManager` yeri ve değişen uçların arayüzü (G1/G3/G4 öncesi).
4. `mattpocock-skills:code-review` — tüm G'ler bitince, spec'e ve ADR-0002'ye karşı, rapordan önce.

## Kapsam dışı

- Barem ekleme kuralı (değişmiyor; admin ekleyebilir — ADR-0002 #5).
- Eski `password` sütununun canlıdaki verisi: kod artık göndermiyor; sütunda düz metin parola kalmışsa boşaltılması canlı veritabanı işi (arkadaş) — ayrı tek satırlık mesaj.
- Yavaşlık (oturum kontrolü 2 sorgu) — ayrı iş.
- Dashboard: Ar.Gör'ün kendi yaklaşan sınavında "eksik gözetmen sayısı" — küçük; G1 ile aynı mantıkla gizlenir mi, uygulamada bakılır, değişirse buraya yazılır.

## Doğrulama

1. Her G için önce kırmızı test (tdd), sonra düzeltme.
2. `bun run test`, `bun run typecheck`, `bun run lint`, `npx next build` geçer.
3. Yerelde (staging verisi) Ar.Gör ve Temsilci test hesaplarıyla Takvim + Puan Tablosu ekran görüntüsü.
4. Fatih onayı → `git pull` → push → GitHub'da Vercel "success".
5. `src/features/reports/changelog.ts` en üste kısa kayıt (proje kuralı; duyuru yok).
