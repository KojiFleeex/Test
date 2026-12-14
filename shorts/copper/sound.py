# Sound for "Why Old Ships Wore Copper Pants" (DIORAMA). Adapted from shorts/ice/sound.py (same chain, same rules).
# Real samples (Openverse CC0 / CC BY, credits in shorts/molasses/sfx_dl/CREDITS.md + shorts/ice/sfx_dl/CREDITS.md), cleaned by
# shorts/molasses/sfxlib.py. Music = approved Pixabay track Sonican "Curious Background Music" (references/MUSIC.md, ice used
# the other one), 16.5 LU under the voice, -3 dB duck on words, OUT on "But" (bolt beat) and fresh again on "Wait".
# SFX bus voice-sidechained >= 6 dB under the voice. Master -14 LUFS, TP <= -1 dBTP. Output mix.wav 48 kHz stereo.
# LOOP: everything ringing past the end is wrapped onto the start (the hoist splash of the loop end = the opening splash).
# usage: python sound.py
import os, sys, json, collections
import numpy as np
from scipy import signal as _sg
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
MOL = os.path.join(HERE, "..", "molasses")
sys.path.insert(0, AUD); sys.path.insert(0, MOL)
from dsp import biquad, SR, ns, dbg, rng, lp, hp, pan, st, place, widen, integrated, true_peak, read_wav, write_wav, fades, momentary_max
import instruments as I
import sfx_gen as G
import sfxlib as L

# ============================================================ contract (engine_v2/v2/stories/copper_layout.js)
FPS, PRE, END = 30, 3, 1930
FR = END + PRE                          # video frames rendered = 1933 (64.43 s); frame END == frame 0 (loop)
DUR = FR / FPS; N = ns(DUR); PAD = ns(4.0)
vt = lambda f: (f + PRE) / FPS           # voice frame -> video seconds

# ============================================================ ALL animation / word-tied times (VOICE frames) - CHANGE ONLY HERE
TIMINGS = dict(
    # hook 0-62: rope creak, pulley, water sheets, splash on "pants", metal ping on the copper glint
    creak0=2, pulley=(4, 46), drips0=[14, 24, 33], splash=45, ping=49, gull0=20,
    # dock 63-202: plate hammer hits, rivet tap, sign pop, step aside
    sign1761=68, hits=[70, 76, 96, 102], rivets=(108, 128), whole=129,
    # eating / clam / tunnels: rasp texture from the wood, crumbs, the plank cracks on "termites"
    rasp=(206, 300), rasp2=(318, 372), crumbs=[240, 262, 340], turn=378, creak_plank=430, crack=441, pieces=[448, 455, 463],
    # counter 475-621: pops on tar / whale oil / hair / skin, tar plop, pat, worm bite through the board
    pops=[486, 507, 528, 560], tar_plop=492, pat=584, bite=(592, 616), double_take=612, wipe=619,
    # fouling 622-733: water along the hull gets quieter, barnacle clicks
    water_run=(622, 733), clicks=[640, 652, 668, 690],
    # voyage 734-860: sails fill, rigging creak, gulls, musical lift
    sail=736, rig_creak=770, gulls=[790, 832], waves_v=(734, 860), wh_v=742,
    # beach 861-962: hull scraping, sand steps, 2 checking taps on worms/weed
    scrape=(866, 1000), taps=[927, 947],
    # bolt 963-1054: music OUT on "But", dry metal click + crumble when the head comes off
    music_out=963, bolt=1019, crumble=(1021, 1034), gasp=1026,
    # wait 1055-1106: acoustic reset, head scratch
    reset=1055, rev_suck=(1043, 1055), scratch=1066,
    # film 1107-1249: drip + bubbles, flakes, the larva slides off
    bubbles=[1130, 1160, 1190, 1214], flake=[1170, 1196, 1222], slide=1228,
    # soap 1250-1324 (hard cut 1250): table thud, note pressed, wet squeak slide
    cut_soap=1250, press=1282, squeak=1302,
    # battery 1325-1427 (hard cut 1325): cutaway opens, water, hum; eaten 1428-1460: two crunch steps
    cut_bolt=1325, open_=1327, fizz=(1352, 1427), eat=[1428, 1446],
    # fleet 1461-1639: sign pops, sails, crane whoosh
    sign1781=1472, sign400=1503, crane=1462, flags=1540, waves_f=(1461, 1639),
    # saintes 1640-1728: muffled cannon booms, sign
    sign1782=1648, booms=[1666, 1684, 1700, 1714],
    # bolts 1729-1809: anvil, old bolt clank, brass bolt solid clack on "zinc"
    clank_old=1752, anvil=[1776, 1786], brass=1796,
    # pants 1810-1930: cloth, clothespin clack, swing; the loop splash wraps onto frame 0
    cloth=1836, pin=1866, swing=1872, creak_end=1900,
)
T = TIMINGS
# ============================================================ samples
RAWS = [os.path.join(HERE, "..", "ice", "sfx_dl", "raw"), L.RAW]
def _load(i):
    if i not in L._cache:
        import wave
        p = next(os.path.join(d, i + ".wav") for d in RAWS if os.path.exists(os.path.join(d, i + ".wav")))
        with wave.open(p, "rb") as w:
            n, ch = w.getnframes(), w.getnchannels(); raw = w.readframes(n); sr = w.getframerate()
        assert sr == SR, (i, sr)
        L._cache[i] = (np.frombuffer(raw, "<i2").astype(np.float64) / 32768.0).reshape(-1, ch).mean(1)
    return L._cache[i]
