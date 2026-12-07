# 2026-12-07 — Q3: Temsilci telefondaki kabulü şemasız tek adımda kaydeder

## Context

Onaylı ürün temeli kararı (`docs/design/urun-temeli/nesne-haritasi.md` §2, §4, §7 Q3) ve temsilci görüşmesi (`docs/istisare/2026-12-07-sinan-gorusmesi/sozlesme.md` madde 5–6, §9.2): temsilci başkası adına "Kayıt bildir" deyince görev kendi Onaylar kuyruğuna düşüyor, "Görev ata" deyince kişi portala girip onaylayana kadar `Yanıt bekliyor` kalıyordu. Q3 şema değişikliği olmadan (`prisma/schema.prisma` dokunulmaz) uygulanacaktı.

## Objectives

1. Yönetici yeni görev penceresinden başkası adına görevi tek adımda kabul edildi / puanlandı (`approved`) olarak kaydedebilsin veya kişinin yanıtını bekleyebilsin; kendi adını seçerse mevcut onaya gönderme akışı sürsün.
2. Yönetici önceden atanmış ve hâlâ `Yanıt bekliyor` (`assigned`) duran başkasının görevinde mevcut `TaskTriage` çubuğundan kişi adına `Kabul et` veya gerekçeyle `Reddet` diyebilsin.
3. Kimin kaydettiği görev notuna yazılsın, kişiye uygulama içi bildirim gitsin, e-posta gönderilmesin; `user` rolü başkası adına kabul / doğrudan onay çağırırsa `403` alsın.
4. `prisma/schema.prisma` değişmesin; `DESIGN.md` kalıpları, `kalip-uygunlugu`, `typecheck`, `lint`, `build` ve `docs:check` temiz geçsin.

## Starting state

