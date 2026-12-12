"""autocue -- derive cues.json (SFX + bed) automatically from timeline.json + a shot list,
following the sound-design rules measured on the 5 reference shorts (see RULES below).

Usage
-----
    python engine/autocue.py episodes/<ep> shots.json [-o cues.json] [--music none|room|curious]
                             [--laughs] [--merge-manual manual.json] [--report]

shots.json: a list of shots
    [{"start": 0.0, "kind": "cut"},                                   # kind: cut | dissolve | whip
     {"start": 4.3, "kind": "whip", "events": [
          {"t": 4.9, "type": "step", "dur": 3.0},                     # absolute seconds
          {"word": "hook.a:break", "off": 0.05, "type": "impact"},    # or anchored to a word (audio.py syntax)
          {"t": 9.0, "type": "laugh"}, {"t": 12.0, "type": "reveal"},
          {"t": 13.6, "type": "glass", "prio": 2, "gain_db": -3}]}]   # optional prio (1 key .. 3 minor), gain_db trim
  event types (aliases in TYPE_ALIASES): impact, hit, hammer, glass, ting, crack, shatter, burst, boom, rubble,
  collapse, step, steps, run, laugh, reveal, riser, whoosh, throw, swish, pop, appear, remove, bloop, drop,
  clink, tick, clock, spring, boing, sizzle, splash, bubbles, sparkle, magic, desat, fail, press, waves, wind,
  or any raw sfx2 name (e.g. "clang") -> used 1:1.

Output: cues.json in the exact format engine/audio.py reads ({"duck", "music", "sfx"}); absolute
times are written as {"at": "<scene>.<beat>", "off": t - segment_start} so audio.py needs no change.

RULES (reference analysis: 5 Ricks-Clips shorts, voice separated with MDX-Net Kim_Vocal_2,
onsets on the residual; levels = 10 ms-frame peak of the residual relative to median speech)
  * SFX are literal illustrations of the narrated action, placed ON the word / visual contact
    (onset 0..+0.1 s after the word onset); 94 % of SFX play UNDER the running voice (no pauses).
  * Prominent SFX (> -10 dB re speech): 1.1-3.3 per 10 s; audible SFX (> -14 dB): 2.2-7.3 per 10 s.
    Median SFX peak -13 dB re speech, p75 -9.5, p90 -4..-8. Biggest hit of a video reaches the
    voice peak (-7..+1 dB). Our v2 sat 4-7 dB lower (median -17.7, p90 -11.7, max -8.5).
  * Classes (major events, n=99): impacts 41 % (short 0.08-0.26 s, LOW: 55-80 % energy < 150 Hz),
    whooshes 13 % (0.27-0.41 s, centroid 1.1-2.2 kHz), tonal hits (clink/ding) 9 %, risers/swells 4 %,
    one big collapse/rumble per story (1.4 s, +5 dB), clicks/ticks 3 %, foley runs (steps 5/s).
    NO crowd laughter even on "the whole court burst out laughing"; no cartoon boing/slide whistle.
  * Transitions: ~46 % of hard visual changes carry a sound; it starts 0.1-0.35 s BEFORE the
    visual change (median -0.25 s). Mostly the sound is the next shot's event (impact/whoosh);
    smooth dissolves/continuous camera moves are silent.
  * Bed: every ref has a continuous music bed (no stops, no ducking, +-2 dB constant, ~-20 LU under
    the voice, swells +3..+7 dB in the last 5 s), sustained minor-key underscore; room tone ~absent;
    location ambience only when the story is about it (sea/storm swells that grow with tension).
  * No silence anywhere; start: voice + bed at t=0; end: hard cut 0.2-0.6 s after the last word
    onset with a ~0.15 s fade - no end sting/button.
VERIFIED (s01 test shot list -> audio.py -> MDX -> same detector): SFX peaks p50/p75/p90 =
  -15.3/-8.6/-6.2 dB re speech, 2.1 prominent + 3.0 audible events per 10 s
  (refs: p75 -8.3..-10.2, p90 -4.3..-8.2, 1.1-3.3 and 2.2-7.3 per 10 s; v2 was -15.6 / -11.7, 0.2 and 0.9).
"""
import argparse, json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
try:
    from sfx2 import LOUD
except Exception:  # pragma: no cover
    LOUD = {}

