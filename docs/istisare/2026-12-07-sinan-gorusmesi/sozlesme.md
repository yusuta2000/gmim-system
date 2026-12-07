# Temsilci görüşmesi (2026-12-07): istek ve hataların ayıklanması — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-07 · Ana oturum · Tür: istişare (derinlik: ayıklama ve eşleştirme)

Kaynak: Fatih ile GMİM Ar.Gör temsilcisinin çevrim içi görüşmesi; ses kaydının dökümü ve otomatik özeti sohbette paylaşıldı (repoya konmadı). Özet birkaç yerde dökümle çelişiyor; aşağıdaki maddeler dökümden alındı.

**Sonuç satırı.** Hizmet ettiği sonuç: portalı her gün kullanan tek yöneticinin (temsilci) işini kâğıt deftere ve Fatih'e sormadan bitirmesi. Ölçü: maddelerin her birinin bir iş satırına (mevcut ya da yeni) bağlı olması; hata maddelerinde yeniden üretim. Bu çıktıyla verilecek karar: hangi küme önce açılacak.

## 1. İstenen ve önerim

İstenen (örtük): görüşmeden çıkanları kaybetmemek ve sıraya koymak.

Alanın en iyisinin ayrıca yapacağı (destek ekibinin "triage"ı): her maddeyi **hata / istek / bilgi-alışkanlık / politika** diye ayırmak, mevcut iş listesiyle çift kaydı önlemek, hata maddelerini kodda ya da veride yeniden üretmeden "düzeltilecek" dememek. Özetin "takvim kilitlenince geçen dönem dersleri taşındı" gibi yorumları hipotezdir, olgu değil.

Önerim: maddeleri aşağıdaki tabloda tek tek yere bağla; yeni iş olarak yalnız üç küme aç (A hata kümesi, B tam ad, C Kendime Notlar). Gerisi mevcut işlere not düşülür.

## 2. Madde tablosu

