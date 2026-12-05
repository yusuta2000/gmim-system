# 2026-12-05 — E3 Tek kişi kaydı ve Personel rehberi

## Context

Ekran listesinin üçüncü işi. Yürüyüş ölçümü "kişi kaydı dört biçimde" diye kaydetmişti: Görevlendirme sırası altında sayfa (masaüstünde panel), Personel sayfası, görev kaydındaki addan önizleme paneli, gelen kutusunda önizleme paneli. Kayıt son 5 görevi gösteriyor, "Tümü" Görevler'e geçiyordu; Ar.Gör Personel kişi sayfasını açamıyor, başkasının kaydında adalet bilgisini görmüyordu. Spec: [E3](../../specs/2026-12-05-e3-kisi-kaydi-ve-rehber.md). Karar: [ADR-0028](../../decisions/ADR-0028-tek-kisi-kaydi-ve-rehber.md).

## Objectives

- Kişi kaydına giden her yol aynı adres ve aynı bölümler.
- Onaylar → kişi → bütün görevler: kayıtta 0 ekran değişimi; dönem görevlerinin tamamı "Tümü"nden.
- Kaynağa dönüşte bağlam kaybı 0.
- Başkan rehberden kişinin puan kaynağına (döküm ve görevler) tek ekranda.

## Starting state

