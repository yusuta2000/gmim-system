# Bilet takibi: yerel markdown

Biletler `.scratch/` altında yerel markdown dosyalarında, spec'ler git içinde `docs/specs/` altında tutulur.

`.scratch/` git dışındadır: biletler yalnız bu bilgisayarda durur. Spec'ler ve kararlar git'tedir; repo sahibi de onları görür.

## Kurallar

- **İş başına bir klasör:** `.scratch/<is-kisa-adi>/`.
- **Spec:** `docs/specs/YYYY-MM-DD-<is-kisa-adi>.md`. Biletler spec'e bu yolla bağlanır.
  - Projenin AGENTS.md kuralı gereği her spec şunları taşır: "Skill sırası", dosya sahipliği, etki alanı.
  - **Etki taraması** (ADR-0032): her spec `## Etki` bölümünde beş satırlık tabloyu taşır (ekran tipleri, kalıplar, ortak parçalar, değişen kararlar madde düzeyinde, DESIGN.md bölümleri). Biçim `docs/decisions/TEMPLATE.md`'de. `bun run docs:check` 2026-12-06'dan sonraki spec'lerde bölümü arar; bölümsüz spec düşer.
  - Ekran işinde ayrıca görsel kalite kapısı aranır: `docs/design/urun-temeli/gezinme-modeli.md` §8.
- **Bilet:** her bilet ayrı bir dosyadır, `.scratch/<is-kisa-adi>/issues/<NN>-<kisa-ad>.md`, `01`'den başlayarak numaralanır. Tek dosyada bilet listesi yazılmaz.
- **Durum:** dosyanın başındaki `Status:` satırında tutulur. Etiket adları `triage-labels.md` dosyasında.
- **Yorumlar ve konuşma geçmişi:** dosyanın sonuna, `## Comments` başlığı altına eklenir.
- **Biçim:** aşağıdaki bilet şablonu. Bileti alt ajana veren brif `brif.md` şablonuyla yazılır.

## Bilet şablonu

Her bilet işin bağlam paketini kendisi taşır: uygulayıcı kalıbı, parçaları ve "bitti" kanıtını bilette bulur, konuşmadan çıkarmaz. Başlık ve kutular `GLOSSARY.md` terimleriyle yazılır (`domain.md`).

```markdown
# NN: <ne değişir, sözlük terimiyle>

**What to build:** <kullanıcının göreceği davranış; dosya listesi değil>

Spec: `docs/specs/<tarih>-<is>.md`; ilgili bölüm ve hikâyeler.

**Kalıp:** <DESIGN.md "Kalıp kataloğu" satırı: kimlik ve kalıp adı> · parçalar: `<Parça>`, `<Parça>`; form alanı `Field`, pencere `DecisionDialog`, seçici `PropertySelect` · ortak işlevler: `<işlev (dosya)>` · Parça yetmiyorsa dur ve bilete yaz; parçaya kip ekleme (ADR-0033 madde 3). Ekran işi değilse "—". Liste ve gerekçe: `brif.md` "Parçalar ve ortak işlevler satırı" (ADR-0047).

**Kanıt:** <"bitti" demek için gösterilecek çıktılar; ekran işinde aşağıdaki kanıt kapısı listesi, eksiksiz>

**Blocked by:** <NN, NN ya da —>

**Status:** <triage-labels.md etiketi>

Skill sırası: `<skill>` (<hangi adımda>) → `<skill>` → …

- [ ] <doğrulanabilir kutu: komut ve beklenen çıktı ya da gözlem>
```

**Skill seçimi** ("Skill sırası" satırı yazılırken; [ADR-0036](../decisions/ADR-0036-react-kural-skilleri.md)):

