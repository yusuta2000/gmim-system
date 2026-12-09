# Ajan çalışma sistemi: ölçüm (önce / sonra)

Soru: bir ajan ekran işi yaptığında var olan parçayı, ortak işlevi, doğru kalıbı ve doğru skill'i kullanmaya **zorlanıyor** mu, yoksa yalnız yazılı kurala mı bırakılıyor? "Önce" = `ee91816` (main, 2026-12-09); "sonra" = `ajan-sistemi-denetimi-fe00e2` dalının ucu. Sözleşme: [sozlesme.md](sozlesme.md).

Üç taşıyıcı ayrı sayılır: **metin** (DESIGN.md, AGENTS.md, ADR), **makine** (`bun run test`'teki test, hook), **brif** (ajana giden şablon parçayı adıyla veriyor mu).

## Sonuç

- Katalog ve ortak işlev kurallarının **28** satırından makine denetimi olmayan ("yalnız metin") **19 → 12**. Pencere, görev penceresi, `Field`, iki ortak işlev, tarih biçimi ve sayı alanı makineye bağlandı.
- Ana kodda yeni kuralların bulduğu sapma: **19** (tahmin 8–15; fazlası tarih biçimi kopyaları). Hepsi `IZIN`'de, yalnız küçülür.
- Görev penceresi prototipi: eski test 3. turun yapısal kaçışlarından **0**'ını görüyordu; yeni test **6**'sını (5 tür) görüyor; 4. tur **0** (doğru), 5. tur (`8e7c7df`, Radix penceresine dönüş) **1**.
- **En büyük açık makine değil, koşma:** eski kalıp testi prototip dalını zaten kırmızı yapıyordu (3. tur 17, 4. tur 7, 5. tur 9 ham değer; 5. tur worktree'sinde `bunx vitest run src/test/kalip-uygunlugu.test.ts` kırmızı). Kimse koşmadı: prototip brifi `brif.md` şablonundan yazılmıyordu ve şablonun "bitirmeden `bun run test`" satırı prototipi kapsamıyordu. Düzeltme: şablon prototipi de kapsıyor (madde 8).
- Hipotez tutmadı (öğrenilen): "kurala uydu ama yanlış göründü" (4. tur) makine açığı değil, **katalog açığı**: `DecisionDialog`'un yalnız küçük karar biçimi var. Bunu test çözemez; karar Fatih'te (ADR-0049 taslağı).

## (a) Katalog satırı → makine denetimi

"Kullanım" = ekran kodu parçayı kullanıyor mu ya da yerine kopya yazıyor mu denetleniyor. "Kip" = parçanın biçim listesi denetleniyor. "Var" = yalnız parçanın dosyası var mı.

| Kural (katalog kimliği / parça) | Önce | Sonra | Denetim |
|---|---|---|---|
| `kuyruk-bolmesi` `QueueLayout` | kullanım | kullanım | `kalip-uygunlugu` imza + açılış; `envanter-sayim` (tarayıcı, elle) |
| `peek` `RecordContainer panel` | kip + açılış tablosu | aynı | `kalip-uygunlugu` |
| `tam-sayfa-kayit` | kip + açılış tablosu | aynı | `kalip-uygunlugu` |
| `kayit-yigini` | kip | aynı | `kalip-uygunlugu` (yığın kipi) |
| `liste-satiri` `Row` | metin | metin | — |
| `sira-satiri` `PointRow` | metin | metin | — |
| `uzerine-gelme-ve-secili` | tarayıcı ölçümü | aynı | `envanter-sayim` (elle koşulur) |
| `bagli-ad` `EntityLink` | kullanım | aynı | `gezinme-kurali` (düz yönlendirme yasak) |
| `sayfa-basi` `PageHeader` | kısmen (yalnız Hesap) | aynı | `kalip-uygunlugu` imza |
| `kayit-basi` | metin | metin | — |
| `bolum-basi` `SectionLabel` | metin | metin | — |
| `odak-karti` `FocusCard` | metin | metin | — |
| `pencere` `DecisionDialog` | **metin** | **kullanım** | `parca-kullanimi` `pencere-kabi` |
| `gorev-penceresi` `TaskCompose` + `PropertySelect` | **metin** | **kullanım** | `parca-kullanimi` `secici`, `sayi-alani` |
| `alttan-sayfa` | kip | kip + kullanım | `kalip-uygunlugu` (sheet); `pencere-kabi` drawer'ı da görür |
| `onizleme-karti` `HoverPreview` | metin | metin | — |
| `olay-karti` | tarayıcı ölçümü | aynı | `envanter-sayim` |
| `kisi-gun-cizelgesi` `RosterGrid` | metin | metin | — |
| `acilir-menu` `Menu` | metin | metin | — |
| `bos-durum` `EmptyLine` | metin | metin | — |
| `bulunamadi` `RecordMissing` | metin | metin | — |
| `iskelet-ve-hata` | metin | metin | — |
| `durum` `Status` | metin | metin | — |
| Gövde parçası `Field` | **metin** | **kullanım** | `parca-kullanimi` `form-etiketi` |
| Ortak işlev `normalizeTr` | **metin** (yok) | **kullanım** | `normalizeTr-kopyasi` |
| Ortak işlev `isExamRelated` | **metin** (yok) | **kullanım** | `isExamRelated-kopyasi` |
| Biçimler `src/lib/format.ts` | **metin** (brif cümlesi) | **kullanım** | `tarih-bicimi` |
| Sayı alanı (`type="number"` yok) | **kural yok** | **kullanım** | `sayi-alani`, ADR-0047 m3 |
| Ham değer (piksel, renk, yazı) | kullanım | aynı | `kalip-uygunlugu` `hamDegerler` |

Yalnız metin: önce 19 (14 katalog satırı + 5 ortak kural), sonra 12. Kalan 12'nin çoğu (`Row`, `SectionLabel`, `EmptyLine` …) kopya imzası belirsiz parçalar; bir sonraki kaçış onları gösterirse aynı yöntemle eklenir (çerçeve dışı).

## (b) Koddaki sapmalar

`src/` altında, test dosyaları ve parçanın kendi evi hariç; komut `bunx vitest run src/test/parca-kullanimi.test.ts` (IZIN boşken kırmızı çıktısı).

| Kural | Ana kod (ee91816) | 3. tur `535a604` | 4. tur `e7c687c` | 5. tur `8e7c7df` |
|---|---|---|---|---|
| Pencere kabı (`DecisionDialog` dışı) | 2 (`task-compose`, `notification-panel`) | 1 | 0 | 1 |
| Form etiketi (`Field` dışı) | 5 dosya | 1 | 0 | 0 |
| Kendi seçicisi (`PropertySelect` dışı) | 0 | 1 | 0 | 0 |
| `type="number"` | 4 | 2 | 0 | 0 |
| `normalizeTr` kopyası | 1 (`period-tasks.ts`) | 0 | 0 | 0 |
| `isExamRelated` kopyası | 1 (`notification-link.ts`) | 1 | 0 | 0 |
| Tarih biçimi / İstanbul günü kopyası | 6 (5 dosya) | 0 | 0 | 0 |
| **Yapısal toplam (yeni test)** | **19** | **6** | **0** | **1** |
| Ham değer (eski test) | 17 (IZIN) | 17 | 7 | 9 |

## (c) Brif şablonları

| Şablon | Önce | Sonra |
|---|---|---|
| `docs/agents/brif.md` (Claude alt ajanı) | Kalıp satırı kalıbın parçasını adıyla ister (`QueueLayout`, `RecordContainer`); `Field`, `DecisionDialog`, `PropertySelect` ve ortak işlev yok. Prototip için şablon yok; "bitirmeden `bun run test`" prototipi kapsamıyor | "Parçalar ve ortak işlevler" satırı; liste testin `KURALLAR`'ı; prototip de şablondan, test prototipte de koşar; commit birimi |
| `docs/runbooks/t3-gemini-kosusu.md` alt ajan brifi (Neon, Hydrogen) | "Var olan parçayı kullan (ADR-0033)": ad yok | biletin Kalıp satırındaki parçalar ve ortak işlevler adıyla ve dosyasıyla; kopya testi düşürür |
| `docs/agents/issue-tracker.md` bilet şablonu | Kalıp satırı parçaları adıyla; form/pencere/seçici ve ortak işlev yok | form alanı, pencere, seçici ve ortak işlevler satırda |

Kanıt bu şablonların gücüne: 4. tur brif parçaları adıyla verdi, yapısal sapma 0.

## (d) Katalogdaki iç çelişkiler

1. **Pencere:** `pencere` satırı "form pencereleri → `DecisionDialog`"; `gorev-penceresi` satırı `TaskCompose`; adlı istisna "Görev penceresi kendi kabını çiziyor". `DecisionDialog` başlığı `text-focus-title`, 30rem (`decision-dialog.tsx:83-87`); `TaskCompose` `text-meta`, 40rem. Ajan hangi satıra uyarsa uysun yanlış görünüyor (4. tur büyük başlık; 5. tur Radix'e dönüş). Karar: [ADR-0049 taslağı](../../decisions/ADR-0049-pencere-kabi-tek-parca.md), Fatih'in.
2. **`Field` kalıp değil:** katalogda yalnız bir cümlede ("Kayıt gövdesinin parçaları"), kimliği ve manifesto satırı yok; ajan "form alanı" niyetini tabloda bulamıyor. Şimdilik test ve brif adıyla veriyor; satır olması katalog kararı (çerçeve dışı).
3. **Düz seçici yok:** "Kimin takvimi" yerel `<select>` kullanıyor (`calendar-screen.tsx`); katalogda arama kutusuz seçici yok (Hydrogen'in eksik listesi). `IZIN`'de.
4. **Referans ürün:** PRODUCT.md:80 ve DESIGN.md "tek referans Linear, Peek" ile AGENTS.md ve ADR-0029/0042 ayrışıyor; ana kopyada taslak `docs/istisare/2026-12-09-amac-ve-yol/referans-taslak.md` (bu işte tekrar yazılmadı).

## (e) Skill çağrısının kanıtı

| Ölçen | Neyi ölçer | Kaçırdığı | Sonra |
|---|---|---|---|
| `scripts/olcum/skill-kaniti/` (`docs/runbooks/skill-kaniti.md`) | biletin "Skill sırası" ↔ alt ajan kaydındaki `Skill` çağrıları; eksik/fazla | bilet yolu istemde yoksa kayıt eşleşmez: **prototip işi ölçülmez**; ana oturum işi "kayıt yok"; sıra denetlenmez; Gemini kaydı elle | değişmedi; prototip brifi artık şablondan, ama bilet yolu taşımadığı için ölçüm dışı kalır (çerçeve dışı: istemde iş kimliği) |
| `.claude/hooks/tasarim-kapisi.sh` | ekran dosyasına yazmadan önce `impeccable` çağrısı | alt ajanda ana oturumun kaydına bakıyordu (Claude Code alt ajanda `transcript_path` = ana oturum, yalnız `agent_id` eklenir); hook ve `settings.json` git dışı (`.gitignore:57`): yusuta'da yok, testi yok; Bash denetimi metinde `.tsx` yolu geçen her yazmayı ekran yazması sayar (bu oturumda `.ts` test dosyasını yazan komut reddedildi) | alt ajanın kendi kaydına bakar, test `src/test/tasarim-kapisi.test.ts` (kırmızı → yeşil); hook git'te; `settings.json` ve Bash yanlış pozitifi açık |

## Commit birimi (ek ölçü)

`bun scripts/commit-birimi.ts aralik --since=2026-11-26` (730 birleşim dışı commit): 16 RED (11 kod + logbook/durum, 5 başlık biçimi), 61 commit 400 satırı aşan kod değişikliği. Değişiklik listesi (`changelog.ts`) kayıt sayılsaydı 22 commit daha reddedilirdi; listeyi değişiklikle birlikte geri alınan belge saymak bu yüzden seçildi (ADR-0048 madde 2).
