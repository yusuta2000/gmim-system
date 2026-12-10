# Ajan çalışma sistemi: ölç, düzelt, doğrula (sözleşme)

`ambition` Adım 2. Ajan içindir. Ölçüm sonuçları `olcum.md`'de, Fatih'e giden kısa metin son raporda.

**Tür:** iş. **Anladığım:** bir ajan ekran işi yaptığında var olan parçayı, ortak işlevi, doğru kalıbı ve doğru skill'i kullanmaya makine tarafından zorlanıyor mu, yoksa yalnız yazılı kurala mı bırakılıyor; açıkları en küçük kalıcı düzeltmeyle kapat; atomik commit düzenini kur. **Ana hat:** ana oturum Temsilcinin görev penceresini prototiple yeniden tasarlıyor; her turda ajanın katalog parçasını atlaması bu işi yavaşlatıyor (`docs/istisare/2026-12-09-amac-ve-yol/sozlesme.md:177`).

## 1. İstenen ve önerim

İstenen: kural → makine denetimi → kaçış sayısı tablosu, önce/sonra; kırmızı→yeşil testler; brif şablonunda parçalar adıyla; hook'un alt ajanı görmesi; katalog çelişkisi için karar taslağı; Neptun'daki commit birimi düzeninin uyarlanması.

Alanın en iyisinin istenmeyen ama yapacağı: **kuralı ve denetimi aynı kayda bağlamak.** Bugün kural `DESIGN.md`'de, denetim `kalip-uygunlugu.test.ts`'te, brif `brif.md`'de; üçü birbirini adıyla anmıyor, bu yüzden "katalogda var ama testi yok" satırı görünmüyor. Öneri: her parça kuralı test dosyasında katalog satırının kimliğiyle durur, ölçüm tablosu o listeden çıkar; yeni kural eklemek bir satırdır. İkinci istenmeyen: **ana koddaki kaçışlar da sayılır** (yalnız prototip değil); temel çizgi olarak kilitlenir, yalnız küçülür (gezinme kuralı testinin `IZIN` yöntemi).

## 2. Tür

**Derinlik** (denetim doğru ve eksiksiz olsun) + **yükseklik** (insan her turda "katalog parçasını kullan" demesin; makine desin). Menzil: statik çözümlemede "ban list + baseline" (ESLint `no-restricted-imports`, Semgrep baseline, Betterer) yöntemi; burada yeni bağımlılık yasak olduğu için aynı yöntemi var olan Vitest kalıbıyla (`IZIN` yalnız küçülür) kuruyoruz.

## 3. Çıta

- **Betterer** (Phenomnomnominal): bir kuralın bugünkü ihlallerini anlık görüntüyle kilitler, yalnız iyileşmeye izin verir. Bizim `IZIN` listesi aynısıdır.
- **Semgrep / ESLint `no-restricted-imports` + `no-restricted-syntax`**: içe aktarma ve sözdizimi yasakları, her yasakta "yerine şunu kullan" iletisi.
- Çıtayı aştığımız yer: ihlal iletisi katalog satırını ve kullanılacak parçayı adıyla söyler; aynı liste brif şablonunu ve ölçüm tablosunu besler (tek kaynak).

## 4. Ekip ve gerilim

- **Statik çözümleme mühendisi:** regex tabanlı denetim yanlış pozitif ve yanlış negatif üretir. İtiraz: AST gerekir. Cevap: bağımlılık yasak; regex her kuralın fixture testiyle (yakaladığı ve yakalamadığı örnek) sınırlanır, bugünkü prototip dosyası (`535a604`) gerçek fixture olur.
- **Tasarım sistemi sahibi:** test, kataloğun kendisi çelişkiliyse yanlış şeyi zorlar (pencere: `DecisionDialog` mi, `TaskCompose` mu). İtiraz: çelişki çözülmeden test yazmak çelişkiyi kilitler. Cevap: test bugünkü adlı istisnayı (`TaskCompose`, E6) izinli sayar, çelişkinin kararı Fatih'e taslak ADR olarak gider.
- **Süreç mühendisi (Neptun commit birimi):** fazla kanca iki kişilik projede sürtünme yaratır (ADR-0003 hafif süreç). Cevap: kanca yalnız tür karışımını reddeder, `Karma:` kaçışı vardır; etkinleştirme Fatih'in kararı.
- **Hasım sorusu: "Bu iş başarısız oldu. Neden?"** (1) Kurallar yazıldı ama ajan testi koşmadan prototipi bitirdi: prototip dalında `bun run test` koşulmadı. → brif şablonuna "prototip de kalıp testinden geçer" satırı ve kapı listesine test. (2) Regex kaçışı yeni bir ada taşıdı (`Labeled` yerine `FormRow`). → etiket kuralı adı değil `<label … text-label>` biçimini yakalar. (3) Hook yine ana oturumu okudu. → `agent_id` alanı belgeden doğrulandı (aşağıda).

## 5. Ham madde, yöntem, alet

