# Temsilci yürüyüşü: J1-J5 (2026-12-09)

Koşu: yerel dev sunucusu (staging verisi), hesap `e2e-admin-gmim` (GMİM Temsilci), masaüstü 1440x900 ve telefon 390x844. Yalnız ölçüm, öneri yok. Hiçbir geri alınamayan düğmeye basılmadı (Görev oluştur, Sınavı kaydet, Gözetmen ekle, Uygun gözetmenleri ata, Onayla, Reddet: görünür ve etkin olduğu doğrulandı, "SON TIK" sayıldı). Süre ölçülmedi.

Yöntem ve sınırlar:
- Sayım yolu = ana yol (en kısa yol). "İncele" olarak işaretli adımlar yola ve sayıma dahil değil. "Tık" masaüstünde tıklama, telefonda dokunma; "yazma" alan doldurma (tık sayılmadı).
- "Sol menü/alt sekme değişimi" yalnız kenar çubuğundaki/alt çubuktaki etkin öğenin değişmesi. "Adres" tarayıcı adresinin (yol veya sorgu) değişmesi. "Pencere/bölme" = ayrı pencere (dialog), alt sayfa (bottom sheet), açılır menü ve kendiliğinden açılan ikinci bölme; açılır listeler (combobox) ayrıca sayılmadı.
- "Karar bilgisi görünmüyor" = adım sonunda ilgili bilgi ekranda örtülmeden okunamıyor (modal/sayfa değişimi, dimmed arka plan sayılmaz). Karar bilgisi: J1 "o gün kim boş" + "sıradaki kim"; J2 ve J3 "kim boş/kaç eksik"; J4 "kişinin görevleri + Onayla"; J5 "sıradaki kim". Her adımın ekran görüntüsü kontrol edilerek değerlendirildi; yükleme anında alınan görüntüler (iskelet) karara dahil edilmedi.
- Ekran görüntüleri dev sunucusu yoğunken (sistem yükü ~9) adımdan ~2 sn sonra alındı; bazılarında yükleme iskeleti görünüyor (örn. J3b-masaustu-02). Bu durumlarda karar yükleme sonrası görüntülerden ve ek yüklemeli yoklamalardan verildi.
- Prototip çubuğu ("A · Kenar bölmesi / B · Tam sayfa / C · Yerinde şerit") Takvim'de görünür; tüm ölçüm varsayılan B ile yapıldı, A ve C yürünmedi. Telefonda bu çubuk alt sekmelerin üstüne biniyor.
- J2'nin "Sınavı kaydet" sonrası ve J5b'nin son dört adımı basılmadığı/aynı pencere tekrarlandığı için ölçülmedi; aşağıda "öngörülen" diye ayrıldı (kod okuyarak: `exam-form.tsx` kayıttan sonra pencereyi kapatır ve "Sınav eklendi" bildirimi verir, sınavı açmaz).

## 1. Özet tablo

