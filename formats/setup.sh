#!/usr/bin/env bash
# 4 つの型（P01-A・P02-A・R03-A・P03-C）を作る準備。まっさらな Ubuntu/Debian で 1 回だけ。無料。何度動かしてもよい
set -euo pipefail
cd "$(dirname "$0")/.."
need=(); for p in ffmpeg fluidsynth musescore-general-soundfont-lossless; do dpkg -s "$p" >/dev/null 2>&1 || need+=("$p"); done
if [ ${#need[@]} -gt 0 ]; then S=$([ "$(id -u)" = 0 ] && echo "" || echo sudo); $S apt-get update -qq; $S apt-get install -y -qq "${need[@]}"; fi     # 楽器の音源と書き出し
python3 -m pip install -q numpy scipy pillow soundfile pyfluidsynth pedalboard pyloudnorm faster-whisper pykakasi onnxruntime tokenizers    # 音の合成と、読み間違いの検査
[ -s promos/studio/fonts/fonts.css ] && [ -s promos/studio/vendor/gsap/gsap.min.js ] || python3 promos/studio/make.py setup                  # 書体（git には入っていない）
node -e "require('playwright')" 2>/dev/null || echo "★ playwright が無い：npm install -g playwright && npx playwright install chromium（NODE_PATH=\$(npm root -g) も要ることがある）"
[ -s /usr/share/sounds/sf2/MuseScore_General_Full.sf2 ] || ls /usr/share/sounds/sf2/
python3 formats/format.py check
