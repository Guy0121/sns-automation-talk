#!/usr/bin/env python3
"""Remove a flat key-colour background from a generated image: soft alpha, despill, 1 px edge shrink.

Gemini image output documents no transparency, so parts are generated on a flat key colour (default #00FF00) and keyed out
here. This is deterministic and cheap but not magic: hair, glass and key-coloured subjects need a human look, and the
runbook requires reviewing every cutout on dark and light backgrounds before it goes into a video.
"""
import argparse
import io
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def parse_hex(value):
    value = value.lstrip("#")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def border_key(rgb, ring=6):
    """Median colour of the outer ring and how far the ring itself strays from it (generated key backgrounds are not flat)."""
    edge = np.concatenate([rgb[:ring].reshape(-1, 3), rgb[-ring:].reshape(-1, 3), rgb[:, :ring].reshape(-1, 3), rgb[:, -ring:].reshape(-1, 3)])
    key = np.median(edge, axis=0)
    spread = np.percentile(np.sqrt(((edge - key) ** 2).sum(axis=1)), 99.5)
    return key, spread


def cutout(png_bytes, key=None, lo=None, hi=None, shrink=1, band=6):
    """key=None measures the background from the image border (recommended); a fixed key keeps the old behaviour."""
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    rgb = np.asarray(img).astype(np.float32)
    if key is None:
        key_arr, spread = border_key(rgb)
        lo = lo if lo is not None else max(70.0, spread + 25.0)
    else:
        key_arr = np.array(key, dtype=np.float32)
        lo = lo if lo is not None else 70.0
    hi = hi if hi is not None else lo + 80.0
    dist = np.sqrt(((rgb - key_arr) ** 2).sum(axis=2))
    alpha = np.clip((dist - lo) / (hi - lo), 0.0, 1.0)
    # Only background connected to the image border may turn transparent: green-ish colours inside the subject
    # (land, foliage, teal glass) stay opaque unless they are within a few pixels of real background.
    bgmask = Image.fromarray(((dist < lo) * 255).astype(np.uint8)).copy()  # fromarray can share read-only memory: draw on a copy
    h, w = dist.shape
    border = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
    for xy in border:
        if bgmask.getpixel(xy) == 255:
            ImageDraw.floodfill(bgmask, xy, 128)
    outside = np.asarray(bgmask) == 128
    near = np.asarray(Image.fromarray((outside * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    alpha = np.where(near, alpha, 1.0)
    alpha[outside] = 0.0
    # Enclosed pockets of pure backdrop (the gap in a ring or between petals) are transparent too; only colours far
    # closer to the key than any real subject colour qualify, so green land or foliage inside the subject stays opaque.
    pocket = dist < 0.45 * lo
    alpha[pocket] = 0.0
    alpha_img = Image.fromarray((alpha * 255).astype(np.uint8))
    for _ in range(max(0, shrink)):
        alpha_img = alpha_img.filter(ImageFilter.MinFilter(3))
    alpha = np.asarray(alpha_img).astype(np.float32) / 255.0
    # Despill only in a band around removed background, never in the interior of the subject.
    hole = Image.fromarray(((alpha < 0.5) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * band + 1))
    edge = np.asarray(hole) > 0
    if key_arr[1] >= key_arr[0] and key_arr[1] >= key_arr[2]:  # green key: clamp green to the other channels
        limit = np.maximum(rgb[..., 0], rgb[..., 2])
        rgb[..., 1] = np.where(edge, np.minimum(rgb[..., 1], limit), rgb[..., 1])
    out = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)])
    buf = io.BytesIO()
    Image.fromarray(out, "RGBA").save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("src")
    parser.add_argument("dst")
    parser.add_argument("--key", default=None, help="#RRGGBB; default measures the background from the image border")
    args = parser.parse_args()
    Path(args.dst).write_bytes(cutout(Path(args.src).read_bytes(), key=parse_hex(args.key) if args.key else None))


if __name__ == "__main__":
    main()
