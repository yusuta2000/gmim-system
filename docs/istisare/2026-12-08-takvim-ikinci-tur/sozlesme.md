# Takvim ikinci tur: Fatih'in Ar.Gör gözüyle bildirdikleri — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-08 · Ana oturum · Tür: istişare (derinlik: kök neden ve yere bağlama)

Kaynak: Fatih'in kendi Ar.Gör hesabıyla E5 sonrası takvimi kullanırken çektiği yedi ekran görüntüsü ve sohbetteki dokuz madde. Kod `main` `0debc6b` üstünde okundu. Tarayıcıda yeniden koşulmadı (§10).

**Sonuç satırı.** Hizmet ettiği sonuç: takvimin "kim ne zaman müsait" sorusunu (E5 Problem Statement) **doğru veriyle** cevaplaması. Ölçü: bir Ar.Gör'ün gerçek meşguliyetinin (sınav, ders, izin, saatli görev) takvimde saatiyle görünme oranı. Bu çıktıyla verilecek karar: hangi madde hemen (şemasız) bir bilete, hangisi şema paketine, hangisi karar değişikliğine gider.

## 1. İstenen ve önerim

İstenen: dokuz maddeyi incele, her birinin açık işlerde ya da ileriki işlerde yerini bul ya da yeni iş olarak aç.

Alanın en iyisinin ayrıca yapacağı (planlama ürünü ekibi, ör. vardiya çizelgesi yazılımları): maddeleri tek tek değil **bilgi akışı** olarak okumak. Takvim bir çıktıdır; doğru olması için dört girdinin (sınav, görev, ders, yokluk) saatiyle ve geçerlilik süresiyle girilmesi gerekir. Fatih'in maddelerinin altısı aynı kök nedene iner: **girdi eksik ya da süresiz, ya da Ar.Gör girdiyi kendisi giremiyor**. Kalan üçü görünüş ve geziniş.

Önerim: dokuz maddeyi üç kümeye ayır:
- **T2 (şemasız, Takvim ikinci tur):** 4, 5, 6a ve 3'ün "kendi programımı gireyim" yarısı.
- **K (ortak kabuk, yeni kalıp):** 7 ve 8. Takvim, Onaylar, Personel ve Sıra aynı parçalarla düzelir.
- **Ş (şema paketi):** görev saati, program dönemi ve yokluğun "meşgul" türü. Ş1–Ş4'ün yanına girer.

## 2. Madde tablosu (kanıtla)

