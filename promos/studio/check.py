#!/usr/bin/env python3
"""check.py — automated quality checker for studio films (E ミニチュア3D / C 紙のジオラマ / D マンガ), 2026-12-18.

usage: python3 promos/studio/check.py <slug> [--out DIR] [--only text,motion,loop,sync,audio,story] [--step 0.25] [--fresh]
       (also: python3 promos/studio/make.py check <slug>; make.py qa runs it and a FAIL blocks the upload)

Writes <out>/check.json (default out: promos/<slug>/build) and prints a PASS/WARN/FAIL table. Exit code 1 when any FAIL.
Every row names the time (s) and says what to change. FAIL = must fix before upload. WARN = look at it; fix if it is not intended.
--out lets you check a published film without writing into its folder (all probe files go there).
PORT (env, default 8798) is the port of the local server render.cjs starts; give each agent its own.

Checks (thresholds in TH below; calibrated 2026-12-18 on the published vox-loss (E), vox-obey (E), vox-mere (C)):
  text    Playwright scan of every visible DOM/SVG text box every 0.25 s (render.cjs scan):
          overlap of two text blocks (not hidden behind an opaque card), text outside the safe area x 60-1000 / y 220-1520,
          text cut off by its box (overflow hidden) or spilling out of its visible box, font fallback (a character drawn by a
          system font), font not loaded at a frame, caption text != narration (data-cap="<line>" on each caption page enables
          the exact check; films without markers get a heuristic coverage check). Canvas-drawn text is not checked.
          Small print (authored font-size <= 32 px: sources, tiny labels) is exempt from the safe area (WARN only).
          A problem seen at one sample only (entrance overshoot) is a WARN when large, ignored when small; >= 2 samples is a FAIL.
  motion  frame-to-frame change (build/frames, or a 20 fps low-res probe render when frames are missing or stale):
          a stretch where < 0.4 % of the picture changes within 0.1 s is "still". WARN > 0.5 s, FAIL > 1.0 s, except inside
          S.cue('freeze_ok', t0, {dur}) windows.
  loop    mean abs difference first vs last frame (0-255). WARN > 6.
  sync    build/events.json + music.json: share of SFX on the 1/16 grid (S.q), SFX per line, longest stretch of speech with no
          SFX, a music cue in every line, SFX types that no recipe renders (they fall back to a generic pop).
  audio   build/mix.wav (+ out/<slug>.mp4): loudness -15..-13 LUFS, true peak <= -1 dBTP, clipping, unintended silence
          (S.cue('silence_ok', t0, {dur}) exempts), voice-to-music margin during speech, SFX louder than the voice.
          Stems (voice / music as mixed / SFX bus) are rebuilt in-process from audio.py (nothing is written to the film).
  story   8 narration lines, line 1 <= 40 characters, <= 3 distinct numbers, a 「答えは」 line, whisper hook, 35-58 s length.
"""
import argparse, contextlib, io, json, math, os, re, subprocess, sys, time, unicodedata
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
PROMOS = HERE.parent
SAFE = (60, 220, 1000, 1520)          # x0, y0, x1, y1 of the area YouTube Shorts UI never covers
TH = {
    # text
    "safe_tol_px": 2, "safe_fail_px": 8, "single_sample_warn_px": 40, "small_print_px": 32,
    "overlap_min_frac": 0.12, "caption_missing_fail": 2, "caption_extra_fail": 2, "caption_heuristic_match": 0.7,
    # motion (lag 0.1 s, 135x240 grey, pixel counts as changed when |diff| > 10/255)
    "motion_lag_s": 0.1, "motion_px": 10, "motion_still_frac": 0.004, "still_warn_s": 0.5, "still_fail_s": 1.0,
    # loop
    "loop_warn": 6.0,
    # sync
    "grid_tol_s": 0.006, "grid_warn_frac": 0.45, "sfx_per_line_warn": 12, "sfx_gap_warn_s": 2.0, "sfx_gap_fail_s": 3.5,
    # audio
    "lufs": (-15.0, -13.0), "true_peak_max": -1.0, "silence_db": -50.0, "voice_margin_warn_db": 6.0, "voice_margin_fail_db": 3.0,
    "sfx_over_voice_db": 3.0, "sfx_over_voice_min_s": 0.15,
    # story
    "lines": 8, "line1_max_chars": 40, "max_numbers": 3, "duration": (35.0, 58.0),
}


# ------------------------------------------------------------------ report
class Report:
    def __init__(self, slug):
        self.slug, self.items, self.metrics, self.ran = slug, [], {}, []

    def add(self, check, level, code, msg, fix="", t0=None, t1=None):
        self.items.append({"check": check, "level": level, "code": code, "t0": None if t0 is None else round(t0, 2),
                           "t1": None if t1 is None else round(t1, 2), "msg": msg, "fix": fix})

    def status(self, check=None):
        lv = [i["level"] for i in self.items if check is None or i["check"] == check]
        return "FAIL" if "FAIL" in lv else "WARN" if "WARN" in lv else "PASS"

    def table(self):
        out = [f"check.py {self.slug}: {self.status()}", ""]
        for c in self.ran:
            out.append(f"  {c:<7} {self.status(c)}")
        rows = sorted(self.items, key=lambda i: (i["level"] != "FAIL", i["check"], i["t0"] if i["t0"] is not None else -1))
        if rows:
            out.append("")
            out.append(f"  {'check':<7} {'level':<5} {'time':<13} what -> fix")
        shown = {}
        for i in rows:
            k = (i["check"], i["code"], i["level"])
            shown[k] = shown.get(k, 0) + 1
            if shown[k] == 7:
                n = sum(1 for j in rows if (j["check"], j["code"], j["level"]) == k) - 6
                out.append(f"  {i['check']:<7} {i['level']:<5} {'':<13} (+{n} more '{i['code']}' rows in check.json)")
            if shown[k] > 6:
                continue
            tm = "" if i["t0"] is None else (f"{i['t0']:.2f}" if i["t1"] in (None, i["t0"]) else f"{i['t0']:.2f}-{i['t1']:.2f}")
            out.append(f"  {i['check']:<7} {i['level']:<5} {tm:<13} {i['msg']}" + (f" -> {i['fix']}" if i["fix"] else ""))
        return "\n".join(out)


