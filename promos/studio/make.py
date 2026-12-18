#!/usr/bin/env python3
"""Studio format pipeline (owner 2026-12-16: 「一旦今までの作り方を忘れて超ハイクオリティな解説動画」). Spec of the first film: SPEC-vox-jam.md.

  python3 promos/studio/make.py setup                 GSAP + fonts into promos/studio/vendor, fonts (git-ignored)
  python3 promos/studio/make.py timing <slug>         narration -> film/timing.json (vox.py) -> film/phrases.json (align.py)
  python3 promos/studio/make.py provisional <slug>    no narration yet: estimated phrases.json (preview only; refuses to upload)
  python3 promos/studio/make.py sheet <slug> t1,t2..  still frames -> build/sheet + build/contact.png
  python3 promos/studio/make.py render <slug>         60 fps frames + events/music -> audio.py mix -> encode -> out/<slug>.mp4
  python3 promos/studio/make.py qa <slug>             1080x1920, 60 fps, -14 LUFS +-1, true peak <= -1 dBTP, not provisional, not a borrowed voice,
                                                      + check.py (any FAIL blocks the upload)
  (2026-12-18)
  python3 promos/studio/make.py new <slug> --style E|C|D      copy promos/studio/templates/<STYLE>/ to promos/<slug>/ (__SLUG__ replaced)
  python3 promos/studio/make.py borrow-voice <slug> --from <film> [--force]
                                                      DEMO/TEST ONLY: copy another film's narration + timing so render works without a
                                                      paid narration (narration/BORROWED.json marks it; qa refuses to pass such a film)
  python3 promos/studio/make.py check <slug> [--out DIR] [--only ...] [--fresh]   automated quality check (check.py) -> build/check.json

Paid generation (narration) is still only via GitHub Actions: push promos/<slug>/narration-request.json to main.
Neither `new` nor `borrow-voice` ever creates narration-request*.json or narration/recover.json.
"""
import json, re, shutil, subprocess, sys, time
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


SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,48}$")
NEVER = re.compile(r"^narration-request.*\.json$")          # pushing one of these to main starts paid TTS
TEXT_EXT = {".js", ".html", ".css", ".py", ".md", ".json", ".txt", ".svg", ".gitignore", ""}


def new(slug, style, templates=None):
    """copy promos/studio/templates/<STYLE>/ verbatim to promos/<slug>/, replacing __SLUG__ in text files"""
    if not SLUG_RE.match(slug):
        raise SystemExit(f"bad slug {slug!r}: lowercase letters, digits and '-' (e.g. vox-anchor)")
    root = Path(templates) if templates else HERE / "templates"
    src = root / style.upper()
    if not src.is_dir():
        have = sorted(p.name for p in root.iterdir() if p.is_dir()) if root.is_dir() else []
        raise SystemExit(f"no template {src} (have: {', '.join(have) or 'none'})")
    dst = PROMOS / slug
    if dst.exists():
        raise SystemExit(f"promos/{slug} already exists: pick another slug (new never overwrites)")
    files = []
    for f in sorted(src.rglob("*")):
        rel = f.relative_to(src)
        if f.is_dir() or {"build", "out", "__pycache__"} & set(rel.parts):
            continue
        if NEVER.match(f.name) or rel.as_posix() == "narration/recover.json":
            print("skip (paid trigger, never copied):", rel)
            continue
        files.append((f, rel))
    for f, rel in files:
        out = dst / rel
        out.parent.mkdir(parents=True, exist_ok=True)
        if f.suffix in TEXT_EXT or f.name == ".gitignore":
            try:
                out.write_text(f.read_text(encoding="utf-8").replace("__SLUG__", slug), encoding="utf-8")
                continue
            except UnicodeDecodeError:
                pass
        shutil.copy2(f, out)
    if not (dst / ".gitignore").exists():
        (dst / ".gitignore").write_text("build/\nout/\n")
    print(f"created promos/{slug} from templates/{style.upper()} ({len(files)} files)")
    print(f"next: edit promos/{slug}/film/config.js, the scene files and sound.py; preview without narration:")
    print(f"  python3 promos/studio/make.py borrow-voice {slug} --from <published film>   (demo only)  or write narration-request.json + provisional")
    print(f"  python3 promos/studio/make.py sheet {slug} 0.5,3,6,...   then   python3 promos/studio/make.py check {slug}")


