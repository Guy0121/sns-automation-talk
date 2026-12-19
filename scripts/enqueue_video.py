#!/usr/bin/env python3
"""Copy a rendered Vox short into queue/ for the YouTube workflow.

  python3 scripts/enqueue_video.py <slug> --title "題名"

Reads promos/<slug>/out/<slug>.mp4, checks 1080x1920 and < 100 MB, writes
queue/<YYYY-MM-DD>-<slug>/{video.mp4,meta.json} (re-encoded with x264 crf 26 when the source is over 30 MB). It does NOT commit or push:
a committed queue item is uploaded (private by default) on the next publish run and stays in this
public repository's history, so only enqueue what the owner asked to upload.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAX_BYTES = 100 * 1000 * 1000
COMPRESS_OVER = 30 * 1000 * 1000


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                          "-of", "json", str(path)], capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    return s["width"], s["height"]


def foot_credit(slug):
    """Source line from the film's `foot` text, if the film defines one."""
    for f in sorted((ROOT / "promos" / slug).glob("film*/scenes.js")):
        m = re.search(r"foot\s*:\s*([\"'`])((?:\\.|(?!\1).)*)\1", f.read_text(encoding="utf-8"))
        if m:
            text = re.sub(r"\\(.)", r"\1", re.sub(r"<br\s*/?>", "\n", m.group(2)))
            return re.sub(r"<[^>]+>", "", text).strip()
    return ""


def build_meta(slug, title):
    credit = foot_credit(slug)
    desc = "\n".join(x for x in (credit, "画像と音声は AI で生成しています。", "#Shorts") if x)
    return {"title": title, "description": desc, "tags": ["解説", "ショート", "雑学"], "categoryId": "27",
            "language": "ja", "madeForKids": False, "syntheticMedia": True}


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--title", required=True)
    ap.add_argument("--date", help="YYYY-MM-DD (default: today, JST)")
    ap.add_argument("--slot", choices=["12:00", "17:00"], help="daily public release time (JST)")
    ap.add_argument("--privacy", choices=["private", "public"], default="private", help="written to meta.json (default private)")
    ap.add_argument("--root", default=str(ROOT), help=argparse.SUPPRESS)
    a = ap.parse_args(argv)
    root = Path(a.root)
    if not re.fullmatch(r"[A-Za-z0-9._-]+", a.slug) or not 0 < len(a.title) <= 100:
        sys.exit("ERROR: invalid slug or title (1..100 chars)")
    src = root / "promos" / a.slug / "out" / f"{a.slug}.mp4"
    if not src.is_file():
        sys.exit(f"ERROR: {src} not found (render it first: make.py render {a.slug})")
    if src.stat().st_size >= MAX_BYTES:
        sys.exit("ERROR: video must be under 100 MB")
    if probe(src) != (1080, 1920):
        sys.exit("ERROR: video must be 1080x1920")
    date = a.date or datetime.now(timezone(timedelta(hours=9))).strftime("%Y-%m-%d")
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", date):
        ap.error("expected --date YYYY-MM-DD")
    try:
        datetime.fromisoformat(date)
    except ValueError:
        ap.error("invalid date")
    meta = build_meta(a.slug, a.title)
    meta["privacy"] = a.privacy
    if a.slot:
        if a.privacy != "public":
            ap.error("--slot requires --privacy public")
        meta["publish_at"] = f"{date}T{a.slot}:00+09:00"
        for p in (root / "queue").glob("*/meta.json"):
            if json.loads(p.read_text()).get("publish_at") == meta["publish_at"]:
                sys.exit(f"ERROR: slot already taken by {p.parent.name}")
    dest = root / "queue" / f"{date}-{a.slug}"
    if dest.exists():
        sys.exit(f"ERROR: {dest} already exists")
    dest.mkdir(parents=True)
    if src.stat().st_size > COMPRESS_OVER:
        # keep the repo small: visually transparent re-encode (YouTube re-encodes anyway); audio is copied untouched
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(src), "-c:v", "libx264", "-crf", "26", "-preset", "medium",
                        "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(dest / "video.mp4")], check=True)
    else:
        shutil.copyfile(src, dest / "video.mp4")
    (dest / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Queued (not committed): {dest.relative_to(root)}")
    print("Target:", meta["privacy"], meta.get("publish_at", "on upload"))


if __name__ == "__main__":
    main()
