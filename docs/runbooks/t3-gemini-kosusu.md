# T3 Code + Gemini bilet koşusu

## Purpose

Bir işin biletlerini T3 Code içinde Gemini orkestratörüyle, insansız ve sırayla uygulatmak; sonucu Claude ana oturumunda denetleyip Fatih'e getirmek. Aralık 2026 boyunca uzun uygulama işlerinin varsayılan yolu budur.

Bu sayfa koşunun **sabit** kurallarını tutar. Her koşunun yönetim dosyası (`.scratch/<is>/YONETIM.md`) yalnız o işe özgü kısmı taşır ve bu sayfaya gönderir. İkisi çelişirse bu sayfa geçer; tek istisna yönetim dosyasının "Bu işe özgü" bölümüdür.

T3 Code ve Gemini'nin araçlarıyla ilgili olgular (araç adları, skill keşfi, kayıt yolları, bilinmeyenler): [`docs/agents/t3-code.md`](../agents/t3-code.md).

## Roller

| Kim | Ne yapar |
|---|---|
| Claude ana oturumu | Spec, biletler, yönetim dosyası; hazırlık kontrolü; koşuyu başlatma (Fatih "başlat" deyince); sabah kapısı; değişiklik günlüğü. |
| Gemini orkestratör (T3) | Biletleri sırayla alt ajanlara verir, her bilette bitti kontrolünü yapar, logbook yazar. Kendisi kod yazmaz. |
| Gemini alt ajan | Tek bileti uygular: test, kod, belge, commit. |
| Fatih | Koşuyu başlatma kararı, push, main'e birleştirme, şema, production. |

## Model ve düzey (tek kaynak)

| Rol | `target.model` | Düzey |
|---|---|---|
| Orkestratör thread'i | `gemini-4-neon` | medium |
| Opus işi (aşağıdaki ölçüt) | `gemini-4-neon` | medium |
| Sonnet işi (aşağıdaki ölçüt) | `gemini-4-hydrogen` | medium |
| Yedek deneme (iki düzeltme turunda geçmeyen bilet, bir kez) | `gemini-4-neon` | high |

- Her `delegate_task` çağrısında `target.options.thought_level` açıkça yazılır. Yazılmazsa alt ajan üst thread'in düzeyini devralır; o da yoksa varsayılan `high` olur (Neon'un cevabı, 2026-12-08).
- `high` yalnız yedek denemede. Fatih 2026-12-08: Neon medium yeter; takvim uyumu koşusu bunu gösterdi.
- `gemini-4-carbon` Fatih'in o koşu için açık izni olmadan kullanılmaz.
- Yönetim dosyası bu tabloyu tekrar yazmaz; yalnız Hydrogen'e giden biletleri listeler.

**Hangi bilet hangi modele.** Amaç: yapma kotasını T3'e yayarken Neon kotasını yalnız gereken işe harcamak. Soru şudur: "Bu bileti Claude'da yapsaydık Opus'a mı, Sonnet'e mi verirdik?" Opus'a verirdiysek Neon, Sonnet'e verirdiysek Hydrogen (Fatih, 2026-12-08). Google da Neon'u Opus 5.5 ile, Hydrogen'i Sonnet 5.5 ile kıyaslıyor (`docs/agents/t3-code.md`). Claude yönetim dosyasını yazarken spec'in dosya sahipliği tablosuna bakarak karar verir.

Geçmişte Opus'a verdiklerimiz (Neon):
- ortak parçanın (`src/components/design-system/`, ortak gezinme, ortak biçimleyici) API'sini ya da davranışını değiştiren bilet;
- birden çok ekranı tek kalıpta birleştiren, yerleşim ve taşma kararı isteyen bilet;
- DESIGN.md, kalıp kataloğu ya da GLOSSARY mutabakatı; kapanış, yeniden ölçüm, ölçüm betiği;
- inceleme sonrası düzeltme turu.

Geçmişte Sonnet'e verdiklerimiz (Hydrogen):
- spec'in sınırını çizdiği tek adım: tek uç, matris testleri, tek ekran parçası, bir parçadan ötekine geçiş;
- spec'te tarif edilmiş küçük ya da orta yerleşim/CSS değişikliği (ortak parçanın API'si değişmeden);
- kod incelemesinin standart ekseni.

Sayım: `docs/istisare/2026-12-08-hydrogen-sonnet-denemesi/sonnet-sayimi.md` (8 günde 147 alt ajan: Opus 75, Sonnet 68).

Örnek, takvim uyumu (2026-12-08; koşuda 9 Neon + 1 Hydrogen verildi, bu ölçütle 5 + 5 olurdu):

