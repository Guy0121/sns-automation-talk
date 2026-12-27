#!/usr/bin/env python3
"""動画の型の道具（無料。声の依頼や投稿はしない）
  python3 formats/format.py list                    型の一覧
  python3 formats/format.py new <型> <slug>         ひな形を promos/studio/styles/works/<slug>/ に作る（型＝p01a p02a r03a p03c）
  python3 formats/format.py check                   指示書が指すファイルがあるか、ひな形の語が台本にあるかを調べる（tests でも毎回動く）"""
import ast, re, sys
from pathlib import Path
F = Path(__file__).resolve().parent; ROOT = F.parent; WORKS = ROOT / "promos" / "studio" / "styles" / "works"
KIT = {"p01a": "p01a-radio", "p02a": "p02a-paper", "r03a": "r03a-metaphor", "p03c": "p03c-night"}


def new(kind, slug):
    if not re.fullmatch(r"[a-z0-9-]{2,30}", slug): sys.exit("slug は半角の小文字・数字・ハイフンだけ")
    d = WORKS / slug
    if d.exists(): sys.exit(f"もうある（上書きしない）：{d}")
    d.mkdir()
    for p in sorted((F / KIT[kind] / "template").glob("*.*")) + [F / "PLAN-template.md"]: (d / p.name.replace("PLAN-template", "PLAN")).write_text(p.read_text(encoding="utf-8").replace("__SLUG__", slug), encoding="utf-8")
    print(f"作った：{d.relative_to(ROOT)}\n次：PLAN.md を書く → work.py の台本と events → cd promos/studio/styles && python3 work.py est {slug} && python3 work.py sheet {slug} 0,2,4,6,8,10")


def problems():
    """指示書の中の `パス` が実在するか（<…> や * を含む物は見ない）。ひな形は、events・film.js が使う語が台本にあるか"""
    bad = []
    for md in sorted(F.rglob("*.md")):
        t = re.sub(r"```.*?```", "", md.read_text(encoding="utf-8"), flags=re.S)
        for p in re.findall(r"`((?:docs|promos|formats|scripts|queue|state|logs|tests|src|\.github)/[^`\s]+)`", t):
            if not re.search(r"[<>*{}…]", p) and not (ROOT / p.split("#")[0]).exists(): bad.append(f"{md.relative_to(ROOT)}: `{p}` が無い")
        for p in re.findall(r"\]\((?!https?:|#)([^)\s]+)\)", t):
            if not (md.parent / p.split("#")[0]).exists(): bad.append(f"{md.relative_to(ROOT)}: リンク {p} が無い")
    for k, n in KIT.items():
        d = F / n / "template"; src = (d / "work.py").read_text(encoding="utf-8"); L = next(ast.literal_eval(x.value) for x in ast.parse(src).body if isinstance(x, ast.Assign) and getattr(x.targets[0], "id", "") == "LINES"); T = {l[0]: l[1] for l in L}; ast.parse((d / "score.py").read_text(encoding="utf-8"))
        for i, w in re.findall(r"kw\(['\"](\w)['\"], ?['\"]([^'\"]+)['\"]", src + (d / "film.js").read_text(encoding="utf-8")):
            if w not in T.get(i, ""): bad.append(f"{n}: 行 {i} に「{w}」が無い")
    return bad


if __name__ == "__main__":
    c, a = (sys.argv[1:2] or [""])[0], sys.argv[2:]
    if c == "list": [print(k, f"formats/{n}/", (F / n / "README.md").read_text(encoding="utf-8").splitlines()[0].lstrip("# ")) for k, n in KIT.items()]
    elif c == "new" and len(a) == 2 and a[0] in KIT: new(*a)
    elif c == "check": b = problems(); print("\n".join(b) or "OK"); sys.exit(bool(b))
    else: sys.exit(__doc__)
