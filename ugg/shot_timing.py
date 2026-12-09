"""Shot start times: cue phrase position inside its segment.
Uses whisper word timings (words.json: [[start,end,word],...] over the full narration) if given,
else the character offset within the segment (proportional)."""
import json, sys, re
segs = {s["id"]: s for s in json.load(open("src/video/segments.json"))}
tim = json.load(open("src/video/timing.json"))
st = {s["id"]: s for s in tim["segs"]}
shots = json.load(open("src/video/shots.json"))
words = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else None
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
out = []
for sh in shots:
    s, t = segs[sh["seg"]], st[sh["seg"]]
    i = s["t"].lower().find(sh["cue"].lower())
    if i < 0: raise SystemExit("cue not found: " + sh["cue"])
    start = t["start"] + t["dur"] * (i / len(s["t"]))
    if words and i > 0:
        cue = [norm(w) for w in sh["cue"].split()][:2]
        cands = [w for k, w in enumerate(words) if norm(w[2]) == cue[0] and t["start"] - 0.2 <= w[0] <= t["start"] + t["dur"]
                 and (len(cue) < 2 or (k + 1 < len(words) and norm(words[k + 1][2]) == cue[1]))]
        if cands: start = min(cands, key=lambda w: abs(w[0] - start))[0] - 0.05
    if i == 0: start = t["start"] - 0.15
    out.append({"k": sh["k"], "start": round(max(0, start), 3)})
NUDGE = {"s18": 0.4}  # give short shots before these more time
for o in out: o["start"] = round(o["start"] + NUDGE.get(o["k"], 0), 3)
out[0]["start"] = 0
json.dump({"total": tim["total"], "shots": out}, open("src/video/shot_timing.json", "w"), indent=1)
d = [b["start"] - a["start"] for a, b in zip(out, out[1:])] + [tim["total"] - out[-1]["start"]]
print("shots", len(out), "mean", round(sum(d) / len(d), 2), "min", round(min(d), 2), "max", round(max(d), 2))