| # | Madde (dökümden) | Tür | Kodda/kayıtta bulunan | Yeri |
|---|---|---|---|---|
| 1 | **Fizik 1 sınavı takvimde 5 ayrı kayıt** (temsilci tek girdiğini söylüyor; "program/takvim değişikliğinden sonra böyle oldu"). Kimya doğru. 5. kayıt hücreye sığmıyor | Hata (veri ya da gerileme) | Yeniden üretilmedi. Hipotez: aynı ders için birden çok `Exam` satırı (her gözetmene ayrı sınav) — production verisinde salt okuma sorgusu gerekir | **A** (önce teşhis) |
| 2 | Sınav kaydında kişiyi çıkarma/görevi silme takvimden yapılamadı; kişi kaydı → üç nokta → "Görevi sil" ile yapıldı. Fatih: "takvimden silebileceksin" | Hata/istek | Sınav kaydında gözetmen çıkarma ve "Sınavı sil" var (Kimya'da gösterildi); Fizik'te kayıt bozuk olduğu için çıkmadı → büyük ihtimal 1'in sonucu | **A** (1 ile birlikte) |
| 3 | Haftalık programdan girilen ders takvim kartından silinemiyor | İstek | Silme ucu var (`src/app/api/weekly-schedule/route.ts:91`), arayüzde yalnız program listesinde (`src/features/calendar/components/weekly-schedule.tsx:30`); takvim kartında yok | **A** (küçük) |
| 4 | Takvimden program eklerken saat alanı hatası ("saat eklemesi … başka bir bug") | Hata | Dökümden ne olduğu net değil | **A** — Fatih'ten tek cümle gerekir |
| 5 | Temsilcinin başkası adına "Kayıt bildir"i Onaylar'a düşüyor; kendisi onaylamak zorunda | **Karar verilmiş, uygulanmamış** (ilk turda yanlışlıkla "karar bekliyor" yazıldı) | Kural: nesne haritası Q3–Q4, Fatih 2026-12-04 kabul (`docs/design/urun-temeli/nesne-haritasi.md` §4 ve §7): Temsilci telefondaki kabulü ya da geri çevirmeyi doğrudan kaydeder. Uygulama sırası ekran listesinde Ş2'ye bağlanmış; oysa "kabul etti" kaydı şema istemez, yalnız geri çevirme nedeni ister. CURRENT'teki "kural kararı bekliyor" satırı **başka** bir konu: temsilcinin kendi bildirdiği kendi görevini onaylaması | Yeni bilet: Q3 kabul kaydı şemasız (Ş2'den ayrılır) |
| 6 | "Görev ata" kişi kabul edene kadar "yanıt bekliyor"; temsilci başkası adına kabul edemiyor | Aynı karar (Q3) | Aynı | 5 ile tek bilet |
| 7 | Görev penceresinde başlık ile barem aynı bilgiyi iki kez istiyor | İstek | ADR-0021 "Görev başlığı" ve "Barem" ayrı alan | E6 (görev penceresi) |
| 8 | "Bir tane daha" düğmesi iki kayıt mı açar — belirsiz | Anlaşılırlık | Doğrulanmadı | E6 |
| 9 | **Tam resmi adlar** ("Mehmet Sinan Coşkun", "Hüseyin Fatih Nacar"; baş harf kısaltması yok; evlenen kişinin yeni soyadı) | İstek (veri) | `ResearchAssistant.name` tek alan (`prisma/schema.prisma:16`); arayüzde ad düzenleme ucu yok (ad yalnız içe aktarma/eşitlemede yazılıyor) | **B** |
| 10 | **"Kendime Notlar"** sekmesi (Raporlar altında, düz metin; kâğıt defter yerine) | Yeni özellik | Kişiye özel kalıcı not için tablo yok → şema; ya da tarayıcıda saklama (cihaza bağlı) | **C** |
| 11 | Ders verme baremlerinin adı: "Dr. Ar.Gör ders verme" doktorasız tam ders vereni kapsamıyor; yedekleme/asistanlık 10, tam ders 20 | Politika + barem değişikliği | Mevcut baremi değiştirmek kod işi (AGENTS.md); karar: tam ders 20 kalır | Fatih'in ad kararı sonrası küçük iş |
| 12 | Ücret alınan dersler (KKTC kampüsü, ücretli program) puanlanmaz; sınavları puanlanır | Politika (bilgi) | GLOSSARY/ADR'de yazılı değil (aramada çıkmadı) | GLOSSARY satırı ya da sıra kuralı metni |
| 13 | Otomatik görev e-postaları gelen kutusunu dolduruyor | Şikâyet | E-posta akışı `src/lib/email.ts`; Junk sorunu CURRENT'te | Bildirim istişaresine (WhatsApp) girdi |
| 14 | Görevi Google Takvim'e ekleme | Fikir (Fatih) | CURRENT: ".ics kişiye özel abonelik, şema ister" açık uç | Mevcut açık uç |
| 15 | WhatsApp ile bildir düğmesi | Fikir (Fatih) | `docs/istisare/2026-12-07-whatsapp-bildirim/sozlesme.md` | Mevcut istişare |
| 16 | Temsilci kendi takvimini "Kimin takvimi"nden bir adım fazla seçiyor; Maslak dersi başkasınındı | Alışkanlık | Beklenen davranış | E5 (takvim açılışı) notu |
| 17 | Temsilci kendi görevlerini Gelen kutusu/bildirimden kabul edebileceğini bilmiyordu | Bulunabilirlik | Özellik var | E7 (gelen kutusu) notu |

Bilgi (iş değil): bir Ar.Gör izinde, pasife alınınca eşit pay 8 kişiye bölünecek; bir kişi Nisan–Mayıs'ta katılacak; ERS1 sınavı 16 Aralık'a ertelendi (temsilci arayüzden yapar).

## 3. Çıta

