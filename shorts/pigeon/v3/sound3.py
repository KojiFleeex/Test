# sound3.py - Cher Ami V3 sound. Reuses the tested V2 chain (../sound.py: samples, synth hits, mix, -14 LUFS, TP <= -1 dBTP)
# and moves every V2 event through the SAME warp as the picture (v3/warp.json from engine_v2/dump_warp.mjs):
# a V2 event at story frame g is placed at the first V3 voice frame v whose shot shows story time g. Shots whose story time is
# only "world keeps living" (loft sign, map insert, battery order, final basket) take no V2 events; their sounds are set here.
# Real-time audio: slow motion stretches event SPACING (feathers, beats), never the samples or the voice.
# usage: python v3/sound3.py   -> v3/mix.wav, v3/music.wav
import os, json, re
HERE = os.path.dirname(os.path.abspath(__file__)); PIG = os.path.dirname(HERE)
WJ = json.load(open(os.path.join(HERE, "warp.json")))
SKIP = {"loft", "map", "order", "still"}
SEG = []
for i, s in enumerate(WJ["shots"]):
    if s["id"] in SKIP: continue
    v1 = WJ["shots"][i + 1]["v"] if i + 1 < len(WJ["shots"]) else WJ["END"]
    SEG.append((s["v"], v1))
Wt = WJ["W"]
def g2v(g):
    """first V3 voice frame showing story frame g (None = not on screen in V3)"""
    for a, b in SEG:
        for v in range(a, b):
            g0, g1 = Wt[v], Wt[v + 1]
            if g0 <= g < g1 or (g0 > g1 and g1 <= g < g0): return v + (g - g0) / (g1 - g0)
    return None
src = open(os.path.join(PIG, "sound.py"), encoding="utf-8").read()
cut = src.index("# --- forest: only leaves wind")
tail = src.index("# ============================================================ wrap the overflow")
mixpart = src[tail:]
head = src[:cut].replace("HERE = os.path.dirname(os.path.abspath(__file__))", "HERE = %r" % PIG).replace("FPS, PRE, END = 30, 3, 1436", "FPS, PRE, END = 30, 3, %d" % WJ["END"])
# ev(): V2 story frame -> V3 time; events of frames V3 does not show are dropped
head = head.replace("    place(sfx, x * dbg(g), vt(f))", "    _v = MAP(f)\n    if _v is None: return\n    place(sfx, x * dbg(g), vt(_v))")
V2BLOCK = src[cut:tail]
# V3 has no wing fold-out (the homing explanation is cut): drop the mechanism signature at the wings
V2BLOCK = V2BLOCK.replace('hold_reveal(T["wings0"]); sm("woodcreak", T["wings0"] + 7, -26, .3, k=0, rt=1.05, dur=18, fo=.1)', "pass")
V2BLOCK = V2BLOCK.replace('bed("waves", -3, 160, -38, k=0)', "").replace('bed("waves", 1300, END - 3, -38, k=1)', "")
V2BLOCK = V2BLOCK.replace('sm("woodcreak", T["lid"] - 16, -24, 0, k=0, rt=1.15, dur=16, fo=.1); sm("base", T["lid"], -17, 0, k=0, rt=.9); sm("creak", T["lid"] + 2, -25, 0, k=1, rt=1.3, dur=14, fo=.1)', "pass")
V3BLOCK = r'''
MAP = lambda f: f    # from here on: V3 voice frames directly
# forest bed over the whole film (leaves wind only, no room tone)
bed("waves", -3, END - 3, -38, k=0)
# HOOK: the lid snaps up beside the lens (spring + latch), straw, bird looks up; impact behind
sm("base", 1, -16, -.3, k=0, rt=.9); sm("creak", 3, -25, -.3, k=1, rt=1.3, dur=14, fo=.1); sm("paper", 8, -31, .1, k=1, dur=8, fo=.05); coo(12, -27, .4, .1)
# lid tremble ticks: wicker rattles after every impact the basket feels (same table as the picture)
for _F in WB:
    if _F is not None:
        for j in range(3): sm("tick", _F + 2 + 3 * j, -31 - 2 * j, -.2, k=j % 4, rt=1.8)
# LOFT sign v470-500: pigeons coo on the roof, keeper's boots on boards
coo(474, -30, .5, .4); sm("tok", 486, -30, .3, k=4, rt=1.3)
# MAP v1170-1224: paper unfolds, finger slides, two taps on 276.4
sm("paper", 1171, -25, .1, k=0); sm("scrape", 1180, -33, .1, k=1, dur=24, fo=.1); sm("tok", 1207, -25, 0, k=2, rt=1.8); sm("tok", 1213, -27, 0, k=3, rt=1.8)
# ORDER v1224-1318: gunners ready (cloth, breech clank), the arm goes up ... and down: lanyard slack, no shot
sm("cloth", 1236, -26, .2, k=2, dur=10, fo=.06); sm("clank", 1246, -24, .3, k=0, rt=1.0); sm("cloth", 1290, -24, .2, k=4, dur=10, fo=.06); sm("tick", 1310, -29, .3, k=1, rt=1.2)
# STILL v1318-1368: the major flinches at the boom that never comes; the lid stays silent
sm("cloth", 1325, -24, -.2, k=3, dur=8, fo=.05); sm("cloth", 1352, -29, -.2, k=4, dur=10, fo=.06)
# HAND: soft coo on the hand
coo(1392, -24, .55, .1)
'''
_v = {}
code = head + "\nMAP = g2v\n" + V2BLOCK + "\nWB = [g2v(F) for F, _a in BOOMS_G]\n" + V3BLOCK + mixpart
# mix part: V3 voice + words, music automation in V3 frames
code = code.replace('read_wav_at(os.path.join(HERE, "voice.wav"))', 'read_wav_at(os.path.join(HERE, "v3", "voice.wav"))').replace('open(os.path.join(HERE, "words.json"))', 'open(os.path.join(HERE, "v3", "words.json"))')
a = code.index('autom += ramp_db(T["fireRidge"] - 10'); b = code.index("music *= dbg(autom)[None, :]")
code = code[:a] + '''autom += ramp_db(808, 824, -12.0, fi=.15, fo=.3)            # breath before the hit (slow motion)
autom += ramp_db(1318, 1366, -30.0, fi=.25, fo=.5)          # silence after "the guns fell silent": the shot that never comes
autom += ramp_db(END - 62, END - 34, -40.0, fi=.9, fo=.1)   # music out for the final ~2 s
''' + code[b:]
code = code.replace('write_wav(os.path.join(HERE, "mix.wav"), mix)', 'write_wav(os.path.join(HERE, "v3", "mix.wav"), mix)').replace('write_wav(os.path.join(HERE, "music.wav"), M)', 'write_wav(os.path.join(HERE, "v3", "music.wav"), M)')
code = code.replace("for _n, _f in sorted(EVLOG, key=lambda e: e[1])", "for _n, _f in []")
G_ = {"__name__": "__main__", "__file__": os.path.join(PIG, "sound.py"), "g2v": g2v,
      "BOOMS_G": [(g, 1) for g in [6, 251, 266, 329, 421, 659, 696, 761]] + [(g, .35) for g in [284, 304, 317]]}
exec(compile(code, "sound3", "exec"), G_)
print("events kept:", sum(1 for _ in G_["EVLOG"]))
