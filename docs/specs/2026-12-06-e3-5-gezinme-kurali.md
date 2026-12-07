# E3.5: Gezinme kuralı ve kopuk geçişlerin düzeltmesi

Durum: `ready-for-agent` · 2026-12-06 · Ekran listesinin E3 ile E4 arasındaki işi ([ekran-listesi.md](../design/urun-temeli/ekran-listesi.md)). E1, E2, E3 main'de.

**E3.6 değişiklik bildirimi (2026-12-07):** yeni düzene göre gözden geçirildi, şu değişti: gezinme ve açılış kuralları DESIGN.md "Ekran tipleri ve gezinme" bölümündedir, ADR-0029 gerekçedir ([ADR-0031](../decisions/ADR-0031-design-md-mutabakat-kararlari.md) madde 1); Sıra'nın yan kabı kalktı, Sıra kuyruk bölmesini kullanır (bilet 10; [ADR-0033](../decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md) kataloğu); kalıp testi ve envanter E3.5 bilet 10 öncesinde yan kabı ve Görevler tam sayfasını kırmızı verir (E3.6 bilet 14 kabul sınavı). "Değişecek belgeler"in DESIGN.md, ADR-0028 durum satırı ve ekran listesi E4–E7 maddeleri E3.6'da yazıldı. Geçiş değiştiren sonraki iş yürüyüşün yanında kanıt kapısını da geçer ([ADR-0034](../decisions/ADR-0034-kanit-kapisi.md)).

Bağlı belgeler:
- [ADR-0029](../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md): bu spec'in uyguladığı kural ve açılış tablosu;
- [gezinme modeli](../design/urun-temeli/gezinme-modeli.md) §1–§3 (§3 kural 2 ADR-0029 ile değişti);
- [ADR-0024](../decisions/ADR-0024-onaylar-kuyruk-tipi.md), [ADR-0027](../decisions/ADR-0027-gorsel-bicim-karari-tasarim-skilleriyle.md), [ADR-0028](../decisions/ADR-0028-tek-kisi-kaydi-ve-rehber.md);
- [iş envanteri](../design/urun-temeli/isler.md) (sıklık); GLOSSARY.md "Kaynak ekran", "Kopuk geçiş";
- denetim (yerel): `.scratch/e3-5-gezinme-denetimi/` (`gecisler.md` envanter, `bulgular.md` kümeler ve kök nedenler, `cita-uygulamalar.md` çıta); ölçüm `local-artifacts/olcum/e3-5-gezinme/` (`./kosu.sh`, `ozet.md`, `sonuc.json`, `elle-notlar.md`);
- yerel bilet takibi: `.scratch/e3-5-gezinme-denetimi/issues/`.

## Problem Statement

Bir kayda ya da başka ekrana geçince kaynak ekran kayboluyor. Denetim 42 geçiş buldu; 35'ini her rolde, masaüstü ve telefonda dokuz ölçütle sınadı. **24 geçiş kopuk.**

| Küme | Ne bozuluyor | Geçişler |
|---|---|---|
| A. Geri yolu kopuk (12) | Geri bağlantısı yok ya da kaynağa değil hedefin listesine dönüyor | G2 Hesap, G4 bildirim→kayıt, G7 "Gözetmen ekle", G11, G12, G21 görev→sınav (telefon), G24 önizlemeden görev sayfası, G26 takvim kartı (telefon), G34 kişi→görev, G35 kişi→sınav, G36/G36b "Takvimini gör" |
| B. Durum kayboluyor (1) | Arama ve seçim dönüşte yok | G18 Görevler satırı |
| C. Ekran değişiyor (8) | Menü Personel'e geçiyor, kaynak liste gidiyor | G5, G14, G16, G19, G20, G28, G29, G32 |
| D. Yalnız odak (3) | Dönünce odak başlığa düşüyor | G6, G22, G37 |