- Destek ekiplerinde görüşme sonrası triage (Linear'ın "Triage" kutusu, bildiğim): her madde tek sahibe ve tek duruma bağlanır, çift kayıt birleştirilir, hata "yeniden üretildi" etiketi olmadan sıraya girmez.
- Aştığımız yer: her madde dosya:satırla mevcut iş satırına bağlı; özetin hatalı yorumları ayıklandı.

## 4. Ekip ve gerilim

- **Destek mühendisi:** önce 1 (veri bozukluğu) — puan yanlış yazılmış olabilir, adalet sayısını bozar.
- **Ürün:** önce 10 (Notlar) — temsilcinin açıkça "mutlu olurum" dediği tek istek; benimsemeyi artırır.
- **Bakım:** 10 şema ister; repo sahibine gidecek Ş1–Ş3 paketine Ş4 olarak eklenirse tek inceleme.
- Hasımın sorusu: "Bu iş başarısız oldu. Neden?" — Fizik 1 kaydı tek seferlik elle hata çıkar, kod düzeltmesine boşa emek gider. Bu yüzden önce salt okuma teşhis.

## 5. Ham madde ve yoklamalar

- Silme ucu: `src/app/api/weekly-schedule/route.ts:91` (DELETE), `src/app/api/exams/route.ts:83` (DELETE) — var.
- Ad düzenleme: `researchAssistant.update` yalnız rol, aktiflik, parola, dönem, görev ve eşitleme dosyalarında; ad yazan arayüz ucu yok (grep çıktısı).
- Temsilci kayıt bildiriminin Onaylar'a düşmesi: `docs/design/urun-temeli/isler.md` T-1 adım 5.

## 6. Yeni bilgi hipotezi

Tahmin: Fizik 1'in 5 kaydı aynı ders adı ve tarihle 5 ayrı `Exam` satırıdır, her birinde 1 gözetmen; neden kod gerilemesi değil, eski bir girişin ya da sil-yeniden-yap yolunun sonucudur. Puan çift yazılmamıştır.

## 7. Tasarım (Fatih "başlat" derse)

- **A hata kümesi** (`diagnosing-bugs` → `tdd`): (1) production'da Fizik 1 için salt okuma sorgusu (repo sahibi ya da Fatih çalıştırır; sonuç sayı olarak), (2) staging'de aynı durumu üret, (3) takvim kartına program satırı silme, (4) saat hatası tek cümleyle netleşince test. Bitti: Fizik 1 takvimde tek kayıt, kartta 5 gözetmen; program kartında "Sil".
- **B tam ad:** temsilciden tam ad listesi (yazılı) → yönetici için Personel kaydında "Adı düzenle" (yeni uç, `user` rolüyle negatif test) ya da tek seferlik veri betiği (dry-run → Fatih onayı). Bitti: Görevlendirme sırasında baş harf kısaltması 0.
- **C Kendime Notlar:** şema (kişiye özel not tablosu) Ş4 olarak repo sahibine; ekran kalıbı DESIGN.md kataloğundan. Bitti: notu telefonda yazıp bilgisayarda görmek.

## 8. Ölçü

- Tahmin (önceden): A'da hata kodda değil veride çıkar (%60); B 10 kişinin 6'sından fazlasında ad değişir.
- Dış hakem: production salt okuma sorgusunun sayısı; staging'de tarayıcı yürüyüşü; temsilcinin bir sonraki görüşmedeki sözü.

## 9. Önerdiğim kararlar (Fatih'in)

1. Sıra: önce A (hata), sonra B (ad), sonra C (Notlar, şema paketine Ş4). Öneri: evet.
2. ~~Madde 5–6 tek kural~~ — karar zaten var (Q3–Q4, 2026-12-04). Kalan karar yalnız sıra: Q3'ün "kabul etti" kaydı Ş2 paketini beklemeden şemasız yapılsın mı (kim girdiği görev notuna yazılır, Ş1 gelince değişiklik kaydına geçer). Öneri: evet.
3. Madde 11 barem adları: "Ders verme (tam ders) — 20", "Ders asistanlığı/yedekleme — 10". Öneri: evet; mevcut "Dr. Ar.Gör ders verme" görevleri yeni ada taşınır.
4. Notlar depolaması: şema (cihazdan bağımsız). Öneri: şema; tarayıcıda saklama telefon/bilgisayar arasında kaybolur.

## 10. Çerçeve dışı

- E-posta yoğunluğu için özet e-posta (günlük toplu) — bildirim istişaresine.
- Görüşme dökümünün repoya konması — kişisel konuşma içerdiği için konmadı.

---

## İkinci tur (2026-12-07): ürün okuması — görüşme modeli ne kadar doğruluyor

Fatih'in sorusu: uygulamanın, her ekranın ve ekranlar arası bağın amacı görüşmeden sonra daha iyi anlaşıldı mı; eski istişareyle aynı ve farklı olan ne; çıta değişti mi; tasarım dokunuşları ve skill'ler için öneri.

### 11. Gözlenen kullanım (temsilcinin bir oturumu, dökümden)

| Temsilcinin yaptığı | Hangi ekran | Modeldeki karşılığı | Sonuç |
|---|---|---|---|
| Kim nerede, kime ne verilir: bölüm geneli takvime bakıyor; kendi takvimini ayrıca seçiyor | Takvim ("Kimin takvimi") | Model takvimi önce Ar.Gör çizelgesi (A1) sayıyor; yöneticiye yalnız "Kimin takvimi" seçicisi | **Model eksik:** temsilci için takvim dağıtım panosu |
| Gelmeyen gözetmenin puanını silmek: önce takvimde aradı, bulamadı, kişi kaydı → üç nokta → Görevi sil | Takvim → kişi kaydı | Tek kayıt ilkesi (ADR-0028) yedek yol olarak çalıştı | Doğruluyor; ama iş takvimde başladı, orada bitmeli (ADR-0029) |
| Telefonda anlaşılan işi girmek; başkası adına kabul etmeye çalıştı | Görevler → Görev ata / Kayıt bildir | Q3–Q4 kararı (uygulanmadı) | Karar doğru, eksik uygulama gerçek kullanımda takıldı |
| "Görev ata" mı "Kayıt bildir" mi — iki kez yanlış seçip reddetti | Görev penceresi | ADR-0021: iş türü baş satırında | **Ayrım temsilci için anlamsız:** onun sorusu "bu iş yapıldı mı, yapılacak mı" |
| Başlığa baremin adını yazdı (iki kez aynı bilgi) | Görev penceresi | ADR-0021 başlık + barem ayrı | Barem işin adıdır; başlık ayrıntı olmalı |
| "Kabul ettiği zaman mı 3 puanını alacak?" | Görev kaydı | H2 puanın nedeni; puanın **ne zaman** sayıldığı yok | Görev kaydında durum → puan bağı yazılmalı |
| Henüz girmediği işleri kâğıda yazıyor; "Kendime Notlar" istedi | — | İş envanteri T-1 adım 1 "işi al" portal dışında | **Yeni:** ön-görev aşaması (alınmış ama girilmemiş iş) |
| Sırayı görünce "48 puan = 48 sınav" dedi | Görevlendirme sırası | E2/ADR-0023 "yalnız sayı" | Doğruluyor |
| Dr. Ar.Gör ders verme ve ücretli ders kuralını sordu; cevap Fatih'in hafızasındaydı | — | S1: yeni temsilci kuralı portaldan öğrenir | **S1 tutmuyor:** kural kişilerde duruyor |
| Resmi tam ad istedi | Her ekran, Excel | D-4 kurula/teftişe sunma | Ad sunulabilirlik verisidir |
| Kendi görevlerini Görevler'de tek tek kabul etti; Gelen kutusunu bilmiyordu | Görevler | Temsilci kendi işi için Ar.Gör'dür (A6) | Temsilcinin girişi Gelen kutusu değil |

### 12. Eski modelle aynı kalan, değişen, yeni

- **Aynı:** amaç (adil dağıtım döngüsü: al/bildir → ata → kabul/onay → puan → sıra); sıra "sıradaki kim" listesidir; tek kayıt ve kaynakta açılış; Q3–Q4; adalet ölçüsü dönem puanı.
- **Değişen:** takvimin yöneticideki işi. Model (gezinme-modeli §1) takvimi önce "benim çizelgem" diye kurdu, T1'i görev penceresine verdi. Gözlem: temsilci T1'i takvimde yapıyor. E5 spec'i iki işi ayrı yazmalı: Ar.Gör için çizelge (A1), Temsilci için bölüm panosu + panodan düzenle/sil/ata.
- **Değişen:** "Görev ata / Kayıt bildir" ayrımı. Ar.Gör için anlamlı (bildir), temsilci için tek soru var: iş yapıldı mı, yapılacak mı. Q3 ile birleşince temsilcinin penceresi tek akış olabilir: kişi + barem + tarih + durum (yapılacak / yapıldı-kabul edildi).
- **Yeni:** ön-görev aşaması (alınmış iş). Ve kuralların portalda yazılı olmaması (barem açıklaması `PointCategory.description` alanı zaten var, `prisma/schema.prisma:45`; şema istemez).
- **Yeni öncelik:** veri bütünlüğü. Fizik 1'in 5 kaydı, risk iştahının önemsediği tek eksen (bütünlük) üzerinde.

### 13. Çıta değişikliği

- Linear liste/kayıt ve gezinme için doğru çıta olarak kalır (ADR-0006).
- Takvimin yönetici tarafı için Linear çıta değildir. Uygun çıta vardiya ve gönüllü planlama araçları (bildiğim): Planning Center Services "Matrix" (planlayıcı bütün etkinlik × görev yerlerini tek tabloda görür, boş yere kişi atar; gönüllü "My Schedule"ı ayrı görür), Deputy / When I Work çizelge panosu (yönetici kişi × gün ızgarasında boş vardiyayı görür, oradan atar, değiştirir, siler). İkisinde de planlayıcı ile çalışan aynı veriye iki ayrı ekranla bakar. Bu, eski çıta listesinde yalnız "My Schedule" tarafı vardı.
- Öneri: ADR-0006'ya ek (Fatih kararı): takvimin yönetici görünümü için ikinci çıta.

### 14. Ekranlar arası bağ (bir karar başka yeri nasıl etkiliyor)

- Ad biçimi (tam resmi ad) → sıra satırı, takvim hücresi, gözetmen seçici, Excel, e-posta: hepsi uzun adla taşmaya girer. Ad işi tek veri değişikliği değil, her ekranın uzun ad sınavıdır.
- Q3 (temsilci kabulü kaydeder) → Onaylar kuyruğu (artık temsilcinin kendi girdileri düşmez), Gelen kutusu (kişiye bildirim), sıra (puan hemen sayılır), e-posta sayısı (kabul isteyen e-posta gitmez → madde 13'ü de azaltır).
- Takvimin pano olması → görev penceresi (atama panodan açılır, kişi listesi o günün doluluğuyla gelir: E6 ile aynı ölçüt), sınav kaydı (gözetmen çıkar/sil zaten var), program kaydı (sil yok → eklenmeli).
- Barem açıklaması → görev penceresi (seçerken kural görünür), görev kaydı (H2), sıra ekranının yazılı kuralı (H1, S1).

### 15. Tasarım ve skill önerisi

- Küçük tasarım dokunuşları ADR-0033 yolundan geçer: niyet → DESIGN.md kalıp kataloğu satırı → `impeccable` biçimi seçer → `hallmark` denetler → Fatih'in gözü. Yeni yol açılmaz.
- Fatih'in andığı test skill'i büyük ihtimalle `break-ui`: ekranı en kötü veriyle (uzun ad, aynı gün 6 sınav, boş liste, emoji, çok satır) doldurup kırılanları listeler. Görüşmedeki iki kırılma tam onun alanı: takvimde 5. kaydın hücreye sığmaması ve tam adların taşacağı satırlar. Öneri: `break-ui` kanıt kapısına (ADR-0034) ekran işlerinde zorunlu adım olarak girsin; staging demo verisine "en kötü durum" profili eklensin (en uzun gerçek tam ad, aynı gün 6 sınav).
- Hata maddeleri `diagnosing-bugs` → `tdd` sırasıyla.

### 16. E3.7 ile ilişki

E3.7 Codex'te `codex/e3-7-sorvey` dalında (son commit `f883419`, e3.7-04). E3.7 spec'i (satır 25, 81, 148) takvim bulgularını E5'e, görev penceresi bulgularını E6'ya yönlendiriyor ve E4–E7 ekran dosyalarına dokunmuyor. Bu görüşmenin takvim ve pencere maddeleri E5/E6 spec girdisidir, E3.7 ile çakışmaz. Ekran listesinin E4–E7 satırlarına E3.7 de yazdığı için bu dosyadan oraya aktarma E3.7 birleşince yapılır.

---

## Üçüncü tur (2026-12-07): çıtaya erişim, sıra, istişare soruları, grilling

### 17. Çıtaya nasıl bakılır (ücretli ürünler)

Ürünü satın almak gerekmiyor. Çıta ürünün kendisi değil, kalıbıdır (planlayıcı panosu + çalışanın kendi çizelgesi). Üç yol, ucuzdan pahalıya:

1. **Yardım merkezi belgeleri, ücretsiz, hesapsız.** Deputy "Schedule overview" ve açık vardiya belgeleri (help.deputy.com, Scheduling bölümü); When I Work "Schedule Views" ve "user view reference guide" (help.wheniwork.com). Ekran görüntülü; ajan okuyup özetleyebilir.
2. **Ücretsiz plan, elle denemek.** Arama sonuçlarına göre (2026; fiyat sık değişir, satıcı sayfasında doğrulanmalı): Homebase ücretsiz planı tek yer ve 10 kişiye kadar, açık vardiya dahil; Connecteam ücretsiz küçük işletme planı 10 kullanıcıya kadar; Sling'in ücretsiz planı var. GMİM ~10 kişi; bu sınıra sığıyor. Hesabı Fatih açar (ajan hesap açmaz); **gerçek ad ve telefon girilmez**, sahte adlar ve bir haftalık sınav örneği yeter.
3. **Planning Center Services:** ücretsiz katmanı var (üçüncü taraf listelerde 5 ekip üyesi; resmi sayfada doğrulanmadı). İkinci turda andığım "Matrix" görünümü **bellekten yazıldı, aramada doğrulanmadı**; çıta olarak kullanılmadan önce belgesi okunmalı.

Kaynaklar: https://help.deputy.com/hc/en-au/articles/4688713423759 · https://help.wheniwork.com/articles/schedule-views-iphoneipad · https://www.joinhomebase.com/blog/best-free-scheduling-software/ · https://connecteam.com/best-free-employee-shift-scheduling-software · https://www.g2.com/products/planning-center-services/pricing

Öneri: E5 grilling'inden önce bir alt ajan 1. yolla Deputy ve When I Work belgelerinden "planlayıcı panosu" kalıbını çıkarır (ne görünür, boş yer nasıl gösterilir, panodan hangi işler yapılır); Fatih isterse 2. yolla Homebase'i 15 dakika dener.

### 18. 17 maddenin yeri ve sırası

| Sıra | İş | Maddeler | Neden bu sırada | Yer |
|---|---|---|---|---|
| 1 | **Fizik 1 teşhisi** (salt okuma) | 1, 2 | Veri bütünlüğü; puan yanlışsa sıra yanlış. Kod değil, sorgu | Bugün; production sorgusunu Fatih/repo sahibi çalıştırır |
| 2 | **Temsilci kabulü kaydeder (Q3)** | 5, 6 (13'ü de azaltır) | Karar 2026-12-04'ten beri var; en sık iş (T-1) iki adımdan bire iner; şema istemez | Kendi bileti; E3.7 ile dosya çakışması yok (görev servisi ve pencere E3.7 dışında) |
| 3 | **E5 Takvim: çizelge + dağıtım panosu** | 3, 16, 2'nin takvim tarafı | Temsilcinin ana çalışma yüzeyi; model bu görüşmeyle değişti | Ekran listesi E5; E4'ün önüne alınması önerilir (Fatih kararı) |
| 4 | **Tam resmi ad** | 9 | Temsilcinin listesini bekler; uzun ad her ekranı sınar (`break-ui`) | Küçük iş: yönetici için ad düzenleme + en kötü durum veri profili |
| 5 | **Barem adı ve açıklaması** | 11, 12 | S1: kural kişide değil portalda; `PointCategory.description` hazır | Küçük kod işi (mevcut baremi değiştirmek) |
| 6 | E6 Görev penceresi | 7, 8 (+ temsilci için tek akış) | Q3 bittikten sonra pencere sadeleşir | Ekran listesi E6 |
| 7 | E4 Görevler, E7 Gelen kutusu | 17 | Görüşme modeli değiştirmedi | Ekran listesi E4, E7 |
| 8 | Şema paketi Ş1–Ş3 + **Ş4 Kendime Notlar** | 10 | Not kalıcı ve cihazdan bağımsız olmalı → tablo | Repo sahibine tek paket |
| — | Bildirim kanalı | 13, 14, 15 | WhatsApp istişaresi ve .ics açık ucu zaten var | Mevcut kayıtlar |
| — | Saat hatası | 4 | Fatih'ten tek cümle | Açıklanınca 1. ya da 3. işe |

### 19. Ajanın istişare etmek istediği sorular (ne zaman)

| Soru | Ne zaman |
|---|---|
| Takvim yöneticide dağıtım panosu mu olsun; açılışta temsilci kendi çizelgesini mi bölümü mü görür? | E5 grilling'i |
| "Görev ata" ve "Kayıt bildir" temsilci için tek akışa insin mi (kişi + barem + tarih + yapılacak/yapıldı)? | E6 grilling'i (Q3'ten sonra) |
| Kendime Notlar düz not mu, yoksa "göreve çevir" düğmeli alınmış iş listesi mi? | Ş paketi yazılmadan önce; temsilciye tek soru |
| Ücretli ders ve Dr. Ar.Gör ders verme kuralının yazılı hâli; bölümde başka kimin onayı gerekir? | Barem işi başlarken |
| Takvim için ikinci çıta (ADR-0006 eki) | E5 grilling'i |

### 20. E'lerden önce grilling gerekir mi

Bulgu: zincirdeki `to-spec` skill'i soru sormaz; "yalnız konuşulanı derle" der (`mattpocock-skills/1.3.1/skills/engineering/to-spec/SKILL.md`: "Do NOT interview the user; just synthesize what you already know"). Yani boş bir oturumda "/to-spec E4" denince açık kararları ajan sessizce kendisi verir. Eksik buradan geliyor.

Öneri:
- **Her E'den önce grilling, ama kısa ve hedefli:** `grill-with-docs` (grilling + domain-modeling; kararları ADR ve GLOSSARY'ye o anda yazar), aynı oturumda hemen ardından `/to-spec`. Aynı oturum şart: to-spec yalnız o konuşmayı derler.
- Grilling'in girdisi hazır gelir: ekran listesi satırı, E3.7 sörvey girdisi, bu dosyanın ilgili maddeleri, açık kararlar listesi. Böylece tur sayısı 1–2 kalır.
- **Ağırlık:** E5 ve E6 tam grilling (model değişti). E4 ve E7 tek tur (model sabit, yalnız sörvey girdisi).
- **Sprint değil:** E'leri toplu bitirmek yerine sıra korunur; dosyası çakışmayan işler paralel oturumda yürür (ADR-0003 madde 6). E5 ile Q3 bileti paralel gidebilir.
- `wayfinder` yalnız tek oturuma sığmayan büyük, sisli işler için (ör. Ş paketi + bildirim kanalı birlikte); E'ler için gerekmez.

---

## Dördüncü tur (2026-12-07): Fatih'in ek maddeleri ve kararları

| # | Madde | Tür | Yeri |
|---|---|---|---|
| 18 | **Barem açıklaması yok.** Puan Baremleri'nde ad var, açıklama yok; açıklama eklenmeli | İstek (madde 11–12 ile tek iş) | Barem işi (sıra 5). `PointCategory.description` alanı var (`prisma/schema.prisma:45`), arayüzde gösterilmiyor ve düzenlenmiyor |
| 19 | **Görev başlığı = barem; "Not ekleyin" alanı nottur.** | **Fatih kararı (2026-12-07)** | E6. ADR-0021'in "Görev başlığı" ayrı alanını değiştirir; ADR ve DESIGN.md E6 spec'inde etki taramasıyla (ADR-0032) yazılır. Karar yeniden sorulmaz |
| 20 | **Süre açılır listeden seçilir:** 0, 0,5, 1, 1,5 … (yarım saat aralık). Görüşmedeki "süre daha iyi olabilir" bunu kastediyordu | **Fatih kararı (2026-12-07)** | E6. Bugün serbest metin: `src/features/tasks/components/task-compose.tsx:243` (`hoursWorked`, `maxLength={100}`) |
| 21 | **Görev penceresindeki tarih seçici beğenilmedi:** kare kare görünüm, açılışı ve dokunuşu | Tasarım sorunu | Tarih alanı tarayıcının kendi seçicisi (`type="date"`): 4 ekranda 6 yer — `task-compose.tsx:230`, `tasks-screen.tsx:242,245`, `exam-form.tsx:146`, `absence-screen.tsx:91,94`. DESIGN.md kalıp kataloğunda tarih alanı **yok**. Tek kalıp (ui-sdk Date Picker, DESIGN.md görünümüyle) altısını birden çözer → yeni kalıp kararı (ADR-0033). Ayrıntı: [ui-sdk ve skill taraması](../2026-12-07-ui-sdk-ve-skill-taramasi/sozlesme.md) |

Madde 4 (takvimden program eklerken saat hatası) hâlâ açık: madde 20 görev penceresindeki süreyi açıkladı, program ekleme hatasını değil.

Tam adlar (madde 9): Fatih listeyi verecek. Bölümün web sayfası aramada bulunmadı; kişinin kendi verdiği resmi ad daha güvenilir kaynak.
