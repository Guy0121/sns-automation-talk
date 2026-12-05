#!/usr/bin/env python3
"""Print treatments for collage parts (deterministic, local, no API).

  python3 print_fx.py duotone SRC DST --ink #1B1B1B --tint #2F5D7C --paper #EFE8D8 [--cell 7] [--angle 45] [--shift 3,2] [--crop l,t,r,b]
      Two-ink print: a flat tint plate (soft, slightly misregistered like a riso pass) under an amplitude-modulated
      halftone of the ink plate on a rotated screen. Gives a printed, hand-made surface instead of a glossy photo.
      --spot-hue 140,200 --spot-ink #1FA58C keeps one hue as a flat third ink (a lit signal, a red stamp) on top of the halftone.
      --crop takes fractions of the width/height (e.g. .16,.10,.84,.88) to drop a frame the image model drew around the photo.
  python3 print_fx.py sticker SRC DST [--border 14] [--paper #FBF8F0]
      Cut-out sticker: the alpha is dilated into a white paper border with a slightly rough edge.
"""
import argparse
import math

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def duotone(src, dst, ink, tint, paper, cell=7, angle=45, shift=(3, 2), tint_strength=0.75, gamma=1.0, crop=None, spot_hue=None, spot_ink=None, mosaic=0):
    im = Image.open(src)
    if crop:
        W0, H0 = im.size
        im = im.crop((round(crop[0] * W0), round(crop[1] * H0), round(crop[2] * W0), round(crop[3] * H0)))
    if im.mode in ("RGBA", "LA", "P"):          # transparent areas print as paper, not black
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, hexrgb(paper) + (255,))
        bg.alpha_composite(im)
        im = bg
    if mosaic:                                  # "low resolution" look: N square blocks across, nearest-neighbour back up
        W0, H0 = im.size
        n = max(2, int(mosaic)); m = max(1, round(n * H0 / W0))
        im = im.convert("RGB").resize((n, m), Image.BOX).resize((W0, H0), Image.NEAREST)
    rgb = im.convert("RGB")
    im = im.convert("L")
    W, H = im.size
    lum = np.asarray(im).astype(np.float32) / 255.0
    lum = np.clip(lum, 0, 1) ** gamma
    ss = 2                                  # supersample for round dots
    # tint plate: smooth, darker where the image is darker, offset a few pixels
    tint_a = (1 - lum) * tint_strength
    tint_a = np.roll(np.roll(tint_a, shift[1], axis=0), shift[0], axis=1)
    base = np.ones((H, W, 3), np.float32) * np.array(hexrgb(paper), np.float32)
    t = np.array(hexrgb(tint), np.float32)
    base = base * (1 - tint_a[..., None]) + t * tint_a[..., None]
    # ink plate: AM halftone on a rotated screen, dot area ~ darkness^1.2 (keeps highlights clean)
    big = Image.new("L", (W * ss, H * ss), 0)
    d = ImageDraw.Draw(big)
    a = math.radians(angle)
    ca, sa = math.cos(a), math.sin(a)
    step = cell * ss
    R = int(math.hypot(W, H) * ss / step) + 2
    sm = Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(cell / 2))
    sl = np.asarray(sm).astype(np.float32) / 255.0
    for i in range(-R, R):
        for j in range(-R, R):
            cx = (i * ca - j * sa) * step + W * ss / 2
            cy = (i * sa + j * ca) * step + H * ss / 2
            if cx < -step or cy < -step or cx > W * ss + step or cy > H * ss + step:
                continue
            x, y = int(min(max(cx / ss, 0), W - 1)), int(min(max(cy / ss, 0), H - 1))
            dark = (1 - sl[y, x]) ** 1.2
            if dark < 0.04:
                continue
            r = step * 0.5 * math.sqrt(dark) * 1.12
            d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    dots = np.asarray(big.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255.0 * 0.92
    out = base * (1 - dots[..., None]) + np.array(hexrgb(ink), np.float32) * dots[..., None]
    if spot_hue:   # third ink: pixels of one hue (and their glow centre) printed flat in spot_ink, slightly misregistered
        hsv = np.asarray(rgb.convert("HSV")).astype(np.float32)
        h, sat, val = hsv[..., 0] * 360 / 255, hsv[..., 1] / 255, hsv[..., 2] / 255
        lo, hi = spot_hue
        m = ((h >= lo) & (h <= hi) & (sat > .22) & (val > .25)).astype(np.uint8) * 255
        k = max(3, int(min(W, H) * .012) | 1)
        from scipy.ndimage import binary_fill_holes   # the over-exposed core of a lit lamp has no hue: fill it
        m = np.asarray(Image.fromarray(m).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.MinFilter(k))) > 127
        mi = Image.fromarray(binary_fill_holes(m).astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(1.2))
        sm_ = np.asarray(mi).astype(np.float32) / 255 * 0.92
        sm_ = np.roll(np.roll(sm_, -shift[1], axis=0), -shift[0], axis=1)
        out = out * (1 - sm_[..., None]) + np.array(hexrgb(spot_ink), np.float32) * sm_[..., None]
    # paper grain
    rng = np.random.default_rng(3)
    out += rng.normal(0, 4, out.shape[:2])[..., None]
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(dst, quality=92)


