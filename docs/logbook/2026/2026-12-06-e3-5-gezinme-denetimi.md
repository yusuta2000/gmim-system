# 2026-12-06 — E3.5 gezinme denetimi, kural ADR'si ve spec

## Context

Fatih E3'ü incelerken iki kopuk geçiş buldu (Sıra → kişi Personel'e atlıyor; "Takvimini gör" kaynağı koparıyor) ve tek tek yama yerine önce bütün geçişlerin bulunmasını istedi (ekran listesi E3.5). Bu oturum E3'ü main'e birleştirdi, denetimi yaptı, kuralı ve spec'i yazdı.

## Objectives

- E3'ü main'e birleştirmek (ön koşul).
- Koddaki bütün geçişleri bulup tarayıcıda her rolde ölçmek; kopukları sıralamak.
- Gezinme kuralı ADR'si, spec ve biletler; dersin kalıcı kaydı.

## Starting state

main `644f1b3`; ADR-0026, ADR-0027 ve ana oturum belgeleri commit'siz; E3 `claude/e3-kisi-kaydi-ve-rehber-f4003d` dalında (12 commit).

## Work completed

- **Birleştirme:** `dd4806b` (ADR-0026, `next.config.ts`), `099ca67` (ADR-0027, E3.5 satırı, ana oturum logbook'u); E3 dalı bunların üstüne taşındı (INDEX ve CURRENT çakışmaları iki tarafı tutarak çözüldü), main'e ileri sarıldı: `1aaaf99`. Main'deki commit'siz E3 spec kopyası dalınkinin birebir aynısıydı; scratchpad'e taşındı.
- **Çıta taraması:** uygulamaların "kayda geçince kaynağı kaybetmeme" yolları (yerinde önizleme, görünüm başına açılış, adlı geri, sekmeler, geçmiş) ve başarısız örnekler (Airtable, Asana, Jira): `.scratch/e3-5-gezinme-denetimi/cita-uygulamalar.md`.
- **Statik envanter:** 41 geçiş, mekanizma ve kod yeri: `.scratch/e3-5-gezinme-denetimi/gecisler.md`.
- **Yürüyüş ölçümü** (alt ajan, Opus 5.5 orta efor): 42 geçiş (G36 ikiye bölündü), 253 satır (geçiş × 4 rol × 2 genişlik), 203 ölçüldü, 9 ölçüt; veri yazan istekler ağ katmanında durduruldu. Çıktı `local-artifacts/olcum/e3-5-gezinme/` (`kosu.sh`, `ozet.md`, `sonuc.json`, `elle-notlar.md`, `ekran/`).
- **Bulgular:** 24 / 35 geçiş kopuk; dört küme (geri yolu kopuk 12, durum 1, ekran değişiyor 8, yalnız odak 3); üç kök neden 18/24 (%75; ilk sayım %83 yanlıştı, bağımsız okuma düzeltti): `.scratch/e3-5-gezinme-denetimi/bulgular.md`.
- **Kural:** Fatih "kayıt açıldığı ekranın içinde açılır, menü değişmez" seçeneğini seçti → ADR-0029. GLOSSARY'ye "Kaynak ekran" ve "Kopuk geçiş".
- **Spec ve biletler:** `docs/specs/2026-12-06-e3-5-gezinme-kurali.md`; 9 bilet `.scratch/e3-5-gezinme-denetimi/issues/`.
- **Kalıcı önlem:** AGENTS.md altın kural 8; proje belleği "kopuk geçiş önlemi"; spec'te kural testi ve repoya taşınan yürüyüş.

## Why these choices were made

- Seçenek 1 (kaynak ekranda açılış): sayfa geçişi + adlı geri kuralı geri yolunu çalıştırsa bile menüyü ve listeyi değiştiriyor; en sık iş olan atamadaki dört geçişi etkiliyor.
- Takvim'in ve Gelen kutusunun önizleme kabı kendi ekran işlerine kadar kalır: E3.5 davranışı düzeltir, ekran yeniden tasarımı E5'in.
- Yürüyüş repoya taşınır ama Playwright bağımlılığı eklenmez: bağımlılık Fatih'in kararı.

## How it was implemented

Ambition sözleşmesi (`.scratch/e3-5-gezinme-denetimi/sozlesme.md`) → çıta taraması → `git grep` envanteri → alt ajanla Playwright yürüyüşü → ana oturumda `sonuc.json`'dan ağırlık sınıflandırması ve iki ekran görüntüsüyle doğrulama → `domain-modeling` ve `codebase-design` ile ADR ve spec → Sonnet orta efor alt ajanla bağımsız okuma.

## Verification and evidence

- Main birleşme sonrası: 160 dosyada 2710 test geçti (7 atlandı), build temiz, docs:check 0 hata.
- Yürüyüş: `local-artifacts/olcum/e3-5-gezinme/ozet.md`, hata 0; G36 ve G32 ekran görüntüleri ana oturumda açılıp ölçümle karşılaştırıldı.
- Tahmin (ölçümden önce, sözleşme §6) ile sonuç: geçiş sayısı tuttu (42); kopuk payı tutmadı (%25 tahmin → %69); kök neden yoğunluğu tuttu (%75); en sık kopan ölçüt tutmadı (seçim/kaydırma değil, ekran kimliği ve geri yolu).
- Öğrenilen: statik okumada oturumdan geçen görünen geçişlerin bir kısmının dönüşü tarayıcıda kopuk (G4, G34, G35).

- **Bağımsız okuma** (Sonnet 5.5 orta efor): 3 engelleyici (iki katmanlı adres eksikti; G29 yanlış ekrana bağlanmıştı; kural testi 02–04'ü kırmızı bırakıyordu), 11 önemli (izin listesi dar, G8 bağsız, G6/G22 iki bilette, tabloda pencere/zil/barem/bölüm değişimi/eşik yoktu, yığın kuralı, sunucu tarafı adresler, ikinci dönüş mekanizması `previous-path.ts`, bilet 01 yol hataları) ve kök neden sayısı hatası (%83 → %75). Hepsi kodda doğrulandı ve ADR-0029, spec ve biletlere işlendi; biletler 7'den 8'e, `to-tickets` ile 9'a çıktı (Sıra yan kabı ve önizleme/Görevler zinciri ayrı bilet). İlk taslak biletler scratchpad'de.

## Data, security, and environment impact

Production'a yazma yok. Staging'e yazma yok (yürüyüş GET dışı istekleri durdurdu; seed yalnız dry-run). Şema değişmedi. Giriş bilgileri yalnız koddan okundu.

## Commits and deployments

`dd4806b`, `099ca67`, E3'ün taşınmış 12 commit'i (`597f59a`…`1aaaf99`). Push yok. Bu oturumun belge değişiklikleri (ADR-0029, spec, GLOSSARY, AGENTS.md, INDEX, CURRENT, ekran listesi, bu kayıt) commit'siz; Fatih'in onayını bekliyor.

## Decisions created or superseded

- [ADR-0029](../../decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md) (yeni). ADR-0028 madde 2 ve gezinme modeli §3 kural 2 bununla değişir (Status satırları bilet 07'de).

## Remaining work and explicit blockers

1. Bu oturumun belgelerinin commit'i: Fatih'in onayı.
2. E3.5 uygulaması: biletler 01–09, yan oturumda (01 ve 02 paralel başlayabilir).
3. Push: iş bitince bir kez, Fatih'in onayıyla.
4. İsteğe bağlı: yürüyüşü çağıran proje skill'i (Fatih'in kararı).

## Instructions for the next session

- Oku: ADR-0029, E3.5 spec'i, `bulgular.md`, bilet 01.
- Yürüyüş: `local-artifacts/olcum/e3-5-gezinme/kosu.sh` (bilet 01'den sonra `scripts/olcum/gezinme/`); sunucu `gmim-dev-main` (3002).

## Addenda
