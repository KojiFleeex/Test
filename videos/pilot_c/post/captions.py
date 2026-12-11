# words.json -> captions.ass (1-3 word chunks, punch words yellow, pop-in)
import json, re
W = json.load(open("../voice2/words.json"))
# merge whisper split "one" "-star"
ws = []
for w in W:
    if w["w"].startswith("-") and ws: ws[-1]["w"] += w["w"]; ws[-1]["e"] = w["e"]
    else: ws.append(dict(w))
for w in ws:
    if w["w"].lower().startswith("natron"): w["w"] = w["w"].replace("Natron", "natron")
PUNCH = {"brain.", "nose.", "pieces.", "useless.", "jars.", "thinking.", "days.", "done.", "review.", "replied.", "egypt,"}
chunks, cur = [], []
for w in ws:
    cur.append(w)
    txt = " ".join(x["w"] for x in cur)
    if re.search(r"[.,?!]$", w["w"]) or len(cur) == 3 or len(txt) > 13:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
def ts(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return "%d:%02d:%05.2f" % (h, m, s)
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter ExtraBold,86,&H00FFFFFF,&H00FFFFFF,&H00141414,&H96000000,-1,0,0,0,100,100,0,0,1,5,4,2,60,60,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
out = []
for i, c in enumerate(chunks):
    st = c[0]["s"]; en = c[-1]["e"] + 0.12
    if i + 1 < len(chunks): en = min(max(en, chunks[i + 1][0]["s"] if chunks[i + 1][0]["s"] - c[-1]["e"] < 0.45 else en), chunks[i + 1][0]["s"])
    words = []
    for w in c:
        t = w["w"].rstrip(".,")
        if w["w"].lower() in PUNCH: t = r"{\c&H003FD2FF&}" + t + r"{\c&H00FFFFFF&}"
        words.append(t)
    txt = r"{\fscx82\fscy82\t(0,90,\fscx100\fscy100)}" + " ".join(words)
    out.append("Dialogue: 0,%s,%s,Cap,,0,0,0,,%s" % (ts(st), ts(en), txt))
open("captions.ass", "w").write(head + "\n".join(out) + "\n")
print(len(chunks), "chunks"); print("\n".join(" ".join(x["w"] for x in c) for c in chunks))
