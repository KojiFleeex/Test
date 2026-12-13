# captions.py - word-by-word captions like the reference shorts (STYLE_BIBLE: one word, sometimes 2-3, white bold sans,
# thin dark outline, lower-middle, hard swap on each word). Writes captions.ass for ffmpeg's ass filter.
# usage: python captions.py [pre_frames=60] [W=1440] [H=2560]   (W=1080 -> captions_1080.ass, else captions.ass)
# v4: Segoe UI Black (fallback Arial Black), size H*0.05, outline fs*0.12, shadow fs*0.05, hold until next word (max 1.2 s)
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
PRE = int(sys.argv[1]) if len(sys.argv) > 1 else 60
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1440
H = int(sys.argv[3]) if len(sys.argv) > 3 else 2560
words = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
off = PRE / 30

# glue tiny words to the next one ("a ton", "of old") when they follow each other closely
groups = []
for w in words:
    if groups and len(groups[-1]["w"].strip(".,!?")) <= 2 and len(groups[-1]["w"].split()) == 1 and w["s"] - groups[-1]["e"] < 0.12 and not groups[-1]["w"][-1] in ".,!?":
        groups[-1] = {"w": groups[-1]["w"] + " " + w["w"], "s": groups[-1]["s"], "e": w["e"]}
    else:
        groups.append(dict(w))

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

FONT = "Segoe UI Black" if os.path.exists("C:/Windows/Fonts/seguibl.ttf") else "Arial Black"
fs = round(H * 0.050)
out = [
    "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 2", "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    f"Style: W,{FONT},{fs},&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,0,0,0,0,100,100,0,0,1,{round(fs*0.12)},{round(fs*0.05)},2,60,60,{round(H*0.285)},1",
    "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
]
for i, g in enumerate(groups):
    nxt = groups[i + 1]["s"] if i + 1 < len(groups) else g["e"] + 0.5
    end = min(nxt, g["e"] + 1.2)
    out.append(f"Dialogue: 0,{ts(g['s'] + off)},{ts(end + off)},W,,0,0,0,,{g['w']}")
open(os.path.join(HERE, "captions_1080.ass" if W == 1080 else "captions.ass"), "w", encoding="utf-8").write("\n".join(out) + "\n")
print(len(groups), "caption events; first:", groups[:4])