| İş | Cihaz | Adım (ölçülen) | Tık/dokunuş | Yazma | Son tık (basılmadı) | Sol menü/alt sekme değişimi | Adres değişimi | Açılan pencere/bölme | Karar bilgisi görünmeyen adım | Yapılamayan |
|---|---|---|---|---|---|---|---|---|---|---|
| J1 Takvim'den boş kişiye görev | masaüstü | 9 | 5 | 1 (başlık) | Görev oluştur | 1 | 1 | 2 (hücre menüsü, Yeni görev penceresi) | 4 (adım 4-7: pencere açıkken boş/sıra yok) | yok; başlatma yolu var: Takvim hücresi |
| J1 | telefon | 9 | 5 | 1 | Görev oluştur | 1 | 1 | 2 (alt sayfa menü, pencere) | 4 | yok |
| J2 Sınav ekle (forma kadar) | masaüstü | 10 | 4 | 3 (sınıf, başlangıç, bitiş; +1 isteğe bağlı gerekli gözetmen) | Sınavı kaydet | 1 | 1 | 1 (Yeni sınav penceresi) | 6 (form kişi bilgisi göstermez, karar sonraki aşamada) | kayıt sonrası gözetmen ataması basılmadan ölçülemedi (öngörülen aşağıda) |
| J2 | telefon | 10 | 4 | 3 | Sınavı kaydet | 1 | 1 | 1 | 6 | aynı |
| J2 tam (öngörülen: forma + J3b adımları) | masaüstü | - | 7 (Uygun gözetmenleri ata ile 6) | 3 | Sınavı kaydet + Gözetmen ekle | 1 | 2 | 1 | - | kayıt sonrası ekran doğrulanmadı |
| J2 tam (öngörülen) | telefon | - | 8 (7) | 3 | aynı | 1 | 2 | 1 | - | aynı |
| J3a Eksik gözetmen: Gelen kutusu kartı | masaüstü | 6 | 3 (kart, boş kişi hücresi, menüden Gözetmen ata) | 0 | Gözetmen ekle | 1 | 1 | 2 (hücre menüsü, Gözetmen ata penceresi) | 2 (adım 2-3: günün "1 eksik" bilgisi ızgarada yok; kim boş ızgarada görünür) | yok |
| J3a | telefon | 6 | 3 | 0 | Gözetmen ekle | 1 | 1 | 2 (alt sayfa menü, pencere) | 0 | yok |
| J3b Eksik gözetmen: Takvim | masaüstü | 7 | 4 (Takvim, sınav, seçici, kişi); alternatif 2 + Uygun gözetmenleri ata | 0 | Gözetmen ekle (ya da Uygun gözetmenleri ata) | 1 | 2 | 0 (sınav Takvim içinde tam sayfa kayıt açılır; yalnız açılır liste) | 2 (adım 2-3: hangi sınav eksik ızgarada belli değil) | yok |
| J3b | telefon | 7 | 5 (Takvim, gün, sınav, seçici, kişi); alternatif 3 + Uygun gözetmenleri ata | 0 | aynı | 1 | 2 | 0 | 1 (adım 2: haftanın günü seçilmeden eksik görünmüyor) | yok |
| J4 Bildirimi doğrulayıp onaylamak | masaüstü | 6 | 2 (Onaylar, satır) + 1 (Tümü) = 3; ilk bekleyen için 1 (Onaylar) | 0 | Onayla | 1 | 3 (onaylar, ?kayit, ?gorevler=ac) | 1 (sağ bölme kendiliğinden açık) | 0 | yok |
| J4 | telefon | 6 | 2 + 1 (Tümü) = 3 | 0 | Onayla | 1 | 3 | 0 (satır tam sayfa kayıt açar) | 1 (adım 2: liste ekranında kişinin görevleri/Onayla yok) | yok |
| J5a Görevlendirme sırası → Yeni görev | masaüstü | 11 | 6 (Sıra, Yeni görev, kişi aç, sıradaki kişiyi seç, barem aç, barem seç) | 1 (başlık) | Görev oluştur | 1 | 1 ölçülen + 1 kendiliğinden yönlendirme (/points → /points/<ilk kişi>) | 1 (Yeni görev penceresi) | 5 (adım 4, 7-10: sıra listesi yalnız kişi listesi açıkken görünür) | yok |
| J5a | telefon | 11 | 7 (+ Diğer) | 1 | Görev oluştur | 1 (Diğer) | 2 (/more, /points) | 1 | 5 | yok |
| J5b Sıra → Kişi işlemleri → Takvimini gör | masaüstü | 8 (4 yola dahil) | 4 ölçülen (Sıra, Kişi işlemleri, Takvimini gör, Yeni görev) + 4 öngörülen = 8 | 1 | Görev oluştur (ölçülmedi) | 2 (Sıra, Takvim) | 3 (+ kendiliğinden yönlendirme) | 2 (kişi menüsü, Yeni görev penceresi) | 6 (2 ölçülen + 4 öngörülen) | Kişinin takviminden görev ekleme yolu yok; Yeni görev kişi alanı boş gelir |
| J5b | telefon | 9 (6 yola dahil) | 6 ölçülen + 4 öngörülen = 10 | 1 | Görev oluştur (ölçülmedi) | 2 (Diğer, Takvim) | 4 | 2 | 7 | aynı |

Notlar: adım sayısı = JSON'daki satır sayısı (açılış ve son düğme dahil). J3b alternatifi: sınav kaydında "Uygun gözetmenleri ata" tek tıkla görünür ve etkin (son tık), kişi seçmek gerekmez.

## 2. Her iş için adımlar

Her satır: adım sonundaki adres, eylem, tık, yazma, sol menü/alt sekme, adres, açık pencere, ekran görüntüsü (`.scratch/istisare-amac/yuruyus-temsilci/` altında). Ham veri: aynı klasörde `<iş>-<cihaz>.json`, betikler `h.mjs`, `j1.mjs`...`j5.mjs`.

