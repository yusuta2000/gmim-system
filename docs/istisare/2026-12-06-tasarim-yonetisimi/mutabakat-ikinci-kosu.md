# DESIGN.md mutabakatı — ikinci, bağımsız koşu

Tarih: 2026-12-07 · Dal: `e3-6-tasarim-duzeni` (uç `c9cd6d2`) · Tür: ölçüm (konfigürasyon denetimi, ilk koşunun yöntemiyle). İlk koşu: [mutabakat.md](mutabakat.md). Bu koşuda DESIGN.md ve kod değişmedi.

## Yöntem

DESIGN.md (646 satır) baştan sona okundu ve 96 kural birimine bölündü: ön bölümde token grubu, gövdede paragraf ya da madde. Aynı kanıtla çürüyen ve birden çok yerde tekrar eden kural tek satırda sayıldı; ilgili bütün DESIGN.md satırları o satırda yazılı. Her birim üç yere karşı yeniden sınıflandı: (1) bugünkü kod (`src/`; kanıt dosya:satır ya da grep), (2) karar kayıtları ADR-0001…0034 (Decision ve Status) ve onaylı spec kararları, (3) DESIGN.md'nin kendi içi. Sınıflar ilk koşudakiyle aynı: **geçerli**, **eski** (sonraki bir karar satırı değiştirdi), **çelişen** (kayıtlı bir kararla çatışıyor), **iç çelişki** (DESIGN.md'nin iki satırı birbirini tutmuyor), **kodda tutmuyor** (kural güncel, uygulama farklı). İlk koşunun tablosu ve "Çözüldü" sütunu hakem alınmadı. 59 renk token'ı betikle `globals.css` ile karşılaştırıldı (0 fark); kalıp uygunluk ve token testleri koşturuldu (`src/test/kalip-uygunlugu.test.ts`, `design-tokens.test.ts`: 20/20 geçti). Tarayıcıda ölçüm yapılmadı; "ölçülmedi" yazan satır yalnız kod okumasıyla kontrol edildi.

## Sayım

