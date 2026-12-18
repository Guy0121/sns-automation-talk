# E engine v1, 2026-12-18 — score.py: the music + SFX library of style E (ミニチュア3D). Generalized from promos/vox-obey/sound.py
# (preset "tension") and promos/vox-loss/sound.py (preset "bright"); both films' scores are reproduced sample-exactly by
# score(m, events, {"preset": ...}) (checked 2026-12-18, see API.md §Sound). Published films keep their own sound.py.
#
# A film's sound.py stays thin (templates/E/sound.py):
#     E = <load this file>;  PLAN = {"preset": "bright", ...}
#     def music(m, events): return E.score(m, events, PLAN)
#     SFX = dict(E.SFX); GAIN = dict(E.GAIN); MIX = dict(E.MIX)      # + film-only SFX recipes
# Contract (promos/studio/audio.py mix): music(m, events) -> (N, 2) at 48 kHz; SFX = {name: fn(ev) -> signal | (signal, preroll_s)};
# GAIN = {name: gain}; MIX. m = build/music.json {bpm, cues:[{name, t, ...}], D, lines, automation}.
#
# PLAN keys (all optional except preset):
#   preset        "bright"  — vox-loss: G major future-bass / synth-pop. Pre-answer loop IV-V-iii-vi (Cmaj9 D6/9 Bm7 Em9, never the tonic),
#                             sections from the lines: intro (L1 whisper) -> groove (L2) -> groove2 (L3) -> build (L4) -> full (L5).
#                             Use for curious / playful / "the surprising truth" topics.
#                 "tension" — vox-obey: E minor tension (Em9 Cmaj7 Am9 B7sus, ticking-clock rim 16ths) -> G major answer.
#                             Sections from the lines: intro (L1) -> groove (L2) -> groove2 (L3); later sections only from cues.
#                             Use for dark / uneasy / "how far would you go" topics. Has the warm section (cue resume) and the tail swell.
#   transpose     semitones (int, default 0). Shifts every note (chords, bass, arps, hook, glocks, stings). Keep within -5..+4.
#   answer_line   1-based line whose start - 0.6 s makes a "drop" THE big drop (default 7). An earlier drop = a "full" restart.
#   line_sections [[cue, section], ...] overrides the preset's line -> section map (sections: groove groove2 build full).
#   tail_swell    True/False: lift the music after the last word (default: preset; needed when > 1.5 s of music follows the last word).
#   cut / vel     {section: Hz} pad cutoffs / {section: multiplier} pad velocity overrides.
#
# CUES (main.js emits L1..LN, answer, end; FILM.music fills in defaults; scenes may emit their own, snapped with S.q):
#   L1..LN      line starts (sections from the preset's line map)
#   build       filter opens, riser, snare roll in the last bar before the next section
#   stop        tape-stop to silence at t; silence until the next section cue (the "freeze" / ところが moment)
#   break       tense, half-time, filtered, sparse (the twist, the counter-evidence)
#   resume      warm groove in major colours (Cmaj9 D6/9 Bm7 Em9), soft four-on-the-floor (after a break: the explanation)
#   riser       noise + saw riser from t to the next section cue (the last ~1.6 s before the answer line)
#   drop        impact + full energy from t. At or after answer_line start - 0.6 s: THE big drop (first tonic Gmaj9, brightest chords,
#               chops, hook, glock). Earlier: restarts a full-energy section with an impact.
#   outro       gentle tail that loops into the intro (default: last line start - 0.25)
#   tease       question sting (D9sus4 + music-box ping), any time;  hit {vel}: one chord stab on top of whatever plays, any time
#   answer/end  informational
# Harmony (transpose 0): bright pre IV-V-iii-vi, break Am9 Cmaj7 Bm7 D9sus; tension pre Em9 Cmaj7 Am9 B7sus, break Am9 Cmaj7 Bm7 B7sus;
#   warm Cmaj9 D6/9 Bm7 Em9; big drop Gmaj9 Cmaj9 D6/9 Em9; outro Gmaj9 Cmaj9 Em9 D6/9 -> loops into the intro.
#
# SFX: the full library of both films (names, sound, when to use, params: SFX_DOC below and API.md §SFX); the 39 built into
# promos/studio/audio.py (whoosh swish tuned_pop impact_boom impact_small thud swell confetti_pop question_ping heartbeat crack shatter
# freeze_shutter flip_tag shimmer step ...) also work.
import re

import numpy as np
from scipy import signal
from audio import *

BEAT = 0.5
BAR = 2.0
S16 = BEAT / 4
R = np.random.default_rng(4242)


def lpf2(x, f):
    return np.stack([lpf(x[:, c], f) for c in range(2)], 1) if x.ndim == 2 else lpf(x, f)


def hpf2(x, f):
    return np.stack([hpf(x[:, c], f) for c in range(2)], 1) if x.ndim == 2 else hpf(x, f)

# ------------------------------------------------------------ instruments (from lab-iso)
def supersaw(freqs, dur, cutoff=3000, vel=1.0, spread=0.85, att=0.01, rel=0.08):
    n = int(dur * SR)
    L, Rr = np.zeros(n), np.zeros(n)
    det = (-26, -15, -6, 0, 7, 16, 25)
    for f in freqs:
        for k, c in enumerate(det):
            v = osc_saw(f * 2 ** (c / 1200), n, phase=R.random())
            p = (k / (len(det) - 1) - 0.5) * 2 * spread
            L += v * np.cos((p + 1) * np.pi / 4)
            Rr += v * np.sin((p + 1) * np.pi / 4)
    e = adsr(n, att, 0.15, 0.85, rel, max(0.0, dur - rel))
    x = np.stack([lpf(L, cutoff, 2), lpf(Rr, cutoff, 2)], 1) * e[:, None]
    return x / (len(freqs) * len(det)) * vel * 2.2


def chop(freqs, vel=1.0, cutoff=3800, dur=0.13, dec=0.075):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return supersaw(freqs, dur, cutoff, vel, att=0.002, rel=0.03) * np.exp(-t / dec)[:, None]


def pump(n, triggers, depth=0.65, rel=0.16):
    t = np.arange(n) / SR
    g = np.ones(n)
    for tk in triggers:
        i = int(tk * SR)
        if i >= n or i < 0:
            continue
        u = t[i:] - tk
        dip = depth * np.where(u < 0.006, u / 0.006, np.exp(-(u - 0.006) / rel))
        g[i:] = np.minimum(g[i:], 1 - dip)
    return g


def pluck2(f, vel=1.0, bright=2600):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    x = osc_saw(f, n) * 0.5 + osc_saw(f * 1.006, n, 0.3) * 0.5
    x = lpf(x, bright, 2) * np.exp(-t / 0.07)
    x += 0.4 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.12)
    return x * vel * 0.4


def kick2(vel=1.0):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    f = 50 + 120 * np.exp(-t / 0.03) + 25 * np.exp(-t / 0.1)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.24)
    click = hpf(noise(n), 3000) * np.exp(-t / 0.003) * 0.3
    return sat((body + click) * vel, 1.6)


def sub2(f, dur, vel=1.0):
    n = int(dur * SR)
    x = osc_sine(f, n) + 0.32 * osc_sine(2 * f, n) + 0.1 * osc_sine(3 * f, n)
    return sat(x * adsr(n, 0.006, 0.08, 0.85, 0.05, max(0.01, dur - 0.05)) * vel, 1.5) * 0.55


def tapestop(x, dur=0.24):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sp = (1 - t / dur) ** 1.6
    pos = np.clip(np.cumsum(sp), 0, len(x) - 2)
    i0 = pos.astype(int)
    fr = pos - i0
    y = x[i0] * (1 - fr)[:, None] + x[i0 + 1] * fr[:, None]
    out = np.zeros_like(y)
    blk = 256
    for k in range(0, n, blk):
        fc = 200 + 6000 * (1 - k / n) ** 2
        sos = signal.butter(2, fc, "lowpass", fs=SR, output="sos")
        out[k:k + blk] = signal.sosfilt(sos, y[k:k + blk], axis=0)
    return out * np.linspace(1, 0.6, n)[:, None]


