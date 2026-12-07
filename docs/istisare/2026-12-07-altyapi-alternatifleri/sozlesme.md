# Altyapı alternatifleri (Vercel + Neon'a karşı Cloudflare ve diğerleri) — ajan sözleşmesi (ambition Adım 2)

Tarih: 2026-12-07 · Ana oturum · Tür: istişare (derinlik + menzil)

**Sonuç satırı.** Hizmet ettiği sonuç: portal hızlı, bedava ve iki gönüllünün bakabileceği kadar sade kalsın. Ölçü: Türkiye'den bir API isteğinin yanıt süresi (ms), aylık maliyet (₺/$), taşıma için gereken kod değişikliği sayısı. Bu çıktıyla verilecek karar: platformu değiştirmek mi, yoksa mevcut platformda bölge ayarını düzeltmek mi.

## 1. İstenen ve önerim

İstenen: PostgreSQL + Vercel + Neon yerine daha iyi/verimli seçenekler; Vercel ve Cloudflare'in ürün çeşitleri ve kullanımı.

Alanın en iyisinin ayrıca yapacağı: önce mevcut kurulumu **ölçmek** (hangi bölgede çalışıyor, istek ne kadar sürüyor, ne kadar ödeniyor), sonra taşıma maliyetini kod düzeyinde saymak. "Hangi platform daha iyi" sorusu ancak darboğaz bilinince cevaplanır.

Önerim: platform değil **coğrafya** sorunu var. Önce staging'de bölgeyi Frankfurt'a taşıyıp ölçmek; Cloudflare'e taşımak şu ölçekte önerilmez.

## 2. Tür

- **Derinlik:** karşılaştırmanın doğruluğu (güncel limitler, ölçülmüş süreler, kod uyumsuzlukları).
- **Menzil:** yük/rota optimizasyonundan yöntem: önce darboğazı ölç (Goldratt, kısıtlar teorisi), sonra yalnız darboğazı değiştir.
- Yükseklik uymaz: kalıcı akış kurulacak bir süreç yok, tek seferlik karar.

## 3. Çıta

- Vercel'in kendi "Choosing deployment regions" rehberi: fonksiyon veritabanının yanında, ikisi kullanıcıya yakın. (https://vercel.com/kb/guide/choosing-deployment-regions)
- Küçük iç araçlar için yaygın düzen: tek bölge, veritabanı ile hesaplama aynı veri merkezinde, ücretsiz katman. (bildiğim)
- Aştığımız yer: taşıma kararını tahminle değil, staging'de önce/sonra ölçümüyle veriyoruz.

## 4. Ekip ve gerilim

- **Ağ/performans mühendisi:** ölçüm yaptı (bkz. 5). 100 ms'lik okyanus aşımı her API isteğinde ödeniyor.
- **Platform mühendisi (Cloudflare tarafı):** Workers'ın soğuk başlaması yok, ücretsiz katman cömert; ama kod native modüllere bağlı.
- **Bakımcı (gönüllü iki kişi):** her yeni hizmet ve taşıma yeni bir arıza kaynağı; ADR-0003 hafif süreç.
- Gerilim: performans mühendisi "Cloudflare'e geç" der; bakımcı "aynı kazancı bir ayarla al" der. Ölçüm bakımcıyı haklı çıkarıyor: kazancın büyük kısmı bölgeden.
- Hasımın sorusu: "Taşıma başarısız oldu. Neden?" → Şifre doğrulama (argon2, native) Workers'ta çalışmadı; Gmail SMTP gönderimi koptu; giriş yapılamadı, mail gitmedi. Ya da: Neon'u Frankfurt'a taşırken `pg_dump` eksik alındı, puanlar kayboldu.

## 5. Ham madde, yöntem, alet