| Bilet | İş | Model |
|---|---|---|
| 01 boş hücre | +6 satır, spec net | Hydrogen |
| 02 biçimler | 9 dosya, ortak biçimleyici | Neon |
| 03 seçili gün rozeti | +66 satır, spec rozeti tarif ediyor | Hydrogen |
| 04 araç satırı | +211 satır, yerleşim ve taşma kararları | Neon |
| 05 açık ızgara, lejant | +53 satır, CSS ve yerleşim | Hydrogen |
| 06 gün paneli kenarı | +3 satır | Hydrogen |
| 07 ortak gün başlığı | iki ızgarayı tek başlıkta birleştirme | Neon |
| 08 çok saatli iş | ortak parçaya yeni bilgi (`span`) | Neon |
| 09 sınav ekle | +42 satır, tek dosya | Hydrogen |
| 10 kapanış | DESIGN.md mutabakatı, yeniden ölçüm | Neon |

## Prerequisites

Claude, koşuyu başlatmadan önce (hepsi geçmeli):

1. Spec, ADR ve biletler commit'li; biletler `.scratch/<is>/issues/` altında, her birinde "Blocked by", "Skill sırası", "Kalıp" ve bitti kutuları var.
2. Koşu dalı var ve çalışma ağacı temiz (`git status`).
3. Biletlerde geçen her skill Gemini'ye bağlı. Çıktı boş olmalı:

   ```bash
   for s in $(grep -h 'Skill sırası' .scratch/<is>/issues/*.md | grep -oE '(: |→ )`[a-z:-]+`' | grep -oE '[a-z-]+`$' | tr -d '`' | sort -u); do [ -f .agents/skills/$s/SKILL.md ] || echo "eksik: $s"; done
   ```

   Eksik skill `.agents/skills/<ad>` kısayoluyla bağlanır (yerel, git dışı): kaynak `.claude/skills/<ad>` ya da eklenti klasörü `~/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/<sürüm>/skills/<grup>/<ad>`. Eklenti güncellenince sürüm klasörü değişir ve kısayol kırılır; kırık kısayol da bu komutta "eksik" çıkar. `dataviz` Claude Code'un içinde gelir, kalıcı yolu yok: bağlanamaz, bu skill'i isteyen bilet Neon'a verilmez. Koşu bir worktree'de yürüyorsa `.agents` orada yoktur (git dışı): `ln -s <ana kopya>/.agents <worktree>/.agents` ile bağlanır; yoksa Gemini skill'i bulamaz (2026-12-09, prototip 3. tur: `prototype` bulunamadı).
4. Ölçüm araçları gerekiyorsa yerinde (`local-artifacts/olcum-araclari/`).
5. Bu çalışma kopyasında koşu süresince başka oturum dosya yazmaz. Paralel iş gerekiyorsa ayrı worktree'de yürür. (Takvim uyumu bilet 01: aynı kopyadaki paralel değişiklik seçici commit gerektirdi.)
6. Yönetim dosyası aşağıdaki şablonla yazıldı.

## Yönetim dosyası şablonu

`.scratch/<is>/YONETIM.md`; yalnız şu bölümler. Sabit kuralları kopyalama.

```
# <İş adı> — T3 Code / Gemini yönetim dosyası

Sen orkestratörsün. Önce docs/runbooks/t3-gemini-kosusu.md'yi baştan sona oku ve uygula; bu dosya yalnız bu işe özgü kısmı verir.

## Bu işe özgü
- Dal: <dal>. Başlangıç commit'i: <hash> (git cat-file -e <hash> başarılı olmalı).
- Talimat belgeleri: spec <yol>; ADR <yol>; metin tablosu <spec bölümü>.
- Biletler ve sıra: <01 → 02 → …>. Hydrogen biletleri (Sonnet işi): <numaralar ya da "yok">.
- Alt ajanın ek okuma listesi: <DESIGN.md bölümleri, önceki karar notları …>.
- Dosya sınırı: <spec'teki dosya sahipliği tablosu ya da "biletteki dosyalar">.
- İşe özgü sınırlar (yeniden tartışma): <madde madde>.
- Belirsizlikte bakma sırası: bilet → spec → <ADR> → DESIGN.md → var olan kod.
- Ölçüm ve ekran kanıtı komutları: <komutlar>; kanıt klasörü .impeccable/kanit/<is>/<NN>/.
- Commit öneki: <tür>(<is>-<NN>): …
- Logbook: docs/logbook/2026/<tarih>-<is>.md
```

## Execution

### Başlatma

Fatih "başlat" deyince ya da kendisi başlatır:

