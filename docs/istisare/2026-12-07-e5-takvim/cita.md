# E5 Takvim: çizelge panosu çıtası (Deputy, When I Work, Planning Center)

Tarih: 2026-12-07. Yöntem: herkese açık yardım sayfaları okundu; kod, hesap, giriş yok.
İşaretler: **[doğrulandı]** sayfa metninden okundu; **[arama özeti]** sayfa okunamadı, yalnız arama sonucu özetinden; **[belgede yok]** okunan sayfada geçmiyor; **[çıkarım]** yorum.

## Okuma durumu

| Ürün | Durum |
|---|---|
| When I Work | Yardım sayfaları okundu. |
| Planning Center Services | "Matrix" belgede VAR (iddia doğrulandı). Okunan: set-up (numaralı adres), auto-schedule, changelog, blog. `use-the-matrix-to-schedule` ve `introduction-for-schedulers` sayfaları 404 verdi (yalnız arama özeti ve numaralı adres). |
| Deputy | `help.deputy.com` otomatik okumaya 403 verdi; bırakıldı. Yalnız arama özeti ve `deputy.com` blog sayfaları kullanıldı. |

## Ortak kalıp

1. **Yönetici panosu ızgaradır, çalışanın görünümü listedir.** Yönetici bir ızgarada (kişi, pozisyon veya etkinlik ekseni) toplu bakar; çalışan varsayılan olarak "benim vardiyalarım" listesini görür.
2. **Eksen seçilebilir.** Aynı veri "kişiye göre", "pozisyona göre", "yere göre" gruplanır (When I Work: Users/Position/Job Site/Coverage; Deputy: alan ve kişi odaklı görünümler; Planning Center: sütun = plan, satır = ekip/pozisyon).
3. **Boş yer ayrı bir satır/etikettir, sayı yalnız toplamda.** Boş vardiya kendi satırında ya da "OpenShift" etiketiyle ilgili satırında durur; saat toplamı ayrı gösterilir.
4. **Boş yer ile onay bekleyen ayrı simgelidir.** Onay gerektiren açık vardiya özel simge taşır (When I Work, Deputy).
5. **Atamada çakışma sürüklerken ya da seçerken uyarılır.** İzin, müsaitlik, haftalık üst saat, başka vardiya çakışması işaretlenir; engel değil uyarıdır (When I Work), otomatik atamada ise eleme ölçütüdür (Planning Center).
6. **Çalışan kendi görünümünde maliyet/toplam ve başkasının ayrıntısını görmez**; görünürlük işletme ayarıyla açılıp kapanır (Deputy, When I Work "All Shifts" gizlenebilir).
7. **Yayınlama adımı vardır** (When I Work "Publish & Notify", Deputy yayınlanmış/yayınlanmamış durum): yönetici taslakta çalışır, çalışan yalnız yayınlananı görür.
8. **Mobil panoda ızgara yok, hafta bazlı liste + şerit takvim vardır** (When I Work).

**Ayrışan yerler:** Deputy ve When I Work vardiya (saat aralığı) tabanlıdır; Planning Center etkinlik × pozisyon tabanlıdır ve "gerekli kişi sayısı" kavramı vardır, bizim "sınav N gözetmen ister" modeline en yakını odur. Adayı sıralama: Planning Center "en uzun süredir görev almayan" kuralını belgeler; diğerlerinde sıralama ölçütü belgede yok.

---

## 1. When I Work