Önemli gözlemler (adımlar tablosunda yer almayan içerik):
- J1 hücre menüsü: "Emre AYDIN, 9 Aralık / Görev oluştur / Gözetmen ata: E2E257 / Sınav ekle". Yeni görev penceresi kişi (Emre AYDIN) ve tarih (09.12.2026) dolu açılır; başlık ve barem boş. Atama biçimi seçili gelen seçenek: "Kişi kabul etti, puanı ekle" (diğeri "Kişinin yanıtını bekle"). Barem listesi 8 satır ("Barem dışı, puanı yaz" + 7 barem, puanlı). Kişi listesi (incele adımı) 10 satır: "1 Emre AYDIN 8 puan 1. sırada, 8 puan ..."; çakışma, son görev tarihi, boş/dolu bilgisi yok.
- J2: Yeni sınav penceresinde Ders seçici (60+ ders), ders kodu, ders adı, öğretim üyesi, sınıf, tarih (seçili gün 09.12.2026 önceden dolu), gerekli gözetmen (1), başlangıç, bitiş, not; gözetmen alanı yok. Ders seçilince kod ve ad kendiliğinden dolar.
- J3a: kart "MAT 103 Matematik I sınavında 1 gözetmen eksik / Sınav, 3 / 4 gözetmen / 12 Aralık Cumartesi 10:00 ile 12:00 arası, Amfi 1 / Gözetmen ekle". Düğme Takvim'i gün görünümünde (adres `?domain=exams&view=agenda&date=2026-12-12`) açar; sınav kendiliğinden açılmaz, kişi×saat ızgarası gelir. Boş kişi hücresinde menü: "Görev oluştur / Gözetmen ata: MAT 103 / Sınav ekle". "Gözetmen ata" penceresi: barem listesi (E2E Sınav Görevi 4 puan önerilen, Gözetmenlik (1 sınav) 4 puan önerilen, ...), gözetmen Emre AYDIN dolu, altında "Emre AYDIN: boş, bu ay gözetmenlik yok." Yükleme sırasında pencere "Barem bulunamadı" ve ham kimlik (demo-gmim-8) gösterdi, birkaç saniye sonra düzeldi.
- J3b: sınav kaydı `/calendar?acik=exam:demo-exam-3`'te Takvim içinde (menüde Takvim etkin, "‹ Takvim" geri bağlantısı), "3 atandı · 4 gerekli, 1 eksik", gözetmenler ve durumları. Gözetmen seçici gruplu: "O saatte boş" başlığı altında 7 kişi ("Emre AYDIN bu ay gözetmenlik yok", "Ayşe YILDIRIM bu ay 1 gözetmenlik", ... "E2E GMİM Kullanıcı bu ay 2 gözetmenlik"); puan ve sıra numarası yok. "Uygun gözetmenleri ata" altında: "Sıradaki en düşük puanlı ve o saatte programı boş kişiler atanır." Takvim hafta ızgarasında sınav çipleri yalnız kabul/yanıt bekliyor/ret ikonu taşır; eksik göstergesi yok.
- J4: Onaylar iki bölmeli (sol liste 12 bekleyen, sağ kayıt). Masaüstünde ilk bekleyen kendiliğinden seçilir (Ayşe YILDIRIM: "son görevleri" 5 satır + "Tümü (6)"; Benzer etiketli satır var). Başka kişi seçilince (E2E GMİM Kullanıcı) 5 satır + "Tümü (11)"; "Tümü"ne tıklayınca aynı bölmede 11 satıra genişler, "Açıklamada ara" kutusu ve "Daralt" gelir; Onayla, Reddet ve puan alanı altta sabit kalır. Aynı kişinin `/api/tasks` toplamı 20 (listedeki 11 ile fark nedeni doğrulanmadı). Telefonda liste ayrı ekran, satır tam sayfa kayıt açar; "Tümü" aynı sayfada genişler, Onayla alt çubukta sabit.
- J5a: `/points` masaüstünde kendiliğinden `/points/<ilk sıradaki kişi>`'ye yönlenir (sol: "Sıradaki kişi: Emre AYDIN 8 puan, son görevi 23 Kas 2026", "Sizin yeriniz 7/10 13 puan", "Eşit pay 12,8 puan", sıralı liste: sıra no, ad, puan, sapma, görev sayısı, son görev tarihi; sağ: kişi kartı, onaylı görevler dökümü, "Görevler (tüm kayıtlar) Tümü (6)" 5 satır). Telefonda tek kolon liste. Üst çubuk "Yeni görev" penceresi tüm alanları boş açar (Kişi boş); kişi listesi "1 Emre AYDIN 8 puan 1. sırada".
- J5b: "Kişi işlemleri" menüsü: Takvimini gör, Parola sıfırla, Temsilci yap, Pasife al, Daimi görevler, Kaldır; "Görev ver" yok. "Takvimini gör" `/calendar?date=2026-12-09&person=<kişi>`: "Kimin takvimi" seçicisi, hafta zaman ızgarası, "Emre AYDIN: bu ay gözetmenlik yok, görev yok, toplam 8 puan." Boş hücreye tıklayınca/dokununca hiçbir şey açılmaz; oradan açılan Yeni görev kişi alanı boştur.

