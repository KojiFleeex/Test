import sys, glob, os
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7; w = int(sys.argv[4]) if len(sys.argv) > 4 else 216
fs = sorted(glob.glob(os.path.join(src, "*.png")))
h = w * 16 // 9; rows = (len(fs) + cols - 1) // cols
c = Image.new("RGB", (cols * w, rows * h), "black"); d = ImageDraw.Draw(c)
for k, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((w, h)); x, y = (k % cols) * w, (k // cols) * h; c.paste(im, (x, y))
    d.rectangle([x, y, x + 44, y + 14], fill="black"); d.text((x + 2, y + 1), os.path.basename(f)[2:7], fill="white")
c.save(out, quality=86)