- Dal: `main` (`67c49b3`, origin/main'den 5 commit önde).
- Önceki çalışma ağacında `docs/INDEX.md`, `docs/status/CURRENT.md` ve `docs/istisare/2026-12-07-{altyapi-alternatifleri,whatsapp-bildirim}/` değişiklikleri vardı (korundu).
- `src/test/gezinme-kurali.test.ts` içinde önceki commit `67c49b3`'ten kalan tek bir pre-existing fail (`src/components/entity/entity-records.tsx › router.replace(...)`) gözlendi; kapsam dışı olduğu için dokunulmadı.

## Work completed

- **Servis & API (TDD Slice 1–2):**
  - `src/features/tasks/task-notes.ts`: `appendAcceptanceNote` eklendi (`Kabul kaydı: <Ad> (<Tarih>)`).
  - `src/features/tasks/schemas.ts`: `createTaskSchema.kind` `'accepted'` seçeneğini kabul eder.
  - `src/features/tasks/server/task-service.ts`: `createTask` (`kind: 'accepted'`) ve `respondToTask` (aynı bölüm yöneticisinin başkasının `assigned` görevine kabul/ret yanıtı) uygulandı; `user` rolü ve yöneticinin kendi adına doğrudan onay `403`; başka bölüm yöneticisi `403`; puan tek transaction'da işlenir; kişiye uygulama içi bildirim gider, e-posta gönderilmez.
  - `src/app/api/respond-task/route.ts`: `AuthorizationError` → `403` yakalaması eklendi.
  - `src/app/api/tasks/[id]/route.ts`: başkasının `assigned` görevi için yöneticiye `consequence: { kind: 'accept_on_behalf', points, totalAfter }` döner.
- **Arayüz (TDD Slice 3–4):**
  - `src/features/tasks/components/task-form.tsx` ve `task-compose.tsx`: yönetici için üstteki "Görev ata / Kayıt bildir" seçicisi kaldırıldı (`Yeni görev`), özellik satırı 1 satır korundu, başkası seçiliyken iki açık radyo seçeneği (`Kişinin yanıtını bekle`, `Kişi kabul etti, puanı ekle`) ve tek ana düğme (`Görev oluştur`), kendi adını seçince `Onaya gönder` + `Puanı temsilci belirlesin` eklendi. `TaskCompose` hem kenar çubuğu kalemi (`portal-toolbar.tsx`) hem Görevler (`tasks-screen.tsx`) tarafından paylaşıldığı için her yerde güncellendi.
  - `src/features/tasks/components/task-record.tsx` ve `task-reject-page.tsx`: `awaitsOwnAnswer` `accept_on_behalf` sonucunu kapsar; `TaskTriage` (`Reddet` + `Kabul et`) ve telefondaki reddet sayfası başkası adına yanıtı destekler (Görevler, Personel, Takvim, Sıra, Gelen kutusu ve Onaylar'daki tüm görev kayıtları tek kaynaktan güncellendi).
- **Yardım, günlük ve belgeler:**
  - `src/components/app-shell/page-help-content.ts`, `src/features/reports/changelog.ts`, `docs/decisions/ADR-0038-temsilci-telefondaki-kabulu-kaydeder.md`, `docs/decisions/ADR-0021-gorev-penceresi-sira-ve-puan-sorusu.md` (karşı işaret), `DESIGN.md`, `docs/INDEX.md`.

## Why these choices were made

- Üstteki "Görev ata / Kayıt bildir" ayrımı temsilci için kafa karıştırıcıydı ve başkası adına bildirimi Onaylar'a düşürüyordu; iki açık radyo seçeneği ("Kişinin yanıtını bekle" / "Kişi kabul etti, puanı ekle") anahtardaki ("kapalıysa ne oluyor?") belirsizliğini ortadan kaldırır.
- Yanıt bekleyen görevde mevcut `TaskTriage` (`Reddet` + `Kabul et`) çubuğunu korumak hem reddetme yeteneğini korudu hem de yeni bileşen veya düğme adı icat etmeden tek kaynaktan tüm kayıt kaplarına yayıldı.

## How it was implemented

- Dört dikey TDD dilimi (önce kırmızı test → en küçük yeşil uygulama), ardından `codebase-design` ve `code-review` (Standards, Spec, Tasarım uyumu) taraması.
- `prisma/schema.prisma` değiştirilmedi; kimin kaydettiği görev notuna yazıldı.

## Verification and evidence

- `./node_modules/.bin/vitest run src/lib/docs/project-docs-validation.test.ts src/test/kalip-uygunlugu.test.ts src/features/tasks/ src/app/api/task-routes.test.ts src/app/api/tasks/[id]/route.test.ts src/app/api/visibility-matrix.test.ts src/app/api/write-matrix.test.ts src/components/app-shell/page-help-labels.test.tsx`: **15/15 dosya, 1349/1349 test geçti** (`write-matrix` 605/605, `visibility-matrix` 521/521, `kalip-uygunlugu` 7/7 dahil).
- Tam paket (`./node_modules/.bin/vitest run`): Q3 kapsamındaki tüm testler yeşil; yalnız önceki commit `67c49b3`'ten kalan `src/test/gezinme-kurali.test.ts` içindeki 1 pre-existing fail (`src/components/entity/entity-records.tsx › router.replace(...)`, bu oturumda dokunulmadı) raporlandı.
- `./node_modules/.bin/tsc --noEmit`: 0 hata.
- `./node_modules/.bin/eslint` (değişen tüm dosyalar): 0 hata.
- `bun run docs:check`: `Project documentation validation passed with 0 errors`.
- `bun run build`: Next.js 16.2.10 (Turbopack) ile 54/54 rota üretildi, 0 hata.
- `git diff --stat prisma/schema.prisma`: boş (şema değişikliği yok).

## Data, security, and environment impact

- Veritabanı şeması ve production verisine dokunulmadı; secret/credential değişmedi.
- Yetki matrisi (`write-matrix.test.ts`, `visibility-matrix.test.ts`, `task-routes.test.ts`): `user` rolü başkası adına kabul / doğrudan onayda `403`, başka bölüm yöneticisi `403`, yönetici kendi adına doğrudan onayda `403`.

## Commits and deployments

- Yerel çalışma ağacında doğrulandı; commit ve push Fatih'in onayını bekliyor.

## Decisions created or superseded

- Yeni: [`ADR-0038`](../../decisions/ADR-0038-temsilci-telefondaki-kabulu-kaydeder.md)
- Madde düzeyinde değişen: [`ADR-0021`](../../decisions/ADR-0021-gorev-penceresi-sira-ve-puan-sorusu.md) (madde 3)

## Remaining work and explicit blockers

- Önceki commit `67c49b3`'te `src/components/entity/entity-records.tsx`'e eklenen `router.replace(...)` çağrısı `src/test/gezinme-kurali.test.ts` testini kırıyor (Q3 kapsamı dışı; ayrı düzeltme gerekir).
- Ş1 (değişiklik kaydı) ve Ş2 (yapılandırılmış geri çevirme nedeni) repo sahibine gidecek şema paketinde; geldiğinde not izi ayrı alana taşınabilir.

## Instructions for the next session

- Q3 (şemasız kabul kaydı) yerelde tamamlandı; commit/push onayı verildikten sonra sıradaki işe (E5 Takvim veya `entity-records.tsx` gezinme kuralı düzeltmesi) geçilebilir.

## Addenda

- Yok.
