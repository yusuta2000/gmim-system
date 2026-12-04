# Nesne haritası (ORCA, taslak)

Durum: **onaylı** (Fatih, 2026-12-04). Q1–Q6 kabul edildi. Ürün temeli haritasının "Nesne haritası" bileti.

Kaynaklar:
- nesnelerin adları: [iş envanteri](isler.md);
- amaç ve ölçütler: [PRODUCT.md](../../../PRODUCT.md#amaçlar-ve-ölçütler);
- terimler: [GLOSSARY.md](../../../GLOSSARY.md);
- çelişki taraması: `prisma/schema.prisma`.

Tıklanabilir prototip: `local-artifacts/prototip/nesne-haritasi-prototip.html`. Görevin durumlarını, reddi, yokluğu ve sırayı örnek bir bölümde dener. Dosya git dışında.

Yöntem: OOUX'un ORCA sırası (Sophia Prater).
1. Nesneler envanterdeki adlardan çıkarıldı.
2. Sonra ilişkiler, sonra rol başına eylemler, sonra alanlar yazıldı.

Veritabanı yalnız çelişki aramak için okundu.

## 1. Nesneler

| Nesne | Ne | Bugün kodda | Not |
|---|---|---|---|
| **Kişi** | Ar.Gör ya da Temsilci; Başkan ve Dekan da kişidir ama görevlendirme sırasında yer almaz | `ResearchAssistant` | Puan özeti, sıra ve eşit pay kişinin dönemdeki görünümüdür, ayrı nesne değildir |
| **Görev** | Puan getiren tek iş. Bildirilen, atanan ve gözetmenlik hep görevdir; durumu farklıdır | `Task` | "Talep" ayrı nesne değil, görevin *bildirildi* durumu (öneri, Q1) |
| **Sınav** | Gözetmen isteyen sınav | `Exam` | Gözetmenlik, sınava bağlı bir görevdir |
| **Barem** | Bir iş türünün puanı | `PointCategory` | Herkes okur; görev kaydında adıyla görünür (H2) |
| **Dönem** | Puanın sayıldığı aralık | `AcademicPeriod` | Eşit pay dönem başına hesaplanır |
| **Yokluk** | Kişinin bölümde olmadığı zaman: tarih aralığı, yer, neden | **yok** | Yeni. Yurtdışı Telafisi uzun bir yokluktur; bugün yalnız telafi görevi kalıyor, yokluğun kendisi kaydedilmiyor |
| **Ders programı** | Kişinin her hafta tekrarlanan dolu saatleri | `WeeklySchedule` | Atama anında yoklukla birlikte "uygun değil" nedenidir |
| **Daimi görev** | Kişinin süregelen görevi: komisyon, temsilcilik | `PermanentDuty` | Puan getirmez; değişiklik isteği onun *bekliyor* durumu |
| **Duyuru** | Bölüme giden yazı ve yorumları | `Announcement` | Müsaitlik sorusu bugün telefonla soruluyor |

**Nesne olmayanlar:**
- **Görevlendirme sırası:** kişilerin dönem puanından türetilen bir görünüm.
- **Bildirim ve e-posta:** bir kanal, nesne değil.
- **Değişiklik kaydı:** görevin bir alanı. Kim, ne zaman, ne yaptı (D2).

## 2. Görevin durumları (prototipin sorusu)

```text
            Bildir (Ar.Gör)                    Ata (Temsilci)
                 │                                   │
            [Bildirildi] ──Onaylanmadı──▶ [Onaylanmadı]   [Atandı] ──Geri çevir(neden)──▶ [Geri çevrildi]
                 │ Onayla (puan)                     │ Kabul et
                 ▼                                   ▼
             [Puanlandı] ◀───── Telefonda kabul (Temsilci kaydeder) ─────
                                Telefonda geri çevirdi (Temsilci kaydeder) ──▶ [Geri çevrildi]
```

Bugün iki farklı ret aynı durumda duruyor (`rejected`):
- **Geri çevrildi:** kişi işi almadı. Ret oranına sayılır.
- **Onaylanmadı:** Temsilci bildirimi kabul etmedi, örneğin mükerrer olduğu için. Ret oranına sayılmaz.

İkisi ayrılmazsa "kim kaç kez geri çevirdi" sayısı yanlış çıkar. Öneri Q2'de.

Her geçiş görevin değişiklik kaydına bir satır ekler: kim, ne zaman, ne yaptı, önceki ve sonraki puan. Bugün onayda atayanın adı siliniyor; bu kayıt D2 ölçütünün karşılığı.

## 3. İlişkiler ve nerede görünecekleri

| İlişki | Sayı | Nerede görünür | Bugün |
|---|---|---|---|
| Kişi → Görevler | 1:N | Kişi kaydında bütün görevler, aranır ve süzülür; görev kaydında kişi bağlantısı | 5 görev; "Tüm görevleri gör" paralel oturumda geliyor |
| Kişi → Yokluklar | 1:N | Kişi kaydı, kişinin takvimi, atama listesinde "o gün yoklukta" | yok |
| Kişi → Ders programı | 1:N | Kişi kaydı, atama uygunluğu | gözetmen seçicide var, genel atamada yok |
| Kişi → Daimi görevler | 1:N | Kişi kaydı | var |
| Kişi → Dönem puanı, sıra, eşit pay | türetilir | Kişi kaydı (puan özeti), sıra görünümü | sıra var, eşit pay yok |
| Görev → Barem | N:1 | Görev kaydında barem adı; barem kaydında o baremin görevleri | barem → görevler yok |
| Görev → Sınav | N:1 (gözetmenlik) | Sınav kaydında gözetmenler; görev kaydında sınav bağlantısı | bağ görev notunda metin olarak duruyor (`[SINAV] <id>`), kırılgan |
| Görev → Kişi (atayan, onaylayan) | N:1 | Görev kaydında değişiklik kaydı | onayda atayan siliniyor |
| Görev → Dönem | N:1 | Dönem toplamında | tarihten çıkarılıyor; `periodId` yalnız taslak migration'da |
| Duyuru → Yorumlar | 1:N | Duyuru kaydı | var |

## 4. Rol × eylem

Kısaltmalar: **A** Ar.Gör, **T** Temsilci (kendi işi için A'nın eylemleri de onda), **B/D** Başkan ve Dekan.

| Nesne | A | T | B/D |
|---|---|---|---|
| Görev | bildir; kendi görevine kabul ya da geri çevir (neden); kendi görevlerinde ara | ata; başkası adına bildir; bildirimi onayla ya da onaylama; puanı düzelt; sil; **telefondaki kabulü ya da geri çevirmeyi kaydet** | görüntüle, değişiklik kaydını gör (yetkileri T ile aynı ama ekranlar denetime göre) |
| Sınav | kendi sınavını görüntüle | ekle, düzenle, sil; gözetmen ata, çıkar, değiştir | görüntüle |
| Yokluk | **kendi yokluğunu ekle, düzenle, sil** | görüntüle: yer, neden, süre | görüntüle |
| Ders programı | görüntüle (kendi) | gir | görüntüle |
| Barem | okur | ekle | okur |
| Dönem | — | kapat, taşı | görüntüle |
| Kişi | herkesin adı, puanı, sırası | ekle, pasife al, rol ver, parola sıfırla | görüntüle; dağılım ve eşit pay (D1) |
| Daimi görev | değişiklik iste | onayla, doğrudan düzenle | görüntüle |
| Duyuru | oku, yorumla | yaz | oku |

Kalın yazılanlar bugün portalda yok; iş envanterindeki T-17 ve A-8'den geliyor.

## 5. Alanlar (çekirdek nesneler)

- **Görev:** açıklama, tür (bildirilen / atanan / gözetmenlik), kişi, tarih, saat, barem, puan, durum, geri çevirme nedeni (yoklukta / aynı gün başka iş / ders / kişisel / diğer) ve notu, sınav (gözetmenlikte), değişiklik kaydı.
- **Yokluk:** kişi, başlangıç ve bitiş (gün ya da saat), yer, neden, uzun mu (Yurtdışı Telafisi kuralı).
- **Kişi:** ad, rol, bölüm, etkin mi, dönem puanı, görevlendirme sırası, eşit pay ve sapma, geri çevirme sayısı ve kabul oranı, bu ay yoklukta geçen saat.

## 6. Şemayla çelişkiler (bilgi; karar ekran ve uygulama spec'lerinde)

1. Gözetmenlik ile sınavın bağı ilişkiyle değil, görev notundaki metinle kurulu.
2. Geri çevrildi ile onaylanmadı aynı `rejected` durumunda; neden yalnız notta serbest metin.
3. Onaylayan ayrı bir alanda tutulmuyor; onay anında `assignedBy` alanına yazılıp atayanın üstüne geçiyor. Onay tarihi ve eski puan da saklanmıyor.
4. Yokluk için model yok. Telafi yalnız sonuçtaki görevi bırakıyor.
5. Dönem görevde alan değil; tarih aralığından çıkarılıyor.
6. Kişinin toplam puanı kişide ayrı tutuluyor (`totalPoints`); görevlerin toplamıyla farklı olabiliyor. Sözlükte "Döküm toplamı" olarak geçiyor.

## 7. Fatih'e sorular

Cevaplar bu belgeye ve bilete işlenir.

- **Q1:** Talep ayrı bir nesne değil; görevin *bildirildi* durumu mu? Öneri: evet.
- **Q2:** İki ret ayrılsın mı? *Geri çevrildi*: kişi işi almadı, ret oranına sayılır. *Onaylanmadı*: Temsilci bildirimi kabul etmedi, sayılmaz. Öneri: evet.
- **Q3:** Telefonda anlaşılan işi Temsilci "kabul etti" diye doğrudan kaydetsin mi? İş tek adımda biter; kişiye bildirim gider; kayıtta kimin girdiği yazar. Öneri: evet.
- **Q4:** Telefonda geri çevrilen işi Temsilci kaydetsin mi? Görev doğrudan *geri çevrildi* durumunda ve nedeniyle oluşur. Öneri: evet.
- **Q5:** Yokluk yeni bir nesne mi olsun? Yurtdışı Telafisi, telafi görevi doğuran uzun bir yokluk sayılır. Öneri: evet.
- **Q6:** Gözetmenlik ayrı bir nesne değil, sınava bağlı bir görev türü mü? Öneri: evet. Bağın kodda nasıl kurulacağı uygulama spec'inde kararlaşır.

### Cevaplar (Fatih, 2026-12-04)

Q1–Q5 kabul edildi.

Q6 kabul edildi, Fatih'in açıklamasıyla: gözetmenlik zaten bir sınav görevidir. Puanı sınavın yerine, gününe ve saatine göre gözetmenlik bareminden gelir. Örnek: "Tuzla hafta içi 1 sınav", 1 puan. Bu yüzden gözetmenlik ayrı bir nesne değil; sınava bağlı ve gözetmenlik baremli bir görevdir.
