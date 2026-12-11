import sys, glob, os
from PIL import Image, ImageDraw
order = ["S1_","S2_","S3a","S3b","S4_","S5a","S5b","S6_","S7_","S8_","S9_","S10"]
fs = sorted(glob.glob(os.path.join(sys.argv[1], "*.png")), key=lambda f: (order.index(os.path.basename(f)[:3]), f))
w, h = 180, 320; sheet = Image.new('RGB', (w * 8, h * ((len(fs) + 7) // 8)), 'black')
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); d = ImageDraw.Draw(im); d.text((4, 4), os.path.basename(f)[:-4], fill='yellow')
    sheet.paste(im, ((i % 8) * w, (i // 8) * h))
sheet.save(sys.argv[2], quality=85)
