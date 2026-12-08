# Repo sahibi için: Fatih'e canlı veritabanı erişimi (tek sefer)

## Purpose

Şema değişikliklerini ve onaylı veri düzeltmelerini canlıya Fatih'in oturumu uygulasın diye Fatih'i Neon'daki canlı projeye eklemek ([ADR-0044](../decisions/ADR-0044-canli-veritabani-erisimi-ve-uygulayici-dagilimi.md)). Bu sayfa bir kez uygulanır. Parola ya da bağlantı adresi kimseye mesajla gönderilmez.

## Adımlar (Neon Console, yaklaşık 5 dakika)

1. https://console.neon.tech adresine kendi hesabınla gir.
2. Sol üstten canlı projenin bağlı olduğu **organizasyonu** seç.
3. Organizasyon ayarlarında **People** (Üyeler) bölümünü aç, **Invite** de.
4. Fatih'in İTÜ e-posta adresini yaz, rol olarak **Collaborator** seç, gönder.
5. Canlı projeyi aç → **Settings** → erişim bölümünde Fatih'e bu proje için izin ver (düzenleme yetkisi).
6. Fatih'e "ekledim" diye yaz. Başka bir şey gönderme.

Staging projesine ayrıca izin gerekmez.

## Bitince

Fatih kendi hesabında projeyi görür. İlk canlı işlemden önce Neon'da geri dönüş noktası alınır. Yanlış giderse aynı ekrandan Fatih'in erişimi kaldırılır.

## Takılırsan

Bu sayfayı kendi Claude Code'una ver ve "bu adımları Neon Console'da yapmama yardım et" de. Ekranların adı değişmiş olabilir; Neon belgesindeki "Give someone access to specific projects only" bölümü güncel yolu verir.
