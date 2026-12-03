# Mimari iyileştirme istişaresi

Durum: öneri · İncelenen kod: `05aa93a` · 3 Aralık 2026.

## 1. İstenen ve önerilen çalışma

Üç mimari fikri Ambition ile yeniden değerlendir. İlk işin sırasını koru. Üç işin kapsamını başta birlikte belirle ve her birini ayrı kabul ölçütleriyle bitir.

## 2. Tür

Derinlik, her modülün iddiasını gerçek kullanım yolunda çürütmeye çalışmaktır. Yükseklik, karar alanını başta belirleyip Fatih'i her teknik adımdan çıkarmaktır.

## 3. Çıta

Google Takvim, görünüm ve gün seçimini ayrı kontrollerle sunuyor. Bizim kişi takvimi için ölçümüz, gün değiştiğinde veya aynı adres yeniden açıldığında ızgara ve bizim aylık özetimizin aynı ayı esas alması. PostgreSQL gözetmenlik için teknik çıtayı belirliyor. Aynı sınava yazan iki işlemi gerçekten yarıştırıp kalıcı sonucu gözlemlemek gerekir. [Google Takvim gezinme kılavuzu](https://support.google.com/calendar/answer/6110849?hl=en) · [PostgreSQL satır kilitleri](https://www.postgresql.org/docs/18/explicit-locking.html#LOCKING-ROWS).

## 4. Gerilim ve karşı örnekler

| Alan | Gerilim | Karşı örnek |
|---|---|---|
| Takvim kullanımı | Görünen ay değişirken özet aynı kayıtlardan saymalı | Tarihsiz kişi bağlantısı başka aydaki sınava açılır, özet bugünün ayını sayar |
| Görev kararı | Puan girişi gereken kayıt, 0 puanlı baremden ayrılmalı | Aynı 0 puanlı kayıt Gelen'den onaylanabilirken kendi kaydında karar düğmeleri yoktur |
| Gözetmenlik ve veri | Ortak kural, elle ve otomatik atamanın farklı seçimlerini korumalı | Son boş yere iki atama istenir veya değiştirme ikinci yazıda hata verir |

## 5. Ham madde ve doğrulama

- Kişi özeti ve ızgara tarih seçimini iki yerde yapıyor. [Aylık özet](../../../src/features/calendar/components/calendar-screen.tsx#L114) · [Takvim ızgarası](../../../src/features/calendar/components/calendar-month.tsx#L75).
- Görev kaydı pozitif puan ararken Gelen ve Onaylar baremin varlığına da bakıyor. [Görev kaydı](../../../src/app/api/tasks/%5Bid%5D/route.ts#L39) · [Gelen](../../../src/app/api/dashboard/route.ts#L151) · [Onaylar](../../../src/features/approvals/components/approvals-screen.tsx#L26).
- Gözetmen ekleme ve değiştirme ile otomatik atama aynı sınav kilidini kullanıyor. Atama içindeki barem ve aynı gün okumaları genel bağlantıyı kullanıyor. [Elle atama ve değiştirme](../../../src/app/api/exam-supervisors/route.ts#L31) · [Otomatik atama](../../../src/app/api/supervisor-assign/route.ts#L24) · [Barem ve aynı gün okumaları](../../../src/features/calendar/server/supervision.ts#L23).

## 6. Uygulama öncesi hipotez

Takvim ve görev kararı için yeni ekran testlerinin mevcut kodda sırasıyla ay ve düğme uyuşmazlığı göstermesi bekleniyor. Gözetmenlikte gerçek yazma yarışı sınav kilidini doğrularsa ilk iyileştirme, ortak atama kurallarına ve işlem içinde yapılan okumalara odaklanabilir.

## 7. Tasarım

1. **Kişi takvimi.** Geçerli adres tarihini veya mevcut en yakın sınav kuralını kullan. Izgara ile özet aynı ayı alsın. Geçersiz veya eksik tarih, ay sınırındaki görev ve Ar.Gör erişimi ekran testinden geçsin.
2. **Bekleyen görev kararı.** Temsilcinin puan girmesi gereken bildirim ile 0 puanlı baremi ayır. İlk değişiklikte üç görünümün karar kurallarını hizala. Mevcut toplu onay işlemi, bölüm kontrolü ve satır davranışı testlerden geçsin.
3. **Gözetmen ataması.** Önce mevcut kilit ve geri alma davranışını ölç. İki istek son yeri hedeflediğinde tek atama kalmalı. Başarısız değiştirmede önceki kişi, görevi ve puanı korunmalı. Bu sonuçlarla ortak atama modülünün kapsamını belirle. Elle seçim, otomatik sıra ve değiştirmede barem seçimi ayrı davranışlar olarak sınansın.

## 8. Ölçü ve hakem

Güncel taban ölçümü 13 dosyada 757 geçen test. İlk iki işin hakemi mevcut kullanıcı girişinden geçen, önce hata veren ekran veya rota testleri. Üçüncü işin eşzamanlılık hakemi izole PostgreSQL üzerinde iki gerçek işlem. Deneme ortamı hazır değilse mevcut taklit veritabanı testlerinin kanıtladığı davranışı ve açık kalan kilit testini ayrı ayrı kaydet.

## 9. Önerilen karar düzeni

Tek kapsam anlaşmasından sonra kabul testi, dosya düzeni, mevcut davranışı koruyan varsayılanlar ve geri alınabilir uygulama ayrıntıları ajan tarafından yürütülür. Görünürlük veya puan kuralı değişikliği, veritabanı şeması, yeni bağımlılık, gerçek veri yazımı, silme, commit ve push proje rehberindeki karar düzenine tabidir. Bu işlerdeki rutin kararlar tek tek görüşmeye açılmaz.

## 10. Çerçeve dışı

Takvim kartı tasarımı, yeni takvim özellikleri, veri göçü ve puan politikası değişikliği.

## Skill sırası

İstişarede `ambition` → `improve-codebase-architecture` → `codebase-design`. Uygulama başlarsa her iş için `tdd` → `codebase-design`. `grilling` yalnız kapsamı veya yetkiyi değiştiren açık kararda devreye girer.
