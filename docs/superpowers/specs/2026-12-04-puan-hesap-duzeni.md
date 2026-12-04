# 2026-12-04 — Puan önizlemesi ve Hesap düzeni

## Karar

Onaylı A düzeni [ADR-0019](../../decisions/ADR-0019-puan-ozeti-ve-hesap-sirasi.md) ile kaydedildi.

## Adımlar ve dosya sahipliği

1. Kişi kaydı ve Hesap’ta ortak puan özeti ve tablo. `src/components/design-system/person-points.tsx`, `person-record.tsx` ve kişi kaydı testleri. Toplam, sıra, boşluk ve yetkili görünürlük sürer.
2. `src/features/account/account-screen.tsx` ile `use-points.ts` içinde Hesap düzeni, görünür yardım işareti, hata anında yeniden deneme. Hesap testleri başlık, okuma sırası, sorgunun tekrar çalışması ve puansız rollerin sorgu göndermemesi üzerinden ilerler.
3. Changelog ve proje kaydı. Önce davranış testleri, sonra uygulama ve tarayıcı ölçümü.

## Etki alanı ve doğrulama

- Puan Tablosu ve kişi kaydı açan diğer yüzeylerde masaüstü paneli ile telefon kayıt sayfası. Ar.Gör kendi ve başkasının kaydı, yönetici kaydı, boş döküm, pasif kişi, farklı toplam, satır ve sütun hizası.
- Hesap sayfası. Ar.Gör, Temsilci, Bölüm Başkanı, Dekan. Tema, şifre, yardım, boş ve hata görünümü, 1440 ve telefon profilleri, açık ve koyu tema. Aynı parola formunu açan hesap menüsü ve pencere tarayıcıda kontrol edilir.
- Başarı ölçütü 360 px, on baremli örnekte tema ve şifre başlıklarının ilk ekranda kalması, yatay taşmanın 0 olması. Kapsam yalnız onaylı görevleri ve varsa döküm farkını açıkça söyler.
- Görsel tesadüf bağı, iki tablonun ayrı sütun değerinden doğuyor. Ortak tablo sütun genişliğini içeriğinden alır. Bağlam varsayımı, ayarların döküm boyuna bağımlı olması. Yerleşim sırası bunu giderir.

## Skill sırası

improve-ui → better-interface → codebase-design → domain-modeling → tdd ve karpathy-guidelines → kod ve görsel inceleme → aynı ölçüm.
