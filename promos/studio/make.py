#!/usr/bin/env python3
"""Studio format pipeline (owner 2026-12-16: 「一旦今までの作り方を忘れて超ハイクオリティな解説動画」). Spec of the first film: SPEC-vox-jam.md.

  python3 promos/studio/make.py setup                 GSAP + fonts into promos/studio/vendor, fonts (git-ignored)
  python3 promos/studio/make.py timing <slug>         narration -> film/timing.json (vox.py) -> film/phrases.json (align.py)
  python3 promos/studio/make.py provisional <slug>    no narration yet: estimated phrases.json (preview only; refuses to upload)
  python3 promos/studio/make.py sheet <slug> t1,t2..  still frames -> build/sheet + build/contact.png
  python3 promos/studio/make.py render <slug>         60 fps frames + events/music -> audio.py mix -> encode -> out/<slug>.mp4
  python3 promos/studio/make.py qa <slug>             1080x1920, 60 fps, -14 LUFS +-1, true peak <= -1 dBTP, not provisional

Paid generation (narration) is still only via GitHub Actions: push promos/<slug>/narration-request.json to main.
"""
import json, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PROMOS = HERE.parent


def run(cmd, capture=False):
    print("$", " ".join(str(c) for c in cmd), flush=True)
    r = subprocess.run([str(c) for c in cmd], capture_output=capture, text=True)
    if r.returncode:
        if capture:
            print(r.stdout[-3000:], r.stderr[-3000:])
        raise SystemExit(f"failed: {cmd[0]} ({r.returncode})")
    return (r.stdout + r.stderr) if capture else ""


def setup():
    run(["bash", HERE / "fetch_vendor.sh"])


def timing(slug):
    run([sys.executable, PROMOS / "vox-shorts" / "vox.py", "timing", slug])
    run([sys.executable, HERE / "align.py", slug])


def provisional(slug):
    run([sys.executable, HERE / "align.py", slug, "--provisional"])


def sheet(slug, times):
    out = run(["node", HERE / "render.cjs", slug, "sheet", times], capture=True)
    print(out.strip()[-800:])
    run([sys.executable, HERE / "contact.py", PROMOS / slug / "build" / "sheet", PROMOS / slug / "build" / "contact.png", "5"])
    if "failed" in out or re.search(r'errors \[(?!\])', out):
        raise SystemExit("page errors (see above)")


def render(slug, workers="4"):
    out = run(["node", HERE / "render.cjs", slug, "frames", workers], capture=True)
    print(out.strip()[-800:])
    if "failed" in out or "errors [" in out and "errors []" not in out:
        raise SystemExit("page errors during render (see above)")
    run([sys.executable, HERE / "audio.py", "mix", slug])
    run([sys.executable, HERE / "audio.py", "encode", slug])


def qa(slug):
    P = PROMOS / slug
    mp4 = P / "out" / f"{slug}.mp4"
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", mp4], capture=True))
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next(s for s in probe["streams"] if s["codec_type"] == "audio")
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1])
    pk = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
    prov = json.loads((P / "film" / "phrases.json").read_text())["provisional"]
    res = {"file": str(mp4.relative_to(PROMOS.parent)), "width": v["width"], "height": v["height"], "fps": v["r_frame_rate"], "frames": int(v.get("nb_frames", 0)),
           "duration": float(probe["format"]["duration"]), "loudness_lufs": I, "true_peak_dbfs": pk, "size_mb": round(int(probe["format"]["size"]) / 1e6, 1),
           "audio_codec": a["codec_name"], "provisional": prov}
    res["pass"] = (res["width"] == 1080 and res["height"] == 1920 and res["fps"] == "60/1" and -15 <= I <= -13 and pk <= -1.0
                   and res["size_mb"] < 95 and not prov)
    (P / "build" / "qa.json").write_text(json.dumps(res, indent=2) + "\n")
    print(json.dumps(res, ensure_ascii=False))
    if not res["pass"]:
        raise SystemExit("QA failed" + (" (provisional timing: no narration yet)" if prov else ""))


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "setup":
        setup()
    elif cmd == "sheet":
        sheet(sys.argv[2], sys.argv[3])
    else:
        {"timing": timing, "provisional": provisional, "render": render, "qa": qa}[cmd](sys.argv[2])
