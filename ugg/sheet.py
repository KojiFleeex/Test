import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(f for f in glob.glob(d + "/*.png") if "sheet" not in os.path.basename(f)); W, H = 480, 270
for k in range(0, len(fs), 12):
    S = Image.new("RGB", (W * 4, (H + 24) * 3), "white"); dr = ImageDraw.Draw(S)
    for i, f in enumerate(fs[k:k + 12]):
        x, y = (i % 4) * W, (i // 4) * (H + 24)
        S.paste(Image.open(f).resize((W, H)), (x, y + 24)); dr.text((x + 6, y + 6), os.path.basename(f)[:-4], fill="black")
    S.save(f"{d}/sheet{k // 12}.png")
