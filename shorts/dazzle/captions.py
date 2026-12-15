# captions.py (dazzle, from eiffel) - word-by-word captions like molasses v6: Segoe UI Black, size H*0.05, outline fs*0.12, shadow fs*0.05,
# hold until the next word (max 1.2 s), times shifted by PRE frames. Colour words: turquoise (the Malerin's colour) STRIPES ZIGZAGS ZEBRAS,
# ochre (Wilkinson's sleeve) HIDE HID CAMOUFLAGE COURSE HEADING GOING, red TORPEDO FIRES SINKING. Writes captions_1080.ass and captions_720.ass.
# usage: python captions.py
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
PRE, FPS = 3, 30
words = [{"w": w["w"], "f": round(w["s"] * FPS), "e": round(w["e"] * FPS)} for w in json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))]
FIX = {}                                     # whisper spelling -> the real name
for w in words: w["w"] = FIX.get(w["w"], w["w"])
# whisper splits "$4,500." into "$4" + ",500." -> join tokens that start with punctuation / hyphen onto the previous word
tok = []
for w in words:
    if tok and re.match(r"^[,.\-]", w["w"]):
        tok[-1] = {"w": tok[-1]["w"] + w["w"], "f": tok[-1]["f"], "e": w["e"]}
    else:
        tok.append(dict(w))
# glue tiny words to the next one when they follow closely (as molasses)
groups = []
for w in tok:
    g = groups[-1] if groups else None
    if g and len(g["w"].strip(".,!?")) <= 2 and len(g["w"].split()) == 1 and w["f"] - g["e"] < 4 and g["w"][-1] not in ".,!?":
        groups[-1] = {"w": g["w"] + " " + w["w"], "f": g["f"], "e": w["e"]}
    else:
        groups.append(dict(w))

TURQ, OCHRE, RED = "&H00B0B32B&", "&H002B9AD7&", "&H004040FF&"   # turquoise #2BB3B0, ochre #D79A2B, red #FF4040
COL = {**{k: TURQ for k in ("STRIPES", "ZIGZAGS", "ZEBRAS")}, **{k: OCHRE for k in ("HIDE", "HID", "CAMOUFLAGE", "COURSE", "HEADING", "GOING")},
       **{k: RED for k in ("TORPEDO", "FIRES", "SINKING")}}
def colour(text):
    out = []
    for part in text.split(" "):
        key = re.sub(r"[^A-Za-z0-9]", "", part).upper()
        out.append(f"{{\\c{COL[key]}}}{part}{{\\c&H00FFFFFF&}}" if key in COL else part)
    return " ".join(out)
def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"
FONT = "Segoe UI Black" if os.path.exists("C:/Windows/Fonts/seguibl.ttf") else "Arial Black"
for W, H, name in ((1080, 1920, "captions_1080.ass"), (720, 1280, "captions_720.ass")):
    fs = round(H * 0.050)
    out = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "",
           "[V4+ Styles]",
           "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
           f"Style: W,{FONT},{fs},&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,0,0,1,{round(fs*0.12)},{round(fs*0.05)},2,60,60,{round(H*0.235)},1",   # QA 01,7 s + 30,8 s: 0.285 put words on the engineer's head in the hook framing
           "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    for i, g in enumerate(groups):
        s, e = (g["f"] + PRE) / FPS, (g["e"] + PRE) / FPS
        nxt = (groups[i + 1]["f"] + PRE) / FPS if i + 1 < len(groups) else e + 0.1
        # V4 (ChatGPT V3): during the chase shot (voice frames 997-1046) the words sit on the hull, out of the torpedo's path;
        # a caption that runs across the cut into the chase is split at the cut
        e2 = min(nxt, e + 1.2); c0, c1 = (997 + PRE) / FPS, (1046 + PRE) / FPS
        for a, b in ((s, min(e2, c0)), (max(s, c0), min(e2, c1)), (max(s, c1), e2)):
            if b - a > 0.005: out.append(f"Dialogue: 0,{ts(a)},{ts(b)},W,,0,0,{round(H * 0.55) if c0 <= a < c1 else 0},,{colour(g['w'])}")
    open(os.path.join(HERE, name), "w", encoding="utf-8").write("\n".join(out) + "\n")
print(len(groups), "caption events;", sum(1 for g in groups if any(re.sub(r'[^A-Za-z0-9]', '', p).upper() in COL for p in g["w"].split())), "coloured")
