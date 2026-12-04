# 2026-12-04 — Staging görev yoğunluğu

## Context

Puan önizlemesi ve Hesap, staging’de 8–38 puana ve 3–13 onaylı göreve sahip GMİM profilleriyle değerlendiriliyordu. Fatih birbiriyle aynı puana ve farklı uzunlukta döküme sahip örnekler istedi.

## Objectives

GMİM’deki 10 aktif demo profilini 200–500 puana yaymak. Toplam 50–80 ve 120–150 görevli iki yoğunluk grubu hazırlamak.

## Starting state

Mevcut demo üreticisi yeniden çalıştığında demo kayıtlarını siliyordu. Çalışma ağacındaki uygulama değişiklikleri korundu.

## Work completed

977 onaylı görev ve 10 staging baremi eklendi. Yeni görevler 15 barem ve 39 farklı görev başlığı taşıyor. Önceki görevler ve diğer kayıtlar korundu.

| Profil | Puan | Onaylı görev | Toplam görev |
|---|---:|---:|---:|
| Demo 1 | 200 | 55 | 58 |
| Demo 2 | 260 | 66 | 70 |
| Demo 3 | 310 | 73 | 76 |
| Demo 4 | 365 | 76 | 80 |
| Ar.Gör test hesabı | 400 | 72 | 80 |
| Temsilci test hesabı | 400 | 132 | 135 |
| Demo 5 | 410 | 121 | 124 |
| Demo 6 | 435 | 136 | 140 |
| Demo 7 | 470 | 143 | 146 |
| Demo 8 | 500 | 147 | 150 |

## Why these choices were made

İki giriş hesabı aynı puanla kısa ve uzun dökümleri karşılaştırıyor. Diğer profiller puan tablosunda düşük ve yüksek uçları gösteriyor. Eklemeli yol, önceki test senaryolarına ait bekleyen, atanan ve reddedilen görevleri saklıyor.

## How it was implemented

Yerel ve Git tarafından yok sayılan betik, dry-run planını üretti. Aynı plan tek veritabanı işlemi içinde uygulandı. Görevlerin eklenmesi ve kişi puanlarının güncellenmesi birlikte doğrulandı. Yerel ölçüm kayıtları `local-artifacts/olcum/2026-12-04-staging-verisi/` altında.

## Verification and evidence

- HTTPS staging Puan Tablosu 10 hedefin her birinde kayıtlı puanı, onaylı görev sayısını ve barem puanı toplamını doğruladı. Yerel Puan Tablosu ve kişi özeti iki giriş hesabıyla kontrol edildi. Ar.Gör başkasının dökümünü göremiyor.
- DUİM’in sekiz aktif puanlı profilinin puanları başlangıçla aynı. Tüm yeni görevler GMİM’e ait. Barem listesi staging’de bölümler arasında ortak.
- İkinci dry-run 0 yeni görev hesapladı.

## Data, security, and environment impact

Neon konsolu giriş istedi. Yerel veritabanı hedefi, HTTPS staging’de yeni açılan test oturumunun aynı veritabanında bulunmasıyla doğrulandı. Yazım staging’de yapıldı ve test oturumları kapatıldı.

## Commits and deployments

Commit ve yayın yok. Uygulama ve şema değişmedi.

## Decisions created or superseded

Bu oturum için mevcut kayıtların üstüne ekleyecek geçici veri planı kullanıldı.

## Remaining work and explicit blockers

Yok.

## Instructions for the next session

Bu profilleri değerlendirmek için yerel Puan Tablosu veya Hesap sayfasını yenile. Demo üreticisini yeniden çalıştırmadan önce onun mevcut demo kayıtlarını sıfırladığını hesaba kat.

## Addenda