Doğrulanan iddialar:
1. Kalıp testi yalnız kayıt açan ekranların parçasını (`imza`), açılış tablosunu, kipleri ve ham değeri denetler; `Field`, `DecisionDialog`, `PropertySelect` ve ortak işlev için kural yok (`src/test/kalip-uygunlugu.test.ts:62-125`, manifesto `src/test/kalip-manifestosu.ts:24-49`: 23 kalıbın 2'sinde `imza`).
2. PreToolUse girdisinde `transcript_path` ana oturumun kaydıdır; alt ajandan gelen çağrıda yalnız `agent_id` eklenir (Context7, `anthropics/claude-code` `claude-code.d.ts` BaseHookInput). Alt ajan kaydı diskte `<oturum>/subagents/agent-<agent_id>.jsonl` (`~/.claude/projects/-Users-fatih-Desktop-gmim-system/e0ad1cff…/subagents/agent-a1663c5ec84667838.jsonl`, ilk satır `agentId` alanı).
3. Hook ve `.claude/settings.json` git dışında: `.gitignore:57` `.claude`; `git ls-files .claude` boş. Yani tasarım kapısı yalnız Fatih'in ana kopyasında ve kopyalanan worktree'lerde var; yusuta'da yok, testi de yok.

Bildiğim (doğrulanmadı): Neptun'un commit birimi ölçüsünde karışım oranı düştü; burada ölçmedim.

## 6. Yeni bilgi hipotezi

Tahmin (ölçümden önce yazıldı): ana kodda da katalog dışı parça var; yeni dört kural ana kodda **8–15** kaçış bulur ve bunların çoğu Takvim ve görev penceresinde toplanır. Bugünkü kural setinin `535a604` prototip dosyasında yakaladığı yapısal kaçış (pencere kabı, etiket, seçici, ortak işlev, sayı alanı) **0** çıkar; ham değer kuralı birkaç değer yakalar ama yapısal kaçışı görmez.

## 7. Tasarım

| Adım | Bitti ölçütü | Alet çıktısı |
|---|---|---|
| 1. Ölçüm (a–e) | Tablo dolu, her satırda dosya:satır | `olcum.md` |
| 2. Parça kullanımı testi | Önce kırmızı (bugünkü ihlaller listelenir), temel çizgi `IZIN` olarak kilitlenir, yeşil; `535a604` fixture'ı kırmızı | `bun run test src/test/parca-kullanimi.test.ts` |
| 3. Hook alt ajanı görür | Hook testi: alt ajanda ana oturumun çağrısı yetmez, alt ajanın kendi çağrısı yeter (önce kırmızı) | `bun run test src/test/tasarim-kapisi.test.ts` |
| 4. Brif ve bilet şablonu | "Kullanılacak parçalar ve ortak işlevler" bölümü, prototip brifi dahil | `docs/agents/brif.md`, `docs/agents/issue-tracker.md` |
| 5. Katalog çelişkisi | Taslak ADR, uygulama yok | `docs/decisions/ADR-0049-…` (Önerildi) |
| 6. Commit birimi | Denetim betiği + test (önce kırmızı), `commit-msg` kancası, kural metni, AGENTS.md bağı; bu işin commit'leri denetimden geçer | `bun scripts/commit-birimi.ts aralik main..HEAD` |
| 7. Doğrulama | test, typecheck, lint, docs:check temiz | komut çıktıları logbook'ta |

## 8. Ölçü

- Tahmin yukarıda (§6). Gerçekleşen `olcum.md` "Sonuç"ta.
- Hedef: katalogdaki form/pencere/seçici parçaları ve iki ortak işlev için kaçış **yeni eklenemez** (makine); ölçüm tablosunda "yalnız metin" satır sayısı en az 5 azalır.
- Dış hakem: Vitest (kırmızı→yeşil), gerçek prototip dosyası `535a604` (testin yakalaması gerekir) ve `e7c687c` (temiz olmalı); `code-review` skill'inin bağımsız alt ajanları.

## 9. Önerdiğim kararlar (Fatih'in)

1. **Pencere kabı:** `TaskCompose` `DecisionDialog`'a geçer; `DecisionDialog`'a görev penceresinin ihtiyacı olan geniş biçim eklenir ve başlık satırı portalın küçük başlığına iner. Öneri: evet (ADR-0049 taslağı).
2. **Kancaları repoya bağla:** `git config core.hooksPath scripts/git-hooks` (Fatih'in kopyası) ve `.claude/settings.json`'u git'e almak (yusuta da tasarım kapısını alır). Öneri: kancayı aç; settings.json'u yusuta'ya tek satır haberle al.
3. **Sayı alanı:** `type="number"` yeni kodda yasak (ajan kararı ADR-0047'de); bugünkü 4 alanın değişimi görünüş işi, Fatih'in sırasına.

## 10. Çerçeve dışı

- Bugünkü 4 `type="number"`, 5 elle etiket, 2 ortak işlev kopyasının düzeltilmesi (temel çizgide kilitli; ekran işleriyle kapanır).
- Kişi nesnesinin 6 farklı satırı ve görev kaydının 5 kabı (`docs/istisare/2026-12-09-amac-ve-yol/nesne-yer.md`): kalıp kararıdır, bu iş değil.
- Referans ürün çelişkisi: `docs/istisare/2026-12-09-amac-ve-yol/referans-taslak.md` zaten taslak; burada yalnız ölçüm satırı.
- Worktree temizliği (Neptun `worktree_denetim.py --temizle`): burada salt okuma raporu, silme yok.
