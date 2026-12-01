# İstişare: "Düzenleyemiyorum, silip yeniden yapıyorum" açığı

Tarih: 2026-12-01 · Tür: istişare (kod yok; Fatih "yap" deyince iş başlar) · Tetik: Takvim'de ERS 1 sınavının tarihi değişti, kayıtta düzenleme yok.

## 1. İstenen ve önerim

İstenen: sınavı takvimde yerinde düzenleyebilmek; benzer kullanım açıklarını ve bu tür uygulamalarda olup bizde olmayanları bulmak.

Önerim: tek ekranı yamamak yerine açığı **adıyla** kapatmak. Bulgu: portalda neredeyse hiçbir kayıt düzenlenemiyor (aşağıda tablo). Sınav düzenleme ilk iş; aynı kalıp (kayıt panelinde "Düzenle" → aynı form dolu açılır → kaydedince bağlı kayıtlar ve kişiler güncellenir) sonra program, görev, kişi ve baremde tekrarlanır.

Bu bir **kullanılabilirlik** açığı ama sınavda ondan fazlası: sil-yeniden-yap **veri bozar**. `DELETE /api/exams` kabul edilmiş gözetmenlik görevlerini puanıyla korur ama sınav bağını koparır (`src/app/api/exams/route.ts:80-131`). Yeni sınav 0/2 gözetmenle başlar; eski kabul edilmiş görevler eski tarihte kalır; aynı kişiler yeniden atanırsa ikinci kez puan alır (çift kayıt — fix-plan'ın zaten temizlemeye çalıştığı hata türü).

## 2. Tür

Derinlik (iş doğru yapılsın; bağlı görev, puan, bildirim zinciri tutarlı kalsın) + yükseklik (temsilci sil-yeniden-yap döngüsünden çıksın). Menzil: takvim ürünlerinin "değişiklik → katılımcıya bildir" yöntemi.

## 3. Çıta (bildiğim)

- **Google Calendar:** etkinliğe tıkla → düzenle; saat değişince "Konuklara bildirilsin mi?" sorar; sürükleyerek taşı; katılımcının yanıtı tarih değişince sıfırlanabilir.
- **Linear:** kayıt panelinde her alan yerinde düzenlenir; her değişiklik kaydın etkinlik geçmişine düşer; silmede "Geri al" bildirimi.
- Bizim aştığımız yer: tarih/saat/yer değişince **barem puanını yeniden hesaplamak** (gün/saat/yer puanı belirliyor, `src/features/calendar/barem.ts`) ve farkı göstermek. Genel takvimler bunu bilmez.

## 4. Ekip ve gerilim

- Veri bütünlüğü: kabul edilmiş göreve dokunmak puan toplamını değiştirir → dikkatli.
- Kullanıcı: temsilci tek tıkla düzeltmek ister, soru yağmuru istemez.
- Ar.Gör: kabul ettiği sınavın saati değiştiyse haberi olmalı; gelemiyorsa çıkabilmeli.
- Gerilim: tarih değişince kabul edenleri "yeniden yanıt bekliyor"a çekmek doğru (Google böyle) ama puanı geri almak/yeniden eklemek gerekir → karmaşa. Öneri: kabul korunur, kişiye bildirim+mail gider, kişi gelemiyorsa reddeder (ret zaten slotu boşaltıyor mu? — kabul edilmiş görevde ret yolu yok, aşağıda açık).
- Hasım sorusu "Başarısız oldu, neden?": tarih değişti, gözetmen bildirimi görmedi (mailler Junk'a düşüyor, `CURRENT.md`), sınava gelmedi. → Bildirim metni açık olmalı, panelde "tarih değişti" izi kalmalı.

## 5. Ham madde (doğrulandı)

- Exam uçları: `GET POST DELETE` (`src/app/api/exams/route.ts`), `[id]`: yalnız `GET`. Güncelleme ucu yok.
- Sınav paneli: yalnız "Gözetmen ekle", "Otomatik ata", "Sınavı sil" (`supervisor-form.tsx:102-116`).
- Gözetmenlik görevi sınavın tarih/saat/ders adını **kopyalar** (`supervision.ts:61-75`: `description`, `hoursWorked`, `date`). Sınav değişince bunlar da güncellenmeli.
- `Exam.day` metin olarak ayrı saklanıyor (`schema.prisma:94`); tarihten yeniden türetilmeli.
- Barem gün/saat/yer/ders havuzuna bağlı (`barem.ts`); puan düzeltme fonksiyonu zaten var (`correctTaskPoints`, fix-plan).
- Tüm uçların yöntem taraması (komut: `find src/app/api -name route.ts` + `grep export async function`): `PUT/PATCH` yalnız duyuru, onay (puan), rol/aktiflik/parola, bildirim, pending-duty'de.

## 5b. Düzenleme açığı tablosu

| Kayıt | Bugün | Sonuç |
|---|---|---|
| Sınav | sil + yeniden yap | kabul edilenlerin bağı kopar, çift puan riski |
| Gözetmen (sınavdan çıkar/değiştir) | Görevler'den görevi silmek (dolaylı) | temsilci yolu bilmiyor |
| Haftalık program satırı | sil + ekle | küçük; veri riski yok |
| Görev (açıklama, tarih, kategori) | silip yeniden; puan yalnız Onaylar'da | onaylı görevde puan geçmişi kopar |
| Kişi (ad, e-posta, telefon) | yok | yanlış e-postaya mail gider |
| Barem (puan/ad) | kod gerekir (AGENTS.md) | her değişiklikte geliştirici |
| Silinen şey | geri alınamaz | yanlış tık kalıcı |

## 5c. Bu tür uygulamalarda olup bizde olmayanlar (bildiğim; öncelik sırası)

1. Sınav düzenleme + bağlı görevlere yayılım (bu iş).
2. Gözetmen değiştir/çıkar (panelden, kişi adının yanında).
3. Sınav programını Excel'den toplu içe aktarma (fakülte programı tablo olarak yayınlanır; tek tek girmek en uzun iş).
4. Sınavı kopyala ("aynı dersin finali").
5. Gözetmenin "gelemiyorum / takas" isteği; kabul ettikten sonra da.
6. Sınavdan bir gün önce hatırlatma bildirimi/maili.
7. Ar.Gör'e "takvimime ekle" (.ics) — kendi gözetmenlikleri telefon takvimine düşer.
8. Kayıt başına değişiklik geçmişi ("tarih 2 Ara → 9 Ara, Fatih, 1 Ara").
9. Silmede "Geri al" (kısa süre).
10. Takvimde sürükle-bırak taşıma (1 bittikten sonra ucuz).
11. Atama sırasında müsaitlik görünümü (ders programı + aynı gün başka gözetmenlik) — kısmen var (çakışma uyarısı).

## 6. Yeni bilgi hipotezi

Tahmin: sil-yeniden-yap ile oluşmuş "yetim" kabul edilmiş gözetmenlik görevleri gerçek veride vardır (MAT örneği `CURRENT.md`'de zaten bir benzeri). Ölçüm: `linkedExamId` olan ama sınavı bulunmayan görev sayısı (staging/production salt okuma sorgusu).

## 7. Tasarım (sınav düzenleme)

1. Test önce: `PATCH /api/exams/[id]` — `user` 403, başka bölüm 403, alan güncellenir, `day` tarihten türer, bağlı görevlerin `date/hoursWorked/description` güncellenir, kişilere bildirim gider. Alet: `bun run test src/app/api/exam-schedule-routes.test.ts`.
2. Uç: aynı şema (`createExamSchema.partial()`), tek transaction. Bekleyen görevlerde barem değiştiyse kategori/puan da güncellenir (puan henüz verilmedi). Kabul edilmişlerde barem farkı varsa yanıtta `pointChanges` listelenir; uygulanmaz.
3. Gözetmen sayısı kabul edilenden aşağı inemez (400, açık mesaj).
4. Arayüz: panelde "Düzenle" → `exam-form.tsx` dolu açılır; kaydedince "2 gözetmene bildirildi" + varsa "Barem değişti: 4 → 6 puan, kabul edenlere uygulansın mı?" (`correctTaskPoints`).
5. Bildirim+mail metni: "ERS 1 sınavı 2 Aralık 16:30'dan 9 Aralık 16:30'a taşındı."
6. Changelog, logbook, tarayıcıda staging doğrulaması (temsilci + ar.gör hesabı).

7. Gözetmen değiştir/çıkar (Fatih'in ikinci bulgusu, aynı işe alındı): bugün tek yol Görevler'de o kişinin gözetmenlik görevini silmek (`task-service.ts:398-405` sınav bağını da siler); panelden görünmüyor. Panelde her gözetmen adının yanına "Değiştir" ve "Çıkar". Değiştir = eskiyi çıkar (bekliyorsa görevi silinir; kabul ettiyse puanı geri alınır, mevcut `deleteTask` yolu) + yeniyi ekle (`addSupervisor`), tek transaction; iki kişiye bildirim. Test: `user` 403, başka bölüm 403, eski kişinin görevi/puanı kalkar, yeni kişiye bekleyen görev açılır.

Bitti ölçütü: test yeşil; staging'de sınav taşınınca panel yeni tarihte, gözetmenler 2/2 kalır, ar.gör'ün görevi yeni tarihte görünür ve bildirimi gelir.

## 8. Ölçü

- Tahmin: uç + arayüz + testler ~1 oturum; değişen dosya ≤ 8.
- Hakem: route testleri, `bun run build`, staging'de iki rolle tarayıcı.

## 9. Önerdiğim kararlar (Fatih'e)

1. **Tarih/saat değişince kabul etmiş gözetmen:** öneri: kabul korunur, puan korunur, bildirim+mail gider; gelemeyen kişi için "kabul edilmiş gözetmenliği bırak" yolu ayrı iş (madde 5c-5). Alternatif: herkes "yanıt bekliyor"a döner, puan geri alınır (Google tarzı; puan oynaması yüzünden önermiyorum).
2. Barem farkı kabul edilenlere otomatik uygulanmaz, temsilciye sorulur (öneri: evet, sorulsun).

## 10. Çerçeve dışı

- Yetim gözetmenlik görevlerini bulan sorgu (madde 6) — ayrı, salt okuma.
- Kabul edilmiş görevden çıkma yolu yok (Ar.Gör tarafı).