Ölçülenler (2026-12-07, bu makineden, `curl -D -`):
- Statik sayfa (`/login`, önbellekten): 145–160 ms, `x-vercel-id: fra1::…` → yalnız Frankfurt kenar sunucusu.
- API (`/api/session`, `/api/dashboard`, oturumsuz 401): 258–303 ms, `x-vercel-id: fra1::iad1::…` → istek Frankfurt'tan Washington'daki fonksiyona gidiyor. Fark ≈ 110 ms/istek.
- Neon uç noktası (`.env.local`'dan yalnız sunucu adı, sır yazdırılmadan): `us-east-1`. Staging, production ile aynı Neon projesinin dalı (CURRENT.md:13) → production da büyük olasılıkla `us-east-1`. Fonksiyon ile veritabanı yan yana (iyi); ikisi de kullanıcıdan uzak (kötü).
- `vercel.json`: bölge ayarı yok → Vercel varsayılanı `iad1`.
- Plan: Vercel Hobby (ücretsiz), Neon Free (SISTEM_DOKUMANTASYONU.md:26-28).

Kod bağımlılıkları (Cloudflare Workers'a taşıma maliyeti):
- `@node-rs/argon2` native (`src/lib/auth/password.ts`) → Workers'ta çalışmaz; WASM argon2 ücretsiz plandaki 10 ms CPU sınırını aşar → Workers Paid ($5/ay) ya da parola biçimini değiştirmek (bütün kullanıcıların hash'i).
- `nodemailer` + Gmail SMTP (`src/lib/email.ts`) → Workers'ta doğrudan çalışmaz; e-posta hizmeti değişir.
- `sharp` native (bağımlılıkta) → Workers'ta yok.
- `output: "standalone"` ve Prisma 6 → Workers'ta sürücü adaptörü (Hyperdrive veya Neon serverless) gerekir.
- Next.js 16: Cloudflare artık OpenNext yerine `vinext`'i öneriyor; vinext 1.0 ama README'de "deneysel" yazıyor.

Güncel limitler (kaynaklar):
- Neon Free: proje başına 100 CU-saat/ay, 1 GB; 5 dk boşta kalınca uyur, kapatılamaz → ilk istek yavaş (soğuk başlama, ~0,5 sn, bildiğim). https://neon.com/faqs/free-plan-limits-and-quotas · https://neon.com/pricing
- Vercel Hobby: tek fonksiyon bölgesi seçilebilir, varsayılan `iad1`; 1 M çağrı/ay; yalnız ticari olmayan kullanım. https://vercel.com/docs/functions/configuring-functions/region · https://vercel.com/docs/plans/hobby
- Cloudflare Workers Free: 10 ms CPU/istek; Paid 30 sn. Boyut sınırı 2026-09'dan beri 64 MiB sıkıştırmasız. https://developers.cloudflare.com/workers/platform/limits · https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/
- Hyperdrive ücretsiz planda, 100 bin sorgu/gün. https://developers.cloudflare.com/hyperdrive/platform/pricing
- D1 (SQLite): ücretsiz 5 M satır okuma / 100 bin yazma / gün, veritabanı başına 500 MB; Prisma adaptörü önizleme. Postgres → SQLite şema ve sorgu dönüşümü ister. https://developers.cloudflare.com/d1/platform/pricing/
- vinext: https://blog.cloudflare.com/vinext-nextjs-on-vite/ · OpenNext: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/

Seçenekler tablosu:

| Seçenek | Aylık | Kod değişikliği | Kazanç | Risk |
|---|---|---|---|---|
| A. Bugünkü (Vercel iad1 + Neon us-east-1) | 0 | 0 | — | her API isteğine +~110 ms; Neon soğuk başlama |
| B. Vercel fra1 + Neon eu-central-1 (Frankfurt) | 0 | 1 satır `vercel.json` + veri taşıma | ~110 ms/istek | veri taşıma (dump/restore), bağlantı adresi değişir |
| C. B + Neon Launch (uyumayan) | ~$5–15 | 0 | soğuk başlama biter | ücret |
| D. Cloudflare Workers (vinext/OpenNext) + Hyperdrive + Neon | 0–$5 | argon2, e-posta, sharp, Prisma adaptörü, derleme | soğuk başlama yok (hesaplama) | büyük taşıma, deneysel adaptör, iki kişinin bakımı |
| E. Cloudflare Workers + D1 | 0–$5 | D'ye ek: Postgres → SQLite | veritabanı kenarda | şema/sorgu yeniden yazımı; Prisma D1 önizleme |
| F. Tek sunucu (VPS ya da İTÜ BİDB), Caddy + Postgres | €4–5 ya da 0 | az (repo'da `Caddyfile` ve `start` betiği var) | soğuk başlama yok, gecikme en düşük | yedek, güncelleme, güvenlik sizde |

## 6. Yeni bilgi hipotezi

Tahmin: B sonrası Türkiye'den API isteği ~260 ms'den ~150–170 ms'ye iner (statik sayfayla aynı düzey). Bir sayfa açılışında 3–5 ardışık istek varsa sayfa başına 0,3–0,5 sn kazanılır. Cloudflare'e taşımak bunun üstüne ölçülebilir ek kazanç getirmez, çünkü veritabanı yine tek bölgede.

## 7. Tasarım (Fatih "yap" derse)

1. Staging için yeni Neon projesi `aws-eu-central-1`; staging verisini `pg_dump | pg_restore` ile taşı. Bitti: satır sayıları eşit (tablo başına `count(*)`).
2. Staging Vercel projesinde fonksiyon bölgesi `fra1`, `DATABASE_URL`/`DIRECT_URL` yeni adres. Bitti: `x-vercel-id` içinde `fra1::fra1`.
3. Ölç: `curl` 20 tekrar, önce/sonra medyan; oturumlu sayfa için tarayıcı ağ sekmesi. Bitti: tablo.
4. Sonuç iyiyse production için aynı adımlar repo sahibiyle (veri taşıma = Fatih + sahip kararı, bakım penceresi, `pg_dump` yedeği saklanır).

## 8. Ölçü

- Tahmin yukarıda (6). Hedef: API medyanı ≤ 170 ms, statik sayfayla fark ≤ 20 ms.
- Dış hakem: `curl` çıktısı ve `x-vercel-id` başlığı; veri taşımada tablo başına satır sayısı karşılaştırması.

## 9. Önerdiğim kararlar

- Staging'de Frankfurt denemesi yapılsın (öneri: evet; geri alınabilir, ücretsiz).
- Cloudflare'e taşıma şimdilik yapılmasın (öneri: hayır; maliyet yüksek, kazanç ölçülmedi).
- Production taşıma ve Neon ücretli plan: staging ölçümünden sonra, repo sahibiyle.

## 10. Çerçeve dışı

- `@vercel/postgres` bağımlılığı kodda kullanılmıyor görünüyor (grep boş); `sharp` ve `z-ai-web-dev-sdk` kullanımı ayrıca bakılmalı. Silme önerisi ayrı iş.
- Portal maillerinin Junk'a düşmesi (CURRENT.md:81): F seçeneği (İTÜ BİDB) ya da itu.edu.tr gönderici bunu da çözer; ayrı konu.
- Kurumsal kalıcılık (ürün vizyonu): İTÜ sunucusunda barındırma, gönüllüler ayrıldığında da sürer; BİDB ile ayrı görüşme.
- Git geçmişindeki eski Neon parolası rotasyonu (CURRENT.md:77): taşıma yapılırsa yeni proje bunu doğal olarak çözer.