BORROW = ["narration/narration.wav", "film/timing.json", "film/phrases.json", "style.json", "build/vo_tight.wav"]


def borrow_voice(slug, src, force=False):
    """demo/test only: another film's voice + timing, so render/check work without a paid narration"""
    P, F = PROMOS / slug, PROMOS / src
    if not (P / "film").is_dir():
        raise SystemExit(f"promos/{slug}/film does not exist (run make.py new first)")
    miss = [r for r in BORROW if not (F / r).exists()]
    if miss:
        raise SystemExit(f"promos/{src} lacks {', '.join(miss)} (borrow from a film that has been rendered)")
    if (P / "narration" / "narration.wav").exists() and not (P / "narration" / "BORROWED.json").exists() and not force:
        raise SystemExit(f"promos/{slug} already has its own narration; refusing to overwrite it (use --force only for a throwaway demo)")
    for r in BORROW:
        (P / r).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(F / r, P / r)
    (P / "narration" / "BORROWED.json").write_text(json.dumps({"from": src, "date": time.strftime("%Y-%m-%d"), "note": "demo/test voice: never upload (make.py qa refuses)"}, ensure_ascii=False) + "\n")
    print(f"promos/{slug}: voice + timing borrowed from {src} (D={json.loads((P / 'film' / 'phrases.json').read_text())['D']} s). Demo only: qa will refuse it.")


def check(slug, args=()):
    """check.py; returns its exit code (1 = some FAIL)"""
    print("$ check.py", slug, *args, flush=True)
    return subprocess.run([sys.executable, str(HERE / "check.py"), slug, *args]).returncode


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
    res["borrowed_voice"] = (P / "narration" / "BORROWED.json").exists()
    res["check"] = check(slug) == 0                     # check.py: any FAIL blocks the upload (details in build/check.json)
    res["pass"] = res["pass"] and res["check"] and not res["borrowed_voice"]
    (P / "build" / "qa.json").write_text(json.dumps(res, indent=2) + "\n")
    print(json.dumps(res, ensure_ascii=False))
    if not res["pass"]:
        raise SystemExit("QA failed" + (" (provisional timing: no narration yet)" if prov else "") + (" (borrowed demo voice)" if res["borrowed_voice"] else "")
                         + ("" if res["check"] else " (check.py FAIL: see the table above / build/check.json)"))


def opt(args, name, default=None):
    return args[args.index(name) + 1] if name in args and args.index(name) + 1 < len(args) else default


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help", "help"):
        raise SystemExit(__doc__)
    cmd, rest = sys.argv[1], sys.argv[2:]
    if cmd == "setup":
        setup()
    elif cmd == "sheet":
        sheet(rest[0], rest[1])
    elif cmd == "new":
        if not opt(rest, "--style"):
            raise SystemExit("usage: make.py new <slug> --style E|C|D")
        new(rest[0], opt(rest, "--style"), opt(rest, "--templates"))
    elif cmd == "borrow-voice":
        if not opt(rest, "--from"):
            raise SystemExit("usage: make.py borrow-voice <slug> --from <film>")
        borrow_voice(rest[0], opt(rest, "--from"), "--force" in rest)
    elif cmd == "check":
        sys.exit(check(rest[0], rest[1:]))
    elif cmd in ("timing", "provisional", "render", "qa"):
        {"timing": timing, "provisional": provisional, "render": render, "qa": qa}[cmd](rest[0])
    else:
        raise SystemExit(f"unknown command {cmd!r}\n" + __doc__)
