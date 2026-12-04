# 2026-12-04 — Bildirim paneli

## Onaylanan tasarım

Fatih bildirim incelemesindeki A düzenini ve önerilen kayıt hedefini seçti. [ADR-0020](../../decisions/ADR-0020-bildirim-satiri-ve-kayit-hedefi.md).

1. Başlık solda, zaman sağda, mesaj ikisinin altında. Okunmamış başlık daha kalın, nokta ve erişilebilir okundu bilgisi korunur. Uzun başlık ve büyük yazı satırı yana itmez.
2. Satır hedefi kayan listenin sınırına sığar. Alttaki “Tümünü okundu olarak işaretle” düğmesi dikey kaydırmadan bağımsız kalır. Telefon kapatma düğmesi, zil odağı, Escape, açık/koyu tema ve boş/hata/yükleme hâlleri çalışır.
3. Listeye giden veya hedefi olmayan bildirimin mesajı tam görünür. Kayıt bağlantısı olan kısa özet iki satırı aşarsa asıl mesaj erişilebilir kalır.
4. Yetkili yönetici için geçerli `task_pending` görevi Onaylar sayfasında mevcut kayıt paneliyle açılır. Bildirimde görev adı öne çıkar ve özgün durum korunur. Okunmadıysa bildirim okundu işaretlenir. Dekan görev bölümüne gider ve o bölümün Onaylar verisi yenilenir. Bildirim okunurken görev bulunamıyorsa, yetki yoksa veya kimlik verilmemişse mevcut liste yolu kullanılır. Daimi görev bildirimi listeye gider. Açık listeden tıklamaya kadar görev kaldırılırsa mevcut “Kayıt bulunamadı” görünümünden aynı bölümün Onaylar listesine dönülebilir. Bölüm görünürlüğünü sunucu süzer.

## Dosya sahipliği

- Panel ve satır: `src/components/app-shell/notification-panel.tsx`, panel testleri ve gerekirse ortak `row.tsx`. Ortak satıra dokunulursa Görevler ve Onaylar satırları da kontrol edilir.
- Kayıt hedefi: `src/components/app-shell/notification-link.ts` ve `portal-toolbar.tsx`, `src/app/api/notifications/route.ts`, bildirim türleri ve ilgili mevcut testler. Görev onayı sayfası, görev kaydı yetkisi ve veri şeması mevcut sözleşmelerini kullanır.
- Proje kaydı: karar, bu spec, changelog ve ölçüm özeti.

## Ölçüm ve etki alanı

- Bugün: 24 dolu panelde 12–16 px yatay taşma. 360 px’te ilk mesaj 203 px. A taslağı: 0 taşma, 302 px mesaj alanı.
- Doğrulama: 1440/390/360/412/360 büyük yazı/320, açık ve koyu, Temsilci ve Ar.Gör, ayrıca Bölüm Başkanı ve Dekan için hedef bölümü. Boş, hata, yükleme, tümü okunmuş, normal ve uzun mesaj. Escape ve odak dönüşü. Yatay taşma 0, okunmamış kontrolü çalışır, tema ve şifre katmanı etkilenmez.
- Bağlam varsayımı, ortak satırın taşan hedefinin ayrı kaydırıcıya yerleşimi. Ezme sırası, tarihin mesajın kullanılabilir genişliğini daraltması. Aynı ölçümle dolu panel genişliği ve büyük yazı değiştiğinde bu bağlar tekrar kontrol edilir.
- Tarayıcı ölçümü yalnız yerel test oturumunda, örnek bildirimler ile. Otomatik kontroller ve tarayıcı karşılaştırması bitince değişiklik kullanıcıya sunulur.

## Skill sırası

improve-ui → better-interface ve codebase-design → domain-modeling ve karpathy-guidelines → tdd → spec ve standart incelemesi → aynı tarayıcı ölçümü.