def rev_cymbal(dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = hpf(noise(n), 4500, 2) * np.exp(-t / (dur * 0.45))
    x += bpf(noise(n), 2500, 9000) * np.exp(-t / (dur * 0.25)) * 0.4
    x = x[::-1]
    return np.stack([x, np.roll(x, 90)], 1) * vel * 0.5


def crash(vel=1.0, dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = hpf(noise(n), 3500) * np.exp(-t / 0.55) + bpf(noise(n), 5000, 11000) * np.exp(-t / 0.25) * 0.5
    return np.stack([x, np.roll(x, 120)], 1) * vel * 0.35


N_ = lambda names: [hz(n) for n in names]
CH = {
    "Cmaj9": N_(["C3", "G3", "B3", "D4", "E4"]), "D69": N_(["D3", "A3", "B3", "E4", "F#4"]), "Bm7": N_(["B2", "F#3", "A3", "D4", "F#4"]),
    "Em9": N_(["E3", "B3", "D4", "F#4", "G4"]), "Gmaj9": N_(["G3", "B3", "D4", "F#4", "A4"]), "Am9": N_(["A2", "E3", "G3", "B3", "C4"]),
    "Cmaj7": N_(["C3", "G3", "B3", "E4"]), "D9sus": N_(["D3", "G3", "C4", "E4", "A4"]), "B7sus": N_(["B2", "E3", "F#3", "A3", "C#4"]),
}
ROOT = {"Cmaj9": "C2", "D69": "D2", "Bm7": "B1", "Em9": "E2", "Gmaj9": "G1", "Am9": "A1", "Cmaj7": "C2", "D9sus": "D2", "B7sus": "B1"}
ARP = {"Cmaj9": ["G4", "B4", "D5", "E5", "D5", "B4", "G4", "B4"], "D69": ["A4", "B4", "E5", "F#5", "E5", "B4", "A4", "D5"],
       "Bm7": ["F#4", "A4", "D5", "F#5", "D5", "A4", "B4", "D5"], "Em9": ["G4", "B4", "D5", "F#5", "G5", "F#5", "D5", "B4"],
       "Gmaj9": ["B4", "D5", "F#5", "A5", "G5", "F#5", "D5", "A4"], "Am9": ["E4", "G4", "B4", "C5", "B4", "G4", "E4", "G4"],
       "Cmaj7": ["E4", "G4", "B4", "E5", "B4", "G4", "E4", "G4"], "D9sus": ["G4", "A4", "C5", "E5", "D5", "C5", "A4", "G4"],
       "B7sus": ["F#4", "A4", "B4", "E5", "C#5", "B4", "A4", "F#4"]}
HOOK = [["D5", None, "E5", None, "G5", None, "A5", "G5", None, "E5", None, "D5", None, None, "B4", None],
        ["D5", None, "E5", None, "G5", None, "B5", "A5", None, "G5", None, "E5", "G5", None, None, None]]
ENERGY = {"intro": 0, "groove": 1, "groove2": 2, "build": 2, "full": 3, "break": 1, "warm": 2, "big": 4, "outro": 1}

# presets: everything that differed between the two films' scores
PRESETS = {
    "bright": {   # promos/vox-loss/sound.py
        "line_sections": [["L2", "groove"], ["L3", "groove2"], ["L4", "build"], ["L5", "full"]],
        "prog": {"pre": ["Cmaj9", "D69", "Bm7", "Em9"], "break": ["Am9", "Cmaj7", "Bm7", "D9sus"], "warm": ["Cmaj9", "D69", "Bm7", "Em9"],
                 "big": ["Gmaj9", "Cmaj9", "D69", "Em9"], "outro": ["Gmaj9", "Cmaj9", "Em9", "D69"]},
        "cut": {"intro": 1150, "groove": 1700, "groove2": 2100, "full": 2800, "break": 850, "warm": 2300, "big": 5200, "outro": 1500},
        "vel": {"outro": 0.7, "warm": 0.8},
        "outro_arp": 0.55, "ticks": False, "tail_swell": False,
    },
    "tension": {  # promos/vox-obey/sound.py
        "line_sections": [["L2", "groove"], ["L3", "groove2"]],
        "prog": {"pre": ["Em9", "Cmaj7", "Am9", "B7sus"], "break": ["Am9", "Cmaj7", "Bm7", "B7sus"], "warm": ["Cmaj9", "D69", "Bm7", "Em9"],
                 "big": ["Gmaj9", "Cmaj9", "D69", "Em9"], "outro": ["Gmaj9", "Cmaj9", "Em9", "D69"]},
        "cut": {"intro": 1150, "groove": 1600, "groove2": 2000, "full": 2800, "break": 780, "warm": 2300, "big": 5200, "outro": 1500},
        "vel": {"outro": 1.0, "warm": 0.8},
        "outro_arp": 0.8, "ticks": True, "tail_swell": True,
    },
}


def resolve(plan):
    """plan dict -> full settings (preset values overridden by the plan's own keys)."""
    plan = dict(plan or {})
    name = plan.get("preset", "bright")
    if name not in PRESETS:
        raise ValueError(f"unknown preset {name!r} (have: {', '.join(PRESETS)})")
    P = {k: (dict(v) if isinstance(v, dict) else v) for k, v in PRESETS[name].items()}
    for k in ("cut", "vel", "prog"):
        P[k].update(plan.get(k, {}))
    for k in ("line_sections", "outro_arp", "ticks", "tail_swell"):
        if k in plan:
            P[k] = plan[k]
    P["transpose"] = int(plan.get("transpose", 0))
    P["answer_line"] = int(plan.get("answer_line", 7))
    P["preset"] = name
    return P


def sections(m, P):
    """[(t0, name)] sorted; stop sections carry the previous material for the tape-stop."""
    D = m["D"]
    cues = m["cues"]
    Lt = {c["name"]: c["t"] for c in cues if re.fullmatch(r"L\d+", c["name"])}
    qb = lambda t: round(t / BEAT) * BEAT
    q16 = lambda t: round(t / S16) * S16
    ev = [(0.0, "intro", 0)]
    for k, name in P["line_sections"]:
        if k in Lt:
            ev.append((qb(Lt[k]), name, 1))
    la = Lt.get("L%d" % P["answer_line"], D)
    for c in cues:
        n, t = c["name"], q16(c["t"])
        if n == "stop":
            ev.append((t, "stop", 3))
        elif n == "break":
            ev.append((t, "break", 2))
        elif n == "drop":
            ev.append((t, "big" if t >= la - 0.6 else "full", 2))
        elif n == "outro":
            ev.append((t, "outro", 2))
        elif n == "resume":
            ev.append((t, "warm", 2))
        elif n == "build":
            ev.append((t, "build", 1))
    ev.sort(key=lambda e: (e[0], e[2]))
    out = []
    for t, n, _ in ev:
        if out and abs(out[-1][0] - t) < 1e-6:
            out[-1] = (t, n)
        else:
            out.append((t, n))
    # the section a "stop" silences keeps playing underneath (for the tape-stop source)
    return out


def score(m, events, plan=None):
    """The music bus for build/music.json m (see PLAN keys at the top). Deterministic: same m + plan -> same samples."""
    global R
    R = np.random.default_rng(4242)
    P = resolve(plan)
    K = 2 ** (P["transpose"] / 12)
    H = lambda n: hz(n) * K                    # every note goes through H (transpose)
    CHt = {k: [f * K for f in v] for k, v in CH.items()}
    HIt = {k: [f * 2 for f in v[1:]] for k, v in CHt.items()}     # chop voicings an octave up (no root)
    PROG = P["prog"]
    D = m["D"]
    N = int(D * SR)
    cues = m["cues"]
    secs = sections(m, P)
    ends = [s[0] for s in secs[1:]] + [D + 1]
    
    def sec_at(t):
        i = 0
        while i + 1 < len(secs) and secs[i + 1][0] <= t + 1e-6:
            i += 1
        return i

    def material(i):          # the section whose instruments play at index i (a stop keeps the previous one, muted later)
        while i > 0 and secs[i][1] == "stop":
            i -= 1
        return i

    def prog_of(name):
        return PROG.get(name, PROG["pre"]) if name in ("break", "big", "outro", "warm") else PROG["pre"]

    def chord_at(t):
        i = material(sec_at(t))
        name = secs[i][1]
        t0 = secs[i][0]
        if name in ("intro", "groove", "groove2", "build", "full"):     # one continuous loop across these sections
            t0 = 0.0
            nb = int(np.floor(t / BAR + 1e-6))
        else:
            first = np.ceil((t0 + BEAT) / BAR - 1e-6) * BAR
            nb = 0 if t < first else int(np.floor((t - first) / BAR + 1e-6)) + 1
        p = prog_of(name)
        return p[nb % len(p)], name

    out = np.zeros((N + 2 * SR, 2))
    pads = np.zeros_like(out)
    drums = np.zeros_like(out)
    kicks = []
    # ---------------- pads: one supersaw per chord span
    bounds = sorted(set([0.0] + [s[0] for s in secs] + [k * BAR for k in range(int(D / BAR) + 2)] + [D]))
    bounds = [b for b in bounds if b <= D + 1e-6]
    for a, b in zip(bounds[:-1], bounds[1:]):
        if b - a < 0.01:
            continue
        ch, name = chord_at(a + 1e-3)
        si = material(sec_at(a + 1e-3))
        e = ENERGY[name]
        cut = P["cut"].get(name, 2000)
        if name == "build":
            u = (a - secs[si][0]) / max(0.5, ends[si] - secs[si][0])
            cut = 1800 + 2600 * u
        vel = {0: 0.45, 1: 0.85, 2: 0.95, 3: 1.15, 4: 1.8}[e] * P["vel"].get(name, 1)   # tension: outro 1.0 (2.4 s of music alone after the last word, kept audible)
        put(pads, supersaw(CHt[ch], b - a + 0.06, cut, vel, att=0.02 if a == 0 else 0.03, rel=0.05), a)
    # ---------------- 16th grid
    for k in range(int(np.ceil(D / S16))):
        t = k * S16
        si = sec_at(t)
        mi = material(si)
        name = secs[mi][1]
        ch, _ = chord_at(t)
        st, bt = k % 16, (k // 4) % 4            # step in bar, beat in bar
        e = ENERGY[name]
        sec_t0 = secs[mi][0]
        # kick
        if name in ("groove", "groove2", "build", "full", "big") and st % 4 == 0:
            put(drums, pan2(kick2(0.62 if e < 3 else 0.75), 0), t); kicks.append(t)
        if name == "break" and st in (0, 10):
            put(drums, pan2(kick2(0.55 if st == 0 else 0.35), 0), t); kicks.append(t)
        if name == "outro" and st == 0 and t - sec_t0 < BAR + 0.01:
            put(drums, pan2(kick2(0.45), 0), t); kicks.append(t)
        if name == "warm" and st % 4 == 0:
            put(drums, pan2(kick2(0.5 if st == 0 else 0.42), 0), t); kicks.append(t)
        if name == "warm" and st in (4, 12):
            put(drums, pan2(clap(0.55), 0.05), t)
        if name == "warm" and st % 4 == 2:
            put(drums, pan2(hat(0.28, open_=True), 0.2), t)
        if P["ticks"] and name == "groove" and st % 2 == 1:            # ticking-clock 16ths under the tension groove
            put(drums, pan2(rim(0.16 + 0.06 * (st % 4 == 3)), 0.3), t)
        if P["ticks"] and name == "break" and st % 2 == 0:              # tense clock in the break
            put(drums, pan2(rim(0.22 if st % 4 == 0 else 0.13), -0.25), t)
        # clap / snare
        if name in ("groove", "groove2", "build", "full", "big") and st in (4, 12):
            put(drums, pan2(clap(0.8 if e < 3 else 1.0), 0.05), t)
        if name == "break" and st == 8:
            put(drums, pan2(clap(0.7), 0.05), t)
        # hats / shaker
        if name == "groove" and st % 4 == 2:
            put(drums, pan2(hat(0.5), 0.2), t)
        if name in ("groove2", "build", "full", "big"):
            put(drums, pan2(hat(0.32 + 0.24 * (st % 2), open_=(st % 4 == 2 and e >= 3)), 0.25 if st % 2 else -0.2), t + (0.012 if st % 2 else 0))
        if name in ("groove", "groove2", "full", "big", "outro", "warm"):
            put(drums, pan2(shaker(0.35 + 0.25 * (st % 2)) * (0.5 if name in ("outro", "warm") else 1), -0.25), t)
        if name == "intro" and st % 2 == 0 and t > 0.4:
            put(drums, pan2(shaker(0.16 + 0.12 * (st % 4 == 2)), -0.3), t)
        # sub bass (root, 8ths; long notes in the break and intro)
        f = H(ROOT[ch])
        if name in ("groove", "groove2", "build", "full", "big") and st % 2 == 0:
            put(drums, pan2(sub2(f, S16 * 1.8, 0.45 if st % 4 == 0 else 0.32), 0), t)
        if name in ("break", "outro", "intro") and st == 0:
            put(drums, pan2(sub2(f, BAR * 0.95, 0.22 if name == "intro" else 0.3), 0), t)
        if name == "warm" and st % 4 == 0:
            put(drums, pan2(sub2(f, BEAT * 0.9, 0.34), 0), t)
        # pluck arp
        arp = ARP[ch]
        if name in ("intro", "outro", "warm"):
            v = 0.42 if name == "intro" else P["outro_arp"] if name == "outro" else 0.62
            put(out, pan2(pluck2(H(arp[k % 8]), v * (1.15 if st % 4 == 0 else 0.85), 1800), 0.35 * np.sin(k * 0.9)), t)
        elif name == "break":
            if st % 2 == 0:
                put(out, pan2(pluck2(H(arp[(k // 2) % 8]), 0.6, 1300), 0.4 * np.sin(k * 0.7)), t)
        else:
            v = 0.75 + 0.2 * (st % 4 == 0) + 0.1 * e
            put(out, pan2(pluck2(H(arp[k % 8]), v, 2200 + 500 * e), 0.35 * np.sin(k * 0.9)), t)
        # supersaw chops on the off 8ths
        if name in ("groove2", "full", "big") and st % 4 == 2:
            put(pads, chop(HIt[ch], 1.3 if e < 4 else 1.9, 3200 + 600 * e, 0.2, 0.09), t)
        if name == "big" and st % 4 == 0:
            put(pads, chop(HIt[ch], 1.4, 5400, 0.16, 0.07), t)
        # hook (lead + glock) in full / big
        if name in ("full", "big"):
            nt = HOOK[(k // 16) % 2][st]
            if nt:
                f0 = H(nt) * (2 if name == "big" else 1)
                put(out, pan2(pluck2(f0, 0.9, 4200), 0.15), t)
                put(out, pan2(glock(f0 * 2, 0.6, 0.35), -0.2), t)
        # glock sparkle on each bar line of the intro / outro
        if name in ("intro", "outro", "warm") and st == 0:
            put(out, pan2(glock(H(arp[2]) * 2, 0.9, 0.35), 0.3), t + 0.002)
        # build: snare roll in the last bar before the next section
        if name == "build":
            to_end = ends[si] - t
            if 0 < to_end <= BAR + 1e-6:
                if to_end > BEAT * 2 + 1e-6:
                    if st % 2 == 0:
                        put(drums, pan2(snare(0.35 + 0.25 * (1 - to_end / BAR)), 0), t)
                else:
                    put(drums, pan2(snare(0.55 + 0.35 * (1 - to_end / (BEAT * 2))), 0), t)
                    put(drums, pan2(snare(0.45 + 0.35 * (1 - to_end / (BEAT * 2))), 0), t + S16 / 2)
    # ---------------- sidechain pump on pads
    pads *= pump(len(pads), kicks, 0.55, 0.14)[:, None]
    out += pads + drums
    # ---------------- section accents: crash + impact on drops, rev cymbal before them, risers
    for i, (t0, name) in enumerate(secs):
        if name in ("full", "big") and t0 > 0.5:
            put(out, crash(1.0 if name == "full" else 1.4), t0)
            put(out, rev_cymbal(0.5, 0.7 if name == "full" else 1.0), t0 - 0.5)
            if name == "big":
                x, pre = impact(1.0, "")
                put(out, np.stack([x, x], 1) * 0.55, t0 - pre)
                put(out, supersaw(CHt["Gmaj9"], 0.5, 6000, 1.6, att=0.002), t0)
                for j, nn in enumerate(("D6", "G6", "B6", "D7")):
                    put(out, pan2(glock(H(nn), 1.0, 0.6), 0.3 * (-1) ** j), t0 + j * S16)
        if name == "groove" and t0 > 0.5:
            put(out, crash(0.55), t0)
        if name == "break":
            put(out, pan2(glock(H("E6"), 1.4, 0.5), 0.2), t0)
        if name == "warm":                         # warm resume: a soft swell + bell dyad
            put(out, pan2(glock(H("G6"), 1.4, 0.45), -0.2), t0)
            put(out, pan2(glock(H("D6"), 1.4, 0.4), 0.2), t0 + S16)
            put(out, rev_cymbal(0.5, 0.45), t0 - 0.5)
    for c in cues:
        if c["name"] == "riser":
            t0 = c["t"]
            nxt = min([s[0] for s in secs if s[0] > t0 + 0.2] + [D])
            put(out, riser(max(0.4, nxt - t0), 0.9), t0)
        elif c["name"] == "tease":
            put(out, supersaw(CHt["D9sus"], 1.0, 3000, 1.0, att=0.02, rel=0.3), c["t"])
            put(out, pan2(musicbox(H("D5"), 0.8, 0.9), 0.1), c["t"])
            put(out, pan2(musicbox(H("E6"), 1.0, 0.9), -0.1), c["t"] + S16)
        elif c["name"] == "hit":
            ch, _ = chord_at(c["t"])
            put(out, chop(HIt[ch], 1.6 * c.get("vel", 1), 4800, 0.2, 0.1), c["t"])
    # build riser (whole build section) unless a scene placed its own
    for i, (t0, name) in enumerate(secs):
        if name == "build":
            put(out, riser(max(0.5, ends[i] - t0), 0.55), t0)
    # ---------------- stops: tape-stop the running music, then silence until the next section
    for i, (t0, name) in enumerate(secs):
        if name != "stop":
            continue
        a, b = int(t0 * SR), int(min(ends[i], D + 1) * SR)
        src = out[a:a + int(0.6 * SR)].copy()
        out[a:b] = 0
        ts = tapestop(src, 0.24)
        out[a:a + len(ts)] += ts[: max(0, min(len(ts), len(out) - a))]
    # ---------------- master
    out = np.stack([hpf(out[:, c], 35) for c in range(2)], 1)
    lows = np.stack([lpf(out[:, c], 100) for c in range(2)], 1)
    out = out - 0.5 * lows                    # phone speakers: about -6 dB below 100 Hz
    out = comp(out, -14, 2.5, 0.004, 0.12, 2)
    # tail swell (integration 2026-12-17): audio.duck's release is per 64-sample block, so the music stays ducked by -10 dB for the whole
    # film and the 2.4 s of music alone after the last word measured -35 dB in the mix (the voice sections -17 dB). Lift the tail by up to
    # +8 dB from the last word, then settle 3 dB over the last 0.8 s so the loop lands softly in the whisper intro.
    t_last = m["lines"][-1][1] if m.get("lines") else D
    if P["tail_swell"] and t_last < D - 0.5:
        tt = np.arange(len(out)) / SR
        u = np.clip((tt - t_last) / 0.4, 0, 1)
        gdb = 8.0 * u * u * (3 - 2 * u) - 3.0 * np.clip((tt - (D - 0.8)) / 0.8, 0, 1) * u
        out = out * (10 ** (gdb / 20))[:, None]
    # loop seam: tiny fades so the last sample meets the first
    f = int(0.012 * SR)
    out[:f] *= np.linspace(0, 1, f)[:, None]
    out[N - f:N] *= np.linspace(1, 0, f)[:, None]
    return out[:N]



def music(m, events):
    """Default plan (bright). A film's sound.py normally defines its own music() with its PLAN."""
    return score(m, events, {"preset": "bright"})


# ------------------------------------------------------------ SFX recipes (lab-iso)
def sfx_bub(ev):
    f = hz(ev.get("note") or "G5")
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    fr = f * (0.72 + 0.28 * (1 - np.exp(-t / 0.01)))
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.minimum(1, t / 0.0015) * np.exp(-t / 0.055)
    x += 0.25 * np.sin(2 * np.pi * np.cumsum(fr * 2) / SR) * np.exp(-t / 0.025)
    x += hpf(noise(n), 3000) * np.exp(-t / 0.0012) * 0.25
    return np.tanh(x * 1.3) * 0.9


def sfx_app_ping(ev):
    a = partials(hz("E6"), [1, 2.0, 3.0], [1, .35, .12], [0.5, .25, .1], 0.8, 0.7)
    b = partials(hz("B6"), [1, 2.0], [1, .25], [0.45, .2], 0.8, 0.6)
    return delay(mixlen(a, np.concatenate([np.zeros(int(0.06 * SR)), b])), 0.125, 0.3, 0.25)


def sfx_spin_up(ev):
    n = int(0.3 * SR)
    x = np.zeros(n)
    tt, k = 0.0, 0
    while tt < 0.26:
        i = int(tt * SR)
        m = int(0.006 * SR)
        x[i:i + m] += bpf(noise(m), 2500 + 120 * k, 4500 + 150 * k) * np.exp(-np.arange(m) / SR / 0.0015)
        tt += 0.045 * (0.86 ** k)
        k += 1
    return x + sfx_whoosh(0.3, 6) * 0.25


def sfx_sel(ev):
    p = ev.get("pitch", 0)
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    knock = bpf(noise(n), 1800, 4200) * np.exp(-t / 0.004)
    f = 1050 * 2 ** (p / 12)
    return (knock * 0.8 + np.sin(2 * np.pi * f * t) * np.exp(-t / 0.03) * 0.7 + np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.012) * 0.2) * 0.9


def sfx_freeze_hit(ev):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for off, g in ((0, 1.0), (0.045, 0.7)):
        i = int(off * SR)
        m = int(0.02 * SR)
        x[i:i + m] += hpf(noise(m), 2500) * np.exp(-np.arange(m) / SR / 0.003) * g
    x += partials(hz("E6"), [1, 2.0, 2.76, 5.4], [1, .4, .3, .1], [1.2, .5, .3, .1], 1.6, 0.9) * 0.8
    x += np.sin(2 * np.pi * np.cumsum(95 * np.exp(-t / 0.25) + 32) / SR) * np.exp(-t / 0.35) * 0.9
    x += lpf(noise(n), 900) * np.exp(-t / 0.05) * 0.5
    return sat(x, 1.2)


def sfx_af_lock(ev):
    n = int(0.2 * SR)
    x = np.zeros(n)
    for off in (0.0, 0.075):
        i = int(off * SR)
        m = int(0.045 * SR)
        tt = np.arange(m) / SR
        x[i:i + m] += np.sin(2 * np.pi * 2350 * tt) * np.minimum(1, tt / 0.003) * np.minimum(1, (0.045 - tt) / 0.006) * 0.5
    return x


def sfx_glance(ev):
    p = ev.get("pitch", 0)
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    f = 700 * 2 ** (p / 12) * (1 + 0.5 * (1 - np.exp(-t / 0.015)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / 0.03) * 0.6


def sfx_bloom(ev):
    n = int(1.5 * SR)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * np.cumsum(60 + 70 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.25)
    L, Rr = np.zeros(n), np.zeros(n)
    for k, f in enumerate([hz(x) for x in ("D6", "G6", "B6", "F#7")]):
        v = np.sin(2 * np.pi * f * t + k) * np.exp(-t / 0.7) * np.minimum(1, t / 0.01)
        (L if k % 2 else Rr)[:] += v
        (Rr if k % 2 else L)[:] += v * 0.4
    air = hpf(noise(n), 6000) * np.exp(-t / 0.3) * 0.25
    return np.stack([L, Rr], 1) / 4 * 0.5 + np.stack([thump, thump], 1) * 0.8 + np.stack([air, np.roll(air, 200)], 1)


def sfx_block(ev):
    p = ev.get("pitch", 0)
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    knock = bpf(noise(n), 500, 1800) * np.exp(-t / 0.012)
    f = (150 + 6 * p) * (1 + 0.6 * np.exp(-t / 0.015))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    return (knock * 0.7 + body * 0.8 + hpf(noise(n), 4000) * np.exp(-t / 0.0015) * 0.4) * 0.9


def sfx_trapdoor(ev):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for off, g in ((0.0, 0.6), (0.17, 1.0)):
        i = int(off * SR)
        tt = np.arange(n - i) / SR
        x[i:] += (bpf(noise(n - i), 400, 2200) * np.exp(-tt / 0.018) + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt / 0.05) * 0.6) * g
    return x + lpf(osc_saw(np.interp(t, [0, 0.17], [260, 420]), n), 1800) * np.where(t < 0.17, np.sin(np.pi * t / 0.17), 0) * 0.15


def sfx_boing(ev):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 180 + 320 * (1 - np.exp(-t / 0.05)) + 60 * np.sin(2 * np.pi * 11 * t) * np.exp(-t / 0.2)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2) * np.minimum(1, t / 0.004)
    return (x + 0.3 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * np.exp(-t / 0.1)) * 0.8


# ------------------------------------------------------------ SFX recipes (vox-loss)
def ting(f, dec=0.35, dur=0.6, vel=1.0):
    return partials(f, [1, 2.76, 5.4, 8.9], [1, .45, .22, .1], [dec, dec * .5, dec * .25, dec * .12], dur, vel)


def sfx_coin_drop(ev):            # cartoon falling whistle, f0 -> f1 over dur (two events can be chained across the loop)
    d = max(0.1, ev.get("dur") or 0.8)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = ev.get("f0", 2400) * (ev.get("f1", 1200) / ev.get("f0", 2400)) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))) / SR)
    env = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.01 + 0.3)
    return x * env * 0.35 + bpf(noise(n), 3000, 7000) * env * 0.04


def sfx_coin_catch(ev):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    x = ting(hz("E7"), 0.4, 0.9) * 0.9 + ting(hz("B7"), 0.25, 0.9) * 0.4
    x += lpf(noise(n), 900) * np.exp(-t / 0.02) * 0.8 + np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.05) * 0.5
    return delay(x, 0.125, 0.25, 0.2)


def sfx_sparkle(ev):
    rng = np.random.default_rng(7)
    n = int(0.6 * SR)
    x = np.zeros(n)
    for k in range(10):
        o = int((k * 0.035 + rng.random() * 0.01) * SR)
        f = hz(["D7", "E7", "G7", "A7", "B7", "D8"][k % 6]) * (1 + rng.random() * 0.01)
        s = ting(f, 0.08, 0.2, 0.6 * (1 - k / 14))
        x[o:o + len(s)] += s[: n - o]
    return np.stack([x, np.roll(x, 300)], 1) * 0.8


def sfx_glint(ev):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    return ting(hz("A7"), 0.12, 0.4, 0.8) + hpf(noise(n), 7000) * np.exp(-t / 0.05) * 0.15


def sfx_coin_poof(ev):
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    sh = ting(hz("D7"), 0.15, 0.3, 0.7)[::-1]
    x = np.concatenate([sh, np.zeros(n)])[:n] * 0.6
    puff = lpf(noise(n), 1800) * np.exp(-np.maximum(t - 0.12, 0) / 0.06) * (t > 0.12) * 0.9
    blip = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-np.maximum(t - 0.12, 0) / 0.08) + 200) / SR) * (t > 0.12) * np.exp(-np.maximum(t - 0.12, 0) / 0.08) * 0.4
    return x + puff + blip, 0.12


