# Skill haritası

Hangi iş adımında hangi skill çağrılır, ne zaman yeniden çağrılır (karar: [ADR-0052](../decisions/ADR-0052-skill-haritasi-ve-kapi.md); gerekçe: [istişare](../istisare/2026-12-10-skill-haritasi/sozlesme.md)). Biletin ve brifin "Skill sırası" satırı (AGENTS.md "Çalışma ve yayın" madde 7) bu haritadan yazılır. Katmanların sahipleri `improve-ui` skill'inin `references/katmanlar.md` tablosuyla aynıdır.

## Adım → skill

**Kapı** sütunu tasarım kapısının (`.claude/hooks/tasarim-kapisi.sh`) girdisidir: ekran dosyasına (src/ altında `.tsx` ya da `.css`, test hariç) yazmadan önce oturumda "açar" satırlarındaki skill'lerden biri çağrılmış olmalı. Kapı listeyi bu tablodan okur; listeyi değiştirmek bu sütunu değiştirmektir. Kapı yalnız *bir* ekran skill'inin çağrıldığını bilir; doğru adımın skill'ini seçmek ajanın işidir.

| Adım | Skill | Yeniden çağrılır | Kapı |
|---|---|---|---|
| Yeni terim, kavram ya da ilişki (ör. Şube) | `domain-modeling` | Her yeni terimde | — |
| Kalıp seçimi | Önce DESIGN.md "Kalıp kataloğu" okunur. Katalogda yoksa, yeni yüzey ya da yeni görünüşse `impeccable` (şart); gerçek örnek için `21st-ui-reference` | Her yeni yüzeyde | açar |
| Prototip kurulumu | `prototype`; bileşen davranışı (klavye, odak, açılır pencere) `ui-sdk`; ortak parça API'si değişirse `vercel-composition-patterns` | Her prototip turunda | — |
| Kod yazarken | `tdd` önce, sonra `.ts`/`.tsx` bileşen, sayfa, veri çekme ya da API ucunda `vercel-react-best-practices`; tasarım sistemi parçası (`src/components/design-system/`) ya da API'si `vercel-composition-patterns`; bileşen davranışı `ui-sdk`; tarayıcı özelliği, CSS, form denetimi `modern-web-guidance` | Her kod adımında | — |
| **Fatih'e ekran göstermeden önce** | `better-interface` (bütün katmanlar, tek sıralı rapor) | **Her gösterimden önce** | açar |
| Tek katman düzeltmesi | Katmanın sahibi: `better-accessibility`, `better-layout`, `better-writing`, `better-typography`, `better-colors`, `better-ui`, `better-motion` (seçim: aşağıdaki sinyal tablosu) | O katman her değiştiğinde | açar |
| Stil uyumu ("bizim tasarıma uymuyor") | `impeccable` (critique) + DESIGN.md | Uyum şüphesinde | açar |
| Hareket | `animate`, `review-animations` | Hareket eklenince ya da değişince | açar |
| Arayüz denetimi, yapay görünüm | `hallmark`, `21st-ui-review` | Ekran işi kapanmadan önce | açar |
| Bütün ekranın katman katman ölçümü (yalnız Fatih çağırır) | `improve-ui` | Fatih istediğinde | açar |
| Kod incelemesi | `code-review` (makine kapısından sonra) | Birleştirmeden önce | — |
| Karar ve terim kaydı | `domain-modeling` (sözlük, ADR) | Karar anında | — |

`improve-ui` ve `review-animations` Skill aracıyla çağrılamaz (`disable-model-invocation`); kapıyı Fatih'in `/` çağrısı açar, ajan `SKILL.md` dosyasını okuyup adımlarını izler.

## Sinyal → skill

Fatih şunu derse o katmanın sahibi çağrılır; yer belirsizse `better-interface`.

| Fatih şunu derse | Skill |
|---|---|
| "kaymış", "hizasız", "boşluk kötü", "büyük", "dar ekranda bozuluyor" | `better-layout` |
| "yazı farklı", "yazı büyük/küçük", "kalın" | `better-typography` |
| "Tab gitmiyor", "odak görünmüyor", "klavyeyle" | `better-accessibility` |
| "bu söz yanlış", "ne demek bu", "hata mesajı" | `better-writing` |
| "renk", "soluk", "okunmuyor" | `better-colors` |
| "köşe", "gölge", "iki çubuk", "ikon" | `better-ui` |
| "hareket", "zıplıyor", "yavaş açılıyor" | `better-motion` ya da `animate` |
| "bütün ekran kötü", "göze batıyor" | `better-interface` |
| "bizim tasarımımıza uymuyor" | `impeccable` (critique) |
| "bu kavram yanlış", "şube/ders/sınav" | `domain-modeling` |

## Fatih'in çağırma biçimi

`/<skill> <çalışılan şeyin GLOSSARY.md'deki adı>`, ör. `/better-layout görev penceresi`. Ad, ajanın neyi ölçeceğini söyler. Sözlükte adı olmayan şey için ekran adresi verilir (ör. `/calendar?pencere=c`).
