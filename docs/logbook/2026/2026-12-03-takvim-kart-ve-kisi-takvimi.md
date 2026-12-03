# 2026-12-03 — Takvim kartı, görevler, kişi takvimi, temsilcilik kaldırma

## Context

Fatih (Temsilci hesabıyla, Y. Tarık Mutlu adına) beş istek getirdi: başka bir Temsilcinin temsilciliğini kaldıramıyor; Ar.Gör kendi sınavındaki diğer gözetmenleri görsün; görevler takvimde olsun; takvim Google Takvim gibi tıklanınca kart açsın; Temsilci gözetmen atarken kimin boş olduğunu ve bir kişinin takvimini görsün.

## Objectives

Spec: [`2026-12-03-takvim-kart-gorev-kisi-spec.md`](../../superpowers/specs/2026-12-03-takvim-kart-gorev-kisi-spec.md). Kararlar ADR-0002 madde 9a, 1a, 1b.

## Starting state

`main` c7a27e1, temiz ağaç. Temsilcilik düğmesi 1 Aralık karar 21 gereği bilerek gizliydi.

## Work completed

- Karar 21 gevşetildi: rol değiştirme `canChangeRole` ile; parola ve pasif rütbeye bağlı kaldı.
- Ar.Gör kendi sınavında `coSupervisors` (aktif, yalnız ad) ve "Gözetmen sayısı" görür.
- `GET /api/calendar/tasks`: reddedilen ve `[SINAV]` görevleri hariç; Ar.Gör yalnız kendini alır.
- Boş/dolu: `features/calendar/availability.ts` (saf); "Gözetmen ekle" ve "Değiştir" listeleri "O saatte boş" / "Meşgul ya da aynı gün sınavı var" gruplarıyla, o ayki gözetmenlik sayısıyla.
- MonthGrid: `kind` (sınav/görev/ders), `allDay`, hafta görünümünde "Tüm gün" satırı, `eventCard` ile yerinde kart (masaüstü Radix Popover, telefon DecisionDialog alt pencere).
- Takvim: görevler, "Kimin takvimi" (`?person=`), kişi özeti (ay gözetmenlik, görev, toplam puan), haftalık dersler kişi takviminde. Personel menüsünde "Takvimini gör".

## Why these choices were made

- Kart Radix Popover ile: proje zaten Radix kullanıyor; Esc, dışarı tıklama ve odak dönüşü hazır (modern-web-guidance: tetikleyiciden açılış, görünür Kapat). `@ui-sdk/react` yeni bağımlılık olurdu (Fatih kararı).
- Telefonda ayrı alt pencere yerine mevcut DecisionDialog: parçalar tek kaynaktan (DESIGN.md).
- Boş/dolu hesabı istemcide: yöneticinin takvimi tüm sınavları ve programı zaten yüklüyor; yeni uç gerekmedi.
- Görev takvim anahtarı görev listelerinin altında: her görev değişikliği takvimi de tazeler.

## How it was implemented

Önce kırmızı test, sonra kod (tdd). Görünürlük matrisi `calendar/tasks` ve `coSupervisors` satırlarıyla genişledi.

## Verification and evidence

- `bun run test`: 141 dosya / 2272 test geçti; `tsc` ve `eslint` temiz; `impeccable detect --changed`: yalnız eski globals.css satırları.
- Tarayıcı (yerel dev, staging verisi, yazma yok, `local-artifacts/olcum/takvim-kart/`): Temsilci 1440'ta kart sınavın yanında açıldı, Esc kapattı, odak etkinliğe döndü; "Düzenle" sağ paneli açıp kartı kapattı; kişi takvimi adresi `?person=…&date=…`, özet doğru. Ar.Gör 390 ve 1440: kişi seçimi yok, kart açıldı (telefonda alttan), yatay taşma yok, konsol hatası yok, POST/PUT isteği yok.

## Data, security, and environment impact

Şema değişmedi, veri yazılmadı. Yeni uç ADR-0002'ye göre yazıldı ve `user` rolüyle negatif test aldı.

## Commits and deployments

876ef71, 3bd0f6d, 7144e29, d9d6392, 7737728 ve belge commit'i. Push Fatih onayını bekliyor.

## Decisions created or superseded

ADR-0002 madde 9a (madde 9'u gevşetir), 1a, 1b.

## Remaining work and explicit blockers

- Push Fatih onayını bekliyor.

- Görevlerin saati yok (şema değişikliği ister); görevler "tüm gün" olarak kalıyor ve kişiyi dolu saymıyor.
- Kişi özetindeki görev sayısı takvimde görünen aya göredir; dönem toplamı değildir.

## Instructions for the next session

Takvim işine başlarken spec'i ve ADR-0002 madde 1a/1b/9a'yı okuyun. Görev saati istenirse şema adımıdır (repo sahibi).

## Addenda

Yok.