def runs(idx):
    """consecutive integer runs -> [(first, last)]"""
    out = []
    for i in sorted(set(idx)):
        if out and i == out[-1][1] + 1:
            out[-1][1] = i
        else:
            out.append([i, i])
    return [tuple(r) for r in out]


def newest(paths):
    m = 0.0
    for p in paths:
        p = Path(p)
        if p.is_dir():
            for q in p.rglob("*"):
                if q.is_file() and "build" not in q.parts:
                    m = max(m, q.stat().st_mtime)
        elif p.exists():
            m = max(m, p.stat().st_mtime)
    return m


def film_deps(P):
    html = (P / "film" / "index.html").read_text(encoding="utf-8")
    deps = [P / "film"]
    for ref in re.findall(r'(?:src|href)="([^"]+)"', html):
        q = (P / "film" / ref.split("?")[0]).resolve()
        if not ref.startswith(("http:", "https:", "//")) and not {"vendor", "fonts"} & set(q.parts):
            deps.append(q)
    return deps


def node(slug, mode, arg, env):
    e = dict(os.environ, **{k: str(v) for k, v in env.items()})
    e.setdefault("PORT", os.environ.get("PORT", "8798"))
    r = subprocess.run(["node", str(HERE / "render.cjs"), slug, mode] + ([str(arg)] if arg is not None else []), env=e, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"render.cjs {mode} failed: {(r.stderr or r.stdout)[-1500:]}")
    return r.stdout


