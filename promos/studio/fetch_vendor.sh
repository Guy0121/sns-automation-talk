#!/usr/bin/env bash
# Studio format: download GSAP (npm, "Standard no-charge" license, all plugins free since 3.13) and the films' Google Fonts (OFL)
# into ./vendor and ./fonts. Both are git-ignored; run this once per fresh checkout (like vox-shorts/fetch_fonts.sh).
set -euo pipefail
cd "$(dirname "$0")"
if [ ! -s vendor/gsap/gsap.min.js ]; then
  mkdir -p vendor/gsap tmp && (cd tmp && npm pack gsap@3.13.0 --silent >/dev/null && tar xzf gsap-3.13.0.tgz)
  for f in gsap CustomEase DrawSVGPlugin MorphSVGPlugin MotionPathPlugin SplitText Physics2DPlugin CustomBounce CustomWiggle EasePack TextPlugin ScrambleTextPlugin; do
    cp "tmp/package/dist/$f.min.js" vendor/gsap/; done
  rm -rf tmp
fi
mkdir -p fonts/files
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
FAM="family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@500;700;900&family=M+PLUS+Rounded+1c:wght@500;700;800;900&family=Noto+Sans+JP:wght@500;700;900&family=Zen+Maru+Gothic:wght@500;700;900&family=Mochiy+Pop+One&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@500;700&family=Noto+Serif+JP:wght@700;900&family=Shippori+Mincho+B1:wght@500;600&family=Reggae+One&family=Rampart+One&family=Potta+One&family=Kaisei+Decol:wght@500;700&family=Klee+One:wght@600&family=Yusei+Magic&family=DotGothic16&family=Hachi+Maru+Pop&family=RocknRoll+One&family=Train+One&family=Kiwi+Maru:wght@500&family=Zen+Antique+Soft&family=Bebas+Neue&family=Archivo+Black&family=Inter:wght@500;700;900"   # lab patterns (2026-12-16): manga, paper, hand, pixel, display
curl -s -A "$UA" "https://fonts.googleapis.com/css2?${FAM}&display=block" > fonts/all.css
grep -o "https://fonts.gstatic.com[^)]*" fonts/all.css | sort -u | while read -r u; do f="fonts/files/$(echo "$u" | sed 's#https://fonts.gstatic.com/s/##; s#/#_#g')"; [ -s "$f" ] || curl -s -o "$f" "$u"; done
python3 - <<'PY'
import re
s=open('fonts/all.css').read()
s=re.sub(r'https://fonts.gstatic.com/s/([^)]*)',lambda m:'files/'+m.group(1).replace('/','_'),s)
open('fonts/fonts.css','w').write(s)
PY
echo "studio vendor ready: $(ls vendor/gsap | wc -l) gsap files, $(ls fonts/files | wc -l) font files ($(du -sh fonts | cut -f1))"