def sfx_coin_slip(ev):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 1800 * (1 + 0.6 * np.sin(np.pi * np.minimum(1, t / 0.12)))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.06) * 0.5 + ting(hz("C#7"), 0.1, 0.25, 0.5)


def sfx_coin_bounce(ev):
    p = ev.get("pitch", 0)
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    x = ting(hz("F#6") * 2 ** (p / 12), 0.22, 0.5, 1.0) + bpf(noise(n), 2000, 6000) * np.exp(-t / 0.004) * 0.5
    return x + np.sin(2 * np.pi * 220 * t) * np.exp(-t / 0.03) * 0.3


def sfx_coin_roll(ev):
    d = max(0.15, ev.get("dur") or 0.5)
    n = int(d * SR)
    x = np.zeros(n)
    tt, k = 0.0, 0
    while tt < d - 0.01:
        i = int(tt * SR)
        m = int(0.004 * SR)
        x[i:i + m] += bpf(noise(m), 3000, 7000) * (0.5 + 0.5 * (k % 3 == 0))
        tt += 0.03 * (0.97 ** k)
        k += 1
    t = np.arange(n) / SR
    x += lpf(noise(n), 400) * 0.15 * np.minimum(1, (d - t) / 0.05)
    return x * 0.8


def sfx_coin_fall_far(ev):
    d = max(0.4, ev.get("dur") or 1.3)
    n = int((d + 0.6) * SR)
    t = np.arange(n) / SR
    f = 1500 * 0.35 ** (np.minimum(t, d) / d)
    env = np.minimum(1, t / 0.03) * np.exp(-t / (d * 0.6)) * (t < d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env * 0.35
    far = np.concatenate([np.zeros(int(d * SR)), ting(hz("A6"), 0.15, 0.6, 0.18)])[:n]
    x = x + far
    return np.stack([x, np.roll(x, 600)], 1)


def sfx_ghost(ev):
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    v = 1 + 0.02 * np.sin(2 * np.pi * 5.5 * t)
    x = (np.sin(2 * np.pi * np.cumsum(hz("B4") * v) / SR) + 0.7 * np.sin(2 * np.pi * np.cumsum(hz("F#5") * 1.003 * v) / SR)) * np.sin(np.pi * np.minimum(1, t / 1.2)) * 0.3
    x += bpf(noise(n), 800, 2400) * np.sin(np.pi * np.minimum(1, t / 0.9)) ** 2 * 0.3
    sw = sfx_whoosh(0.5, -3, True)
    x[: len(sw)] += sw * 0.4
    return np.stack([x, np.roll(x, 900)], 1)


def sfx_daynight(ev):
    night = ev.get("night", 0)
    f = hz("B4" if night else "D6") * 2 ** ((ev.get("pitch", 0) % 3) * 2 / 12)
    return mixlen(bells(f, 0.9, 0.6), sfx_whoosh(0.22, 4 if night else 8) * 0.12)


def sfx_dizzy(ev):
    d = max(0.3, ev.get("dur") or 0.7)
    n = int(d * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k in range(int(d / 0.09)):
        i = int(k * 0.09 * SR)
        m = int(0.07 * SR)
        tt = np.arange(m) / SR
        f = hz("E7" if k % 2 else "B6") * (1 + 0.3 * (tt / 0.07))
        x[i:i + m] += np.sin(2 * np.pi * np.cumsum(f) / SR)[: n - i] * np.sin(np.pi * tt / 0.07)[: n - i] * 0.35
    wob = np.sin(2 * np.pi * np.cumsum(300 + 80 * np.sin(2 * np.pi * 7 * t)) / SR) * 0.15 * np.exp(-t / d)
    return np.stack([x + wob, np.roll(x, 2000) + wob], 1)


def sfx_drone(ev):
    d = max(0.3, ev.get("dur") or 1.5)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 190 * (1 + 0.06 * np.sin(np.pi * t / d))
    x = osc_saw(f, n) * (0.6 + 0.4 * np.sin(2 * np.pi * 47 * t)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 6.02) / SR) * 0.08
    x = lpf(x, 2600) * np.sin(np.pi * t / d) ** 0.6
    p = np.linspace(-0.8, 0.8, n)
    return np.stack([x * np.cos((p + 1) * np.pi / 4), x * np.sin((p + 1) * np.pi / 4)], 1)


def sfx_mug_place(ev):
    f = hz(ev.get("note") or "D6")
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    clunk = bpf(noise(n), 700, 3000) * np.exp(-t / 0.008) * 0.8 + np.sin(2 * np.pi * 260 * t) * np.exp(-t / 0.03) * 0.5
    return clunk + partials(f, [1, 2.32, 4.25], [1, .4, .15], [.3, .12, .05], 0.5, 0.9)


def sfx_glow(ev):
    n = int(1.4 * SR)
    x = np.zeros((n, 2))
    for k, nn in enumerate(("G5", "B5", "D6", "F#6", "A6", "D7")):
        s = bells(hz(nn), 1.2, 0.5)
        put(x, pan2(s, 0.5 * np.sin(k * 1.3)), k * 0.03)
    t = np.arange(n) / SR
    air = hpf(noise(n), 6000) * np.exp(-t / 0.4) * 0.15
    return x + np.stack([air, np.roll(air, 300)], 1)


def sfx_lift(ev):
    return mixlen(sfx_whoosh(0.3, 8) * 0.5, np.concatenate([np.zeros(int(0.12 * SR)), ting(hz("B6"), 0.2, 0.5, 0.7)]))


def sfx_price_tick(ev):
    p = ev.get("pitch", 0)
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = 1400 * 2 ** (p / 12)
    return hpf(noise(n), 2500) * np.exp(-t / 0.003) * 0.5 + np.sin(2 * np.pi * f * t) * np.exp(-t / 0.025) * 0.5


def sfx_stamp(ev):
    x, pre = impact(0.8, "stamp")
    n = len(x)
    t = np.arange(n) / SR
    slap = np.concatenate([np.zeros(int(pre * SR)), bpf(noise(n - int(pre * SR)), 1200, 5000) * np.exp(-np.arange(n - int(pre * SR)) / SR / 0.012)])
    return x * 0.6 + slap * 0.7, pre


def sfx_scale_slam(ev):
    x, pre = impact(1.0, "")
    n = len(x)
    i0 = int(pre * SR)
    ch = np.zeros(n)
    rng = np.random.default_rng(3)
    for k in range(14):
        o = i0 + int((0.02 + k * 0.022 + rng.random() * 0.01) * SR)
        s = ting(hz(["E6", "G6", "A6", "C7"][k % 4]) * (1 + rng.random() * 0.03), 0.05, 0.12, 0.35 * (1 - k / 16))
        ch[o:o + len(s)] += s[: n - o]
    wood = np.zeros(n)
    tt = np.arange(n - i0) / SR
    wood[i0:] = bpf(noise(n - i0), 150, 900) * np.exp(-tt / 0.06) * 0.8
    return x * 0.8 + ch + wood, pre


def sfx_scale_tick(ev):
    p = ev.get("pitch", 0)
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 500 * 2 ** (p / 12)
    creak = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.15 * np.sin(2 * np.pi * 30 * t))) / SR) * np.exp(-t / 0.05) * 0.3
    return creak + bpf(noise(n), 1500, 4000) * np.exp(-t / 0.005) * 0.5