# ---- calibration: 10ms-peak (dB re median speech) of each sfx2 sound at cue gain 1.0 after
# engine/audio.py (fx*0.8, -3 dB duck, -6 dB ceiling), measured like the references.
PK_AT_GAIN1 = {  # v3: re-measured on a test mix rendered with these recipes (MDX-separated, same detector as refs)
    "whoosh": -1.9, "whoosh_down": -2.0, "clang": -3.6, "impact": -2.4, "thud": -4.5, "slam": -3.5,
    "crack": -5.8, "shatter": -3.9, "boom": 1.0, "rubble": -2.5, "steps": -6.6, "run_steps": -7.5,
    "sizzle": -3.9, "riser": -10.4, "desat": -9.5, "sparkle": -8.3, "laughs": -16.1, "pop_big": -16.8,
    "pop": -15.5, "ting": -11.5, "clink": -9.5, "bloop": -7.5, "swish": -12.5, "bubbles": -14.5, "boing": -15.5,
}


def pk1(name):
    if name in PK_AT_GAIN1:
        return PK_AT_GAIN1[name]
    return -9.0 + (LOUD.get(name, -20) + 20)  # same loudness class -> same offset


# ---- target levels (dB re median speech, 10 ms peak) taken from the references
TARGET = {"key": -7.0, "impact": -9.0, "whoosh": -10.0, "swish": -12.0, "riser": -8.0, "tonal": -10.0,
          "tick": -11.0, "foley": -11.5, "climax": -2.0, "amb": -22.0, "soft": -14.0}

# event type -> list of (sfx2 name, offset s rel. event time, level class, dur or None)
RECIPES = {
    "impact":  [("impact", -0.01, "impact", None)],
    "hit":     [("impact", -0.01, "impact", None)],
    "hammer":  [("whoosh_down", -0.30, "swish", None), ("clang", 0.0, "impact", None), ("impact", 0.0, "soft", None)],
    "glass":   [("ting", 0.0, "tonal", None)],
    "ting":    [("ting", 0.0, "tonal", None)],
    "clink":   [("clink", 0.0, "tonal", None)],
    "drop":    [("clink", 0.0, "tonal", None)],
    "crack":   [("crack", 0.0, "impact", None)],
    "shatter": [("shatter", 0.0, "key", None), ("impact", 0.0, "soft", None)],
    "burst":   [("shatter", 0.0, "key", None), ("boom", 0.0, "soft", None)],
    "boom":    [("boom", 0.0, "climax", None)],
    "rubble":  [("rubble", 0.0, "climax", 1.6)],
    "collapse": [("rubble", 0.0, "climax", 1.6)],
    "step":    [("steps", 0.0, "foley", 2.0)],
    "steps":   [("steps", 0.0, "foley", 2.0)],
    "run":     [("run_steps", 0.0, "foley", 1.6)],
    "laugh":   [("laughs", 0.0, "soft", 1.4)],   # dropped unless --laughs (refs never use crowd laughs)
    "reveal":  [("riser", -0.62, "riser", None), ("impact", 0.0, "soft", None)],
    "riser":   [("riser", -0.62, "riser", None)],
    "whoosh":  [("whoosh", -0.30, "whoosh", None)],
    "throw":   [("whoosh", -0.30, "whoosh", None)],
    "swish":   [("swish", -0.15, "swish", None)],
    "pop":     [("pop", 0.0, "soft", None)],
    "appear":  [("pop", 0.0, "soft", None)],
    "remove":  [("bloop", 0.0, "tonal", None)],
    "bloop":   [("bloop", 0.0, "tonal", None)],
    "tick":    [("tick_loop", 0.0, "tick", 3.0)],
    "clock":   [("tick_loop", 0.0, "tick", 3.0)],
    "spring":  [("boing", 0.0, "soft", None)],
    "boing":   [("boing", 0.0, "soft", None)],
    "sizzle":  [("sizzle", 0.0, "soft", 2.0)],
    "splash":  [("bubbles", 0.0, "soft", 1.2), ("impact", 0.0, "soft", None)],
    "bubbles": [("bubbles", 0.0, "soft", 1.2)],
    "sparkle": [("sparkle", 0.0, "soft", 1.0)],
    "magic":   [("sparkle", 0.0, "soft", 1.0)],
    "desat":   [("desat", 0.0, "soft", None)],
    "fail":    [("fail", 0.0, "soft", None)],
    "press":   [("press", 0.0, "soft", 1.0)],
    "waves":   [("waves", 0.0, "amb", 6.0)],
    "wind":    [("wind", 0.0, "amb", 6.0)],
}
TYPE_ALIASES = {"footsteps": "step", "walk": "step", "running": "run", "explosion": "boom", "earthquake": "rubble",
                "slam": "impact", "thud": "impact", "door": "impact", "fall": "drop", "coin": "clink",
                "snap": "crack", "break": "shatter", "laughter": "laugh", "zoom": "whoosh", "move": "swish"}
