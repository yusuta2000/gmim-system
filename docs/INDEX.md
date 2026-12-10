# Dokümantasyon İndeksi

Bu dosya proje belgelerinin tek yönlendirme merkezidir. Bir belge burada aktif olarak kayıtlı değilse güncel proje gerçeği kabul edilmez.

## Zorunlu okuma sırası

1. [`README.md`](../README.md) — ürün ve güvenlik özeti.
2. [`docs/status/CURRENT.md`](status/CURRENT.md) — doğrulanmış güncel durum ve açık kapılar.
3. İstenen işlemle ilgili runbook.
4. `CURRENT.md` veya runbook tarafından bağlanan logbook, ADR, spec ya da plan.

Eski bir planın açık kutusu tamamlanmış işin yeniden yapılması için gerekçe değildir. Kod, test, Git geçmişi ve doğrudan ortam doğrulaması daha yüksek kanıttır.

## Aktif belgeler

| Belge | Amaç | Durum | Ne zaman okunur |
|---|---|---|---|
| [`README.md`](../README.md) | Projeye hızlı giriş | Aktif | Her yeni insan veya AI oturumu |
| [`AGENTS.md`](../AGENTS.md) | Tek ajan rehberi (Claude Code ve diğer araçlar) | Aktif | Her AI oturumu başında |
| [`GLOSSARY.md`](../GLOSSARY.md) | Portalda kullanılan alan terimleri | Aktif | Gözetmen ataması ve sınava bağlı görev üzerinde çalışırken |
| [`CURRENT.md`](status/CURRENT.md) | Tek güncel durum panosu | Aktif | Her çalışma başlangıcı ve kapanışı |
| [`acik-isler.md`](status/acik-isler.md) | Bütün açık işlerin tek defteri (E işleri, şema paketi, veri, güvenlik, süreç, Fatih kararı bekleyenler); kapanan satır "Kapandı (commit)" olur | Aktif | Sıradaki işi seçerken, iş kapanınca, yeni açık uç çıkınca |
| [`duzeltme-defteri.md`](status/duzeltme-defteri.md) | Fatih'in her düzeltmesi → kaçtığı halka → kontrol (ya da kabul edilen risk), sahip, vade, etkinlik ölçüsü; E4 tekrar oranı ölçümü | Aktif | Fatih bir şeyi düzelttiğinde, E4 kapanışında, E7 sonunda gözden geçirmede |
| [`SISTEM_DOKUMANTASYONU.md`](../SISTEM_DOKUMANTASYONU.md) | Ayrıntılı teknik/işletim açıklaması | Aktif, ayrıştırılacak legacy belge | Sistem davranışı veya kurulum ayrıntısı gerektiğinde |
| [`architecture/README.md`](architecture/README.md) | Mimari belgelerin yönlendiricisi | Aktif | Kod alanı veya veri akışı incelenirken |
| [`logbook/TEMPLATE.md`](logbook/TEMPLATE.md) | Oturum kayıt şablonu | Aktif | Anlamlı oturum kapanışında |
| [`ADR-0001`](decisions/ADR-0001-project-memory-system.md) | Katmanlı proje hafızası kararı | Accepted | Belge sisteminin gerekçesi gerektiğinde |
| [`ADR-0002`](decisions/ADR-0002-rol-gorunurlugu.md) | Kim neyi görür (rol görünürlüğü) | Accepted | API veya ekran görünürlüğü değiştirilirken |
| [`ADR-0003`](decisions/ADR-0003-hafif-calisma-ve-yayin-duzeni.md) | Hafif çalışma/yayın düzeni, paralel oturumlar, karar kaydı | Accepted | Her oturum başında |
| [`ADR-0004`](decisions/ADR-0004-arayuz-yenileme-arac-ve-yon.md) | Arayüz yenilemesi araç ve yön kararları | Accepted; madde düzeyinde değişti (ADR-0006, 0029, 0031) | Tasarım/UX işine başlarken |
| [`ADR-0005`](decisions/ADR-0005-agents-md-tek-kaynak.md) | AGENTS.md tek ajan rehberi; CLAUDE.md kaldırıldı | Accepted | Ajan rehberi değiştirilirken |
| [`güvenlik/görünürlük spec`](superpowers/specs/2026-11-30-guvenlik-gorunurluk-spec.md) | G1–G6 düzeltmeleri ve kabul ölçütleri | Onay bekliyor | Paket uygulanırken |
| [`decisions/TEMPLATE.md`](decisions/TEMPLATE.md) | ADR şablonu | Aktif | Kalıcı teknik/operasyonel karar alınırken |
| [`runbooks/TEMPLATE.md`](runbooks/TEMPLATE.md) | Operasyon şablonu | Aktif | Tekrarlanabilir işlem belgelenirken |
| [`staging-e2e.md`](runbooks/staging-e2e.md) | İzole rol testi ve reset operasyonu | Aktif | Her staging rol/veri testi öncesi |
| [`gezinme-yuruyusu.md`](runbooks/gezinme-yuruyusu.md) | Bütün geçişleri her rolde ve iki genişlikte ölçen yürüyüş; yeni geçiş ekleme | Aktif | Geçiş ekleyen ya da değiştiren her işin sonunda (ADR-0029 madde 10) |
| [`arayuz-envanteri.md`](runbooks/arayuz-envanteri.md) | Kalıp başına uygulama sayısını iki rol ve üç genişlikte ölçen envanter; temel çizgi ve artışta kırmızı | Aktif | Ekran işi "bitti" denmeden önce (E3.6 K3) ve temel çizgi güncellenirken |
| [`skill-kaniti.md`](runbooks/skill-kaniti.md) | Biletin "Skill sırası" ile alt ajan kaydında çağrılan skill'lerin farkı; E3.5 temel çizgisi | Aktif | Bilet kapanmadan önce (E3.6 K3) |
| [`commit-birimi.md`](runbooks/commit-birimi.md) | Commit birimi, mesaj biçimi, kanca ve kuru denemeyle geri alma (ADR-0048) | Aktif | Commit atarken, dalı birleştirmeden önce, bir değişikliği geri alırken |
| [`t3-gemini-kosusu.md`](runbooks/t3-gemini-kosusu.md) | T3 Code'da Gemini orkestratörüyle bilet koşusu: roller, model ve düzey tablosu, yönetim dosyası şablonu, alt ajan brifi, bitti kontrolü, sabah kapısı | Aktif | Gemini'ye bilet koşusu verilirken (yönetim dosyası yazmadan önce) |
| [`yusuta-neon-erisimi.md`](runbooks/yusuta-neon-erisimi.md) | Repo sahibinin Fatih'i Neon canlı projesine Collaborator olarak eklemesi (tek sefer, ADR-0044) | Aktif | Canlı veritabanı erişimi verilirken |
| [`staging görev yoğunluğu`](logbook/2026/2026-12-04-staging-gorev-yogunlugu.md) | 200–500 puanlı demo profilleri, görev sayıları ve doğrulama | Append-only | Puan ve Hesap yoğun veride değerlendirilecekken |
| [`Personel’den görev ayrıntısı incelemesi`](logbook/2026/2026-12-04-personelden-gorev-ayrintisi-incelemesi.md) | Can Öztürk akışı, kayıt gezinmesi ve beş ekranlık staging ölçümü | Append-only | Kişi profilinden görev açma ve geri dönme ele alınırken |
| [`Onaydan önce görev geçmişi`](logbook/2026/2026-12-04-onayda-gorev-gecmisi.md) | Kişiye göre görev arama, onay bağlamına dönüş ve iki tıklanabilir taslak | Append-only | Onaylar, Personel veya Puan Tablosu’ndan eski göreve ulaşma ele alınırken |
| [`Mimari inceleme`](logbook/2026/2026-12-04-mimari-inceleme.md) | Düzeltme planı, aynı gün gözetmenliği ve üç modül adayı | Append-only | Bir derinleştirme adayı seçilirken |
| [`Mimari derinleştirme spec’i`](superpowers/specs/2026-12-04-mimari-derinlestirme-spec.md) | Beş adayın davranışı, kabul ölçütleri ve uygulama sırası | İncelemeye açık | Bu beş paketten biri hazırlanırken |
| [`Personel kişi kaydı spec’i`](superpowers/specs/2026-12-04-personel-kaydi-ve-gorev-onizlemesi.md) | Profil, görev önizlemesi, adres, rol ve odak davranışı | Onaylı | Personel’de kişi veya görev açılışına dokunurken |
| [`portal closeout logbook`](logbook/2026/2026-07-12-portal-program-closeout-and-staging.md) | P00–P08, mobil ve staging tarihsel kanıtı | Append-only | Tamamlanan program işleri araştırılırken |
| [`dependency audit logbook`](logbook/2026/2026-07-12-dependency-audit.md) | Paket temizliği ve kalan risk sınıflandırması | Append-only | Dependency yükseltmesi/audit öncesi |
| [`repository cleanup logbook`](logbook/2026/2026-07-12-repository-documentation-cleanup.md) | Doküman/secret/artifact geçiş kanıtı | Append-only | Bu geçiş ve kök sınıflandırması araştırılırken |
| [`workbook sync logbook`](logbook/2026/2026-07-13-workbook-sync-and-gmim-resync.md) | GMİM Excel yeniden-eşitleme ve portal senkron özelliği kanıtı | Append-only | Excel→puan senkronu veya production veri yazımı araştırılırken |
| [`exam supervision logbook`](logbook/2026/2026-11-18-exam-supervision-and-page-help.md) | Sınav ayrıntıları, kabul tabanlı gözetmenlik ve yönetici yardımı kanıtı | Append-only | Gözetmenlik, takvim veya yardım metinleri değiştirilirken |
| [`absence and mail flows logbook`](logbook/2026/2026-10-28-absence-compensation-and-mail-flows.md) | Yurtdışı telafisi, puanı temsilcinin belirlemesi ve genişletilmiş mail kuralları kanıtı | Append-only | Telafi, onay puanı veya mail alıcı kuralları değiştirilirken |
| [`email notifications logbook`](logbook/2026/2026-10-21-manager-task-response-and-email-notifications.md) | Yönetici görev yanıtı düzeltmesi ve Gmail e-posta bildirimleri kanıtı | Append-only | Bildirim/e-posta veya görev yanıt akışı değiştirilirken |
| [`workbook sync plan`](superpowers/plans/2026-07-13-workbook-sync-feature.md) | Ana takip senkron özelliği uygulama planı | Aktif | Senkron özelliği değiştirilirken |
| [`project memory design`](archive/completed-work/2026-07-12-project-memory-and-logbook-design.md) | Bu belge sisteminin onaylı tasarımı | Arşiv | Tasarım gerekçesi gerektiğinde |
| [`project memory plan`](archive/completed-work/2026-07-12-project-memory-and-logbook.md) | Tamamlanmış uygulama planı | Arşiv | Geçiş adımları araştırılırken |
| [`portal yenileme istişaresi`](superpowers/specs/2026-11-30-portal-yenileme-istisare.md) | Repo/UX/UI yenileme planı, skill seçimi, ölçüm hedefleri | Aktif, onay bekliyor | Yenileme işine başlarken |
| [`devir notu`](superpowers/plans/2026-12-01-devir-notu.md) | Tasarım uygulaması: durum, kalan fazlar, döngü, tuzaklar | Aktif | Yenileme işini sürdürürken ilk okunacak |
| [`mimari iyileştirme istişaresi`](superpowers/plans/2026-12-03-mimari-iyilestirme-istisare.md) | Üç adayın sırası, kabul kanıtları ve karar düzeni | Öneri | Kişi takvimi, görev kararı veya gözetmen ataması derinleştirilirken |
| [`mimari iyileştirme spec`](superpowers/specs/2026-12-03-mimari-iyilestirme-spec.md) | Üç uygulama paketi, ilk kırmızı testler, dosya sahipliği ve birleştirme | Yerelde doğrulandı | Üç paketten biri incelenirken |
| [`Ambition mimari istişare logbook`](logbook/2026/2026-12-03-ambition-mimari-istisare.md) | Skill kurulumu ve yeniden değerlendirmenin kanıtı | Append-only | Mimari iyileştirme adaylarının dayanağı gerektiğinde |
| [`ADR-0014`](decisions/ADR-0014-gorev-ve-sinav-kararinin-etkisi.md) | Barem teklifi, görev puanı ve bildirim kararları | Accepted | Barem onayı veya görev ve sınav bildirimi değiştirilirken |
| [`üçüncü mimari derinleştirme incelemesi`](logbook/2026/2026-12-03-mimari-derinlestirme-ucuncu-inceleme.md) | Barem onayı, temsilci puanı ve görev/sınav bildirimlerinin doğrulaması | Append-only | Dört kapsamdan birinin kanıtı aranırken |
| [`mimari derinleştirme kararları`](logbook/2026/2026-12-03-mimari-derinlestirme-kararlari.md) | Sonraki dört adayın onaylanan kapsamı | Append-only | Sınav yenileme, bağlı görev veya kayıt gezinmesi ele alınırken |
| [`mimari derinleştirme spec`](superpowers/specs/2026-12-03-mimari-derinlestirme-spec.md) | Dört paket, kabul testleri ve uygulama sırası | Yerelde doğrulandı | Dört paketten biri incelenirken |
| [`ikinci mimari derinleştirme incelemesi`](logbook/2026/2026-12-03-mimari-derinlestirme-ikinci-inceleme.md) | Görevler açılışı, gözetmen uygunluğu, görev sonucu ve tam sınav kimliği | Kapsam onaylandı | Dört yeni adaydan biri uygulanırken |
| [`ikinci mimari derinleştirme spec`](superpowers/specs/2026-12-03-mimari-derinlestirme-ikinci-uygulama-spec.md) | Dört paket, ilk regresyon testleri ve doğrulama | Yerelde doğrulandı | Yeni kapsamın kodu veya testleri incelenirken |
| [`tasarım uygulama spec`](superpowers/specs/2026-12-01-tasarim-uygulama-ve-kod-iyilestirme.md) | Fazlar, kabul ölçütleri, kararlar, faz kaydı | Aktif | Her faz başında |
| [`giriş ekranı istişaresi`](superpowers/specs/2026-12-01-giris-ekrani-istisare.md) | Giriş ekranı yönleri, AB2 seçimi ve denetimi; tuval kopyası `design/tuval/giris/` | Uygulandı | Giriş ekranına dokunurken |
| [`düzenleme açığı istişaresi`](superpowers/specs/2026-12-01-duzenleme-acigi-istisare.md) | Düzenlenemeyen kayıtlar, eksik özellikler listesi | Aktif | Yeni düzenleme spec'i yazarken |
| [`sınav ve gözetmen düzenleme spec`](superpowers/specs/2026-12-01-sinav-gozetmen-duzenleme-spec.md) | Sınav düzenleme, gözetmen çıkar/değiştir; kabul ölçütleri, alt ajan planı | Aktif | Takvim işine başlarken |
| [`telefon-masaüstü düzeltme spec`](superpowers/specs/2026-12-01-telefon-masaustu-duzeltme-spec.md) | Dört paket (P1–P4), kabul ölçütleri, iPhone simülatörü | Aktif | Telefon/masaüstü işine başlarken |
| [`takvim kart/görev/kişi spec`](superpowers/specs/2026-12-03-takvim-kart-gorev-kisi-spec.md) | Etkinlik kartı, takvimde görevler, kişi takvimi, boş/dolu; kabul ölçütleri | Tamamlandı | Takvim işine başlarken |
| [`ui-sdk takvim geçiş spec`](superpowers/specs/2026-12-03-ui-sdk-takvim-gecis-spec.md) | Kart Popover, telefon Drawer, gözetmen Select; Escape ve odak sözleşmesi (§11) | Tamamlandı | ui-sdk parçası eklerken |
| [`arayüz derinleştirme spec`](superpowers/specs/2026-12-03-arayuz-derinlestirme-spec.md) | Metin rolü, alan, durum modülleri, silme listesi; dosya sahipliği ve skill sırası | Yerelde doğrulandı | Yazı, form veya durum gösterimine dokunurken |
| [`Faz 2 Linear sayfa düzeni spec`](superpowers/specs/2026-12-03-linear-sayfa-duzeni-spec.md) | Köşe, masaüstü/telefon kabuk, görünüm satırı, liste, gelen kutusu, sağ tık; paket sırası | Kısmen uygulandı | Kabuk veya liste düzenine dokunurken |
| [`improve-ui tur 2 spec`](superpowers/specs/2026-12-04-improve-ui-tur2-spec.md) | Liste tam genişlik, panel üstüne biner, kayıt paneli tek stil, takvim kartı, altı kart; dosya sahipliği, etki alanı, hedefler | Uygulandı | Liste, kayıt paneli veya takvim kartına dokunurken |
| [`renk ve koyu tema spec`](superpowers/specs/2026-12-04-renk-ve-koyu-tema-spec.md) | Renk stili A, koyu temanın tam token'ları, Sistem/Açık/Koyu tema; etki alanı, başarı ölçütü | Uygulandı | Renk, tema ya da koyu temaya dokunurken |
| [`renk stili istişaresi`](superpowers/plans/2026-12-04-renk-stili-ve-koyu-tema-istisare.md) | Dört stil (A–D), koyu tema bulguları K1–K5, kararlar | Karar verildi | Renk stilini yeniden açarken |
| [`renk ve koyu tema logbook`](logbook/2026/2026-12-04-renk-ve-koyu-tema.md) | Koyu ölçüm, Linear koyu çıta, uygulama, inceleme, önce/sonra kanıt | Append-only | Bu işin kanıtı araştırılırken |
| [`puan önizlemesi ve Hesap incelemesi`](logbook/2026/2026-12-04-puan-onizlemesi-ve-hesap-incelemesi.md) | İki Hesap düzeni, ortak puan dökümü ve cihaz ölçümleri | Append-only | Puan özeti, kişi önizlemesi veya Hesap yerleşimine bakarken |
| [`Puan ve Hesap spec`](superpowers/specs/2026-12-04-puan-hesap-duzeni.md) | Ortak puan görünümü, ayar önceliği ve doğrulama | Onaylı | Kişi kaydı veya Hesap ekranı değişirken |
| [`Bildirim paneli spec`](superpowers/specs/2026-12-04-bildirim-paneli.md) | Okunabilir bildirim satırı ve ilgili görev hedefi | Onaylı | Zil, bildirim satırı veya kayıt hedefi değişirken |
| [`Bildirim paneli kaydı`](logbook/2026/2026-12-04-bildirim-paneli.md) | Önce/sonra taşma, mesaj genişliği, rol ve bölüm kontrolleri | Append-only | Bildirim değişikliğinin kanıtı aranırken |
| [`arayüz derinleştirme logbook`](logbook/2026/2026-12-03-arayuz-derinlestirme.md) | Linear ölçümü, önce/sonra ölçüm, review ve doğrulama kanıtı | Append-only | Bu işin kanıtı araştırılırken |
| [`ui-sdk takvim geçişi logbook`](logbook/2026/2026-12-03-ui-sdk-takvim-gecisi.md) | Kurulum, üç parça, Codex incelemesi ve düzeltmeler | Append-only | ui-sdk geçişinin kanıtı araştırılırken |
| [`telefon-masaüstü denetimi`](design/2026-12-01-telefon-masaustu-denetimi.md) | Kod taraması T01–T25, ekran ölçümü M1–M16 | Aktif | Telefon/masaüstü bulgusuna bakarken |
| [`hızlı plan`](superpowers/plans/2026-12-01-hizli-plan.md) | D fazlarının üç paralel hatta yürütülmesi | Aktif | Paralel hat işi planlanırken |
| [`iş sözleşmesi`](superpowers/plans/2026-12-01-tasarim-uygulama-sozlesme.md) | Tasarım uygulamasında ajan sözleşmesi ve yetkiler | Aktif | Fazlara başlarken |
| [`sınav düzenleme ve telefon logbook`](logbook/2026/2026-12-01-sinav-duzenleme-ve-telefon.md) | Sınav/gözetmen düzenleme, telefon/masaüstü uyumu, ölçüm, inceleme | Append-only | Bu iki işin kanıtı araştırılırken |
| [`tasarım uygulama logbook`](logbook/2026/2026-12-01-tasarim-uygulama.md) | Gün oturumu: üç hat, birleştirme, E1, E2, Z ölçümü ve açık işler | Append-only | Tasarım uygulamasının durumu ve kanıtı araştırılırken |
| [`tasarım uygulama gece logbook`](logbook/2026/2026-12-01-tasarim-uygulama-gece.md) | Gece oturumu: F00–D2a ve main birleştirmesi | Append-only | F00–D2a kanıtı araştırılırken |
| [`kod denetimi`](design/2026-12-01-kod-denetimi.md) | Ekran envanteri, K-id bulguları | Aktif | Faz bulgularına bakarken |
| [`prototip kontrolü`](design/2026-12-01-prototip-kontrol.md) | Tuval kontrolü ve K1–K8 kararları | Aktif | Ekran tasarımı uygulanırken |
| [`ADR-0006`](decisions/ADR-0006-tasarim-yonu-kullanici-ve-kimlik.md) | Tasarım yönü, Linear tek referans, prototip kuralları | Accepted; madde düzeyinde değişti (ADR-0013, 0031) | Tasarım işine başlarken |
| [`ADR-0007`](decisions/ADR-0007-giris-ekrani-imza-hareketi.md) | Giriş ekranına özel imza hareketi istisnası | Accepted | Giriş ekranına dokunurken |
| [`ADR-0008`](decisions/ADR-0008-sinav-ve-gozetmen-duzenleme.md) | Sınav ve gözetmen yerinde düzenlenir | Accepted | Takvim/gözetmenlik işine dokunurken |
| [`ADR-0009`](decisions/ADR-0009-telefon-masaustu-ayri-kurallar.md) | Telefon ve masaüstü kendi kurallarıyla | Accepted; madde düzeyinde değişti (ADR-0017, 0024, 0029) | Boyut, pencere, klavye kararlarında |
| [`ADR-0010`](decisions/ADR-0010-krehel-arayuz-skilleri.md) | Arayüz incelemesinde Krehel skill seti (kanıt kuralı, ucuz düzeltme sırası) | Accepted | Arayüz incelemesi yaparken |
| [`ADR-0012`](decisions/ADR-0012-linear-olculerine-hizalama.md) | Linear ölçülerine hizalama: metin rolü, üç koyuluk basamağı, süre token'ı, animasyonsuz Peek | Accepted; madde düzeyinde değişti (ADR-0018) | Yazı, renk veya hareket değiştirirken |
| [`ADR-0013`](decisions/ADR-0013-linear-sayfa-duzeni-ve-kose.md) | Linear sayfa düzeni (masaüstü ve telefon), tek köşe ölçeği 8/12/tam | Accepted; madde düzeyinde değişti (ADR-0031, 0035) | Kabuk, sayfa başlığı veya köşe değiştirirken |
| [`ADR-0016`](decisions/ADR-0016-yuzen-yuzey-ve-kenar-cubugu-basi.md) | Tek yüzen yüzey, kabuk ölçü token'ları, kenar çubuğu başı, yeni görev penceresi, bildirim listesi; kök neden | Accepted; madde düzeyinde değişti (ADR-0017, 0024, 0029) | Açılan katman, kabuk veya bildirim değiştirirken |
| [`ADR-0017`](decisions/ADR-0017-liste-genisligi-panel-ve-kayit-gorunumu.md) | Liste tam genişlik, panel üstüne biner, kayıt değerleri tek stil, takvim kartı "Aç"; ADR-0009'un üç sorusu | Accepted; madde düzeyinde değişti (ADR-0024, 0028, 0029) | Liste genişliği, kayıt paneli veya takvim kartı değiştirirken |
| [`ADR-0018`](decisions/ADR-0018-renk-stili-ve-koyu-tema.md) | Renk stili "Camgöbeği, tek aile", her rolün kendi koyu değeri, koyu katman sırası, tema Sistem/Açık/Koyu | Accepted | Renk token'ı, koyu tema ya da tema seçimine dokunurken |
| [`ADR-0019`](decisions/ADR-0019-puan-ozeti-ve-hesap-sirasi.md) | Ortak puan özeti, kapsamı yazan döküm ve Hesap düzeni | Accepted | Puan özeti veya Hesap sırası değişirken |
| [`ADR-0020`](decisions/ADR-0020-bildirim-satiri-ve-kayit-hedefi.md) | Bildirim metninin yerleşimi ve güvenli kayıt hedefi | Accepted | Bildirim satırı veya kayıt hedefi değişirken |
| [`ADR-0022`](decisions/ADR-0022-personel-kaydi-ve-bagli-gorev.md) | Personel profilinin ana alanda açılması ve bağlı görevin yerinde önizlemesi | Superseded by ADR-0028 | Personel kaydı ve bağlı görev arasındaki gezinme değişirken |
| [`ADR-0023`](decisions/ADR-0023-adalet-gorunurlugu.md) | Adalet görünürlüğü: paydan sapma herkese adıyla; yokluk ve geri çevirme yöneticide | Accepted (kısmen uygulandı, E2) | Görevlendirme sırası, eşit pay, yokluk veya geri çevirme görünürlüğü değişirken |
| [`ADR-0024`](decisions/ADR-0024-onaylar-kuyruk-tipi.md) | Onaylar kuyruk tipi: ≥1280 px ve farede liste ile kayıt yan yana, seçim `?kayit=` ile değiştirilerek, Onaylar'da Peek yok | Accepted; madde düzeyinde değişti (ADR-0029) | Onaylar yerleşimi, seçim adresi ya da kuyruk parçası değişirken |
| [`ADR-0025`](decisions/ADR-0025-esit-pay-ilk-surum-ve-donem-basi.md) | Eşit pay ilk sürüm: toplam puandan sapma, "bu dönem"in başı, telafi sayılmaz | Accepted | Görevlendirme sırası, eşit pay ya da dönem görev sayısı değişirken |
| [`ADR-0028`](decisions/ADR-0028-tek-kisi-kaydi-ve-rehber.md) | Tek kişi kaydı: tek adres `/people/<id>`, kişi için önizleme paneli yok, Personel rehber, kayıtta adalet bilgisi ve bütün görevler | Accepted; madde düzeyinde değişti (ADR-0029) | Kişi kaydı, kişi bağlantısı ya da Personel değişirken |
| [`E3 kayıt (logbook)`](logbook/2026/2026-12-05-e3-kisi-kaydi-ve-rehber.md) | E3 önce/sonra ölçümü, inceleme bulguları, silme listesi | Append-only | E3'ün kanıtı aranırken |
| [`E2 Görevlendirme sırası spec'i`](specs/2026-12-05-e2-gorevlendirme-sirasi.md) | Puan Tablosu → Görevlendirme sırası: eşit pay, sapma, dönem görev sayısı, son görev, yeni dil | Uygulandı (main, push bekliyor) | Görevlendirme sırası ekranı ya da puan ucu değişirken |
| [`E3 Tek kişi kaydı ve Personel rehberi spec'i`](specs/2026-12-05-e3-kisi-kaydi-ve-rehber.md) | Kişi kaydı her yerden tek adreste ve tek içerikle; Personel solda liste, sağda kayıt | Uygulandı (main, push bekliyor) | Kişi kaydı ya da Personel değişirken |
| [`ADR-0026`](decisions/ADR-0026-gelistirme-sunucusunda-disk-onbellegi-kapali.md) | Geliştirme sunucusunda Turbopack disk önbelleği kapalı; birleştirme sonrası eski CSS görülmesin | Accepted | `next.config.ts` ya da Next.js sürümü değişirken |
| [`ADR-0027`](decisions/ADR-0027-gorsel-bicim-karari-tasarim-skilleriyle.md) | Görsel biçimi `impeccable` (ve sayı görselinde `dataviz`) seçer; spec biçimi ya açık bırakır ya da skill'ler çalıştıktan sonra kanıtıyla yazar | Accepted; madde düzeyinde değişti (ADR-0033) | Ekran spec'i yazarken |
| [`ADR-0029`](decisions/ADR-0029-kayit-kaynak-ekranda-acilir.md) | Kayıt kaynak ekranda açılır, menü değişmez; açılış biçimi ekran tipine göre tablodan; geri ve kapat kaynağa döner; her kayıt bağlantısı tek gezinme parçasından | Accepted; madde düzeyinde değişti (ADR-0033, ADR-0036) | Yeni ekran, bağlantı, menü komutu ya da kayıt kabı yazılırken |
| [`ADR-0030`](decisions/ADR-0030-istisare-kaydi-git-icinde.md) | İstişare kaydı git içinde `docs/istisare/<tarih>-<konu>/` | Accepted | İstişare ya da `ambition` sözleşmesi yazılırken |
| [`ADR-0031`](decisions/ADR-0031-design-md-mutabakat-kararlari.md) | DESIGN.md tek kaynak; çubuk başlığı rolü; dar liste satırı 56 px; Takvim tek ana eylem; panel gölgesi; takvim görünümü; seçili gezinme öğesi | Accepted | DESIGN.md, satır, sayfa başı ya da kenar çubuğu değişirken |
| [`ADR-0032`](decisions/ADR-0032-etki-taramasi.md) | Etki taraması: yeni karar ve spec beş satırlık Etki tablosu taşır; değişen kararın durum satırında karşı işaret; DESIGN.md anılması; `docs:check` ADR-0032 ve sonrasını, 2026-12-06 sonrası spec'leri denetler | Accepted | Karar kaydı ya da spec yazılırken |
| [`ADR-0033`](decisions/ADR-0033-var-olani-kullan-ve-kalip-katalogu.md) | "Var olanı kullan" varsayılan: DESIGN.md kalıp kataloğu, yeni kalıp yalnız karar kaydıyla, adlı istisna kuralı; ADR-0027 daralır (skill'ler yalnız katalogda karşılığı olmayan biçimi seçer) | Accepted | Ekran spec'i yazarken, yeni kalıp ya da parça eklenirken |
| [`ADR-0034`](decisions/ADR-0034-kanit-kapisi.md) | Kanıt kapısı: ekran işi önce makineyle "bitti" der (kalıp testi, belge denetimi, envanter, 1440/1280/390 görüntü, skill listesi), insan gözü sonra; bilet "Kalıp" ve "Kanıt", brif şablonu, code-review tasarım uyumu ekseni | Accepted | Bilet, brif yazılırken ve ekran işi kapanırken |
| [`ADR-0035`](decisions/ADR-0035-anahtar-tam-yuvarlak.md) | Anahtar (ray ve topuz) tam yuvarlak köşe ölçeğine girer; ADR-0013 madde 1 genişler | Accepted | Köşe ya da anahtar biçimine dokunurken |
| [`ADR-0036`](decisions/ADR-0036-react-kural-skilleri.md) | Vercel React kural skill'leri kurulur ve bilet/inceleme akışına bağlanır; UI/UX Pro Max alınmaz; Form parçaları E6'dan önce | Accepted; madde düzeyinde değişti (ADR-0052) | Skill sırası yazılırken, React kodu incelenirken |
| [`ADR-0037`](decisions/ADR-0037-hiz-tanstack-query-esitleme-motoru-yok.md) | Eşitleme motoru (Zero/ElectricSQL) yok; hız sırası bölge → ölçüm → TanStack Query (kayıtta önceden yükleme, kuyrukta pencereye dönünce tazeleme, iyimser güncelleme yalnız puan dışı işlemde) | Accepted | Hız, önbellek ya da iyimser güncelleme konuşulurken |
| [`ADR-0038`](decisions/ADR-0038-temsilci-telefondaki-kabulu-kaydeder.md) | Temsilci telefondaki kabulü şemasız tek adımda kaydeder (Q3): görev penceresinde iki açık seçenek, yanıt bekleyen görevde kişi adına kabul/ret, e-postasız bildirim, not izi; ADR-0021 madde 3 değişir | Accepted | Görev oluşturma, kabul kaydı veya görev penceresi değişirken |
| [`ADR-0039`](decisions/ADR-0039-takvim-ekseni-role-gore.md) | Takvimin ekseni role göre: temsilcide kişi × gün (Bölüm), Ar.Gör ve "Benim"de olay odaklı | Accepted (2026-12-08, Fatih) | Takvim (E5) tasarımı ya da uygulaması konuşulurken |
| [`Q3 temsilci kabul kaydı (logbook)`](logbook/2026/2026-12-07-q3-temsilci-kabul-kaydi.md) | Q3 uygulaması: TDD dilimleri, API rol/matris testleri, UI ve build doğrulaması | Append-only | Q3 kanıtı aranırken |
| [`ADR-0040`](decisions/ADR-0040-sira-ilk-kisiyle-acilir.md) | Sıra masaüstünde ilk kişi seçili ve bölünmüş açılır | Accepted | Sıra açılışı ve seçim değişirken |
| [`ADR-0041`](decisions/ADR-0041-giris-kapagi-baslik-olcegi.md) | Giriş kapağının akışkan başlığı ve formun sabit başlık rolü | Accepted | Giriş başlıkları değişirken |
| [`ADR-0042`](decisions/ADR-0042-takvim-turleri-ve-cizelge-kararlari.md) | Takvim iş türü renkleri, kişi × gün çizelgesi (`RosterGrid`), Bölüm/Benim varsayılan Hafta, Peek/Gün gün/telefon kartı istisnalarının kapanışı | Accepted; madde düzeyinde değişti (ADR-0043) | Takvim görünümü, renkleri, çizelgesi veya kayıt açılışı değişirken |
| [`ADR-0043`](decisions/ADR-0043-takvim-gorsel-uyum.md) | Takvimin görsel uyumu: seçili gün başlıkta rozet, tek araç satırı, açık ızgara ve tek sol kenar, tek biçim, tek satır kişi hücresi, lejant iş kutusu, ortak gün başlığı, çok saatli devam parçası, sınav penceresi seçili gün, hafta sonu genişliği | Accepted | Takvim görsel uyumu, çizelge yerleşimi, gün paneli veya takvim biçimleri değişirken |
| [`ADR-0044`](decisions/ADR-0044-canli-veritabani-erisimi-ve-uygulayici-dagilimi.md) | Canlı veritabanına ana oturum erişir (Neon Collaborator, geri dönüş noktası); E5 sonrası işlerin uygulayıcısı (Claude / Gemini koşusu), Claude orkestratör denemesi, görev düzenleme E4'te | Accepted | Şema veya veri canlıya uygulanırken; iş uygulayıcısı seçilirken |
| [`ADR-0045`](decisions/ADR-0045-gemini-brifi-claude-brifiyle-ayni.md) | Neon ve Hydrogen brifi Claude alt ajan brifiyle aynı: skill adıyla çağrılır, koşu öncesi skill kısayolları denetlenir, skill kanıtı Antigravity kaydından | Accepted | Gemini'ye bilet ya da iş verilirken |
| [`ADR-0046`](decisions/ADR-0046-21st-referans-ve-denetim-skilleri.md) | 21st.dev'den yalnız referans ve denetim skill'leri, git'te izlenir; araç npx; kod kopyalanmaz | Accepted | Arayüz örneği aranırken ya da arayüz denetlenirken |
| [`ADR-0047`](decisions/ADR-0047-parca-kullanimi-makine-denetimi.md) | Katalog parçası ve ortak işlev kullanımı makineyle denetlenir; tasarım kapısı alt ajanı görür | Accepted | Ekran işi, brif ya da kalıp testi değişirken |
| [`ADR-0048`](decisions/ADR-0048-commit-birimi.md) | Commit birimi: tek mantıksal değişiklik, türler karışmaz, kuru denemeyle geri alma | Accepted | Commit düzeni değişirken |
| [`ADR-0049`](decisions/ADR-0049-pencere-kabi-tek-parca.md) | Görev penceresi `DecisionDialog`'un geniş kipine geçer (taslak) | Proposed | Görev penceresi ya da pencere kabı konuşulurken |
| [`ADR-0050`](decisions/ADR-0050-gorev-penceresinde-sinav-alani.md) | Görev penceresinde Sınav alanı: var olan sınav ya da dersten yeni sınav, tek `PropertySelect`, satırlar `PropertyItem` | Proposed | Görev penceresinin Sınav alanına dokunurken |
| [`ADR-0051`](decisions/ADR-0051-her-karar-nedeniyle-kaydedilir.md) | Her karar nedeniyle kaydedilir: ADR maddesi "Neden:" taşır, elenen seçenek yazılır, belge denetimi arar; sözleşme ve prototip turunda da | Accepted | Karar yazılırken ve öneri vermeden önce |
| [`ADR-0052`](decisions/ADR-0052-skill-haritasi-ve-kapi.md) | Skill haritası tek kaynak (adım → skill, Fatih'in sözü → skill); tasarım kapısı haritanın ekran skill'lerinden birini arar; göstermeden önce `better-interface` | Accepted | Skill sırası yazılırken, ekran işine başlarken, Fatih'e ekran gösterilmeden önce |
| [`ADR-0053`](decisions/ADR-0053-alan-ve-secici-kenari.md) | Form alanı (`Field`) kutu içi kenar hizası (`fieldTextInset`), `PropertySelect` tek kaydırma, sol kenar hizası, `PropertyGroup` ve `disabled` | Accepted | Form alanı, etiket hizası veya aramalı seçici değişirken |
| [`ADR-0054`](decisions/ADR-0054-tarih-saat-sure-alanlari.md) | Ortak tarih (`DateField`), saat (`TimeField`) ve süre (`DurationField`) form alanları; yazma + liste, Tab odak tuzağı ve çerçeve odak halkası | Accepted | Tarih, saat veya süre alanlarına dokunurken |
| [`agents/brif.md`](agents/brif.md) | Alt ajan brif şablonu: bilet, spec, katalog satırı, model ve efor, ortak kurallar, rapor; E4 örnek brifi | Aktif | Bir bileti alt ajana verirken |
| [`agents/skill-haritasi.md`](agents/skill-haritasi.md) | Skill haritası: iş adımı → skill → yeniden çağırma → kapı; Fatih'in sözü → katman sahibi; çağırma biçimi (ADR-0052) | Aktif | Skill sırası yazılırken, bir adıma başlarken, Fatih bir katmanı düzeltince |
| [`agents/t3-code.md`](agents/t3-code.md) | T3 Code'da Gemini orkestratör ve alt ajanlar: AGENTS.md ve skill keşfi, alt ajan türleri, kayıt yolları, kurallarımız (2026-12-08) | Aktif | T3 Code ile bilet koşusu hazırlanırken |
| [`agents/code-review.md`](agents/code-review.md) | Kod incelemesinin standart kaynakları, makine kapısı önce, tasarım uyumu ekseni | Aktif | `code-review` çağrılırken |
| [`Skill haritası istişaresi`](istisare/2026-12-10-skill-haritasi/sozlesme.md) | Hangi adımda hangi skill, kaçan `better-*` çağrıları, kapının haritayı okuması; [uygulama sözleşmesi](istisare/2026-12-10-skill-haritasi/uygulama.md) | Uygulandı (ADR-0052, 2026-12-10) | Skill haritası ya da tasarım kapısı değişirken |
| [`E3.5 gezinme istişaresi`](istisare/2026-12-06-e3-5-gezinme/sozlesme.md) | E3.5 denetiminin ajan sözleşmesi: çıta, yöntem, ölçü | Uygulanıyor | E3.5 kararlarının gerekçesi gerektiğinde |
| [`E3.5 kapanış istişaresi`](istisare/2026-12-06-e3-5-gezinme/kapanis.md) | E3.5 kapanışı: ölçüt denetimi, son düzeltmeler, main'e birleşme kanıtı | Tamamlandı | E3.5'in nasıl kapandığı aranırken |
| [`Tasarım yönetişimi istişaresi`](istisare/2026-12-06-tasarim-yonetisimi/sozlesme.md) | Ekranların kendi kafasına göre ayrışmasının yedi halkası; kaçış analizi ve arayüz envanteri; DESIGN.md mutabakatının [ikinci, bağımsız koşusu](istisare/2026-12-06-tasarim-yonetisimi/mutabakat-ikinci-kosu.md) | Ölçülüyor | Tasarım kaynağı, kalıp ya da ajan brifi düzeni değişirken |
| [`E3.6 tasarım düzeni spec'i`](specs/2026-12-06-e3-6-tasarim-duzeni.md) | Tek kural kitabı, kalıp kataloğu, etki taraması, kanıtlı "bitti", düzeltme defteri; yayılım | Uygulandı, main'e birleşti (2026-12-07; Fatih kapattı) | E3.6 kararlarının ve kontrollerinin kaynağı aranırken |
| [`E3.6 kayıt (logbook)`](logbook/2026/2026-12-07-e3-6-tasarim-duzeni.md) | E3.6 kapanışı: kabul sınavı (`e2ce3d4` kırmızı, uç yeşil), skill kanıtı, söz ve teslim tablosu, açık işlere değişiklik bildirimi | Append-only | E3.6'nın kanıtı aranırken |
| [`Kapanmış işler sörveyi istişaresi`](istisare/2026-12-07-kapanmis-isler-sorveyi/sozlesme.md) | E3.6'ya kadar kapanmış işlerin yeni düzene göre bulunması ve yerine dağıtılması; ön koşullar (açılış hâli ölçümü E3.6'dan devir, E3.5 kapanışı) | Fatih anlaştı (2026-12-07) | E3.7'nin neden ve nasıl kurulduğu aranırken |
| [`WhatsApp görev bildirimi istişare taslağı`](istisare/2026-12-07-whatsapp-bildirim/sozlesme.md) | Görev atanınca WhatsApp'tan haber verme: tıkla-gönder düğmesi (`wa.me`) ve resmi Cloud API karşılaştırması, maliyet, riskler | Taslak; açık iş, istişare → spec → bilet bekliyor (2026-12-07) | WhatsApp bildirimi işi açılırken |
| [`Temsilci görüşmesi istişaresi`](istisare/2026-12-07-sinan-gorusmesi/sozlesme.md) | Temsilciyle görüşmeden 17 madde, yerleri ve sırası; ürün okuması (takvim yöneticide dağıtım panosu), çıtaya erişim, E'lerden önce grilling önerisi | Öneri; sıra ve kararlar Fatih'te (2026-12-07) | E5, E6, tam ad, barem açıklaması ya da Kendime Notlar işi açılırken |
| [`Temsilci görüşmesi kaydı (logbook)`](logbook/2026/2026-12-07-temsilci-gorusmesi.md) | Oturumun kanıtı ve düzeltilen hata (karar verilmiş kural "karar bekliyor" yazıldı) | Append-only | Bu istişarenin kanıtı aranırken |
| [`ui-sdk ve skill taraması`](istisare/2026-12-07-ui-sdk-ve-skill-taramasi/sozlesme.md) | ui-sdk'nın 68 parçasından kullanılan 6'sı; tarayıcıya bırakılmış 6 tarih alanı; Vercel React skill'leri ve UI/UX Pro Max değerlendirmesi | Öneri; kararlar Fatih'te (2026-12-07) | Tarih/süre kalıbı, E6 ya da yeni skill kurulumu konuşulurken |
| [`E3.7 kapanmış işler sörveyi spec'i`](specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md) | Durum boyutlu sörvey (açılış, kayıt açık, yığın, telefon, koyu), bulguların yeri (E3.5 / E3.7 / E4–E7), E4–E7 dışı ekranlarda toplu düzeltme | ready-for-agent (biletler yazılmadı) | E3.7 biletleri ve E4–E7 spec'lerinin sörvey girdisi yazılırken |
| [`E5 Takvim spec'i`](specs/2026-12-08-e5-takvim.md) | Takvim kim ne zaman müsait: Bölüm (kişi × gün), Benim/Ar.Gör (olay odaklı), hücreden ekleme, tür renkleri, ders listesi; metin tablosu; 14 bilet `.scratch/e5-takvim/` | Uygulandı ve canlıda; Claude kapısı kapandı (2026-12-08) | E5 uygulanırken ya da incelenirken |
| [`E5 Takvim gece koşusu (logbook)`](logbook/2026/2026-12-08-e5-takvim.md) | 01–14 biletlerinin gece koşusu uygulama, doğrulama ve karar notu kaydı | Append-only | E5 gece koşusu incelenirken veya kapıda |
| [`Takvim uyumu spec'i`](specs/2026-12-08-takvim-uyum.md) | Takvim görsel uyumu (ADR-0043): seçili gün rozeti, tek araç satırı, açık ızgara, tek biçim, lejant, ortak gün başlığı, çok saatli devam parçası, ölçüm hedefleri; 10 bilet `.scratch/takvim-uyum/` | Canlıda; Claude kapısı kapandı (2026-12-08) | Takvim uyumu incelenirken veya doğrulanırken |
| [`Takvim uyumu koşusu (logbook)`](logbook/2026/2026-12-08-takvim-uyum.md) | Takvim görsel uyumu (ADR-0043) 01–10 biletlerinin uygulama, ölçüm, sarsma testi, durum matrisi, karar notları ve kapanış raporu taslağı | Append-only | Takvim uyumu koşusu incelenirken veya Claude kapısında |
| [`Giriş ekranı improve-ui + Hallmark kaydı (logbook)`](logbook/2026/2026-12-08-giris-ekrani-improve-ui-hallmark.md) | Giriş ekranı 37 koşu önce/sonra ölçüm, 1-A/2-A/3-A uygulama, sarsma testi ve bağımsız incelemeler | Append-only | Giriş ekranı değişikliğinin kanıtı aranırken |
| [`E5 Takvim istişaresi`](istisare/2026-12-07-e5-takvim/sozlesme.md) | Amaç (kim ne zaman müsait), temsilcinin kullanışı, çıta (When I Work, Planning Center, Deputy, Google Takvim), renk ölçümleri, dış göz, kararlar §16–24 | Fatih anlaştı (2026-12-08) | E5'in neden ve nasıl kurulduğu aranırken |
| [`E4 Görevler istişaresi`](istisare/2026-12-07-e4-gorevler/sozlesme.md) | E4 1. tur soruları (Duyurular, "3 / 25", arama, puan satırı); Gemini kanıt düzeni | Beklemede: E5 öne alındı (2026-12-07) | E4 açılırken |
| [`E3.7 uygulama kaydı`](logbook/2026/2026-12-07-e3-7-sorvey.md) | Açılış kanıtı, tam sörvey, devir provası, görsel yeniden sınama ve 3 eksenli inceleme | Append-only | E3.7 kaldığı yerden sürdürülürken |
| [`E3.7 sörvey ölçümü`](istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md) | Tarihsel tarayıcı örnekleri, makine ölçümleri, bağımsız okumalar ve bulgu yerleri | Kabul kanıtları tamamlandı (Fatih'in gözü bekliyor) | Sörvey doğrulanırken ve bulgular devredilirken |
| [`Ajan sistemi istişaresi`](istisare/2026-12-10-ajan-sistemi/sozlesme.md) | Ajanın katalog parçasını, ortak işlevi ve skill'i kullanmaya makineyle zorlanıp zorlanmadığı: [ölçüm](istisare/2026-12-10-ajan-sistemi/olcum.md) önce/sonra, parça kullanımı testi, kapının alt ajanı görmesi, commit birimi | Uygulandı; ADR-0049 Fatih'te (2026-12-10) | Brif, kalıp testi, tasarım kapısı ya da commit düzeni değişirken |
| [`E3.7 kapanmış işler sörveyi spec'i`](specs/2026-12-07-e3-7-kapanmis-isler-sorveyi.md) | Durum boyutlu sörvey (açılış, kayıt açık, yığın, telefon, koyu), bulguların yeri (E3.5 / E3.7 / E4–E7), E4–E7 dışı ekranlarda toplu düzeltme | Yerelde doğrulandı (codex/e3-7-sorvey, Fatih'in gözü bekliyor) | E3.7 biletleri ve E4–E7 spec'lerinin sörvey girdisi yazılırken |
| [`E3.5 Gezinme kuralı spec'i`](specs/2026-12-06-e3-5-gezinme-kurali.md) | 24 kopuk geçişin düzeltmesi, tek gezinme modülü, Sıra'da yan kap, kalıcı gezinme yürüyüşü | Uygulandı | Gezinme, kayıt kabı ya da geçiş değişirken |
| [`E3.5 kayıt (logbook)`](logbook/2026/2026-12-06-e3-5-gezinme-denetimi.md) | Gezinme denetimi: envanter, yürüyüş ölçümü, kümeler, kök nedenler, kural kararı | Append-only | E3.5'in kanıtı aranırken |
| [`E3.5 uygulama kaydı (logbook)`](logbook/2026/2026-12-06-e3-5-gezinme-uygulama.md) | Bilet 09 kabulü: yürüyüş 0 kopuk, düzeltmeler, ölçülemeyen satırların birim testleri | Append-only | E3.5'in kabul kanıtı aranırken |
| [`İş envanteri`](design/urun-temeli/isler.md) | Ürün temeli: rol × iş × cihaz × sıklık, 6 çekirdek akış, Excel'den gerçek hacim | Onaylı | Bir ekranın hangi işe hizmet ettiği sorulurken |
| [`Nesne haritası`](design/urun-temeli/nesne-haritasi.md) | Ürün temeli: 9 nesne, görevin 5 durumu, ilişkiler, rol × eylem, şemayla çelişkiler | Onaylı | Nesne, durum ya da ekranlar arası ilişki tasarlanırken |
| [`Değişmezler`](design/urun-temeli/degismezler.md) | Ürün temeli: 21 değişmez kural, 8 açılabilir karar, 4 güncellenmeli metin | Onaylı | Bir ADR ya da DESIGN.md kuralını değiştirmeden önce |
| [`Gezinme modeli`](design/urun-temeli/gezinme-modeli.md) | 6 ekran tipi, nesne başına tek kayıt, 3 gezinme kuralı, ekran envanteri, görsel kalite kapısı | Onaylı (işlev) | Ekran yerleşimi ya da gezinme değişirken |
| [`Ekran listesi`](design/urun-temeli/ekran-listesi.md) | E1–E7 ekran işleri ve Ş1–Ş3 şema paketi, sıra ve ölçütler | Onaylı | Sıradaki ekran spec'ine başlarken |
| [`Ürün temeli kaydı`](logbook/2026/2026-12-04-urun-temeli.md) | Amaçtan ekran listesine: dokuz kararın kanıtı | Append-only | Ürün temelinin dayanağı aranırken |
| [`E1 Onaylar kuyruğu kaydı`](logbook/2026/2026-12-04-e1-onaylar-kuyrugu.md) | Onaylar kuyruğu: biletler, T-5 önce/sonra, açık kalanlar | Append-only | Onaylar ya da E3 üzerinde çalışırken |
| [`Görev penceresi kaydı`](logbook/2026/2026-12-04-gorev-penceresi.md) | Görev penceresi turu: prototip, 36 durum ölçümü, kod ve görsel inceleme | Append-only | Yeni görev / görev bildir penceresine dokunurken |
| [`Görev penceresi spec’i`](superpowers/specs/2026-12-04-gorev-penceresi-spec.md) | Kişi listesinde sıra, tek Barem sorusu, hata yerleşimi, etki alanı | Onaylı | Görev penceresi değişirken |
| [`ADR-0021`](decisions/ADR-0021-gorev-penceresi-sira-ve-puan-sorusu.md) | Görev penceresinde sıra kişi listesinde, puan tek soru | Accepted; madde düzeyinde değişti (ADR-0038) | Görev atama ve puan seçimi değişirken |
| [`Linear referansı`](design/linear-referans/README.md) | Linear'dan ölçülen yazı, renk, hareket, sayfa iskeleti ve açılan katmanlar; ekran görüntüleri | Aktif | Linear'a göre tasarım kararı verirken |
| [`görünürlük matrisi`](architecture/2026-11-30-gorunurluk-matrisi.md) | Rol × uç × ekran: kim neyi görür, ihlaller ve düzeltme yönü | Aktif | API yetki veya ekran görünürlüğü değiştirilirken |
| [`rate-limit contract`](superpowers/specs/2026-07-12-rate-limit-release-contract.md) | Login/AI rate-limit kabul sözleşmesi | Aktif, bloke | Dayanıklı limiter tasarlanırken |
| [`validate-project-docs.ts`](../scripts/validate-project-docs.ts) | Belge/secret/link invariant kontrolü | Aktif | Her anlamlı dokümantasyon değişikliği kapanışında |
| [`legacy logs`](archive/legacy-logs/ARCHIVE.md) | Eski biçimli tarihsel kayıtlar | Arşiv | Eski faz kanıtı gerektiğinde |
| [`completed work`](archive/completed-work/ARCHIVE.md) | Uygulanmış specs/plans | Arşiv | Tarihsel tasarım/plan gerektiğinde |
| [`legacy plans`](archive/legacy-plans/ARCHIVE.md) | Önceki untracked güvenlik/portal planları | Arşiv | Eski plan gerekçesi gerektiğinde |
| [`legacy analysis`](archive/legacy-analysis/ARCHIVE.md) | Teknik/UI analiz ve brainstorm çıktıları | Arşiv | Eski araştırma kanıtı gerektiğinde |

## Belge yaşam döngüsü

- `status/`: Değiştirilebilir tek güncel gerçek.
- `logbook/`: Anlamlı oturum başına append-only tarihsel kayıt.
- `decisions/`: Aktif veya superseded karar kayıtları.
- `runbooks/`: Dry-run, uygulama, doğrulama, rollback ve stop koşulları olan işlemler.
- `superpowers/specs/` ve `superpowers/plans/`: Tasarım ve uygulama niyeti; durum kanıtı değildir.
- `archive/`: Geçerliliğini kaybetmiş fakat tarihsel değeri bulunan belgeler.

## Doğrulama

```powershell
bun run docs:check
```

Komut canonical dosyaları (`AGENTS.md` dahil), index kayıtları, logbook başlıkları, archive metadata, Markdown bağlantıları, ignored local secret dosyaları ve yasak tracked credential/connection kalıplarını denetler. Hata değerini değil yalnız güvenli dosya/rule bilgisini gösterir.