L.load = _load
_pr = L.prep
POOL = {}
def _mk(name, items): POOL[name] = [a for a in items if len(a) > 64]
_mk("splash", [_pr("60466366", lpf=8000, gdepth=35, fb=.5), _pr("e1feeabe", t1=2.5, lpf=8000, gdepth=35, fb=.5), _pr("d84a648f", t1=2.5, lpf=8000, gdepth=35, fb=.5)])
_mk("plop", [_pr("56bb430b", lpf=7000, gdepth=38)])
_mk("anvil", [_pr(i, lpf=9000, gdepth=40, fb=.4) for i in ("89a73851", "e6ebaebe", "f1a82be4", "b57905f7")])
_mk("clank", [_pr(i, lpf=9000, gdepth=40) for i in ("2e4847fe", "d4fef66d", "353b0f1a", "eda4ef4b", "ff318bd7")])
_mk("rivet", [_pr("5d50f6a2", t1=1.2, lpf=8000, gdepth=38, fb=.2)])
_mk("chain", [_pr("8b05e6f9", t1=2.5, lpf=8000, gdepth=35, fb=.3)])
_mk("woodcrack", [_pr("90a9a5c2", lpf=8000), _pr("0f0df267", t1=1.2, lpf=8000)])
_mk("scrape", [_pr(i, lpf=7000, hpf=200, gdepth=35) for i in ("2e0fe0da", "35fc2ab5", "5892387e", "71e089c4")])
_mk("bub", [_pr(i, lpf=8000, gdepth=40, fb=.01) for i in ("54410e5a", "778a4c44", "8a497b13")])
_mk("rasp", [_pr("86e36606", lpf=6000, hpf=300, gdepth=35), _pr("8914db77", t0=3.4, t1=5.6, lpf=6000, hpf=300, gdepth=35)])
_mk("waves", [_pr("3dc7d50c", t0=20.0, t1=26.0, mode="rms", target=-24, hpf=150, lpf=3500, gdepth=0, fa=.8, fb=1.2),
              _pr("88336cd5", t0=4.0, t1=10.0, mode="rms", target=-24, hpf=150, lpf=3500, gdepth=0, fa=.8, fb=1.2)])
