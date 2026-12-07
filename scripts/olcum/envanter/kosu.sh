#!/bin/zsh
# Arayüz envanteri — tek komut: scripts/olcum/envanter/kosu.sh   (temel çizgiyi yazmak için: kosu.sh --temel)
# Önkoşul: dev sunucusu staging veritabanıyla çalışıyor (BASE, varsayılan http://localhost:3002), local-e2e-credentials.json
# repo kökünde. Yalnız GMİM; Ar.Gör (user) ve Temsilci (admin); 1440, 1280, 390 genişlik. Her koşu en çok 15 dk (perl alarm).
# Çıktı: local-artifacts/olcum/envanter/<tarih>/ (sonuc-<rol>-<w>.json → sonuc.json, tablolar.md, yan-yana.html, log/, ekran/);
# OLCUM_CIKTI başka bir klasör verir. Çıkış kodu 1 = kırmızı (sayı arttı ya da ölçüm eksik). Runbook: docs/runbooks/arayuz-envanteri.md
cd "$(dirname "$0")"
export OLCUM_CIKTI="${OLCUM_CIKTI:-$(cd ../../.. && pwd)/local-artifacts/olcum/envanter/$(date +%F)}"
mkdir -p "$OLCUM_CIKTI/log" "$OLCUM_CIKTI/ekran"
rm -f "$OLCUM_CIKTI"/ekran/*.png(N) "$OLCUM_CIKTI"/sonuc-*.json(N)
for r in user admin; do
  for w in 1440 1280 390; do
    perl -e 'alarm shift; exec @ARGV' 900 node envanter.mjs $r $w > "$OLCUM_CIKTI/log/$r-$w.log" 2>&1 || echo "uyarı: $r $w koşusu hatayla bitti (log/$r-$w.log)"
  done
done
node ozet.mjs "$@"
