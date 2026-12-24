"""8 秒プロトタイプの音。すべて numpy の合成（外部音源・生成 AI・既存楽曲なし）。score[<film id>](put 関数) が場面の出来事に音を置く。"""
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import audio as A
from audio import SR, hz, noise, bpf, lpf, hpf, pan2, reverb, delay

D = 8.0
N = int(D * SR)


class Bus:
    def __init__(s):
        s.dry, s.wet = np.zeros((N + SR * 2, 2)), np.zeros((N + SR * 2, 2))

    def __call__(s, t, x, g=1.0, pan=0.0, wet=0.0):
        x = np.asarray(x, float)
        x = A.pan2(x, pan) if x.ndim == 1 else x
        A.put(s.dry, x, t, g)
        if wet:
            A.put(s.wet, x, t, g * wet)


def hit(p, t, g=1.0, variant=""):
    x, pre = A.impact(1, variant)
    p(t - pre, x, .55 * g, 0, .15)


def paper(dur=.35, bright=1.0):          # 紙がこすれる・めくれる
    n = int(dur * SR); t = np.arange(n) / SR; e = np.sin(np.pi * (t / dur) ** .6) ** 1.3
    cr = np.interp(t, np.arange(0, dur + .01, .006), np.random.default_rng(int(dur * 1e4)).random(len(np.arange(0, dur + .01, .006))) ** 2.2)
    return bpf(noise(n), 1400, 9000 * bright) * e * (.35 + cr) * .9


def swipe(dur=.26):                      # マーカーが走る
    n = int(dur * SR); t = np.arange(n) / SR
    return bpf(noise(n), 2400, 6200) * np.sin(np.pi * t / dur) ** .7 * .5 + A.tone_sweep(500, 900, dur)[:n] * np.sin(np.pi * t / dur) * .06


def step(g=1.0):
    n = int(.09 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 95 * t) * np.exp(-t / .03) + bpf(noise(n), 700, 3200) * np.exp(-t / .016) * .5) * g


def static(dur, lo=600, hi=9000):
    return bpf(noise(int(dur * SR)), lo, hi) * .3


def bass(p, prog, bpm, t0, t1, g=.5, pat=(0, 1.5, 2, 3)):
    b = 60 / bpm; i = 0; t = t0
    while t < t1 - .01:
        f = hz(prog[i % len(prog)])
        for k in pat:
            if t + k * b < t1:
                p(t + k * b, A.sub_bass(f, b * .8), g)
        t += 4 * b; i += 1


def drums(p, bpm, t0, t1, g=.5, kick=(0, 2), snare=(1, 3), hats=.5):
    b = 60 / bpm; t = t0
    while t < t1 - .01:
        for k in kick: t + k * b < t1 and p(t + k * b, A.kick(.8), g)
        for k in snare: t + k * b < t1 and p(t + k * b, A.clap(.7), g * .8, 0, .1)
        k = 0
        while k < 4 and hats:
            t + k * b < t1 and p(t + k * b, A.hat(.6 if k % 1 else .9), g * .8, .2)
            k += hats
        t += 4 * b