Dal `claude/e3-kisi-kaydi-ve-rehber-f4003d`, main `644f1b3` (E1 ve E2 yerel main'de). Worktree; `.env.local` ve test hesapları ana checkout'a symlink. Dev sunucusu 3005 (staging veritabanı).

## Work completed

Biletler 01–07 çözüldü, 08'de belgeler ve ölçüm; son ölçüt Fatih'in gözü. Ayrıntı ve kanıt bilet dosyalarında (`.scratch/e3-kisi-kaydi-ve-rehber/issues/`).

- 01: "önce" ölçümü, ADR-0028.
- 02: kişi özeti ucunda sapma, dönem görev sayısı, son görev tarihi (Sıra ile aynı kaynak); yöneticiye daimi görevler; Ar.Gör notu ADR-0023'e göre.
- 03: tek adres `/people/<id>`; eski `/points/<id>` ve her ekrandaki `?peek=person:` proxy'de yönlenir; kişi için önizleme paneli kalktı; geri bağlantısı kaynağın adıyla; Ar.Gör kişi sayfasını açar.
- 04: dönem görevleri okuması iki kipte (bildirim, kişi); dönem başı E2'nin fonksiyonundan; onaylı telafi hariç sayı; Ar.Gör başkasında 404; kayıtta "Bu dönemin görevleri" ve yerinde "Tümü".
- 05: Personel rehberi (QueueLayout, seçim yolda, liste ortak yerleşimde, arama, grup sırası, ok tuşları).
- 06: bölüm biçimi `impeccable` ile seçildi (bilet 06 yorumu): tek sütun, etiketli adalet şeridi, daimi görevler.
- 07: yönetim işleri kayıt başında "Kişi işlemleri" ve satır menüsünde; kaldırılan kişiden sonrakine geçiş.
- 08: DESIGN.md, GLOSSARY, görünürlük matrisi, yardım metinleri, değişiklik günlüğü.

## Why these choices were made

- Tek adres Personel'de, çünkü yönetim işleri ve rehber orada; Ar.Gör de aynı adresi açar (ADR-0028 alternatifleri).
- Yönlendirme proxy'de: her ekranda genel, sunucu tarafında, istemci kodu bilmez.
- Görev listesi E1'in parçası genelleştirilerek; Onaylar'ın davranışı değişmeden.
- Biçim seçimi ve elenen seçenekler bilet 06'da (ADR-0027).

## How it was implemented

Bkz. commit listesi. Ana modüller: `src/lib/record-links.ts` (adres ve eski adres çevirisi), `src/proxy.ts`, `src/features/tasks/server/task-history.ts` (iki kip), `src/features/tasks/components/period-tasks.tsx`, `src/features/people/components/{people-screen,personnel-record-page,person-actions,personnel-pane}.tsx`, `src/app/(portal)/people/layout.tsx`, `src/components/design-system/{person-points,person-record,queue-layout}.tsx`.

## Verification and evidence

**Komutlar (dal, `d0bebb3` sonrası):**
- `bun run test`: 161 dosya; 2709 geçti, 7 atlandı, 1 düştü. Düşen tek test `project-docs-validation` (aşağıdaki ADR-0027 bağlantısı).
- `bun run typecheck` temiz; `bun run lint` temiz; `bun run build` çıkış 0 (`/people`, `/people/[id]` ve Proxy dahil).
- `bun run docs:check`: 1 hata, `docs/specs/2026-12-05-e3-kisi-kaydi-ve-rehber.md -> ../decisions/ADR-0027-…`. **ADR-0027 main'e commit'lenmeyi bekliyor** (ana oturumda commit'siz; ana oturumun kararı: bağlantı düz metne çevrilmez, ADR commit'lenince dal main'in üstüne taşınır).

**Yürüyüş: kişi kaydına giden yollar** (`local-artifacts/olcum/e3-once/` ↔ `e3-sonra/`, `kisi-yollari.mjs`; Temsilci, Ar.Gör, Başkan × masaüstü 1440, telefon 390):

| Ölçüt | Önce | Sonra |
|---|---|---|
| Adres biçimi | 4 (`/points?peek=person:`, `/points/<id>`, `/people/<id>`, `<ekran>?peek=person:`) | 1 (`/people/<id>`; eskiler proxy'de yönlenir) |
| Kap | 3 (panel, Sıra altında sayfa, Personel sayfası) | 1 kayıt parçası (masaüstü rehberin sağı, telefon tam sayfa) |
| Bölümler (yönetici) | Döküm, Son görevler, Gözetmenlik, İletişim | Döküm, Bu dönemin görevleri, Gözetmenlik, Daimi görevler, İletişim; her yolda aynı |
| Geri bağlantısı | masaüstü panelde yok; telefonda çoğunlukla "Görevlendirme sırası" | kaynağın adı: "Görevlendirme sırası", görev adı, "<Kişi>'nın bildirimi", sınav adı, "Gelen kutusu", "Personel" |
| Dönüşte başlangıç adresi (bağlam kaybı) | telefonda sınav → kişi → Sıra'ya (kayıp 1) | her yolda başlangıç (kayıp 0). Rehber içinde seçim değiştirilerek yazıldığı için "geri" Personel'den çıkar (spec gereği) |
| Ar.Gör Personel kişi sayfası | açamıyor (Görevler'e yönlenir) | açıyor; yalnız ad, puan, sıra, adalet şeridi |

Takvim sınav kartında kişi adı yok (önce de sonra da; görev kartında var, ölçüm gününde görev kartı yoktu).

**T2 kişi tarafı: Onaylar → kişi → bütün görevler** (Temsilci ve Başkan, masaüstü ve telefon):

| | Önce | Sonra |
|---|---|---|
| Kayıtta görev | son 5 | ilk 5 ve "Tümü (80)" |
| Bütün görevlere ulaşmak | "Tüm görevleri gör" → `/tasks` (2. ekran değişimi; kayıt ve Onaylar kaybolur) | "Tümü (80)" kaydın içinde (`?gorevler=ac`), 20'lik sayfa "Sayfa 1 / 4", **0 ekran değişimi** |
| Toplam ekran değişimi | 2 | 1 (Onaylar → kişi kaydı, spec gereği sayfa geçişi). Bildirimin kendi kaydında E1'in "Tümü"sü zaten 0 |

Not: "sonra" yürüyüşü kaydın ve görev bölümünün gelmesini bekler (`recordArrived`); ilk koşu bekleme olmadan bazı satırlarda bölümleri 0 okumuştu, o koşu atıldı.

**D2 kişi tarafı:** Başkan rehberde kişiyi seçince döküm ve bu dönemin görevleri aynı ekranda (yürüyüş, Başkan masaüstü: 5 bölüm).

**improve-ui önce/sonra** (`arayuz-katman.mjs`, 6 rota × 3 rol × 1440/390 × açık/koyu = 72 satır):

| Rota (Temsilci 1440) | Boyut | Renk | axe | Taşma |
|---|---|---|---|---|
| `/people` | 3 → 5 | 4 → 6 | 0 → 0 | 0 → 0 |
| `/people/<id>` | 5 → 5 | 6 → 7 | 0 → 0 | 0 → 0 |
| `/points` | 3 → 3 | 3 → 3 | 0 → 0 | 0 → 0 |
| `/management/approvals` | 4 → 4 | 8 → 8 | 0 → 0 | 0 → 0 |
| `/account` | 4 → 4 | 4 → 4 | 0 → 0 | 0 → 0 |

`/people` 1440'ta artık liste ve kayıt aynı ekranda; değer eski kişi sayfasının (5/6) aynısı. Kişi sayfasındaki +1 renk, rehber başlığındaki dolu "Yeni araştırma görevlisi" düğmesinin yazısı (mevcut on-accent token); kayda yeni yazı rengi eklenmedi. Telefonda bütün satırlar aynı. Ar.Gör `/people/<id>` önce Görevler'e yönleniyordu (2/7), şimdi kayıt (4/4). Koyu temada sayılar açıkla aynı. 72/72 satırda axe 0, taşma 0.

**Taşma 320–1440:** `rehber-kontrol.mjs`, 7 genişlik × açık/koyu × 4 rota × 3 rol: 168/168 satır 0 (`e3-sonra/rehber/tasma.log`); bilet 05 koşusu 56/56.

**Klavye (gerçek tarayıcı):** geniş ekranda ok tuşu odağı ve seçimi taşıyor (adres `/people/demo-gmim-6`, kayıt başlığı aynı kişi); dar ekranda Enter kaydı açıyor, odak H1'de; "‹ Personel" ile dönüşte odak aynı satırda.

**Kod taraması (elle yazı boyutu/ağırlık/renk):** eklenen satırlarda 0 eşleşme (bilet 06). `impeccable detect` → `[]`.

**Kod inceleme** (`code-review`, iki Sonnet 5.5 alt ajanı, orta efor): Standartlar: zorunlu ihlal yok; yargı bulguları: `ABSENCE_SOURCE` dizgesi istemcide ikinci kez yazılı; `recordActionsFor` "Kaldır"ı etiket adından tehlikeli sayıyor; bölüm tipi birkaç yerde satır içi; AGENTS.md'deki "Puan Tablosu: adı, toplamı ve sırası" satırı ADR-0023/E3'e göre eskidi (AGENTS.md Fatih'in kararı, öneri). Spec: eksik yok; Hesap'ta adalet şeridi görünmesi spec'in açıkça istemediği bir genişleme (bilet 02 "Hesap aynı parça" ölçütüyle yapıldı, Fatih'e soru); kimliksiz dönem okuması yöneticiye kendi görevlerini veriyor, ama tek çağıran her zaman kimlik gönderiyor (grep ile doğrulandı); görev listesi başka bölümde 404, özet ucu 403 (bildirim kipinin mevcut kuralıyla aynı).

**Bağımsız görsel inceleme** (Sonnet 5.5, orta efor, `impeccable` ve `hallmark`; 17 görüntü): "öncekinden belirgin biçimde daha düzenli, tasarlanmış görünüyor". İşlenen: telefonda "⋯" kayıt başı satırında boş bant bırakıyordu → menü adın yanında (`d0bebb3`). İşlenmeyenler ve neden: barem dökümünün görevlerden önce gelmesi (sıra spec kararı; Fatih'e soru: dökümü kısaltmak ya da yer değiştirmek); bölüm etiketlerinin zayıflığı, satır başına "⋯", koyu temada seçili satır zemini (tasarım sistemi kuralları, E3 kapsamı dışı); telefonda özellik şeridinin 2+1 dizilmesi (kabul); dev aracının "1 Issue" rozeti (aşağıda).

## Data, security, and environment impact

Yalnız staging okundu; veri yazılmadı (yürüyüş ve ölçüm betikleri karar/kaydet/sil düğmelerine basmaz). Şema ve migration yok. Sır yazdırılmadı.

## Commits and deployments

Dalda commit'li; main'e birleştirme ve push yok (Fatih'in gözü bekleniyor).

## Decisions created or superseded

- Yeni: [ADR-0028](../../decisions/ADR-0028-tek-kisi-kaydi-ve-rehber.md).
- Geçersiz: [ADR-0022](../../decisions/ADR-0022-personel-kaydi-ve-bagli-gorev.md). [ADR-0024](../../decisions/ADR-0024-onaylar-kuyruk-tipi.md) madde 2 kişi için kapandı.

## Remaining work and explicit blockers

- **Fatih'in gözü** (bilet 08 son ölçütü); birleştirme ve push onu bekliyor.
- **ADR-0027 main'e commit'lenmeyi bekliyor**; sonra dal main'in üstüne taşınır ve `docs:check` temizlenir.
- **Silme listesi (Fatih'e öneri, onaysız silinmedi):** `src/app/(portal)/points/[id]/page.tsx`, `src/features/points/components/person-record-page.tsx` ve testi (proxy yönlendiriyor); `src/app/(portal)/people/page.tsx` içindeki `peek` yönlendirme dalı; `PeekHost`'taki Personel içi görev önizlemesi dalı (`related`, `personnelRecordId`) ve `useEntityRecord`'daki "kişinin görevi değil" denetimi; `PersonRecord`'un `recentTasks`/`recentTasksAction` propları ve "Son görevler" bölümü (vitrin `/parcalar` hâlâ kullanıyor); özet ucundaki `recentTasks` alanı, `PersonSummary.recentTasks` ve `recentTaskHistory`; `NoticePeriodTasks` ince sarmalayıcısı; `personnelRecordHref` (artık `recordHref('person')` ile aynı).
- **Kapsam dışı bulgu:** `RecordPage` (`record-container.tsx`) `useState(() => !userOpened())` ile sunucu ve istemcide farklı `data-instant` üretiyor (hydration uyarısı, geliştirme sunucusunda "1 Issue"). E3'ten önce de vardı; production'da görünür etkisi yok (kayıt animasyonsuz açılır). E3 ile Ar.Gör ve dar rehberde de görünüyor.

## Instructions for the next session

- Biletler ve kanıt: `.scratch/e3-kisi-kaydi-ve-rehber/issues/` (01–07 resolved, 08 Fatih'in gözü).
- Ölçümü yeniden koşmak için: `local-artifacts/olcum/e3-once/OZET.md` (komutlar), `kisi-yollari.mjs`, `rehber-kontrol.mjs`.
- E4 (görev ve sınav önizlemesinin kalkması) kişi tarafında hazır altyapıyı kullanır: tek adres yardımcıları, `legacyPersonAddress` kalıbı, kaynağa dönüş adı (`useRecordSourceLabel`).

## Addenda
