# ADR-0029 — Kayıt, kaynak ekranda açılır

**Status:** Accepted; Değişti: ADR-0033, madde 2 (madde 2: "Görünüşü `impeccable` seçer" yalnız katalogda karşılığı olmayan biçim için). Değişti: ADR-0040, madde 2 (Sıra ilk kişiyle bölünmüş açılır). Değişti: ADR-0042, madde 2 ve 9 (Takvim'in Peek istisnası kalkar; kayıt Takvim'in içinde tam sayfa açılır)

**Date:** 2026-12-06

## Context

E3'ten sonra Fatih iki kopuk geçiş buldu: Görevlendirme sırasından kişiye basınca Personel ekranına geçiliyor; Personel'de "Takvimini gör" Takvim'e atlayıp kişiye dönüş bırakmıyor. E3.5 denetimi koddaki 42 geçişi her rolde, masaüstü ve telefonda dokuz ölçütle sınadı: 35'i ölçüldü, 24'ü kopuk (`.scratch/e3-5-gezinme-denetimi/bulgular.md`, ölçüm `local-artifacts/olcum/e3-5-gezinme/ozet.md`). Üç kök neden kopukların 18'ini (%75) açıklıyor:

- **R1:** Kaydın tek adresi kendi ekranında (kişi Personel, görev Görevler, sınav Takvim); kayda geçiş menüyü kaydın ekranına geçiriyor (8 geçiş: G5, G14, G16, G19, G20, G28, G29, G32).
- **R2:** Kayıt kapatılınca kaynağa değil kendi listesine dönüyor (5: G4, G21, G26, G34, G35).
- **R3:** Tetik kaynağı hatırlayan gezinme oturumunu atlıyor ya da yanlış kipte açıyor (5: G6, G7, G24, G36, G36b).

Kalan 6 tekil: G2, G11, G12, G18, G22, G37.

Onaylı gezinme modeli §2 "içerik tek, açılış yeri ekran tipine göre" diyordu; §3 kural 2 ise "başka nesneye geçiş sayfa geçişidir, kaynak adıyla geri döner" diyordu. E3 tek içeriği tek adresle birleştirince açılış yeri de teke indi. Çıta taraması (`.scratch/e3-5-gezinme-denetimi/cita-uygulamalar.md`): Notion açılış biçimini görünüm başına ayarlıyor, Linear Inbox kaydı kuyruğun yanında açıyor; Airtable'ın bağlı kayda inip dönememesi bizim kopukluğun aynısı.

Fatih'in kararı (2026-12-06): "kayıt açıldığı ekranın içinde açılır, menü değişmez" seçeneği.

## Decision