### J1 Takvim'den boş kişiye görev atamak


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J1-masaustu-01.png |
| 02 | /calendar | Takvim sekmesi | 1 | 0 | değişti: Takvim | değişti | - | J1-masaustu-02.png |
| 03 | /calendar | Boş kişinin o gün hücresi/satırı (Emre AYDIN, 9 Aralık) (açılan menü: Görev oluştur / Gözetmen ata / Sınav ekle) | 1 | 0 | - | - | - | J1-masaustu-03.png |
| 04 | /calendar | Menüden Görev oluştur | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-masaustu-04.png |
| 05 | /calendar | Başlık yaz | 0 | 1 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-masaustu-05.png |
| 06 | /calendar | Barem aç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-masaustu-06.png |
| 07 | /calendar | Barem seç (ilk gerçek barem) (seçenekler: Barem dışı, puanı yaz / Bölüm Toplantısı 2 puan 2 puan / Ders Programı İşleri (2-3 saat) 2 puan 2 puan / E2E Sınav Görevi 4 puan 4 puan) | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-masaustu-07.png |
| 08 | /calendar | [incele, yola dahil değil] Kişi listesini aç (inceleme: karar bilgisi) | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-masaustu-08.png |
| 09 | /calendar | [SON TIK, basılmadı] Son düğme Görev oluştur: görünür/etkin, BASILMAZ | 0 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-masaustu-09.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J1-telefon-01.png |
| 02 | /calendar | Takvim sekmesi | 1 | 0 | değişti: Takvim | değişti | - | J1-telefon-02.png |
| 03 | /calendar | Boş kişinin o gün hücresi/satırı (Emre AYDIN, 9 Aralık) (açılan menü: Görev oluştur / Gözetmen ata / Sınav ekle) | 1 | 0 | - | - | Emre AYDIN, 9 Aralık Kapat Görev oluşt | J1-telefon-03.png |
| 04 | /calendar | Menüden Görev oluştur | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-telefon-04.png |
| 05 | /calendar | Başlık yaz | 0 | 1 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-telefon-05.png |
| 06 | /calendar | Barem aç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-telefon-06.png |
| 07 | /calendar | Barem seç (ilk gerçek barem) (seçenekler: Barem dışı, puanı yaz / Bölüm Toplantısı 2 puan 2 puan / Ders Programı İşleri (2-3 saat) 2 puan 2 puan / E2E Sınav Görevi 4 puan 4 puan) | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-telefon-07.png |
| 08 | /calendar | [incele, yola dahil değil] Kişi listesini aç (inceleme: karar bilgisi) | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-telefon-08.png |
| 09 | /calendar | [SON TIK, basılmadı] Son düğme Görev oluştur: görünür/etkin, BASILMAZ | 0 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J1-telefon-09.png |

### J2 Sınav ekleyip gözetmen atamak (forma kadar ölçüldü)


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J2-masaustu-01.png |
| 02 | /calendar | Takvim sekmesi | 1 | 0 | değişti: Takvim | değişti | - | J2-masaustu-02.png |
| 03 | /calendar | Sınav ekle düğmesi | 1 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-03.png |
| 04 | /calendar | Ders seçici aç | 1 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-04.png |
| 05 | /calendar | Ders seç (ilk: MAT 103) | 1 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-05.png |
| 06 | /calendar | Sınıf yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-06.png |
| 07 | /calendar | Başlangıç saati yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-07.png |
| 08 | /calendar | Bitiş saati yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-08.png |
| 09 | /calendar | [incele, yola dahil değil] Gerekli gözetmen sayısı yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-09.png |
| 10 | /calendar | [SON TIK, basılmadı] Son düğme Sınavı kaydet: görünür/etkin, BASILMAZ | 0 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-masaustu-10.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J2-telefon-01.png |
| 02 | /calendar | Takvim sekmesi | 1 | 0 | değişti: Takvim | değişti | - | J2-telefon-02.png |
| 03 | /calendar | Sınav ekle düğmesi | 1 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-03.png |
| 04 | /calendar | Ders seçici aç | 1 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-04.png |
| 05 | /calendar | Ders seç (ilk: MAT 103) | 1 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-05.png |
| 06 | /calendar | Sınıf yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-06.png |
| 07 | /calendar | Başlangıç saati yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-07.png |
| 08 | /calendar | Bitiş saati yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-08.png |
| 09 | /calendar | [incele, yola dahil değil] Gerekli gözetmen sayısı yaz | 0 | 1 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-09.png |
| 10 | /calendar | [SON TIK, basılmadı] Son düğme Sınavı kaydet: görünür/etkin, BASILMAZ | 0 | 0 | - | - | Yeni sınav GMİM takvimine eklenir. Der | J2-telefon-10.png |

### J3a Eksik gözetmen: Gelen kutusu kartından


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu, eksik kartı | 0 | 0 | - | - | - | J3a-masaustu-01.png |
| 02 | /calendar?domain=exams&view=agenda&date=2026-12-12 | Kartta Gözetmen ekle | 1 | 0 | değişti: Takvim | değişti | - | J3a-masaustu-02.png |
| 03 | /calendar?domain=exams&view=agenda&date=2026-12-12 | Takvim günü açık; boş kişi hücresi (Emre AYDIN 10:00) | 1 | 0 | - | - | - | J3a-masaustu-03.png |
| 04 | /calendar?domain=exams&view=agenda&date=2026-12-12 | Menüden Gözetmen ata: MAT 103 | 1 | 0 | - | - | Gözetmen ata MAT 103 Matematik I Puan  | J3a-masaustu-04.png |
| 05 | /calendar?domain=exams&view=agenda&date=2026-12-12 | [incele, yola dahil değil] Gözetmen ata penceresi yüklendi (inceleme) | 0 | 0 | - | - | Gözetmen ata MAT 103 Matematik I Puan  | J3a-masaustu-05.png |
| 06 | /calendar?domain=exams&view=agenda&date=2026-12-12 | [SON TIK, basılmadı] Son düğme Gözetmen ekle: görünür/etkin, BASILMAZ | 0 | 0 | - | - | Gözetmen ata MAT 103 Matematik I Puan  | J3a-masaustu-06.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu, eksik kartı | 0 | 0 | - | - | - | J3a-telefon-01.png |
| 02 | /calendar?domain=exams&view=agenda&date=2026-12-12 | Kartta Gözetmen ekle | 1 | 0 | değişti: Takvim | değişti | - | J3a-telefon-02.png |
| 03 | /calendar?domain=exams&view=agenda&date=2026-12-12 | Takvim günü açık; boş kişi hücresi (Emre AYDIN 10:00) | 1 | 0 | - | - | Emre AYDIN, 12 Aralık Kapat Görev oluş | J3a-telefon-03.png |
| 04 | /calendar?domain=exams&view=agenda&date=2026-12-12 | Menüden Gözetmen ata: MAT 103 | 1 | 0 | - | - | Gözetmen ata MAT 103 Matematik I Puan  | J3a-telefon-04.png |
| 05 | /calendar?domain=exams&view=agenda&date=2026-12-12 | [incele, yola dahil değil] Gözetmen ata penceresi yüklendi (inceleme) | 0 | 0 | - | - | Gözetmen ata MAT 103 Matematik I Puan  | J3a-telefon-05.png |
| 06 | /calendar?domain=exams&view=agenda&date=2026-12-12 | [SON TIK, basılmadı] Son düğme Gözetmen ekle: görünür/etkin, BASILMAZ | 0 | 0 | - | - | Gözetmen ata MAT 103 Matematik I Puan  | J3a-telefon-06.png |

