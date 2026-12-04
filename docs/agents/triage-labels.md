# Bilet etiketleri

Matt Pocock skill'leri beş temel rolle konuşur. Bu tablo o rolleri bizim bilet dosyalarındaki etiket adlarına bağlar. Bizde etiket, bilet dosyasının `Status:` satırına yazılır.

| Skill'deki rol | Bizdeki etiket | Anlamı |
| --- | --- | --- |
| `needs-triage` | `needs-triage` | Fatih değerlendirmeli |
| `needs-info` | `needs-info` | Bildirenden bilgi bekleniyor |
| `ready-for-agent` | `ready-for-agent` | Tam tanımlı; bir ajan tek başına yapabilir |
| `ready-for-human` | `ready-for-human` | İnsanın yapması gerekiyor |
| `wontfix` | `wontfix` | Yapılmayacak |

Wayfinder haritalarındaki `open`, `claimed` ve `resolved` durumları ayrıca geçerlidir.

Bir skill bir rolden söz ettiğinde, örneğin "AFK etiketini uygula" dediğinde, bu tablodaki karşılığını kullan.
