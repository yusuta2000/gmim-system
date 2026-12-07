# E4 Görevler: liste ve kayıt sayfası — ajan sözleşmesi (ambition Adım 2)

**Durum: beklemede.** Fatih (2026-12-07): E5 E4'ün önüne alındı. Grilling'in 1. turu (Q1–Q7, aşağıda §9) soruldu, cevaplanmadı; E4 sırası gelince buradan sürer. Q1 (Gemini kanıt düzeni) ve Q2 (E3.7 birleşmesini beklemek) E5 için de geçerlidir.

Tarih: 2026-12-07 · Ana oturum (Claude) · Tür: istişare (derinlik), ardından grilling ve spec. Uygulayıcı: Gemini (Antigravity), aynı repo.

**Sonuç satırı.** Hizmet ettiği sonuç: Ar.Gör kendi görevini telefonda dokunmadan arayıp bulur (A3), yönetici süzülmüş görevleri tek tek gezer; Görevler ekranı DESIGN.md kalıp kataloğuna adlı istisnasız uyar. Ölçü: A3 telefonda 3 → 0 dokunuş; Peek kullanan ekran 2 → 0 (Görevler, Duyurular); E4 kapanışında düzeltme tekrar oranı %72 → < %30 (kabul < %40). Bu çıktıyla verilecek karar: E4 spec'i ve biletleri Gemini'ye hangi kapılarla verilir.

## 1. İstenen ve önerim

İstenen: E4'ü Fatih'le kararlaştırmak (grilling), sonra Gemini'ye uygulatmak.

Ekran listesi satırı zaten dar: Peek kalkar, kayıt tam sayfa, "3 / 25", telefonda arama üstte, açılış ADR-0029'dan. Yerleşim kararlarının çoğu verilmiş (ADR-0029 madde 2, 3, 9; DESIGN.md katalog `tam-sayfa-kayit`, adlı istisna "Telefonda arama filtre panelinde"). Kayıtlı kural yönü belirliyorsa sorulmaz.

Alanın en iyisinin burada ayrıca yapacağı iki şey:
- **Uygulayıcı değişikliğini işin bir değişkeni saymak.** E4, E3.6 düzeninin ölçüldüğü iştir (düzeltme defteri, "E4 kapanışı"; A–D kümelerinin doğrulama yeri). Uygulayıcı Claude'dan Gemini'ye geçerse iki ölçü kırılır: (1) skill kanıtı Claude alt ajan kaydını okur (`docs/runbooks/skill-kaniti.md`), Gemini'nin kaydını okuyamaz → D kümesi ölçülemez; (2) tekrar oranı düşer ya da yükselirse düzenin mi uygulayıcının mı etkisi olduğu ayrılamaz. Önerim: kırılan ölçüyü yerine koymak, saklamamak.
- **Gemini'nin bilinen zayıfına (Fatih: kelime seçimi) karşı metni kilitlemek.** Kullanıcıya görünen her yeni ya da değişen metin spec'te harfiyen yazılır; Gemini metin üretmez. Değişiklik günlüğü kaydını ana oturum yazar.

## 2. Tür

**Derinlik.** İş tanımlı, çıta belli; iyi yapılması ve ölçülmesi gerekir. Yükseklik yok: insanı süreçten çıkaracak kalıcı akış bu iş değil. Menzil küçük: yazılım dışı alan aleti gerekmez; tek menzil öğesi uygulayıcı değişikliğinin ölçüye etkisini ayırmak (deney tasarımı: karıştırıcı değişkeni kayda geçirmek).

## 3. Çıta

- **Linear issue sayfası** (bildiğim): görünümden açılan kayıt tam sayfa; başta "‹ görünüm adı", sağ üstte "3 / 25" ve ↑/↓ okları; J/K ile önceki/sonraki; Esc görünüme döner, süzgeç, kaydırma ve seçili satır yerinde.
- **GitHub Issues telefon** (bildiğim): arama alanı liste başında her zaman görünür; süzgeçler ayrı düğmede.
- Aştığımız yer: (1) "3 / 25" sayfalı listede de sürer (bizde liste sayfalı, `pageSize` 20, `src/features/tasks/schemas.ts:9`; sayfa sınırında sonraki sayfa çekilir, sayaç toplamı gösterir); (2) kayıttan açılan kişi/sınav aynı kapta yığılır ve "3 / 25" yığının dibine döner (ADR-0029 madde 3); (3) her geçiş gezinme yürüyüşünde ölçülür.

