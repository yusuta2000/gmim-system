# 2026-12-03 — Üçüncü mimari derinleştirme incelemesi

## Context

Son kaynak kod değişiklikleri ve üç önceki mimari paket incelendi. Dört yeni aday için şemalı HTML raporu OS geçici dizininde açıldı. Fatih dört davranışı onayladı. Kalıcı kararlar [ADR-0014](../../decisions/ADR-0014-gorev-ve-sinav-kararinin-etkisi.md) altında.

## Objectives

- Puan etkisi değişen barem teklifinde ilk yazımdan önce yeniden onay iste.
- Puanı temsilcinin belirlediği bir görevde puan yoksa tekli veya toplu onayı durdur.
- Görev yanıtı geldiğinde yöneticinin ilgili bölümdeki verisini güncelle.
- Eski gözetmen ataması için sınav tarih, saat veya sınıf değişince haber ver.

## Starting state

Ana dal `3ab994f` ve `origin/main` aynı noktadaydı. Yerel ana çalışma ağacında başka arayüz değişiklikleri vardı. Uygulama `codex/mimari-derinlestirme-3` dalının ayrı çalışma ağacında yapıldı.

## Work completed

Dört davranış için karar kaydı oluşturuldu. Sınav değişikliği bildiriminden sınav kaydına gitme davranışı mevcut bildirim akışında doğrulandı.

## Why these choices were made

Barem önerisinin güncelliği, sınav sürümü değişmeden de bozulabiliyordu. Görev onayındaki puan kuralı ekran ile sunucuya birlikte uygulanmalı. Görev yanıtının bölümü, Dekan'ın o an açık tuttuğu bölümden farklı olabilir. Eski gözetmen ataması da hâlen sınavın katılımcısıdır.

## How it was implemented

Çalışma paketleri sınav, görev onayı ve bildirim yenilemesi olarak ayrıldı. Üç GPT‑6.2 Sol alt ajanı orta eforla ve ayrı dosya sahipliğiyle çalıştı. Birleştirme, karar kaydı ve bildirim bağlantısı ana oturumda incelendi.

## Verification and evidence

İnceleme sırasında 9 dosyada 255 mevcut test geçti. Üç geçici rota testi ve bir sorgu yenileme çağrısı rapordaki önceki davranışları yeniden üretti. Uygulama doğrulaması aşağıdaki ek kayıtta yer alır.

## Data, security, and environment impact

Kapsam mevcut GMİM ve DUİM bölüm görünürlüğünü koruyor. Çalışma yerel test verileriyle yürütüldü.

## Commits and deployments

Ayrı dalda çalışma. Commit ve push için Fatih'in açık onayı gerekir.

## Decisions created or superseded

[ADR-0014](../../decisions/ADR-0014-gorev-ve-sinav-kararinin-etkisi.md) kabul edildi. [ADR-0008](../../decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) sınav düzenlemesi için geçerli.

## Remaining work and explicit blockers

Yayın için commit ve push onayı.

## Instructions for the next session

Çalışma ağacındaki değişiklikleri ana dalın güncel arayüz değişiklikleriyle birleştirirken ortak dosyaları incele. Yayın düzeni için [ADR-0003](../../decisions/ADR-0003-hafif-calisma-ve-yayin-duzeni.md) geçerli.

## Skill sırası

İnceleme için `improve-codebase-architecture` → `codebase-design`. Kapsam için `grilling` → `domain-modeling`. Uygulama için `tdd` ve `karpathy-guidelines`.

## Addenda

### 2026-12-03 — Uygulama ve doğrulama

| Kapsam | Kabul kanıtı |
|---|---|
| Barem teklifi | İlk rota testi onay anında görevin kabul durumunu değiştirince yazım yapıyordu. Chromium ve izole PostgreSQL 18.7 ile aynı senaryoda eski onay 409 döndü, 4 puanı değiştirmedi. Yenilenen teklif ikinci onayda toplamı 5'e çıkardı. Rota testleri yeni atama, puan değişikliği, kapalı dönem ve güvenli tekrarı doğruladı. |
| Temsilci puanı | Tekli eksik puan ve geçersiz toplu onay yerel PostgreSQL'de 400 döndü. Toplu istekte iki görev de beklemede kaldı. Temsilcinin açıkça verdiği 0 ile onay geçti. Eşzamanlı düzeltme ve baremli 0 rota testlerinde doğrulandı. |
| Görev yanıtı | Chromium'da Dekan GMİM'e geçtikten sonra DUİM görevi reddedildi. Görev sorguları açık GMİM ekranında tekrar çalışmadı. DUİM'e dönülünce ret durumu yeniden okundu. Rota ve arayüz testleri bildirimin görev bölümünü doğru verdiğini, Temsilci/Başkan için bölüm sınırını ve Ar.Gör için ayrıntının görünmediğini doğruladı. |
| Eski gözetmen ataması | İzole PostgreSQL'de tarih değişikliğinde eski atamaya tek portal bildirimi yazıldı ve görev oluşturulmadı. Chromium 390 px'te bildirim sınav kaydını açtı. Sahte e-posta taşıyıcısıyla rota testi bağlı görevi olan kişiye görev bağlantısı, eski atamaya sınav bağlantısı verildiğini doğruladı. Yerel tarayıcı testinde SMTP kapalıydı. |

141 dosyada 2370 test geçti. Lint, tip kontrolü, 54 sayfalık build, belge kontrolü ve `git diff --check` geçti. Geçici Chromium oturumları, yerel Next.js ve PostgreSQL durduruldu. Kod ve kayıtlar ayrı çalışma ağacında commit ve yayın onayı bekliyor.

### 2026-12-03 — Yayın paketi

Fatih commit ve push onayı verdi. Ana dal eşitlendi ve 141 dosyada 2370 test, lint, belge kontrolü ve 54 sayfalık build yeniden geçti. Uygulama commit’leri `f413cef` (temsilci puanı), `dc8b52b` (görev yanıtıyla bölüm yenilemesi) ve `b3f8569` (barem teklifi ve eski atama bildirimi). Canlı ve staging yayın sonuçları [GitHub’da main dalının kontrollerinden](https://github.com/yusuta2000/gmim-system/commits/main/) izlenir.
