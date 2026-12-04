# Personel kaydı ve görev önizlemesi

4 Aralık 2026. Can Öztürk akışının tıklanabilir gösterimi onaylandı. [Staging incelemesi](../../logbook/2026/2026-12-04-personelden-gorev-ayrintisi-incelemesi.md).

## Akış

1. Personel’de bir ad seçilince ana alanda o kişinin kaydı açılır. Masaüstü başlığında `Personel › Can Öztürk`, telefonda Personel’e dönüş ve kişi başlığı görünür. Puan özeti, onaylı görev dökümü, Son görevler, yaklaşan gözetmenlikler ve iletişim mevcut kişi kaydından gelir.
2. Son görevler’den bir satır seçilince aynı kişi sayfası yerinde kalır. Masaüstü ince imleçte ortak sağ önizleme, dokunmatik yerleşimde portalın alttan açılan yüzeyi ayrıntıyı gösterir. Seçili satır işaretlenir. Görev gövdesi ve önizlemede kullanılabilen yanıt veya onay eylemleri ortak kayıttan gelir. Tam kaydın yönetim eylemleri “Görev sayfasını açın” bağlantısından erişilir.
3. Kapat, Escape ve tarayıcı Geri kişi kaydına döner. Açan satır ve kaydırma konumu korunur. Doğrudan görevli adres açıldığında kapatma hedefi aynı kişinin kaydıdır. Personel dönüşü ayrı adımdır.

## Adres ve erişim

- Kişi `/people/<id>`, seçili görev aynı adreste `?peek=task:<id>`. Önceki Personel kişi bağlantıları yeni adrese yönlenir. Dekanın seçili bölümü taşınır.
- Personel profiline yöneticiler erişir. Kişi ve görev, mevcut okuma uçlarının görünürlük kurallarını kullanır. Kişiyle ilişkisi bulunmayan bir görevin adresi bu önizlemede kayıt göstermez.
- Görev önizleme ilk açılışı geçmişe eklenir. Açık önizlemede başka görev seçimi aynı geçmiş girişini günceller. Doğrudan bağlantıdan açılmış önizleme kapatıldığında adres aynı kişinin profiline döner.
- Puan Tablosu, Takvim, bildirim ve doğrudan görev adresi karşılaştırma yüzeyleridir. Bunlar kendi kayıt gezinmesi davranışlarını sürdürür.

## Dosya sahipliği ve sıra

| Adım | Dosyalar | Doğrulama |
|---|---|---|
| 1. Personel girişini taşı | `src/app/(portal)/people/`, `src/features/people/components/people-screen*`, `src/lib/record-links.ts` | Ad tıklaması kayda gider. Ar.Gör rotadan döner. Dekan bölümü ve eski adres doğrulanır. |
| 2. İlişkili görevi aç | `src/features/people/components/personnel-record-page*`, `src/components/entity/`, `src/components/design-system/{person-record,record-container}.tsx` | Profil ve seçili satır yerinde kalır. Kapatma ve odak dönüşü çalışır. Genel görev listesi için ağ isteği çıkmaz. |
| 3. Denetle ve kaydet | Değişiklik listesi, tasarım kararı, indeks, güncel durum, logbook | Bağımsız kod ve görsel inceleme, test, lint, tip, build ve belge doğrulaması. |

## Etki alanı

Personel listesi → kişi kaydı → görev. Kaydın başlığı, masaüstü önizlemesi, mobil alt sayfa, alt gezinme, bildirim ve hesap düğmeleri. Başlık ölçüsü portalın başlık değişkeninden, önizleme konumu kabuktan, boşluk ve renkler ortak tasarım rollerinden gelir. Personel’den önce/sonra ve komşu Puan Tablosu ile Takvim durumları aynı genişlikte karşılaştırılır.

Staging matrisi Temsilci 1440, 390, 360, 412 ve 360 px büyük yazı. Durumlar profil, açık görev, kapanış, uzun başlık, boş ve hata. Dekan bölüm koruması ve Ar.Gör erişim sınırı ayrıca sınanır. Başlık ve panel için geometri, odak, yatay taşma ve axe ölçülür. Simülatörlerin sonucu ayrı kaydedilir.

## Skill sırası

`ambition` → onaylı `improve-ui` ve `improve-codebase-architecture` önerisi → `grilling` karar kapsamı → `domain-modeling` ve `codebase-design` → `impeccable` → `tdd` → `code-review` ve bağımsız `better-interface` → `improve-ui doğrula`.
