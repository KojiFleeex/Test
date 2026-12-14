import sys, glob
from PIL import Image, ImageDraw
d, out, labels = sys.argv[1], sys.argv[2], sys.argv[3].split(",")
fs = sorted(glob.glob(d + "/f_*.png")); W, H = 180, 320; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 9
rows = (len(fs) + cols - 1) // cols; sh = Image.new("RGB", (cols * W, rows * (H + 16)), "white"); dr = ImageDraw.Draw(sh)
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((W, H)); x, y = (i % cols) * W, (i // cols) * (H + 16); sh.paste(im, (x, y + 16))
    dr.text((x + 4, y + 2), (labels[i] if i < len(labels) else str(i)), fill="black")
sh.save(out, quality=85)