def sfx_card_rain(ev):
    d = max(0.3, ev.get("dur") or 1.0)
    n = int(d * SR)
    x = np.zeros(n)
    rng = np.random.default_rng(11)
    for k in range(int(d * 40)):
        o = int(rng.random() * (d - 0.03) * SR)
        m = int(0.02 * SR)
        x[o:o + m] += bpf(noise(m), 1500 + rng.random() * 3000, 7000) * np.exp(-np.arange(m) / SR / 0.004) * (0.3 + 0.7 * rng.random())
    t = np.arange(n) / SR
    x *= np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.15)
    return np.stack([x, np.roll(x, 700)], 1) * 0.7


def sfx_inflate(ev):
    d = max(0.2, ev.get("dur") or 0.5)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 140 * 3 ** (t / d)
    raw = osc_saw(f, n)
    x = (lpf(raw, 1200) * (1 - t / d) + lpf(raw, 3200) * (t / d)) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 18 * t))
    x += bpf(noise(n), 600, 2500) * 0.12 * (t / d)
    return x * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.02 + 0.2)


def sfx_tug(ev):
    d = max(0.2, ev.get("dur") or 0.6)
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 160 + 120 * np.sin(np.pi * t / d) + 25 * np.sin(2 * np.pi * 9 * t)
    x = lpf(osc_saw(f, n), 900) * 0.25 + bpf(noise(n), 300, 1200) * 0.15 * np.abs(np.sin(2 * np.pi * 6 * t))
    return x * np.sin(np.pi * t / d) ** 0.5


