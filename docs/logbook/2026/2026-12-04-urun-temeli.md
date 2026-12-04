# 2026-12-04 — Ürün temeli: amaçtan ekran listesine

## Context

Bir Ar.Gör, girilmiş bir görevi tekrar bildirdi. Temsilci bu bildirimi kişinin geçmişiyle doğrulayamadı: kişinin görevlerine geçince bildirim kayboluyordu ve 80 görevden yalnız 5'i görünüyordu.

İlk öneriler sığ bulundu ve ekran ekran yamalar gibi kaldı. Fatih sorunun ürünün tamamında olduğunu söyledi: amaç, iş ve nesne modeli hiç yazılmamış, ekran kararları tek tek verilmişti. Bu yüzden wayfinder yöntemiyle "ürün temeli" haritası kuruldu. Harita `.scratch/urun-temeli/` klasöründe; git dışında, yerel.

## Objectives

Onaylı bir ürün temeli:
- rol başına amaçlar ve ölçütler;
- iş envanteri;
- nesne haritası;
- değişmezler;
- gezinme modeli.

Bunlardan türetilmiş sıralı bir ekran yeniden tasarım listesi. Uygulama kapsam dışı.

## Starting state

- HEAD `71a1e77`.
- PRODUCT.md'de amaç vardı, ama iş, nesne ve gezinme modeli belgesi yoktu.
- 22 ADR'nin 12'si tek tek ekranlar için verilmiş yerleşim kararıydı.
- Paralel bir oturum mimari derinleştirme spec'ini uyguluyordu.

## Work completed

Dokuz bilet kapandı:
1. **Rol amaçları ve başarı ölçütleri.** PRODUCT.md'ye "Amaçlar ve ölçütler" bölümü eklendi: 4 amaç, T1–S1 arası 12 ölçüt, öncelik ve süreklilik amacı.
2. **Ar.Gör'e adalet görünürlüğü.** Karar ADR-0023'e yazıldı.
3. **Alan çıtası araştırması.** Beş kalıp için gerçek ürünlerin ekranları bulundu.
4. **Değişmezler listesi.** 21 kural değişmez, 8 karar açılabilir, 4 metin güncellenmeli. ADR-0006'ya iki güncelleme işlendi.
5. **İş envanteri.** 29 iş, 6 çekirdek akış. Hacim ana takip Excel'inden alındı: 882 kayıt.
6. **Bugünkü portalın yürüyüşle değerlendirilmesi.** 12 ölçütün 8'i tutmuyor, 3'ü tutuyor, 1'i ölçülemedi.
7. **Nesne haritası.** 9 nesne ve görevin 5 durumu.
8. **Gezinme modeli.** 6 ekran tipi, Peek kalkıyor, görsel kalite kapısı.
9. **Ekran listesi.** E1–E7 ekran işleri ve Ş1–Ş3 şema paketi.

GLOSSARY.md'ye eklenen terimler: roller, adalet ölçüsü, eşit pay, yokluk, görevlendirme sırası, bildirim, geri çevirme, onaylanmama.

## Why these choices were made

- **Çıta ikiye ayrıldı.**
  - Alan modeli için nöbet ve görev dağıtımı ürünleri: Planning Center, Tes Timetable, PagerDuty Fairness, Greenwich AWP.
  - Etkileşim kalitesi için Linear.
- **Kanıt üç kaynaktan geldi:** Fatih'in alan bilgisi, Excel'deki gerçek hacim ve yürüyüş ölçümü. Kullanıcı testi yapılmadı (ADR-0006 madde 5).
- **Fatih'in düzeltmeleri karara dönüştü:**
  - Temsilci de bir Ar.Gör'dür.
  - Telefon ve bilgisayar eşittir; giriş çoğunlukla e-postadan oluyor.
  - Ret de yokluk da görünür olmalı.
  - "Sıra" sözü ters anlaşılıyor.
  - Prototip özensiz görünmemeli.

## How it was implemented

Yalnız belge yazıldı; kod değişmedi.

Yerel çıktılar:
- `local-artifacts/olcum/urun-temeli/`: yürüyüş betiği, 81 adım, gövde testi.
- `local-artifacts/prototip/nesne-haritasi-prototip.html`: durum geçişleri prototipi.
- `local-artifacts/prototip/gezinme-karsilastirma.html`: bugün ve model yan yana.
- `local-artifacts/istisare/2026-12-04-urun-temeli-ambition.md`: derinlik dosyası.

## Verification and evidence

- `bun run docs:check` her adımda 0 hata.
- Nesne prototipinin 6 senaryosu tarayıcıda koşuldu. Gezinme prototipi Playwright ile 1440 ve 1000 px genişlikte 48 durumda koşuldu: hata 0, taşma 0.
- Yürüyüşü bir Sonnet alt ajanı (orta efor) yaptı. Ana oturum T-5 görüntüsünü ve sır taramasını kendisi kontrol etti.

## Data, security, and environment impact

- Staging verisine yazılmadı; geri alınamayan düğmelere basılmadı.
- Ana takip Excel'inden yalnız sayılar okundu; belgelere ad girmedi.
- Production'a dokunulmadı.

## Commits and deployments

Yok. Bütün değişiklikler commit'lenmemiş, Fatih'in onayını bekliyor.

## Decisions created or superseded

- **Yeni:** ADR-0023.
- **Güncellenen:** ADR-0002 madde 2 (bağlantı eklendi), ADR-0006 madde 1 ve 6.
- **Değişmesi beklenenler** (spec'lerle): ADR-0016 madde 2, ADR-0017 madde 2 ve 4, ADR-0009 madde 5, ADR-0021 madde 1, ADR-0022.

## Remaining work and explicit blockers

- **E1–E7:** her biri ayrı spec ile yürür. E1 ve E3, paralel oturumun D bölümünün; E6, B bölümünün commit'lenmesini bekliyor.
- **Ş1–Ş3:** repo sahibine tek pakette sunulacak şema değişikliği.
- **Yürüyüşün doğrulanmamış bulgusu:** aynı sınav için sınav kaydı ile Raporlar farklı barem öneriyor.
- **Yürüyüşte ölçülemeyen:** T3, çünkü Düzeltme planı test hesaplarına kapalı.
- **Uygulamayla düzelecek:** DESIGN.md'de G3 ve G4.

## Instructions for the next session

1. `docs/design/urun-temeli/ekran-listesi.md` dosyasını oku. Önce gezinme modelinin 8. bölümündeki görsel kalite kapısını oku.
2. E1'in spec'ini yaz. İçinde "Skill sırası", etki alanı ve yürüyüş betiğiyle yeniden ölçüm olsun.
3. Prototipi gerçek parçalarla kur.

## Addenda