### J3b Eksik gözetmen: Takvim'den


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu, eksik kartı | 0 | 0 | - | - | - | J3b-masaustu-01.png |
| 02 | /calendar | Takvim sekmesi | 1 | 0 | değişti: Takvim | değişti | - | J3b-masaustu-02.png |
| 03 | /calendar?acik=exam:demo-exam-3 | Sınav günü seç / sınavı aç (MAT 103) | 1 | 0 | - | değişti | - | J3b-masaustu-03.png |
| 04 | /calendar?acik=exam:demo-exam-3 | [incele, yola dahil değil] Sınav kaydı açık: yükleme sonrası | 0 | 0 | - | - | - | J3b-masaustu-04.png |
| 05 | /calendar?acik=exam:demo-exam-3 | Gözetmen seçici | 1 | 0 | - | - | - | J3b-masaustu-05.png |
| 06 | /calendar?acik=exam:demo-exam-3 | Kişi seç (ilk) | 1 | 0 | - | - | - | J3b-masaustu-06.png |
| 07 | /calendar?acik=exam:demo-exam-3 | [SON TIK, basılmadı] Son düğme Gözetmen ekle: görünür/etkin, BASILMAZ | 0 | 0 | - | - | - | J3b-masaustu-07.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu, eksik kartı | 0 | 0 | - | - | - | J3b-telefon-01.png |
| 02 | /calendar | Takvim sekmesi | 1 | 0 | değişti: Takvim | değişti | - | J3b-telefon-02.png |
| 03 | /calendar?date=2026-12-12&acik=exam:demo-exam-3 | Sınav günü seç / sınavı aç (MAT 103) | 2 | 0 | - | değişti | - | J3b-telefon-03.png |
| 04 | /calendar?date=2026-12-12&acik=exam:demo-exam-3 | [incele, yola dahil değil] Sınav kaydı açık: yükleme sonrası | 0 | 0 | - | - | - | J3b-telefon-04.png |
| 05 | /calendar?date=2026-12-12&acik=exam:demo-exam-3 | Gözetmen seçici | 1 | 0 | - | - | - | J3b-telefon-05.png |
| 06 | /calendar?date=2026-12-12&acik=exam:demo-exam-3 | Kişi seç (ilk) | 1 | 0 | - | - | - | J3b-telefon-06.png |
| 07 | /calendar?date=2026-12-12&acik=exam:demo-exam-3 | [SON TIK, basılmadı] Son düğme Gözetmen ekle: görünür/etkin, BASILMAZ | 0 | 0 | - | - | - | J3b-telefon-07.png |