PRIO = {"key": 1, "climax": 1, "impact": 1, "tonal": 2, "riser": 2, "whoosh": 2, "foley": 2, "tick": 2,
        "swish": 3, "soft": 3, "amb": 9}

MAX_PER_10S = 5          # refs: 2.2-7.3 audible events / 10 s -> keep <= 5 full-level events
DEMOTE_DB = -6.0         # events above the budget are kept but 6 dB quieter
MERGE_WIN = 0.12         # events closer than this are one (layered) event
TRANS_PRE = 0.30         # transition whoosh starts 0.30 s before the visual change (peak lands on it)
TRANS_SKIP = (-0.6, 0.4)  # an event sound in this window around a cut replaces the transition sound
GAIN_MAX = 1.3


def load(p):
    with open(p) as f:
        return json.load(f)


def word_time(TL, spec):
    ref, pre = spec.split(":")
    sc, bt = ref.split(".")
    nth = int(pre.split("#")[1]) if "#" in pre else 1
    pre = pre.split("#")[0]
    sg = next(x for x in TL["segments"] if x["scene"] == sc and x["beat"] == bt)
    hits = [w["start"] for w in sg["words"] if "".join(ch for ch in w["w"].lower() if ch.isalpha()).startswith(pre)]
    return hits[nth - 1] if len(hits) >= nth else sg["start"]


def anchor(TL, t):
    """absolute time -> audio.py anchor {"at": "scene.beat", "off": ...} (segment starting at/before t)."""
    segs = sorted(TL["segments"], key=lambda s: s["start"])
    best = segs[0]
    for s in segs:
        if s["start"] <= t + 1e-6:
            best = s
    return {"at": f'{best["scene"]}.{best["beat"]}', "off": round(t - best["start"], 3)}


def gain_for(name, cls, trim_db=0.0):
    g = 10 ** ((TARGET[cls] + trim_db - pk1(name)) / 20)
    return round(min(GAIN_MAX, max(0.03, g)), 3)


