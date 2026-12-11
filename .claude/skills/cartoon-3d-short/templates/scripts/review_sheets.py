# review_sheets.py frames_dir out_prefix [step=30] [per_sheet=24] : contact sheets (frame numbers burned in) for the reviewer agent
import sys, glob, os
from PIL import Image, ImageDraw
src, pre = sys.argv[1], sys.argv[2]; step = int(sys.argv[3]) if len(sys.argv) > 3 else 30; per = int(sys.argv[4]) if len(sys.argv) > 4 else 24
fs = sorted(glob.glob(os.path.join(src, "*.png")))[::step]; w, h, cols = 225, 400, 8
for s in range(0, len(fs), per):
    part = fs[s:s + per]; rows = (len(part) + cols - 1) // cols
    c = Image.new("RGB", (cols * w, rows * h), "black"); d = ImageDraw.Draw(c)
    for k, f in enumerate(part):
        x, y = (k % cols) * w, (k // cols) * h; c.paste(Image.open(f).convert("RGB").resize((w, h)), (x, y))
        d.rectangle([x, y, x + 48, y + 14], fill="black"); d.text((x + 3, y + 1), os.path.basename(f).split("_")[-1][:5], fill="yellow")
    c.save(f"{pre}_{s // per + 1}.jpg", quality=86); print(f"{pre}_{s // per + 1}.jpg")