1. **Kaynak ekranda açılış.** Kayıt (görev, sınav, kişi, duyuru) hangi ekrandan açılırsa o ekranın içinde açılır; menüde ve telefon sekmesinde kaynak ekran seçili kalır. Bildirim zili ve Hesap menüsü gibi her ekranda duran tetiklerde kaynak ekran, o an bulunulan ekrandır. Barem bir kayıt türü değildir (kendi kayıt görünümü yok); gelirse tabloya satır eklenir. **Açık istisna: duyuru.** Duyuru bugün kendi adresinde açılır (bildirim zilinden de) ve menü Duyurular'a geçer: kayıt kapları duyuruyu gösteremez, çünkü duyurunun tek kayıt ucu yok (listeden okunur), okundu işareti, Dekan'ın diğer bölüm araması ve silme sonrası dönüş duyuru sayfasına bağlı. Duyuru kapta açılabilir hâle gelince istisna kalkar ve tabloya uyar.
2. **Açılış biçimi kaynak ekranın tipine bağlıdır.** Yan yana eşiği ADR-0024 madde 1 ve 8 (≥1280 px ve ince imleç):

   | Kaynak ekran | Yan yana eşiğinde | Eşik altında ve telefonda |
   |---|---|---|
   | Kuyruk (Onaylar), Rehber (Personel), Sıra (Görevlendirme sırası) | Ekranın sağ bölmesinde, aynı kuyruk yerleşimiyle (`QueueLayout`: solda liste, sağda kayıt) | Tam sayfa, "‹ kaynak" ("‹ Görevlendirme sırası") |
   | Takvim, Gelen kutusu | Bugünkü önizleme kabında (geçici istisna, madde 9) | Tam sayfa, "‹ Takvim" / "‹ Gelen kutusu"; tarih, görünüm ve seçim korunur |
   | Liste ve kayıt sayfası (Görevler, Duyurular) ve bu ekranlardaki kayıt sayfaları | Tam sayfa, kaynak ekranın menüsü altında, "‹ liste" ya da "‹ önceki kaydın adı" (E4'ten önce bugünkü Peek paneli, geçici istisna, madde 9) | Aynı |
   | Ayarlar, Hesap | Tam sayfa, "‹ kaynak" | Aynı |
   | Pencere (görev penceresi, gerekçe ve onay pencereleri) | Pencere kayıt açmaz. Açarsa pencere kapanır, kayıt pencerenin açıldığı ekranda açılır | Aynı |

   Sıra'nın kişisi ekranın kendi seçimidir ve Personel'in kişisi gibi davranır (E3.5 bilet 13): adres yolu `/points/<kimlik>`, kişi değişince adres yerinde değişir, ↑/↓ her adımda seçer, kişinin içinden açılan görev ya da sınav `acik=` ile yığın basamağıdır ve listede kişi seçili kalır. Sıra açılışındaki tam genişlik ve kapatma istisnası [ADR-0040](ADR-0040-sira-ilk-kisiyle-acilir.md) ile kalktı.

   Yerleşim (bölme, tam sayfa) bir etkileşim kararıdır ve bu tabloda durur. Görünüşü (genişlik, ayraç, kapatma, seçili satır) `impeccable` seçer (ADR-0027). Eşik geçilince (pencere daralır, cihaz döner) açık kayıt korunur, yalnız kabı değişir.
3. **Kayıttan kayda geçiş aynı kapta yığılır.** Bir kayıttaki ada, göreve ya da sınava basınca yeni kayıt aynı kapta açılır; başında "‹ önceki kaydın adı" durur. Yığında zaten bulunan bir kayda basılırsa yığın o basamağa kadar kısalır. Kapta "Kendi ekranında aç" komutu kaydı kendi ekranında tam açar (madde 5). Yığının dibinde kapatmak kaynak ekranı, bırakılan seçim ve kaydırmayla geri verir. Esc kabı bir basamak kapatır. Kabın kapat düğmesi de Esc gibi bir basamak geri gider (madde 4: kapat ve Esc aynı yeri bulur); yığının dibinde kaynak ekranı verir.
4. **Geri ve kapat her zaman kaynağa döner.** Tarayıcı geri tuşu, geri bağlantısı, kapat düğmesi ve Esc aynı yeri bulur. Kaynaksız açılışta (e-posta, yeni sekme, yer imi) kaydın kendi ekranı kullanılır: kişi yöneticide Personel, Ar.Gör'de Görevlendirme sırası; görev Görevler; sınav Takvim; duyuru Duyurular. Kendi menü öğesi olmayan bir ekran (Hesap) kaynaksız açılınca geri bağlantısı göstermez; yol menüdür (E3.5 bilet 12; önceden "‹ Gelen kutusu" yazıyordu).
5. **Başka ekrana yalnız açık komutla geçilir.** "Takvimini gör", "Gözetmen ekle", "Puan ver", "Kendi ekranında aç", Pano odak kartlarındaki "tümü" bağlantıları, telefonda görevin Reddet adımı (masaüstünde yerinde pencere), Hesap: ekran değiştirir; hedefte "‹ kaynağın adı" ile geri yolu vardır.
6. **Adreste iki katman.** Ekranın kendi seçimi kendi yerinde kalır (Onaylar `kayit=task:`, ADR-0024; Personel kişi yolu, ADR-0028; Sıra kişi yolu `/points/<kimlik>`, E3.5 bilet 13). Kaynak ekranda açık olan kayıt ayrı bir sorgu adıyla taşınır: `acik=<tür>:<kimlik>` (ör. `/calendar?date=2026-12-16&acik=exam:<id>`; E3.5 bilet 02). Eski `?peek=task:` ve `?peek=exam:` adresleri aynı ekranda `acik`'a, Onaylar'da `kayit`'a yönlenir. Sıra'nın eski kişi adresleri (`/points?acik=person:<kimlik>`, `/points?peek=person:<kimlik>`) Sıra'nın kişi yoluna yönlenir. Yeniden yükleme, yeni sekme ve paylaşılan bağlantı seçimi ve açık kaydı geri getirir; yığının ara basamakları tarayıcı geçmişindedir, yeniden yüklemede geri yolu ekranın seçimine iner. Seçim adresi bulunamayan bir kayda giderse ADR-0024 madde 5 geçerlidir; açık kayıt bulunamazsa kap "bulunamadı" der ve geri yolu seçime iner. Dönüşte odak, kaydı açan öğeye döner.
7. **Bölüm değişince** (Dekan) açık kayıt ve yığın kapanır; ekran yeni bölümde aynı kalır. Dekan diğer bölümün kaydına basınca kayıt yine kaynak ekranda açılır (madde 1); kayıttaki işlemler (onay, ret, silme) kaydın kendi bölümünün listelerini tazeler.
8. **Her kayıt bağlantısı tek gezinme parçasından geçer.** Kayıt adresini, açılış biçimini ve dönüş yolunu bu parça verir; ekranlar kayıt açmak ya da başka ekrana geçmek için adrese kendileri itmez. Aynı ekranda seçim ve süzgeç değiştirmek (Onaylar ve Personel seçimi, "Kimin takvimi", arama) bu kuralın dışındadır. Kural testle korunur. Sunucunun e-posta ve bildirim adresleri aynı saf adres fonksiyonlarını kullanır.
9. **Geçici istisna.** Gelen kutusunun bugünkü önizleme kabı, kendi ekran işine (gelen kutusu kuyruğu, E7) kadar kendi eşiği ve davranışıyla kalır (ADR-0009 madde 5, ADR-0017 madde 2: 1024–1279 px'te listenin üstüne biner). Takvim'in Peek istisnası [ADR-0042](ADR-0042-takvim-turleri-ve-cizelge-kararlari.md) ile kalktı: Takvim'de kayıt kaynak ekranın içinde tam sayfa (`RecordContainer mode="page"`) açılır; geri ve Esc gün panelini ve seçili günü geri verir. Bu kap madde 3, 4, 6 ve 7'ye uyar. Kişi kaydı bu kapta da açılır. Görevler ve Duyurular da kendi ekran işlerine (E4, tam sayfa kayıt ve "3 / 25") kadar kaydı bugünkü Peek panelinde, listenin yanında açar (kendi eşiği: ≥1024 px ve ince imleç); bunun altında ve telefonda tam sayfa. Görev zinciri (madde 3) bu panelde yığılır: görevde basılan kayıt panelde bir basamak olur, başında "‹ görevin adı"; görevin paneli altında kapanır, Esc ve geri bağlantısı onu geri verir.

   *Düzeltme notu (2026-12-07, Fatih):* madde 9'daki "listenin yanında" değil, listenin üstünde: Görevler ve Duyurular'ın Peek paneli de panelin içinde listenin üstüne biner (kod ve DESIGN.md "Layout" bunu yazar; mutabakat ikinci koşu #82). Peek E4–E7'de kalkar.

10. **Kalıcı ölçüm.** Geçiş ekleyen ya da değiştiren her iş, gezinme yürüyüşüne satır ekler ve yürüyüşü geçirir.

## Alternatives considered

- **Sayfa geçişi + adlı geri (bugünkü model §3 kural 2).** Seçilmedi: geri yolu çalışsa bile menü ve liste değişiyor; Fatih'in Görevlendirme sırası itirazını çözmüyor ve en sık iş olan atamada (ayda 60–130) dört geçişi etkiliyor.
- **Her yerde tam sayfa, yalnız geri adları düzeltilir.** Seçilmedi: R1'i çözmez; Sıra'da karşılaştırma yapılan liste gözden kaybolur.
- **Kullanıcının seçtiği açılış biçimi (Notion ayarı).** Seçilmedi: on kişilik bir bölümde ayar yükü ve "üç yerde üç davranış" riski; biçim ekran tipine sabitlenir.
- **Salesforce gibi sekmeler.** Seçilmedi: telefonda karşılığı yok, portalın ölçeğine ağır.
- **Yığına sayısal derinlik sınırı.** Seçilmedi: tekrar eden kayıtta kısalma ve "Kendi ekranında aç" çıkışı aynı işi görüyor.

## Consequences

- Kopuk geçişlerin üç kök nedeni tek kuralla kapanır; E4–E7 spec'leri açılış biçimini bu tablodan alır, yorumlamaz.
- Sıra yan yana eşiğinde Onaylar ve Personel'in kuyruk yerleşimini kullanır; ayrı bir yan kap yoktur (E3.5 bilet 10; envanter sapma 1, Fatih 2026-12-06). Takvim ve Gelen kutusu kabı madde 9'daki istisnayla kalır. Görevler E4'te tam sayfa kayıt ve "3 / 25" ile kalır.
- ADR-0028 madde 1 kaynaksız açılış adresi olarak kalır; madde 2 ve 3 bu kararla değişir.
- ADR-0024 madde 3 ve 10 (kayıttan kişi/görev/sınava geçişin sayfa geçişi olması) bu kararla değişir: geçiş Onaylar'ın sağ bölmesinde yığılır.
- Gezinme modeli §3 kural 2 bu kararla değişir; §1'deki "Peek paneli kalkar" Sıra için geçerli kalır (kuyruk yerleşimi listenin üstüne binmez).
- Bakım: gezinme parçası tek yerde; yeni ekran kendi geçişini yazmaz. İkinci dönüş mekanizması (`previous-path.ts`, Hesap ve kayıt sayfaları) bu parçaya iner.

## Migration impact

- Kod: `src/components/entity/record-navigation-context.tsx`, `src/lib/record-links.ts` (saf adres; sunucu da kullanır), `src/components/entity/entity-link.tsx`, `open-record-address.ts`, `queue-address.ts`, `previous-path.ts`, `record-stack.ts`, `record-stack-step.tsx`, kayıt kapları ve kopuk geçişlerin tetikleri (E3.5 spec'i).
- Veri ve şema: yok.
- Belgeler: gezinme modeli §3, ADR-0024 ve ADR-0028 Status satırları, ekran listesi E4–E7 satırları, `DESIGN.md` gezinme bölümü, yardım metinleri, değişiklik günlüğü.
- Eski adresler (`/people/<id>`, `?peek=`, `?kayit=`) çalışmaya devam eder. `/points/<id>` ADR-0028'de Personel'e yönleniyordu; E3.5 bilet 13'ten beri Sıra'nın kişi seçimidir (aynı kişi, aynı kayıt, menü Sıra'da kalır).

## Evidence

- Spec: `docs/specs/2026-12-06-e3-5-gezinme-kurali.md`
- Ölçüm: `local-artifacts/olcum/e3-5-gezinme/` (`./kosu.sh`, `ozet.md`)
- Bulgular ve çıta: `.scratch/e3-5-gezinme-denetimi/bulgular.md`, `cita-uygulamalar.md`
- Bağımsız okuma (Sonnet orta efor, 2026-12-06): 3 engelleyici ve 11 önemli bulgu bu sürümde işlendi.
- Logbook: `docs/logbook/2026/2026-12-06-e3-5-gezinme-denetimi.md`
- Önceki kararlar: ADR-0009, ADR-0017, ADR-0024, ADR-0027, ADR-0028; gezinme modeli `docs/design/urun-temeli/gezinme-modeli.md`
