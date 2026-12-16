#!/usr/bin/env python3
"""contact.py <sheet_dir> <out.png> [cols] — tile the sheet PNGs (sorted by time) at 270x480 with time labels."""
import sys, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
fs = sorted(glob.glob(d + '/t*.png'), key=lambda f: float(f.split('/t')[-1][:-4].replace('_', '.')))
ims = [Image.open(f).convert('RGB').resize((270, 480)) for f in fs]
rows = (len(ims) + cols - 1) // cols
W = Image.new('RGB', (270 * cols, 480 * rows), 'black')
for i, (f, im) in enumerate(zip(fs, ims)):
    W.paste(im, (270 * (i % cols), 480 * (i // cols)))
    ImageDraw.Draw(W).text((270 * (i % cols) + 6, 480 * (i // cols) + 462), f.split('/t')[-1][:-4].replace('_', '.') + 's', fill=(255, 255, 0))
W.save(out)
print(out, len(ims), 'frames')