# ------------------------------------------------------------------ text normalisation (captions vs narration, numbers)
KD = {"〇": 0, "零": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
KU = {"十": 10, "百": 100, "千": 1000}
KB = {"万": 10 ** 4, "億": 10 ** 8}
DROP = set("~〜→←↑↓⇒・…‥")


def kanji_num(s):
    total, sect, num = 0, 0, None
    for ch in s:
        if ch.isdigit():
            num = int(ch) if num is None else num * 10 + int(ch)
        elif ch in KD:
            num = KD[ch] if num is None else num * 10 + KD[ch]
        elif ch in KU:
            sect += (1 if num is None else num) * KU[ch]
            num = None
        elif ch in KB:
            sect += num or 0
            total += (sect or 1) * KB[ch]
            sect, num = 0, None
    return total + sect + (num or 0)


def norm(s):
    """compare form: NFKC, kanji numerals -> digits, 'n/m' -> 'm分のn', パーセント -> %, no punctuation / spaces"""
    s = unicodedata.normalize("NFKC", s)
    s = re.sub(r"(?<=\d),(?=\d{3})", "", s)
    s = s.replace("パーセント", "%")
    s = re.sub(r"(\d+)/(\d+)", lambda m: f"{m.group(2)}分の{m.group(1)}", s)
    s = re.sub(r"[0-9〇零一二三四五六七八九十百千万億]+", lambda m: str(kanji_num(m.group(0))) if re.search(r"[〇零一二三四五六七八九十百千万億]", m.group(0)) else m.group(0), s)
    return "".join(ch for ch in s.lower() if ch not in DROP and not unicodedata.category(ch)[0] in "PZC")


NUM_IDIOMS = ["一番", "一緒", "一度", "一つ", "一人", "一方", "一部", "一瞬", "一気", "一生", "一言", "一歩", "一体", "一見", "一旦", "一応",
              "一切", "一般", "一致", "一定", "一斉", "一面", "一層", "一向", "第一", "一心", "一途", "一目", "同一", "唯一", "統一", "万が一",
              "十分", "一日中", "一人ひとり", "二人", "一回", "何十", "何百", "何千", "何万", "千差万別", "百聞", "一石二鳥", "二度と"]


def numbers_in(text):
    for w in sorted(NUM_IDIOMS, key=len, reverse=True):
        text = text.replace(w, "◇")
    n = norm(text)
    return re.findall(r"\d+(?:\.\d+)?(?:[ァ-ヴー]+|[^\d◇])?", n)


# ------------------------------------------------------------------ context
class Ctx:
    def __init__(self, slug, out, step, fresh):
        self.slug, self.P = slug, PROMOS / slug
        if not (self.P / "film" / "index.html").exists():
            raise SystemExit(f"no film: promos/{slug}/film/index.html")
        self.B = self.P / "build"
        self.out = Path(out).resolve() if out else self.B
        self.out.mkdir(parents=True, exist_ok=True)
        self.readonly = self.out != self.B.resolve()
        self.step, self.fresh = step, fresh
        if not (self.P / "film" / "phrases.json").exists():
            raise SystemExit(f"promos/{slug}/film/phrases.json missing: run make.py timing {slug} (narration arrived), make.py provisional {slug} "
                             f"(narration-request.json written, preview only) or make.py borrow-voice {slug} --from <film> (demo only)")
        self.ph = json.loads((self.P / "film" / "phrases.json").read_text(encoding="utf-8"))
        self.L, self.D = self.ph["lines"], float(self.ph["D"])
        self.code_mtime = newest(film_deps(self.P))     # film/ + every local script/style its index.html loads (shared engine files too)
        self._music = None

    def line_at(self, t):
        for i in range(len(self.L) - 1, -1, -1):
            if t >= self.L[i]["t0"] - 0.35:
                return i
        return 0

    def speech(self):
        return [(l["t0"], l["t1"]) for l in self.L]

    def events_music(self, R):
        """(events, music, source) — build/ when fresh, else the probe render's, else a fresh export into --out"""
        if self._music is not None:
            return self._music
        cand = [self.B, self.out / "probe", self.out] if self.readonly else [self.B]     # own film: keep build/ fresh (audio.py reads build/)
        for d in cand:
            e, m = d / "events.json", d / "music.json"
            if e.exists() and m.exists() and e.stat().st_mtime >= self.code_mtime - 1 and json.loads(m.read_text()).get("D") == self.D:
                self._music = (json.loads(e.read_text()), json.loads(m.read_text()), d)
                return self._music
        node(self.slug, "export", None, {"BUILD_DIR": self.out})
        self._music = (json.loads((self.out / "events.json").read_text()), json.loads((self.out / "music.json").read_text()), self.out)
        return self._music

    def windows(self, name, music):
        return [(c["t"], c["t"] + float(c.get("dur", 0.5))) for c in music.get("cues", []) if c["name"] == name]


# ------------------------------------------------------------------ a. text layout
def check_text(C, R):
    scan = C.out / "scan.json"
    if C.fresh or not scan.exists() or scan.stat().st_mtime < max(C.code_mtime, (HERE / "render.cjs").stat().st_mtime) or json.loads(scan.read_text()).get("step") != C.step:
        t = time.time()
        node(C.slug, "scan", C.step, {"BUILD_DIR": C.out})
        print(f"  text: scanned in {time.time() - t:.0f} s", flush=True)
    S = json.loads(scan.read_text())
    samples, step = S["samples"], S["step"]
    if S.get("errors"):
        R.add("text", "WARN", "page_errors", f"page errors/warnings during the scan: {S['errors'][:3]}", "open the film page and fix the console errors")
    m = {"samples": len(samples), "caption_markers": S.get("hasCapMarkers", False)}

    # -- safe area, per block per sample
    viol = {}
    for k, s in enumerate(samples):
        for b in s["blocks"]:
            nodes = [n for n in b["nodes"] if n["op"] >= 0.35]
            if not nodes:
                continue
            rs = [r for n in nodes for r in n["rects"]]
            x0, y0 = min(r[0] for r in rs), min(r[1] for r in rs)
            x1, y1 = max(r[0] + r[2] for r in rs), max(r[1] + r[3] for r in rs)
            small = max(n["fs"] for n in nodes) <= TH["small_print_px"]
            ex = max(SAFE[0] - x0, x1 - SAFE[2], SAFE[1] - y0, y1 - SAFE[3])
            if ex > TH["safe_tol_px"]:
                key = (b["id"], b["full"])
                viol.setdefault(key, {})[k] = (ex, (x0, y0, x1, y1), small, "".join(n["text"] for n in sorted(nodes, key=lambda n: n["i"])))
    m["safe_area_blocks"] = len(viol)
    for (bid, full), ks in viol.items():
        for a, b in runs(ks):
            ex = max(ks[k][0] for k in range(a, b + 1))
            box, small, txt = ks[a][1], ks[a][2], ks[a][3]
            side = "left" if box[0] < SAFE[0] - 2 else "right" if box[2] > SAFE[2] + 2 else "top" if box[1] < SAFE[1] - 2 else "bottom"
            single = a == b
            if small:
                level = "WARN" if (not single or ex > TH["single_sample_warn_px"]) else None
            elif single:
                level = "WARN" if ex > TH["single_sample_warn_px"] else None
            else:
                level = "FAIL" if ex > TH["safe_fail_px"] else "WARN"
            if level:
                R.add("text", level, "safe_area", f"text 「{txt[:24]}」 is {ex:.0f}px outside the safe area on the {side} (box x{box[0]}-{box[2]} y{box[1]}-{box[3]})" + (" for one sample (entrance/exit overshoot)" if single else ""),
                      "keep text inside x 60-1000, y 220-1520: move it (y / x / dx / dy), shrink it, or wrap the line" + ("; small print is allowed outside only as a WARN" if small else ""),
                      samples[a]["t"], samples[b]["t"])

    # -- overlaps (not covered, not identical shadow copies)
    ovs, hid = {}, {}
    for k, s in enumerate(samples):
        capid = {b["id"]: b["cap"] for b in s["blocks"]}
        for o in s["overlaps"]:
            if norm(o["ta"]) == norm(o["tb"]):
                continue                     # identical copies = extrusion / shadow layers of one word
            if o["covered"]:
                low = o["b"] if o.get("top") == o["a"] else o["a"] if o.get("top") == o["b"] else None
                if low is not None and capid.get(low) is not None:      # something opaque sits on top of a caption
                    hid.setdefault((o["a"], o["b"]), {})[k] = dict(o, cap=(o["tb"] if low == o["b"] else o["ta"]), over=(o["ta"] if low == o["b"] else o["tb"]))
                continue
            ovs.setdefault((min(o["a"], o["b"]), max(o["a"], o["b"])), {})[k] = o
    for k, s in enumerate(samples):                       # direct test: points of each caption's text whose top element is opaque, not the caption
        full = {b["id"]: b["full"] for b in s["blocks"]}
        for h in s.get("capHidden", []):
            hid.setdefault(("cap", h["id"]), {})[k] = {"cap": full.get(h["id"], "")[:20], "over": h["by"], "x": "?", "y": "?", "share": f"{h['hidden']}/{h['points']}"}
    for key, ks in hid.items():
        for a, b in runs(ks):
            o = ks[a]
            where = f"{o['share']} probe points" if "share" in o else f"x{o['x']} y{o['y']}"
            R.add("text", "WARN" if a == b else "FAIL", "caption_hidden", f"caption 「{o['cap']}」 is covered by {o['over']} (an opaque box) at {where}" + (" for one sample" if a == b else ""),
                  "move that element away from the caption band or hide it while the caption is up", samples[a]["t"], samples[b]["t"])
    m["overlap_pairs"] = len(ovs)
    for key, ks in ovs.items():
        for a, b in runs(ks):
            o = ks[a]
            R.add("text", "WARN" if a == b else "FAIL", "overlap",
                  f"text 「{o['ta']}」 overlaps text 「{o['tb']}」 at x{o['x']} y{o['y']} ({o['frac'] * 100:.0f}% of the smaller box)" + (" for one sample" if a == b else ""),
                  "move one of them (a tag's dy / the caption's y), or hide the tag while that caption page is up", samples[a]["t"], samples[b]["t"])

    # -- clipping / spilling
    cl = {}
    for k, s in enumerate(samples):
        for c in s["clips"]:
            cl.setdefault((c["id"], c["hidden"], c["text"]), {})[k] = c
    for (bid, hidden, txt), ks in cl.items():
        for a, b in runs(ks):
            c = ks[a]
            if hidden:
                level = "WARN" if a == b else "FAIL"
                msg = f"text 「{txt}」 is cut off by its box (overflow hidden, {max(c['dx'], c['dy'])}px don't fit)"
                fix = "make the box wider / the font smaller, or let it fit with transform: scale()"
            else:
                if a == b:
                    continue
                level, msg = "WARN", f"text 「{txt}」 spills {c['dx']}px out of its visible box (background/border)"
                fix = "widen the box (or drop its fixed width) so the background covers the text"
            R.add("text", level, "clip", msg + (" for one sample" if a == b else ""), fix, samples[a]["t"], samples[b]["t"])

    # -- fonts
    for f in S.get("fonts", []):
        if f["fallback"]:
            R.add("text", "FAIL", "font_fallback", f"font {f['font']}: characters 「{f['fallback'][:40]}」 are drawn by a system font (not in the web font)",
                  "use a font that has these characters (Zen Maru Gothic / M PLUS Rounded 1c / Noto Sans JP cover kana+kanji), or replace the symbol")
    unl = {}
    for s in samples:
        for u in s["unloaded"]:
            unl.setdefault((u["font"], u["text"]), []).append(s["t"])
    for (font, txt), ts in list(unl.items())[:12]:
        R.add("text", "WARN", "font_not_loaded", f"font {font} was not loaded yet for 「{txt[:20]}」 (frames fall back while it loads)",
              "add those characters to the film's extra glyphs (config.js glyphs / GLYPHS) so they are preloaded before frame 0", ts[0], ts[-1])
    m["fonts"] = [{"font": f["font"], "chars": f["chars"], "fallback": f["fallback"]} for f in S.get("fonts", [])]

    # -- captions vs narration
    blocks = {}
    for s in samples:
        for b in s["blocks"]:
            key = (b["id"], b["full"])
            e = blocks.setdefault(key, {"cap": b["cap"], "first": s["t"], "last": s["t"], "chars": {}, "y": None})
            e["last"] = s["t"]
            for n in b["nodes"]:
                if n["op"] >= 0.3:
                    e["chars"][n["i"]] = n["text"]
                    if e["y"] is None:
                        e["y"] = n["rects"][0][1]
    marked = S.get("hasCapMarkers", False)
    cov = []
    for i, ln in enumerate(C.L):
        N = norm(ln["text"])
        lo = ln["t0"] - 0.35 if i else -1
        hi = C.L[i + 1]["t0"] - 0.35 if i + 1 < len(C.L) else C.D + 1
        caps = []
        for (bid, full), e in blocks.items():
            txt = norm(full)              # the page's whole text (a char shown for < 0.25 s can fall between samples)
            if not txt or not e["chars"]:
                continue
            if marked:
                if e["cap"] is None or not str(e["cap"]).strip().lstrip("-").isdigit() or int(e["cap"]) != i:
                    continue
            else:
                if not (lo <= e["first"] < hi) or len(txt) < 2:
                    continue
                matched = sum(bl.size for bl in SequenceMatcher(None, N, txt, autojunk=False).get_matching_blocks())
                if matched / len(txt) < TH["caption_heuristic_match"]:
                    continue
            caps.append((e["first"], e["y"] or 0, txt))
        caps.sort()
        covered = [False] * len(N)
        extra = []
        for _, _, txt in caps:
            sm = SequenceMatcher(None, N, txt, autojunk=False)
            got = [False] * len(txt)
            for bl in sm.get_matching_blocks():
                if bl.size >= 2 or (bl.size == 1 and len(txt) <= 2):
                    for k in range(bl.size):
                        covered[bl.a + k] = True
                        got[bl.b + k] = True
            extra += ["".join(txt[a:b + 1]) for a, b in runs([k for k, g in enumerate(got) if not g])]
        missing = ["".join(N[a:b + 1]) for a, b in runs([k for k, c in enumerate(covered) if not c])]
        cov.append({"line": i + 1, "captions": len(caps), "missing": missing, "extra": extra if marked else []})
        if not caps:
            R.add("text", "FAIL", "caption_missing", f"line {i + 1}: no caption found for 「{ln['text'][:30]}」" + ("" if marked else " (heuristic: no text block matched the narration)"),
                  "every line needs captions; mark each caption page element with data-cap=\"<line index, 0-based>\"", ln["t0"], ln["t1"])
            continue
        big = [x for x in missing if len(x) >= TH["caption_missing_fail"]]
        if big:
            R.add("text", "FAIL", "caption_text", f"line {i + 1}: narration words not shown in the captions: 「{'」「'.join(big[:4])}」",
                  "the captions must show every spoken word (config.js caption pages for this line); only punctuation and kanji<->digit numbers may differ", ln["t0"], ln["t1"])
        elif missing:
            R.add("text", "WARN", "caption_text", f"line {i + 1}: single characters missing from the captions: 「{'」「'.join(missing[:6])}」",
                  "check the caption pages for this line against the narration text", ln["t0"], ln["t1"])
        if marked:
            bx = [x for x in extra if len(x) >= TH["caption_extra_fail"]]
            if bx:
                R.add("text", "FAIL", "caption_text", f"line {i + 1}: captions show text that is not spoken: 「{'」「'.join(bx[:4])}」",
                      "captions repeat the narration exactly (put paraphrases in a tag, not in the caption)", ln["t0"], ln["t1"])
    if not marked:
        R.add("text", "WARN", "caption_markers", "no caption element has data-cap, so captions were found by a heuristic (missing words only, extra words not checked)",
              "the shared engines put data-cap=\"<line>\" on every caption page; add it if you wrote your own captions")
    m["captions"] = cov
    R.metrics["text"] = m


# ------------------------------------------------------------------ b. motion + c. loop
def _load_grey(f):
    from PIL import Image
    im = Image.open(f)
    im.draft("L", (135, 240))
    im = im.convert("L")
    if im.size != (135, 240):
        im = im.resize((135, 240))
    return np.asarray(im, np.uint8)


def frames(C, R):
    """(list of frame files, fps, source) — build/frames when they match the current film, else a low-res probe render"""
    fj, fd = C.B / "frames.json", C.B / "frames"
    reason = None
    if fj.exists() and fd.is_dir():
        info = json.loads(fj.read_text())
        files = sorted(fd.glob("f*.jpg"))
        if abs(info["D"] - C.D) > 0.02 or len(files) < info["N"] - 1:
            reason = f"build/frames is for D={info['D']} ({len(files)} frames), the film is D={C.D}"
        elif fj.stat().st_mtime < C.code_mtime - 1:
            reason = "build/frames is older than the film code (film/)"
        else:
            return files, info["fps"], "build/frames"
    else:
        reason = "no build/frames yet"
    pd = C.out / "probe"
    pj = pd / "frames.json"
    if C.fresh or not pj.exists() or pj.stat().st_mtime < C.code_mtime or abs(json.loads(pj.read_text())["D"] - C.D) > 0.02:
        t = time.time()
        node(C.slug, "frames", 4, {"BUILD_DIR": pd, "FPS": 20, "SCALE": 0.25})
        print(f"  motion: probe render (20 fps, 270x480) in {time.time() - t:.0f} s", flush=True)
    info = json.loads(pj.read_text())
    if reason != "no build/frames yet":
        R.add("motion", "WARN", "stale_frames", reason + "; motion/loop were measured on a fresh low-res probe render",
              "re-run make.py render <slug> before upload so the mp4 matches the code")
    return sorted((pd / "frames").glob("f*.jpg")), info["fps"], "probe 20 fps"


def still_stretches(A, fps, freeze=()):
    """A: frames (n, h, w) grey. -> (change per frame, [(t0, t1, dur, dur outside freeze_ok windows)]).
    change[f] = share of pixels that differ by > motion_px between frame f and f + 0.1 s; a frame is still when change < motion_still_frac."""
    lag = max(1, round(TH["motion_lag_s"] * fps))
    A = A.astype(np.int16)
    ch = np.array([(np.abs(A[f + lag] - A[f]) > TH["motion_px"]).mean() for f in range(len(A) - lag)])
    out = []
    for a, b in runs(np.nonzero(ch < TH["motion_still_frac"])[0].tolist()):
        t0, t1 = a / fps, (b + lag) / fps
        exempt = sum(max(0.0, min(t1, w1) - max(t0, w0)) for w0, w1 in freeze)
        out.append((t0, t1, t1 - t0, t1 - t0 - exempt))
    return ch, out


def check_motion_loop(C, R, do_motion, do_loop):
    files, fps, src = frames(C, R)
    if do_loop and files:
        from PIL import Image
        a = np.asarray(Image.open(files[0]).convert("RGB"), np.float32)
        b = np.asarray(Image.open(files[-1]).convert("RGB"), np.float32)
        d = float(np.abs(a - b).mean())
        R.metrics["loop"] = {"first_last_mean_abs_diff": round(d, 2), "source": src}
        if d > TH["loop_warn"]:
            R.add("loop", "WARN", "loop", f"first and last frame differ by {d:.1f}/255 on average (loop seam visible)",
                  "end on the opening picture: return the camera to its start pose and hide/settle every element by D (periods that divide D)", C.D, C.D)
    if not do_motion:
        return
    from multiprocessing import Pool
    t = time.time()
    with Pool(4) as p:
        A = np.stack(p.map(_load_grey, [str(f) for f in files], chunksize=32))
    music = C.events_music(R)[1]
    ch, stretches = still_stretches(A, fps, C.windows("freeze_ok", music))
    longest = max([s[3] for s in stretches], default=0.0)
    win = int(0.5 * fps)
    per = [float(ch[k:k + win].mean()) for k in range(0, len(ch), win)]
    quiet = sorted(range(len(per)), key=lambda k: per[k])[:3]
    R.metrics["motion"] = {"source": src, "fps": fps, "frames": len(A), "load_s": round(time.time() - t, 1),
                           "longest_still_s": round(longest, 2), "median_change": round(float(np.median(ch)), 4),
                           "quietest_half_seconds": [{"t": round(k * 0.5, 1), "change": round(per[k], 4)} for k in quiet],
                           "per_line_median_change": [round(float(np.median(ch[int(l['t0'] * fps):max(int(l['t0'] * fps) + 1, int(l['t1'] * fps))])), 4) for l in C.L]}
    for t0, t1, dur, eff in stretches:
        if eff > TH["still_fail_s"]:
            lv = "FAIL"
        elif eff > TH["still_warn_s"]:
            lv = "WARN"
        else:
            continue
        R.add("motion", lv, "still", f"nothing meaningful moves for {eff:.2f} s (line {C.line_at(t0) + 1})" + (f" ({dur:.2f} s, of which {dur - eff:.2f} s is marked freeze_ok)" if dur - eff > 0.01 else ""),
              "add motion: camera drift/orbit, an idle loop (bob, blink, breathe), a new element or the next beat earlier; if the hold is intended, emit S.cue('freeze_ok', t0, {dur})", t0, t1)


# ------------------------------------------------------------------ d. sync
def known_sfx(C):
    """SFX names something renders: audio.py render_sfx branches + the film's sound.py SFX table (which imports the engine's)"""
    import importlib.util
    src = (HERE / "audio.py").read_text()
    body = src[src.index("def render_sfx"):]
    body = body[:body.index("\ndef ", 10)]
    names = set(re.findall(r'k == "(\w+)"', body))
    for grp in re.findall(r"k in \(([^)]*)\)", body):
        names |= set(re.findall(r'"(\w+)"', grp))
    if (C.P / "sound.py").exists():
        spec = importlib.util.spec_from_file_location("sound_known_" + C.slug.replace("-", "_"), C.P / "sound.py")
        snd = importlib.util.module_from_spec(spec)
        with contextlib.redirect_stdout(io.StringIO()):
            spec.loader.exec_module(snd)
        names |= set(getattr(snd, "SFX", {}))
    return names


def check_sync(C, R):
    events, music, src = C.events_music(R)
    q = 0.5 / 4 * (120 / music.get("bpm", 120))
    sfx = [e for e in events if e.get("type") != "room_tone"]
    on = [e for e in sfx if abs(e["t"] - round(e["t"] / q) * q) <= TH["grid_tol_s"]]
    frac = len(on) / max(1, len(sfx))
    m = {"source": str(src), "sfx": len(sfx), "on_grid_frac": round(frac, 3), "types": len({e["type"] for e in sfx})}
    if frac < TH["grid_warn_frac"]:
        R.add("sync", "WARN", "grid", f"only {frac * 100:.0f}% of the SFX sit on the 1/16 grid",
              "place hits with S.q(t) (or S.q(S.kw(line, 'word'))) so they land on the music grid; leave off-grid only what follows speech or physics")
    per = []
    for i, l in enumerate(C.L):
        a, b = l["t0"] - (0.35 if i else 1), C.L[i + 1]["t0"] - 0.35 if i + 1 < len(C.L) else C.D
        n = sum(1 for e in sfx if a <= e["t"] < b)
        per.append(n)
        if n < TH["sfx_per_line_warn"]:
            R.add("sync", "WARN", "sfx_sparse", f"line {i + 1} has only {n} SFX (published films: 20-59 per line)", "give every visual beat (appear, hit, swap, camera whip) its sound with S.sfx", l["t0"], l["t1"])
    m["sfx_per_line"] = per
    ts = sorted(e["t"] for e in sfx)
    gaps = []
    for a, b in C.speech():
        pts = [a] + [t for t in ts if a < t < b] + [b]
        g = max(((pts[k + 1] - pts[k]), pts[k]) for k in range(len(pts) - 1))
        gaps.append(g)
    g, gt = max(gaps)
    m["longest_speech_gap_s"] = round(g, 2)
    for gg, t0 in gaps:
        if gg > TH["sfx_gap_warn_s"]:
            R.add("sync", "FAIL" if gg > TH["sfx_gap_fail_s"] else "WARN", "sfx_gap", f"{gg:.1f} s of speech without any SFX",
                  "add small sounds for the motion in that stretch (ticks, pops, whooshes on S.q times)", t0, t0 + gg)
    cues = music.get("cues", [])
    missing = [i + 1 for i, l in enumerate(C.L) if not any(l["t0"] - 0.6 <= c["t"] < l["t1"] for c in cues if c["name"] not in ("freeze_ok", "silence_ok"))]
    m["cues"] = len(cues)
    for i in missing:
        R.add("sync", "WARN", "cue_missing", f"line {i} has no music cue", "emit S.cue('L<n>', L[n-1].t0) (the engine mains do) or a section cue so the score follows the story",
              C.L[i - 1]["t0"], C.L[i - 1]["t1"])
    unknown = sorted({e["type"] for e in sfx} - known_sfx(C))
    m["unknown_types"] = unknown
    if unknown:
        R.add("sync", "FAIL", "sfx_unknown", f"SFX types with no recipe (they play as a generic pop): {', '.join(unknown)}",
              "use a name from the engine's score.py / audio.py SFX table, or add a recipe to the film's sound.py SFX")
    R.metrics["sync"] = m


# ------------------------------------------------------------------ e. audio
def _stems(C, R):
    """voice, music (as mixed, ducked), sfx bus (normalised as in the mix) at 48 kHz — rebuilt in-process from audio.py"""
    import importlib.util
    cache = C.out / "check_stems.npz"
    inputs = [C.B / "events.json", C.B / "music.json", C.P / "sound.py", C.P / "film" / "timing.json", C.P / "build" / "vo_tight.wav", HERE / "audio.py", HERE / "engine"]
    if cache.exists() and not C.fresh and cache.stat().st_mtime >= newest(inputs):
        z = np.load(cache)
        return z["voice"], z["music"], z["sfx"], int(z["sr"])
    spec = importlib.util.spec_from_file_location("studio_audio_check", HERE / "audio.py")
    A = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(A)
    cap = {}
    ov, osb = A.voice, A.sfx_bus

    def voice(P, D, lines, prov):
        v, s = ov(P, D, lines, prov)
        cap["voice"] = np.asarray(v, float)
        return np.zeros_like(v), s

    def sfx_bus(events, D):
        x = osb(events, D)
        cap["sfx"] = np.asarray(x, float)
        return np.zeros_like(x)

    A.voice, A.sfx_bus = voice, sfx_bus
    A.wr = lambda path, x: cap.__setitem__(Path(path).name, np.asarray(x, float))
    A.loudnorm = lambda src, dst: {"input_i": "-", "output_i": "-", "output_tp": "-"}
    buf = io.StringIO()
    t = time.time()
    with contextlib.redirect_stdout(buf):
        A.mix(C.slug)
    print(f"  audio: stems rebuilt in {time.time() - t:.0f} s", flush=True)
    sr = A.SR
    mus = cap["premix.wav"]                                      # voice and SFX were zeroed: this is the music exactly as mixed
    snd = None
    if (C.P / "sound.py").exists():
        s2 = importlib.util.spec_from_file_location("sound_check_" + C.slug.replace("-", "_"), C.P / "sound.py")
        snd = importlib.util.module_from_spec(s2)
        s2.loader.exec_module(snd)
    mx = dict({"music": .34, "sfx": .55, "duck_db": -9}, **(getattr(snd, "MIX", {}) if snd else {}))   # mirror of audio.mix() defaults
    music = json.loads((C.B / "music.json").read_text())
    N = len(mus)
    sd = A.duck(cap["voice"], music["lines"], N, -2.5, bool(C.ph.get("provisional")))[:, None]
    sx = cap["sfx"][:N]
    sx = sx / (np.abs(sx).max() or 1) * 0.75 * mx["sfx"] * sd[:len(sx)]
    v = cap["voice"][:N]
    np.savez_compressed(cache, voice=v.astype(np.float32), music=mus.astype(np.float32), sfx=sx.astype(np.float32), sr=sr)
    return v, mus, sx, sr


def rms_db(x, sr, win):
    x = x if x.ndim == 1 else x.mean(axis=1)
    n = int(win * sr)
    k = len(x) // n
    r = np.sqrt((x[:k * n].reshape(k, n) ** 2).mean(axis=1) + 1e-12)
    return 20 * np.log10(r + 1e-9)


def loudness(path):
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])