1. **Eksenler, varsayılan, aralık [doğrulandı].** "As" menüsüyle Users (her kişi bir satır), Position (satır = pozisyon, vardiya sayısıyla), Job Site, Coverage (zaman sıralı liste, boşluk görmek için) görünümleri. Zaman: Gün, Hafta (varsayılan), 2 Hafta, Ay. Kaynaklar: https://help.wheniwork.com/articles/schedule-views-computer ; https://help.wheniwork.com/articles/user-view-reference-guide
2. **Boş yer [doğrulandı].** Users görünümünde "OpenShifts" satırı kişi satırları gibi ayrı satırdır; Position/Job Site görünümlerinde ilgili satırda "OpenShift" etiketiyle. Açık vardiya saatleri toplam satırında ayrı sayılır (haftalık toplam yanındaki açılır menü: yalnız açık, ya da atanan + açık). Mobilde OpenShifts sekmesi yalnız doldurulmamış vardiyaları ve açık saat toplamını gösterir. Kaynaklar: yukarıdakiler + https://help.wheniwork.com/articles/schedule-views-iphoneipad
3. **Panodan işler [doğrulandı].** Hücreye tıkla, şablondan ya da özel vardiya ekle; Ctrl/Cmd + sürükle ile kopyala; önceki gün/hafta ya da bir kişinin vardiyalarını kopyala; vardiyayı başka kişiye sürükleyerek yeniden ata (ayrı "swap" özelliği belgede yok); toplu düzenle; görünümdeki bir kişinin vardiyalarını sil; "Publish & Notify". Sürüklerken hedef kişinin nitelikli mi, çakışması var mı simgeyle gösterilir; izin ve müsaitlik (tercih edilen/müsait değil) hücrede işaretlenir. Açık vardiya atarken "View who's currently eligible" nitelikli kişileri listeler; uygunluk: pozisyon etiketi, yayınlanmış vardiyada olmamak, onaylı izin olmamak. Haftalık üst saat aşılırsa "Scheduling Concerns" uyarısı. Kişi başı "Scheduled / Maximum" saat göstergesi var. Aday listesinin hangi sırayla dizildiği **[belgede yok]**. Kaynaklar: https://help.wheniwork.com/articles/scheduler-reference-guide-computer ; https://help.wheniwork.com/articles/scheduling-an-openshift-computer/ ; user-view-reference-guide
4. **Kabul/ret, onay bekleyen [doğrulandı].** Varsayılan: ilk uygun kişi alır. "Pick-up approval" açıksa çalışan istek gönderir, yönetici istekleri görüp kişiyi seçer; bu vardiyalar zamanlayıcıda özel simgeyle görünür. Kaynaklar: https://help.wheniwork.com/articles/how-openshifts-work/ ; scheduling-an-openshift-computer. (Atanmış vardiyanın "kabul/ret"i: belgede yok; yalnız çalışanın haftalık "confirm shifts" eylemi ve kişi satırında "tümü onaylı/bazıları onaylı" göstergesi geçiyor.)
5. **Çalışan görünümü [doğrulandı].** Mobilde varsayılan "My Shifts" (haftalık, günlük ve haftalık saat); "All Shifts" işveren tarafından gizlenebilir ya da yalnız çalışanın pozisyonlarına sınırlanabilir; "OpenShifts" yalnız niteliği tutan boş vardiyalar. Yönetici mobilde "All Shifts" ile açılır, "My Shifts" ile kendi çizelgesine bakar (üstte ek haftalık saat toplamı). Kaynaklar: https://help.wheniwork.com/articles/schedule-views-for-employees-iphone-ipad ; schedule-views-iphoneipad
6. **Mobil yönetici [doğrulandı].** Izgara değil: haftalık liste; üstte hafta şeridi (gün noktası = o gün vardiya var, kaydırarak hafta değişir, aşağı çekince ay); üç sekme (All Shifts / OpenShifts / My Shifts); günlük ve haftalık toplamlar; Ekle düğmesi. Kaynak: schedule-views-iphoneipad
7. **Süzme [doğrulandı].** Konum/takvim, iş yeri, pozisyon, kişi, etiket; mobilde aktif süzgeç sayısı rozetle. "Yalnız boş yerler": web'de açık vardiyaları vurgulayıp boşluk bulma (reference guide), mobilde ayrı OpenShifts sekmesi. Kaynaklar: scheduler-reference-guide-computer ; schedule-views-iphoneipad

## 2. Planning Center Services (Matrix)