### J4 Bildirimi doğrulayıp onaylamak


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J4-masaustu-01.png |
| 02 | /management/approvals | Onaylar sekmesi | 1 | 0 | değişti: 12 Onaylar 12 bekliyor | değişti | - | J4-masaustu-02.png |
| 03 | /management/approvals | [incele, yola dahil değil] Onaylar açık: yükleme sonrası (otomatik seçili ilk satır) | 0 | 0 | - | - | - | J4-masaustu-03.png |
| 04 | /management/approvals?kayit=task:demo-task-e2e-user-gmim-5 | Bekleyen satır: E2E GMİM Kullanıcı (MÜDEK 18 Kas) ({"tumu_toplam":null,"gorunen_gorev_satiri":0}) | 1 | 0 | - | değişti | - | J4-masaustu-04.png |
| 05 | /management/approvals?gorevler=ac&kayit=task:demo-task-e2e-user-gmim-5 | [incele, yola dahil değil] Kişinin görevleri: Tümü bağlantısı ({"c2":{"tumu_toplam":null,"gorunen_gorev_satiri":11},"c3":{"tumu_toplam":null,"gorunen_gorev_satiri":11},"more":"Daralt"}) | 1 | 0 | - | değişti | - | J4-masaustu-05.png |
| 06 | /management/approvals?gorevler=ac&kayit=task:demo-task-e2e-user-gmim-5 | [SON TIK, basılmadı] Son düğme Onayla: görünür/etkin, BASILMAZ | 0 | 0 | - | - | - | J4-masaustu-06.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J4-telefon-01.png |
| 02 | /management/approvals | Onaylar sekmesi | 1 | 0 | değişti: 12 Onaylar 12 bekliyor | değişti | - | J4-telefon-02.png |
| 03 | /management/approvals | [incele, yola dahil değil] Onaylar açık: yükleme sonrası (otomatik seçili ilk satır) | 0 | 0 | - | - | - | J4-telefon-03.png |
| 04 | /management/approvals?kayit=task:demo-task-e2e-user-gmim-5 | Bekleyen satır: E2E GMİM Kullanıcı (MÜDEK 18 Kas) ({"tumu_toplam":11,"gorunen_gorev_satiri":5}) | 1 | 0 | - | değişti | - | J4-telefon-04.png |
| 05 | /management/approvals?gorevler=ac&kayit=task:demo-task-e2e-user-gmim-5 | [incele, yola dahil değil] Kişinin görevleri: Tümü bağlantısı ({"c2":{"tumu_toplam":null,"gorunen_gorev_satiri":11},"c3":{"tumu_toplam":null,"gorunen_gorev_satiri":11},"more":"Daralt"}) | 1 | 0 | - | değişti | - | J4-telefon-05.png |
| 06 | /management/approvals?gorevler=ac&kayit=task:demo-task-e2e-user-gmim-5 | [SON TIK, basılmadı] Son düğme Onayla: görünür/etkin, BASILMAZ | 0 | 0 | - | - | - | J4-telefon-06.png |

### J5a Görevlendirme sırası → Yeni görev (üst çubuk)


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J5a-masaustu-01.png |
| 02 | /points | Sol menü Görevlendirme sırası | 1 | 0 | değişti: Görevlendirme sırası | değişti | - | J5a-masaustu-02.png |
| 03 | /points/demo-gmim-8 | [incele, yola dahil değil] Sıra ekranı yüklendi | 0 | 0 | - | - | - | J5a-masaustu-03.png |
| 04 | /points/demo-gmim-8 | Üst çubuk Yeni görev | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-04.png |
| 05 | /points/demo-gmim-8 | [incele, yola dahil değil] Kişi alanı: sıradaki kişi önceden seçili mi (inceleme) | 0 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-05.png |
| 06 | /points/demo-gmim-8 | Kişi seçici aç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-06.png |
| 07 | /points/demo-gmim-8 | Sıradaki kişiyi seç (1. satır: Emre AYDIN) | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-07.png |
| 08 | /points/demo-gmim-8 | Başlık yaz | 0 | 1 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-08.png |
| 09 | /points/demo-gmim-8 | Barem aç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-09.png |
| 10 | /points/demo-gmim-8 | Barem seç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-10.png |
| 11 | /points/demo-gmim-8 | [SON TIK, basılmadı] Son düğme Görev oluştur: görünür/etkin, BASILMAZ | 0 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-masaustu-11.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J5a-telefon-01.png |
| 02 | /points | Diğer → Görevlendirme sırası | 2 | 0 | değişti: Diğer | değişti | - | J5a-telefon-02.png |
| 03 | /points | [incele, yola dahil değil] Sıra ekranı yüklendi | 0 | 0 | - | - | - | J5a-telefon-03.png |
| 04 | /points | Üst çubuk Yeni görev | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-04.png |
| 05 | /points | [incele, yola dahil değil] Kişi alanı: sıradaki kişi önceden seçili mi (inceleme) | 0 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-05.png |
| 06 | /points | Kişi seçici aç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-06.png |
| 07 | /points | Sıradaki kişiyi seç (1. satır: Emre AYDIN) | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-07.png |
| 08 | /points | Başlık yaz | 0 | 1 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-08.png |
| 09 | /points | Barem aç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-09.png |
| 10 | /points | Barem seç | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-10.png |
| 11 | /points | [SON TIK, basılmadı] Son düğme Görev oluştur: görünür/etkin, BASILMAZ | 0 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5a-telefon-11.png |

### J5b Görevlendirme sırası → Kişi işlemleri → Takvimini gör


**masaustu** (1440x900)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J5b-masaustu-01.png |
| 02 | /points/demo-gmim-8 | Sol menü Görevlendirme sırası | 1 | 0 | değişti: Görevlendirme sırası | değişti | - | J5b-masaustu-02.png |
| 03 | /points/demo-gmim-8 | [incele, yola dahil değil] Sıra ekranı yüklendi | 0 | 0 | - | - | - | J5b-masaustu-03.png |
| 04 | /points/demo-gmim-8 | Kişi işlemleri menüsü | 1 | 0 | - | - | - | J5b-masaustu-04.png |
| 05 | /calendar?date=2026-12-09&person=demo-gmim-8 | Takvimini gör | 1 | 0 | değişti: Takvim | değişti | - | J5b-masaustu-05.png |
| 06 | /calendar?date=2026-12-09&person=demo-gmim-8 | [incele, yola dahil değil] Kişinin takvimi yüklendi (inceleme) | 0 | 0 | - | - | - | J5b-masaustu-06.png |
| 07 | /calendar?date=2026-12-09&person=demo-gmim-8 | [incele, yola dahil değil] Takvimde boş hücreye dokunma/tıklama: ekleme yolu var mı | 0 | 0 | - | - | - | J5b-masaustu-07.png |
| 08 | /calendar?date=2026-12-09&person=demo-gmim-8 | Üst çubuk Yeni görev | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5b-masaustu-08.png |