- T3 arayüzü: proje `gmim-system`, sağlayıcı Antigravity, model Gemini 4 Neon, düzey Medium; mesaj: `.scratch/<is>/YONETIM.md dosyasını oku ve uygula.`
- Komut satırı (Claude başlatabilir):
  `t3 thread start . "<mesaj>" --title "<iş>" --provider antigravity --model gemini-4-neon --option thought_level=medium`
  Durum: `t3 thread list`, `t3 thread show <id>`. Thread `full-access` kipinde açılır.

### Orkestratörün başta yaptığı (bir kez)

1. `git switch <dal>`; `git status` temiz. Değilse dur, logbook'a nedenini yaz, bitir.
2. Başlangıç commit'i dalda. Değilse dur, logbook'a yaz.
3. Port 3000 boş mu (`lsof -iTCP:3000 -sTCP:LISTEN`). Doluysa kapatma; koşu boyunca 3007 kullan ve logbook'a yaz.
4. Yeni bağımlılık kurma.

### Bilet döngüsü

- Biletler sırayla; aynı anda tek alt ajan. Bir bilet ancak "Blocked by" listesindekiler `resolved` ise başlar.
- Her bilet için tek alt ajan: `delegate_task`, `target.providerInstanceId: "antigravity"`, `isolation: "shared"` (aynı kopya, worktree yok), `mode: "async"`; ilerleme `t3_thread_read` ile izlenir. Model ve düzey yukarıdaki tablodan.
- Alt ajana üst konuşma gitmez; aşağıdaki brif eksiksiz gider.
- Brif, Claude alt ajanına (Opus, Sonnet) verilen brifle aynı biçimdedir; Neon ve Hydrogen için ayrı yöntem yoktur ([ADR-0045](../decisions/ADR-0045-gemini-brifi-claude-brifiyle-ayni.md)). Claude ana oturumu Neon'u doğrudan başlattığında da (`t3 thread start`) aynısı geçerlidir.
- Bitti kontrolü geçmezse aynı thread'e bir kez düzeltme; yine geçmezse yedek deneme (tablo); o da geçmezse bilet "bırakıldı": Status `needs-info`, nedeni "## Comments"e, ona bağlı biletler de `needs-info`; sıradaki bağımsız bilete geçilir.
- Kota biterse 30 dakika bekle, aynı bilete devam et, logbook'a yaz.

### Alt ajan brifi (her bilet için doldurulur)

```
Bilet: .scratch/<is>/issues/<NN>-<ad>.md — bunu uygula.
Önce oku: AGENTS.md; <spec>'in biletle ilgili bölümü ve dosya sahipliği tablosu; <ADR>; biletin kendisi; biletteki "Kalıp" satırının DESIGN.md "Kalıp kataloğu" satırı; <ek okuma listesi>. Önceki biletlerin "## Comments" bölümündeki "Karar notu"larını oku.
Dosya sınırı: <dosya sınırı>. Başka dosya gerekirse "Karar notu" yaz ve en küçük değişikliği yap.
Skill sırası: biletin "Skill sırası" satırındaki her skill'i adıyla çağır, sırasıyla, o adımda uygula ("`<ad>` skill'ini kullan"). Dosya yolu yazılmaz; skill `.agents/skills/` listesinden bulunur. Kod ya da test değişiyorsa `tdd` de çağrılır: önce kırmızı, çıktıyı göster. Her çağrılan skill'i "## Comments"e yaz: "Skill: <ad> — <adım, ne uyguladın>".
Kurallar:
- Önce test (`tdd`): davranışı gösteren test kırmızı → kod → yeşil. Yerleşim testinde sınıf adı değil ilişki (getBoundingClientRect, hesaplanan stil).
- Kullanıcıya görünen her metin spec'in metin tablosundan harfiyen. Tabloda yoksa en yakın satırın kalıbını kullan ve "Karar notu" yaz.
- Var olan parçayı kullan (ADR-0033): biletin "Kalıp" satırındaki parçalar ve ortak işlevler adıyla ve dosyasıyla; kendi alan, pencere, seçici ya da yardımcı işlev kopyası `parca-kullanimi.test.ts`'i düşürür (ADR-0047). Yetmiyorsa "Karar notu" yaz, parçaya kip ekleme.
- Biçimler src/lib/format.ts'ten.
- DESIGN.md'de biletin andığı cümleyi aynı commit'te güncelle.
- Commit docs/runbooks/commit-birimi.md'ye göre: tek mantıksal değişiklik, `tür(kapsam): özet` (<önek>). Push YOK. --force YOK.
- Sır yazdırma (.env*, local-e2e-credentials.json): değerler terminale, commit'e, belgeye girmez.
- Production'a bağlanma; veritabanına yazan betik çalıştırma.
- Her uzun komuta süre sınırı: perl -e 'alarm 600; exec @ARGV' <komut>.
Ölçüm: biletteki ölçüm komutlarını çalıştır; değerleri ve komutu "## Comments"e yaz.
Bitti: kutular işaretli; "Status: resolved"; doğrulama çıktıları "## Comments"te.
```

