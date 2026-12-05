#!/usr/bin/env bash
# Download the films' fonts (OFL, Google Fonts) into ./fonts and write fonts/fonts.css with local URLs.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p fonts/files
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"
curl -s -A "$UA" "https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@500;700;900&family=Noto+Sans+JP:wght@500;700;900&family=Caveat:wght@700&display=swap" > fonts/all.css
grep -o "https://fonts.gstatic.com[^)]*" fonts/all.css | sort -u | while read -r u; do f="fonts/files/$(echo "$u" | sed 's#https://fonts.gstatic.com/s/##; s#/#_#g')"; [ -s "$f" ] || curl -s -o "$f" "$u"; done
python3 - <<'PY'
import re
s=open('fonts/all.css').read()
s=re.sub(r'https://fonts.gstatic.com/s/([^)]*)',lambda m:'files/'+m.group(1).replace('/','_'),s)
open('fonts/fonts.css','w').write(s)
PY
echo "fonts ready: $(ls fonts/files | wc -l) files, $(du -sh fonts | cut -f1)"
