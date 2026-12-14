"""Character sheet + 160x284 readability cards for the BLOKY character system V2 (charv2.js).

Usage (from templates/engine_v2, after rendering):
  node seq.cjs _run_t_story.html out_sheet/b 0 4 540 960 "story=chartest_v2&mode=sheet"     # body types
  node seq.cjs _run_t_story.html out_sheet/e 10 34 400 400 "story=chartest_v2&mode=sheet"   # 25 expressions
  node seq.cjs _run_t_story.html out_v 0 569 720 1280 "story=chartest_v2"                   # test clip frames
  python ../scripts/charsheet.py --bodies out_sheet/b --expr out_sheet/e --video out_v --out <dir>
Writes <dir>/character_sheet_v2.png and <dir>/lesbarkeit_160x284.png (colour + greyscale row).
Lists below mirror BODY_TYPES / EXPRESSION_LIST in charv2.js (same order).
"""
import argparse, glob, os
from PIL import Image, ImageDraw, ImageFont, ImageOps

BODIES = [("A", "Tall & Slim", "neugierig"), ("B", "Short & Wide", "skeptisch"), ("C", "Balanced & Round", "gelassen/deadpan"),
          ("D", "Tall & Broad", "selbstbewusst"), ("E", "Small & Compact", "nervös")]
EXPR = ["neutral", "curious", "confused", "suspicious", "skeptical", "deadpan", "smug", "proud", "happy", "content", "nervous", "scared",
        "terrified", "shocked", "angry", "frustrated", "exhausted", "disappointed", "thinking", "realization", "determined", "straining",
        "relieved", "embarrassed", "laughing", "unimpressed"]
# (frame, label) of the test clip: cube pick-up phases (A) and quick surprise (E)
ACTION = [(306, "Blick"), (318, "Absicht"), (330, "Vorbereitung"), (342, "Greifen"), (352, "Anspannung"), (370, "Heben"), (386, "Nachfedern"), (398, "Erleichtert")]
SURPRISE = [(468, "Ausgangslage"), (473, "Augen 2 f"), (476, "Ducken 3 f"), (480, "Streckung + Hop"), (484, "Überschwingen"), (492, "Nachfedern"), (505, "Ruhe, nervös")]
READ = [(60, "Line-up"), (150, "Nah B"), (262, "Fahrt"), (352, "Greifen"), (380, "Tragen"), (445, "Reaktion B"), (480, "Überraschung"), (550, "Ruhepose")]


def font(sz, bold=True):
    for f in (["seguibl.ttf", "arialbd.ttf"] if bold else ["segoeui.ttf", "arial.ttf"]):
        p = os.path.join(os.environ.get("WINDIR", "C:/Windows"), "Fonts", f)
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def frames(d):
    return sorted(glob.glob(os.path.join(d, "f_*.png")))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--bodies"); ap.add_argument("--expr"); ap.add_argument("--video"); ap.add_argument("--out", required=True)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    W, BG, INK = 1800, (245, 238, 226), (28, 22, 24)
    T, L, S = font(44), font(24), font(19, False)
    # ---- body types
    bf = frames(a.bodies); bw = W // 5; bh = int(bw * 16 / 9)
    ef = frames(a.expr); ec = 9; ew = W // ec; erows = (len(ef) + ec - 1) // ec
    aw = W // 8; ah = int(aw * 16 / 9)
    H = 80 + 40 + bh + 50 + 40 + erows * (ew + 28) + 40 + 40 + ah + 34 + 40 + ah + 34 + 30
    sh = Image.new("RGB", (W, H), BG); D = ImageDraw.Draw(sh); y = 20
    D.text((30, y), "BLOKY / CHARACTER V2 · FIGURENSTUDIE", font=T, fill=INK); y += 80
    D.text((30, y), "Körperformen (Silhouette, Proportion, Kleidung, Persönlichkeit)", font=L, fill=INK); y += 40
    for i, f in enumerate(bf[:5]):
        im = Image.open(f).convert("RGB").resize((bw, bh)); sh.paste(im, (i * bw, y))
        k, n, p = BODIES[i]; D.rectangle([i * bw, y + bh, (i + 1) * bw - 1, y + bh + 46], fill=(255, 250, 240))
        D.text((i * bw + 10, y + bh + 4), f"{k} · {n}", font=L, fill=INK); D.text((i * bw + 10, y + bh + 28), p, font=S, fill=(90, 80, 80))
    y += bh + 50 + 10
    D.text((30, y), f"Mimik-Bibliothek ({len(ef)} Ausdrücke, Köpfe A-E im Wechsel)", font=L, fill=INK); y += 40
    for i, f in enumerate(ef):
        im = Image.open(f).convert("RGB"); s = min(im.size); im = im.crop(((im.width - s) // 2, (im.height - s) // 2, (im.width + s) // 2, (im.height + s) // 2)).resize((ew - 6, ew - 6))
        x0, y0 = (i % ec) * ew, y + (i // ec) * (ew + 28); sh.paste(im, (x0 + 3, y0)); D.text((x0 + 8, y0 + ew - 4), EXPR[i] if i < len(EXPR) else "", font=S, fill=INK)
    y += erows * (ew + 28) + 20
    for title, lst in (("Aktion in Phasen: Würfel entdecken und heben (A)", ACTION), ("Schnelle Überraschung mit Nachfedern (E)", SURPRISE)):
        D.text((30, y), title, font=L, fill=INK); y += 40
        for i, (fr, lab) in enumerate(lst):
            p = os.path.join(a.video, f"f_{fr:05d}.png")
            if not os.path.exists(p): continue
            im = Image.open(p).convert("RGB").resize((aw - 6, ah)); sh.paste(im, (i * aw + 3, y)); D.text((i * aw + 8, y + ah + 4), f"{lab} · {fr / 30:.2f}s", font=S, fill=INK)
        y += ah + 34 + 10
    sh = sh.crop((0, 0, W, y)); sh.save(os.path.join(a.out, "character_sheet_v2.png"))
    # ---- readability at 160x284 (colour + greyscale)
    cw, chh = 160, 284; R = Image.new("RGB", (cw * len(READ), chh * 2 + 40), "white"); D2 = ImageDraw.Draw(R)
    for i, (fr, lab) in enumerate(READ):
        p = os.path.join(a.video, f"f_{fr:05d}.png")
        if not os.path.exists(p): continue
        im = Image.open(p).convert("RGB").resize((cw, chh), Image.LANCZOS); R.paste(im, (i * cw, 20)); R.paste(ImageOps.grayscale(im).convert("RGB"), (i * cw, 20 + chh))
        D2.text((i * cw + 4, 3), f"{lab} {fr / 30:.1f}s", font=font(13, False), fill="black")
    R.save(os.path.join(a.out, "lesbarkeit_160x284.png"))
    print(os.path.join(a.out, "character_sheet_v2.png")); print(os.path.join(a.out, "lesbarkeit_160x284.png"))


if __name__ == "__main__":
    main()