### Sormadan karar

Belirsizlikte yönetim dosyasındaki bakma sırası izlenir. Karar çıkmıyorsa en küçük ve en kolay geri alınabilir seçenek uygulanır, "## Comments"e "Karar notu: <soru> → <seçim> (neden)" yazılır, koşu sürer. Fatih'e soru sorulmaz.

## Verification

### Bitti kontrolü (her bilette, orkestratör)

1. `perl -e 'alarm 900; exec @ARGV' bun run test` yeşil (bilinen ortam atlaması: `src/features/reports/server/fix-plan.postgres.test.ts`). Özellikle `src/test/kalip-uygunlugu.test.ts`, `src/test/gezinme-kurali.test.ts`.
2. `bun run typecheck`, `bun run lint`, `bun run docs:check`: 0 hata.
3. Ekran biletlerinde: dev sunucusu (`IsDaemon: true`) → yönetim dosyasındaki kanıt komutu ya da `preview_open` / `preview_resize` 1440, 1280, 390 / `preview_snapshot` (açık ve koyu). Görüntülere bak: kesik yazı, taşma, çift ya da kayıp çizgi, kenar kayması. Bulduğunu alt ajana düzelttir.
4. Ölçüm değeri spec eşiğini tutuyor.
5. `git log --oneline`: bilet commit'leri dalda; çalışma ağacı temiz.
6. Bilet dosyasında Status `resolved`, "## Comments" dolu.

### Logbook (orkestratör)

`docs/logbook/2026/<tarih>-<is>.md`, append-only, başlıklar `docs/logbook/TEMPLATE.md`. Her bilet sonunda bir madde: ne değişti, commit'ler, doğrulama, ölçüm, karar notu sayısı. Ayrı commit: `docs(<is>): logbook <NN>`.

### Bitiş (orkestratör)

1. `perl -e 'alarm 1200; exec @ARGV' bun run build` yeşil.
2. Logbook sonuna "## Koşu özeti": biten ve bırakılan biletler (nedenleriyle), bütün karar notları, ölçüm önce/sonra, son commit, çalıştırılamayan doğrulama, kullanılan model ve düzeyler.
3. Dev sunucusunu ve önizlemeleri kapat.
4. `src/features/reports/changelog.ts`'e yazma. Push ve main'e birleştirme yok.

### Sabah kapısı (Claude ana oturumu)

Gemini kendi işini onaylamaz. Sırayla:

1. Logbook "Koşu özeti" ve bütün karar notları okunur; T3 thread'i gerekirse `t3 thread show <id>`.
2. `code-review` (`docs/agents/code-review.md`; önce makine kapısı).
3. İşi yapmamış bir alt ajanla görsel inceleme (önce/sonra görüntüleri).
4. Ekran işinde `hallmark`; metinde `better-writing` (spec metin tablosuna karşı).
5. Skill kanıtı: `docs/runbooks/skill-kaniti.md`. Bilet yorumundaki "Skill:" satırı ajanın kendi beyanıdır; Antigravity kaydında (`docs/agents/t3-code.md`, "Kayıt" satırı) her skill için `SKILL.md` okuması aranır.
6. Değişiklik günlüğü, `docs/status/CURRENT.md`, Claude logbook'u.
7. Fatih'e kapanış raporu; push ve birleştirme Fatih'in onayıyla (AGENTS.md "Çalışma ve yayın").

## Rollback

Bütün iş koşu dalındadır; push ve birleştirme yoktur. Geri almak: dalı birleştirmemek ya da tek bileti `git revert <commit>` ile geri almak. Geçmiş silinmez, `--force` yok.

## Secret handling

`.env*`, `local-e2e-credentials.json`, bağlantı adresi, parola ve token; terminale, bilet yorumuna, logbook'a, ekran görüntüsüne, commit'e ve T3 mesajına girmez. Betikler değerleri kodla okur.

## Stop conditions

Aşağıdakilerden biri gerekiyorsa bilet bırakılır (`needs-info`, neden "## Comments"te), bağımsız sıradaki bilete geçilir:

- `prisma/schema.prisma` ya da migration değişikliği;
- production ya da gerçek veri;
- push, `--force`, dal silme, main'e birleştirme;
- veri silen betik;
- yeni bağımlılık;
- testler üç denemede yeşile dönmüyor;
- spec'teki ya da ADR'deki bir kararı değiştirmeyi gerektiren durum.

Koşunun tamamı durur: çalışma ağacı başta temiz değilse ya da başlangıç commit'i dalda yoksa.
