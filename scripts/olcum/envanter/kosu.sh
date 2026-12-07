#!/bin/zsh
# Arayüz envanteri — tek komut: scripts/olcum/envanter/kosu.sh   (temel çizgiyi yazmak için: kosu.sh --temel)
# Önkoşul: dev sunucusu staging veritabanıyla çalışıyor (BASE, varsayılan http://localhost:3002), local-e2e-credentials.json
# repo kökünde. Yalnız GMİM; Ar.Gör (user) ve Temsilci (admin); 1440, 1280, 390 genişlik. Her koşu en çok 15 dk (perl alarm).
# Çıktı: local-artifacts/olcum/envanter/<tarih>/ (sonuc-<rol>-<w>.json → sonuc.json, tablolar.md, yan-yana.html, log/, ekran/);
# OLCUM_CIKTI başka bir klasör verir. Çıkış kodu 1 = kırmızı (sayı arttı ya da ölçüm eksik). Runbook: docs/runbooks/arayuz-envanteri.md
cd "$(dirname "$0")"
if [[ "$1" == "--sorvey" ]]; then
  export SORVEY=1
  export OLCUM_CIKTI="${OLCUM_CIKTI:-$(cd ../../.. && pwd)/local-artifacts/olcum/sorvey/$(date +%F-%H%M%S)}"
  OLCUM_KOSU_KIMLIGI=$(bun -e 'console.log(crypto.randomUUID())') || exit 1
  export OLCUM_KOSU_KIMLIGI
  mkdir -p "$OLCUM_CIKTI/log"
  for r in admin user; do
    for w in 1440 1280 390; do
      for tema in acik koyu; do
        kosu="$r:$w:$tema"
        [[ -n "$OLCUM_DILIMI" && "$OLCUM_DILIMI" != "$kosu" ]] && continue
        TEMA="$tema" perl -e 'alarm shift; exec @ARGV' 1800 node envanter.mjs "$r" "$w" > "$OLCUM_CIKTI/log/$r-$w-$tema.log" 2>&1 || echo "uyarı: $kosu koşusu tamamlanmadı"
      done
    done
  done
  bun sorvey-ozeti.mjs
  exit $?
fi
export OLCUM_CIKTI="${OLCUM_CIKTI:-$(cd ../../.. && pwd)/local-artifacts/olcum/envanter/$(date +%F)}"
mkdir -p "$OLCUM_CIKTI/log" "$OLCUM_CIKTI/ekran"
rm -f "$OLCUM_CIKTI"/ekran/*.png(N) "$OLCUM_CIKTI"/sonuc-*.json(N)
for r in user admin; do
  for w in 1440 1280 390; do
    perl -e 'alarm shift; exec @ARGV' 900 node envanter.mjs $r $w > "$OLCUM_CIKTI/log/$r-$w.log" 2>&1 || echo "uyarı: $r $w koşusu hatayla bitti (log/$r-$w.log)"
  done
done
node ozet.mjs "$@"
