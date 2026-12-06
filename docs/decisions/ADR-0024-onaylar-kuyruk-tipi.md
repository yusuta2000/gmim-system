# ADR-0024 — Onaylar kuyruk tipi

**Status:** Accepted; madde 3 ve 10'daki kayıttan kişiye, göreve ya da sınava geçiş [ADR-0029](ADR-0029-kayit-kaynak-ekranda-acilir.md) ile değişti (2026-12-06): geçiş Onaylar'ın sağ bölmesinde yığılır, telefonda tam sayfa "‹ … bildirimi" ile. Seçimin adreste durması (madde 3, `kayit=`) ve listeden kayda adım (madde 10) aynen kalır.

**Date:** 2026-12-04

## Context

Temsilci bir bildirimi onaylamadan önce "bu iş zaten girilmiş mi?" diye bakmak istiyor. Bugün Onaylar'da bildirim Peek panelinde açılıyor. Kişinin adına basınca panel kişi önizlemesine dönüyor; bildirim ve Onayla düğmesi gözden kayboluyor. Ayrıntı: [E1 spec'i](../specs/2026-12-04-e1-onaylar-kuyrugu.md), Problem Statement.

[Gezinme modeli](../design/urun-temeli/gezinme-modeli.md) §1 karar bekleyen işler için **kuyruk** ekran tipini tanımladı: solda liste, sağda seçili kaydın tamamı. Kuyruk Linear Inbox'tan alındı. §3 iki kural daha koydu:
- başka nesneye geçiş sayfa geçişidir ve kaynak adıyla geri döner;
- telefonda yan yana bölme yoktur.

E1 Onaylar'ı bu tipe geçiren ilk iştir. Karar E1 dış göz incelemesinden sonra kesinleşti (spec, "Yerleşim (O9)" ve "Adres ve geçmiş").

## Decision

1. **Yan yana yalnız geniş pencerede ve farede.** Onaylar ≥ 1280 px genişlikte ve ince imleçte (`(min-width: 1280px) and (pointer: fine)`) solda yaklaşık 400 px liste, sağda seçili bildirimin kaydı olarak açılır. İki bölme ayrı kayar; liste hiç kaybolmaz. Bunun altında ve dokunmatikte liste ile kayıt ayrı sayfalardır.
2. **Onaylar'da Peek yok.** Kayıt Onaylar'da panelde açılmaz. Diğer ekranlarda Peek E3–E4'e kadar kalır. Kişi için [ADR-0028](ADR-0028-tek-kisi-kaydi-ve-rehber.md) ile kapandı (2026-12-05).
3. **Seçim adreste, değiştirilerek.** Seçili bildirim `?kayit=task:<id>` parametresindedir. Liste içinde seçim değişince adres değiştirilir (replace); geçmiş büyümez. Kişi, görev ya da sınav kaydına geçiş geçmişe adım ekler (push). Tarayıcının geri tuşu açılan kayıttan aynı bildirime döner.
4. **Açılışta ilk bildirim.** Açılışta ilk bildirim seçili gösterilir, ama adrese yazılmaz.
5. **Listede olmayan `kayit`.**
   - İşlenmiş bildirim salt okunur açılır ve "Bu bildirim işlendi" notu çıkar. Karar çubuğu çıkmaz.
   - Bulunamayan ya da başka bölümdeki kayıtta adres değiştirilerek ilk bildirime geçilir. Bunun için görev kaydı yanıtı görevin bölümünü de söyler.