def sfx_bag_thud(ev):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.12) + lpf(noise(n), 600) * np.exp(-t / 0.04) * 0.6
    rng = np.random.default_rng(5)
    for k in range(8):
        o = int((0.03 + k * 0.03 + rng.random() * 0.02) * SR)
        s = ting(hz(["G6", "B6", "D7"][k % 3]) * (1 + rng.random() * 0.02), 0.06, 0.15, 0.25)
        x[o:o + len(s)] += s[: n - o]
    return x * 0.8


def sfx_house_thud(ev):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    x = bpf(noise(n), 200, 1200) * np.exp(-t / 0.05) + np.sin(2 * np.pi * np.cumsum(110 + 80 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.15)
    creak = np.sin(2 * np.pi * np.cumsum(400 + 60 * np.sin(2 * np.pi * 13 * t)) / SR) * np.exp(-np.maximum(t - 0.08, 0) / 0.1) * (t > 0.08) * 0.15
    return (x + creak) * 0.8


def sfx_heart_pop(ev):
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * np.cumsum(300 + 900 * np.exp(-t / 0.01)) / SR) * np.exp(-t / 0.04) * 0.6
    return pop + bells(hz("B6"), 0.8, 0.5) + bells(hz("E7"), 0.8, 0.3)



# ------------------------------------------------------------ vox-obey SFX (cartoon lab: buttons, zaps, buzzer, megaphone ...)
PENTA = ["G5", "A5", "B5", "D6", "E6", "G6", "A6", "B6", "D7", "E7", "G7"]


