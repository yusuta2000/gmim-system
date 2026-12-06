# Hata kaçış analizi — Fatih'in düzeltmeleri hangi halkadan kaçtı

Tarih: 2026-12-06 · Sözleşme: [sozlesme.md](sozlesme.md) v2, "Yeni tasarım" adım 1 · Yöntem: defect escape analysis (DÖF/CAPA kök neden, ISO 9001 10.2).

**Sonuç önce.** 82 düzeltme bulundu (2026-11-30 → 2026-12-06). En çok kaçan halka **3, karar üretimi ve etki taraması** (18, %22). Sonra **6, doğrulama** (15) ve önerilen **8. halka, Fatih ile arayüz** (15). Hipotez yarım tuttu: halka 3 birinci; halka 4 dördüncü kaldı. Halka 7 birincil olarak az (5), ama düzeltmelerin **59'u daha önce yapılmış bir düzeltmenin tekrarı**. Yani en büyük kayıp, düzeltmenin kontrole dönüşmemesi.

## 0. Kaynaklar ve doygunluk

| Kaynak | Taranan | Nasıl | Çıkan düzeltme |
|---|---|---|---|
| Claude konuşmaları, ana proje klasörü | 25 jsonl | `jq`: `type=="user"`, `origin.kind=="human"`, yan zincir değil; metin + slash komut argümanı + `<system-reminder>` arkasındaki insan metni | 70 |
| Claude konuşmaları, worktree proje klasörleri (`…--claude-worktrees-*`) | 7 jsonl (insan mesajı 4'ünde) | aynı | 9 |
| Codex Desktop oturumları (`~/.codex/sessions`, cwd gmim-system) | 35 dosya; 6 etkileşimli okundu (9 `codex_exec`, 20 alt ajan: insan yok) | `response_item` user mesajı | 7 |
| `docs/logbook/2026/` | 36 dosya | "Fatih", "reddedildi", "ayrı tasarım kararı", "Remaining work" | 0 yeni (hepsi konuşmalarda var); açık döngü kanıtı |
| Bellek `memory/*.md` | 18 | feedback notları | 0 yeni; tekrar kanıtı |
| `~/.claude/ambition/duzeltmeler.md` (gmim satırları) | 12 | | 0 yeni; tekrar ve "açık" durumu |
| `.claude/skills/improve-ui/DUZELTMELER.md` | 20 satır | | 0 yeni (Codex oturumlarına götürdü) |
| `docs/decisions/ADR-*.md` | 29 | Context ve "yerine geçer / Superseded" | karar dönüşü kanıtı |

Konuşmalardaki 210 tekil insan mesajı tek tek okundu (çatal oturumların kopyaları çıkarıldı). Sayıya giren kayıt, aynı oturumda aynı kusur için birden çok mesajsa birleştirildi. Doygunluk: son eklenen iki kaynak (Codex, improve-ui defteri) 7 yeni kayıt getirdi; hepsi var olan 16 ders kümesinden birine düştü. Yeni küme çıkmadı.

Sayılmayan sınır kayıtlar (düzeltme değil soru ya da tercih): spec'leri neden bölüyoruz (2fe3fa85 12-01), "Mürekkep stilini de göster" (b1e660f5), "buna niçin gerek var" (e1bd8257 12-04 11:38), "biz bunları yerelde yapamıyor muyuz" (e1bd8257 16:55), "giremiyorum hesabıma" (b4dd4e6f 11-30; nedeni kayıttan çıkmıyor).

## 1. Düzeltme tablosu

Tür: G görsel · E etkileşim/gezinme · Ü ürün/kapsam · S süreç (S·sunum: teslim ve sunum) · D derinlik ("sığ").
Halka: 1 doğru/tek metin · 2 model/ekran tipi · 3 karar üretimi ve etki taraması · 4 bağlam dağıtımı, brif ve iş bölümü · 5 ortak taban değişikliği · 6 doğrulama · 7 öğrenme döngüsü · 8 Fatih ile arayüz (önerilen; §4).
Halka 7 birincil yalnız Fatih tekrarı açıkça söylediğinde; diğer tekrarlar son sütunda.

| # | Tarih | Kaynak | Alıntı | Ne düzeltildi | Tür | Halka | Neden kaçtı | Tekrar mı |
|---|---|---|---|---|---|---|---|---|
| 1 | 11-30 | b4dd4e6f | "sadece o bulunur sayfadaki erişilebilirlik üzerinden baktığın oluyor" | Erişilebilirlik = yerinde görme/atlama (Notion gibi), sayfa içi a11y değil | Ü | 8 | Çok anlamlı terim sorulmadan dar yorumlandı | ilk |
| 2 | 11-30 | b4dd4e6f | "bu repoların hepsini bir kontrol ettin mi, etmedin mi?" | Skill/repo taraması eksik | D | 3 | Taramanın kapsam ve doygunluk ölçütü yoktu | ilk |
| 3 | 11-30 | b4dd4e6f | "beni tam anlamamışsın… iki tıkla, üç tıkla, beş tıkla ulaşıyoruz" | ⌘K / tık sayısı yorumu yanlış | Ü | 8 | İlk düzeltmeden sonra örnek istenmeden yeniden yorumlandı | #1 |
| 4 | 11-30 | b4dd4e6f | "en büyük ambition tam kullanmadın gibime geliyor" | Plan masa başı; alet çalışmadı; rol görünürlüğü yok | D | 3 | Çok konulu mesajda çıta ve alet adımı atlandı | ilk |
| 5 | 11-30 | b4dd4e6f | "hayır doğru değil takvimde kim o işe görevlendirilmiş onu da görüyorum" | Ar.Gör başkalarının görevlendirmesini görüyor; ajan "doğru" demişti | Ü | 6 | İddia tek ekrana bakılarak verildi (rol kuralı AGENTS.md'de yoktu: 1 ikincil) | ilk |
| 6 | 11-30 | b4dd4e6f | "metacog skillerini aç dedim, sen hiç açmadın… spec yazdın mı?" | Skill'siz, spec'siz 10 maddelik iş sırası | S | 6 | Söylenen süreç adımı için kapı yoktu | ilk |
| 7 | 11-30 | b4dd4e6f | "aldığımız kararları… kaydetmiyoruz… tekrar tekrar yapmam gerekiyor" | Kararlar kayıtsız, sorular tekrar | S | 1 | Kararların tek yazılı yeri yoktu | ilk |
| 8 | 11-30 | b4dd4e6f | "abarttığın ve atladığın yer var… yan projemiz… düşünmeden mi konuştun" | Kurumsal yayın töreni; önceki "push yeter" sözüyle çelişki | Ü | 1 | Projenin ölçeği ve risk iştahı yazılı değildi | ilk |
| 9 | 11-30 | b4dd4e6f | "paralel gidebilecek işleri sıralı yapma" | İş sırası bağımlılığa bakmadan dizildi | S | 4 | İş bölümü kuralı yoktu | ilk |
| 10 | 11-30 | guvenlik wt 2107fb14 | "sdece takvime mi baktın işin neydi senin" | Güvenlik incelemesi tek ekrana daraldı; skill çağrılmadı | D | 3 | Kapsam listesi yoktu | #2 |
| 11 | 11-30 | tasarim-yonu wt 310a61df | "görmedeğim bir tasarıma nasıl evet diyebilirim? 4 ünü de göstermen lazım" | Karar görsel olmadan istendi | S·sunum | 8 | Karar için gösterim şart değildi | ilk |
| 12 | 11-30 | b4dd4e6f | "bunu tekrar hatırlatmak istiyorum… telefonla… anlaşılır vaziyette değil" | Telefon önceliği plandan düştü | Ü | 7 | Söylenen öncelik kayda geçmedi | önceki söz |
| 13 | 11-30 | guvenlik wt 2107fb14 | "Hayır, insanlara parolalarını biz vermiştik" | Güvenlik çıtası ve parola varsayımı yanlış | Ü | 1 | Ürün bağlamı yazılı değildi; varsayım sorulmadı | #8 |
| 14 | 11-30 | 310a61df | "en büyük sorunumuz burada şu: kopuklar… Hepsi birbirinden parça bölcük" | 20 pano ortak dil ve hareket modeli olmadan çizildi | E | 2 | Ortak model ve parça kurulmadan ekran ekran üretildi | ilk |
| 15 | 11-30 | 310a61df | "Ana oturum o zaman sana çok ama çok eksik göndermiş" | Brif usability isteğinin yalnız e-posta parçasını taşıdı | S | 4 | Brif konuşmanın bir parçasını taşıdı | ilk |
| 16 | 11-30 | 310a61df | "yüz tane şey çizdin… Garip, acayip metaforlar verip… konuşmayı bırak" | Çok seçenek, benzetme | S·sunum | 8 | ambition Adım 3 benzetme şartı; seçenek sınırı yok | #11 |
| 17 | 11-30 | 310a61df | "Alt ajanlar kullanman lazım, çünkü… kontekstine sığdıramazsın" | Büyük üretim tek bağlamda | S | 4 | İş bölümü kuralı yoktu | #9 |
| 18 | 11-30 | b4dd4e6f | "SUS… insanlara soramıyız" | Kullanıcı anketi önerildi; referanslar dağınık | Ü | 8 | Ürün kısıtı sorulmadan alanın varsayılanı uygulandı | #1 |
| 19 | 11-30 | b4dd4e6f | "gereksiz bir şekilde mesaj attığının farkında mısın şu anda?" | Yan oturuma önleyici mesaj; oturum tabloyu bozdu | S | 4 | Oturumlar arası mesaj kuralı yoktu | ilk |
| 20 | 11-30 | b4dd4e6f | "o tasarıma söylemen lazım ki bunu Linear üzerinden yapsın" | Linear kararı yan oturuma gitmedi | S | 4 | Karar dağıtımı yoktu | #15 |
| 21 | 11-30 | 310a61df | "Takvim takvim gibi değil… çok ai slop görünmesine sebep oluyor" | Hiyerarşi, renk, boşluk, kayık kutu; masaüstü/telefon ayrı | G | 6 | Prototip tasarım denetiminden geçmeden gösterildi | ilk |
| 22 | 11-30 | 310a61df | "kişiye tıklayınca en son yaptığı işler… onları da unutmamak gerek" | Var olan işlev yeni tasarımda kayboluyordu | Ü | 3 | Mevcut işlev envanteri çıkarılmadı | ilk |
| 23 | 11-30 | 310a61df | "claude md sildik nasıl onunla aynı olabilir" | Yanlış iddia | S | 6 | Dosya varlığı bakılmadan özetten iddia | #5 |
| 24 | 11-30 | 310a61df | "ben Canva'da… eskilerini görüyorum. Düzelt bunları" | Tuval güncel değil | S·sunum | 8 | Teslimin Fatih'in ekranında açıldığı doğrulanmadı | ilk |
| 25 | 12-01 | 81f85d3c | "göremiyorum açılmıyor canvas" | Tuval başka org'da, erişilemez | S·sunum | 8 | Erişim doğrulanmadan bağlantı verildi | #24 |
| 26 | 12-01 | 2fe3fa85 | "bunu direk takvimde değiştiremiyorum silip yapmam gerek sanırım" | Sınav düzenleme yok | E | 6 | Ekran eleştirisi iş yürüyüşü (düzenleme) içermedi | ilk |
| 27 | 12-01 | 2fe3fa85 | "ambition yazma çünkü repo sahibinde ambition skill i yoktur" | AGENTS.md'ye kişisel skill yazıldı | S | 1 | AGENTS.md'nin iki kişilik kapsamı yazılı değildi | ilk |
| 28 | 12-01 | 2fe3fa85 | "neden a adımını opus ile yapıyorsun sonnet yetmez mi" | Model seçimi | S | 4 | Model seçim kuralı yoktu | #17 |
| 29 | 12-01 | 2fe3fa85 | "kişi çıkış yap butonunu göremiyor… masaüstü ile telefon da aynı yapamayız" | Telefonda Hesap ve çıkış | E | 6 | Telefon yürüyüşü yoktu | #12 |
| 30 | 12-03 | e831c09e | "sen bu skilleri çağırmadan sloppy iş çıkarmış olabilirsin" | Tasarım skill'leri ve ui-sdk çağrılmadı | S | 6 | Skill çağrısının kanıtı istenmiyordu | #6 |
| 31 | 12-03 | e831c09e | "ui sdk… hazır şablon şeyleri vardı biz hiç onları kullanamadık mı?" | ADR-0004 kararı uygulamaya ulaşmadı | S | 4 | Karar brife/bilete girmedi | #30 |
| 32 | 12-03 | 2809c7e3 | "ui ux pro max skill inden bahsetmedin… araştırmada da eksiklik var" | Skill taraması dar | D | 3 | Tek arama, doygunluk yok | #2 |
| 33 | 12-03 | 7b57603f | "estetik ve motionı da ekleyelim… bizimki kaba… ai gelen yerleri de var" | Denetim eksenleri eksik | D | 3 | Eksen listesi işin bütününe göre kurulmadı | #4 |
| 34 | 12-03 | 7b57603f | "bazı yerlerde köşe kıvrımlı bazı yerlerde sivri" | Köşe tutarsız | G | 2 | Köşe ortak parçaya/token'a bağlı değildi | #21 |
| 35 | 12-03 | 7b57603f, 2809c7e3 | "üst bant vardı onu çıkarınca sağdaki yerin tasarımı kırıldı" | Kabuk değişince yüzen katmanlar kırıldı (ADR-0016) | G | 5 | Ortak kabuğun bağımlıları taranmadı | ilk |
| 36 | 12-03 | 7b57603f | "kodları review ettin mi? review skill çalıştır" | İnceleme atlandı | S | 6 | İnceleme kapısı yoktu | #30 |
| 37 | 12-03 | a7708d30 | "sonra telefona geçelim sanırı mhala tlfn yapmadın" | Telefon yine geride | Ü | 7 | Telefon her işin ölçütüne girmedi | #12 |
| 38 | 12-03 | 2809c7e3 | "ajana göre normal olan ama benim şimdi gördüğm şeyler var" | Ajan telefonu kendisi denetlemiyor | S | 6 | Telefon denetimi aletsiz | #29 |
| 39 | 12-03 | efceacef, 1c5c965c | "sen önerini çizmemişsin… neye karar veriyorum diye arada kaldım" | Öneri sözle anlatıldı | S·sunum | 8 | Rapor seçenekleri çizmeyi istemiyordu | #11 |
| 40 | 12-04 | e520b620 | "skill i doğru düzgün yüklemiyorsun" | Codex'e skill bağlama doğrulanmadı | S | 6 | Kurulumdan sonra görünürlük denenmedi | ilk |
| 41 | 12-04 | Codex 07-42-13 | "spec yazmamış mıydın?" | Spec'siz uygulama | S | 4 | Spec-önce kuralı Claude belleğinde, Codex'in okuduğu yerde değil | #6 |
| 42 | 12-04 | b4118157 | "bu şekilde salak saçma bir ui mı öneriyorsun?" | Görev penceresi önerisi özensiz, ayrıntı uydurma | G | 6 | Çizim bakılmadan gönderildi | #21 |
| 43 | 12-04 | Codex 07-42-13 | "bu sahte olanlarda o yüzden doğru şekilde değerlendiremiyorum" | Staging verisi gerçek hacmi taşımıyor | S | 6 | Doğrulama verisi gerçeği temsil etmiyordu | ilk |
| 44 | 12-04 | b4118157 | "nerede html?"; "html de neyi önerdiğini gösterdiğini bile anlamıyorum" | Rapor görünmez ve okunmaz | S·sunum | 8 | Teslim yeri ve okunurluk denetlenmedi | #24 |
| 45 | 12-04 | 22daa424 | "ben sana bana soru sor demedim skill i niye çağırdım" | ambition anlaşması improve-ui akışını bozdu | S | 1 | ambition-önce kuralı ile skill akışı arasında öncelik yazılı değil | ilk |
| 46 | 12-04 | Codex 08-40-55 | "yine yeni bir ekrana gittim, yine kayboldu" | Personel'den göreve geçince kişi kayboluyor | E | 2 | Kaydın nerede açılacağı modeli yoktu | #14 |
| 47 | 12-04 | Codex 08-40-55 | "diğer her yerden kopuk bir şey oluşturdun yani tasarımı daha kötü yaptın" | Taslak portalın gezinme/odak düzeninden ayrıldı | E | 3 | Var olan kalıp taranmadı | #14 |
| 48 | 12-04 | 22daa424 | "bak aynı sorun bunun aynısını önceki oturum da yaptı" | Arşivlenen önerinin aynısı yeniden çizildi | D | 7 | Önceki ret kontrole dönmemişti | #42 |
| 49 | 12-04 | 22daa424 | "bana linear örneğini gösterdiğin halde… iki farklı oturumda da yaptın" | Açılır liste elle konumlandı, metni örttü | G | 6 | Çizim ölçülmeden gönderildi | #42 |
| 50 | 12-04 | Codex 08-40-55 | "önerini niye göstermiyorsun da hala konuşuyorsun?" | Öneri gösterilmedi | S·sunum | 8 | Rapor biçimi ajana göre değişiyor | #39 |
| 51 | 12-04 | 22daa424 | "bunu durmadan önerip durma her seferini sorunu çözmek için dış göz diyorsun" | Kök neden "bir göz daha" ile kapatıldı | S | 7 | Ders kontrol yerine kişi ekliyor | ilk |
| 52 | 12-04 | Codex 11-37-31 | "benim mesajımda birden fazla sorundan bahsettim… Onları hesaba katmamışsın" | Çok maddeli istekten tek madde alındı | Ü | 8 | İstek madde madde çıkarılmadı | #4 |
| 53 | 12-04 | 4c3f47f7, e1bd8257 | "önerini sığ buldum… olayı çözmek yerine yeni özellik eklemeyi öneriyorsunuz" | Gezinme önerisi yamalardan oluşuyor | D | 3 | Bütüncül tarama yok | #4 |
| 54 | 12-04 | e1bd8257, Codex 11-37-31 | "dediği şeyi bulmak için bir yerde hiç bulamıyoruz diğer yerde zilyon adım" | Kişinin görevi Personel'de ve Görevler'de bulunamıyor (eski spec kararları) | E | 2 | Ekran tipleri ve nesne modeli yoktu | #46 |
| 55 | 12-04 | e1bd8257 (`/improve-ui` argümanı) | "bu önerini göstermedin bile" | Öneri gösterilmedi | S·sunum | 8 | #39'un dersi oturuma taşınmadı | #39 |
| 56 | 12-04 | e1bd8257 | "diğer yeri kısaltmak zorunda kalacaksın… bodoslama bir karar vermişsin" | Yan bölme bütün listelere; satırlar sıkıştı | E | 3 | Kararın genişlik etkisi diğer ekranlarda taranmadı | #35 |
| 57 | 12-04 | e1bd8257 | "Sadece Ambition skillini bana üç cümle söylemek için kullanıyoruz" | Çıta ve uzman aleti yok | D | 7 | #4 dersi skill'e işlenmemişti | #4 |
| 58 | 12-04 | e1bd8257 | "Nesne odaklı arayüz tasarımı diyorsun mesela. Bak, bunu hiç daha önce bahsetmedin" | Ürün/nesne modeli kurulmamış | Ü | 2 | Ekranlar model olmadan yamalandı | #14 |
| 59 | 12-04 | e1bd8257 | "Sadece 'bu puan nereden geldi' diye soran olmasın. Çok dar kalmış" | Amaç tek ölçüte indirildi | Ü | 8 | Amaç rol başına okunmadı | #1 |
| 60 | 12-04 | e1bd8257 | "Linear mı daha uygun… tekerleyi burada yeniden keşfetmiyoruz" | Çıta görünüşten seçildi, alanın ürünlerinden değil | D | 3 | Çıta alanın ürün ailesinde aranmadı | #32 |
| 61 | 12-04 | e1bd8257 | "temsilci aynı zamanda argör… zaten buna benzerini söylemiştim" | Rol modeli | Ü | 1 | Söylenen kayda geçmedi | #7 |
| 62 | 12-04 | e1bd8257 | "bu sıralama bir ynalış anlaşılma var gibi… 1. sırada en az puanı olan" | "Sıra" terimi ters anlaşılıyor | Ü | 1 | Sözlük yoktu | ilk |
| 63 | 12-04 | e1bd8257 | "gözetmenlik zaten sınav oluyor" | Alan modeli | Ü | 1 | Sözlük yoktu | #62 |
| 64 | 12-04 | e1bd8257 | "tam hayal edemedim ve karar veremedim" | Seçenekler karşılaştırmalı gösterilmedi | S·sunum | 8 | Gösterim şart değildi | #39 |
| 65 | 12-04 | e1bd8257 | "yazı hiyerarşi ve daha nicesi… slop şekilde yapılamsı çekincem oluştu" | Prototip elle CSS; 3 DESIGN.md kuralı çiğnendi | G | 4 | Prototip brifine gerçek parçalar ve DESIGN.md girmedi | #42 |
| 66 | 12-04 | e1bd8257 | "superpowers diyorsun ama… ben bu skilleri kaldırmıştım" | Belgelerde eski klasör adı | S | 1 | Belge yolu güncel tutulmadı | #7 |
| 67 | 12-04 | e1bd8257 | "senin contextin %59… 7 tane spec… yazamazsın" | Bütün spec'ler ana oturuma yüklendi | S | 4 | İş bölümü kuralı yoktu | #17 |
| 68 | 12-05 | 3da87106 | "onaylar ekranı hala aynı eski halinde niye öyle?"; "neden maine birleştirmedin?" | E1 main'de değilken E2 açıldı | S | 4 | Yan oturumun temeli denetlenmedi | #15 |
| 69 | 12-05 | 3da87106 | "bu bizim konuştuğumuz gibi değil"; "1280 altında da öyle… düzgünce bak" | Onaylar yan yana eşiği modelden saptı | E | 3 | ADR-0024 eşiği modele karşı taranmadı | #56 |
| 70 | 12-05 | 3da87106 | "fare ile aşağı yukarı yapamıyorum bu sayfada" | Bayat önbellek, kaydırma bozuk | E | 6 | Doğrulama Fatih'in açtığı sunucuda yapılmadı | ilk |
| 71 | 12-05 | e2 wt e43be84d | "skill ini aktif etmiş miydin ana oturum context verdikten sonra?" | implement-spec yan oturumda çağrılmadı | S | 4 | Brif skill çağrısını şart koşmadı | #30 |
| 72 | 12-05 | 3da87106 | "bunu hangi ui ux skilli ile kontrol edip karar verdin?" | Spec'te görsel biçim skill'siz yazıldı | S | 3 | Spec biçimi tasarım skill'i olmadan karar yaptı | #30 |
| 73 | 12-05 | e2 wt e43be84d | "anlatmak istediği niyeti unutuyorsun ve kafandan bir şeyler yapıyorsun sırf yapmak için" | Sapma çubuğu ve şeridi reddedildi | G | 3 | Biçim niyet cümlesi olmadan seçildi | #72 |
| 74 | 12-05 | 3da87106 | "zaten spec yapman için olan skill i çağırdım… ambition mu to spec skill i mi?" | ambition anlaşması to-spec akışını bozdu | S | 1 | #45'teki öncelik hâlâ yazılı değildi | #45 |
| 75 | 12-05 | b7bda94a | "bu şekilde olunca personel sayfasından kopmuş oluyorum" | Takvimini gör kaynak ekranı kaybettiriyor | E | 3 | ADR-0028 "tek adres" kararı geçişleri taramadı | #46 |
| 76 | 12-05 | b7bda94a | "kişiye tıklıyorum ve personel sayfası açılıyor… kopukluk oluyor" | Görevlendirme sırasından kişiye geçiş kopuk | E | 3 | Aynı karar, aynı tarama eksiği | #75 |
| 77 | 12-05 | b7bda94a | "hayır başlatma ilk önce bulup sonra toplu spec ticket" | Tek tek yama önerildi | S | 3 | Önce bütün örnekleri bulma adımı yoktu | #53 |
| 78 | 12-06 | 0c5fad15 | "sözleşmeyi ben göremiyorum tıklayacak bir şey de yok" | Sözleşme bağlantısız, gitignored klasörde | S·sunum | 8 | Teslim bağlantısı şart değildi | #24 |
| 79 | 12-06 | e185885b | "bütüncül ui ux tasarım dilimize uygun mu yapıldı?" | Sıra yan kabı, 1280'de iki satır (sözleşme §1) | G | 3 (4, 5 ikincil) | ADR-0029 Sıra'ya ayrı satır yazdı; QueueLayout taranmadı | #56 |
| 80 | 12-06 | e185885b | "hayır eksik bakıyorsun… neleri tercih etmişiz diye bakmıyorsun" | Öz-denetim DESIGN.md kararlarına karşı değil | D | 6 | Denetimin kaynağı genel ilke, bizim kararlarımız değil | #21 |
| 81 | 12-06 | e185885b | "design md eski mi çelişkili mi?" | DESIGN.md ADR'lerin gerisinde | S | 1 | Karar ile sonuç metni ayrı yaşıyor | #7 |
| 82 | 12-06 | e185885b | "sadece design md sorunumuzu çözecek mi? çok sığ baktın gibime geliyor" | Öneri tek katmana indi | D | 3 | Geçmiş düzeltmeler ve öbür halkalar taranmadı | #53 |

## 2. Sayılar

**Halka başına** (n = 82):

| Halka | Sayı | % |
|---|---|---|
| 3 Karar üretimi / etki taraması | 18 | 22,0 |
| 6 Doğrulama | 15 | 18,3 |
| 8 Fatih ile arayüz (önerilen) | 15 | 18,3 |
| 4 Bağlam dağıtımı / iş bölümü | 12 | 14,6 |
| 1 Doğru / tek metin | 11 | 13,4 |
| 2 Model / ekran tipleri | 5 | 6,1 |
| 7 Öğrenme döngüsü (birincil) | 5 | 6,1 |
| 5 Ortak taban değişikliği | 1 | 1,2 |

**Tür başına:** süreç 37 (bunun 10'u sunum/teslim) · ürün/kapsam 15 · derinlik 11 · etkileşim/gezinme 11 · görsel 8.

**Güne göre:** 11-30: 24 · 12-01: 5 · 12-03: 10 · 12-04: 28 · 12-05: 10 · 12-06: 5. Tepe günler yeni bir yöntemin ilk günü (tasarım yönü; improve-ui ve ürün temeli).

**Tekrar.** 82 düzeltme 16 ders kümesine ve 7 tekil kayda düşüyor. 16 küme en az iki kez görüldü; bunlar 75 düzeltmeyi kapsıyor. İlk görülmeler çıkarılınca **59 düzeltme (%72) daha önce verilmiş bir dersin tekrarı**.

| Ders kümesi | Kayıtlar | Adet |
|---|---|---|
| A. Öneri gösterilmedi / teslim görünmüyor | 11, 16, 24, 25, 39, 44, 50, 55, 64, 78 | 10 |
| B. Öneri sığ: çıta, alet, bütün taranmadı | 2, 4, 10, 32, 33, 53, 57, 60, 77, 82 | 10 |
| E. Görsel özensiz ("slop"), çizim bakılmadan | 21, 34, 42, 48, 49, 65, 80 | 7 |
| F. Kayıt/geçiş kopuk, kişi kayboluyor | 14, 46, 47, 54, 58, 75, 76 | 7 |
| D. Skill ya da süreç adımı çağrılmadı | 6, 30, 31, 36, 41, 71 | 6 |
| H. İstek dar ya da yanlış anlaşıldı | 1, 3, 18, 52, 59 | 5 |
| C. Telefon unutuldu / denetlenmedi | 12, 29, 37, 38 | 4 |
| G. Yerleşim/genişlik kararının etkisi taranmadı | 35, 56, 69, 79 | 4 |
| I1. Tek güncel metin yok | 7, 61, 66, 81 | 4 |
| K. Yan oturuma yanlış/eksik bağlam | 15, 19, 20, 68 | 4 |
| L. İş bölümü, model, alt ajan | 9, 17, 28, 67 | 4 |
| I2. Proje ölçeği/risk iştahı | 8, 13 | 2 |
| J. ambition ile skill akışı çatışıyor | 45, 74 | 2 |
| M. Alan terimi / sözlük | 62, 63 | 2 |
| N. Doğrulanmamış iddia | 5, 23 | 2 |
| P. Görsel biçim niyetsiz ve skill'siz | 72, 73 | 2 |
| Tekil | 22, 26, 27, 40, 43, 51, 70 | 7 |

**Açık döngüler (halka 7'nin ikinci kanıtı):**
- `~/.claude/ambition/duzeltmeler.md`: gmim satırlarının 6'sı "Durum: açık".
- `.claude/skills/improve-ui/DUZELTMELER.md`: 20 satırın 6'sı "açık". Bunlardan "spec yazmamış mıydın" (#41) ve "önerini gösterme" (#39→#50, #55) açıkken tekrar etti.
- Logbook'ta ertelenip kapanmayanlar: E1 kuyruk satırı 61 px "ayrı tasarım kararı" (`2026-12-04-e1-onaylar-kuyrugu.md:54`); renk turunun 6 görsel bulgusu "yapılmadı" (`2026-12-04-renk-ve-koyu-tema.md`); E2'nin "DESIGN.md'ye dokunan beş bulgusu, Fatih'in kararı" (`2026-12-05-e2-gorevlendirme-sirasi.md`). Hiçbirinin kapandığı kayıt yok.
- Karar dönüşü: ADR-0022 (12-04) → ADR-0028 (12-05) "Superseded" → ADR-0029 (12-06) 0028'in iki maddesini değiştiriyor. ADR-0016/0017 (Peek listenin üstüne biner) → ADR-0024. Değişen 0024 ve 0028 hâlâ "Accepted".

## 3. En büyük üç halkanın kök nedeni (5 neden)

### Halka 3 — karar üretimi ve etki taraması (18)

1. Neden Fatih düzeltti? Öneri ya da ADR var olan bir şeyi kırdı (#56, #69, #75, #79) ya da sığdı (#53, #60, #82).
2. Neden kırdı? Karar tek ekranın, tek senaryonun merceğiyle yazıldı. Kararın dokunduğu öbür ekranlar, parçalar ve önceki ADR'ler listelenmedi.
3. Neden listelenmedi? ADR ve spec şablonunda "neyi etkiler" bölümü kanıt istemiyor. Yazan kendi kararını tarıyor.
4. Neden yazan tarıyor? Kararın ikinci okuru yok; "dış göz" kod yazıldıktan sonra geliyor (#51) ve çizimi değil kodu okuyor.
5. Neden böyle? Süreç hızlı ilerlemek için kurulmuş (ADR-0003 hafif süreç); karar adımı yayına göre ucuz sayılmış. Oysa üç günde üç ADR birbirini değiştirdi.

**Yakalayacak kontrol:**
- ADR/spec şablonunda zorunlu "Etki taraması" tablosu: etkilenen ekranlar (gezinme yürüyüşünden), kullanılan design-system parçaları (`rg` çıktısı), değişen önceki ADR maddeleri, çıta ürünü (kaynağından açılmış ekran görüntüsü).
- `docs:check` tablo boşsa düşer. Değişen ADR'nin Status satırı işaretlenmezse düşer.
- Tabloyu yazmayan bir alt ajan imzalar.

### Halka 6 — doğrulama (15)

1. Neden Fatih düzeltti? Gösterilen iş bakılmadan geldi: çizim (#42, #49), telefon (#29, #38), iddia (#5, #23), skill çağrısı (#30, #36).
2. Neden bakılmadı? Doğrulama, ajanın "bitti" demesine bağlı. Neyin kanıtlanacağı işe göre yazılmıyor.
3. Neden yazılmıyor? Kapılar tek düze: test + build. Görsel, telefon ve "skill çağrıldı mı" için makine kapısı yok.
4. Neden yok? Görsel kapı insan gözüne bırakıldı (sözleşme v2 halka 6). Fatih masaüstünde bakıyor; kullanıcıların çoğu Android'de.
5. Neden böyle? Doğrulama, ajanın kendi ölçütüyle kuruluyor; DESIGN.md kararları ve gerçek veri (#43) ölçütün içinde değil (#80).

**Yakalayacak kontrol:**
- İş sonu kanıt listesi. Her satır bir komut çıktısı olur:
  - Playwright yürüyüşü 1440/1280/390 px ve iki rol;
  - Android öykünücüsü görüntüsü;
  - DESIGN.md adlı kurallarına karşı kalıp testi;
  - konuşma kaydından skill çağrı listesi;
  - her "doğru/aynı" iddiasının yanında komut.
- Fatih'e iş, bu liste dolmadan gitmez.

### Halka 8 — Fatih ile arayüz (15, önerilen)

1. Neden Fatih düzeltti? Ya isteği yanlış anlayan bir iş geldi (#1, #3, #52, #59) ya da iş geldi ama görülemedi veya okunamadı (#24, #25, #39, #44, #78).
2. Neden yanlış anlaşıldı? Uzun, sesle yazılmış, çok maddeli mesajlar tek bir yoruma indirildi. Yorum Fatih'e geri okunmadı.
3. Neden görülemedi? Teslim yeri her seferinde değişti: tuval başka org'da, `$TMPDIR`, `.scratch/`. Öneri sözle anlatıldı.
4. Neden her seferinde değişti? Sunum kuralı skill'lerde dağınık (ambition Adım 3, improve-ui adım 5). Ajan değişince kural taşınmıyor; Codex'te hiç yok.
5. Neden halka 1–7 yakalamadı? Zincir istek anlaşıldıktan sonra başlıyor, Fatih okumadan önce bitiyor. İki uç sahipsiz.

**Yakalayacak kontrol:**
- İşe başlamadan geri okuma: isteğin madde listesi, her madde bir satır. Madde sayısı Fatih'in mesajındaki istek sayısına eşit olur.
- Teslim kapısı:
  - tıklanabilir, git içindeki bir yol;
  - karar istenen her seçenek çizili;
  - Fatih'in ekranında açıldığı denenmiş (tarayıcı aracıyla).
- Bu kural AGENTS.md'de durur, skill'de değil. Böylece Codex de okur.

## 4. Sekizinci halka: gerekçe

Yedi halka, "ne yapılacak" bilindikten sonraki üretim zincirini anlatıyor. 15 düzeltme bu zincirin iki ucunda oluştu:
- **giriş:** isteğin anlaşılması (#1, #3, #18, #52, #59);
- **çıkış:** sonucun Fatih'e karar verilebilir biçimde ulaşması (#11, #16, #24, #25, #39, #44, #50, #55, #64, #78).

Bunlar halka 1–7'ye zorla yazılsaydı en çok halka 6'ya düşerdi. O zaman halka 6'nın payı %37'ye çıkardı. Bu da üretim doğrulamasıyla iletişim hatasını karıştırırdı; ikisinin kontrolü farklıdır (test ve yürüyüş ile geri okuma ve teslim kapısı). Ayrıca bu küme en sık tekrar eden ilk iki dersten biri (A: 10 kayıt). Ayrı bir halka olarak sayılmazsa kontrolü de olmaz.

## 5. Hipotezle karşılaştırma

Sözleşmenin hipotezi: "en çok 3 ve 4, sonra 7".

| İddia | Sonuç | Kanıt |
|---|---|---|
| Halka 3 en çok | **Tuttu** | 18, birinci |
| Halka 4 en çok | **Tutmadı** | 12, dördüncü; 6 ve 8 önde (15'er) |
| Sonra 7 | **Birincil olarak tutmadı, tekrar yükü olarak fazlasıyla tuttu** | Birincil 5; ama 82'nin 59'u tekrar; 16 dersin 16'sı da en az bir kez yeniden düzeltildi |

Hipotezin kaçırdığı iki şey:
- halka 6'nın ağırlığı;
- iletişim uçlarının (halka 8) ağırlığı.

Halka 5 beklenenden küçük (1). Sözleşmedeki `RecordPanel side` kipi Fatih'in düzeltmesi olarak değil, ajanın kendi bulgusu olarak geçiyor; bu yüzden sayıya girmedi.

## 6. Ölçemediklerim

- **Ekran görüntüleri okunmadı.** Birçok düzeltme bir resme işaret ediyor ("burada sorun ne?", "bu niye böyle?"). Kusur, önceki asistan mesajından ve kayıtlardan çıkarıldı. Resimsiz sınıflama bir iki kaydı yanlış türe koymuş olabilir.
- **Tek sınıflayıcı.** Halka ve küme atamaları benim yargım; ikinci bir okur yok. Etkisi en çok 3 ile 6 arasındaki ve 1 ile 8 arasındaki sınırda. Önerim: işi yapmamış bir ajan 82 satırı halka sütunu gizli olarak yeniden sınıflasın; uyum oranı (Cohen kappa) hesaplansın.
- **Bağlam sıkıştırması.** 310a61df, e831c09e, e520b620, e1bd8257 ve abaf70e6 sıkıştırıldı. Sıkıştırmadan önceki insan mesajları kayıtta duruyor, ama bazı asistan cevapları yalnız özetten okunabildi.
- **Codex'in alt ajan ve `exec` oturumları** (29 dosya) insan mesajı taşımadığı için okunmadı. Codex Desktop'ta Fatih'in görmediğim bir oturumu varsa eksik kalır.
- **Örtük düzeltme.** Fatih'in bir öneriyi sessizce değiştirmesi ("B yap kurallara uygun şekilde" gibi) düzeltme sayılmadı. Gerçek sayı daha yüksek olabilir.
- **Bedel.** Her kaçışın token, süre ya da yeniden iş bedeli ölçülmedi. Hangi halkanın en pahalı olduğu bu yüzden bilinmiyor; sayı en sık olanı gösteriyor, en pahalıyı değil.
- **11-30 öncesi.** Temmuz–Kasım logbook'larında Fatih düzeltmesi kaydı yok. O dönemin konuşmaları bu klasörde değil.
- **Claude ile Codex ayrımı.** Kayıtlar kaynağa göre işaretli, ama ajan türüne göre ayrı yüzde çıkarılmadı (Codex kaynaklı 7 kayıt).

## Dışarıda kalan

- Kappa ile ikinci okur sınıflaması: en güvenilir sonuca giden üst seçenek; bedeli bir alt ajan turu.
- Kaçış başına bedel tahmini (yeniden yapılan commit, oturum süresi): kayıtlardan çıkarılabilir; bu turda yapılmadı.
- Kontrollerin uygulanması ve E4'te etkinlik ölçümü sözleşmenin adım 3'ü; bu belgenin işi değil.