6. **Bölüm değişince `kayit` silinir.** Bir bölümün kaydı öbür bölümde yoktur.
7. **Karar bugünkü tekli karar bileşeniyle** verilir; kaydın altında sabit durur. Toplu seçim ve toplu onay listede kalır.
8. **Tasarım sistemi parçası: kuyruk yerleşimi.** Liste ve kayıt bölmesi tek parçadır (`QueueLayout`), E3'te Personel rehberinde yeniden kullanılır. Yan yana kuralı da parçanın yanında tek yerde yazılıdır (`useQueueSplit`).
9. **Klavye.** Listede yukarı ve aşağı ok tuşları seçimi bir önceki ya da sonraki bildirime taşır; her adım bir seçimdir, adresi değiştirir.
10. **Telefonda listeden kayda geçiş bir adımdır (push).** 1280 px altında ya da dokunmatikte satıra dokununca `?kayit=` geçmişe eklenerek yazılır ve kayıt tam sayfa açılır; "‹ Onaylar" ve tarayıcının geri tuşu aynı listeye döner (seçim, puan taslağı, toplu seçim korunur). Kayıt içindeki geçişler (Tümü, karar sonrası sonraki bildirim) yine replace'tir. Zil ya da e-postayla `?kayit=` ile gelinmişse "‹ Onaylar" listeyi kaydın yerine yazar (bilet 09).

Bu ADR, Onaylar için şu maddelerin yerine geçer:
- [ADR-0016](ADR-0016-yuzen-yuzey-ve-kenar-cubugu-basi.md) madde 2 (Peek'in liste yanında yüzmesi);
- [ADR-0017](ADR-0017-liste-genisligi-panel-ve-kayit-gorunumu.md) madde 2 (panel listenin üstüne biner);
- [ADR-0009](ADR-0009-telefon-masaustu-ayri-kurallar.md) madde 5 (1024–1279 px'te önizleme listenin üstüne biner).

Diğer ekranlarda bu maddeler geçerli kalır.

## Alternatives considered

- **Peek'i Onaylar'da tutup kişiyi panelin içinde açmak.** Bugünkü sorun buydu: panel tek katman, kişi açılınca bildirim kayboluyor.
- **Yan yana sınırı 1024 px'te tutmak** (Peek'in sınırı). 400 px listenin yanında kayıt okuma genişliğine sığmıyor.
- **Her seçimi geçmişe yazmak (push).** Geri tuşu açılan kayıttan dönmek yerine listedeki seçimleri tek tek geri alırdı (spec, kullanıcı hikâyesi 22).
- **Açılışta ilk bildirimi adrese yazmak.** Onaylar'a her girişte adres değişirdi ve kopyalanan bağlantı listedeki sıraya bağlı kalırdı.

## Consequences

- Onaylar'da kayıt ve liste aynı anda görünür; karar düğmesi kişi ya da görev açılınca kaybolmaz.
- Kuyruk satırında hem kayıt bağlantısı hem onay kutusu vardır. Kutu ayrı bir hedeftir; satırın geri kalanı kaydı seçer.
- Dar pencerede ve dokunmatikte satır bildirimin kaydını tam sayfa açar (madde 10, bilet 09).
- Bildirim ile kişinin dönem görevleri (bilet 05), "Tümü" (06), kişi ve sınav kaydına gidiş (07) kayıt bölmesinin içinde yer alır.

## Migration impact

- Şema değişikliği yok.
- `GET /api/tasks/[id]` yanıtına `department` eklendi; görünürlük matrisi güncellendi. Bu alan okuyanın zaten görebildiği kaydın bölümüdür.
- Kaynağa dönüş yapısı `kayit` parametresini kanonik biçimde yazar (`kayit=task:<id>`). Bölüm değiştirme bağlantısı `kayit`'i siler.
- DESIGN.md'nin Onaylar, tek odak, Peek ve kayıt tablosu satırları bilet 10'da güncellenir.

## Evidence

- [E1 spec'i](../specs/2026-12-04-e1-onaylar-kuyrugu.md): "Yerleşim (O9)", "Adres ve geçmiş", "Kayıt ve karar dosyaları (D5)"
- [Gezinme modeli](../design/urun-temeli/gezinme-modeli.md) §1–§3
- Ekran testleri: `src/features/approvals/components/approvals-screen.characterization.test.tsx`, "approvals queue on a wide desktop"
