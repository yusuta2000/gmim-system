# 2026-12-04 — Mimari inceleme

## Context

Önceki üç mimari tur ve yeni Görev penceresi ile Personel kayıtları sonrasında güncel derinleştirme adayları istendi. [Görev geçmişi gözlemleri](2026-12-04-onayda-gorev-gecmisi.md) ve [üçüncü mimari tur](2026-12-03-mimari-derinlestirme-ucuncu-inceleme.md) kapsamı belirledi.

## Objectives

Her adayın mevcut çağıranını, silme testini, ADR dayanağını ve doğrulanabilecek davranışını önce/sonra diyagramıyla göster.

## Starting state

`main` ve `origin/main` commit `71a1e77` üzerindeydi. `git pull --ff-only origin main` günceldi. Çalışma ağacında oturum öncesinden belge değişiklikleri vardı.

## Work completed

- Raporlar’da aynı görev için onayda görülen 4→2 ile yeniden hesaplanan 4→3 farkı, örnek veride gerçek plan modülüyle görüldü.
- Eski gözetmen ataması örneğinde uygunluk saat çakışması gösterdi. Elle atama uyarısı boş döndü.
- Özellik seçicisi, Görev geçmişi okuması ve görev kaydından dönüş ayrı adaylar olarak dosya ve karar kanıtıyla gösterildi.

## Why these choices were made

İlk öneri, gösterilen düzeltmeyi uygulamaya bağlamak. Mevcut yazma denetimleri isteğin işlenmesi sırasında alınan planı koruyor. Ekranda daha önce gösterilen etkiden yazıma kadar olan aralık ayrı inceleme konusu.

## How it was implemented

Son 75 birleştirme dışı commit ile eski kararlar karşılaştırıldı. Beş adaylı HTML raporu sistemin geçici dizinine yazıldı.

### Skill sırası

`ambition` → `improve-codebase-architecture` → `codebase-design` → `verification-before-completion`. Aday seçilince `grilling` ve `domain-modeling`.

## Verification and evidence

- Mevcut 17 Vitest dosyasında 850 test geçti. Kaynak ve bellek kontrolleri iki yeni davranış farkını doğruladı.
- Chromium’da 1440, 390 ve 320 px’te beş kartın 10 diyagramı görünür, yatay taşma 0. Çevrimdışı iki genişlikte HTML diyagramları, çevrimiçi masaüstünde iki Mermaid diyagramı doğrulandı. 30 dosya referansının yolu ve satır aralığı kontrol edildi.
- Rapor `architecture-review-20261204-141556-224282.html`.

## Data, security, and environment impact

Kaynak kod, şema ve ortam verisi değişmedi. Doğrulama test verisi ve statik rapor üzerinde yapıldı.

## Commits and deployments

Commit, push ve yayın yok.

## Decisions created or superseded

Yeni ADR yok. Aday seçimi açık.

## Remaining work and explicit blockers

Fatih’in seçtiği adayın davranış kapsamı ve doğrulama ölçütleri istişarede belirlenir.

## Instructions for the next session

Düzeltme planı seçilirse [ADR-0008’in güncellik kaydını](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) ve [ADR-0014’teki Barem teklifi kararını](../../decisions/ADR-0014-gorev-ve-sinav-kararinin-etkisi.md) birlikte oku. Ekranda görülen etki, uygulama anındaki etki ve yazım kilidi üç ayrı doğrulama noktasıdır.

## Addenda

### 2026-12-04 — Beş adayın spec’i

Fatih beş adayın tamamını seçti. GPT-6.2 Sol, orta eforla [uygulama spec’ini](../../superpowers/specs/2026-12-04-mimari-derinlestirme-spec.md) yazdı. Spec, Raporlar’da değişen satırı atlama, eski gözetmen atamasını aynı gün hesabına katma, ortak Özellik seçicisi, yetkili Görev geçmişi ve açılış kaynağına dönüş için ayrı kabul ölçütleri koyuyor. Geçmiş bağlantısı, eşit tarih sıralaması ve dönüşte puan taslağı önerileri uygulama incelemesine açık. Düzeltme planı ve Görev geçmişi sözlüğe eklendi.

### 2026-12-04 — Uygulama ve doğrulama

Codex spec’in A–E parçalarını uyguladı, iş yarım kaldı. Bu bölüm bitirme oturumunun kaydıdır (Opus, orta efor). Commit ve push yapılmadı.

**Kırık test.** `approvals-screen.characterization.test.tsx` iki ayrı nedenle kırıktı.
- Test, önizleme adresi değişir değişmez kişi bağlantısını arıyordu. Görev kaydı o anda henüz yüklenmemişti. Test artık bağlantının görünmesini bekliyor. Aynı kalıp sınav bağlantısında da vardı, orada da düzeltildi. `rg` taramasında başka yerde bulunmadı.
- Asıl kod eksiği şuydu: kişi önizlemesindeki “Yaklaşan gözetmenlikler” satırı düz bağlantıydı. Sınava geçişte tarayıcı geçmişine yeni kayıt ekliyordu ve dönüş için iki kez Geri gerekiyordu. Spec E’de aynı katmanda başka kayıt seçimi `replace` kullanır. Satır artık ortak kayıt gezinmesinden geçiyor ve önizleme açıkken `replace` yapıyor (`entity-records.tsx`). Tek Geri ile Onaylar’a, 0 puan taslağına ve açan bağlantıya dönülüyor.

**Eklenen kabul testi.** B için normal görev notundaki `[SINAV] exam-1` işaretinin görevi bu sınava bağlamadığını gösteren uç testi eklendi (`exam-supervisors/route.test.ts`). Test, kaynak denetimi kaldırılınca kırmızıya döndü. Gerçek kodda yeşil.

