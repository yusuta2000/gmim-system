# Ar.Gör yürüyüşü: A1–A5 (2026-12-09)

Hesap `e2e-user-gmim` (Ar.Gör, GMİM), yerel dev sunucusu (staging verisi), telefon 390×844 ve masaüstü 1440×900. Bugün 9 Aralık 2026. Betik: `yurut.mjs` (ham satırlar `sonuc-A1..A5.json`, ekran görüntüleri `ekran/<iş>-<cihaz>-<NN>.png`). Yalnız ölçüm; öneri yok. Süre ölçülmedi.

Basılmayan düğmeler: Kabul et, Reddet (görünür ve etkin olduğu doğrulandı, sayıma "son tık" olarak eklenmedi, aşağıda "+1 Kabul"), Onaya gönder (bildirim formunun gönder düğmesi) ve diğer geri alınamayan hiçbir düğmeye basılmadı. Basılan tek "Göster" Filtrele panelinin arama süzgecidir, veri değiştirmez; bildirim formuna yalnız başlık yazıldı, gönderilmedi.

## Sayım kuralları

- **Dokunuş/tık:** telefonda dokunuş, masaüstünde tık. E-posta bağlantısı yerine kaydın kendi adresine gitmek 1 dokunuş sayıldı (2026-12-04 yürüyüşüyle aynı kural). Açılış (giriş sonrası ekran) başlangıç noktasıdır, sayılmaz. Parantez içi "+N": yazma ve Enter tuşu (tıklama değil).
- **Sekme değişimi:** alt sekme (telefon) ya da sol menü (masaüstü) etiketi adımdan önce ile sonra farklıysa 1.
- **Adres değişimi:** adım öncesi ve sonrası adres (yol + sorgu) farklıysa 1.
- **Açılan pencere/bölme:** alt sayfa (telefonda tam ekran sayfa `?acik=`), yüzen panel (masaüstünde sağ üstte kayıt paneli), diyalog/alt sayfa (Filtrele, Bildirimler, form) yeni açıldıysa 1.
- **Bilginin görünmediği adım:** o adımın amaç bilgisi ekranda yoksa 1. Ölçüt her adımda tanımlı: A1 için "E2E257 sınavı (9 Ara) ve MAT 103 gözetmenlikleri (12 Ara, kabul edilmiş)", A2 için "Kabul et ve Reddet düğmesi", A3 için "arama alanı/tarih alanı/form alanları", A4 için "sıram, puanım, eşit pay, yazılı kural", A5 için "Takvime ekle/.ics bağlantısı". Ayrıntı adım listesinde `GÖRÜNMÜYOR` olarak işaretli.
- Yapılamayan = adım yapılamadı ya da amaç yol yok.

## Ölçüm notları (yöntem)