Kök nedenler (kopukların 18'i, %75):
- **R1 (8):** Kaydın tek adresi kendi ekranında; kayda geçiş menüyü kaydın ekranına geçiriyor (kişi → Personel, görev → Görevler).
- **R2 (5):** Kayıt kapatılınca kaynağa değil kendi listesine dönüyor.
- **R3 (5):** Tetik gezinme oturumunu atlıyor ya da yanlış kipte açıyor (G24 `replace`).
- Tekil (6): G2, G11, G12, G18, G22, G37.

En sık iş olan atamada (ayda 60–130) dört kopuk geçiş var: Sıra→kişi, Gelen kutusu→kişi, kişinin takvimi, "Gözetmen ekle".

## Solution

ADR-0029 uygulanır: **kayıt kaynak ekranda açılır, menü değişmez.** Açılış biçimi ADR'nin tablosundan gelir. Kayıttan kayda geçiş aynı kapta yığılır; geri bağlantısı, kapat ve tarayıcı geri aynı yere, kaynağa döner; seçim, kaydırma, arama ve odak yerinde kalır. Başka ekrana yalnız açık komutla geçilir ve hedef "‹ kaynağın adı" taşır.

Bunu tek bir gezinme parçası yapar. Ekranlar kayıt açmak ya da başka ekrana geçmek için adrese kendileri gitmez; aynı ekranda seçim ve süzgeç değiştirmek serbesttir. Bir test ve kalıcı bir gezinme yürüyüşü kuralı korur: yeni geçiş = yürüyüşe yeni satır.

## User Stories

1. Temsilci olarak Görevlendirme sırasında bir kişiye basınca kaydının sıranın yanında açılmasını istiyorum; böylece sırayı görmeye devam ederek kime iş vereceğime karar veririm.
2. Temsilci olarak Sıra'da başka bir kişiye basınca yandaki kaydın o kişiye geçmesini istiyorum; listeye dönüp yeniden aramam.
3. Telefonda Sıra'dan kişiye dokununca kaydın tam sayfa açılmasını ve "‹ Görevlendirme sırası"nın beni aynı kaydırma yerine götürmesini istiyorum.
4. Temsilci olarak Gelen kutusunda, Onaylar'da, görev kaydında, sınav kaydında bir kişi adına basınca menünün değişmemesini istiyorum.
5. Temsilci olarak Onaylar'daki bildirimde kişiye ya da bir göreve basınca kaydın aynı sağ bölmede açılmasını ve başında "‹ Burak'ın bildirimi" yazmasını istiyorum.
6. Yönetici olarak Personel'de bir kişinin kaydında göreve ya da sınava basınca kaydın Personel'in sağ bölmesinde açılmasını ve "‹ Ayşe Yıldırım" ile kişiye dönmeyi istiyorum.
7. Bildirim zilinden bir kayıt açınca kapatma ve geri yolunun beni bulunduğum ekrana döndürmesini istiyorum, kaydın kendi listesine değil.
8. Önizlemeden "Görev sayfasını açın" deyince geri dönüşte önizlemenin yerinde durmasını istiyorum.
9. Telefonda takvim kartından sınava geçip "‹ Takvim" deyince aynı tarihe, görünüme ve seçime dönmeyi istiyorum.
10. Temsilci olarak "Takvimini gör" deyince takvimde "‹ Ayşe Yıldırım" ile kişiye dönmeyi istiyorum.
11. Temsilci olarak "Gözetmen ekle" ve "Puan ver" ile başka ekrana geçince "‹ Gelen kutusu" ile dönmeyi istiyorum.
12. Görevler'de arama yapıp bir kayda girip döndüğümde aramanın ve seçimin yerinde kalmasını istiyorum.
13. Klavye kullanıcısı olarak bir kayıttan dönünce odağın kaydı açtığım satıra dönmesini istiyorum.
14. Hesap'a masaüstünde girince geldiğim ekrana dönen bir geri bağlantısı istiyorum.
15. E-postadaki ya da yeni sekmedeki bağlantıyı açınca kaydın kendi ekranında açılmasını ve geri yolunun o ekranın listesi olmasını istiyorum.
16. Bir bağlantıyı kopyalayıp yeniden açınca aynı ekranda aynı kaydı görmeyi istiyorum.
17. Ar.Gör olarak Sıra'dan bir kişinin kaydına geçince Sıra'da kalmayı istiyorum.
18. Dekan olarak bölüm değiştirince açık kaydın kapanmasını ve ekranın yeni bölümde aynı kalmasını istiyorum.
21. Klavye kullanıcısı olarak Esc ile kaptaki kaydı bir basamak kapatmak, ekran okuyucu kullanıcısı olarak kapta kayıt değişince bunun duyurulmasını istiyorum.
22. Pencereyi daraltınca ya da telefonu çevirince açık kaydın kaybolmamasını istiyorum.
23. Bir kayıt zincirinde (kişi → görev → kişi) aynı kayda yeniden basınca zincirin o basamağa kısalmasını, "Kendi ekranında aç" ile kaydı tam açabilmeyi istiyorum.
19. Geliştirici olarak yeni bir ekran ya da bağlantı yazınca kuralı çiğneyen kodun testte düşmesini istiyorum.
20. Fatih olarak her ekran işinden sonra tek komutla bütün geçişlerin yeniden ölçülmesini istiyorum.

## Implementation Decisions

**Gezinme parçası (R2, R3; codebase-design).**
- İki parça: **saf adres** (sunucu ve istemci; e-posta, bildirim, eski adres yönlenmesi bugün `src/lib/record-links.ts`'i kullanıyor: `src/proxy.ts`, `task-service.ts`, `supervision.ts`, `exam-duties.ts`, `announcements/route.ts`) ve **istemci gezinme modülü**. Gezinme modülünün arayüzü küçük: bir kayıt bağlantısı (tür, kimlik) ve bir dönüş (ad, adres, kapatma). Açılış tablosu (ADR-0029 madde 2) bu modülün içinde veridir.
- Bugünkü parçalar bu iki parçaya iner ya da iç dikiş olur: `record-navigation-context.tsx` (oturum, kaynak, kaydırma, odak), `entity-link.tsx`, `peek-address.ts`, `queue-address.ts`, `src/components/app-shell/previous-path.ts` (ikinci dönüş mekanizması: Hesap ve kayıt sayfaları), kayıt kapları (`record-container.tsx`, `record-navigation.tsx`, `peek-host.tsx`). Hangisinin kalacağına uygulayan oturum `codebase-design` ile karar verir ve bilete yazar.
- Adreste iki katman (ADR-0029 madde 6): ekranın kendi seçimi kendi yerinde (Onaylar `kayit=task:`, Personel kişi yolu); kaynak ekranda açık kayıt ayrı bir sorgu adında. Ad ve biçim bilet 02'de seçilir. Eski `peek` ve kişi adresleri yönlenir.
- Kapat, geri bağlantısı, tarayıcı geri ve Esc oturumun kaynağını kullanır; kaynak yoksa kaydın kendi ekranı (madde 4). Bölüm değişince açık kayıt ve yığın kapanır (madde 7). Eşik geçişinde açık kayıt korunur (madde 2).
- Kural testi (madde 8): ekran kodunda kayıt açan ya da başka ekrana geçen düz itme veya düz bağlantı bulunursa düşer. Aynı ekranda seçim ve süzgeç (`calendar-screen.tsx` "Kimin takvimi", Onaylar ve Personel seçimi, arama) kapsam dışıdır. Test bugünkü ihlalleri bir izin listesinde taşır ve yeşil başlar; her bilet listeyi küçültür; listeye yeni satır eklemek testi düşürür. Bilet 09'da liste boştur.

**Kişi kaydı kaynak ekranda (R1).**
- Sıra'da masaüstünde kişi kaydı listenin yanında açılır; liste daralır, üstüne binmez. Biçimi (genişlik, ayraç, kapatma, satır seçili görünümü) `impeccable` seçer ve bilete yazar (ADR-0027). Telefonda tam sayfa, Sıra menüsü seçili.
- Kişi kaydının içeriği E3'teki tek kayıttır; yalnız kabı değişir.
- Gelen kutusu, Onaylar, görev kaydı, sınav kaydı ve takvim kartındaki kişi adları kişiyi kaynak ekranın kabında açar. Takvim'in ve Gelen kutusunun önizleme kabında bugün kişi yok (ADR-0028 kaldırdı); kişi kaydı bu kaba yeniden girer (madde 9).
- Görevler ve Duyurular kayıt sayfasından kişiye ya da sınava geçiş, kaynak ekranın adresinde (açık kayıt katmanı) tam sayfa açılır; menü Görevler/Duyurular kalır. Masaüstünde görev sayfasının üstüne binen sınav önizlemesi (G21) de buna döner.
- `/people/<id>` kaynaksız açılış adresi olarak kalır (ADR-0028 madde 1).

**Kayıttan kayda (R2).** Onaylar ve Personel'in sağ bölmesinde, Sıra'nın yan kabında ve bugünkü önizleme kaplarında (Gelen kutusu, Takvim) kayıttan kayda geçiş aynı kapta yığılır; başında "‹ önceki kaydın adı". Yığında olan kayda basılırsa yığın kısalır; kapta "Kendi ekranında aç" komutu var; Esc bir basamak kapatır; kayıt değişince ekran okuyucuya duyurulur. Telefonda her basamak bir sayfadır. Önizlemeden görev sayfasına geçiş (G24) `replace` değil, yığına eklenen bir basamaktır.

**Açık komutlar (R3).** "Takvimini gör", "Gözetmen ekle", "Puan ver", Reddet, Hesap: gezinme parçasından geçer, hedefte "‹ kaynağın adı". Komut adları değişmez; `better-writing` geri adlarını denetler.

**Durum ve odak.** Görevler'de arama ve seçim dönüşte korunur; dönüşte odak tetiğe döner (Duyurular, Gelen kutusu sınav kartı, Reddet).

**Kalıcı yürüyüş.** Yürüyüş betiği ve geçiş listesi (`gecisler.json`, `walk.mjs`, `ozet.mjs`, `lib.mjs`, `kosu.sh`) repoya `scripts/olcum/gezinme/` altına taşınır. Betikler bugün çıktıyı kendi klasörüne yazıyor; çıktı yolu `local-artifacts/olcum/gezinme/<tarih>/` olacak biçimde değişir. Playwright bugünkü yerel araç klasöründen yüklenir; yeni bağımlılık eklenmez (ekleme Fatih'in kararı). Koşum ve yorum `docs/runbooks/gezinme-yuruyusu.md`'de.

**Dosya sahipliği:** gezinme modülü ve kayıt kapları; Sıra ekranı; kopuk tetiklerin satırları (gelen kutusu, Personel işlemleri, görev kaydı, hesap, takvim kartı, Görevler araması); yürüyüş betiği; ilgili testler. Uçlara ve veritabanına dokunulmaz.

## Testing Decisions

İyi test dışarıdan görüneni sınar: adres nereye gidiyor, menüde ne seçili, geri bağlantısı ne diyor, dönünce ne yerinde.

**Sınama sınırları (üç):**
1. **Gezinme modülü**, saf adres ve tablo fonksiyonlarıyla: her kaynak ekran tipi × hedef tür için açılış biçimi ve adres; kaynaksız açılışta kaydın kendi ekranı; eski adreslerin yönlenmesi; dekan bölüm parametresi.
2. **Ekran testleri**, sahte API ve `src/test/screen.tsx` gezinme sahtesiyle: her kopuk geçiş için önce kırmızı test (menü seçimi değişmiyor, geri adı kaynağın adı, kapat ve geri kaynağa dönüyor, seçim/kaydırma/arama/odak yerinde). Örnek: mevcut `person-address.test.tsx`, `record-navigation.test.tsx`, Onaylar ve Personel karakterizasyon testleri.
3. **Kural testi:** izin listesi yalnız küçülür; bilet 09'da boş.

**Yürüyüşte ölçülemeyenler birim testle kapanır (koşulsuz):** G8, G9 (onay odak kartı; bilet 07), G15 (sınava bağlı onay; bilet 05), G27 (takvim kartında kişi; bilet 04), G23, G31, G38 (silme sonrası dönüş; bilet 08), G12 (yöneticide "tümü"; bilet 07). Staging verisine eksik kayıtlar eklenebilirse seed betiği önce dry-run, sayılar bilete yazılır; yürüyüş de ölçer.

**Ölçüm ve kabul.**
- Önce ölçümü: `local-artifacts/olcum/e3-5-gezinme/ozet.md` (main `1aaaf99`): 24 / 35 kopuk.
- Hedef: yürüyüşte **0 kopuk geçiş**; 9 ölçütün hepsi her rolde ve iki genişlikte; ölçülemeyen satırlar birim testte.
- Görsel kalite kapısı (gezinme modeli §8): Sıra yan kabında elle yazı boyutu, ağırlık ya da renk yok; taşma 0 (320–1440 px), koyu tema dahil; işi yapmamış alt ajanla bağımsız görsel inceleme (model ve efor Fatih'e önceden yazılır); son söz Fatih'in gözü.
- AGENTS.md "Sonda" listesi: test, build, docs:check, değişiklik günlüğü, logbook.

## Out of Scope

- Takvim'in ve Gelen kutusunun önizleme kabının yan bölmeye dönmesi: E5 ve gelen kutusu kuyruğu (davranış bu spec'te düzelir, kap değişmez).
- Görevler'in tam sayfa kaydı ve "3 / 25": E4.
- Kişinin takvimini kişi kaydının içine almak: E5'te değerlendirilir.
- Görev penceresi (E6), şema işleri (Ş1–Ş3).
- Silme listesi (kullanılmayan kaplar): önerilir, Fatih onaylarsa ayrı adım.
- Playwright'ı repo bağımlılığı yapmak: Fatih'in kararı.

## Further Notes

- **Ölçüt (bugün → hedef):** kopuk geçiş 24 / 35 → 0; atama işindeki dört geçişte menü değişimi 2 → 0.
- **Değişecek belgeler:** gezinme modeli §3 kural 2 (ADR-0029'a bağlanır); ADR-0028 Status satırı "madde 2 ADR-0029 ile değişti"; ekran listesi E4–E7 satırlarına "açılış biçimi ADR-0029 tablosundan"; DESIGN.md gezinme bölümü; yardım metinleri (Görevlendirme sırası, Personel, Onaylar); değişiklik günlüğü.
- **Bilet haritası (to-tickets, Fatih onayı 2026-12-06):** 01 ölçüm ve kural testi · 02 ortak gezinme parçası (G4, G21 telefon, G26) · 03 Sıra'da kişi yanda (G32) · 04 kişi diğer kaynaklarda (G5, G14, G19, G20, G27, G28, G29) · 05 Onaylar ve Personel bölmesinde zincir (G15, G16, G34, G35) · 06 önizleme, Sıra kabı ve Görevler sayfasında zincir (G21 masaüstü, G24) · 07 başka ekrana götüren komutlar (G2, G6, G7, G8, G9, G11, G12, G22, G36, G36b) · 08 dönüşte durum ve silme (G18, G37, G23, G31, G38) · 09 kabul. Paralel: 01 ve 02; sonra 03, 04, 07, 08.
- **Skill sırası** (her bilet kendi bölümünü taşır): `tdd` (önce kırmızı ekran ve kural testleri) → `codebase-design` (gezinme modülü, iç dikişler) → `impeccable` (Sıra yan kabı, ADR-0027) → `ui-sdk` (bölme klavyesi ve odak) → `modern-web-guidance` (geçmiş ve kaydırma geri yükleme) → `better-accessibility` (odak dönüşü, geri adları, ekran değişimi duyurusu) → `better-writing` (geri adları, yardım) → `code-review`.
- **Kalıcı önlem:** AGENTS.md altın kural 8; proje belleği "kopuk geçiş önlemi". İsteğe bağlı sonraki adım: yürüyüşü çağıran bir proje skill'i (Fatih'in kararı).