## 4. Ekip ve gerilim

- **Ürün:** Duyurular da aynı işte tam sayfaya geçmeli; yoksa Peek tek ekran için yaşar ve katalogda istisna kalır.
- **Bakım:** Duyuru ADR-0029 madde 1'de açık istisna (kendi adresinde açılır, tek kayıt ucu yok). Duyuruyu E4'e almak iş büyütür. Gerilim: Peek'i bütünüyle silmek mi, yalnız Görevler'den kaldırmak mı.
- **Ölçüm:** Uygulayıcı değişince E4 kapanış ölçümü karışır. Ürün "hızlı bitsin" der; ölçüm "kırılan kapıyı yerine koy" der.
- **Hasımın sorusu — "E4 başarısız oldu, neden?"** (a) Gemini E3.7 dalı birleşmeden main'de çalıştı; envanter ve kalıp manifestosu testleri çakıştı. (b) Gemini metni kendi seçti; Fatih düzeltmeleri yeniden metin kümesine düştü. (c) Tasarım skill'leri Gemini'ye görünmüyordu (aşağıda §5), kanıt kapısı boş geçti. (d) `besideOwn` dalı çağıranı kalmadan kaldı ya da kalmasına rağmen silindi.

## 5. Ham madde ve yoklamalar

- E3.7 durumu: `codex/e3-7-sorvey` dalı main'den 28 commit ileride, birleşmedi; 04 devir provası ve 06 son kabul açık (`git log main..codex/e3-7-sorvey`; dal logbook'u). E3.7 spec satır 89: "Prova geçmeden E4 spec'inin yazımı açılmaz."
- Sörvey girdisi (daldaki `olcum.md` "E4 Görevler"): 96 ölçüm, 0 otomatik bulgu, E4'e ayrılan görsel bulgu yok. Devir provası örneği `gorevler-secili-satir`.
- E4 gezinme girdisi (E3.5-15): yan panelde başka görev seçilince geçmiş büyümez (`useRecordLink` `besideOwn`, `src/components/entity/record-navigation-context.tsx`); E4'te aynı test yeni davranışı sınar, dal yalnız çağıranı kalmayınca kalkar.
- Telefonda arama bugün "Filtrele" alttan panelinde (`src/features/tasks/components/tasks-screen.tsx:207`); masaüstünde görünüm satırında, Enter ile (`:259`). DESIGN.md satır 303 ve 577 adlı istisna, bitiş işi E4.
- Gemini'nin skill görünürlüğü: `.agents/skills/` (yerel, `.git/info/exclude`) 15 bağlantı içeriyor: better-*, break-ui, animate, improve-ui, review-animations ve birkaç tane daha. **Yok:** `impeccable`, `hallmark`, `ui-sdk`, `tdd`, `code-review`, `vercel-react-best-practices`, `vercel-composition-patterns`, `modern-web-guidance`, `diagnosing-bugs`. Antigravity'nin `.agents/skills` okuduğu (bildiğim; bağlantıların varlığı bunu destekliyor, belgeden doğrulanmadı).
- Skill kanıtı aracı yalnız `~/.claude/projects/.../subagents/*.jsonl` okur (`docs/runbooks/skill-kaniti.md`).

## 6. Yeni bilgi hipotezi

Tahmin: Gemini'nin kod düzeltmeleri azdır, metin ve tasarım düzeltmeleri çoğunluktadır; metin spec'te kilitlenirse E4 kapanışında Fatih düzeltmelerinin %50'den fazlası tasarım/yerleşim kümesine düşer, metin kümesine düşen < 2. Yanlışsa (metin düzeltmesi yine çoksa) kilit yetmiyor demektir: Gemini kilitli metni de değiştiriyordur → metin testi gerekir.

## 7. Tasarım