def sticker(src, dst, border=14, paper="#FBF8F0"):
    im = Image.open(src).convert("RGBA")
    a = im.split()[3]
    pad = border * 3
    W, H = im.size
    canvas = Image.new("RGBA", (W + 2 * pad, H + 2 * pad), (0, 0, 0, 0))
    alpha = Image.new("L", canvas.size, 0)
    alpha.paste(a, (pad, pad))
    grown = alpha.filter(ImageFilter.MaxFilter(2 * border + 1)).filter(ImageFilter.GaussianBlur(1.6))
    rough = np.asarray(grown).astype(np.float32)
    rng = np.random.default_rng(5)
    rough = np.clip((rough - 128) * 3 + 128 + rng.normal(0, 18, rough.shape), 0, 255)
    edge = Image.fromarray(rough.astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)).point(lambda v: 255 if v > 140 else 0)
    paper_layer = Image.new("RGBA", canvas.size, hexrgb(paper) + (255,))
    paper_layer.putalpha(edge)
    out = Image.alpha_composite(Image.new("RGBA", canvas.size, (0, 0, 0, 0)), paper_layer)
    out.alpha_composite(im, (pad, pad))
    bb = out.getbbox()
    out.crop(bb).save(dst)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("mode", choices=["duotone", "sticker"])
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--ink", default="#1B1B1B")
    ap.add_argument("--tint", default="#2F5D7C")
    ap.add_argument("--paper", default="#EFE8D8")
    ap.add_argument("--cell", type=float, default=7)
    ap.add_argument("--angle", type=float, default=45)
    ap.add_argument("--shift", default="3,2")
    ap.add_argument("--tint-strength", type=float, default=0.75)
    ap.add_argument("--gamma", type=float, default=1.0)
    ap.add_argument("--border", type=int, default=14)
    ap.add_argument("--crop", default="")
    ap.add_argument("--spot-hue", default="")
    ap.add_argument("--spot-ink", default="#1FA58C")
    ap.add_argument("--mosaic", type=int, default=0, help="duotone: pixelate to N blocks across before printing (low-resolution look)")
    a = ap.parse_args()
    if a.mode == "duotone":
        duotone(a.src, a.dst, a.ink, a.tint, a.paper, a.cell, a.angle, tuple(int(v) for v in a.shift.split(",")), a.tint_strength, a.gamma,
                [float(v) for v in a.crop.split(",")] if a.crop else None,
                [float(v) for v in a.spot_hue.split(",")] if a.spot_hue else None, a.spot_ink, a.mosaic)
    else:
        sticker(a.src, a.dst, a.border, a.paper if a.paper != "#EFE8D8" else "#FBF8F0")