- Telefonda alt sekme çubuğunun üstünde sabit bir "A · Kenar bölmesi / B · Tam sayfa / C · Yerinde şerit" prototip anahtarı duruyor (Takvim'de, kayıt açılışı prototipinden). Ölçümde 5 sekmenin beşi de anahtarın altında kalıyor (`A1-telefon-07.png`, `elementFromPoint` ile "örtülü"). Dokunuş sayımı için betik anahtarı ve Next geliştirme simgesini gizleyip yürüdü; gerçek bir telefonda sekmelere ulaşmak anahtar kaldırılana ya da kaydırılana kadar zor. `A1-telefon-02.png` anahtarın görünür olduğu ekran.
- Sayfa yüklenirken iskelet çizgileri uzun süre kalıyor (özellikle Takvim ve Sıra'da); betik iskelet bitene kadar bekledi, süre kaydedilmedi.
- Test hesabı tek; 4 görev "Yanıt bekleyen" durumunda, 3 görev kabul edilmiş (MAT 103 ×2, E2E257).
- Staging verisinde tutarsızlık: Bildirimler'de "GMI 211 sınavı 8 Aralık'tan 16 Aralık'a taşındı" (1 Ara 16:14) yazıyor, ama sınav kaydı ve Takvim hâlâ 8 Aralık'ı gösteriyor ve görev "Yanıt bekleyen" olarak 8 Aralık (geçmiş) duruyor.
- Cihaz farkı olmayan yerlerde "iki cihazda aynı" yazıldı.

## 1. Tablo

| İş | Cihaz | Yol | Adım | Dokunuş/tık (+yazma) | Sekme değişimi | Adres değişimi | Açılan pencere/bölme | Bilginin görünmediği adım | Yapılamayan |
|---|---|---|---|---|---|---|---|---|---|
| A1 | telefon | Takvim sekmesi (hafta) | 1 | 1 | 1 | 1 | 0 | 1 | - |
| A1 | telefon | + ilk sınavı aç | 2 | 2 | 1 | 2 | 1 | 1 | - |
| A1 | telefon | 12 Ara gününü görmek (telefonda gün seçilir) | 2 | 2 | 1 | 2 | 0 | 2 | - |
| A1 | telefon | Alternatif: Görevler listesi | 1 | 1 | 1 | 1 | 0 | 0 | - |
| A1 | masaustu | Takvim sekmesi (hafta) | 1 | 1 | 1 | 1 | 0 | 1 | - |
| A1 | masaustu | + ilk sınavı aç | 2 | 2 | 1 | 1 | 1 | 1 | - |
| A1 | masaustu | 12 Ara gününü görmek (telefonda gün seçilir) | 2 | 1 | 1 | 1 | 0 | 2 | - |
| A1 | masaustu | Alternatif: Görevler listesi | 1 | 1 | 1 | 1 | 0 | 0 | - |
| A2 | telefon | Gelen kutusu: ilk bekleyen kart | 1 | 0 | 0 | 0 | 0 | 0 | - |
| A2 | telefon | Gelen kutusu: "N iş daha" → liste → kayıt | 2 | 2 | 1 | 2 | 0 | 0 | - |
| A2 | telefon | Kayıt adresi (görev) | 1 | 1 | 0 | 1 | 0 | 0 | - |
| A2 | telefon | Kayıt adresi (sınav görevi) | 1 | 1 | 0 | 1 | 0 | 0 | - |
| A2 | telefon | Zil: ilk bildirim | 2 | 2 | 0 | 1 | 2 | 1 | - |
| A2 | telefon | Zil: atama bildirimi (listede 5. satır) | 1 | 2 | 0 | 1 | 1 | 0 | - |
| A2 | telefon | Zil: sınav bildirimi → "Kendi ekranında aç" | 1 | 3 | 1 | 1 | 0 | 1 | - |
| A2 | masaustu | Gelen kutusu: ilk bekleyen kart | 1 | 0 | 0 | 0 | 0 | 0 | - |
| A2 | masaustu | Gelen kutusu: "N iş daha" → liste → kayıt | 2 | 2 | 1 | 2 | 1 | 0 | - |
| A2 | masaustu | Kayıt adresi (görev) | 1 | 1 | 0 | 1 | 0 | 0 | - |
| A2 | masaustu | Kayıt adresi (sınav görevi) | 1 | 1 | 0 | 1 | 0 | 0 | - |
| A2 | masaustu | Zil: ilk bildirim | 2 | 2 | 0 | 1 | 2 | 1 | - |
| A2 | masaustu | Zil: atama bildirimi (listede 5. satır) | 1 | 2 | 0 | 1 | 1 | 0 | - |
| A2 | masaustu | Zil: sınav bildirimi → "Kendi ekranında aç" | 1 | 3 | 1 | 1 | 0 | 1 | - |
| A3 | telefon | Arama (Görevler → arama) | 3 | 3 (+1) | 1 | 2 | 1 | 0 | - |
| A3 | telefon | Tarih alanlarına ulaş | 1 | 1 | 0 | 0 | 1 | 0 | - |
| A3 | telefon | Bildirim formunu aç | 1 | 1 | 0 | 0 | 1 | 0 | - |
| A3 | masaustu | Arama (Görevler → arama) | 3 | 1 (+2) | 1 | 2 | 0 | 0 | - |
| A3 | masaustu | Tarih alanlarına ulaş | 1 | 1 | 0 | 0 | 1 | 0 | - |
| A3 | masaustu | Bildirim formunu aç | 1 | 1 | 0 | 0 | 1 | 0 | - |
| A4 | telefon | Sıra sekmesi | 1 | 1 | 1 | 1 | 0 | 0 | - |
| A4 | telefon | + kendi satırı (döküm) | 2 | 2 | 1 | 2 | 0 | 0 | - |
| A4 | telefon | Başka kişinin satırı (sıra sekmesinden) | 1 | 2 | 0 | 1 | 0 | 0 | - |
| A4 | masaustu | Sıra sekmesi | 1 | 1 | 1 | 1 | 0 | 0 | - |
| A4 | masaustu | + kendi satırı (döküm) | 2 | 2 | 1 | 2 | 0 | 0 | - |
| A4 | masaustu | Başka kişinin satırı (sıra sekmesinden) | 1 | 1 | 0 | 1 | 0 | 0 | - |
| A5 | telefon | Takvim + sınav öğesi | 2 | 1 | 0 | 1 | 1 | 2 | takvime ekleme yolu yok |
| A5 | telefon | Sınav görevi kayıtları | 2 | 2 | 1 | 2 | 0 | 2 | takvime ekleme yolu yok |
| A5 | telefon | Hesap menüsü | 1 | 1 | 0 | 0 | 1 | 1 | takvime ekleme yolu yok |
| A5 | masaustu | Takvim + sınav öğesi | 2 | 1 | 0 | 0 | 1 | 2 | takvime ekleme yolu yok |
| A5 | masaustu | Sınav görevi kayıtları | 2 | 2 | 1 | 2 | 1 | 2 | takvime ekleme yolu yok |
| A5 | masaustu | Hesap menüsü | 1 | 1 | 0 | 0 | 0 | 1 | takvime ekleme yolu yok |

Tablo satırlarındaki "Yapılamayan": A5 tüm cihazlarda "yol yok"; başka adım yapılamadı. A2 "Zil: ilk bildirim" satırında Kabul/Reddet düğmesi hiç çıkmıyor (sınav kaydı, aşağıda).

### Ana yol özeti (son tık dahil)

| İş | Telefon | Masaüstü | Not |
|---|---|---|---|
| A1 yaklaşan sınav+görevleri gün gün görmek | Takvim sekmesi: 1 dokunuş; sınavlar görünür, görevler (12 Ara MAT 103 ×2) görünmez | aynı: 1 tık | Görevler 4. yol: 1 dokunuş, tarih sırası yok |
| A2 yanıt: Gelen kutusu ilk kart | 0 + Kabul = 1 | 0 + Kabul = 1 | kart en eski bekleyen iş (15 Ekim) |
| A2 yanıt: Gelen kutusu diğer bekleyen | 2 + Kabul = 3 | 2 + Kabul = 3 | "3 iş daha yanıt bekliyor" → liste → kayıt |
| A2 yanıt: kaydın adresi | 1 + Kabul = 2 | 1 + Kabul = 2 | telefonda tam sayfa, altta sabit Kabul/Reddet; masaüstünde liste + yüzen panel |
| A2 yanıt: zil | 2 + Kabul = 3 | 2 + Kabul = 3 | atama bildirimi listede 5. satır (kaydırma gerekir) |
| A3 arama | 3 dokunuş (+1 yazma) | 1 tık (+yazma, +Enter) | telefonda Filtrele içinde; masaüstünde yazınca süzülmedi, Enter gerekti |
| A3 bildirim formu | 1 dokunuş (üst çubuk simgesi) | 1 tık ("Görev bildir") | 7 alan; "Onaya gönder" görünür ve etkin, basılmadı |
| A4 sıram, puanım, eşit pay, kural | 1 dokunuş | 1 tık | tek ekranda |
| A5 telefon takvimine ekleme | yol yok | yol yok | .ics/takvime ekle hiçbir ekranda yok |

## 2. Adım listeleri (ekran → eylem → ne görünüyor)

Biçim: no. adım — adres → adres; eylemler; dokunuş; sekme; pencere/bölme; bilgi; ekran görüntüsü. Adres kısaltması: `?acik=` kayıt yerinde açıldı.

#### A1 · telefon

1. **Açılış (Gelen kutusu)** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen → Gelen; pencere/bölme: yok; E2E257 (9 Ara): GÖRÜNMÜYOR; MAT 103 (12 Ara): GÖRÜNMÜYOR — `A1-telefon-01.png`
2. **Takvim sekmesi** — `/dashboard` → `/calendar`; dokun: Takvim sekmesi; dokunuş 1; sekme Gelen → Takvim; pencere/bölme: yok; E2E257 (9 Ara): görünür; MAT 103 (12 Ara): GÖRÜNMÜYOR — `A1-telefon-02.png`
3. **Haftanın tamamı: 12 Aralık (MAT 103) görmek** — `/calendar` → `/calendar?date=2026-12-12`; dokun: Cmt 12 günü; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: yok; MAT 103 (12 Ara): GÖRÜNMÜYOR — `A1-telefon-03.png`
4. **Bir sınav öğesini aç (E2E257)** — `/calendar` → `/calendar?acik=exam:cmx3w3kx2000cmvfj5yduxx3e`; açılış (başlangıç noktası, sayılmaz): /calendar / dokun: E2E257 öğesi; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: acik= (kayıt yerinde); sınav ayrıntısı: görünür — `A1-telefon-04.png`
5. **Haftalık program sekmesi (Takvim içinde)** — `/calendar` → `/calendar?domain=schedule`; açılış (başlangıç noktası, sayılmaz): /calendar / dokun: Haftalık program; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: yok; MAT 103 (12 Ara): GÖRÜNMÜYOR; E2E257: GÖRÜNMÜYOR — `A1-telefon-05.png`
6. **Alternatif: Görevler sekmesi (liste, tarihe göre değil)** — `/calendar` → `/tasks`; açılış (başlangıç noktası, sayılmaz): /calendar / dokun: Görevler sekmesi; dokunuş 1; sekme Takvim → Görevler; pencere/bölme: yok; MAT 103 (12 Ara): görünür; E2E257 (9 Ara): görünür — `A1-telefon-06.png`
7. **Kanıt (sayılmaz): prototip anahtarı alt sekmelerin üstünde mi** — `/calendar` → `/calendar`; açılış (başlangıç noktası, sayılmaz): /calendar; dokunuş 0; sekme Takvim → Takvim; pencere/bölme: yok; ek: {"ust_uste":{"Gelen":"örtülü","Görevler":"örtülü","Takvim":"örtülü","Sıra":"örtülü","Duyurular":"örtülü"}} — `A1-telefon-07.png`

#### A1 · masaustu

1. **Açılış (Gelen kutusu)** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yok; E2E257 (9 Ara): GÖRÜNMÜYOR; MAT 103 (12 Ara): GÖRÜNMÜYOR — `A1-masaustu-01.png`
2. **Takvim sekmesi** — `/dashboard` → `/calendar`; dokun: Takvim sekmesi; dokunuş 1; sekme Gelen kutusu → Takvim; pencere/bölme: yok; E2E257 (9 Ara): görünür; MAT 103 (12 Ara): GÖRÜNMÜYOR — `A1-masaustu-02.png`
3. **Haftanın tamamı: 12 Aralık (MAT 103) görmek** — `/calendar` → `/calendar`; masaüstünde hafta tablosu zaten açık; ek eylem yok; dokunuş 0; sekme Takvim → Takvim; pencere/bölme: yok; MAT 103 (12 Ara): GÖRÜNMÜYOR — `A1-masaustu-03.png`
4. **Bir sınav öğesini aç (E2E257)** — `/calendar` → `/calendar`; açılış (başlangıç noktası, sayılmaz): /calendar / dokun: E2E257 öğesi; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: dialog; sınav ayrıntısı: görünür — `A1-masaustu-04.png`
5. **Haftalık program sekmesi (Takvim içinde)** — `/calendar` → `/calendar?domain=schedule`; açılış (başlangıç noktası, sayılmaz): /calendar / dokun: Haftalık program; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: yok; MAT 103 (12 Ara): GÖRÜNMÜYOR; E2E257: GÖRÜNMÜYOR — `A1-masaustu-05.png`
6. **Alternatif: Görevler sekmesi (liste, tarihe göre değil)** — `/calendar` → `/tasks`; açılış (başlangıç noktası, sayılmaz): /calendar / dokun: Görevler sekmesi; dokunuş 1; sekme Takvim → Görevler; pencere/bölme: yok; MAT 103 (12 Ara): görünür; E2E257 (9 Ara): görünür — `A1-masaustu-06.png`

#### A2 · telefon

1. **Gelen kutusu açılış: ilk bekleyen kart** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen → Gelen; pencere/bölme: yok; Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-telefon-01.png`
2. **Gelen kutusu: "N iş daha yanıt bekliyor" bağlantısı** — `/dashboard` → `/tasks?status=assigned`; dokun: "3 iş daha yanıt bekliyor"; dokunuş 1; sekme Gelen → Görevler; pencere/bölme: yok; bekleyen liste: görünür — `A2-telefon-02.png`
3. **Listeden bekleyen bir görevi aç (E2E gelen görev)** — `/tasks?status=assigned` → `/tasks/cmx469ryg002lmvnc5i6sr307?status=assigned`; dokun: E2E gelen görev satırı; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yok; Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-telefon-03.png`
4. **Görev kaydının kendi adresi (e-posta bağlantısı yerine): görev** — `/tasks/cmx469ryg002lmvnc5i6sr307?status=assigned` → `/tasks/cmx469ryg002lmvnc5i6sr307`; bağlantı (e-posta/adres): görev kaydının adresi; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yok; Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-telefon-04.png`
5. **Kendi adres: sınav gözetmenliği görevi (GMI 211)** — `/tasks/cmx469ryg002lmvnc5i6sr307` → `/tasks/demo-task-demo-exam-1-0`; bağlantı (e-posta/adres): sınav görevinin adresi; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yok; Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-telefon-05.png`
6. **Zil: Bildirimler paneli (Gelen kutusundan)** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: Bildirimler zili; dokunuş 1; sekme Gelen → Gelen; pencere/bölme: dialog; yanıt bekleyen atama bildirimi var: görünür; ek: {"panel_ilk_satirlar":"Bildirimler Kapat Daha önce Sınav bilgisi değişti 1 Ara 16:14 GMI 211 Termodinamik I sınavı 8 Aralık 10:00-12:00'den 16 Aralık 10:00-12:00'ye taşındı. Okunmamış, Görev gönderildi 1 Ara 10:15 \"H1 Onaylar ekranı satırı 1796109307323\" göreviniz temsilci onayına gönderildi. Okunmamış, Görev gönderildi 1 Ara 10:15 \"H1 Onaylar ekranı satırı 1796109305290\" göreviniz temsilci on — `A2-telefon-06.png`
7. **Zil: ilk bildirim satırını aç (ne açılıyor?)** — `/dashboard` → `/dashboard?acik=exam:demo-exam-1`; dokun: ilk bildirim: Sınav bilgisi değişti; dokunuş 1; sekme Gelen → Gelen; pencere/bölme: acik= (kayıt yerinde); kayıtta Kabul et görünür: GÖRÜNMÜYOR — `A2-telefon-07.png`
8. **Zil: atama bildirimine ulaş (liste içinde kaydır) ve aç** — `/dashboard` → `/dashboard?acik=task:cmx469ryg002lmvnc5i6sr307`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: Bildirimler zili / dokun: atama bildirimi satırı (kaydırma sayılmaz); dokunuş 2; sekme Gelen → Gelen; pencere/bölme: acik= (kayıt yerinde); kayıtta Kabul et görünür: görünür; ek: {"atama_bildirimi_listede_sira":{"satir":5,"toplam":6},"kabul_etkin":true} — `A2-telefon-08.png`
9. **Zil: sınav bildirimi → kayıt → "Kendi ekranında aç"** — `/dashboard` → `/calendar/exams/demo-exam-1`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: Bildirimler zili / dokun: Sınav bilgisi değişti / dokun: Kendi ekranında aç; dokunuş 3; sekme Gelen → Takvim; pencere/bölme: yok; Kabul et görünür (tam ekran sınav kaydı): GÖRÜNMÜYOR; ek: {"son_metin":"Takvim GMI 211 Termodinamik I Yanıtınızı bekliyor Sınav Ne zaman 8 Aralık Salı, 10:00–12:00 Nerede D-201 Hoca Prof. Dr. Örnek HOCA Gözetmen 2 atandı · 3 gerekli Diğer gözetmenler Ayşe YILDIRIM"} — `A2-telefon-09.png`

#### A2 · masaustu

1. **Gelen kutusu açılış: ilk bekleyen kart** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yok; Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-masaustu-01.png`
2. **Gelen kutusu: "N iş daha yanıt bekliyor" bağlantısı** — `/dashboard` → `/tasks?status=assigned`; dokun: "3 iş daha yanıt bekliyor"; dokunuş 1; sekme Gelen kutusu → Görevler; pencere/bölme: yok; bekleyen liste: görünür — `A2-masaustu-02.png`
3. **Listeden bekleyen bir görevi aç (E2E gelen görev)** — `/tasks?status=assigned` → `/tasks/cmx469ryg002lmvnc5i6sr307?status=assigned`; dokun: E2E gelen görev satırı; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yüzen panel (sağda); Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-masaustu-03.png`
4. **Görev kaydının kendi adresi (e-posta bağlantısı yerine): görev** — `/tasks/cmx469ryg002lmvnc5i6sr307?status=assigned` → `/tasks/cmx469ryg002lmvnc5i6sr307`; bağlantı (e-posta/adres): görev kaydının adresi; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yüzen panel (sağda); Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-masaustu-04.png`
5. **Kendi adres: sınav gözetmenliği görevi (GMI 211)** — `/tasks/cmx469ryg002lmvnc5i6sr307` → `/tasks/demo-task-demo-exam-1-0`; bağlantı (e-posta/adres): sınav görevinin adresi; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yüzen panel (sağda); Kabul et görünür: görünür; Reddet görünür: görünür; ek: {"kabul_etkin":true,"reddet_etkin":true,"son_tik":"Kabul et (basılmadı)"} — `A2-masaustu-05.png`
6. **Zil: Bildirimler paneli (Gelen kutusundan)** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: Bildirimler zili; dokunuş 1; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: dialog; yanıt bekleyen atama bildirimi var: görünür; ek: {"panel_ilk_satirlar":"Bildirimler Daha önce Sınav bilgisi değişti 1 Ara 16:14 GMI 211 Termodinamik I sınavı 8 Aralık 10:00-12:00'den 16 Aralık 10:00-12:00'ye taşındı. Okunmamış, Görev gönderildi 1 Ara 10:15 \"H1 Onaylar ekranı satırı 1796109307323\" göreviniz temsilci onayına gönderildi. Okunmamış, Görev gönderildi 1 Ara 10:15 \"H1 Onaylar ekranı satırı 1796109305290\" göreviniz temsilci onayına  — `A2-masaustu-06.png`
7. **Zil: ilk bildirim satırını aç (ne açılıyor?)** — `/dashboard` → `/dashboard?acik=exam:demo-exam-1`; dokun: ilk bildirim: Sınav bilgisi değişti; dokunuş 1; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yüzen panel (sağda); kayıtta Kabul et görünür: GÖRÜNMÜYOR; ek: {"not":"Betik yanlış pozitif verdi (arkadaki Gelen kutusu kartının Kabul düğmesi); ekran görüntüsünde sınav panelinde Kabul/Reddet yok. El ile düzeltildi."} — `A2-masaustu-07.png`
8. **Zil: atama bildirimine ulaş (liste içinde kaydır) ve aç** — `/dashboard` → `/dashboard?acik=task:cmx469ryg002lmvnc5i6sr307`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: Bildirimler zili / dokun: atama bildirimi satırı (kaydırma sayılmaz); dokunuş 2; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yüzen panel (sağda); kayıtta Kabul et görünür: görünür; ek: {"atama_bildirimi_listede_sira":{"satir":5,"toplam":6},"kabul_etkin":true} — `A2-masaustu-08.png`
9. **Zil: sınav bildirimi → kayıt → "Kendi ekranında aç"** — `/dashboard` → `/calendar/exams/demo-exam-1`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: Bildirimler zili / dokun: Sınav bilgisi değişti / dokun: Kendi ekranında aç; dokunuş 3; sekme Gelen kutusu → Takvim; pencere/bölme: yok; Kabul et görünür (tam ekran sınav kaydı): GÖRÜNMÜYOR; ek: {"son_metin":"Takvim GMI 211 Termodinamik I Yanıtınızı bekliyor Sınav Ne zaman 8 Aralık Salı, 10:00–12:00 Nerede D-201 Hoca Prof. Dr. Örnek HOCA Gözetmen 2 atandı · 3 gerekli Diğer gözetmenler Ayşe YILDIRIM"} — `A2-masaustu-09.png`

#### A3 · telefon

1. **Açılış** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen → Gelen; pencere/bölme: yok — `A3-telefon-01.png`
2. **Görevler sekmesi** — `/dashboard` → `/tasks`; dokun: Görevler sekmesi; dokunuş 1; sekme Gelen → Görevler; pencere/bölme: yok; arama kutusu: görünür; ek: {"arama_kutusu_sayfada":false} — `A3-telefon-02.png`
3. **Aramaya ulaş** — `/tasks` → `/tasks`; dokun: Filtrele; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: dialog; arama alanı: görünür; ek: {"arama_filtre_icinde":true} — `A3-telefon-03.png`
4. **"toplu" ara (başlık)** — `/tasks` → `/tasks?search=toplu`; yaz: toplu / dokun: Göster/Uygula; dokunuş 1 +yazma 1; sekme Görevler → Görevler; pencere/bölme: yok; ek: {"satir_yazdiktan_sonra":8,"adres_yazdiktan_sonra":"/tasks?search=toplu","sonuc_metin_toplu":4} — `A3-telefon-04.png`
5. **Tarihle ara: tarih alanları nerede** — `/tasks?search=toplu` → `/tasks?search=toplu`; dokun: Filtrele; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: dialog; tarih alanı görünür: görünür; ek: {"tarih_input":2} — `A3-telefon-05.png`
6. **Bildirim formunu aç (Görev bildir): son düğme basılmaz** — `/tasks` → `/tasks`; açılış (başlangıç noktası, sayılmaz): /tasks / dokun: Yeni görev (üst çubuk simgesi); dokunuş 1; sekme Görevler → Görevler; pencere/bölme: dialog; form alanları: görünür; ek: {"form_metni":"GMİM Görev bildir Görev başlığı Not (isteğe bağlı) Barem Tarih Çalışma süresi (isteğe bağlı) Bir tane daha Onaya gönder","alan_sayisi":7,"son_dugme_Onaya gönder":{"gorunur":true,"etkin":true}} — `A3-telefon-06.png`
7. **Formda aynı/benzer kayıt uyarısı var mı (mevcut bir görev adı yazılır, gönderilmez)** — `/tasks` → `/tasks`; yaz: başlık: mevcut görev adı; dokunuş 0 +yazma 1; sekme Görevler → Görevler; pencere/bölme: dialog; benzer kayıt uyarısı: GÖRÜNMÜYOR; ek: {"form_metni_sonra":"GMİM Görev bildir Görev başlığı Not (isteğe bağlı) Barem Tarih Çalışma süresi (isteğe bağlı) Bir tane daha Onaya gönder"} — `A3-telefon-07.png`

#### A3 · masaustu

1. **Açılış** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yok — `A3-masaustu-01.png`
2. **Görevler sekmesi** — `/dashboard` → `/tasks`; dokun: Görevler sekmesi; dokunuş 1; sekme Gelen kutusu → Görevler; pencere/bölme: yok; arama kutusu: görünür; ek: {"arama_kutusu_sayfada":true} — `A3-masaustu-02.png`
3. **Aramaya ulaş** — `/tasks` → `/tasks`; arama kutusu sayfada zaten görünür; ek dokunuş yok; dokunuş 0; sekme Görevler → Görevler; pencere/bölme: yok; arama alanı: görünür — `A3-masaustu-03.png`
4. **"toplu" ara (başlık)** — `/tasks` → `/tasks?search=toplu`; yaz: toplu / Enter tuşu (arama için gerekli); dokunuş 0 +yazma 2; sekme Görevler → Görevler; pencere/bölme: yok; ek: {"satir_yazdiktan_sonra":40,"adres_yazdiktan_sonra":"/tasks","enter_basildi":true,"satir_enter_sonra":8,"adres_enter_sonra":"/tasks?search=toplu","sonuc_metin_toplu":4} — `A3-masaustu-04.png`
5. **Tarihle ara: tarih alanları nerede** — `/tasks?search=toplu` → `/tasks?search=toplu`; dokun: Filtrele; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: dialog; tarih alanı görünür: görünür; ek: {"tarih_input":2} — `A3-masaustu-05.png`
6. **Bildirim formunu aç (Görev bildir): son düğme basılmaz** — `/tasks` → `/tasks`; açılış (başlangıç noktası, sayılmaz): /tasks / dokun: Görev bildir (sayfadaki düğme); dokunuş 1; sekme Görevler → Görevler; pencere/bölme: dialog; form alanları: görünür; ek: {"form_metni":"GMİM Görev bildir Görev başlığı Not (isteğe bağlı) Barem Tarih Çalışma süresi (isteğe bağlı) Bir tane daha Onaya gönder","alan_sayisi":7,"son_dugme_Onaya gönder":{"gorunur":true,"etkin":true}} — `A3-masaustu-06.png`
7. **Formda aynı/benzer kayıt uyarısı var mı (mevcut bir görev adı yazılır, gönderilmez)** — `/tasks` → `/tasks`; yaz: başlık: mevcut görev adı; dokunuş 0 +yazma 1; sekme Görevler → Görevler; pencere/bölme: dialog; benzer kayıt uyarısı: GÖRÜNMÜYOR; ek: {"form_metni_sonra":"GMİM Görev bildir Görev başlığı Not (isteğe bağlı) Barem Tarih Çalışma süresi (isteğe bağlı) Bir tane daha Onaya gönder"} — `A3-masaustu-07.png`

#### A4 · telefon

1. **Açılış** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen → Gelen; pencere/bölme: yok — `A4-telefon-01.png`
2. **Sıra sekmesi** — `/dashboard` → `/points`; dokun: Sıra sekmesi; dokunuş 1; sekme Gelen → Sıra; pencere/bölme: yok; sıram: görünür; puanım: görünür; eşit pay: görünür; neden (yazılı kural): görünür — `A4-telefon-02.png`
3. **Kendi satırı (siz)** — `/points` → `/points/e2e-user-gmim`; dokun: kendi satırı; dokunuş 1; sekme Sıra → Sıra; pencere/bölme: yok; kendi puan dökümü: görünür; görevlerim: görünür; ek: {"once_adres":"/points"} — `A4-telefon-03.png`
4. **Başka kişinin satırı (Emre AYDIN)** — `/points/e2e-user-gmim` → `/points/demo-gmim-8`; dokun: geri (Görevlendirme sırası) / dokun: Emre AYDIN satırı; dokunuş 2; sekme Sıra → Sıra; pencere/bölme: yok; başkasının puanı ve sapması: görünür; ek: {"baskasinin_gorev_dokumu":false,"not":"Görevlendirme sırası Emre AYDIN 8 puan Görev sırası 1 / 10 Paydan sapma −4,8 , eşit payın 4,8 puan altında Bu dönemki görev 3 Son görev 23 Kas 2026 Başka bir kişinin puanını, sırasını ve eşit paya göre durumunu görürsünüz. Görevleri, barem dökümü ve iletişim bilgisi yalnız yöneticilere görünür."} — `A4-telefon-04.png`

#### A4 · masaustu

1. **Açılış** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard; dokunuş 0; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yok — `A4-masaustu-01.png`
2. **Sıra sekmesi** — `/dashboard` → `/points/demo-gmim-8`; dokun: Sıra sekmesi; dokunuş 1; sekme Gelen kutusu → Görevlendirme sırası; pencere/bölme: yok; sıram: görünür; puanım: görünür; eşit pay: görünür; neden (yazılı kural): görünür — `A4-masaustu-02.png`
3. **Kendi satırı (siz)** — `/points/demo-gmim-8` → `/points/e2e-user-gmim`; dokun: kendi satırı; dokunuş 1; sekme Görevlendirme sırası → Görevlendirme sırası; pencere/bölme: yok; kendi puan dökümü: görünür; görevlerim: görünür; ek: {"once_adres":"/points/demo-gmim-8"} — `A4-masaustu-03.png`
4. **Başka kişinin satırı (Emre AYDIN)** — `/points/e2e-user-gmim` → `/points/demo-gmim-8`; dokun: Emre AYDIN satırı; dokunuş 1; sekme Görevlendirme sırası → Görevlendirme sırası; pencere/bölme: yok; başkasının puanı ve sapması: görünür; ek: {"baskasinin_gorev_dokumu":false,"not":"Görevlendirme sırası Sıradaki kişi Emre AYDIN 8 puan Son görevi 23 Kas 2026 Sizin yeriniz Görev sırası 10 / 10 27 puan Eşit payın 14,2 puan üstünde Eşit pay 128 puan ÷ 10 kişi 12,8 puan Puanı en düşük olan başta durur; yeni görev ilk ona verilir. Eşit puanda listedeki sıra korunur. Ad Puan 1 Emre AY"} — `A4-masaustu-04.png`

#### A5 · telefon

1. **Takvim sayfası** — `/calendar` → `/calendar`; açılış (başlangıç noktası, sayılmaz): /calendar; dokunuş 0; sekme Takvim → Takvim; pencere/bölme: yok; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-telefon-01.png`
2. **Takvimde sınav öğesi** — `/calendar` → `/calendar?acik=exam:cmx3w3kx2000cmvfj5yduxx3e`; dokun: E2E257; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: acik= (kayıt yerinde); takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-telefon-02.png`
3. **Sınav görevinin kaydı (GMI 211, adres)** — `/calendar?acik=exam:cmx3w3kx2000cmvfj5yduxx3e` → `/tasks/demo-task-demo-exam-1-0`; bağlantı (e-posta/adres): kayıt adresi; dokunuş 1; sekme Takvim → Görevler; pencere/bölme: yok; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-telefon-03.png`
4. **Kabul edilmiş sınav görevi kaydı (E2E257)** — `/tasks/demo-task-demo-exam-1-0` → `/tasks/cmx3w3mkm000gmvfjd9qijzxb`; bağlantı (e-posta/adres): kayıt adresi; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yok; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-telefon-04.png`
5. **Hesap menüsü / profil** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: hesap menüsü; dokunuş 1; sekme Gelen → Gelen; pencere/bölme: dialog; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-telefon-05.png`

#### A5 · masaustu

1. **Takvim sayfası** — `/calendar` → `/calendar`; açılış (başlangıç noktası, sayılmaz): /calendar; dokunuş 0; sekme Takvim → Takvim; pencere/bölme: yok; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-masaustu-01.png`
2. **Takvimde sınav öğesi** — `/calendar` → `/calendar`; dokun: E2E257; dokunuş 1; sekme Takvim → Takvim; pencere/bölme: dialog; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-masaustu-02.png`
3. **Sınav görevinin kaydı (GMI 211, adres)** — `/calendar` → `/tasks/demo-task-demo-exam-1-0`; bağlantı (e-posta/adres): kayıt adresi; dokunuş 1; sekme Takvim → Görevler; pencere/bölme: yüzen panel (sağda); takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-masaustu-03.png`
4. **Kabul edilmiş sınav görevi kaydı (E2E257)** — `/tasks/demo-task-demo-exam-1-0` → `/tasks/cmx3w3mkm000gmvfjd9qijzxb`; bağlantı (e-posta/adres): kayıt adresi; dokunuş 1; sekme Görevler → Görevler; pencere/bölme: yüzen panel (sağda); takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-masaustu-04.png`
5. **Hesap menüsü / profil** — `/dashboard` → `/dashboard`; açılış (başlangıç noktası, sayılmaz): /dashboard / dokun: hesap menüsü; dokunuş 1; sekme Gelen kutusu → Gelen kutusu; pencere/bölme: yok; takvime ekle / ics: GÖRÜNMÜYOR; ek: {"ics_baglanti_sayisi":0,"ics_dugme":0} — `A5-masaustu-05.png`

## 3. 2026-12-04 yürüyüşüyle fark (aynı işler)

Eski değerler `local-artifacts/olcum/urun-temeli/bulgular.md` ve `olcum.json`'dan. Bugünkü sayılar bu klasörün satırlarından.

| Eski iş | 2026-12-04 | 2026-12-09 | Fark |
|---|---|---|---|
| A-1 yanıt (bağlantıdan) | bağlantı (1) + Kabul (2) = 2; Kabul/Reddet açılışta görünür | aynı: 1 + Kabul = 2; Gelen kutusu ilk kartında 0 + Kabul = 1 | Değişmedi. Masaüstünde kayıt artık tam sayfa değil, listenin üstünde yüzen panel (`A2-masaustu-04.png`); telefonda tam sayfa, Kabul/Reddet altta sabit (`A2-telefon-04.png`) |
| A-1 yanıt (zil) | zil (1) + bildirim satırı (2) + Kabul (3); panelde atama bildirimi yoktu, ilk görev bildirimine gidildi | zil (1) + atama bildirimi (2) + Kabul (3); atama bildirimi panelde var ama 5. satırda (kaydırma) | Yol artık atama bildirimine gidiyor; sıralama kronolojik, ilk satır sınav değişikliği |
| A-1 yeni | yoktu | Gelen kutusu "N iş daha yanıt bekliyor" → liste → kayıt = 2 + Kabul = 3 | Yeni yol |
| A-1 yeni | yoktu | Sınav kaydı (Takvim ya da zil) "Yanıtınızı bekliyor" yazıyor ama Kabul/Reddet yok; "Kendi ekranında aç" (`/calendar/exams/<id>`) sonrası da yok (zil yolu 3 dokunuşta yanıtsız biter) | Yeni: sınav kaydı ve görev kaydı ayrı; yanıt düğmesi yalnız görev kaydında (`/tasks/<id>`) |
| A-2 çizelgem (masaüstü) | Takvim (1) + Liste (1) = 2 tık, 5 gün | Takvim (1) = 1 tık, hafta tablosu (7 gün); "Liste" düğmesi yok; Gün/Hafta/Ay | Liste yok, hafta tablosu varsayılan; 1 tık |
| A-2 çizelgem (telefon) | Takvim 1 dokunuş, ay ızgarası + seçili tek gün, Liste yok | Takvim 1 dokunuş; hafta şeridi (Pzt 7 … Paz 13) + seçili gün ve ertesi günün listesi (2 gün) | Ay ızgarası yerine hafta şeridi |
| A-2 kapsam | görevler ayrı sorulmadı | Takvim yalnız sınavları gösteriyor: 12 Ara MAT 103 gözetmenlikleri (Görevler'de "Kabul ettiniz, 12 Ara") Takvim'de yok; "Haftalık program" sekmesi "Haftalık program kaydı yok" | Yeni gözlem: Takvim ≠ benim görevlerim |
| A-3 arama (telefon) | Görevler (1) + Filtrele (2) + Göster (3), 4 sonuç | aynı: 3 dokunuş, 4 sonuç ("Filtrele (1)" etiketine dönüyor) | Değişmedi |
| A-3 arama (masaüstü) | arama kutusu sayfada, 0 dokunuş, 22 satır | kutu sayfada (Görevler 1 tık); yazınca 2,5 sn sonra liste süzülmedi (40 satır, adres `/tasks`); Enter sonrası 8 satır, adres `?search=toplu` | Yeni: Enter gerekiyor (eski koşuda ayrıntı kayıtlı değil, 22 satır sayıldı) |
| A-3 tarihle arama | yalnız Filtrele içinde | aynı: iki cihazda Filtrele içinde (1 dokunuş daha) | Değişmedi |
| A-3 bildirim formu | ölçülmedi | 7 alan (başlık, not, barem, tarih, süre, "bir tane daha", "Onaya gönder"); yazılan başlık mevcut bir görevin adı olsa da benzer kayıt uyarısı çıkmadı | Yeni; mükerrer uyarısı yok |
| A-4 sıram, neden ben | Puan Tablosu: sıra 6/10, puan 400; sıra kuralı bir cümle; eşit pay yok (H1: 3 parçadan 2'si) | Sıra sekmesi, tek ekranda: "Sizin yeriniz Görev sırası 10 / 10, 27 puan, eşit payın 14,2 puan üstünde", "Eşit pay 128 puan ÷ 10 kişi = 12,8 puan", kural cümlesi; satırlarda sapma ve son görev tarihi | Eşit pay artık var; H1 parçaları görünür. Masaüstünde sayfa ilk sıradaki kişiyi (Emre AYDIN) açıyor, kendi satırın için 1 tık gerekir |
| A-4 başkası | peek paneli, içerik kontrol edilmedi | başka kişinin sayfası: puan, sıra, sapma, dönemdeki görev sayısı, son görev; "Görevleri, barem dökümü ve iletişim bilgisi yalnız yöneticilere görünür" yazıyor | Doğrulandı |
| Gezinme (A-1/A-2/A-4 ortak) | telefon alt sekme: Gelen, Görevler, Takvim, Sıra, Duyurular | aynı etiketler; masaüstü sol menüde "Görevlendirme sırası", telefonda "Sıra"; telefonda prototip anahtarı sekmeleri örtüyor | Etiket farkı eski koşuda da vardı |

## 4. Gözlem: aynı bilgi hangi ekranda hangi biçimde

**Görevim**
- Gelen kutusu: önde bir kart (en eski bekleyen iş, 15 Ekim; başlık, barem adı + puan, tarih "15 Ekim Perşembe", Reddet/Kabul et); altında "3 iş daha yanıt bekliyor" bağlantısı; "Son güncellemeler" 5 satır (durum + göreli zaman "Onaylandı, 3 gün önce", puan).
- Görevler: iki grup, "Yanıt bekleyen" (tarih + puan) ve "Diğer görevler" (durum metni + kısa tarih "12 Ara" + puan); masaüstünde durum sekmeleri ve Filtrele, telefonda yalnız Filtrele. Sıralama tarihe göre değil, duruma göre gruplu; yaklaşan işler 9 ve 12 Aralık, geçmiş işlerle aynı listede.
- Sıra → kendi sayfam: barem dökümü (Barem, Adet, Puan, toplam 27) ve "Görevler (tüm kayıtlar)" listesi; her satırda barem adı ("E2E Sınav Görevi") durumla birlikte.
- Kayıt (görev): "Yanıtınızı bekliyor" etiketi, Ne zaman (tam tarih "1 Aralık 2026 Salı"), Atayan, Puan, "Kabul ederseniz 5 puan eklenir, sıranız 10 olarak kalır."
- Bildirimler: olay cümleleri ("Yeni görev atandı - yanıt bekleniyor", "Görev gönderildi"); sıralama kronolojik, okunmamış nokta.

**Sınavım**
- Takvim: masaüstünde hafta tablosu (saat ızgarası, kutuda "10:00 ✓ E2E257", saat simgesi bekleyen için); telefonda gün şeridi + seçili gün ve ertesi günün listesi ("10:00 ✓ E2E257 E2E bildirim sinavi / E2E-1"). Yalnız sınavlar.
- Sınav kaydı (panel ya da `?acik=exam:`): Ne zaman, Nerede, Hoca, Gözetmen "1 atandı · 1 gerekli", Diğer gözetmenler; durum masaüstü panelinde "Siz: Kabul ettiniz", telefonda başlık altında "Kabul ettiniz". Yanıt bekleyen sınavda Kabul/Reddet yok.
- Görevler'de sınav görevi olarak ("Gözetmenlik: MAT 103 - Matematik I", "GMI 211 Termodinamik I sınav gözetmenliği") ayrıca duruyor; sınav kaydından göreve ya da görevden sınava bağlantı görmedim.
- Bildirimler: "Sınav bilgisi değişti … taşındı" ve "… sınavına gözetmen olarak atandınız".

**Sıram**
- Sıra sekmesi: "Sıradaki kişi" (ad, puan, son görevi), "Sizin yeriniz" (Görev sırası 10 / 10, 27 puan, eşit paydan sapma), "Eşit pay" (128 ÷ 10 = 12,8), kural cümlesi, tüm kişiler listesi (sıra, ad, puan, sapma, görev sayısı, son görev).
- Kendi sayfam: aynı üç sayı başlıkta ("27 puan", "Görev sırası 10 / 10", "Paydan sapma +14,2", "Bu dönemki görev 10", "Son görev").
- Görev kaydı: "sıranız 10 olarak kalır" (kabul sonrası sıra tahmini).
- Başka kişinin sayfası: puan, sıra, sapma, görev sayısı, son görev; dökümü ve görevleri yok (yöneticiye görünür).
- Gelen kutusunda ya da Takvim'de sıram görünmüyor; yalnız Sıra sekmesinde ve görev kaydında.

**Biçim farkları (aynı şey)**
- Tarih: "15 Ekim Perşembe" (kart ve liste başlığı), "12 Ara" (Diğer görevler), "1 Ara 10:15" (son güncellemeler), "3 gün önce" (göreli), "1 Aralık 2026 Salı" (kayıt), "8 Aralık Salı, 10:00–12:00" (sınav kaydı).
- Durum: "Yanıtınızı bekliyor" (kayıt, Gelen kutusu), "Yanıt bekleyen" (grup başlığı, sekme "Yanıt bekliyor"), "Onay bekliyor", "Kabul ettiniz", "Onaylandı", "Reddedildi".
- Sıra ekranı masaüstünde "Görevlendirme sırası", telefonda "Sıra"; başlık iki cihazda "Görevlendirme sırası".
- Kayıt açılışı: Gelen kutusu ve Takvim'de `?acik=` ile yerinde (telefonda tam sayfa, masaüstünde yüzen panel/popover); Görevler'de `/tasks/<id>` adresi (masaüstünde liste + panel, telefonda tam sayfa); sınav kaydı `/calendar/exams/<id>` (tam sayfa).
- Yeni görev girişi: telefonda üst çubuk simgesi ("Yeni görev") ve Takvim'de "Görev bildir" düğmesi; masaüstünde sayfa düğmesi "Görev bildir" ve üst çubuk simgesi; Görevler sayfasında telefonda sayfa düğmesi yok.

## 5. A5: telefon takvimine ekleme

Yol yok. Baktığım yerler (5 ekran ×2 cihaz, hepsi `ics_baglanti_sayisi: 0`, `Takvime ekle` düğmesi yok): Takvim sayfası, Takvim'de sınav öğesi (panel/tam sayfa), bekleyen sınav görevi kaydı, kabul edilmiş sınav görevi kaydı, hesap menüsü (Hesap, Şifre değiştir, Tema, Bu sayfada yardım, Çıkış yap). Kodda da `.ics`, `text/calendar`, `VCALENDAR`, `webcal`, e-posta eki izine rastlanmadı (`src/` taraması, salt okuma). Bildirim e-postası içeriği çalıştırılmadı (e-posta gönderilmedi).