1. **Eksenler, varsayılan, aralık.** Matrix var **[doğrulandı]**: birden çok planı yan yana gösteren ızgara; her plan bir sütun; ekip bölümleri ve pozisyonlar satırlar (satırların açık tarifi sayfada yok; "bölüm = ekip, pozisyonları açılır" ilgili özetten, **[çıkarım]**). Gösterilecek plan sayısı sayıyla ya da tarih aralığıyla ayarlanır; tercih tarayıcıda hizmet türü başına saklanır; "Condensed" daha çok sütun sığdırır. Kaynaklar: https://help.planningcenter.com/en/139474-set-up-the-matrix.html ; https://www.planningcenter.com/blog/2023/01/the-matrix-reloaded-new-features-to-help-plan-church-services-weeks-ahead
2. **Boş yer [doğrulandı].** "Needed positions": her pozisyon için kaç kişi gerektiği önceden girilir; yer boşsa pozisyon orada durur. "Show All Positions" ile hiç ihtiyaç girilmemiş boş pozisyonlar da görünür ve kişi sürüklenebilir. Otomatik atamada kimse uygun değilse pozisyonda "Nobody found" yazar. Kaynaklar: https://www.planningcenter.com/changelog/services/10770378663579-new-show-all-positions-in-the-matrix ; https://help.planningcenter.com/en/142881-auto-schedule-your-team.html ; https://help.planningcenter.com/en/138435-introduction-for-schedulers.html. Boş yerin renk/sayı gösterimi **[belgede yok]**. Standart raporlarda "needed" ve reddedenler görünmez, özel raporda eklenebilir (arama özeti: https://help.planningcenter.com/en/create-matrix-reports.html, okunamadı).
3. **Panodan işler.** Plan içinden dört yol **[doğrulandı]**: kişi ekle, şablon içe aktar (rotasyon), gerekli pozisyon sayısı, otomatik atama. Matrix'ten birkaç planı birden planlama ve kişilere tek e-posta **[doğrulandı]** (introduction-for-schedulers). Planı Matrix'ten çıkarma (eksi simgesi), kişiyi "Target" ile tüm sütunlarda sarı vurgulama (sıklık görmek için) **[doğrulandı]** (set-up-the-matrix, blog). Otomatik atama kuralları **[doğrulandı]**: blokaj (izin) olanı, çakışan zamanda başka yerde atanmışı, o planı reddetmişi, ekip sıklık sınırına ulaşmışı atlar; kalanlarda önce tercih eşleşmesi, sonra en uzun süredir görev almayan; eşitlikte rastgele; web'de geri al. Yalnız yetkili planlayıcı, kendi ekipleri için. Kaynak: 142881-auto-schedule-your-team. El ile aday seçicideki işaret/sıralama **[belgede yok]** (sayfa 404).
4. **Kabul/ret.** Otomatik atama "reddetmiş kişiyi" tanır (kabul/ret durumu sistemde var) **[doğrulandı]**; Matrix'te durumun renk/simge gösterimi **[belgede yok]**.
5. **Çalışan görünümü.** Gönüllünün kendi görünümü **[belgede yok]** (okunan sayfalarda yok). Planlayıcı "Matrix" ile kendi atamalarını yüklemek için "My Schedule" seçeneği var **[doğrulandı, arama özeti]** (https://help.planningcenter.com/en/set-up-the-matrix.html).
6. **Telefon.** Matrix ayarı mobil uygulamada yok; çoklu otomatik atama ve geri al yalnız web tarayıcıda **[doğrulandı]** (142881-auto-schedule-your-team). Mobil düzen **[belgede yok]**.
7. **Süzme [doğrulandı].** Bölüm gösterme/gizleme/sıralama (ekip gizlenince saatleri de gizlenir), hizmet türü/klasör, şablon ekleme, kayıtlı özel Matrix görünümleri, hızlı yükleme (tarih aralığı). "Yalnız boş yerler" süzgeci **[belgede yok]**.

## 3. Deputy

Not: `help.deputy.com` sayfaları 403 verdi; aşağıdakiler arama sonucu özetlerinden, **[arama özeti]**, ve iki `deputy.com` blog sayfasından.

1. **Eksenler/aralık [arama özeti].** "Schedule overview": bir görünüm belirli bir alanda/zaman diliminde boşlukları bulmaya, bir diğeri tek çalışanın vardiyalarını gözden geçirmeye uygun. Gün/hafta/ay ayrıntısı **[belgede yok]**. Kaynak: https://help.deputy.com/hc/en-au/articles/4688713423759
2. **Boş yer [arama özeti].** Durum anahtarı: boş, yayınlanmamış, yayınlanmış, açık vardiya, uyarı, izin. Yayınlanmamış açık vardiya beyaz, yayınlanmış yeşil; onaysız açık vardiyada "OPEN" yazar, onay isteyende kişi simgesi; izinli kişiler günlük ayrı "Time off" alanında. Kaynaklar: https://help.deputy.com/hc/en-au/articles/6054132302991 ; https://help.deputy.com/hc/en-au/articles/4688725542415
3. **Panodan işler.** Blog [doğrulandı]: yönetici, "uygun" diye işaretlenmiş önerilen adaylar listesini görüp kişiyi seçer; vardiya yönetici onaylayana kadar kesinleşmez; açık vardiyalar yer tutucu olarak programa konup asgari kadro şimdi, fazlası tarihe yakın doldurulabilir. Kaynak: https://www.deputy.com/au/blog/ensure-the-most-suitable-employee-fills-your-open-shift . Adayların sıralanması/çakışma işareti, swap, silme, kopyalama **[belgede yok]** (okunamadı).
4. **Onay bekleyen [arama özeti].** Yönetici talepleri doğrudan programda ve vardiya geçmişinde görür; 8 günden uzak vardiyalar onayı program ya da mobil uygulamadan; Dashboard'da ("Me" sayfası) zamanlama/izin/mesai kartı onay listesi (https://help.deputy.com/hc/en-au/articles/4688698300687 ; https://help.deputy.com/hc/en-au/articles/4657365737231).
5. **Çalışan görünümü [doğrulandı].** Web "Schedule" sekmesi: kendi vardiya saatleri ve bugünün yayınlanmış vardiyaları; konum ayarı izin verirse tüm gelecek yayınlanmış vardiyalar, iş arkadaşı listesi ve aynı konumdaki arkadaşların vardiyaları. Maliyet, toplam saat ve işletme istatistiği görünmez; başkasının profilini açamaz; swap açık değilse düzenleyemez. Yönetici görünümü blogda ayrıntılı değil. Kaynak: https://www.deputy.com/blog/employee-schedule-view-is-coming . Gözetmenler maliyeti göremez (arama özeti, schedule overview).
6. **Telefon.** Onay mobil uygulamadan yapılabilir **[arama özeti]**; mobil pano düzeni **[belgede yok]**.
7. **Süzme.** Konum/alan/kişi süzgeci ve "yalnız boş" **[belgede yok]** (okunamadı).

---

## Bizim portala aktarılabilecek kalıplar

1. **Gerekli sayı satırı:** her sınav "N gözetmen ister" sayısını taşır; dolmayan kadar boş yer satırı/etiketi (ör. "2 eksik") ayrı görünür, tamamı dolu sınav sade kalır. (Planning Center needed positions; When I Work OpenShift satırı; Deputy boş/açık durumu)
2. **İki eksenli yönetici panosu:** aynı veriyi "gün × sınav (eksik gözetmen vurgulu)" ve "kişi × gün (kim nerede)" olarak değiştirilebilir iki görünümle sunmak; toplam satırında kişi başı yük. (When I Work Users/Position/Coverage; Planning Center sütun = plan)
3. **Atama seçicisi uyarı ve sıralama taşır:** aday listesi izin/müsaitlik, aynı saatte başka görev ve o hafta/dönem yükü işaretini gösterir; çakışma engellemez, uyarır; sıra "en az puanlı/en uzun süredir görev almayan" kuralıyla. (When I Work eligible list + Scheduling Concerns; Planning Center auto-schedule sıralama)
4. **Kişi vurgulama:** panoda bir ada dokununca o kişinin bütün atamaları yeşil/sarı vurgulanır, böylece yük dağılımı tek bakışta görülür. (Planning Center Target)
5. **Çalışan görünümü ayrı ve hafif:** Ar.Gör'e varsayılan "benim" haftalık listesi (gün şeridi + gün başına kartlar), yönetici de aynı ekranda "benim" sekmesiyle kendi çizelgesine bakar; başkalarının görünürlüğü ayarla açılır/kapanır. Telefonda yönetici panosu ızgara yerine haftalık liste + gün şeridi + "yalnız eksikler" sekmesi. (When I Work My Shifts / All Shifts / OpenShifts; Deputy çalışan görünümü)

## Görsel inceleme (ana oturum, 2026-12-07)

İlk sürüm yalnız metinden yazılmıştı; Fatih sorulardan ekranlara bakılmadığını fark etti. Aşağıdakiler yardım sayfalarındaki ekran görüntülerine bakılarak yazıldı.

- **When I Work, hafta, "Users":** satır kişi, adın altında yük ("29 / 30" saat); sütun 7 gün, bugünün sütunu açık zeminli. Hücrede renkli blok: saat aralığı ve pozisyon etiketi; renk pozisyonu söyler. En üstte ayrı, yeşil zeminli **OpenShifts satırı**: boş vardiyalar burada blok olarak durur, birden çoksa sayı rozeti. [Kaynak](https://help.wheniwork.com/articles/schedule-views-computer/)
- **When I Work, hafta, "Positions":** satır pozisyon (renk noktasıyla gruplu), gün hücresinin başında "2 Assigned | 1 Open"; içinde atanan kişilerin blokları ve **taralı (çizgili) "OpenShift" bloğu**.
- **When I Work, "Coverage":** gün sütunları, her blok bir vardiya (saat + kısaltılmış ad), sütun altında gün toplamı "11 Assigned | 5 Open".
- **When I Work, ay:** gün hücresinde 5 blok, sonra "View all (N more)"; taralı blok yayımlanmamış vardiya.
- **Planning Center Matrix:** sütun tarih/plan, satır görev yeri (Bass, Drums …). Hücrede kişi adı ve önünde **durum simgesi**: sarı "?" onay bekliyor, yeşil "✓" onayladı, kırmızı "✗" reddetti (ad soluk), zarf simgesi henüz bildirilmedi. Boş hücre = doldurulmamış yer. "Target" görünümünde seçilen kişinin bütün hücreleri sarı çerçeveyle vurgulanır.

Bize çıkan: durum kutu (etiket) değil, adın önünde simge + renk ile ayrılır (DESIGN.md'deki ekran başına etiket kutusu sınırına takılmaz); boş yer taralı blok ya da boş hücre; olay türü blok rengiyle; hafta görünümü 7 günlük sütun ızgarası, liste değil.