**telefon** (390x844)

| # | Adres (adım sonu) | Eylem | Tık | Yazma | Sol menü/alt sekme | Adres | Pencere/sayfa açık (adım sonu) | Ekran |
|---|---|---|---|---|---|---|---|---|
| 01 | /dashboard | Açılış: Gelen kutusu | 0 | 0 | - | - | - | J5b-telefon-01.png |
| 02 | /points | Diğer → Görevlendirme sırası | 2 | 0 | değişti: Diğer | değişti | - | J5b-telefon-02.png |
| 03 | /points | [incele, yola dahil değil] Sıra ekranı yüklendi | 0 | 0 | - | - | - | J5b-telefon-03.png |
| 04 | /points/demo-gmim-8 | Sıradaki kişiye dokun (Emre AYDIN) | 1 | 0 | - | değişti | - | J5b-telefon-04.png |
| 05 | /points/demo-gmim-8 | Kişi işlemleri menüsü | 1 | 0 | - | - | - | J5b-telefon-05.png |
| 06 | /calendar?date=2026-12-09&person=demo-gmim-8 | Takvimini gör | 1 | 0 | değişti: Takvim | değişti | - | J5b-telefon-06.png |
| 07 | /calendar?date=2026-12-09&person=demo-gmim-8 | [incele, yola dahil değil] Kişinin takvimi yüklendi (inceleme) | 0 | 0 | - | - | - | J5b-telefon-07.png |
| 08 | /calendar?date=2026-12-09&person=demo-gmim-8 | [incele, yola dahil değil] Takvimde boş hücreye dokunma/tıklama: ekleme yolu var mı | 0 | 0 | - | - | - | J5b-telefon-08.png |
| 09 | /calendar?date=2026-12-09&person=demo-gmim-8 | Üst çubuk Yeni görev | 1 | 0 | - | - | GMİM Yeni görev Görev başlığı Not (ist | J5b-telefon-09.png |
## 3. 2026-12-04 yürüyüşüyle fark (aynı işler)

Eski ölçüm: `local-artifacts/olcum/urun-temeli/bulgular.md` (Temsilci, aynı iki cihaz). Eski T-1/T-2/T-5 satırları: T-1 6 adım / 5 tık, T-2 6 / 5 (telefon 6), T-5 4 / 4, bağlam kaybı 2.

| İş | 2026-12-04 | 2026-12-09 | Fark |
|---|---|---|---|
| T-1 İş atamak | Görevler sekmesi → Görev oluştur → kişi aç → tarih (yazma) → kişi seç = 5 tık + 1 yazma, son Görev ata. Kişi listesinde sıra ve puan var; çakışma 0, son görev tarihi 0; tarih 16 Aralık yapılınca liste değişmedi | Giriş her ekrandan "Yeni görev" ya da Takvim hücresi. Takvim yolu: Takvim → hücre → Görev oluştur → barem aç → barem seç = 5 tık + 1 yazma; kişi ve tarih hücreden dolu gelir. Sıra'dan yol 6 tık. Kişi listesinde sıra ve puan var (değişmedi); çakışma ve son görev tarihi kişi listesinde hâlâ yok | Tık sayısı aynı (5); kişi+tarih seçimi hücreye taşındı. Takvim satır başlığında "8 puan, 16 gün önce" (son görev) ve boş hücre/çipler (çakışma) yan yana; ancak karar penceresi açılınca bunlar örtülür. Düğme adı "Görev ata" yerine "Görev oluştur"; atama biçimi seçeneği ("Kişinin yanıtını bekle" / "Kişi kabul etti, puanı ekle") var ve ikincisi seçili geliyor (`isler.md` T-1 adım 5'te "Görev ata kişinin kabulünü bekler" yazıyor; bugünkü varsayılan farklı) |
| T-2 Sınav ve gözetmen | Takvim → sınavı seç → Aç → seçici = 4 tık (telefon 5-6); seçicide "bu ay N gözetmenlik"; puan/sıra/çakışma yok; Sınav ekle 1 tık, 9 alan | Takvim → sınav (kayıt Takvim içinde açılır, "Aç" ara adımı yok) → seçici → kişi = 4 tık (telefon 5). Yeni yol: Gelen kutusu kartı veya Takvim hücresi menüsü "Gözetmen ata: <sınav>" = 3 tık. Seçici "O saatte boş" grubunu gösterir; puan/sıra yok; "Uygun gözetmenleri ata" açıklaması "en düşük puanlı ve o saatte programı boş" | Ara adım (Aç) kalktı; "o saatte boş" ilk kez görünüyor. Sınav ekle: pencere 10 alan, tarih seçili günden dolu; gözetmen alanı hâlâ yok |
| T-5 Doğrulama | Onaylar → bildirim → kişi adı → Tüm görevleri gör = 4 tık; kişiye geçince Onayla/Reddet ve Atayan kayboluyor (bağlam kaybı 2); 80 görevden 5 | Onaylar (ilk bekleyen kendiliğinden seçili, 1 tık) → kişinin son görevleri sağ bölmede, Onayla/Reddet sabit; başka kişi 2 tık; hepsi için +1 (Tümü), aynı bölmede genişler (E2E GMİM Kullanıcı: 5 → 11 satır); telefonda aynı: satır → kayıt sayfası, alt çubukta Onayla | Bağlam kaybı 2 → 0 (iki cihazda). Görünen: varsayılan 5 satır, hepsi 1 tıkla. Eski "80 görev" ile bugünkü 11/20 doğrudan karşılaştırılamaz (veri durumu farklı; `/api/tasks` toplamı 20, nedeni doğrulanmadı) |

