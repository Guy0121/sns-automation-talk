#!/usr/bin/env python3
"""見比べページ：型ごとに 3 パターンを並べる。page.py <out.html> <動画の置き場の相対パス> [--novoice]　置き場には P01A.mp4（out/web/P01-queue-A.mp4 の写し）と P01.jpg を置く"""
import html, json, subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path[:0] = [str(HERE / "narr")]
from cast import CAST
REG = json.loads(subprocess.run(["node", "-e", "console.log(JSON.stringify(require('./registry.js')))"], cwd=HERE, capture_output=True, text=True, check=True).stdout)
ORDER = ["P01-queue", "P02-queue", "P03-queue", "P04-honne", "R10-queue", "R02-queue", "R03-queue", "R04-queue", "R05-queue", "R06-queue", "R08-queue", "R09-queue", "A05-queue"]
CSS = """:root{color-scheme:light dark;--bg:light-dark(#fff,#121314);--ink:light-dark(#141516,#f3f3f1);--sub:light-dark(#5a5d61,#a9adb2);--line:light-dark(#dcdee0,#33363a);--pick:light-dark(#c8232c,#ff5a61)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:500 16px/1.6 "Zen Kaku Gothic New","Hiragino Sans",sans-serif;overflow-x:clip;padding-bottom:110px}
header,main{max-width:1000px;margin:auto;padding:0 16px}header{padding-top:36px}h1{font-size:clamp(28px,6vw,46px);line-height:1.12;font-weight:900;margin:0 0 10px}header p{margin:0 0 6px;max-width:62ch;color:var(--sub)}
section{border-top:1px solid var(--line);margin-top:36px;padding-top:22px}h2{font-size:24px;line-height:1.3;font-weight:900;margin:0 0 14px}h2 b{margin-inline-end:.45em}
.g{display:grid;gap:14px;grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:620px){.g{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:-16px;padding-inline:16px;scroll-padding:16px}.g article{flex:0 0 72%;scroll-snap-align:start}}
article{display:flex;flex-direction:column}video{width:100%;aspect-ratio:9/16;background:#000;border-radius:10px;display:block;outline:0 solid var(--pick)}.on video{outline-width:5px}
h3 small{display:inline-block;margin-inline-start:.6em;font-size:13px;color:var(--pick)}h3{font-size:17px;line-height:1.35;font-weight:900;margin:12px 0 4px}dl{margin:0 0 12px;font-size:14px;line-height:1.55;flex:1}dt{color:var(--sub);float:left;clear:left;width:3.2em}dd{margin:0 0 4px 3.6em}
button{font:inherit;font-weight:900;min-height:44px;border-radius:8px;border:2px solid var(--line);background:none;color:inherit;cursor:pointer;padding:0 14px}button:focus-visible,video:focus-visible{outline:3px solid var(--pick);outline-offset:2px}button[aria-pressed=true]{background:var(--pick);border-color:var(--pick);color:light-dark(#fff,#121314)}
footer{position:fixed;inset:auto 0 0;background:var(--bg);border-top:1px solid var(--line)}footer div{max-width:1000px;margin:auto;padding:12px 16px;display:flex;gap:12px;align-items:center;justify-content:space-between}#s{font-size:15px}#c{flex:none;background:var(--ink);color:var(--bg);border-color:var(--ink)}#c:disabled{opacity:.35;cursor:default}"""
JS = """{const $=i=>document.getElementById(i),P=new Set;try{JSON.parse(localStorage.getItem('pick3')||'[]').forEach(x=>P.add(x))}catch{}
const V=[...document.querySelectorAll('video')];V.forEach(v=>v.addEventListener('play',()=>V.forEach(o=>o!==v&&o.pause())));
const R=()=>{document.querySelectorAll('article').forEach(a=>{const o=P.has(a.dataset.i),b=a.querySelector('button');a.classList.toggle('on',o);b.setAttribute('aria-pressed',o);b.textContent=o?'選択中':'印を付ける'});const L=[...P];$('s').textContent=L.length?'選択中：'+L.join('、'):'気に入ったものに印を付けてください';$('c').disabled=!L.length;try{localStorage.setItem('pick3',JSON.stringify(L))}catch{}};
document.querySelector('main').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=b.closest('article').dataset.i;P.has(i)?P.delete(i):P.add(i);R()});
$('c').addEventListener('click',async()=>{const t='気に入ったもの：'+[...P].join('、');try{await navigator.clipboard.writeText(t);$('c').textContent='コピーしました'}catch{$('s').textContent=t}setTimeout(()=>$('c').textContent='選んだ番号をコピー',1800)});R()}"""


def heard():
    """最後の聞き比べ（audio/review-key.json のいちばん新しい回）で、Gemini が実際に聞き取った内容と型の中の順位。説明文が、直した後の音とずれないように使う"""
    import re
    K = json.loads((HERE / "audio" / "review-key.json").read_text()); rid = sorted(K)[-1]; H, top = {}, {}
    for f, v in json.loads((HERE / "voice" / rid / "listen.json").read_text())["items"].items():
        a = json.loads(re.sub(r"^```\w*|```$", "", v["text"].strip()).strip()); n = lambda x: K[rid][f][x.split("_")[-1][0]]
        for x in a:
            if "file" in x: H[f, n(x["file"])] = x["heard"]
            if "rank" in x: top[f] = n(x["rank"][0])
    return H, top


def main(out, base, novoice):
    e = html.escape; S = []; H, top = heard(); T = {k: v for k, v in json.loads((HERE / "voice/catalog/critique.json").read_text()).items()}
    for f in ORDER:
        k = f.split("-")[0]; C = []
        for v, c in CAST[f].items():
            voice = f"<dt>声</dt><dd>{e(T[c['voice']]['timbre'])}</dd>" if not novoice else ""; star = "<small>Geminiの1位</small>" if top[f] == v else ""
            C.append(f'<article data-i="{k}-{v}"><video controls playsinline preload="none" poster="{base}/{k}.jpg" src="{base}/{k}{v}.mp4" aria-label="{k} {v}"></video><h3>{v}　{e(c["label"])}{star}</h3><dl>{voice}<dt>音</dt><dd>{e(H[f, v])}</dd></dl><button aria-pressed="false" id="b-{k}-{v}">印を付ける</button></article>')
        S.append(f'<section><h2><b>{k}</b>{e(REG[k]["name"])}</h2><div class="g">{"".join(C)}</div></section>')
    t = "映像スタイル13種の音くらべ"; intro = "13の型それぞれに、声・演技・曲・効果音を変えた3パターンがあります。音を出して見比べ、気に入ったものに印を付けてください。「音」の説明と1位は、名前を伏せてGeminiに聞かせた結果です。" + ("ナレーションはまだ入っていません。曲と効果音だけの版です。" if novoice else "")
    Path(out).write_text(f'<!DOCTYPE html>\n<html lang="ja"><head><meta charset="utf-8"><title>{t}</title>\n<meta name="claude:search" content="縦型ショート動画の映像スタイル13種を、声・曲・効果音を変えた3パターンずつ並べて見比べるページ。再生して印を付け、選んだ番号をまとめてコピーできる。動画の比較ギャラリー。">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;900&display=swap">\n<style>\n{CSS}\n</style></head><body>\n<header><h1>{t}</h1><p>{intro}</p></header>\n<main>\n' + "\n".join(S) + f'\n</main>\n<footer><div><span id="s" aria-live="polite">気に入ったものに印を付けてください</span><button id="c" disabled>選んだ番号をコピー</button></div></footer>\n<script>\n{JS}\n</script></body></html>\n', encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], "--novoice" in sys.argv)