def _k(ev):
    return float(np.clip(ev.get("k", 0) or 0, 0, 1))


def _tick(f, dec=0.07, n_s=0.2, vel=1.0):
    n = int(n_s * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / dec) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (dec * 0.4))
    x += hpf(noise(n), 4000) * np.exp(-t / 0.0015) * 0.3
    return x * np.minimum(1, t / 0.001) * vel * 0.7


def sfx_lamp_tick(ev):            # a lamp lights: music-box tick up a G pentatonic (k 0..1)
    return _tick(hz(PENTA[int(round(_k(ev) * (len(PENTA) - 1)))]), 0.06, 0.18)


def sfx_lamp_run(ev):             # many lamps racing up: ticks that accelerate and climb over dur
    dur = max(0.3, ev.get("dur", 0) or 1.0)
    n = int((dur + 0.3) * SR)
    x = np.zeros(n)
    tt, k = 0.0, 0
    while tt < dur:
        f = hz(PENTA[min(len(PENTA) - 1, int(k * 0.45))]) * (1.0 + 0.01 * (k % 3))
        put(x, _tick(f, 0.035, 0.12, 0.55 + 0.4 * tt / dur), tt)
        tt += 0.09 * (0.965 ** k) + 0.018
        k += 1
    return x


def sfx_button_press(ev):         # mechanical click + plastic thunk + a beep that rises with the strength (k 0..1)
    k = _k(ev)
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    click = bpf(noise(n), 2200, 6000) * np.exp(-t / 0.003) * 0.8
    thunk = np.sin(2 * np.pi * (170 + 40 * k) * t) * np.exp(-t / 0.025) * 0.7
    f = 330 * 2 ** (k * 2.6)
    beep = (np.sign(np.sin(2 * np.pi * f * t)) * 0.25 + np.sin(2 * np.pi * f * t) * 0.6) * np.exp(-np.maximum(t - 0.03, 0) / 0.05) * (t > 0.012)
    return (click + thunk + lpf(beep, 5000) * 0.5) * 0.85


def _crackle(n, rate, seed):
    r = np.random.default_rng(seed)
    x = np.zeros(n)
    for i in r.integers(0, n, int(rate * n / SR)):
        m = min(n - i, int(0.002 * SR))
        x[i:i + m] += r.uniform(-1, 1) * np.exp(-np.arange(m) / SR / 0.0005)
    return x


def sfx_zap_small(ev):            # cartoon "bzzt": buzzing saw with tremolo + crackles, brighter with k
    k = _k(ev)
    dur = 0.2 + 0.08 * k
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 85 * (1 + 0.8 * k) * (1 + 0.15 * np.sin(2 * np.pi * 9 * t))
    buzz = osc_saw(1, n) * 0
    ph = np.cumsum(f) / SR
    buzz = 2 * (ph % 1) - 1
    buzz = bpf(buzz, 300, 2600 + 2000 * k) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 32 * t)))
    env = np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.03)
    x = buzz * env * 0.8 + hpf(_crackle(n, 260, 7), 2500) * env * 0.5
    return np.tanh(x * 1.6) * 0.8


def sfx_zap_big(ev):              # a bigger cartoon shock: long bzzzt, spring boing, sparkly crackle tail
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    ph = np.cumsum(120 * (1 + 0.25 * np.sin(2 * np.pi * 7 * t))) / SR
    buzz = bpf(2 * (ph % 1) - 1, 250, 4200) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 40 * t)))
    env = np.minimum(1, t / 0.004) * np.exp(-np.maximum(t - 0.3, 0) / 0.08)
    boing = np.sin(2 * np.pi * np.cumsum(300 + 160 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.25)) / SR) * np.exp(-t / 0.25) * 0.35
    x = buzz * env * 0.9 + hpf(_crackle(n, 420, 11), 2500) * np.exp(-t / 0.35) * 0.6 + boing
    return np.tanh(x * 1.5) * 0.85


def sfx_buzzer_wrong(ev):         # quiz-show "bu-buu" (two square blips, a fifth apart, slightly detuned)
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for off, dur, f in ((0.0, 0.12, 196), (0.16, 0.32, 147)):
        i, m = int(off * SR), int(dur * SR)
        tt = np.arange(m) / SR
        v = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sign(np.sin(2 * np.pi * f * 1.007 * tt)) * 0.5
        x[i:i + m] += lpf(v, 2400) * np.minimum(1, tt / 0.004) * np.minimum(1, (dur - tt) / 0.02)
    return x * 0.55