def check_audio(C, R):
    from scipy.io import wavfile
    m = {}
    mixp, mp4 = C.B / "mix.wav", C.P / "out" / f"{C.slug}.mp4"
    music = C.events_music(R)[1]
    if not mixp.exists():
        R.add("audio", "WARN", "no_mix", "no build/mix.wav yet: loudness / silence / clipping not measured", "run make.py render <slug> (or audio.py mix after render.cjs export)")
    else:
        if mixp.stat().st_mtime < C.code_mtime - 1 or (C.P / "sound.py").exists() and mixp.stat().st_mtime < (C.P / "sound.py").stat().st_mtime - 1:
            R.add("audio", "WARN", "stale_mix", "build/mix.wav is older than the film code / sound.py", "re-run make.py render <slug> before upload")
        src = mp4 if mp4.exists() and mp4.stat().st_mtime >= mixp.stat().st_mtime - 1 else mixp
        I, tp = loudness(src)
        m.update({"loudness_source": src.name, "lufs": I, "true_peak_db": tp})
        if not TH["lufs"][0] <= I <= TH["lufs"][1]:
            R.add("audio", "FAIL", "loudness", f"{src.name}: {I} LUFS (target -15..-13)", "audio.py mix normalises to -14; if this fails, the mix was edited by hand or the encode is old: re-run make.py render")
        if tp > TH["true_peak_max"]:
            R.add("audio", "FAIL", "true_peak", f"{src.name}: true peak {tp} dBFS (max -1)", "lower the loudest SFX (GAIN in sound.py) or MIX['sfx']; re-run make.py render")
        sr, x = wavfile.read(mixp)
        x = x.astype(np.float64) / 32768
        clip = int((np.abs(x) >= 32700 / 32768).sum())
        m["clipped_samples"] = clip
        if clip:
            R.add("audio", "FAIL", "clipping", f"{clip} clipped samples in build/mix.wav", "lower GAIN of the loudest SFX / MIX levels in sound.py")
        db = rms_db(x, sr, 0.5)
        ok = C.windows("silence_ok", music)
        sil = [k for k, d in enumerate(db) if d < TH["silence_db"] and not any(w0 <= k * 0.5 + 0.25 <= w1 for w0, w1 in ok)]
        m["quietest_half_second_db"] = round(float(db.min()), 1)
        for a, b in runs(sil):
            lv = "FAIL" if b > a else "WARN"
            R.add("audio", lv, "silence", f"the mix is silent ({TH['silence_db']:.0f} dBFS or less) for {(b - a + 1) * 0.5:.1f} s",
                  "keep a bed under every second (room tone, pad tail, riser); if the silence is a deliberate stop, emit S.cue('silence_ok', t0, {dur})", a * 0.5, (b + 1) * 0.5)
    if C.ph.get("provisional"):
        R.add("audio", "WARN", "provisional", "provisional timing (no narration yet): voice margin not measured", "after the narration arrives: make.py timing <slug>, render, check")
        R.metrics["audio"] = m
        return
    if not (C.B / "events.json").exists():
        R.metrics["audio"] = m
        return
    v, mus, sx, sr = _stems(C, R)
    # 50 ms frames where the voice is actually speaking (inside a line, within 10 dB of the median speech level)
    f = 0.05
    ev, em, es = (10 ** (rms_db(x, sr, f) / 10) for x in (v, mus, sx))
    n = min(len(ev), len(em), len(es))
    ev, em, es = ev[:n], em[:n], es[:n]
    vdb = 10 * np.log10(ev + 1e-12)
    inline = np.zeros(n, bool)
    for a0, b0 in C.speech():
        inline[int(a0 / f):int(b0 / f)] = True
    vmed = float(np.median(vdb[inline & (vdb > -60)])) if (inline & (vdb > -60)).any() else -60.0
    act = inline & (vdb > vmed - 10)
    # voice-to-music margin per 0.5 s window = voice energy / music energy over the active frames of that window
    margins = []
    for w in range(0, n, 10):
        sel = act[w:w + 10]
        if sel.sum() >= 4:
            margins.append((10 * math.log10(ev[w:w + 10][sel].sum() / (em[w:w + 10][sel].sum() + 1e-12)), w // 10))
    win = 0.5
    if margins:
        vals = [x for x, _ in margins]
        m["voice_minus_music_db"] = {"min": round(min(vals), 1), "p10": round(float(np.percentile(vals, 10)), 1), "median": round(float(np.median(vals)), 1)}
        bad = {k: mg for mg, k in margins if mg < TH["voice_margin_warn_db"]}
        for a, b in runs(bad):
            worst = min(bad[k] for k in range(a, b + 1) if k in bad)
            R.add("audio", "FAIL" if worst < TH["voice_margin_fail_db"] else "WARN", "voice_margin",
                  f"music is only {worst:.1f} dB under the voice (line {C.line_at(a * win) + 1}; published films: median 14-20 dB)",
                  "thin the arrangement there (fewer layers / lower energy section) or lower MIX['music'] / deepen MIX['duck_db'] in sound.py", a * win, (b + 1) * win)
    # SFX louder than the voice on active speech frames, for >= 0.15 s in a row
    over = [k for k in range(n) if act[k] and 10 * math.log10((es[k] + 1e-12) / (ev[k] + 1e-12)) > TH["sfx_over_voice_db"]]
    m["sfx_over_voice_frames"] = len(over)
    for a, b in runs(over):
        if (b - a + 1) * f >= TH["sfx_over_voice_min_s"] - 1e-6:
            worst = max(10 * math.log10((es[k] + 1e-12) / (ev[k] + 1e-12)) for k in range(a, b + 1))
            R.add("audio", "WARN", "sfx_over_voice", f"SFX are up to {worst:.0f} dB louder than the voice for {(b - a + 1) * f:.2f} s (line {C.line_at(a * f) + 1})",
                  "lower that event's gain (S.sfx(..., {gain: 0.5})), move the hit into a pause, or use a lighter sound", a * f, (b + 1) * f)
    m["voice_db_median"] = round(vmed, 1)
    R.metrics["audio"] = m


# ------------------------------------------------------------------ f. story
def check_story(C, R):
    texts = [l["text"] for l in C.L]
    m = {"lines": len(texts), "duration_s": C.D}
    if len(texts) != TH["lines"]:
        R.add("story", "FAIL", "line_count", f"{len(texts)} narration lines (the format is 8)", "write 8 lines: hook, setup, study, result, mechanism, twist (ところが), answer (つまり答えは), action")
    n1 = len(re.sub(r"\s", "", texts[0])) if texts else 0
    m["line1_chars"] = n1
    if n1 > TH["line1_max_chars"]:
        R.add("story", "WARN", "line1_long", f"line 1 has {n1} characters (whispered hook: <= 40, ideally ~35)", "shorten the hook to one sharp sentence")
    nums = []
    for t in texts:
        nums += numbers_in(t)
    distinct = sorted(set(nums))
    m["numbers"] = distinct
    if len(distinct) > TH["max_numbers"]:
        R.add("story", "WARN", "numbers", f"{len(distinct)} distinct numbers in the narration: {', '.join(distinct)} (rule: at most 3)", "keep the 3 numbers that carry the story; say the rest in words")
    ans = [i + 1 for i, t in enumerate(texts) if "答えは" in t]
    m["answer_line"] = ans
    if not ans:
        R.add("story", "FAIL", "answer_line", "no 「答えは」 line in the narration", "one line must state the answer plainly: 「つまり答えは、〜です。」 (usually line 7)")
    st = C.P / "style.json"
    if not (st.exists() and json.loads(st.read_text()).get("hook_whisper")):
        R.add("story", "WARN", "whisper", "style.json has no \"hook_whisper\": true (line 1 is whispered in this format)", "add {\"hook_whisper\": true} to style.json before the narration request")
    if not TH["duration"][0] <= C.D <= TH["duration"][1]:
        R.add("story", "WARN", "duration", f"film is {C.D:.1f} s (aim for 40-50 s)", "trim or add a beat in the narration")
    if C.ph.get("provisional"):
        R.add("story", "WARN", "provisional", "timing is provisional (estimated from character counts)", "fine for previews; make.py qa refuses it")
    bj = C.P / "narration" / "BORROWED.json"
    if bj.exists():
        R.add("story", "WARN", "borrowed_voice", f"voice and timing are borrowed from {json.loads(bj.read_text()).get('from')} (make.py borrow-voice): demo only",
              "a real film needs its own narration (narration-request.json, one push, then make.py timing); make.py qa refuses borrowed voices")
        m["borrowed_from"] = json.loads(bj.read_text()).get("from")
    R.metrics["story"] = m


# ------------------------------------------------------------------ self test (python3 check.py --selftest): no film needed
def selftest():
    assert norm("約七ドル。") == norm("約7ドル") == "約7ドル"
    assert norm("十五回来た") == "15回来た" and norm("三人に二人が、") == norm("3人に2人が") == "3人に2人が"
    assert norm("三分の一") == norm("1/3") and norm("50パーセント") == norm("50％") and norm("二〇二四年") == "2024年"
    assert norm("三千人") == norm("3千人") == "3000人" and norm("一万二千") == "12000" and norm("1,000円") == "1000円"
    assert norm("「選ぶ」権利？！ …") == "選ぶ権利"
    assert runs([1, 2, 3, 7, 9, 10]) == [(1, 3), (7, 7), (9, 10)]
    assert len(set(numbers_in("もらった人は、約七ドルでないと売らない。約三ドルしか払わない。一度も来ない。およそ二倍でした。"))) == 3
    rng = np.random.default_rng(1)
    base = rng.integers(0, 255, (240, 135)).astype(np.int16)
    fr = []
    for k in range(300):                                    # 60 fps: 0-1 s moving, 1-3 s hold (grain only), 3-5 s moving
        moving = k < 60 or k >= 180
        img = np.roll(base, k * 2 if moving else 120, axis=1) if moving else np.roll(base, 120, axis=1)
        fr.append(np.clip(img + rng.integers(-3, 4, img.shape), 0, 255).astype(np.uint8))
    ch, st = still_stretches(np.stack(fr), 60)
    longest = max(st, key=lambda x: x[2])
    assert 1.9 <= longest[2] <= 2.2, longest
    ch, st = still_stretches(np.stack(fr), 60, [(0.9, 3.2)])
    assert max(x[3] for x in st) < 0.05, st
    print("selftest ok")
    return 0


# ------------------------------------------------------------------ main
CHECKS = ["story", "text", "motion", "loop", "sync", "audio"]


def main(argv=None):
    if (argv or sys.argv[1:])[:1] == ["--selftest"]:
        return selftest()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("slug")
    ap.add_argument("--out", help="folder for check.json and probe files (default promos/<slug>/build)")
    ap.add_argument("--only", help="comma list of " + ",".join(CHECKS))
    ap.add_argument("--step", type=float, default=0.25, help="text scan step in seconds")
    ap.add_argument("--fresh", action="store_true", help="ignore cached scan / probe / stems")
    a = ap.parse_args(argv)
    only = [c.strip() for c in a.only.split(",")] if a.only else CHECKS
    if set(only) - set(CHECKS):
        raise SystemExit(f"--only: unknown check(s) {', '.join(sorted(set(only) - set(CHECKS)))}; choose from {','.join(CHECKS)}")
    C = Ctx(a.slug, a.out, a.step, a.fresh)
    R = Report(a.slug)
    t0 = time.time()
    fns = {"story": lambda: check_story(C, R), "text": lambda: check_text(C, R), "audio": lambda: check_audio(C, R), "sync": lambda: check_sync(C, R)}
    for c in CHECKS:
        if c not in only or c in ("motion", "loop"):
            continue
        R.ran.append(c)
        try:
            fns[c]()
        except Exception as e:                     # a broken check is itself a FAIL (never a silent pass)
            R.add(c, "FAIL", "check_error", f"check crashed: {type(e).__name__}: {str(e)[:300]}", "fix the cause (often: missing build files -> run make.py render first)")
    if "motion" in only or "loop" in only:
        R.ran += [c for c in ("motion", "loop") if c in only]
        try:
            check_motion_loop(C, R, "motion" in only, "loop" in only)
        except Exception as e:
            R.add("motion", "FAIL", "check_error", f"check crashed: {type(e).__name__}: {str(e)[:300]}", "fix the cause (often: the film does not render)")
    R.ran = [c for c in CHECKS if c in R.ran]
    res = {"slug": a.slug, "status": R.status(), "checked": R.ran, "summary": {c: R.status(c) for c in R.ran}, "seconds": round(time.time() - t0, 1),
           "items": R.items, "metrics": R.metrics, "thresholds": TH, "safe_area": SAFE}
    (C.out / "check.json").write_text(json.dumps(res, ensure_ascii=False, indent=1, default=float) + "\n", encoding="utf-8")
    print(R.table())
    print(f"\n-> {C.out / 'check.json'} ({res['seconds']} s)")
    return 1 if res["status"] == "FAIL" else 0


if __name__ == "__main__":
    sys.exit(main())
