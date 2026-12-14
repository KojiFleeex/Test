"""V2 before/after: per changed shot one row, V1 (top) vs V2 (bottom), small tiles; plus feed-card candidates.
usage: python v2_compare.py <v1_frames_dir> <v2_frames_dir> <out_dir>   (frames f_%05d.png = video frames, voice = video - 3)"""
import sys, os
from PIL import Image, ImageDraw, ImageOps

V1, V2, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
PRE = 3
SHOTS = {   # name: voice frames
    "01_hook_loop": [24, 52, 60, 1886, 1905, 1925],
    "02_werft": [152, 180, 192, 260, 290],
    "03_bohrung": [366, 392, 404, 424, 438],
    "04_gegenmittel": [500, 515, 545, 582, 608, 618],
    "05_bewuchs_rennen": [648, 662, 690, 705, 719],
    "06_rueckkehr_krümel": [925, 945, 951, 955, 960],
    "07_bolzen": [1000, 1012, 1040],
    "08_oberflaeche_seife": [1110, 1200, 1235, 1290],
    "09_querschnitt": [1430, 1452],
    "10_flotte_saintes": [1560, 1600, 1625, 1690, 1725],
    "11_schmiede": [1766, 1786, 1804, 1826],
}
TW, TH = 180, 320


def tile(d, v, lab):
    p = os.path.join(d, "f_%05d.png" % (v + PRE))
    im = Image.open(p).convert("RGB").resize((TW, TH), Image.LANCZOS) if os.path.exists(p) else Image.new("RGB", (TW, TH), (40, 0, 0))
    c = Image.new("RGB", (TW, TH + 16), (255, 255, 255)); c.paste(im, (0, 16)); ImageDraw.Draw(c).text((3, 2), lab, fill=(0, 0, 0)); return c


for name, vs in SHOTS.items():
    sheet = Image.new("RGB", (TW * len(vs), 2 * (TH + 16)), (255, 255, 255))
    for i, v in enumerate(vs):
        sheet.paste(tile(V1, v, "V1 v%d  %.2fs" % (v, (v + PRE) / 30)), (i * TW, 0))
        sheet.paste(tile(V2, v, "V2 v%d" % v), (i * TW, TH + 16))
    sheet.save(os.path.join(OUT, name + ".jpg"), quality=86)

# feed candidates (160x284, no title) + grayscale
CANDS = {"A_matrose_hose": 24, "B_schock_rostbolzen": 1046, "C_kupferrumpf_arbeiter": 100}
row = Image.new("RGB", (3 * 170, 2 * 300), (255, 255, 255))
for i, (n, v) in enumerate(CANDS.items()):
    im = Image.open(os.path.join(V2, "f_%05d.png" % (v + PRE))).convert("RGB").resize((160, 284), Image.LANCZOS)
    row.paste(im, (i * 170, 0)); row.paste(ImageOps.grayscale(im).convert("RGB"), (i * 170, 300))
    im.save(os.path.join(OUT, "card_%s.png" % n))
row.save(os.path.join(OUT, "feed_cards.jpg"), quality=90)
print("ok", OUT)