_mk("woodcreak", [_pr("5ed7b499", t1=2.4, lpf=6000, gdepth=38)])
_mk("gullC", [_pr("a7dd4db1", t0=1.4, t1=3.4, lpf=8000, hpf=300, gdepth=30, fb=.4)])
_mk("gasp", [_pr(i, lpf=7000, gdepth=35) for i in ("8e913f26", "5f6a964a", "dc075e45")])
_mk("tok", [_pr(i, lpf=7000, gdepth=40) for i in ("c807c3a5", "2d74dfa6", "f59ad5bb", "8a3add3a", "0ce0533d", "bd1e7dfa")])
_mk("base", L.hits("371af256", -25, .12, maxlen=.3)[:4] + [_pr(i, lpf=7000, gdepth=40) for i in ("170bd73c", "a05c0c67")])
_mk("thud", [_pr("33fba93b", t1=.7, lpf=2500), _pr("92496458", t1=.7, lpf=2500), _pr("3e394aa2", t1=.7, lpf=2500), _pr("c73fcf52", lpf=2500)])
_mk("wh", [_pr(i, lpf=8000, gdepth=50, fa=.01, fb=.08) for i in ("b7ae7822", "f1dc6045", "7843f159", "edf585a5", "7941e04f")])
_mk("whL", [_pr("eab8a6e2", lpf=7000, gdepth=50, fa=.02, fb=.3), _pr("86d2b266", t1=3.0, lpf=7000, gdepth=50, fa=.02, fb=.3)])
_mk("cloth", [_pr(i, lpf=8000, gdepth=32, fa=.01, fb=.05) for i in ("8f0efd72", "fa8a2096", "d56c8827", "423723a6", "696f0ea0", "48e166fd")])
_mk("flag", [_pr("679a1675", lpf=6000, gdepth=30, fa=.05, fb=.2), _pr("48e166fd", lpf=6000, gdepth=30, fa=.02, fb=.1)])
_mk("paper", [_pr("910aa4c0", lpf=8000), _pr("30d3f72b", gdepth=30, lpf=8000), _pr("2280cf97", lpf=8000), _pr("b111da7d", lpf=8000)])
_mk("gull", [_pr("dc618b97", lpf=8000), _pr("257b31e3", t0=3.5, t1=7.0, lpf=8000, gdepth=0, fa=.05, fb=.8)])
_mk("squelch", L.hits("84bba13f", -22, .25, maxlen=.5, lpf=5000)[:6] + [_pr(i, lpf=5000, gdepth=40) for i in ("a11fb938", "0ef058e3")])
_mk("drip", [_pr("1d0f248e", lpf=7000), _pr("665da039", t1=.6, lpf=7000)] + L.hits("b5519886", -25, .2, maxlen=.5, lpf=7000)[:6])
_mk("creak", [_pr("6b26ddfa", lpf=6000), _pr("a87db996", lpf=6000)] + L.hits("2eb447ed", -22, .3, maxlen=.8, lpf=6000)[:4])
_mk("pop", [_pr(i, lpf=8000, gdepth=40, fb=.01) for i in ("7b1f829e", "6ff2d0e8", "54410e5a", "130a70f2", "86a83b0f")])
_mk("tick", [_pr(i, lpf=9000, gdepth=40, fb=.01) for i in ("a1e70c65", "63f7ab1f", "aa763a9d", "af49dd2e")])
_mk("chime", [_pr("957f2cc6", lpf=9000, gdepth=0, fb=.8), _pr("04542d8c", lpf=6500, gdepth=0, fb=.8), _pr("bdb80941", lpf=9000, gdepth=0, fb=.8)])
_mk("rev", [_pr("99eb6767", lpf=7000, gdepth=40), _pr("16cb6afc", lpf=7000, hpf=200, gdepth=50, fa=.02, fb=.05)])
_mk("boom", [_pr("2223e34e", t1=1.6, lpf=900, hpf=30, gdepth=0, fb=.5)])
_mk("crackice", [_pr(i, lpf=9000, gdepth=42) for i in ("d0d5da51", "f0e06f5e")])
for _k, _v in POOL.items(): assert _v, _k

