# Görev penceresinin arka yüzü (2026-12-10)

Status: ready-for-agent (önce `docs/specs/2026-12-10-sinav-bir-gorevdir.md`)

## Problem Statement

Görev penceresi (ön yüz: `docs/specs/2026-12-10-gorev-penceresi.md`) Temsilci'ye tek pencerede görev, sınav görevi, yeni sınav, şube, saat ve süre veriyor. Sunucu bunların bir kısmını hiç tutmuyor ya da yara bandıyla tutuyor: görevin saati yok (gece yarısı yazılıyor), süre serbest metin, yeni sınav ve kişi ataması ayrı uçlara sırayla gidiyor (biri hata verirse yarım kayıt kalır), var olan sınavı düzenleyip atamak iki ayrı istek, sınav görevinde "Kişi kabul etti" yok. Pencere, sunucunun yapmadığını kendisi parça parça yapmaya çalışıyor.

## Solution

Pencerenin tek gönderimi sunucuda tek bir istektir ve tek işlemde yazılır: görev (yeni ya da var olan sınav görevi dahil), değişen bilgileri ve kişi ataması birlikte; ya hepsi yazılır ya hiçbiri. Sunucu pencerenin istediği her bilgiyi kendi alanında tutar.

## User Stories

1. Temsilci olarak pencerede "Görev oluştur"a bir kez basınca görevin ve atamanın birlikte kaydedilmesini istiyorum, çünkü yarım kayıt Takvim'de yanlış bilgi gösterir.
2. Temsilci olarak yeni bir sınav görevini kurup aynı anda bir kişiye atamak istiyorum.
3. Temsilci olarak var olan bir sınav görevinin (bir şubenin) bilgilerini pencerede değiştirip aynı gönderimde kişi atamak istiyorum; atanmış öteki kişilere değişiklik haber verilmeli.
4. Temsilci olarak dolu bir sınav görevine kişi atayabilmek istiyorum; gerekli kişi sayısı değişmez.
5. Temsilci olarak her görevde (sınav dahil) "Kişinin yanıtını bekle" ya da "Kişi kabul etti, puanı ekle" seçmek istiyorum.
6. Temsilci olarak görevin başlangıç saatini ve süresini girmek istiyorum; Takvim görevi o saatte gösterir.
7. Temsilci olarak "Barem dışı" görevde başlık ve puan girmek istiyorum; başlık Görevler ve Onaylar'da görünür.
8. Temsilci olarak baremli görevde başlığın baremin adı olmasını istiyorum; ayrı başlık sorulmaz.
9. Temsilci olarak bir alan eksikse hangi alanın neden eksik olduğunu sunucudan da aynı sözle almak istiyorum (pencerede gösterilir).
10. Temsilci olarak aynı kişinin aynı gün başka görevi varsa atamadan önce uyarılmak ve yine de atayabilmek istiyorum (bugünkü onaylı uyarı).
11. Ar.Gör olarak bana "kabul etti" diye atanan görevin puanının hemen eklenmesini ve bana bildirim gelmesini istiyorum.
12. Ar.Gör olarak başkasının görevini ve atamasını yanıtlarda görmemek istiyorum.
13. Repo sahibi olarak gönderim ucunun yetkisiz rolde (Ar.Gör başkasına atama) reddedilmesini istiyorum.

## Implementation Decisions

- **Tek gönderim ucu**, görev uç ailesinin "oluştur" işlemi: girdi pencerenin modelidir — barem (ya da barem dışı başlık + puan), tarih, başlangıç saati, süre (dakika), not, kişi, atama biçimi; baremin istediği bilgiler (ders kodu/adı, sınıf, öğretim üyesi, gerekli kişi sayısı); var olan görev seçildiyse onun kimliği, değişen bilgileri ve son güncelleme damgası (aynı anda başkası değiştirdiyse çakışma). Çıktı: oluşan/güncellenen görev ve atama.
- **Tek işlem**: görev oluşturma ya da güncelleme ve atama aynı veritabanı işleminde; bildirim ve e-posta işlem bittikten sonra.
- **Doğrulama sunucuda**: eksik alanların sözü penceredekiyle aynı ("Barem seçin.", "Başlangıç saatini seçin." …); tek kaynak bir doğrulama modülü, pencere ve uç onu kullanır.
- **Saat ve süre**: görev modelindeki başlangıç saati ve dakika olarak süre (önceki spec); Takvim'in "Tüm gün" kuralı saati olan görevde saat hücresine döner.
- **Dolu görev**: gerekli kişi sayısı bilgi; atamayı engellemez (bu iş bilet 03'te yapıldı, yeni serviste korunur).
- **Pencere**: bilet 04'teki sıralı istekler (yeni sınav, düzenleme, atama ayrı ayrı) kalkar; pencere tek uca gönderir.

## Testing Decisions

- Dikiş: tek gönderim ucu. Senaryolar: baremli görev + yanıt bekle; barem dışı + başlık; sınav görevi yeni + ata + kabul etti; var olan sınav görevi düzenle + ata (öteki kişilere bildirim); dolu görevde atama; çakışma (eski damga); işlemin ortasında hata → hiçbir şey yazılmaz; Ar.Gör yetkisi (negatif). Önceki örnek: `src/app/api/task-routes.test.ts`, `write-matrix.test.ts`.
- Doğrulama modülü: pencere testleri ve uç testleri aynı sözleri bekler.

## Etki

Etki taraması ([ADR-0032](../decisions/ADR-0032-etki-taramasi.md)).

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Pencere: görev penceresi (gönderim); Takvim (saatli görev) |
| Kalıplar | `gorev-penceresi` |
| Ortak parçalar | yok |
| Değişen kararlar | yok |
| DESIGN.md | "Takvim" görevlerin "Tüm gün" kuralı (saatli görev saat hücresinde) |

## Out of Scope

- Model ve taşıma (`docs/specs/2026-12-10-sinav-bir-gorevdir.md`; bu spec ona dayanır).
- Ar.Gör görev bildirimi (Fatih: yarın).
- Kişisiz sınav görevi kurma penceresi (Takvim "Sınav ekle") bu spec'te değil; model izin verir.

## Further Notes

- Kayıt: sözleşme `2026-12-09-amac-ve-yol` §30, §33, §36; `docs/status/acik-isler.md` #63.
