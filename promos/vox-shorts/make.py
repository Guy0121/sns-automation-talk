#!/usr/bin/env python3
"""One entry point for desk-style explainer shorts (spec: docs/runbooks/vox-desk-spec.md). No paid call is ever made here:
image and narration generation run only in GitHub Actions when their request files land on main.

  python3 promos/vox-shorts/make.py new <slug> --title "題名"     scaffold promos/<slug>/ from the template
  python3 promos/vox-shorts/make.py check <slug>                   validate both request files (no placeholders, schema, budget estimate)
  python3 promos/vox-shorts/make.py prints <slug>                  print_fx for every entry of print.json -> build/print/
  python3 promos/vox-shorts/make.py timing <slug>                  measured timing from narration (or --provisional before it exists)
  python3 promos/vox-shorts/make.py sheet <slug> [t1,t2,...]       stills at each line end (+ outro) -> build/contact.png; fails on late/missing
  python3 promos/vox-shorts/make.py render <slug>                  frames -> score + sound design + mix -> MP4
  python3 promos/vox-shorts/make.py qa <slug>                      decode, size, fps, frames, loudness, peak, final contact sheet -> build/qa.json
  python3 promos/vox-shorts/make.py all <slug>                     prints, timing, sheet, render, qa
Options: --film DIR (default film; the greenland reference uses film2).
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROMOS = HERE.parent
ROOT = PROMOS.parent
sys.path.insert(0, str(ROOT / "scripts"))


def run(cmd, env=None, capture=False):
    print("$", " ".join(str(c) for c in cmd))
    r = subprocess.run([str(c) for c in cmd], env=env, capture_output=capture, text=True)
    if r.returncode:
        if capture:
            print(r.stdout[-2000:], r.stderr[-2000:])
        raise SystemExit(f"failed: {cmd[0]} ({r.returncode})")
    return r.stdout if capture else ""


def new(slug, title):
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,40}", slug):
        raise SystemExit("slug: lowercase letters, digits, hyphens")
    P = PROMOS / slug
    if P.exists():
        raise SystemExit(f"{P} exists")
    T = HERE / "template"
    (P / "film").mkdir(parents=True)
    shutil.copy(T / "film" / "scenes.js", P / "film" / "scenes.js")
    (P / "film" / "index.html").write_text((T / "film" / "index.html").read_text(encoding="utf-8").replace("__TITLE__", title), encoding="utf-8")
    for src, dst in (("template-image-request.json", "draft-image-request.json"), ("template-narration-request.json", "draft-narration-request.json")):
        (P / dst).write_text((T / src).read_text(encoding="utf-8").replace("__SLUG__", slug), encoding="utf-8")
    shutil.copy(T / "print.json", P / "print.json")
    shutil.copy(T / "gitignore.txt", P / ".gitignore")
    print(f"created {P}\n- write the script into draft-narration-request.json and the parts into draft-image-request.json\n"
          f"- `make.py check {slug}`, then rename the drafts to image-request.json / narration-request.json and push each to main in its own commit (owner approval required: paid)")


def check(slug):
    import gemini_image_generate as gi
    import gemini_38_promo_narration as gn
    P = PROMOS / slug
    total = 0.0
    for name, val in (("image-request", gi.validate), ("narration-request", gn.validate)):
        f = next((p for p in (P / f"{name}.json", P / f"draft-{name}.json") if p.exists()), None)
        if not f:
            raise SystemExit(f"missing {name}")
        txt = f.read_text(encoding="utf-8")
        if "__" in txt or "TODO" in txt:
            raise SystemExit(f"{f.name}: placeholders left")
        req = json.loads(txt)
        val(req) if name == "narration-request" else val(req, ROOT)
        if name == "image-request":
            total = sum(gi.PRICE_USD[req["model"]][i.get("image_size", req["image_size"])] for i in req["images"])
            print(f"{f.name}: {len(req['images'])} images, estimated USD {total:.3f}")
        else:
            sty = json.loads((P / "style.json").read_text(encoding="utf-8")) if (P / "style.json").exists() else {}
            if sty.get("hook_whisper") and "ささや" not in req["lines"][0].get("style", ""):
                raise SystemExit(f"{f.name}: style.json has hook_whisper but lines[0].style has no whisper direction (owner 2026-12-14)")
            chars = sum(len(re.sub(r"[、。？！\s]", "", ln["text"])) for ln in req["lines"])
            print(f"{f.name}: {len(req['lines'])} lines, {chars} chars, reserve {req['duration_seconds']} s (about {chars / 5.5 + len(req['lines']):.0f} s spoken)")
    print("ok")


def prints(slug):
    P = PROMOS / slug
    (P / "build" / "print").mkdir(parents=True, exist_ok=True)
    for e in json.loads((P / "print.json").read_text(encoding="utf-8")):
        run([sys.executable, HERE / "print_fx.py", e["mode"], P / e["src"], P / "build" / "print" / e["out"], *e.get("args", [])])


def provisional(slug, film):
    P = PROMOS / slug
    f = next(p for p in (P / "narration-request.json", P / "draft-narration-request.json") if p.exists())
    req = json.loads(f.read_text(encoding="utf-8"))
    t, lines = 0.35, []
    for ln in req["lines"]:
        d = max(2.0, len(re.sub(r"[、。？！\s]", "", ln["text"])) / 6.0)
        lines.append([round(t, 2), round(t + d, 2)])
        t += d + 0.5
    (P / film).mkdir(exist_ok=True)
    (P / film / "timing.json").write_text(json.dumps({"lines": lines, "D": round(t + 1.9, 2), "provisional": True}, indent=2) + "\n", encoding="utf-8")
    print("provisional timing written (layout only; render refuses it)")


def timing(slug, film, prov=False):
    P = PROMOS / slug
    if prov or not (P / "narration" / "narration.wav").exists():
        return provisional(slug, film)
    run([sys.executable, HERE / "vox.py", "timing", slug])
    if film != "film":
        print(f"note: {film}/scenes.js should read '../film/timing.json' (DESK.define timing:)")


def env_for(film):
    import os
    e = dict(os.environ)
    e["FILM"] = film
    return e


def sheet(slug, film, times=None):
    P = PROMOS / slug
    tim_path = P / film / "timing.json"
    if not tim_path.exists():
        tim_path = P / "film" / "timing.json"
    tim = json.loads(tim_path.read_text())
    ts = times or [round(l[1] - .05, 2) for l in tim["lines"]] + [round(tim["D"] - .1, 2)]
    out = run(["node", HERE / "render.cjs", slug, "sheet", ",".join(str(t) for t in ts)], env=env_for(film), capture=True)
    print(out.strip()[-600:])
    bad = re.findall(r"late (?:piece|draw|show)[^'\"]*", out)
    miss = re.search(r'"missing":\[(.*?)\]', out)
    from PIL import Image
    fs = sorted((P / "build" / "sheet").glob("t*.png"), key=lambda f: float(f.stem[1:].replace("_", ".")))
    ims = [Image.open(f).resize((270, 480)) for f in fs]
    cols = 5
    W = Image.new("RGB", (270 * cols, 480 * math.ceil(len(ims) / cols)), "white")
    for i, im in enumerate(ims):
        W.paste(im, (270 * (i % cols), 480 * (i // cols)))
    W.save(P / "build" / "contact.png")
    print("contact sheet:", P / "build" / "contact.png")
    if bad:
        raise SystemExit("late elements: " + "; ".join(bad))
    if miss and miss.group(1).strip():
        print("WARNING missing images:", miss.group(1))


def render(slug, film):
    P = PROMOS / slug
    tim = json.loads(((P / film / "timing.json") if (P / film / "timing.json").exists() else (P / "film" / "timing.json")).read_text())
    if tim.get("provisional"):
        raise SystemExit("timing is provisional: generate the narration first")
    run(["node", HERE / "render.cjs", slug, "frames", "4"], env=env_for(film))
    run([sys.executable, HERE / "vox.py", "audio", slug])
    run([sys.executable, HERE / "vox.py", "encode", slug])


def qa(slug):
    P = PROMOS / slug
    mp4 = P / "out" / f"{slug}.mp4"
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", mp4], capture=True))
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    run(["ffmpeg", "-v", "error", "-i", mp4, "-f", "null", "-"])
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1])
    pk = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
    res = {"file": str(mp4.relative_to(ROOT)), "width": v["width"], "height": v["height"], "fps": v["r_frame_rate"], "frames": int(v["nb_frames"]),
           "duration": float(probe["format"]["duration"]), "video_codec": v["codec_name"], "audio_codec": a["codec_name"], "loudness_lufs": I, "true_peak_dbfs": pk,
           "size_bytes": int(probe["format"]["size"])}
    ok = res["width"] == 1080 and res["height"] == 1920 and res["fps"] == "30/1" and -15 <= I <= -13 and pk <= -1.0
    res["pass"] = ok
    (P / "build" / "qa.json").write_text(json.dumps(res, indent=2) + "\n")
    from PIL import Image
    n = 6
    frames = []
    for k in range(n):
        t = res["duration"] * (k + .5) / n
        f = P / "build" / f"qa{k}.png"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=270:480", f])
        frames.append(Image.open(f))
    W = Image.new("RGB", (270 * n, 480), "white")
    for k, im in enumerate(frames):
        W.paste(im, (270 * k, 0))
    W.save(P / "build" / "qa_contact.png")
    print(json.dumps(res, ensure_ascii=False))
    if not ok:
        raise SystemExit("QA failed")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("cmd", choices=["new", "check", "prints", "timing", "sheet", "render", "qa", "all"])
    ap.add_argument("slug")
    ap.add_argument("times", nargs="?")
    ap.add_argument("--title", default="")
    ap.add_argument("--film", default="film")
    ap.add_argument("--provisional", action="store_true")
    a = ap.parse_args()
    if a.cmd == "new":
        new(a.slug, a.title or a.slug)
    elif a.cmd == "check":
        check(a.slug)
    elif a.cmd == "prints":
        prints(a.slug)
    elif a.cmd == "timing":
        timing(a.slug, a.film, a.provisional)
    elif a.cmd == "sheet":
        sheet(a.slug, a.film, [float(x) for x in a.times.split(",")] if a.times else None)
    elif a.cmd == "render":
        render(a.slug, a.film)
    elif a.cmd == "qa":
        qa(a.slug)
    else:
        prints(a.slug); timing(a.slug, a.film); sheet(a.slug, a.film); render(a.slug, a.film); qa(a.slug)


if __name__ == "__main__":
    main()
