# Takvim kişi odaklı mı olmalı? — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-08 · Ana oturum · Tür: istişare (derinlik + menzil). Bağlam: [E5 sözleşmesi](sozlesme.md) §16 (amaç), §17 (temsilcinin kullanışı), taslak D (`.impeccable/decision/e5/D-karisim.html`, git dışı).

**Sonuç satırı.** Hizmet ettiği sonuç: temsilci işi verirken "o gün kim boş, sırası kimde" sorusunu tek bakışta cevaplar. Ölçü: bir günde boş kişiyi bulmak için açılan ekran/kart sayısı (bugün güne bas → kart → Aç → liste → kafadan çıkar = 3 adım + akıl) → 0. Verilecek karar: takvimin ekseni ve açılış görünümü.

## 1. İstenen ve önerim

İstenen: takvim kişi odaklı mı olmalı.

Alanın en iyisinin ayrıca sorduğu: "kimin için?" Cevap role göre ayrışır:
- **Temsilci (dağıtan):** evet, kişi odaklı. Amaç (§16) kişi × zaman sorusudur; olay odaklı takvim (Google) boş kişiyi göstermez, bugünkü acı tam bu.
- **Ar.Gör:** soru anlamsız; takvimde tek kişi var (kendisi). Olay odaklı kalır (gün/saat, işler).
- **Olay kaybolmamalı:** kişi odaklı ızgarada bir sınavın 3 gözetmeni 3 ayrı satıra dağılır. Sınavı bütün görmek için güne basınca olay listesi (gün paneli) ve sınav kaydı gerekir.

Önerim: temsilcinin takvimi kişi odaklı açılır (satır kişi sırayla, sütun gün), olay gün panelinde ve kayıtta bütün durur; temsilci kendi takvimine tek dokunuşla geçer. Ar.Gör'ün takvimi değişmez eksende (olay odaklı).

## 2. Tür

**Derinlik** (doğru eksen) ve **menzil**: vardiya/nöbet çizelgesi alanı. Gemide nöbet çizelgesi (watch bill), hastanede nöbet listesi, havayolunda ekip çizelgesi (crew roster): hepsi dağıtanın aracı olarak kişi × zaman. Kişisel ajanda (Google Takvim) olay × zaman. İki alan iki ayrı soruya cevap verir; bizim temsilci dağıtan, Ar.Gör kişisel ajanda kullanıcısı. Yükseklik yok.

## 3. Çıta

- When I Work hafta görünümü, varsayılan "as Users": satır kişi, sütun gün (ekran görüntüsünde görüldü, [cita.md](cita.md) "Görsel inceleme").
- Deputy çizelgesi: kişi × gün, izin ve "müsait değil" ayrı renkte, vardiyaya basınca "kime ver" paneli (pazarlama görseli, görüldü).
- Google Takvim: olay odaklı, tek kişinin ajandası; kalabalığa "+N daha" (cita-acilis.md).
- Aştığımız yer: satır sırası **görevlendirme sırası** (1 = en düşük puan) ve adın altında son görev tarihi; vardiya ürünleri adı alfabetik ya da elle sıralar. Böylece "kim boş" ve "sırası kimde" aynı satırda okunur.

## 4. Ekip ve gerilim

- **Dağıtıcı (nöbet çizelgecisi):** kişi × gün; boş hücre bilgi taşır.
- **Ajanda kullanıcısı (Google alışkanlığı):** "takvim" denince olay ve saat bekler; kişi ızgarası takvim gibi görünmeyebilir; saate tıklayıp ekleme alışkanlığı (Fatih §17a) kişi ızgarasında saat ekseni olmadığı için kaybolur.
- **Sınav sorumlusu:** sınav bir olaydır, N gözetmen ister; kişi ızgarası onu parçalar.
- **Gizlilik (ADR-0002):** kişi ızgarası yalnız yöneticide; Ar.Gör başkasını göremez.
- Gerilim: dağıtıcı ile ajanda kullanıcısı aynı kişi (temsilci de Ar.Gör). Çözüm: iki görünüm, açılış temsilcide "Bölüm".
- **Hasımın sorusu — "Başarısız oldu, neden?"** (a) Temsilci kendi sınavını kaçırdı çünkü açılış bölüm ızgarası. (b) Sınav 3 satıra bölündüğü için eksik gözetmen görülmedi. (c) Saate tıklayıp ekleme yok; temsilci eski yoldan (Görev ekle) devam etti. (d) Sınav döneminde bir hücreye 2–3 iş düştü, ızgara okunmaz oldu.

## 5. Ham madde ve yoklamalar

- Temsilci de Ar.Gör'dür, kendi işini yapar: `PRODUCT.md` "Users".
- Ar.Gör'e başkasının görev/gözetmenlik bilgisi gösterilmez: `DESIGN.md` "Don't" (ADR-0002 madde 1a).
- When I Work varsayılanı kişi ekseni: ekran görüntüsünde "Viewing Default by Week as Users" (cita.md).
- Kişi sayısı ~9–10 (GMİM aktif): kişi ızgarası tek ekrana sığar; 28 gün × 9 kişi taslak D'de 1440 px'te sığdı (headless Chrome ekran görüntüsü).

## 6. Yeni bilgi hipotezi

Tahmin: temsilci kişi ızgarasına geçince "kime vereyim" kararını gün paneline bakmadan, ızgaranın kendisinden verecek (boş hücre + satır sırası yeter); gün paneli yalnız sınavı bütün görmek ve eklemek için açılacak. Yanlışsa (paneli her seferinde açıyorsa) ızgara fazla, gün paneli asıl ekran demektir → A daha doğru.

## 7. Tasarım

1. Fatih'in eksen kararı (bu istişare).
2. Karar ADR'ye (takvimin iki ekseni ve açılış görünümü), DESIGN.md kalıp kataloğuna "kişi × gün çizelgesi" satırı (ADR-0033: yeni kalıp kararla girer).
3. E5 spec'i: Problem Statement §16 cümlesiyle; kabul maddeleri §8 ölçüsüyle.

## 8. Ölçü

- Tahmin: boş kişiyi bulma 3 adım + akıl → 0 adım (ızgarada görünür); kendi sınavını görme: "Benim" ile 1 dokunuş.
- Dış hakem: temsilcinin bir sonraki gerçek dağıtımı (Fatih gözlemi); staging'de yürüyüş ölçümü (adım sayısı).

## 9. Önerdiğim kararlar (Fatih'in)

1. **Temsilcinin takvimi kişi odaklı açılsın (Bölüm), kendi takvimi tek dokunuşla (Benim); Ar.Gör'ün takvimi olay odaklı kalsın.** Öneri: evet.
2. Saate tıklayıp ekleme (Google) Ar.Gör/Benim görünümünde ve gün panelinde; kişi ızgarasında hücreye tıklayınca o kişi ve o gün dolu gelen ekleme. Öneri: evet (§2'deki kaybı kapatır).

## 10. Çerçeve dışı

- "Sınav ekle" ile "Görev ekle"nin ayrı olması (§17a): E6 görev penceresi istişaresi.
- Sınav döneminde hücre kalabalığı için ayrıntı: E5 spec'inde ölçülür.