def build(TL, shots, music="room", laughs=False, manual=None, music_gain=None):
    dur = TL["duration"]
    events = []  # dicts: t (event time), type, prio, trim, dur, source
    for sh in shots:
        for ev in sh.get("events", []):
            ty = ev["type"].lower()
            ty = TYPE_ALIASES.get(ty, ty)
            t = word_time(TL, ev["word"]) + ev.get("off", 0.0) if "word" in ev else float(ev["t"])
            if ty == "laugh" and not laughs:
                continue
            events.append(dict(t=t, type=ty, prio=ev.get("prio"), trim=ev.get("gain_db", 0.0), dur=ev.get("dur"),
                               src="event"))
    events.sort(key=lambda e: e["t"])

    # transitions
    cut_i = 0
    for i, sh in enumerate(shots):
        if i == 0 or sh.get("sound") is False:
            continue
        kind = sh.get("kind", "cut")
        t = float(sh["start"])
        near = [e for e in events if TRANS_SKIP[0] <= e["t"] - t <= TRANS_SKIP[1] and e["src"] == "event"]
        if kind == "whip":
            events.append(dict(t=t, type="whoosh", prio=2, trim=0.0, dur=None, src="trans"))
        elif kind == "cut":
            cut_i += 1
            if near or (cut_i % 2 == 0 and not sh.get("sound")):
                continue  # refs: ~half of the cuts are silent; event sounds double as transition
            events.append(dict(t=t + 0.15, type="swish", prio=3, trim=0.0, dur=None, src="trans"))
        elif kind == "dissolve" and sh.get("sound"):
            events.append(dict(t=t, type="swish", prio=3, trim=-4.0, dur=None, src="trans"))
    events.sort(key=lambda e: e["t"])

    # expand recipes
    cues = []
    for e in events:
        rec = RECIPES.get(e["type"])
        if rec is None:  # raw sfx2 name
            rec = [(e["type"], 0.0, "impact", None)]
        eprio = e["prio"] or min(PRIO[r[2]] for r in rec)  # event priority = its most important layer
        for j, (name, off, cls, d) in enumerate(rec):
            prio = eprio
            cues.append(dict(t=e["t"] + off, ev_t=e["t"], name=name, cls=cls, prio=prio, trim=e["trim"],
                             dur=e["dur"] or d, src=e["src"], type=e["type"]))

    # density budget: count distinct (merged) events per sliding 10 s window, demote low-priority ones
    evt = sorted({round(c["ev_t"], 2) for c in cues if c["cls"] != "amb"})
    groups = []
    for t in evt:
        if groups and t - groups[-1][-1] < MERGE_WIN:
            groups[-1].append(t)
        else:
            groups.append([t])
    gt = [g[0] for g in groups]
    gprio = {}
    for c in cues:
        for g in groups:
            if g[0] - 1e-6 <= round(c["ev_t"], 2) <= g[-1] + 1e-6:
                gprio[g[0]] = min(gprio.get(g[0], 9), c["prio"])
                c["grp"] = g[0]
    demoted = set()
    for a in gt:
        win = [g for g in gt if a <= g < a + 10 and g not in demoted]
        while len(win) > MAX_PER_10S:
            worst = max(win, key=lambda g: (gprio[g], g))
            demoted.add(worst)
            win.remove(worst)
    for c in cues:
        if c.get("grp") in demoted:
            c["trim"] += DEMOTE_DB

    # climax: only ONE "climax" class event at full level (refs: one big collapse per story)
    clim = [c for c in cues if c["cls"] == "climax"]
    for c in clim[:-1] if len(clim) > 1 else []:
        c["cls"] = "key"

    out = []
    for c in cues:
        t = max(0.0, c["t"])
        e = anchor(TL, t)
        e["sfx"] = c["name"]
        e["gain"] = gain_for(c["name"], c["cls"], c["trim"])
        if c["dur"]:
            e["dur"] = c["dur"]
        e["_why"] = f'{c["src"]}:{c["type"]}/{c["cls"]}' + (" demoted" if c.get("grp") in demoted else "")
        out.append(e)
    if manual:
        out += manual.get("sfx", [])

    # bed
    beds = []
    if music == "room":
        beds = [{"from": "START", "to": "END", "mood": "room", "gain": 0.12}]
    elif music == "curious":
        # light, NOT sad bed (G-major pentatonic, 100 bpm) via the SFX bus; refs' bed sits ~-20 LU under voice
        seg0 = sorted(TL["segments"], key=lambda s: s["start"])[0]
        out.insert(0, {"at": f'{seg0["scene"]}.{seg0["beat"]}', "off": round(-seg0["start"], 3), "sfx": "bed_curious",
                       "dur": round(dur + 0.2, 2), "gain": music_gain or 0.42, "_why": "bed: refs have a continuous music bed"})
        beds = [{"from": "START", "to": "END", "mood": "room", "gain": 0.06}]
    return {"duck": 0.0 if music == "curious" else 0.5, "music": beds, "sfx": out}


def report(cues, TL):
    """print density / level summary next to the reference numbers."""
    dur = TL["duration"]
    full = [c for c in cues["sfx"] if "demoted" not in c.get("_why", "") and not c["sfx"].startswith("bed")]
    print(f"cues: {len(cues['sfx'])}  (full-level {len(full)}) over {dur:.1f}s -> {len(full) / dur * 10:.1f}/10s "
          f"(refs: audible 2.2-7.3/10s, prominent 1.1-3.3/10s)")
    for c in cues["sfx"]:
        print(f'  {c["at"]:>12s}{c["off"]:+7.2f}  {c["sfx"]:12s} g{c["gain"]:.2f} {c.get("dur", "")!s:5s} {c.get("_why", "")}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("shots")
    ap.add_argument("-o", "--out")
    ap.add_argument("--music", default="room", choices=["none", "room", "curious"])
    ap.add_argument("--music-gain", type=float)
    ap.add_argument("--laughs", action="store_true", help="keep crowd laughs (refs never use them)")
    ap.add_argument("--merge-manual", help="cues.json whose sfx list is appended unchanged")
    ap.add_argument("--report", action="store_true")
    a = ap.parse_args()
    TL = load(os.path.join(a.episode, "timeline.json"))
    shots = load(a.shots)
    if isinstance(shots, dict):
        shots = shots.get("shots", [])
    manual = load(a.merge_manual) if a.merge_manual else None
    cues = build(TL, shots, a.music, a.laughs, manual, a.music_gain)
    if a.music == "none":
        cues["music"] = []
    outp = a.out or os.path.join(a.episode, "cues.json")
    with open(outp, "w") as f:
        json.dump(cues, f, indent=1)
    print("wrote", outp)
    if a.report:
        report(cues, TL)


if __name__ == "__main__":
    main()