# ============================================================ event helpers
_b_shelf = biquad("lowshelf", 120, 0.707, -4.0)
_sos_hp45 = _sg.butter(2, 45, "highpass", fs=SR, output="sos")
sfx = np.zeros((2, N + PAD)); r = rng(41); _rr = rng(777); _cnt = {}; EVLOG = []
RN = lambda a, b: _rr.uniform(a, b)
def ev(x, f, g=0.0, p=0.0, lows=False):
    """place x at VOICE frame f (video time vt(f)); hp 45 Hz on everything, -4 dB low shelf for boom types"""
    x = np.asarray(x)
    x = pan(x, p) if x.ndim == 1 else x
    x = _sg.sosfilt(_sos_hp45, x, axis=-1)
    if lows: x = _sg.lfilter(*_b_shelf, x, axis=-1)
    place(sfx, x * dbg(g), vt(f))
def pick(name, k=None, rt=None):
    pool = POOL[name]
    if k is None: _cnt[name] = _cnt.get(name, -1) + 1; k = _cnt[name]
    x = pool[k % len(pool)]
    rt = _rr.uniform(0.95, 1.06) if rt is None else rt
    return L.rate(x, rt) if abs(rt - 1) > 1e-3 else x
def sm(name, f, g=-12, p=0.0, lows=False, k=None, rt=None, wide=False, lp_=None, dur=None, fo=0.15):
    """one sample hit; dur (frames) crops a long texture with a fade-out `fo` s"""
    EVLOG.append((name, f)); x = pick(name, k, rt)
    if dur: x = fades(x[: ns(dur / FPS)].copy(), 0.01, fo)
    if lp_: x = lp(x, lp_)
    ev(widen(x, r) if wide else x, f, g, p, lows)