1. **Grilling (bu oturum).** Açık sorular aşağıda; her biri öneriyle, bir tur. Bitti: her soruya Fatih'in cevabı bu dosyada; yeni karar ADR'ye.
2. **Spec.** Fatih `/to-spec`'i bu oturumda çağırır (to-spec soru sormaz, yalnız bu konuşmayı derler). Spec, E3.7 devir provası geçince yazılır. Bitti: `docs/specs/2026-12-07-e4-gorevler.md`, her kullanıcı metni harfiyen, her bilette "Skill sırası", 390 px kanıtı, gezinme yürüyüşü satırları.
3. **Biletler.** `/to-tickets` → `.scratch/e4-gorevler/issues/`. Her bilet Gemini için kendi kendine yeter: dosya yolları, kabul testleri, kilitli metin, yasaklar.
4. **Gemini brifi.** `docs/agents/brif.md` kalıbında; "Skill sırası"nda skill'ler SKILL.md yoluyla (Gemini Skill aracı yok, dosyayı okuyup uygular).
5. **Uygulama (Gemini).** E3.7 main'e birleştikten sonra, kendi dalında; her bilet ayrı commit; push yok.
6. **Kapı (Claude, ana oturum).** `code-review` (iki eksen), `hallmark` denetimi, `better-writing` ile metin karşılaştırması, kanıt kapısı (kalıp testi, envanter, 390 px), gezinme yürüyüşü, değişiklik günlüğü. Bitti: hepsi yeşil, Fatih'in gözü.
7. **Kapanış ölçümü.** Düzeltme defteri "E4 kapanışı": iki okur, uyum ve kappa; uygulayıcı satırı "Gemini".

## 8. Ölçü

- Tahmin (önceden): A3 3 → 0; Peek kullanan ekran Görevler'de 0 (Duyurular kararına bağlı); E4 tekrar oranı %35 (hedef < %30, kabul < %40), metin kümesine düşen düzeltme ≤ 1.
- Hedef çıtanın ötesinde: "3 / 25" sayfa sınırında kesintisiz ve yığından dönüşte sayaç doğru.
- Dış hakem: kalıp uygunluk testi ve envanter (makine), gezinme yürüyüşü (makine), Claude ana oturum incelemesi (işi yapmayan okur), Fatih'in düzeltmeleri.

## 9. Önerdiğim kararlar (Fatih'in)

1. **Gemini'nin kanıt düzeni.** Öneri: Gemini uygular; kullanıcı metni spec'te kilitli; skill kanıtı yerine bilet notuna "okunan SKILL.md ve uyguladığı adım" yazar, Claude ana oturumda `code-review` + `hallmark` + `better-writing` kapısı çalıştırır; düzeltme defterinde E4 ölçümüne "uygulayıcı Gemini" notu düşülür. `.agents/skills/`'e eksik 9 skill bağlantısı eklenir (yerel, git dışı, geri alınır).
2. **Sıra.** Öneri: grilling bugün; spec E3.7 devir provasından sonra; Gemini uygulaması E3.7 main'e birleşince.

Grilling soruları (birer tur, öneriyle):

| # | Soru | Öneri |
|---|---|---|
| Q1 | Duyurular da E4'te Peek'ten tam sayfaya geçsin mi? | Evet; katalog zaten "Görevler ve Duyurular (E4'ten sonra)" diyor. Duyuru zaten kendi adresinde; iş Peek'i kaldırmak ve "3 / 25" eklemek |
| Q2 | "3 / 25" ve önceki/sonraki nerede, hangi tuşlarla? | Kayıt başında sağda "3 / 25" ve iki ok; klavyede J/K ve ↑/↓ (Linear); telefonda yalnız oklar |
| Q3 | Görev kaydına "puan ne zaman sayılır" satırı (temsilci görüşmesi: "Kabul ettiği zaman mı 3 puanını alacak?") E4'e girsin mi? | Evet; kayıt E4'ün yüzeyi, şema istemez, tek satır metin |
| Q4 | Telefonda arama yazdıkça mı süzsün, "Ara" ile mi? | Yazdıkça, kısa beklemeyle; masaüstü Enter ile kalır mı yoksa o da yazdıkça mı — öneri: ikisi de yazdıkça (tek davranış) |
| Q5 | Masaüstünde tam sayfa kayıtta listeye dönüş tek yol mu (‹ Görevler, Esc), yoksa dar bir liste kenarı kalsın mı? | Tek yol; ADR-0029 tam sayfa diyor, kenar Peek'in geri dönüşü olur |

## 10. Çerçeve dışı

- Temsilcinin kendi bildirdiği kendi görevini onaylaması (CURRENT açık kural).
- E5 Takvim E4'ün önüne alındı (Fatih, 2026-12-07; ekran listesi §5).
- Görev penceresindeki tarih seçici ve süre listesi: E6.
- Temsilcinin Gelen kutusunu bilmemesi: E7.
