# 2026-12-04 — Puan önizlemesi ve Hesap incelemesi

## Context

Puan Tablosu’ndaki kişi önizlemesi ve Hesap sayfası `improve-ui` turuna alındı. [Linear ölçümü](../../design/linear-referans/README.md) ve [kayıt paneli kararı](../../decisions/ADR-0017-liste-genisligi-panel-ve-kayit-gorunumu.md) referans alındı.

## Objectives

Kişi önizlemesini, telefondaki kişi kaydını ve Hesap’ı dört rol ve beş cihaz profilinde ölçmek. Hesap için iki yerleşimi aynı veriyle çizmek.

## Starting state

`main`, `6540e31`, `origin/main` dalının bir commit önündeydi. Yerel geliştirme sunucusu açıktı. Önceden bulunan izlenmeyen belgeler korundu.

## Work completed

- Kişi kayıtları ve Hesap aynı onaylı görev dökümünü kullanıyor. “Bu dönem” başlığı sorguya uymuyor. İki ekranın ortak puan özeti ve tablo düzeni çizildi.
- **A** görünüm ve şifreyi puan özetinden hemen sonra gösteriyor. **B** dökümü ayarlardan önce açık tutuyor. Öneri A.
- Yardım satırları için görünür açma işareti çizildi. Hesap puan sorgusuna yeniden deneme eklemek ayrı davranış adayı olarak kaydedildi.

## Why these choices were made

Portal paneli 420 px, Linear önizlemesi yaklaşık 415 px. Sayı sütunlarını içeriğe göre ölçen taslak, paneli büyütmeden barem adlarına yer açıyor. Dönem iddiası kaldırılıyor. Toplam puan ile dökümdeki toplam ayrı etiketleniyor.

## How it was implemented

Görsel seçenekler tarayıcıda geçici olarak çizildi. HTML raporu geçici dizinde, ölçümler `local-artifacts/olcum/2026-12-04-puan-hesap/` altında. Uygulama kaynağına dokunulmadı.

## Verification and evidence

- Toplam 180 Chromium ölçümü, 12 masaüstü önizlemesi ve 48 telefon kişi kaydı. Axe ihlali ve yatay taşma 0. Masaüstü paneli animasyonsuz açıldı, Escape odağı satıra döndürdü.
- On baremli 360 px örnekte kullanılabilir ekranın altı y=723 px. A taslağında tema başlığı y=1297 → 246, şifre başlığı y=1003 → 356. 320 px ve %130 yazı denemelerinde yatay taşma 0.
- Boş, yükleniyor ve puan hatası hâlleri tarayıcıda görüldü. Puan hatasında yeniden deneme düğmesi yok. Açık ve koyu tema renk sayısındaki iki geçici fark, bekleyerek tekrarlanınca kayboldu.
- iPhone 17e Safari’de Hesap ve kişi kaydı açıldı. Android öykünücülerinde giriş sonrası ekranlar ölçülemedi. Chromium telefon profilleri ölçüldü.

## Data, security, and environment impact

Örnek uzun döküm ve hata yalnız tarayıcının okuma yanıtında canlandırıldı. Bir tanılama çıktısına giren staging test oturumu iptal edildi, yerel günlükteki değer temizlendi.

## Commits and deployments

Commit ve yayın yok.

## Decisions created or superseded

Hesap’ta ayarların mı, dökümün mü önce geleceği Fatih’in seçimini bekliyor.

## Remaining work and explicit blockers

Seçilen tasarım için ADR, spec, uygulama ve aynı matrisle ölçüm. Android Chrome’a ilk giriş tamamlanmalı. Telefon klavyesi ve azaltılmış hareket ayrıca ölçülmeli. Linear’ın güncel Hesap ekranı ölçülmedi.

## Instructions for the next session

Onaylanan bileşenin tüketicileri arasında masaüstü paneli, telefon kişi kaydı, Hesap ve kişi kaydını açan diğer yüzeyler var. Yetki ve döküm kapsamı için mevcut [rol kararını](../../decisions/ADR-0002-rol-gorunurlugu.md) kullan.

## Addenda

### 2026-12-04 — Onaylanan A düzeni

Fatih A düzenini ve ortak döküm, yardım işareti ile hata kurtarma önerilerini kabul etti. [ADR-0019](../../decisions/ADR-0019-puan-ozeti-ve-hesap-sirasi.md) ve [spec](../../superpowers/specs/2026-12-04-puan-hesap-duzeni.md) yazıldı. Uygulamada iki ekran aynı puan özetini ve HTML tablosunu kullanıyor. Puan okunamazsa Hesap’tan yeniden deneniyor.

180 yeniden ölçümde yatay taşma ve axe ihlali 0. On baremli 360 px örnekte tema y=1297 → 242, şifre y=1003 → 352. 320 px ve %130 büyük yazıda da iki bölüm başlığı görünür. Okuma genişliği 720 → 560 ve önizleme 420 → 352 değiştiğinde ilgili yüzey yeni genişliğe uydu. iPhone 17e Safari’de Hesap ve kişi kaydı doğrulandı. Hesap menüsünden şifre penceresi Chromium telefon ve masaüstü ölçülerinde açıldı.

Bağımsız incelemede boş döküm ile sıfırdan farklı toplam arasındaki fark açıklaması ve sütun başlıklarının ağırlığı düzeltildi. Sonuçlar aynı ölçüm klasöründe `sonra-light`, `sonra-dark`, `odak-sonra.json` ve `sarsma-sonra` altında.