def sfx_scream_wave(ev):          # cartoon "!": slide-whistle up and down with vibrato + a rubbery wobble (not a voice)
    n = int(0.85 * SR)
    t = np.arange(n) / SR
    u = t / 0.85
    f = 520 + 1100 * np.sin(np.pi * np.minimum(1, u * 1.25)) ** 1.5
    f = f * (1 + 0.035 * np.sin(2 * np.pi * 11 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.02) * np.exp(-np.maximum(t - 0.55, 0) / 0.1)
    wob = np.sin(2 * np.pi * np.cumsum(180 + 90 * np.sin(2 * np.pi * 16 * t)) / SR) * np.exp(-t / 0.3) * 0.3
    air = bpf(noise(n), 1500, 6000) * np.exp(-t / 0.12) * 0.2
    return (x * 0.6 + wob + air) * 0.9


def sfx_mask_pop(ev):             # cork pop + a little "ta-da" (B5 + E6 glock)
    n = int(1.0 * SR)
    t = np.arange(n) / SR
    pop = np.sin(2 * np.pi * np.cumsum(1300 * np.exp(-t / 0.02) + 240) / SR) * np.exp(-t / 0.035) * 0.8
    pop += hpf(noise(n), 2500) * np.exp(-t / 0.002) * 0.5
    x = np.stack([pop, pop], 1) * 0.8
    put(x, pan2(glock(hz("B5"), 0.8, 0.6), -0.2), 0.06)
    put(x, pan2(glock(hz("E6"), 0.8, 0.6), 0.2), 0.06 + S16)
    return x


def sfx_calendar_flip(ev):        # a riffle of paper flips: fast in the middle, slower at both ends, over dur
    dur = max(0.4, ev.get("dur", 0) or 1.5)
    n = int((dur + 0.2) * SR)
    x = np.zeros(n)
    N = 42
    for i in range(N):
        u = i / (N - 1)
        tt = dur * (0.5 - 0.5 * np.cos(np.pi * u))     # same inOutSine timing as the pages
        m = int(0.03 * SR)
        e = np.exp(-np.arange(m) / SR / 0.007)
        put(x, bpf(noise(m), 1800, 7000) * e * (0.5 + 0.3 * ((i * 7) % 3) / 2), tt)
    return x * 0.9


def sfx_megaphone(ev):            # switch-on click, a short feedback squeal, a buzzy horn blare
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    click = bpf(noise(n), 1500, 6000) * np.exp(-t / 0.004) * 0.7
    sq = np.sin(2 * np.pi * np.cumsum(2700 + 300 * t + 25 * np.sin(2 * np.pi * 6 * t)) / SR) * np.minimum(1, t / 0.08) * np.exp(-np.maximum(t - 0.18, 0) / 0.05) * 0.25
    ph = np.cumsum(140 * (1 + 0.02 * np.sin(2 * np.pi * 5 * t))) / SR
    horn = bpf(2 * (ph % 1) - 1, 700, 2600) * (t > 0.2) * np.minimum(1, np.maximum(t - 0.2, 0) / 0.02) * np.exp(-np.maximum(t - 0.55, 0) / 0.08)
    return np.tanh((click + sq + horn * 0.9) * 1.4) * 0.8


def sfx_all_stop(ev):             # every button lets go: power-down sweep, relay clicks, one heavy clunk
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    sweep = np.sin(2 * np.pi * np.cumsum(60 + 640 * np.exp(-t / 0.18)) / SR) * np.exp(-t / 0.45) * 0.55
    hum = np.sin(2 * np.pi * 100 * t) * np.exp(-t / 0.2) * 0.2
    x, pre = impact(0.9, "")
    clicks = np.zeros(n)
    for k in range(6):
        i = int((0.01 + k * 0.022) * SR)
        m = int(0.006 * SR)
        clicks[i:i + m] += bpf(noise(m), 2500, 7000) * np.exp(-np.arange(m) / SR / 0.0012) * (0.6 - 0.08 * k)
    body = sweep + hum + clicks
    y = np.zeros(max(len(x), n + int(pre * SR)))
    y[:len(x)] += x * 0.7
    y[int(pre * SR):int(pre * SR) + n] += body
    return y, pre


def sfx_flag_rise(ev):            # a glissando up the G major scale + cloth flutter
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    x = np.zeros((n, 2))
    for k, nn in enumerate(("G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5", "D6")):
        put(x, pan2(pluck2(hz(nn), 0.6 + 0.04 * k, 3200), -0.4 + 0.1 * k), k * 0.055)
    put(x, pan2(glock(hz("G6"), 0.9, 0.5), 0.2), 9 * 0.055)
    flut = bpf(noise(n), 800, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) * np.minimum(1, t / 0.1) * np.exp(-np.maximum(t - 0.6, 0) / 0.15) * 0.18
    return x + np.stack([flut, np.roll(flut, 150)], 1)


def sfx_gear_turn(ev):            # a ratchet that turns over dur: tonal ticks + a soft low hum
    dur = max(0.3, ev.get("dur", 0) or 1.0)
    n = int((dur + 0.15) * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    k, tt = 0, 0.0
    while tt < dur:
        put(x, sfx_sel({"pitch": -5 + (k % 4 == 0) * 3}) * 0.5, tt)
        tt += 1 / 14
        k += 1
    x += np.sin(2 * np.pi * 55 * t) * np.minimum(1, t / 0.1) * np.minimum(1, np.maximum(dur - t, 0) / 0.1) * 0.12
    return x


def sfx_wall_rise(ev):            # stone slides up out of the floor, lands with a thud at +0.25 s
    n = int(0.7 * SR)
    t = np.arange(n) / SR
    rum = lpf(noise(n), 500) * np.minimum(1, t / 0.05) * (t < 0.26) * 0.7
    th = np.zeros(n)
    i = int(0.25 * SR)
    tt = t[i:] - 0.25
    th[i:] = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.18) + bpf(noise(len(tt)), 300, 2000) * np.exp(-tt / 0.02) * 0.4
    return sat(rum + th, 1.3) * 0.85


def sfx_spot_on(ev):              # theatre spotlight: heavy clunk + a faint electric hum
    n = int(1.0 * SR)
    t = np.arange(n) / SR
    clunk = np.sin(2 * np.pi * np.cumsum(70 + 120 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.12) + bpf(noise(n), 900, 4000) * np.exp(-t / 0.01) * 0.6
    hum = (np.sin(2 * np.pi * 120 * t) + 0.3 * np.sin(2 * np.pi * 240 * t)) * np.minimum(1, t / 0.05) * np.exp(-t / 0.5) * 0.12
    return (clunk + hum) * 0.8


def sfx_deny(ev):                 # two-note "nope" (E5 -> C5), soft triangle
    n = int(0.45 * SR)
    x = np.zeros(n)
    for off, nn in ((0.0, "E5"), (0.13, "C5")):
        m = int(0.22 * SR)
        tt = np.arange(m) / SR
        v = osc_tri(hz(nn), m) * np.minimum(1, tt / 0.006) * np.exp(-tt / 0.09)
        put(x, v * 0.6, off)
    return x


def sfx_pull_back(ev):            # a quick backwards swish + "nope"
    return mixlen(sfx_whoosh(0.3, -4, True) * 0.6, sfx_deny(ev) * 0.8)


def sfx_timelapse(ev):            # time rushes by: rising filtered noise + clock ticks that speed up
    dur = max(0.4, ev.get("dur", 0) or 1.5)
    n = int((dur + 0.2) * SR)
    t = np.arange(n) / SR
    u = np.clip(t / dur, 0, 1)
    nz = noise(n)
    rush = np.zeros(n)
    blk = 1024
    for i in range(0, n, blk):
        fc = 400 + 5000 * u[min(n - 1, i)] ** 1.5
        rush[i:i + blk] = bpf(nz[i:i + blk + 256], fc * 0.6, fc * 1.4)[:len(rush[i:i + blk])]
    rush *= np.sin(np.pi * u) * 0.35
    x = rush
    tt, k = 0.0, 0
    while tt < dur:
        put(x, sfx_price_tick({"pitch": 6 * (k % 2)}) * 0.6, tt)
        tt += max(0.04, 0.2 * (1 - tt / dur) ** 1.5)
        k += 1
    return x


def sfx_restyle(ev):              # poof + a G major bell arpeggio
    n = int(1.2 * SR)
    x = np.zeros((n, 2))
    t = np.arange(n) / SR
    poof = lpf(noise(n), 1800) * np.exp(-t / 0.08) * 0.6
    x += np.stack([poof, np.roll(poof, 100)], 1)
    for k, nn in enumerate(("G5", "B5", "D6", "G6")):
        put(x, pan2(bells(hz(nn), 0.9, 0.45), -0.3 + 0.2 * k), 0.05 + k * S16 / 2)
    return x


SFX = {"bub": sfx_bub, "app_ping": sfx_app_ping, "spin_up": sfx_spin_up, "sel": sfx_sel, "freeze_hit": sfx_freeze_hit, "af_lock": sfx_af_lock,
       "glance": sfx_glance, "bloom": sfx_bloom, "block": sfx_block, "trapdoor": sfx_trapdoor, "boing": sfx_boing,
       "coin_drop": sfx_coin_drop, "coin_catch": sfx_coin_catch, "sparkle": sfx_sparkle, "glint": sfx_glint, "coin_poof": sfx_coin_poof,
       "coin_slip": sfx_coin_slip, "coin_bounce": sfx_coin_bounce, "coin_roll": sfx_coin_roll, "coin_fall_far": sfx_coin_fall_far,
       "ghost": sfx_ghost, "daynight": sfx_daynight, "dizzy": sfx_dizzy, "drone": sfx_drone, "mug_place": sfx_mug_place, "glow": sfx_glow,
       "lift": sfx_lift, "price_tick": sfx_price_tick, "stamp": sfx_stamp, "scale_slam": sfx_scale_slam, "scale_tick": sfx_scale_tick,
       "card_rain": sfx_card_rain, "inflate": sfx_inflate, "tug": sfx_tug, "bag_thud": sfx_bag_thud, "house_thud": sfx_house_thud,
       "heart_pop": sfx_heart_pop,
       "lamp_tick": sfx_lamp_tick, "lamp_run": sfx_lamp_run, "button_press": sfx_button_press, "zap_small": sfx_zap_small, "zap_big": sfx_zap_big,
       "buzzer_wrong": sfx_buzzer_wrong, "scream_wave": sfx_scream_wave, "mask_pop": sfx_mask_pop, "calendar_flip": sfx_calendar_flip,
       "megaphone": sfx_megaphone, "all_stop": sfx_all_stop, "flag_rise": sfx_flag_rise, "gear_turn": sfx_gear_turn, "wall_rise": sfx_wall_rise,
       "spot_on": sfx_spot_on, "deny": sfx_deny, "pull_back": sfx_pull_back, "timelapse": sfx_timelapse, "restyle": sfx_restyle}
GAIN = {"bub": .24, "app_ping": .24, "spin_up": .30, "sel": .32, "freeze_hit": .62, "af_lock": .16, "glance": .14, "bloom": .32, "block": .27,
        "trapdoor": .40, "boing": .38, "whoosh": .30, "glock_gliss": .22, "question_ping": .30,
        "coin_drop": .20, "coin_catch": .36, "sparkle": .26, "glint": .22, "coin_poof": .30, "coin_slip": .26, "coin_bounce": .32, "coin_roll": .22,
        "coin_fall_far": .30, "ghost": .34, "daynight": .22, "dizzy": .24, "drone": .18, "mug_place": .30, "glow": .30, "lift": .24,
        "price_tick": .22, "stamp": .45, "scale_slam": .60, "scale_tick": .22, "card_rain": .26, "inflate": .26, "tug": .26, "bag_thud": .40,
        "house_thud": .40, "heart_pop": .34,
        "lamp_tick": .14, "lamp_run": .20, "button_press": .30, "zap_small": .26, "zap_big": .40, "buzzer_wrong": .34, "scream_wave": .36,
        "mask_pop": .25, "calendar_flip": .26, "megaphone": .42, "all_stop": .44, "flag_rise": .30, "gear_turn": .24, "wall_rise": .40,
        "spot_on": .38, "deny": .26, "pull_back": .26, "timelapse": .28, "restyle": .30, "heartbeat": .40}
MIX = {"music": .55, "sfx": .58, "duck_db": -10}


# ------------------------------------------------------------ SFX catalogue (machine-readable; API.md §SFX is generated from the same text)
# name: (what it sounds like, when to use it, params of S.sfx(name, t, {...}) beyond gain/pan, origin film)
SFX_DOC = {
    # lab-iso (first 3D test) — UI-ish, small
    "bub": ("soft bubbly pop with a pitch blip", "each peg / item popping in (crowds: one per 16th, walk a pentatonic)", "note: 'G5' (any note name)", "lab-iso, vox-obey L3 crowd"),
    "app_ping": ("two-note phone notification (E6 -> B6) with echo", "a screen / app / notification appears", "", "lab-iso"),
    "spin_up": ("ratchet clicks accelerating + small whoosh", "something starts spinning / a dial winds up", "", "lab-iso"),
    "sel": ("wooden knock + short sine blip", "selecting / ticking items one by one (raise pitch per item)", "pitch: semitones", "lab-iso"),
    "freeze_hit": ("double click + glassy E6 bell + low thump (1.6 s)", "time freezes / everything greys out (pair with a music stop)", "", "lab-iso"),
    "af_lock": ("two quick 2.35 kHz beeps", "camera autofocus lock, a target locks on", "", "lab-iso"),
    "glance": ("tiny upward sine chirp", "a peg glances / turns its head", "pitch: semitones", "lab-iso"),
    "bloom": ("thump + G major shimmer chord + air", "a big reveal blooms (answer object appears)", "", "lab-iso, vox-obey L7 halos"),
    "block": ("wooden knock with a pitched body", "each 3D letter block / brick lands (one per letter, pitch up the scale)", "pitch: 0..12 (+6 Hz per step)", "lab-iso, vox-loss/vox-obey letter rows"),
    "trapdoor": ("two wooden clacks + a rising saw", "a hatch / floor opens, something drops through", "", "lab-iso"),
    "boing": ("cartoon spring boing", "a hop, a bounce, a comic surprise", "", "lab-iso"),
    # vox-loss — coins and story
    "coin_drop": ("cartoon falling whistle f0 -> f1", "anything falling (chain two across the loop seam)", "dur (s), f0 (Hz, 2400), f1 (Hz, 1200)", "vox-loss L1"),
    "coin_catch": ("bright double ting + clunk, echo", "a coin / item caught or landing in a hand", "", "vox-loss L1, L8"),
    "sparkle": ("10 tiny high bells cascading (stereo)", "shine, magic, value appears; under bursts of kind 'sparkle'", "", "vox-loss, vox-obey L8"),
    "glint": ("single very high ting + air", "a glint on metal / an eye-catch", "", "vox-loss"),
    "coin_poof": ("reverse ting into a puff + blip (pre-roll 0.12 s)", "something vanishes in a poof", "", "vox-loss"),
    "coin_slip": ("quick metallic slide up + ting", "something slips out of a hand", "", "vox-loss L1"),
    "coin_bounce": ("ting + tap, pitchable", "each bounce of a falling object (lower pitch per bounce)", "pitch: semitones", "vox-loss L1"),
    "coin_roll": ("fast rattling ticks over dur", "a coin / wheel rolling away", "dur (s)", "vox-loss L1"),
    "coin_fall_far": ("long falling whistle + far-away ting", "something falls off the island into the sky", "dur (s)", "vox-loss L1"),
    "ghost": ("wobbly B4+F#5 hum + breath + reverse whoosh (stereo)", "a ghost / memory / see-through copy appears", "", "vox-loss L1, L8"),
    "daynight": ("bell + tiny whoosh (low for night, high for day)", "each half of a day/night cycle (W.sky.cycle)", "night: 0|1, pitch: 0..2", "vox-loss, vox-obey L4"),
    "dizzy": ("alternating high chirps + wobble (stereo)", "a peg spins / is dizzy / confused", "dur (s)", "vox-loss"),
    "drone": ("buzzy propeller hum panning L->R", "a toy drone / flying prop crosses the frame", "dur (s)", "vox-loss L2"),
    "mug_place": ("ceramic clunk + bell tone", "an object is set down on a desk (walk the note per object)", "note: 'D6'", "vox-loss L2"),
    "glow": ("rising G major bell arpeggio + air", "an object starts glowing / becomes precious", "", "vox-loss L3"),
    "lift": ("short whoosh + ting", "an object is lifted / picked up", "", "vox-loss"),
    "price_tick": ("click + sine tick", "a counter / price / number ticks up (raise pitch per step)", "pitch: semitones", "vox-loss L3, counters"),
    "stamp": ("paper-thwack impact (pre-roll)", "a stamp / tag slams onto something; big caption words", "", "vox-loss L3, vox-obey L3/L5"),
    "scale_slam": ("heavy impact + chiming coins + wood", "a balance scale slams to one side", "", "vox-loss L5"),
    "scale_tick": ("wooden creak + click", "a balance scale wobbles / small tilt steps", "pitch: semitones", "vox-loss L5"),
    "card_rain": ("many paper flicks over dur (stereo)", "a rain of cards / papers / studies falls", "dur (s)", "vox-loss L5"),
    "inflate": ("rising saw squeeze over dur", "something inflates / grows / a giant swells", "dur (s)", "vox-loss L5, vox-obey L5"),
    "tug": ("rope-stretch creak over dur", "a tug of war, pulling, resistance", "dur (s)", "vox-loss L6"),
    "bag_thud": ("soft heavy sack thud + coins", "a money bag / sack lands", "", "vox-loss L6"),
    "house_thud": ("wooden house drop", "a house / building lands", "", "vox-loss L6"),
    "heart_pop": ("bubbly pop + bell", "a heart pops above a peg", "", "vox-loss"),
    # vox-obey — cartoon lab
    "lamp_tick": ("music-box tick up a G pentatonic", "a lamp / button / step lights (k rises with the count)", "k: 0..1", "vox-obey L1"),
    "lamp_run": ("ticks that accelerate and climb over dur", "many lamps racing on, a road lighting up", "dur (s)", "vox-obey L1, L3, L7"),
    "button_press": ("click + thunk + beep that rises with k", "pressing a button / key (k = strength)", "k: 0..1", "vox-obey L2, L8"),
    "zap_small": ("cartoon bzzt with crackle", "a small electric zap (not painful-looking)", "k: 0..1 (brighter)", "vox-obey L2"),
    "zap_big": ("long bzzzt + spring boing + crackle tail", "the big cartoon shock", "k: 0..1", "vox-obey L2"),
    "buzzer_wrong": ("quiz-show bu-buu", "a wrong answer, an X mark", "", "vox-obey L2"),
    "scream_wave": ("slide whistle up/down with vibrato (not a voice)", "a cartoon scream / shout / alarm", "", "vox-obey L4"),
    "mask_pop": ("cork pop + ta-da glock", "a reveal: mask off, disguise dropped", "", "vox-obey L3"),
    "calendar_flip": ("riffle of paper flips over dur", "calendar pages / time passing", "dur (s)", "vox-obey L4"),
    "megaphone": ("switch click + feedback squeal + horn blare", "an order is shouted through a megaphone", "", "vox-obey L5"),
    "all_stop": ("power-down sweep + relay clicks + clunk", "everything stops at once (pair with a music stop)", "", "vox-obey L5"),
    "flag_rise": ("G major glissando + cloth flutter", "a flag / banner is hoisted", "", "vox-obey L6"),
    "gear_turn": ("ratchet ticks + low hum over dur", "gears / machinery turning", "dur (s)", "vox-obey L6"),
    "wall_rise": ("stone slide up + thud at +0.25 s", "a wall / block rises out of the floor", "", "vox-obey L2"),
    "spot_on": ("theatre spotlight clunk + hum", "a spotlight switches on", "", "vox-obey L3"),
    "deny": ("two-note 'nope' (E5 -> C5)", "refusal, a red X, someone pulls back", "", "vox-obey L3, L7"),
    "pull_back": ("backwards swish + 'nope'", "a hand / peg pulls back from a button", "", "vox-obey L4, L5, L8"),
    "timelapse": ("rising filtered rush + accelerating clock ticks", "a time-lapse / years pass", "dur (s)", "vox-obey L4"),
    "restyle": ("poof + G major bell arpeggio", "an object transforms into a new version", "", "vox-obey L4"),
}
# built into promos/studio/audio.py (render_sfx), also usable from E films (recipes: promos/studio/SPEC-vox-jam.md §11)
BUILTIN_SFX = ["tuned_pop", "glass_plink", "whoosh", "swish", "swirl_bed", "tick", "card_flip_tick", "lock_click", "impact_boom", "impact_small",
               "glass_ding", "marimba_hit", "glock_gliss", "heartbeat", "room_tone", "freeze_shutter", "crack", "shatter", "coin_spin", "step",
               "ping_stop", "zip_line", "rubber_twang", "ratchet", "needle_lock", "axis_zing", "flip_tag", "snap_pluck", "plinko_ping", "reticle",
               "reticle_miss", "dial_bells", "heart_fill", "question_ping", "confetti_pop", "shimmer", "scribble", "thud", "swell"]
assert set(SFX_DOC) == set(SFX), sorted(set(SFX) ^ set(SFX_DOC))