| Sınıf | Satır |
|---|---|
| geçerli | 69 |
| eski | 1 |
| çelişen | 4 |
| iç çelişki | 2 (ayrıca #62 ikinci sınıf olarak taşır) |
| kodda tutmuyor | 20 |
| **Toplam** | **96** |

Güncel olmayan (eski + çelişen + iç çelişki): **7**. Kodda tutmayan: **20**. Toplam sorunlu: **27 / 96**.

## Güncel olmayan ve kodda tutmayan satırlar

"Çözüldü" sütunu E3.6 ikinci düzeltme turunda (2026-12-07) eklendi: commit kimliği ya da bırakılma gerekçesi. Kural: kayıtlı karar ve kod aynı yöndeyse DESIGN.md düzelir; DESIGN.md ve karar aynı yöndeyse kod düzelir; ikisi de mümkünse küçük ve geri alınabilir olan.

| # | DESIGN.md | Kural (kısa) | Sınıf | Kanıt | Çözüldü |
|---|---|---|---|---|---|
| 2 | :64–130 | YAML yazı rolleri (satır yüksekliği), `mono` | kodda tutmuyor (küçük) | `figure` 1.2 ister, kod 28/22 = 1.27 (`globals.css:189–190`); `key-value` 1.4 ister, masaüstü 20/15 = 1.33 (`:230–231`); `section-label` ve `label` 1.3 ister, kod 18/13 = 1.38 (`:199–200`, `:400`). `mono` rolünün yardımcısı yok (#25) | `f392ac0`: YAML satır yükseklikleri koda göre (1.27, 1.33, 1.38); `mono` "bugün kullanılmıyor" (#25) |
| 5 | :154–159 | `button-secondary` iç boşluk 0 12px | kodda tutmuyor (küçük) | İkincil düğme varsayılan boyutta `px-3.5` = 14 px (`button.tsx:27`) | `f392ac0`: metin 0 14px |
| 6 | :160–171 | Durum etiketi iç boşluk 2px 6px | kodda tutmuyor (küçük) | `px-2 py-0.5` = 2px 8px (`status.tsx:39`); dosyanın yorumu hâlâ "4px corner" diyor (`status.tsx:28`) | `f392ac0`: metin 2px 8px; `status.tsx` yorumu 8 px köşe |
| 12 | :214, :295, :299 | Liste 768 px ve genişse tek satır 44 px, darsa iki satır (ADR-0031 m3) | kodda tutmuyor | `Row` `@2xl/row` ile geçer: Tailwind v4 `--container-2xl: 42rem` = 672 px (`row.tsx:78`, `:87`; `node_modules/tailwindcss/theme.css:292`). 672–767 px liste tek satır çiziyor. `PointRow` doğru: `--container-list-wide: 48rem` (`globals.css:107`, `point-row.tsx:44`) | `643252c`: `Row` eşiği `--container-list-wide` (768 px) |
| 17 | :226, :642 | Orta noktayla birleştirilmiş meta yok | kodda tutmuyor | Görev penceresi Barem seçicisi `' · '` + puan (`task-compose.tsx:194`) | `7b60d95`: "Tutanak, 2 puan" |
| 19 | :234, :643 | Kişi adları ve iş başlıkları camgöbeği olmaz | kodda tutmuyor | Kayıt geri bağlantısı `text-dept-ink` ve etiketi önceki kaydın adı ("‹ <Kişi>", "‹ <görev>") (`record-container.tsx:119`); DESIGN :532 bu etiketi zorunlu kılar | `8b9e614`: geri bağlantısı `ink` (ADR-0006 m8 ve DESIGN aynı yönde) |
| 20 | :240, :451 | Tablo başı `surface-sunken` + `label` | kodda tutmuyor | Sıra başı zeminsiz, `text-section-label` (`point-row.tsx:54`); barem dökümü `<th>` zeminsiz, `text-section-label` (`person-points.tsx:58`). Kodda tablo başında `bg-surface-sunken` yok (grep) | `f392ac0`: metin koda göre (tablo başı zeminsiz `section-label`); karar kaydı yok, kod iki yerde tutarlı |
| 25 | :263, :281 | Teknik etiketler (Veri Aktarımı sütun adları) `ui-monospace` | kodda tutmuyor | `font-mono` / `monospace` yalnız giriş ekranında (`globals.css:774`); `src/features` içinde eş aralıklı kullanım yok (grep) | `f392ac0`: metin gerçeğe göre: teknik etiket bugün yok, ilk kullanan iş `mono` yardımcısını ekler |
| 27 | :271, :296 | `page-title` yalnız kayıt sayfasının büyük başlığı | iç çelişki | :273 ve :399 kayıt başlığını `focus-title` yapar. Kod :273'ü izler: kayıt başlıkları `text-focus-title` (`record-grid.tsx:59`, `record-missing.tsx:9`). `page-title` yalnız girişte (`portal-client.tsx:167`, `:178`); `PageHeader` onu iki genişlikte de ezer (`page-header.tsx:20`). Kök: ADR-0031 m2 ("büyük başlık yalnız kayıt sayfasında") ile ADR-0017 (kayıt başlığı `focus-title`) | `c0863db` (Fatih onayı 2026-12-07): kayıt büyük başlığı `focus-title`, `page-title` yalnız giriş |
| 32 | :291 | Tarih tek biçim; `24.09.2026` kalkar | kodda tutmuyor | Gözetmen bildirimi ve e-postası `toLocaleDateString('tr-TR')` → "07.12.2026" (`supervision.ts:134`); yurtdışı telafi metni aynı (`absence-compensation.ts:34`) | `0b2598a`: gözetmenlik bildirimi ve e-postası, yurtdışı telafisi, puan düzeltmesi notu liste tarihiyle |
| 36 | :295 | Açık kayıt listede işaretli | kodda tutmuyor | Görevler satırı `current` almıyor (`tasks-screen.tsx:183–192`); Duyurular da (grep `current={` yalnız `people-screen.tsx:98`, `approvals-screen.tsx:303`). Takvim tutuyor (`month-grid.tsx:418`) | `124cba2`: Görevler ve Duyurular satırı `current` (Duyurular odak bağlantısı işaretsiz) |
| 37 | :295 | Ölçüler yalnız token'dan; bileşende sayı yok | kodda tutmuyor | Takvim olay kartı `w-90` = 360 px, `--preview-w` varken (`month-grid.tsx:483`); haftalık program `max-w-180` = `--read-w` kopyası (`weekly-schedule.tsx:45`); görev penceresi `lg:w-[40rem]` (`task-compose.tsx:110`) | `10ddc19`: olay kartı `--preview-w`, program `--read-w`. Görev penceresi `lg:w-[40rem]` bırakıldı: adlı istisna "Görev penceresi kendi kabını çiziyor" (E6) |
| 44 | :302 | Telefonda tek arama alanı + "Filtreler" düğmesi | kodda tutmuyor | Telefonda arama alanı ayrı değil, alttan sayfanın içinde (`tasks-screen.tsx:209–222`); düğmenin adı "Filtrele" (`tasks-screen.tsx:59`, `:287`) | Bırakıldı, Fatih kararı bekliyor: telefonda arama alanını sayfaya almak Görevler ekran işi (E4; ürün temeli A-3 bunu sorun sayıyor). Yalnız adı "Filtreler" yapmak masaüstündeki "Filtrele" ile ikilik açar |
| 46 | :317 | İç içe köşe; ızgara hücresi köşesiz; `full` yalnız avatar/nokta/sayaç | kodda tutmuyor | Görünüm seçici dış 8 px + `p-1`, iç 8 px; kural 12 ister (`segmented-switch.tsx:18`, `:25`). Takvimde bugünün hücresi `rounded-control` (`month-grid.tsx:306`). Görev penceresi anahtarı `rounded-full` ray (`task-compose.tsx:264`) | `75803f6`: görünüm seçici kabı `rounded-panel`, bugün hücresi köşesiz. Görev penceresi anahtarı bırakıldı, Fatih kararı bekliyor: 8 px raylı anahtarda iç köşe 6 px olur, ölçekte yok; seçenek ADR-0013 `full` listesine "anahtar" eklemek |
| 50 | :346 | Toast 400 ms `ease` (Sonner varsayılanı) | kodda tutmuyor | Geçiş `--dur-short` (200 ms) `--ease-out` ile eziliyor (`globals.css:601–604`) | `f392ac0`: metin koda göre (`--dur-short` 200 ms `--ease-out`; `ba8e62a` bilerek ezdi) |
| 56 | :365 | Yükleniyor: etiket kalır, solda dönen ikon, genişlik değişmez | çelişen | Spec 2026-12-01 karar 11: "istek sürerken düğme 'Gönderiliyor'" (`docs/superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md:45`). Kod onu izler: etiket "Gönderiliyor" olur, ikon yok (`action-bar.tsx:74`) | `c0863db` (Fatih onayı 2026-12-07): "Gönderiliyor", dönen ikon yok |
| 62 | :391 | Reddet telefonda alttan sayfa; Kabul sonrası 5 sn "Geri al" | çelişen + iç çelişki | "Geri al" yok: spec 2026-12-01 karar 11 (aynı dosya `:45`, `:655`); kod `task-record.tsx:97`, `inbox-user.tsx:52`. Telefonda Reddet ayrı sayfa (`/tasks/<id>/reddet`, `task-reject-page.tsx:4`); ADR-0029 m5 ve DESIGN :535 onu ekran değiştiren komut sayar | `c0863db` (Fatih onayı 2026-12-07): "Geri al" yok; telefonda Reddet ayrı sayfa (ADR-0029 m5) |
| 63 | :393 | E-posta konusu işi ve zamanı söyler; tek bağlantı "Görevi aç" | kodda tutmuyor | Konu sabit "Gözetmenlik Ataması" (`supervision.ts:149`); gövde sonu "Portal: <adres>" (`email.ts:28`); "Görevi aç" metni kodda yok (grep) | `0b2598a`: konu "Gözetmenlik: <ders>, <gün> <saat>", bağlantı "Görevi aç"; DESIGN örneği tarih biçimine göre (`f392ac0`) |
| 67 | :403 | Gözetmen sayısı "3 atandı · 2 gerekli" | iç çelişki | :226 ve :642 orta noktalı meta dizisini yasaklar. Kod :403'ü izler (`supervisor-count.ts:3`) | `f392ac0`: ADR-0017 m4 ve kod aynı yönde; DESIGN :403 ve Don't satırı tek istisnayı yazar |
| 70 | :424 | Duyurular odağı: başlık 16/600 | kodda tutmuyor | `text-focus-title` = 18/500 (`announcements-screen.tsx:81`) | `f392ac0`: metin `focus-title` 18/500 |
| 72 | :431 | Telefon takviminde gün numarası 16/400 | kodda tutmuyor (küçük) | `text-body` = 16/450 (`month-grid.tsx:258`) | `f392ac0`: metin 16/450 `body` |
| 75 | :455 | Giriş alanı 32/44 px, `control-border`; etiket her zaman görünür | kodda tutmuyor | "Kimin takvimi" seçicisi `border-hairline`, masaüstünde `h-9` = 36 px (`calendar-screen.tsx:92`); Görevler araması görünür etiketsiz, yalnız placeholder + `aria-label` (`tasks-screen.tsx:266–272`) | `773aadd`: seçici `fieldControl`. Arama alanı: `f392ac0` DESIGN tek istisna (büyüteç, `role="search"`, erişilebilir ad; Görevler ve Personel aynı) |
| 76 | :459 | Başarı bildirimi örneği "Onaylandı. Geri al" | çelişen (küçük) | Spec 2026-12-01 karar 11 "Geri al" yok; Onaylar'da yok (`approvals-screen.tsx:40`). (Do :632 "mümkünse" dediği için o satır geçerli) | `c0863db` (Fatih onayı 2026-12-07): örnek "Onaylandı."; Do satırı "Geri al bugün yok" |
| 82 | :519 | Peek ≥ 1024 px'te listenin üstüne biner | çelişen (küçük) | ADR-0029 m9: Görevler ve Duyurular kaydı "listenin yanında açar". Kod DESIGN'ı izler: panel sabit, sağda, listenin üstünde (`globals.css:645–650`, `record-container.tsx:212`). Düzeltilecek olan ADR metni | `c0863db` (Fatih onayı 2026-12-07): DESIGN gerçeği yazıyordu; ADR-0029 madde 9'a düzeltme notu |
| 86 | :544–550 | Açık kayıt `acik=` ile taşınır; ekran seçimi listesi | kodda tutmuyor (eksik) | Görevler'de açılan görev `acik=` değil kendi yolunda (`/tasks/<id>`, liste süzgeçleriyle) (`record-opening.ts:76–80`, test `record-opening.test.ts:96`); DESIGN'ın iki katman listesinde Görevler yok | `f392ac0`: adres kuralında ve katalog Peek satırında adlı istisna, bitiş işi E4; kod değişmedi |
| 89 | :583, :602 | Hesap: "Tam sayfa kayıt" (`RecordContainer mode="page"`) ve "Kayıt başı" (`BackLink` …) | kodda tutmuyor | Hesap `PageHeader` + yerel `BackLink` kullanır, `RecordContainer` yok (`account-screen.tsx:38–39`, `:91–115`). Manifesto `/account`'a dosya vermediği için kalıp testi bunu yakalamıyor (`kalip-manifestosu.ts`, `EKRANLAR` son satır) | `f392ac0`: katalog (Hesap → Sayfa başı) ve manifesto (`/account` → `sayfa-basi`, dosyasıyla); kalıp testi Hesap'ı görür |
| 93 | :630 | Her ekranı 390 ve 1440 px'te, iki rolle değerlendir (ADR-0006) | eski | ADR-0034 m1: 1440, 1280 ve 390 px; Ar.Gör ve Temsilci. ADR-0034'ün Etki tablosu DESIGN.md için "yok" diyor; bu satırı atlamış | `f392ac0`: Do satırı ADR-0034 m1 (1440, 1280, 390; Ar.Gör ve Temsilci) |

Geçerli satırlardan not düşülenler (sınıfı değiştirmez): `--radius: 0.625rem` kalıntısı, kullanımı 0 (`globals.css:210`); `globals.css:659` yorumu artık var olmayan "global near-zero rule"dan söz ediyor; :463 ikon listesinde Personel (`Users`) eksik; kontrast değerleri (:243) yeniden hesaplanmadı; "en fazla 5 yazı boyutu", "en fazla iki etiket kutusu" ölçülmedi.

## İlk koşuyla karşılaştırma

| | İlk koşu (2026-12-06, `3283f5b`) | İkinci koşu (2026-12-07, `c9cd6d2`) |
|---|---|---|
| Birim | 100 (DESIGN.md 509 satır) | 96 (DESIGN.md 646 satır; aynı kanıtlı tekrarlar birleşik) |
| Güncel olmayan (eski + çelişen + iç çelişki) | 32 | 7 |
| Kodda tutmuyor | 13 | 20 |
| Toplam sorunlu | 45 | 27 |

Belge tarafı belirgin biçimde düzeldi: ilk koşunun 21 "eski" satırı, ADR-0029/0031 metne işlendiği için bugün yok; kalan tek "eski" satır ilk koşudan sonra gelen ADR-0034'ten. Kodda tutmayan satır sayısı arttı, ama artışın çoğu yeni sapma değil: aşağıdaki ölçüm hataları ilk koşuda da kodda vardı.

## İlk koşunun ölçüm hatası olduğunu düşündüğüm satırlar

İlk koşunun ölçtüğü commit (`3283f5b`) üzerinde `git show` ile doğrulandı; sapmaların hepsi o gün de koddaydı ve DESIGN.md metni aynıydı.

| İlk koşu # (sınıfı) | Bugün # | Ne kaçtı | O günkü kanıt |
|---|---|---|---|
| #84 (geçerli) | 20 | Tablo başında `surface-sunken` yok | `point-row.tsx:53` |
| #85 (geçerli) | 75 | Takvim seçicisi `border-hairline`, 36 px | `calendar-screen.tsx:82` |
| #47 (geçerli) | 46 | İç içe köşe kuralı ve köşeli bugün hücresi | `segmented-switch.tsx:18`, `month-grid.tsx:306` |
| #50 (geçerli) | 50 | Toast süresi 200 ms | `globals.css:597` |
| #55 (geçerli, ölçülmedi) | 56 | "Gönderiliyor" etiketi; spec karar 11 ile çatışma | `action-bar.tsx:74` |
| #63 (geçerli) | 62, 63 | "Geri al" (spec karar 11), e-posta konusu, telefonda Reddet | `supervision.ts:149` |
| #68 (geçerli) | 67 | "3 atandı · 2 gerekli" ile orta nokta yasağı | DESIGN.md (o gün) :396 ve :219 |
| #74 (eski) | 70 | Duyurular odağı 18/500 (eski sınıfının yanında kodda tutmuyor da) | `announcements-screen.tsx:82` |
| #2 (kodda tutmuyor, yalnız `body`) | 2 | `figure`, `key-value`, `section-label`, `label` satır yükseklikleri de tutmuyor; "metin: b7d4431" bunları düzeltmedi | `globals.css:182`, `:192` |
| #22 (kodda tutmuyor; çözüm "metin") | 25 | Metin "sistem eş aralıklı yüzü" diye düzeltildi, ama teknik etiketlerde hiç eş aralıklı yüz kullanılmıyor | grep, `src/features` |
| #28 (5 boyut ve tarih ölçülmedi) | 32 | `24.09.2026` biçimi bildirim ve e-postada | `supervision.ts` (`toLocaleDateString('tr-TR')`) |
| — (satır yok) | 17, 19 | Görev penceresinde orta nokta; geri bağlantısında camgöbeği ad | `task-compose.tsx`, `record-container.tsx` (ikisi de grep ile o gün var) |
| #30 ve #79 (çözüldü sayıldı) | 12 | ADR-0031 m3'ün kod tarafı yarım: `PointRow` 768 px'e geçti, `Row` hâlâ 672 px'te | `row.tsx` `@2xl/row` (o gün de) |
| #46 (kodda tutmuyor) | — | Sınıf hatası: kod hafif gölgeyi zaten taşıyordu, eskiyen DESIGN.md metniydi (ADR-0031 "Alternatives": "kod zaten böyle") | — |

Ortak kök: ilk koşu kod ölçümlerini envanterden aldı ve yeniden ölçmedi (ilk koşu "Dışarıda kalan"); envanterin kapsamadığı kurallar (tablo başı, giriş alanı, köşe iç içeliği, toast, e-posta) bu yüzden "geçerli" göründü.

## Dışarıda kalan

- Tarayıcı ölçümü yok: boşluklar (:300), "en fazla 5 boyut", "en fazla iki etiket kutusu", hover gecikmesi zinciri (:348) yalnız kod okumasıyla kontrol edildi. Üst seçenek: envanter betiğine bu dört kural için ölçüm (~30–45 dk, dev sunucusu ister).
- `docs/design/urun-temeli/*` ve `PRODUCT.md` karşısında yeniden denetim yapılmadı; karar kaynağı olarak yalnız ADR'ler ve spec karar 11 kullanıldı.
- Önizleme API'lerinin rol süzmesi (:483–490) kodda yeniden okunmadı; ADR-0002 metniyle karşılaştırıldı.
- Düzeltme önerisi yazılmadı; bu iş ölçümdür. #27, #56, #62, #76 ve #82 için karar gerekir (hangi kayıt geçerli); diğerleri kod ya da metin işidir.
- `ambition` skill'i çağrılmadı: alt ajan Fatih'le ön mutabakat kuramıyor; yöntem ilk koşudan alındı.