## 4. Gözlem: atama nereden, hangi düğmeyle başlıyor; aynı bilgi hangi ekranda hangi biçimde

Atama giriş noktaları (hepsi bu koşuda yürüdü):

| Başladığı ekran | Düğme/eylem | Açılan şey | Önceden dolu |
|---|---|---|---|
| Takvim (hafta/gün, kişi×gün/saat ızgarası) | Boş hücre (kişi + gün/saat) | Menü (masaüstü) / alt sayfa (telefon): "Görev oluştur", "Gözetmen ata: <sınav>", "Sınav ekle" | kişi, tarih |
| Takvim, hücre menüsünden | Görev oluştur | Yeni görev penceresi | kişi, tarih; başlık/barem boş |
| Takvim, hücre menüsünden | Gözetmen ata: MAT 103 | Gözetmen ata penceresi | gözetmen, barem (önerilen) |
| Gelen kutusu, "gözetmen eksik" kartı | Gözetmen ekle | Sayfa değişir: Takvim gün görünümü (12 Aralık) | hiçbiri (sınav açılmaz; hücre seçmek gerekir) |
| Takvim, sınav kaydı | Gözetmen seçici + Gözetmen ekle; ya da Uygun gözetmenleri ata | Aynı sayfada | sınav; barem "Barem bulunamadı"dan yükleme sonrası öneri |
| Her ekranın üst çubuğu | Yeni görev (kalem simgesi) | Yeni görev penceresi, Görevlendirme sırası ve kişi takvimi dahil | hiçbiri (kişi, barem, tarih boş) |
| Görevlendirme sırası, kişi sağ paneli | Kişi işlemleri menüsü | Takvimini gör, Parola sıfırla, Temsilci yap, Pasife al, Daimi görevler, Kaldır | "Görev ver" yok |
| Takvim, kişi takvimi | boş hücre | hiçbir şey | n/a |
| Gelen kutusu, "Sıradaki görevliler" (5 satır) | satır | `?acik=person:<id>` bağlantısı listelendi; bu koşuda açılmadı | yürünmedi |

Aynı bilgi, ekranlara göre biçim:
- Sıra: Gelen kutusu "Sıradaki görevliler" 1-5, ad + puan, altında "1 en düşük puandır; yeni görev ilk ona verilir". Görevlendirme sırası: "Sıradaki kişi" kartı, sıra no, ad, puan, sapma, görev sayısı, son görev tarihi, "Sizin yeriniz 7/10", "Eşit pay 12,8 puan". Takvim: satır başlığı "Görevlendirme sırası", sıra numarasız, sırayla dizili, "8 puan, 16 gün önce". Yeni görev kişi listesi: "1 Emre AYDIN 8 puan 1. sırada". Gözetmen seçici: sıra ve puan yok; "bu ay N gözetmenlik" ve "O saatte boş" grubu. Gözetmen ata penceresi: "Emre AYDIN: boş, bu ay gözetmenlik yok".
- Gün/kim boş: Takvim hafta: boş hücre ve sağ panelde "9 kişi boş" + kişi başına "Boş" (telefonda gün şeridi + aynı liste). Gün görünümü: boş saat hücresi. Seçici: "O saatte boş" grup başlığı. Pencerelerde (Yeni görev, Sınav ekle) yok; pencere açılınca arka plan karartılır.
- Kişinin görevleri: Onaylar sağ bölme "son görevleri" 5 + Tümü (N); Görevlendirme sırası sağ panel "Görevler (tüm kayıtlar)" 5 + Tümü (6) ve barem dökümü; kişi takvimi "bu ay gözetmenlik yok, görev yok, toplam 8 puan" tek cümle; Yeni görev ve Gözetmen ata pencerelerinde yok.
- Karar bilgisi ile atama düğmesi aynı ekranda değil: sıra/boş bilgisi Takvim ve Görevlendirme sırası'nda (okuma yüzeyi); atama penceresi sıra bilgisini yalnız kişi listesi açıkken ve seçim yapılınca kapanan listede gösterir (J5a adım 6, J1 adım 8).
- Doğrulama (J4) ve Gözetmen ata (J3a) penceresi kendi bağlamını getiriyor; J1, J5 yollarında kişi görevleri/çakışma yok.
