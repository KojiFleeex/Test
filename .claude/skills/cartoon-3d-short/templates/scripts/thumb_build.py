# thumb_build.py - THUMBNAIL SYSTEM (seit Copper V2, 2026-12-14): eigene Thumbnail-Szene pro Folge rendern, Text setzen,
# Feed-Vergleich bauen. Die Story braucht `export const THUMBS = {...}` + `?tn=<id>`-Modus (v2/thumb.js, Beispiel stories/copper.js).
#
#   python thumb_build.py --story copper --pick 20 --variants A,B,C --out shorts/copper/thumbs            # Vorschau 360x640
#   python thumb_build.py --story copper --pick 20 --variants A,B,C --out shorts/copper/thumbs --final \
#          --text "C=COPPER|PANTS?!" --ref <altes_thumbnail.png>                                         # 1080x1920 PNG
# Ausgabe: <out>/thumb_<id>.png (bzw. preview_<id>.png), <out>/feed_vergleich.png (Farbe + Graustufen, je 180 px breit).
# Regeln: docs/knowledge/VISUAL_STANDARDS.md Abschnitt "Thumbnail". Keine KI-Bilder: alles aus dem echten Renderer.
import argparse, os, subprocess, sys, shutil
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.join(HERE, "..", "engine_v2")
FONT = "C:/Windows/Fonts/seguibl.ttf"   # Segoe UI Black = Untertitel-Schrift der Serie


def render(story, pick, vid, w, h, tmp):
    d = os.path.join(tmp, vid); shutil.rmtree(d, ignore_errors=True)
    q = f"story={story}&pick={pick}&tn={vid}"
    r = subprocess.run(["node", "seq.cjs", "_run_t_story.html", d, "0", "0", str(w), str(h), q], cwd=ENGINE, capture_output=True, text=True, timeout=900)
    if "[err]" in r.stdout or r.returncode: print(r.stdout[-1500:], r.stderr[-800:]); sys.exit(f"Render {vid} fehlgeschlagen")
    return Image.open(os.path.join(d, "f_00000.png")).convert("RGB")


def text_lines(im, lines, colors=("#ffffff", "#ffd23a"), top=0.03, width=0.78):
    """Kräftige Schrift mit schwarzer Kontur, oben über dem Himmel; Größe passt sich der Bildbreite an."""
    W, H = im.size; d = ImageDraw.Draw(im); y = int(H * top)
    for i, t in enumerate(lines):
        s = int(H * 0.11)
        while s > 10:
            f = ImageFont.truetype(FONT, s); bb = d.textbbox((0, 0), t, font=f, stroke_width=max(2, s // 11))
            if bb[2] - bb[0] <= W * width: break
            s -= 4
        sw = max(2, s // 11); x = (W - (bb[2] - bb[0])) // 2 - bb[0]
        d.text((x + s // 28, y + s // 22 - bb[1]), t, font=f, fill="#000000", stroke_width=sw, stroke_fill="#000000")   # weicher Versatzschatten
        d.text((x, y - bb[1]), t, font=f, fill=colors[i % len(colors)], stroke_width=sw, stroke_fill="#000000")
        y += int((bb[3] - bb[1]) * 1.08)
    return im


def feed_sheet(items, out, cw=180):
    """Feed-Simulation: jede Karte cw px breit (9:16), oben Farbe, unten Graustufen, Label darunter."""
    ch = int(cw * 16 / 9); lab = 22; n = len(items)
    sheet = Image.new("RGB", (n * (cw + 12) + 12, 2 * (ch + 8) + lab + 16), (18, 18, 18)); d = ImageDraw.Draw(sheet)
    f = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 13)
    for i, (name, im) in enumerate(items):
        c = im.resize((cw, ch), Image.LANCZOS); x = 12 + i * (cw + 12)
        sheet.paste(c, (x, 8)); sheet.paste(ImageOps.grayscale(c).convert("RGB"), (x, ch + 16))
        d.text((x, 2 * ch + 22), name, fill=(235, 220, 160), font=f)
    sheet.save(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--story", required=True); ap.add_argument("--pick", required=True)
    ap.add_argument("--variants", default="A,B,C"); ap.add_argument("--out", required=True)
    ap.add_argument("--final", action="store_true", help="1080x1920 statt 360x640")
    ap.add_argument("--text", action="append", default=[], help='"C=ZEILE1|ZEILE2"')
    ap.add_argument("--ref", help="bisheriges Thumbnail/Videobild zum Vergleich")
    ap.add_argument("--text-width", type=float, default=0.78, help="max. Textbreite relativ zur Bildbreite (Copper D: 0.72 = 8 %% kleiner)")
    ap.add_argument("--ref-label", default="Original")
    ap.add_argument("--reuse", action="store_true", help="nicht rendern, vorhandene <out>/raw_<id>.png nehmen (nur Text/Vergleich neu)")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); tmp = os.path.join(ENGINE, "out_thumb")
    w, h = (1080, 1920) if a.final else (360, 640)
    texts = dict(t.split("=", 1) for t in a.text)
    items = []
    if a.ref: items.append((a.ref_label, Image.open(a.ref).convert("RGB")))
    for vid in a.variants.split(","):
        raw = os.path.join(a.out, f"raw_{vid}{'' if a.final else '_preview'}.png")
        im = Image.open(raw).convert("RGB") if a.reuse and os.path.exists(raw) else render(a.story, a.pick, vid, w, h, tmp)
        im.save(raw)
        if vid in texts: im = text_lines(im, texts[vid].split("|"), width=a.text_width)
        p = os.path.join(a.out, f"{'thumb' if a.final else 'preview'}_{vid}.png"); im.save(p); items.append((vid, im)); print(p)
    feed_sheet(items, os.path.join(a.out, "feed_vergleich.png")); print(os.path.join(a.out, "feed_vergleich.png"))
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