def bed(name, a, b, g, k=None, p=0.0):
    """long texture spanning voice frames a..b (looped if short), faded in/out"""
    EVLOG.append((name, a)); x = pick(name, k, 1.0); n = ns((b - a) / FPS)
    x = np.tile(x, n // len(x) + 1)[:n]; ev(widen(fades(x, 0.25, 0.4), r), a, g, p)
def tone(f0, vel=0.6, dur=1.6, kind="pluck"):
    return I.pluck(f0, vel, r, dur=dur) if kind == "pluck" else I.glock(f0, vel, r, dur=dur)

# ============================================================ the hits (in story order)
# --- hook
sm("creak", T["creak0"], -15, -.2, k=0); bed("chain", T["pulley"][0], T["pulley"][1], -24, k=0, p=.15)
for j, f in enumerate(T["drips0"]): sm("drip", f, -17 - j, RN(-.3, .3), k=j)
sm("gull", T["gull0"], -24, .5, k=0)
sm("splash", T["splash"], -10, 0, k=0); sm("plop", T["splash"] + 3, -16, .1, k=0)
sm("chime", T["ping"], -20, k=0, wide=True); sm("clank", T["ping"], -22, .2, k=1, rt=1.4)
# --- dock 1761
sm("tok", T["sign1761"], -13, -.2, k=0); sm("pop", T["sign1761"] + 2, -16, -.2, k=0)
for j, f in enumerate(T["hits"]): sm("anvil", f, -14 - (j % 2) * 2, .15, k=j, rt=1.25)
bed("rivet", T["rivets"][0], T["rivets"][1], -24, k=0, p=.2); sm("base", T["whole"], -15, .1, k=0)
# --- shipworm: rasp from inside the wood, crumbs, the plank cracks
bed("rasp", T["rasp"][0], T["rasp"][1], -20, k=0); bed("rasp", T["rasp2"][0], T["rasp2"][1], -19, k=1)
for j, f in enumerate(T["crumbs"]): sm("paper", f, -24, RN(-.2, .2), k=j)
sm("cloth", T["turn"], -18, 0); sm("woodcreak", T["creak_plank"], -15, 0, k=0)
sm("woodcrack", T["crack"], -6, 0, k=0); sm("woodcrack", T["crack"] + 2, -12, .1, k=1)
for j, f in enumerate(T["pieces"]): sm("tok", f, -13 - j, (-.3, .2, 0)[j], k=j + 1)
# --- countermeasures
for j, f in enumerate(T["pops"]): sm("pop", f, -14, (-.3, -.1, .1, .3)[j], k=j)
sm("squelch", T["tar_plop"], -16, -.3, k=0); sm("tok", T["pat"], -13, .3, k=4)
bed("rasp", T["bite"][0], T["bite"][1], -18, k=1, p=.3); sm("woodcrack", T["bite"][1] - 4, -14, .3, k=1, rt=1.3)
sm("cloth", T["double_take"], -16, .2); sm("wh", T["wipe"], -12, wide=True, k=0)
# --- fouling: water along the hull fades out (the ship slows), barnacles click on
bed("waves", T["water_run"][0], T["water_run"][1], -18, k=0)
for j, f in enumerate(T["clicks"]): sm("tick", f, -20, RN(-.3, .3), k=j)
# --- voyage
sm("flag", T["sail"], -12, .2, k=0); sm("wh", T["wh_v"], -15, wide=True, k=1); sm("woodcreak", T["rig_creak"], -18, -.2, k=0, rt=.9)
for f in T["gulls"]: sm("gullC", f, -21, RN(-.5, .5), k=0)
bed("waves", T["waves_v"][0], T["waves_v"][1], -21, k=1)
# --- beach + bolt
bed("scrape", T["scrape"][0], T["scrape"][1], -23, k=0, p=.35)
for j, f in enumerate(T["taps"]): sm("clank", f, -17, -.2, k=j + 2, rt=1.5)
sm("clank", T["bolt"], -9, 0, k=0, rt=1.15); sm("crackice", T["bolt"], -16, 0, k=0, rt=.6)
bed("paper", T["crumble"][0], T["crumble"][1], -22, k=3); sm("gasp", T["gasp"], -18, .3, k=0)
# --- Wait: reverse suck into the word, then a clean tick
_rv = pick("rev", 0, 1.0); _rv = _rv[-ns((T["rev_suck"][1] - T["rev_suck"][0]) / FPS):]
ev(widen(fades(_rv, 0.05, 0.01), r), T["rev_suck"][0], -14); EVLOG.append(("rev", T["rev_suck"][0]))
sm("tick", T["reset"] + 1, -15, 0, k=0); sm("cloth", T["scratch"], -18, 0)
# --- film macro: bubbles, flakes, the larva slides off
for j, f in enumerate(T["bubbles"]): sm("bub", f, -21, RN(-.3, .3), k=j)
for j, f in enumerate(T["flake"]): sm("tick", f, -22, RN(-.3, .3), k=j + 1, rt=1.3)
sm("squelch", T["slide"], -19, .2, k=1, rt=1.3)
# --- soap (hard cut): table thud, press, wet squeak
sm("thud", T["cut_soap"], -15, 0, k=1, lows=True); sm("paper", T["press"], -16, .1, k=1); sm("squelch", T["squeak"], -14, .2, k=2, rt=1.4)
# --- battery (hard cut): cutaway opens, fizz, iron eaten in two steps
sm("tok", T["cut_bolt"], -15, 0, k=3); sm("wh", T["open_"], -16, k=2); bed("bub", T["fizz"][0], T["fizz"][1], -25, k=0)
for j, f in enumerate(T["eat"]): sm("crackice", f, -15 - j, 0, k=j, rt=.7); sm("paper", f + 2, -21, 0, k=j)
# --- fleet
sm("whL", T["crane"], -13, wide=True, k=0); sm("tok", T["sign1781"], -13, -.2, k=5); sm("pop", T["sign400"], -13, .2, k=1)
sm("flag", T["flags"], -16, .2, k=1); bed("waves", T["waves_f"][0], T["waves_f"][1], -22, k=0)
# --- saintes: dull distant booms (no gore)
sm("tok", T["sign1782"], -14, .2, k=0)
for j, f in enumerate(T["booms"]): sm("boom", f, -13 - j, (-.4, .3, -.2, .4)[j], k=0, lows=True, rt=1 + .05 * j)
# --- bolts: old bolt clank, anvil, solid brass clack on "zinc"
sm("clank", T["clank_old"], -14, -.2, k=3)
for j, f in enumerate(T["anvil"]): sm("anvil", f, -15, -.1, k=j)
sm("anvil", T["brass"], -8, 0, k=2, rt=.9); sm("thud", T["brass"], -14, 0, k=2, lows=True)
# --- pants: cloth, clothespin, swing, creak, then the loop splash (wraps onto frame 0)
sm("cloth", T["cloth"], -15, .2); sm("tok", T["pin"], -11, .25, k=1); sm("cloth", T["swing"], -20, .2)
sm("creak", T["creak_end"], -17, -.2, k=1)
sm("creak", END + T["creak0"], -15, -.2, k=0)   # = the opening creak, wrapped

# ============================================================ wrap the overflow (loop)
def wrap(x):
    y = x[:, :N].copy(); y[:, :x.shape[1] - N] += x[:, N:]; return y
sfx = wrap(sfx)

# ============================================================ voice
v, _ = read_wav(os.path.join(HERE, "voice.wav"))
voice = np.zeros((2, N)); vv = st(v.mean(0) if v.ndim > 1 else v); i0 = ns(PRE / FPS); voice[:, i0:i0 + vv.shape[1]] = vv[:, :N - i0]
words = json.load(open(os.path.join(HERE, "words_f.json")))

# ============================================================ music (Sonican "Curious Background Music", approved)
_m, _ = read_wav(os.path.join(HERE, "sfx", "music.wav")); _m = _m if _m.ndim == 2 else np.stack([_m, _m])
lead = int(np.argmax(np.abs(_m).max(0) > 0.01))                 # skip the track's leading silence
A_END = vt(T["music_out"] + 4)                                   # segment A = track start .. "But" (bolt beat)
B_AT = vt(T["reset"])                                            # segment B starts on "Wait"
TLEN = _m.shape[1] / SR; TEND = 61.5                             # musical end of the track (tail to ~62 s)
p = TEND - (DUR - 0.8 - B_AT)                                    # track end lands 0.8 s before the loop point
_env = np.sqrt(uniform_filter1d(_m.mean(0) ** 2, ns(0.02)))      # snap the resume point to a nearby onset
_w = slice(ns(p - 0.5), ns(p + 0.5)); p = (_w.start + int(np.argmax(np.diff(_env[_w])))) / SR - 0.01
music = np.zeros((2, N + PAD))
segA = _m[:, lead:lead + ns(A_END)]; music[:, :segA.shape[1]] += fades(segA, 0.12, 0.25)
segB = _m[:, ns(p):]; place(music, fades(segB, 0.25, 0.05), B_AT)
music = music[:, :N]
music = fades(music, 0.15, 1.0)
autom = np.zeros(N); tv = np.arange(N) / SR
def ramp_db(a, b, db, fi=0.08, fo=0.25):
    A, B = vt(a), vt(b); e = np.clip((tv - A) / fi + 1, 0, 1) * np.clip((B - tv) / fo + 1, 0, 1)
    return e * db
autom += ramp_db(1428, 1460, -4.0)                               # "the iron gets eaten": thinner
autom += ramp_db(1461, 1639, 2.0, fi=.5, fo=.6)                  # fleet: music opens a little
music *= dbg(autom)[None, :]
duck = np.ones(N)
for w in words: a, b = ns(vt(w["f"]) - 0.05), ns(vt(w["e"]) + 0.12); duck[max(0, a):min(N, b)] = dbg(-3)
duck = np.convolve(duck, np.ones(ns(.12)) / ns(.12), mode="same")

# ============================================================ mix chain (as molasses v12)
def compress(x, thr=-24.0, ratio=2.0, att=0.01, rel=0.12, hop=ns(0.005)):
    nb = x.shape[1] // hop; e = np.sqrt(np.mean(x[:, :nb * hop].reshape(2, nb, hop) ** 2, axis=(0, 2))) + 1e-9
    lvl = 20 * np.log10(e); gr = np.minimum(0, (thr - lvl) * (1 - 1 / ratio)); s_ = np.zeros(nb); c_ = 0.0
    ka, kr = np.exp(-hop / SR / att), np.exp(-hop / SR / rel)
    for i in range(nb): k_ = ka if gr[i] < c_ else kr; c_ = k_ * c_ + (1 - k_) * gr[i]; s_[i] = c_
    return x * dbg(np.interp(np.arange(x.shape[1]), (np.arange(nb) + 0.5) * hop, s_))[None, :]
voice = _sg.lfilter(*biquad("highshelf", 7000, 0.707, -5.0), _sg.sosfilt(_sg.butter(2, 100, "highpass", fs=SR, output="sos"), voice, axis=-1), axis=-1)
voice = compress(voice)
vL = integrated(voice); mL = integrated(music)
VOICE_DB = 2.0
MUSIC_LU = 16.5                                                  # music integrated this far under the voice (before the word duck)
music *= dbg(vL - MUSIC_LU - mL) * duck[None, :]
sfx = compress(sfx, thr=-34.0, ratio=2.5, att=0.02, rel=0.25)
SFX_REL = -3.0
sfx *= dbg(vL + VOICE_DB + SFX_REL - integrated(sfx))
def sidechain(x, key, margin=6.0, maxred=9.0, hop=ns(0.01)):
    nb = x.shape[1] // hop
    rms = lambda a: 10 * np.log10(np.mean(a[:, :nb * hop].reshape(2, nb, hop) ** 2, axis=(0, 2)) + 1e-12)
    xs = uniform_filter1d(rms(x), 8); ks = uniform_filter1d(rms(key), 25)
    red = np.where(ks > -48, np.clip(ks - margin - xs, -maxred, 0), 0.0)
    s_ = np.zeros(nb); c_ = 0.0; ka, kr = np.exp(-hop / SR / 0.015), np.exp(-hop / SR / 0.25)
    for q in range(nb): k_ = ka if red[q] < c_ else kr; c_ = k_ * c_ + (1 - k_) * red[q]; s_[q] = c_
    return x * dbg(np.interp(np.arange(x.shape[1]), (np.arange(nb) + .5) * hop, s_))[None, :]
sfx = sidechain(sfx, voice * dbg(VOICE_DB))
def narrow(x, db=-4.0):
    m_, s_ = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2; s_ = s_ * dbg(db); return np.stack([m_ + s_, m_ - s_])
def limit(mix, ceil):
    peak = np.max(np.abs(mix), 0); lim = np.minimum(1, dbg(ceil) / np.maximum(peak, 1e-9))
    w_ = ns(0.004); lim = uniform_filter1d(minimum_filter1d(lim, w_ * 2), w_); return mix * lim[None, :]
sfx = limit(sfx, 20 * np.log10(np.abs(voice).max() * dbg(VOICE_DB)) - 1.0)
raw = narrow(voice * dbg(VOICE_DB) + music * dbg(VOICE_DB) + sfx)
ceil = -1.6
for _ in range(6):
    g = dbg(-14.0 - integrated(raw)); mix = limit(raw * g, ceil)
    for _ in range(4): g *= dbg(-14.0 - integrated(mix)); mix = limit(raw * g, ceil)
    if true_peak(mix) <= -1.05: break
    ceil -= 0.3
assert mix.shape[1] == N
write_wav(os.path.join(HERE, "mix.wav"), mix)
V, M, S = voice * dbg(VOICE_DB) * g, music * dbg(VOICE_DB) * g, sfx * g
print("mix", round(integrated(mix), 2), "LUFS  TP", round(true_peak(mix), 2), "dBTP  len", round(N / SR, 3), "s")
print("voice", round(integrated(V), 1), "music", round(integrated(M), 1), "(", round(integrated(V) - integrated(M), 1), "LU under voice )  sfx", round(integrated(S), 1))
print("sample events:", len(EVLOG), "| per 10 s:", [sum(1 for _, f in EVLOG if a <= f < a + 300) for a in range(0, END, 300)])