def p02(p):                              # 120 BPM。乾いたビートと木の音、紙の音を前に
    drums(p, 120, 0, 6.0, .42); drums(p, 120, 7.0, 8, .42)
    bass(p, ["D2", "D2", "Bb1"], 120, 0, 6.0, .42, (0, .75, 1.5, 2.5, 3)); bass(p, ["D2"], 120, 7.0, 8, .42)
    for i, n in enumerate("D4 A4 F4 A4 D4 A4 G4 A4".split() * 3):
        if i * .25 < 6: p(i * .25, A.marimba(hz(n), .5), .26, -.35 + .1 * (i % 8), .2)
    for t in (.05, .24, .43, .62): p(t, step(), .5, .4)
    p(.16, swipe(.3), .8, -.2); p(.84, A.sfx_tuned_pop("D6"), .55, .3); p(1.14, A.sfx_whoosh(.42), .55, .4); p(1.56, A.sfx_thud(3), .9, .4); p(1.58, step(), .8, .4)
    p(1.92, paper(.5), 1.1); p(2.2, A.sfx_tuned_pop("A5"), .4, -.5); p(2.56, paper(.24), .8, -.5); p(2.98, swipe(.16), .7); p(3.02, A.sfx_thud(), .5)
    for i in range(4): p(3.02 + i * .125, A.marimba(hz(["A5", "C6", "D6", "F6"][i]), .5), .5, .4 - i * .3, .3); p(3.06 + i * .125, A.sfx_lock_click(), .4, .4 - i * .3)
    p(3.2, swipe(.26), .8); p(3.98, A.sfx_whoosh(.4), .7); p(4.16, A.sfx_thud(-2), .7)
    for i in range(16): p(4.42 + i * .083, A.sfx_tuned_pop("D5", [0, 3, 5, 7, 10, 12, 15, 17][i % 8] + (i // 8) * 5), .22 + i * .012, np.sin(i) * .7)
    p(4.86, swipe(.3), .9); p(5.0, swipe(.24), .8); [p(4.98 + i * .055, A.sfx_thud(5), .35) for i in range(5)]
    p(5.86, paper(.55), 1.3); p(6.16, A.sfx_thud(), .6, .2); p(6.26, A.sfx_thud(-3), .6, .2); p(6.35, A.riser(.45), .35)
    for i, t in enumerate((6.76, 6.86)): p(t, A.glock(hz(["D6", "D6"][i]), 1.0), .5, .3, .4); p(t, A.sfx_whoosh(.35, 5), .4, .3)
    p(7.12, A.bells(hz("A5"), .9), .45, 0, .4); hit(p, 7.32, .9, "stamp"); p(7.46, A.sfx_lock_click("heavy"), .7); p(7.5, A.marimba(hz("D5"), .5), .5, 0, .3)


def p03(p):                              # 低い持続音と間。衝撃は二つだけ
    t = np.arange(N) / SR
    dr = (np.sin(2 * np.pi * 55 * t) + .6 * np.sin(2 * np.pi * 55.6 * t) + .3 * np.sin(2 * np.pi * 82.5 * t)) * (.8 + .2 * np.sin(2 * np.pi * .4 * t)); p(0, lpf(dr, 260), .20)
    p(0, static(8, 3000, 11000), .045); p(0, np.sin(2 * np.pi * 7600 * t), .004)
    p(0, A.pad([hz("A3"), hz("C4"), hz("E4")], 2.2, 900), .9, 0, .5); hit(p, .02, .7)
    for i in range(5): p(.52 + i * .22, step(), .42, .8 - i * .13, .3)
    for i in range(0, 4): p(i * .5 + .25, A.clock_tick(i % 2 == 1), .55, -.4, .3)
    for c in (2.1, 4.0, 6.0): p(c - .06, static(.17, 300, 12000), 1.0); p(c, A.sfx_thud(-5), .8)
    for i in range(26):
        u = (i / 26) ** .5; p(2.16 + u * 1.66, A.sfx_tuned_pop("A4", i * .55), .10 + .006 * i, np.sin(i * 1.7) * .6, .2)
    p(2.4, A.riser(1.55), .55); p(2.42, A.tone_sweep(110, 330, 1.4) * np.linspace(0, 1, int(1.4 * SR)), .12)
    p(4.12, A.tone_sweep(900, 1400, .24) * np.linspace(1, 0, int(.24 * SR)), .10, -.3, .4); p(4.72, A.sfx_whoosh(.32, 0, False, True), .6, -.2); hit(p, 4.86, .85)
    for i in range(3): p(4.88 + i * .1, A.bell(hz(["A4", "C5", "E5"][i]), .9), .35, .1 - i * .3, .5)
    p(5.28, A.sfx_lock_click("heavy"), .6); p(4.0, A.pad([hz("A2"), hz("E3"), hz("G3")], 2.1, 700), 1.0, 0, .4)
    for i in range(5): p(6.12 + i * .13, static(.09, 1200, 10000), .8, .8 - i * .3); p(6.12 + i * .13, A.tone_sweep(700 - i * 80, 220, .1), .10, .8 - i * .3)
    p(6.88, A.sfx_lock_click("heavy"), 1.0, -.3); p(6.94, A.sfx_thud(-6), 1.0, -.3, .3); p(7.0, A.bell(hz("A3"), 1.4), .8, 0, .7); p(7.32, A.bell(hz("Eb4"), .8), .32, .1, .8)


def p01(p):                              # ラジオの帯域に狭めた音。同調すると澄む
    t = np.arange(int(2.0 * SR)) / SR; lock = np.clip((t - 1.42) / .3, 0, 1)
    p(0, static(2.0, 500, 4200) * (1 - lock * .93) * (.7 + .3 * np.sin(2 * np.pi * 3 * t)), 1.2)
    f = np.interp(t, [0, .15, .55, .95, 1.18, 1.42, 1.7], [300, 900, 1700, 420, 1500, 700, 440]); p(0, np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - lock * .5) * np.minimum(1, t * 8) * np.clip((2.0 - t) * 4, 0, 1), .10)
    for i, tt in enumerate((.15, .55, .95)): p(tt, A.sfx_lock_click(), .35)
    p(1.6, A.sfx_lock_click("heavy"), .8); b = 60 / 104
    mel = "A4 . C5 A4 E5 . D5 C5 B4 . C5 D5 E5 . . . A4 . C5 E5 D5 . B4 . A4".split()
    for i, n in enumerate(mel):
        tt = 1.73 + i * b / 2
        if n != "." and tt < 7.9: x = A.osc_saw(hz(n), int(.42 * SR)) + .5 * np.sin(2 * np.pi * hz(n) * 2 * np.arange(int(.42 * SR)) / SR); e = A.adsr(len(x), .02, .1, .6, .12, .28); p(tt, bpf(x, 420, 2600) * e, .16, 0, .25)
        if tt < 7.8 and i % 2 == 0: p(tt, A.ks_pluck(hz(["A2", "E3", "A2", "E3", "D3", "A2", "E3", "B2"][i // 2 % 8]), .4), .34, -.1, .15)
        if tt < 7.8 and i % 4 == 2: p(tt, A.shaker(1), .7, .2)
    p(1.92, paper(.55), .9)
    for i in range(6): [p(2.66 + i * .30 + k * .15, step(), .26, .5 - i * .1) for k in range(4)]
    for i in range(5): p(2.69 + i * .12, A.sfx_lock_click("heavy"), .62, .5); p(2.69 + i * .12, A.sfx_thud(4), .35, .5)
    for i in range(21): p(3.26 + i * .0385, A.sfx_lock_click(), .16, .2)
    p(4.3, A.sfx_thud(-4), 1.1, -.4); p(5.02, paper(.5), 1.1)
    p(5.46, A.tone_sweep(180, 760, .5) * np.linspace(.2, 1, int(.5 * SR)), .16, -.4); p(5.98, A.sfx_lock_click("heavy"), .9, -.4)
    for i in range(6): p(5.95 + i * .055, A.clock_tick(i % 2 == 0), .32, -.4)
    p(6.3, A.sfx_whoosh(.6, -4), .4); p(6.84, A.bells(hz("A4"), 1.2), .5, 0, .5); p(7.4, A.bells(hz("E5"), .9), .32, 0, .5); p(0, static(8, 900, 5200), .06)


def p04(p):                              # 跳ねるポップ。1.6 秒で止めて、翻訳機の走査音
    bp = 126; b = 60 / bp
    for i in range(3): p(i * b, A.ks_pluck(hz(["C4", "E4", "G4"][i]), .4), .5, -.2); p(i * b + b / 2, A.ks_pluck(hz("C5"), .3), .32, .2)
    p(0, A.sfx_tuned_pop("C5"), .5); p(.92, A.tone_sweep(900, 1250, .09), .14, .3); p(1.02, A.tone_sweep(900, 1300, .09), .14, .3); p(1.3, A.sfx_tuned_pop("G5", -5), .3, .4)
    n = int(1.04 * SR); t = np.arange(n) / SR; p(1.62, (np.sign(np.sin(2 * np.pi * (320 + 500 * t) * t)) * .3 + np.sin(2 * np.pi * 1200 * t) * (np.sin(2 * np.pi * 15 * t) > 0) * .5) * np.sin(np.pi * t / 1.04) ** .4, .15); p(1.62, A.sfx_whoosh(1.0), .5)
    for i in range(11): p(1.66 + i * .09, A.sfx_tuned_pop("E5", i), .2, -.3 + i * .06)
    hit(p, 2.72, 1.0, "stamp"); [p(2.72, A.osc_saw(hz(x), int(.4 * SR)) * np.exp(-np.arange(int(.4 * SR)) / SR / .16), .10, 0, .2) for x in ("C4", "Eb4", "Gb4", "A4")]
    drums(p, bp, 3.2, 6.45, .5, (0, 1, 2, 3), (1, 3), .5); bass(p, ["C2", "Ab1"], bp, 3.2, 6.45, .45, (0, .5, 1, 1.5, 2, 2.5, 3, 3.5))
    k = 0; tt = 3.3
    while tt < 4.88: p(tt, A.sfx_tuned_pop("C5", k * .7), .34, np.sin(k * 1.1) * .7); tt += max(.05, .2 - k * .009); k += 1
    p(4.82, A.sfx_whoosh(.36), .8)
    for i in range(3): p(5.12 + i * .24, A.sfx_whoosh(.2, 4), .4, [-.6, .6, -.6][i]); p(5.32 + i * .24, A.marimba(hz(["C5", "E5", "G5"][i]), .5), .75, 0, .3); p(5.32 + i * .24, A.sfx_thud(2), .5)
    p(6.36, A.tone_sweep(700, 180, .34) * np.linspace(1, .2, int(.34 * SR)), .22)
    for i, x in enumerate("G4 E4 G4 C5".split()): p(6.68 + i * b, A.ks_pluck(hz(x), .5), .5, -.2 + i * .1, .25)
    for i in range(12): p(6.56 + i * .035 + (.11 if i > 5 else 0), A.sfx_tuned_pop("C6", [0, 2, 4, 7, 9, 12][i % 6] - 12), .15)
    p(7.62, A.glock(hz("C6"), .4), .45, 0, .3)


def r10(p):                              # 点の動きにだけ音がある。長い余韻
    p(0, A.pad([hz("D3"), hz("A3"), hz("E4")], 8.0, 700), .8, 0, .5); sc = "D5 E5 A5 B5 D6 E6 F#6 A6".split()
    p(.36, A.ep(hz("D5"), 1.6), 1.0, -.2, .7)
    for i in range(30): u = i / 30; p(1.05 + u ** .75 * 1.25, A.glock(hz(sc[(i * 3) % 8]), .7), .06 + .05 * u, np.sin(i * 2.3) * .7, .8)
    p(1.5, A.sfx_swell(1.6), .35, 0, .4); p(2.7, A.ep(hz("A3"), 2.0), .9, 0, .6); p(2.7, A.ep(hz("F#4"), 2.0), .6, 0, .6)
    n = int(.6 * SR); p(4.02, bpf(noise(n), 300, 1500) * np.sin(np.pi * np.arange(n) / n) ** 2, .35, 0, .4); p(4.55, A.ep(hz("D4"), 1.2), .7, -.6, .5); p(4.55, A.ep(hz("E4"), 1.2), .7, .6, .5)
    for i in range(22): u = (i / 23) ** .62; p(5.1 + .95 * u, A.glock(hz(sc[i % 8]), .5), .11, -.4 + .9 * i / 22, .7)
    p(6.0, A.ep(hz("D6"), 1.8), .8, -.4, .8); p(6.0, A.sub_bass(hz("D2"), 1.2), .22)
    for i in range(16): p(7.14 + i * .032, A.glock(hz(sc[7 - i % 8]), .4), .05, np.sin(i) * .6, .7)


def scratch(dur, g=1.0):                 # ペンが紙をこする
    n = int(dur * SR); t = np.arange(n) / SR; m = np.interp(t, np.arange(0, dur + .06, .045), .35 + .65 * np.random.default_rng(int(dur * 999) + 3).random(len(np.arange(0, dur + .06, .045))))
    return bpf(noise(n), 2200, 7600) * m * np.minimum(1, np.minimum(t, dur - t) / .015) * .42 * g


def pluck_line(p, notes, t0, dt, g=.4, inst=None, wet=.2, end=7.9):
    for i, n in enumerate(notes.split()):
        if n != "." and t0 + i * dt < end:
            p(t0 + i * dt, (inst or (lambda f: A.ks_pluck(f, .5)))(hz(n)), g, .25 * np.sin(i * 1.3), wet)


def r01(p):
    rng = np.random.default_rng(1); d = sorted(np.hypot((k % 5) - 1, k // 5 - 2) for k in range(30))
    for i in range(16): p(i * .5, A.rim(.7), .22, -.3 if i % 2 else .3, .2)
    p(.62, A.marimba(hz("C5"), .8), .9, -.2, .3); p(.62, A.sfx_lock_click(), .5)
    sc = ["C4", "E4", "G4", "A4", "C5", "D5", "E5", "G5"]
    for i, x in enumerate(d[1:]): p(1.36 + x * .27, A.marimba(hz(sc[int(x * 1.6) % 8]), .5), .30, rng.uniform(-.6, .6), .25); p(1.38 + x * .27, A.sfx_lock_click(), .16, rng.uniform(-.6, .6))
    p(3.4, A.sfx_whoosh(.6, -3), .35); p(3.85, A.sfx_whoosh(.6, 0), .35)
    for i in range(12): p(3.9 + i * .05, A.clock_tick(i % 2 == 0), .35, rng.uniform(-.7, .7))
    for i, n in enumerate(("C4", "G4", "E5")): p(4.5 + i * .25, A.marimba(hz(n), .9), .7, -.4 + i * .4, .3)
    p(5.72, A.marimba(hz("F#4"), .8), .8, .3, .3)
    for i, x in enumerate(d[1:]): p(6.3 + x * .21, A.marimba(hz(sc[7 - int(x * 1.6) % 8]), .4), .24, rng.uniform(-.6, .6), .25)
    p(6.6, A.sfx_whoosh(.9, -5), .3)


def r02(p):
    for i, t in enumerate((.35, .85, 1.35)): p(t, A.marimba(hz(["E5", "D5", "C5"][i]), .4), .7, 0, .2); p(t, A.clock_tick(i % 2 == 1), .8)
    p(0, A.sfx_tuned_pop("G5"), .4); p(1.86, A.sfx_whoosh(.35), .6); p(2.2, A.sfx_tuned_pop("C5"), .5)
    bass(p, ["C2", "F2"], 120, 2.0, 7.9, .32, (0, 1.5, 2.5)); drums(p, 120, 2.0, 7.9, .22, (0, 2), (1, 3), .5)
    for i in range(12): p(2.3 + i * .165 + .4, A.sfx_tuned_pop("C5", [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i]), .32, .4, .15)
    p(4.4, paper(.25), .7)
    for i in range(12): p(4.68 + i * .165 + .4, A.sfx_tuned_pop("C5" if i % 2 else "G4", [0, 4, 7, 9][i % 4]), .32, .5 if i % 2 == 0 else -.5, .15)
    p(6.52, A.sfx_whoosh(.35, 3), .5)
    for i in range(15): p(6.7 + i * .02, A.sfx_tuned_pop("E5", i * .5), .12, -.6 + i * .08)
    p(6.98, A.bells(hz("C5"), .9), .5, 0, .4); p(6.98, A.bells(hz("E5"), .9), .35, 0, .4)


def r03(p):
    for t0, d, ch in ((0, 4.3, ("Bb2", "F3", "D4")), (4.1, 2.2, ("G2", "D3", "Bb3")), (6.0, 2.0, ("Eb3", "Bb3", "G4"))): p(t0, A.pad([hz(x) for x in ch], d + .5, 850), 1.0, 0, .5)
    pluck_line(p, "F4 . Bb4 . D5 . C5 . Bb4 . F4 . D4 . . .", .1, .27, .55, lambda f: A.ep(f, 1.6), .6, 4.1)
    for t in (.7, 1.25, 1.8): p(t, step(), .22, -.5, .3)
    for t in (2.6, 3.5): p(t, A.sfx_heartbeat(), .5)
    n = int(2.1 * SR); u = np.arange(n) / n; p(4.1, bpf(noise(n), 350, 1500) * np.sin(np.pi * u) ** .8 * (.6 + .4 * np.sin(u * 14)), .35, 0, .3); p(4.12, A.sfx_thud(-7), .7, 0, .4)
    pluck_line(p, "G5 . D5 . Bb4", 4.45, .3, .3, lambda f: A.ep(f, 1.8), .9)
    for t in (4.6, 5.0, 5.4): p(t, step(), .25, -.6, .4)
    pluck_line(p, "G4 Bb4 D5 F5", 6.3, .3, .5, lambda f: A.ep(f, 1.8), .6); p(6.9, A.sfx_heartbeat(), .5); p(7.5, A.sfx_heartbeat(), .4)


def r04(p):
    pluck_line(p, "C4 E4 G4 E4 A4 G4 E4", 0, .2, .6, None, .05, 1.45)
    for i in range(5): p(.05 + i * .3, step(), .5, .3 - i * .1)
    p(1.5, A.sfx_thud(-2), 1.0); p(1.5, A.ks_pluck(hz("C3"), .3), .7); p(2.24, A.rim(1), 1.0); p(2.24, A.sfx_thud(6), .5)
    p(2.92, A.sfx_tuned_pop("E5"), .7, .3)
    for k in range(6): p((3.36 if k == 0 else 3.62 + k * .19), A.sfx_tuned_pop("C5", -k), .6, .3 - k * .1); p((3.36 if k == 0 else 3.62 + k * .19) + .04, A.ks_pluck(hz(["G3", "F3", "E3", "D3", "C3", "B2"][k]), .3), .55)
    p(5.2, A.sfx_thud(-3), .9); [p(5.42, A.ks_pluck(hz(x), .7), .5) for x in ("C4", "Eb4", "F#4")]; p(5.3, scratch(.22), .7)
    p(6.7, A.rim(1), .8); p(7.2, A.sfx_tuned_pop("G4"), .7, .2)
    for i, n in enumerate(("G3", "C4")): p(7.45 + i * .2, A.ks_pluck(hz(n), .35), .8)


def r05(p):
    p(0, A.pad([hz("D3"), hz("A3"), hz("E4")], 6.2, 900), .8, 0, .4); p(6.0, A.pad([hz("G2"), hz("D4"), hz("B4")], 2.2, 1300), 1.0, 0, .4)
    for i in range(3): p(.75 + i * .34, A.ep(hz(["A4", "F4", "D4"][i]), .8), .6, -.4, .4)
    for i in range(6): p(.52 + i * .21, A.ep(hz(["D5", "E5", "F#5", "A5", "B5", "D6"][i]), .7), .42, .4, .4)
    p(1.72, A.sfx_whoosh(.6, 2), .35); p(2.34, A.sfx_tuned_pop("A5"), .35); p(2.62, A.tone_sweep(220, 660, .68) * np.linspace(.2, 1, int(.68 * SR)) * np.linspace(1, .4, int(.68 * SR)), .12, 0, .4)
    for i, n in enumerate("A5 F#5 D5 B4 A4 F#4 D4".split()): p(3.4 + 1.3 * (i / 7) ** .55, A.ep(hz(n), .9), .5, -.3, .5)
    for i, n in enumerate("D4 A4 B4 D5 E5 F#5 A5 D6".split()): p(4.55 + 1.35 * (i / 8) ** .7, A.ep(hz(n), .9), .5, .3, .5)
    p(5.9, A.bells(hz("D6"), 1.2), .4, .3, .5); p(6.2, A.ep(hz("G4"), 1.8), .9, 0, .5); p(6.2, A.sub_bass(hz("G1"), 1.6), .4); p(7.0, A.ep(hz("B4"), 1), .5, 0, .6)


def r06(p):
    pluck_line(p, "G3 D4 G4 B4 D4 G4 E3 B3 E4 G4 B3 E4 C3 G3 C4 E4 G3 C4 D3 A3 D4 F#4 A3 D4 G3 D4 G4 B4 D5 G5", 0, .262, .42)
    for a, b in ((0, .45), (.5, .82), (.88, 1.18), (1.24, 1.54), (1.62, 2.12), (2.22, 2.68), (2.75, 3.05), (3.05, 3.6), (3.66, 4.2), (4.26, 4.7), (4.96, 5.34), (5.34, 5.5), (5.56, 6.1), (6.62, 7.3), (7.3, 7.5)): p(a, scratch(b - a), .55, .1)
    for t in (2.02, 4.05, 5.95): p(t + .05, A.sfx_whoosh(.6, -2), .45)
    for t in (2.1, 4.16): p(t, A.sfx_tuned_pop("D5"), .4)
    p(7.3, A.bells(hz("G5"), .7), .35, 0, .3)


def r07(p):
    pluck_line(p, "A4 . E5 . C5 . B4 . A4 . E4 . F4 . A4 . C5 . E5 . D5 . C5 . G4 . B4 . C5 . E5", .05, .25, .5, lambda f: A.musicbox(f, 1.4), .5)
    for t0, ch in ((0, ("A2", "E3", "C4")), (2, ("F2", "C3", "A3")), (4, ("C3", "G3", "E4")), (6, ("G2", "D3", "B3"))): p(t0, A.pad([hz(x) for x in ch], 2.5, 700), .8, 0, .4)
    n = int(4.3 * SR); u = np.arange(n) / n; p(1.9, bpf(noise(n), 250, 1300) * np.sin(np.pi * u) ** .6 * (.55 + .45 * np.sin(u * 4.3 * 2.2)), .42, 0, .2)
    for i in range(5): p(3.0 + i * .3, A.glock(hz(["E5", "A5", "C6", "E6", "A6"][i]), .9), .28, -.7 + i * .2, .6)
    p(6.4, A.sfx_swell(.7), .4); p(6.98, A.glock(hz("C6"), 1.0), .4, .4, .5); p(6.98, A.glock(hz("E6"), 1.0), .3, .4, .5); p(6.95, A.sfx_thud(4), .3, .4)


def r08(p):
    drums(p, 124, 0, 7.9, .36, (0, 1, 2, 3), (1, 3), .5); bass(p, ["F2", "Db2", "Ab2", "Eb2"], 124, 0, 7.9, .42, (0, .75, 1.5, 2.25, 3, 3.5))
    pluck_line(p, "F4 Ab4 C5 F5 C5 Ab4 Eb5 C5 " * 5, 0, 60 / 124 / 2, .28, lambda f: A.pluck(f, .3), .25)
    for i in range(18): p(.1 + i * .135 + .7, A.sfx_tuned_pop("C5", (i % 6) * 2), .2, np.sin(i * 2) * .7)
    p(2.05, A.sfx_whoosh(.7, -4, False, True), .8); p(2.6, A.sfx_lock_click("heavy"), .5)
    for i in range(30): p(2.85 + i * .038, A.sfx_thud(3 + i * .2), .16, np.sin(i) * .4)
    p(4.02, A.sfx_whoosh(.5, 3), .7); hit(p, 4.36, .5)
    for i in range(9): p(4.6 + i * .17, A.sfx_whoosh(.5, 6), .22, .7 - i * .1); p(5.3 + i * .17, A.sfx_tuned_pop("F5", i), .22, -.4)
    p(6.25, A.sfx_whoosh(.4, 0, True), .7); hit(p, 6.52, .6); p(6.95, A.bells(hz("C6"), .9), .5, .3, .4); p(6.95, A.bells(hz("F5"), .9), .5, 0, .4)


def r09(p):
    for i in range(32): p(i * .25, A.clock_tick(i % 2 == 1), .42 if i % 4 else .6, .3 if i % 2 else -.3, .1)
    for i, n in enumerate(("D2", "D2", "Bb1", "D2")): p(i * 2, A.sub_bass(hz(n), 1.6), .35)
    pluck_line(p, "D4 . . A4 . . F4 . D4 . . A4 . . C5 .", 0, .5, .4, lambda f: A.ep(f, 1.2), .4)
    for k in range(3): p(.22 + k * .34, swipe(.28), .9, -.3); p(.24 + k * .34, swipe(.28), .7, .3); p(.5 + k * .34, A.sfx_lock_click("heavy"), .6)
    p(1.86, paper(.45), 1.0); p(2.1, paper(.3), .9, -.4); p(2.28, paper(.3), .9, .4); p(2.4, A.sfx_thud(), .6)
    p(2.74, scratch(.4), 1.0, .2); p(3.06, A.sfx_lock_click(), .5); p(3.9, A.sfx_whoosh(.5), .6)
    for i, t in enumerate((4.32, 4.92, 5.38)): p(t, A.marimba(hz(["D4", "F4", "A4"][i]), .7), .7, 0, .3); i and p(t - .3, scratch(.28), .6)
    p(5.5, swipe(.24), .9); p(6.08, paper(.45), 1.1); p(6.72, scratch(.24), 1.0, -.3); p(6.94, A.bells(hz("D5"), .9), .5, 0, .4); p(6.92, A.sfx_thud(), .6); p(7.2, A.rim(.8), .5); p(7.4, A.rim(.8), .5)


def a05(p):
    pluck_line(p, "C4 G4 E4 G4 A3 E4 C4 E4 F3 C4 A3 C4 G3 D4 B3 D4 C4 G4 E4 G4 . . . . A3 . C4 . E4 . G4", 0, .25, .42)
    for a, b in [(0, .34), (.36, .92), (.92, 1.2)] + [(1.3 + i * .39, 1.64 + i * .39) for i in range(5)] + [(3.36, 3.9), (3.94, 4.16), (4.16, 4.52), (4.52, 4.92), (6.12, 6.5), (6.5, 6.95), (6.95, 7.3), (7.32, 7.7)]: p(a, scratch(b - a), .75, .1)
    for i in range(9): n = int(.085 * SR); p(5.2 + i * .092, lpf(bpf(noise(n), 300, 2600), 2200) * np.sin(np.pi * np.arange(n) / n), .75, .5 - i * .1)
    for i in range(5): p(1.62 + i * .39, A.sfx_tuned_pop("C5", i * 2), .28, -.1 + i * .15)
    p(4.92, A.bells(hz("E5"), .6), .4, 0, .3); p(7.3, A.ks_pluck(hz("Eb4"), .5), .5)


def a15(p):
    for i in range(32): p(i * .25, A.shaker(1), .45 if i % 2 else .7, .2)
    for i, n in enumerate("C3 G3 A3 F3 C3 G3 C3 C3".split()): p(i, A.sub_bass(hz(n) / 2, .7), .36); p(i, A.marimba(hz(n), .9), .5, 0, .2)
    sc = [0, 2, 4, 7, 9, 12, 14, 16]
    for i in range(4, 24): p(.28 + (i - 4) * .125 + .4, A.marimba(hz("C5") * 2 ** (sc[(i - 4) % 8] / 12), .35), .34, -.5 if i in (7, 13, 19) else .5, .15)
    p(3.36, A.sfx_whoosh(.6), .5); p(3.95, A.sfx_lock_click("heavy"), .6)
    for i in range(24): p(4.16 + i * .068 + .38, A.marimba(hz("G4") * 2 ** (sc[i % 8] / 12), .3), .24, .5 if (i * 7 + 3) % 24 >= 12 else -.5, .15)
    p(6.2, swipe(.4), .8, .3); p(6.6, A.bells(hz("C5"), 1.0), .5, 0, .4); p(6.6, A.bells(hz("G5"), 1.0), .35, 0, .4)


SCORE = {"R01-queue": r01, "R02-queue": r02, "R03-queue": r03, "R04-queue": r04, "R05-queue": r05, "R06-queue": r06, "R07-queue": r07, "R08-queue": r08, "R09-queue": r09, "A05-queue": a05, "A15-queue": a15,
         "P02-queue": p02, "P03-queue": p03, "P01-queue": p01, "P04-honne": p04, "R10-queue": r10}
LUFS = {"R10": -19, "R03": -17}


def make(film, dst):
    A.RNG = np.random.default_rng(20261224)
    p = Bus(); SCORE[film](p)
    x = p.dry + reverb(p.wet, "hall", 1.0) * .9
    if film.startswith("P01"):           # 真空管ラジオの帯域
        x = np.stack([A.sat(bpf(x[:, c], 170, 5200), 1.2) for c in (0, 1)], 1); x = x * .35 + x.mean(1, keepdims=True) * .65
    x = x[:N]; f = int(.09 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; x[:96] *= np.linspace(0, 1, 96)[:, None]
    x = np.tanh(x / (np.percentile(np.abs(x), 99.7) + 1e-9) * .8) * .8
    wavfile.write(dst, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