| Biletin işi | Sıraya giren skill |
|---|---|
| Kod yazan her bilet | `tdd` önce |
| `.ts`/`.tsx` bileşen, sayfa, veri çekme ya da API ucu yazan | `vercel-react-best-practices` (yazarken, `tdd`'den sonra) |
| `src/components/design-system/` parçası yazan ya da API'sini değiştiren | `vercel-composition-patterns` |
| Klavye, odak, açılır pencere davranışı | `ui-sdk` |
| Tarayıcı özelliği, CSS, form denetimi | `modern-web-guidance` |
| Ekran görünüşü | `impeccable` (biçim) → `hallmark` (denetim) |
| Kod incelemesi | `code-review` (makine kapısından sonra) |

**Kanıt kapısı** ([ADR-0034](../decisions/ADR-0034-kanit-kapisi.md)): ekran işinde "Kanıt" bölümü bu beş satırı taşır; ekran dışı işte uygulananları.

1. `bun run test src/test/kalip-uygunlugu.test.ts` ve `bun run docs:check` çıktısı: yeşil, 0 hata.
2. Envanter karşılaştırması (`docs/runbooks/arayuz-envanteri.md`): YEŞİL; artış yalnız onu kabul eden karar kaydıyla.
3. Ekran görüntüleri 1440, 1280 ve 390 px; Ar.Gör ve Temsilci, GMİM. Envanter koşusunun `ekran/` ve `yan-yana.html` çıktısı yeter.
4. Skill listesi (`docs/runbooks/skill-kaniti.md`): biletin satırında "Eksik" boş.
5. Geçiş ekleyen ya da değiştiren işte gezinme yürüyüşü (`docs/runbooks/gezinme-yuruyusu.md`): 0 kopuk.

Bağımsız görsel inceleme ve Fatih'in gözü bu beşi geçtikten sonra gelir ve yalnız görünüşün kalitesine bakar (gezinme modeli §8).

### Örnek: E4'ün ilk ekran işi

Şablondan üretilmiş taslak. E4 spec'i yazılınca spec yolu ve hikâye numaraları ondan alınır.

```markdown
# 01: Görevler'de görev kaydı tam sayfada açılır

**What to build:** Görevler'de bir göreve basınca Peek açılmaz; görev kaydı Görevler'in menüsü altında tam sayfada açılır, başında "‹ Görevler". Geri, kapat ve Esc listeye döner; seçim ve kaydırma yerinde kalır. Kayıt içeriği bugünkü görev kaydıdır; yalnız kap değişir. Telefonda bugünkü tam sayfa davranışı aynı kalır.

Spec: `docs/specs/<tarih>-e4-gorevler.md` (yazılacak); ekran listesi E4 satırı; ADR-0029 madde 2 ve 9 (Peek istisnasının bitişi).

**Kalıp:** `tam-sayfa-kayit` (Tam sayfa kayıt; DESIGN.md "1. Liste ve kayıt"), kayıttan kayda `kayit-yigini` · parçalar: `RecordContainer mode="page"`, `RecordStackStep`, kayıt başı `BackLink` · Parça yetmiyorsa dur ve bilete yaz; parçaya kip ekleme (ADR-0033 madde 3). Manifestoda `/tasks` satırı `peek`ten `tam-sayfa-kayit`a geçer; katalogdaki Peek istisnasından Görevler çıkar.

**Kanıt:** kalıp testi ve `bun run docs:check` çıktısı (manifesto değişikliği önce kırmızı); envanter karşılaştırması, liste + kayıt masaüstü kap sayısı artmaz; 1440, 1280, 390 ekran görüntüleri (Ar.Gör, Temsilci); skill listesi, eksik yok; gezinme yürüyüşü Görevler satırları 0 kopuk.

**Blocked by:** —

**Status:** ready-for-agent

Skill sırası: `tdd` (manifesto ve ekran testi önce kırmızı) → `ui-sdk` (odak, Esc) → `better-accessibility` → `code-review` (üç eksen, makine kapısından sonra).

- [ ] Kalıp testi `/tasks` için `tam-sayfa-kayit` bekler: önce kırmızı, sonra yeşil.
- [ ] 1440 ve 1280 px'te görev kaydı tam sayfa, menüde Görevler seçili; geri, kapat ve Esc listeye döner, seçim ve kaydırma yerinde.
- [ ] DESIGN.md kataloğunda Peek istisnasının "Görevler" maddesi kalkar; manifesto ile aynı commit.
- [ ] Kanıt kapısının beş satırı bilet notunda.
```

## Bir skill "bilet takibine yayımla" dediğinde

- **Bilet:** `.scratch/<is-kisa-adi>/issues/` altına yeni bir dosya yaz; klasör yoksa oluştur.
- **Spec:** `docs/specs/` altına yaz; `.scratch/<is-kisa-adi>/spec.md` dosyasına yalnız yolunu koy.

## Bir skill "ilgili bileti getir" dediğinde

Verilen yoldaki dosyayı oku. Kullanıcı çoğu zaman yolu ya da numarayı doğrudan verir.

## Wayfinding işlemleri

`/wayfinder` kullanır. Harita bir dosyadır; her bilet için ayrı bir alt dosya vardır.

- **Harita:** `.scratch/<is>/map.md`. Bölümleri: Destination, Notes, Decisions so far, Not yet specified, Out of scope.
- **Alt bilet:** `.scratch/<is>/issues/NN-<kisa-ad>.md`, `01`'den başlayarak numaralanır, soru gövdede yazılır.
  - `Type:` satırı türü söyler: `research`, `prototype`, `grilling` ya da `task`.
  - `Status:` satırı durumu söyler: `open`, `claimed` ya da `resolved`.
- **Engel:** dosyanın başında `Blocked by: NN, NN` satırı. Bilet, listelediği bütün dosyalar `resolved` olunca açılır.
- **Ön cephe:** `.scratch/<is>/issues/` altında açık, engelsiz ve sahipsiz dosyalar. Numarası en küçük olan önce alınır.
- **Sahiplenme:** işe başlamadan önce `Status: claimed` yaz ve kaydet.
- **Kapatma:** cevabı `## Answer` başlığı altına ekle, `Status: resolved` yaz. Sonra haritanın "Decisions so far" bölümüne bir satırlık özet ve bağlantı ekle.

Örnek harita: `.scratch/urun-temeli/map.md`.
