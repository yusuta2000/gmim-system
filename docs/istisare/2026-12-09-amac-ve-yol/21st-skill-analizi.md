# 21st.dev skill'leri: bizim işimize karşı analiz (2026-12-09)

Fatih'in önerisi: 21st.dev'deki hazır React arayüzlerini örnek seçkisi olarak kullanmak; Fatih beğendiğini seçer. Kaynaklar (okundu, 2026-12-09): `https://21st.dev/skills/manifest.json` (paket `21st-design-runtime` 1.1.1, MIT, 9 skill), dokuz `https://21st.dev/.well-known/skills/<ad>/SKILL.md`, `@21st-dev/cli` 1.18.1 kaynağı (`unpkg.com/@21st-dev/cli@1.18.1/dist/chunk-WJJKD6A2.js`), `https://21st.dev/pricing.md`.

## 1. Dokuz skill, bize uyanı

| Skill | Ne yapar | Bize | Neden |
|---|---|---|---|
| `21st-ui-reference` | Bir ekran ya da bileşen için 21st'te arar, en az 2–3 sonucun canlı önizlemesine bakar, ortak örüntüyü çıkarır; **referansın stilini değil yapısını ve davranışını alır, projenin token ve bileşenlerini kullanır**; kodu yalnız seçilen sonuç için çeker. MCP'de kullanıcıya seçtiren `search_picker` var | **Evet** | Fatih'in istediği seçki tam bu; ADR-0033 (var olanı kullan) ve DESIGN.md ile çatışmaz |
| `21st-ui-review` | `21st review <yol>` ile girişsiz, kuralcı denetim: erişilebilir ad, klavye ve odak, pencere/menü davranışı, dokunma hedefi, taşma, token dışı sabit değer, kopya bileşen, tutarsız köşe/boşluk/gölge | **Evet, yalnız denetim** | Kanıt kapısına makine denetimi ekler; `--fix` kaynak dosyayı değiştirir, yalnız onayla |
| `21st-ui-build` | Ekranı kurar; `.21st/design.json` ve `.21st/DESIGN.md` okur, yoksa `21st init --design-context` ile yazar | Hayır | İkinci bir tasarım kaynağı açar; DESIGN.md tek kaynak (ADR-0004). Linear çelişkisinin aynısını üretir |
| `21st-ui-explore` | Üç tasarım yönü üretir | Hayır | Ücretsiz planda yapay zekâ üretimi kapalı; yerine kod çekmeye (kota) düşer. Bizde seçenek `prototype` skill'iyle gerçek ekranda |
| `21st-cli-use` | Tek bileşen arar, kodunu çeker, `21st add` ile `components/ui/<slug>.tsx` yazar ve npm paketi kurar. **Projede `components.json` varsa kendiliğinden devreye girer ve "elle yazmadan önce hep 21st'te ara" der** | **Hayır** | Repoda `components.json` var: her arayüz işinde Claude ve Neon kataloğumuz yerine 21st bileşeni çekmeye yönelir; yeni bağımlılık Fatih'in kararı |
| `21st-ai`, `21st-registry`, `21st-design-sync`, `21st-video` | Yapay zekâ üretimi, kendi bileşenini yayımlama, temayı yayımlama, video | Hayır | İşimiz değil; yayımlama herkese açık |

## 2. Kota ve hesap

- Ücretsiz plan: arama ve önizleme ücretsiz; **günde 2 kod çekme** (`21st get`, `21st add`). Yapay zekâ üretimi kapalı.
- Skill kurmak kota harcamaz, giriş istemez (CLI kaynağında manifest ve dosya isteği yetkisiz).
- `ui-reference` akışında kod çekmek gerekmez: görünüşü kendi parçalarımızla kurarız. Beklenen kota kullanımı 0.
- `21st review` girişsiz. CLI `search`'ün giriş isteyip istemediği yazmıyor; MCP araçları için "kurulum ve giriş gerekmez" deniyor.
- Telemetri: yalnız giriş yapılmışsa komut adı ve sürüm gider.

## 3. Kurulum yeri

- `npx @21st-dev/cli install-skill` = `skills install --global`: `~/.claude/skills`, `~/.cursor/skills`, `~/.codex/skills` altına **dokuz skill'in hepsini** yazar. Bilgisayarın geneline; Neon'un baktığı `.agents/skills` yok.
- `skills install` (bayraksız) proje kapsamı: `./.claude/skills/<ad>/SKILL.md`; `--agent claude|cursor|codex|all`. Tek tek skill seçme bayrağı kaynakta görülmedi.
- Bizde `.claude` tamamen git dışı (`.gitignore:57`), `.agents/` yerel olarak dışlı (`.git/info/exclude:8`). Repoya girmesi ve yusuta'nın da kullanması için: iki skill'in dosyası `.claude/skills/21st-ui-reference/` ve `.claude/skills/21st-ui-review/` altında izlenir (`.gitignore`'a yalnız bu iki klasör için istisna), Neon için `.agents/skills/` altına göreli kısayol.
- Skill'ler düz markdown ve MIT; CLI'yi çalıştırmadan manifest'teki adresten indirilip özet (SHA-256) manifestle karşılaştırılabilir.

## 4. Skill'i kullanmak için araç

`ui-reference` ve `ui-review` aramayı ve denetimi `21st` CLI ya da 21st MCP ile yapar. Seçenekler:
- **CLI, `npx -y @21st-dev/cli`:** kalıcı kurulum yok, iki ajan da (Claude, Neon) kabuktan aynı yolla çağırır. Her çağrıda npm'den paket indirilir ve çalışır.
- **MCP (`21st init --client claude --write`):** Claude'un ayarına yazar; Neon için ayrı ayar gerekir.

Öneri: CLI. Yeni araç olduğu için Fatih'in kararı (AGENTS.md "Kim karar verir").

## 5. Risk

- Kurallar çatışırsa (21st skill'i "hep 21st'te ara", DESIGN.md "katalogdan al"): bu yüzden `cli-use` ve `ui-build` kurulmaz; `ui-reference`'ın kendi kuralı (proje token ve bileşenleri önce) bizimkiyle aynı yönde.
- DESIGN.md "Kalıp kataloğu"na referansın girmesi: seçilen örnek kataloğa kalıp olarak değil, "çıta örneği" olarak yazılır; kalıp ADR-0033 yoluyla girer.

## 6. Önerdiğim karar (Fatih'in)

Yalnız `21st-ui-reference` ve `21st-ui-review` repoya kurulur (dosyalar git'te, yusuta da alır; Neon'a kısayol), araç `npx -y @21st-dev/cli`; öteki yedi skill kurulmaz.