| # | Madde | Kodda bulunan | Kök neden | Yeri |
|---|---|---|---|---|
| 1 | Ar.Gör'ün bildirdiği iki gözetmenlik takvimde "Tüm gün" | `Task` modelinde saat yok; yalnız serbest metin `hoursWorked` ("Çalışma süresi", `prisma/schema.prisma:57`, `task-compose.tsx:232`). Takvim görevi her zaman `allDay: true` yapar (`calendar-board.ts:356`, `:424`). Ar.Gör sınav oluşturamaz, sınava kendini bağlayamaz | **Şema:** görevin başlangıç ve bitiş saati yok. E5 spec'i bunu "şema paketine yeni madde" diye bıraktı (`docs/specs/2026-12-08-e5-takvim.md:172`, logbook `2026-12-08-ana-oturum-e5-takvim-karar.md:56`), ama ekran listesinin Ş tablosuna **girmedi** (`ekran-listesi.md:43–45` yalnız Ş1–Ş3) | **Ş5 Görev saati** (yeni satır) + E6 görev penceresinde saat alanı. Ek risk: bağsız gözetmenlik, temsilcinin ızgarasında sınav değil görev rengiyle görünür ve uygunluk hesabını kapatmaz (E5 spec "Out of Scope", Fizik 1 ile aynı aile) |
| 2 | Geçen dönemin programları hâlâ etkin; "program" ne demek | `WeeklySchedule` = haftanın günü + saat + açıklama + kişi; **dönem ya da tarih sınırı yok** (`schema.prisma:118–128`). Her hafta sonsuza kadar tekrar eder; Bölüm ızgarasında "Ders" olur ve o saati uygunsuz yapar | Tanım yok (GLOSSARY'de "program" sözcüğü 0 kez). Veride süre yok | **Sözlük:** "Ders programı = kişinin her hafta aynı saatte tekrar eden dersi ya da sabit meşguliyeti; o saat görev verilmez". **Şemasız acil yol:** Dönem Yönetimi'nde dönem açılırken eski ders programını gösterip temizleme (silme = Fatih onayı). **Şema:** satıra dönem bağı → **Ş6 Program dönemi** |
| 3a | Ar.Gör dolu olduğu saati giremiyor | `POST/DELETE /api/weekly-schedule` yalnız `admin`, `dekan`, `baskan` (`route.ts:50`, `:94`); GET Ar.Gör'e kendi satırlarını verir (`:27`) | Yazma kuralı. Şema gerekmez | **T2:** Ar.Gör kendi ders programını ekler ve siler. Bu bir yazma kuralı değişikliği, karar Fatih'te. `user` rolüyle negatif test: başkasının satırına yazamaz |
| 3b | Ar.Gör izinli olduğu zamanı giremiyor | Yokluk tablosu yok. E5 "Yokluk" rengini ve taramasını kurdu, veri yok | Ş3 zaten planlı | **Ş3 Yokluk** (var). Öneri: Ş3'e tek seferlik **"Meşgul (saatli)"** türü. Haftalık olmayan dolu saat (toplantı, hastane) böylece de girilir |
| 4 | Ders çipine tıklayınca ne olduğu görünmüyor, yalnız gün seçiliyor | Ders öğesi `onClick={() => selectDay(cell.day)}` (`department-calendar-face.tsx:570`). Dersin kayıt sayfası yok. Bilgi yalnız sağ paneldeki kişi satırında (`14:30–17:30 Isı Geçişi Dersi`) ve tarayıcının yavaş `title` ipucunda | Tasarım boşluğu: ders "kayıt" değil, ama bilgisi de yok | **T2:** ders çipi yerinde küçük kart açar (kim, gün, saat, "her hafta"; yönetici için "Dersi sil"). Katalogda `olay-karti` var |
| 5 | Sınava tıklayınca tam sayfa açılıyor, takvim arkada kalıyor | **Bilinçli karar:** ADR-0042 Takvim'in Peek istisnasını kaldırdı. Kayıt `RecordContainer mode="page"` ile tam sayfa açılıyor, "‹ Takvim" geri veriyor (ADR-0029 madde 9) | Karar çıktısı Fatih'in kullanımında bağlamı koparıyor: takvimde kayda bakarken çoğu zaman "o gün kim boş" sorusu da açık | **Karar değişikliği (Fatih):** geniş ekranda kayıt, gün panelinin yerinde (sağ bölme) açılsın, ızgara yerinde kalsın. Dar ekranda ve telefonda tam sayfa sürsün. ADR-0042 ve ADR-0029 madde 9 "Değişti" alır |
| 6a | Gün panelinde "Tüm gün · yanıt bekliyor": izin isteği gibi okunuyor | Onaylanmamış her görev `pending` olur (`calendar-board.ts:355`, `:425`), etiketi "yanıt bekliyor" (`roster-grid.tsx:30`). Ar.Gör'ün **kendi bildirdiği, temsilci onayı bekleyen** görev ile **atanmış, kişinin cevabını bekleyen** görev aynı etikete düşüyor | Durum eşlemesi iki anlamı birleştiriyor | **T2 (hata):** dört durum: kabul etti, yanıt bekliyor (atanmış), **onay bekliyor** (bildirilen), reddetti. Lejant ve ikon da ayrılır |
| 6b | "Tüm gün" sözü izin gibi okunuyor | Saatsiz görev için tek metin "Tüm gün" (E5 metin tablosu) | 1'in yan etkisi | Ş5 gelince kalkar. O zamana kadar metin kararı T2'de Fatih'e sorulur (öneri: "Saat yok") |
| 7 | Sağ panel Linear gibi açılıp kapansın (Takvim, Personel, Onaylar, Sıra) | Takvim Hafta görünümünde geniş ekranda panel **kapatılamıyor** (`showPanel` `split === true` iken hep açık, `department-calendar-face.tsx:217`; kapat yalnız Ay görünümünde `:601`). Onaylar, Personel ve Sıra tek ortak parçayı kullanıyor (`QueueLayout`, `queue-layout.tsx:28`): sabit iki sütun, kapatma yok | Kalıp kataloğunda "bölme aç/kapa" yok | **K (yeni kalıp, ADR):** sağ üstte panel düğmesi, ipucunda kısayolla ("Paneli gizle ⌘."), tercih ekran başına hatırlanır. İki parçada uygulanır: `RosterGrid.Layout` ve `QueueLayout`. Dört ekran birden düzelir |
| 8 | Üzerine gelince açıklama (ipucu) yok | Kodda ipucu parçası **0**. Yalnız kişi adlarında önizleme kartı var (`HoverPreview`, `entity-link.tsx`). 16 simge düğmesi yalnız `aria-label` taşıyor; 65 yerde tarayıcının yerel `title`ı var (gecikmeli, biçimsiz, klavyede ve dokunmatikte yok) | Kalıp eksik | **K:** ortak ipucu parçası, `@ui-sdk/react` 0.1.0-beta.23 içinde var (`Tooltip`, `TooltipShortcut`; `node_modules/@ui-sdk/react/dist/tooltip.d.ts`). **Yeni bağımlılık yok.** Önce 16 simge düğmesi ve kesilen çip adları, sonra `title` yerleri |
| 9 | Nereye girer | — | — | §7 |

## 3. Tür

**Derinlik** (asıl) ve **menzil.** Derinlik: her maddenin kök nedeni dosya:satırla bulundu. Menzil: vardiya ve bakım planlamasında "müsaitlik = girdilerin birleşimi" yöntemi. Gemide de nöbet çizelgesi izin, hastalık ve sabit görevler yazılmadan doğru çıkmaz. **Yükseklik değil**, çünkü kalıcı akışı (Ar.Gör'ün kendi girdisi) bu konuşma değil Ş3, Ş5 ve T2 kurar.

## 4. Çıta

- **Google Takvim / Outlook:** saatli olay, "meşgul / boş" (free/busy) ayrımı, yinelenen olayın bitiş tarihi ("şu tarihe kadar tekrarla"). Bizim program satırımızda bitiş yok: madde 2.
- **Linear:** sayfa başında sağ bölme düğmesi ve her simgede kısayolu gösteren ipucu. Notion'da kayıt "yan önizleme" (side peek) ile listenin yanında açılır, liste görünür kalır (bildiğim, bu oturumda yeniden açılmadı).
- **Çizelge yazılımları (Deputy, When I Work, bildiğim):** çalışan kendi "müsait değilim" saatini girer, yönetici onaylar. Bizde Ar.Gör hiçbir girdi yapamıyor.

Çıtayı aştığımız yer: uygunluk bugün de **görevlendirme sırasıyla aynı satırda** (E2 + E5). Çıta ürünlerinde adalet sırası yok. Girdiler tamamlanınca "kim boş ve sırası kimde" tek bakışta okunur.

## 5. Ekip ve gerilim

- **Planlama (çizelge):** eksik girdi doğru çizelgeyi imkânsız kılar → önce Ş3, Ş5, Ş6.
- **Ürün (benimseme):** şema paketi repo sahibinde bekliyor. Şemasız kısmı (T2, K) bugün değer verir.
- **Güvenlik/görünürlük:** Ar.Gör'e yazma açmak ADR-0002'ye dokunur. Yalnız kendi satırı ve negatif test şart.
- **Etkileşim tasarımı:** madde 5 ADR-0042'yi geri çeviriyor. ADR-0042'nin gerekçesi tek kayıt kabı ve gezinme kuralıydı. Yan bölme, ADR-0029'un "kaynak ekranda açılır" kuralına daha iyi uyar, ama bir kap türü daha demektir.

Gerilim: planlama "önce şema" der; ürün "şema bekliyor, şemasız olanı şimdi yap" der. Çözüm: ikisi paralel. T2 ve K şemayı beklemez.

**Hasımın sorusu: "Bu iş başarısız oldu. Neden?"** Ar.Gör'ler kendi programını ve yokluğunu girmedi. Takvim yine boş göründü ve temsilci telefonla aramaya döndü. Önlem: girdi ilk girişte istenir (dönem başında "ders programını gir" bildirimi), eski dönem programı dönem açılışında temizlenir. Ölçü: dönemin ilk haftası sonunda programı olan aktif Ar.Gör oranı.

## 6. Ham madde ve yoklama

Doğrulanan iddialar (en ucuz yoklama):
1. Görevde saat alanı yok: `prisma/schema.prisma:53–74`.
2. Programda dönem yok, Ar.Gör yazamaz: `schema.prisma:118–128`, `src/app/api/weekly-schedule/route.ts:50,94`.
3. Ders çipi gün seçer: `department-calendar-face.tsx:570`. Hafta panelinde kapat yok: `:217`, `:601`.
4. Bildirilen görev "yanıt bekliyor": `calendar-board.ts:355,425` + `roster-grid.tsx:28–32`.
5. İpucu parçası yok, ui-sdk'da var: `grep -rln -i tooltip src` → yalnız `hover-preview.tsx`; `node_modules/@ui-sdk/react/dist/tooltip.d.ts`.

Doğrulanmayan (bildiğim): Linear'ın bölme kısayolu; production'da kaç eski dönem program satırı olduğu (production'a bağlanılmaz, salt okuma sorgusu repo sahibinde).

## 7. Sınıflandırma (madde 9'un cevabı)

| Küme | Maddeler | Türü | Var olan işle ilişkisi |
|---|---|---|---|
| **T2 Takvim ikinci tur** (yeni iş, şemasız) | 3a, 4, 5, 6a, 6b metni | Hata + istek + bir karar | E5 ve takvim-uyum kapandı. Bunlar E5'in kullanımda çıkan ikinci turu. Spec → bilet zinciri |
| **K Kabuk: ipucu ve bölme** (yeni iş, şemasız, yeni kalıp) | 7, 8 | Kalıp eksiği | Ekran listesinde sahibi yok. E5.5 "ipucu ~7" form içi yardım metnidir, bu değil. Dört ekrana birden dokunur, T2'den önce gelmesi T2'nin bölmesini de verir |
| **Ş paketi** (repo sahibi) | 1 → **Ş5 Görev saati**; 2 → **Ş6 Program dönemi**; 3b → **Ş3** + "Meşgul" türü | Şema | Ş5 E5'te söz verilmiş ama tabloya yazılmamış. Ş4 Kendime Notlar önerili |
| **Sözlük** (hemen) | 2 | Tanım | GLOSSARY'ye "Ders programı" |
| **E6** (var) | 1'in ekran yarısı | Görev penceresinde saat alanı | Ş5'e bağlı |

Takvimin "dikey" olduğu gözlemi doğru: dört girdinin dördü de (sınav, görev, ders, yokluk) uygunluğu besliyor ve takvimde birleşiyor. Bu yüzden T2'nin spec'i girdileri tek tabloda tutar: hangi girdi, kim girer, saati var mı, süresi var mı.

## 8. Ölçü

- Tahmin (sonuçtan önce): T2 + K şemasız 2–3 gece koşusu (Gemini/T3, E5 ölçeğinde 10–14 bilet). Ş5 + Ş6 tek migration, repo sahibinde.
- Hedef: Ar.Gör'ün takvimde girebildiği girdi türü 0/4 → 2/4 şemasız (görev bildirimi + kendi ders programı), Ş sonrası 4/4 (+ yokluk, + saatli görev). Simge düğmelerinde ipucu 0/16 → 16/16. Kapatılabilir bölme 0/4 ekran → 4/4. Takvimde kayda bakarken ızgara görünür: hayır → evet (≥1280 px).
- Dış hakem: gezinme yürüyüşü (ADR-0029, 0 kopuk), kalıp testi ve envanter (ADR-0034), `user` rolüyle negatif yazma testi, Fatih'in Ar.Gör hesabıyla aynı yedi ekranı yeniden çekmesi.

## 9. Fatih'e ayrılmış kararlar (önerimle)

1. **Sınav kaydı Takvim'de nerede açılsın?** Öneri: ≥1280 px'te sağ bölmede (gün panelinin yerinde), ızgara yerinde. Altında tam sayfa sürer. (ADR-0042 değişir.)
2. **Ar.Gör kendi ders programını ekleyip silebilsin mi?** Öneri: evet, yalnız kendi satırları. (Yazma kuralı, ADR-0002.)
3. **Şema paketine Ş5 Görev saati ve Ş6 Program dönemi eklensin mi; Ş3'e "Meşgul" türü?** Öneri: evet, tek pakette repo sahibine.
4. **Bildirilen görevin etiketi "onay bekliyor" olsun mu?** Öneri: evet.
5. **Sıra:** K → T2 → Ş paketi (paralel). Öneri: evet. K, T2'nin panel düğmesini de verir.

## 10. Çerçeve dışı

- Bu oturumda tarayıcıda yeniden koşulmadı. Kanıt Fatih'in ekran görüntüleri ve kod. T2 spec'inin ilk işi staging'de Ar.Gör ve Temsilci yürüyüşüyle yedi ekranı yeniden üretmek.
- `CURRENT.md` takvim-uyum için "push yok" diyor, ama yerel `main` ile `origin/main` eşit. Takvim-uyum kapanış kapısı (code-review, hallmark, changelog) açık görünüyor. Ayrı kontrol.
- "Gazi hoca sınav" gibi başka bölümün ya da dış hocanın sınavında gözetmenlik: sınav kaydı yok. Ar.Gör'ün "sınav + kendim gözetmen" bildirmesi ayrı bir karar (sınav oluşturma bugün yalnız yönetici).
