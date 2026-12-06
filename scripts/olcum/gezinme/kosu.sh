#!/bin/zsh
# Gezinme yürüyüşü — tek komut: scripts/olcum/gezinme/kosu.sh   (ya da: kosu.sh G18,G19 yalnız o geçişler)
# Önkoşul: dev sunucusu staging veritabanıyla çalışıyor (varsayılan http://localhost:3002; başka adres: BASE=http://localhost:3000),
# local-e2e-credentials.json repo kökünde. Geçiş listesi gecisler.json. Runbook: docs/runbooks/gezinme-yuruyusu.md
# Yalnız GMİM, Ar.Gör (user) ve Temsilci (admin) sırayla koşar (Fatih, 2026-12-06); başka rol: ROLLER="user admin baskan". Her rol en çok 30 dk (perl alarm). Çıktı: local-artifacts/olcum/gezinme/<tarih>/
# (sonuc-<rol>.json → sonuc.json + ozet.md, log/, ekran/); OLCUM_CIKTI başka bir klasör verir.
cd "$(dirname "$0")"
export OLCUM_CIKTI="${OLCUM_CIKTI:-$(cd ../../.. && pwd)/local-artifacts/olcum/gezinme/$(date +%F)}"
mkdir -p "$OLCUM_CIKTI/log" "$OLCUM_CIKTI/ekran"
[[ -z "$1" ]] && rm -f "$OLCUM_CIKTI"/ekran/*.png(N) "$OLCUM_CIKTI"/sonuc-*.json(N)
for r in ${=ROLLER:-user admin}; do
  perl -e 'alarm shift; exec @ARGV' 1800 node walk.mjs $r $1 > "$OLCUM_CIKTI/log/$r.log" 2>&1
done
node ozet.mjs
echo "bitti: $OLCUM_CIKTI/ozet.md"
