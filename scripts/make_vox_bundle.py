#!/usr/bin/env python3
"""Regenerate docs/VOX_DESK_BUNDLE.md: the desk-style explainer spec plus every source file needed to reproduce it,
verbatim, in one file (for handing to another person or AI). Vendor libraries and map data are listed with their npm
versions instead of being inlined. Run after changing any listed file:  python3 scripts/make_vox_bundle.py"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = [
    ("promos/vox-shorts/engine/desk.js", "js"), ("promos/vox-shorts/engine/desk.css", "css"), ("promos/vox-shorts/engine/geo.js", "js"),
    ("promos/vox-shorts/render.cjs", "js"), ("promos/vox-shorts/vox.py", "python"), ("promos/vox-shorts/print_fx.py", "python"),
    ("promos/vox-shorts/make.py", "python"), ("promos/vox-shorts/fetch_fonts.sh", "bash"),
    ("promos/vox-shorts/template/film/index.html", "html"), ("promos/vox-shorts/template/film/scenes.js", "js"),
    ("promos/vox-shorts/template/template-image-request.json", "json"), ("promos/vox-shorts/template/template-narration-request.json", "json"),
    ("promos/vox-shorts/template/print.json", "json"),
    ("promos/vox-greenland/film2/index.html", "html"), ("promos/vox-greenland/film2/scenes.js", "js"),
    ("scripts/gemini_image_generate.py", "python"), ("scripts/cutout_chroma.py", "python"), (".github/workflows/gemini-image-generation.yml", "yaml"),
]
VENDOR = """## 付録 A: vendor（インライン化しない）

`promos/vox-shorts/vendor/` は npm から取得したまま置いている（ライセンス同梱）。作り直すとき:

```bash
mkdir -p /tmp/v && cd /tmp/v && npm init -y >/dev/null && npm install world-atlas@2.0.2 topojson-client@3.1.0 d3-geo@3.1.1 d3-array@3.2.4
cp node_modules/d3-geo/dist/d3-geo.min.js node_modules/d3-array/dist/d3-array.min.js node_modules/topojson-client/dist/topojson-client.min.js \\
   node_modules/world-atlas/countries-50m.json <repo>/promos/vox-shorts/vendor/
```

机の紙: `promos/vox-sky/generated-images/paper-bg.jpg`（Gemini 生成、9:16、768×1376）。音声生成は既存の `scripts/gemini_38_promo_narration.py` と `.github/workflows/gemini-38-promo-narration.yml` を使う。
"""


def main():
    out = ["# 机コラージュ型 解説ショート — 仕様書と全コード（自動生成）", "",
           "このファイルは `python3 scripts/make_vox_bundle.py` が生成する。手で編集しない。正本は各ファイル。", ""]
    out.append((ROOT / "docs/runbooks/vox-desk-spec.md").read_text(encoding="utf-8"))
    out += ["", "---", "", "# 全コード", ""]
    for rel, lang in FILES:
        txt = (ROOT / rel).read_text(encoding="utf-8").rstrip("\n")
        fence = "````" if "```" in txt else "```"
        out += [f"## `{rel}`", "", f"{fence}{lang}", txt, fence, ""]
    out += ["---", "", VENDOR]
    (ROOT / "docs/VOX_DESK_BUNDLE.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print("wrote docs/VOX_DESK_BUNDLE.md", sum(len((ROOT / r).read_text(encoding='utf-8')) for r, _ in FILES), "chars of code")


if __name__ == "__main__":
    main()