**Kabul tablosu.**

| Parça | Durum | Kanıt |
|---|---|---|
| A | Birim ve uç düzeyinde geçti. İzole PostgreSQL yarışı **yapılamadı**. | `apply/route.test.ts`: 4→2 satırı atlanıyor, ikinci satır bir kez uygulanıyor, yeni plan 4→3. Kalan görev değişince ve bekleyen görev kabul edilince yeniden onay isteniyor. `correct-task-points.test.ts`: barem 3 puana çekilince ya da pasife alınınca yazım yapılmıyor. Raporlar ekranı arka plan yenilemesinde onaylı etkiyi koruyor. “Kontrol edin” satırları işaretsiz geliyor. |
| B | Geçti. | `exam-supervisors/route.test.ts` ve `exam-schedule-routes.test.ts`: eski atama, onay isteme ve tek yazım, bir kez sayma, `exam-1`/`exam-10` ayrımı, normal görev notu, eşit uçlu saatler, Ar.Gör 403 ve diğer bölüm. |
| C | Geçti. | `task-compose.test.tsx`, `exam-record*.test.tsx` (Escape ve yükleniyor durumu). Tarayıcı, 1440 masaüstü: Görev penceresinde Kişi alanı klavyeyle açılıp seçildi. Görünür seçili işareti tek. İlk Escape listeyi kapatıp odağı düğmeye verdi, pencere açık kaldı. İkinci Escape pencereyi kapattı. Takvim’de gözetmen seçicide aynı sonuç alındı, “O saatte boş” grubu göründü. Kayıt düğmesine basılmadı. |
| D | Geçti. | `visibility-matrix.test.ts`: beş görevlik özet ile sayfalı geçmiş aynı sırada. 25 kayıt iki sayfada yinelenmeden geliyor. Açıklama araması çalışıyor. Ar.Gör yalnız kendi görevini görüyor. Diğer bölümün Temsilcisi 403 alıyor. `person-task-history.test.tsx`: Dekan GMİM’den DUİM geçmişine geçiyor. `tasks-screen`: sonuç boşken seçilen kişi kalıyor. |
| E | Geçti. | `approvals-screen`, `peek-host`, `personnel-record-page` ve `task-record` testleri. Tarayıcı kanıtı aşağıda. |

**Tarayıcı.** Playwright, `local-artifacts/olcum-araclari/codex-bitirme.mjs` ve `codex-bitirme-c.mjs`. Görüntüler `local-artifacts/olcum/codex-bitirme/` altında. Temsilci GMİM ile Dekan DUİM hesabı kullanıldı, 1440 fare ve 390 dokunmatik profilde, dört koşu.

Koşu adımları: Onaylar → satır seçildi, puana 0 girildi → görev önizlemesi → kişi önizlemesi → “Tüm görevleri gör” → açıklama araması (telefonda Filtrele yüzeyinden) → eski görev açıldı.

Sonuçlar:
- Birinci Geri aynı filtreli geçmişe döndü.
- İkinci Geri kişi önizlemesiyle Onaylar’a döndü.
- Üçüncü Geri önizlemesiz Onaylar’a döndü. Satır seçiliydi, taslak `0` ve odak açan bağlantıdaydı.
- Dekan’da geçmiş adresi `department=DUIM` taşıdı.
- Görevler’de `status=approved&page=2` listesinde bir kayıt açıldı. Geri ile aynı adrese ve aynı satıra odakla dönüldü (iki profil).

Staging’e yazım yapılmadı. Tarayıcılar kapatıldı.

**Komutlar.**
- `bun run test`: 151 dosya geçti, 1 dosya atlandı. 2516 test geçti, 7 test atlandı.
- İlk tam koşuda `month-grid.test.tsx` içindeki bir zamanlama testi yük altında bir kez kırıldı. Bu dosya değişmedi. Tek başına üç koşuda geçti, sonraki tam koşuda da geçti.
- `bun run typecheck`, `bun run lint`, `bun run build`, `bun run docs:check` (0 hata) ve `git diff --check` temiz.

**İnceleme.** `code-review` iki eksende koşuldu (standartlar ve spec, Sonnet). Sert kural ihlali bulunmadı. Bulgulara verilen kararlar:
- Çok kodlu açıklamada eşleşmesi kalmayan fazla görev için silme önerisi çıkmıyor. Bu bulgu reddedildi: bilinçli bir davranış. Kontrol listesi satırı göstermeye devam ediyor. Spec A, kalacak görevin geçerli eşleşme olmasını istiyor.
- Tarihler arası eşleşmede zaten fazla sayılan Takvim görevinin dışlanması reddedildi: aynı gün tutulan görev yine eşleşiyor, silme zinciri güvenli kalıyor.
- Seçimi kaldırmak puan taslağını da siliyor. Spec’teki “açık vazgeçme” böyle yorumlandı ve test bunu sabitliyor. Fatih isterse yalnız seçim kaldırılır, puan kalır.
- Yinelenen sınav görevi denetimi, `task-service.ts` dosyasının büyümesi ve `PropertySelect` prop sayısı not edildi. Bunlar yargı konusu kokular, bu oturumda dokunulmadı.

**Yapılamayan.** A’nın izole PostgreSQL yarış testi (`fix-plan.postgres.test.ts`) koşmadı. Bu makinede diskte PostgreSQL ikilisi yok. Yeni araç kurmak Fatih’in kararı olduğu için kurulmadı.

**Değişen dosyalar (bu oturum).**
- `src/components/entity/entity-records.tsx`
- `src/features/approvals/components/approvals-screen.characterization.test.tsx`
- `src/app/api/exam-supervisors/route.test.ts`
- bu kayıt ve `docs/status/CURRENT.md`
