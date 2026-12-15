# Sound for "Why Warships Were Painted Like Zebras" (DIORAMA). Adapted from shorts/eiffel/sound.py (same chain, same rules).
# Real samples (Openverse CC0 / CC BY, credits in shorts/molasses/sfx_dl/CREDITS.md + shorts/ice/sfx_dl/CREDITS.md), cleaned by
# shorts/molasses/sfxlib.py. Music = approved Pixabay track Sonican "Curious Background Music" (05; eiffel used 04 -> alternate,
# references/MUSIC.md), 16.5 LU under the voice, -3 dB duck on words, OUT for ~0.4 s before "fires". SFX bus voice-sidechained.
# Master -14 LUFS, TP <= -1 dBTP. Output mix.wav 48 kHz stereo. Every time hangs on a WORD (dazzle_keys K) -> new take = re-run.
# LOOP: everything ringing past the end is wrapped onto the start.
# usage: python sound.py
import os, sys, json, collections
import numpy as np
from scipy import signal as _sg
from scipy.ndimage import minimum_filter1d, uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
MOL = os.path.join(HERE, "..", "molasses")
sys.path.insert(0, AUD); sys.path.insert(0, MOL)
from dsp import biquad, SR, ns, dbg, rng, lp, hp, pan, st, place, widen, integrated, true_peak, read_wav, read_wav_at, soften_cuts, write_wav, fades, momentary_max
import instruments as I
import sfx_gen as G
import sfxlib as L

# ============================================================ contract (engine_v2/v2/stories/dazzle_layout.js + dazzle_keys.js)
FPS, PRE, END = 30, 3, 1250
FR = END + PRE
DUR = FR / FPS; N = ns(DUR); PAD = ns(4.0)
vt = lambda f: (f + PRE) / FPS
import re as _re
_kj = open(os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "engine_v2", "v2", "stories", "dazzle_keys.js"), encoding="utf-8").read()
K = json.loads(_re.search(r"export const K = (?:strict\()?(\{.*?\})", _kj).group(1))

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

# ============================================================ the hits (in story order, all on words / story frames)
RIN = 1253 - 3   # last voice frame of the render
# --- harbour bed: soft waves + far gulls under the raft scenes and the end
bed("waves", -3, 254, -30, k=0); bed("waves", 1116, 1250, -30, k=1)
sm("gull", 20, -28, -.5, k=1); sm("gullC", 140, -26, .5, k=0); sm("gull", 1170, -27, .4, k=0)
# --- hook: brush bristles drag on the hull (rasp), tug of war creak, the second wide brush swishes in
bed("rasp", -3, 40, -30, k=0, p=-.2); sm("creak", 12, -25, -.1, k=0, rt=1.0); sm("creak", 28, -24, -.1, k=1, rt=.9); sm("cloth", 30, -21, .1)   # V2: rasp/squeak quieter; jerk at 1,0 s
def boing(f, g, f0=196.0):   # V6: elastic note of the bent pole snapping back (pitch wobble, short)
    t = np.arange(ns(.42)) / SR; ph = 2 * np.pi * np.cumsum(f0 * (1 + .18 * np.exp(-t / .06) * np.sin(2 * np.pi * 11 * t)) * (1 - .12 * t)) / SR
    x = (np.sin(ph) + .25 * np.sin(2 * ph)) * np.exp(-t / .11) * np.minimum(1, t / .003); EVLOG.append(("boing", f)); ev(lp(x, 2400), f, g, -.1, False)
boing(31, -21); sm("squelch", 32, -18, -.15, k=2, rt=1.1)   # V6 brief: dry scrape (rasp bed) -> elastic tone -> wet splat at the jerk (drips start)
sm("wh", 70, -20, .4, k=0); bed("rasp", 76, 98, -27, k=1, p=.3); sm("cloth", 83, -19, -.1, k=1); sm("pop", 84, -22, -.1, k=1)   # release
# --- pull back on "stripes": quick strokes on "stripes" / "zigzags"
sm("wh", 99, -17, wide=True, k=1); sm("scrape", K["stripes"], -22, .3, k=0); sm("scrape", K["zigzags"], -22, -.3, k=1)
# --- rag gag: rub, swish over the rag, deadpan pocket
sm("cloth", 141, -19, 0); bed("rasp", 149, 181, -27, k=0); sm("scrape", 191, -19, .2, k=2); sm("cloth", 193, -24, .25, k=3, dur=5, fo=.04); sm("cloth", 198, -27, .25, k=4, dur=5, fo=.04)   # V6: hand wipes into the void
sm("cloth", 246, -19, .1); sm("bub", 225, -26, -.4, k=0)        # periscope wake passes (Vorbote)
# --- U-boats: periscope rises (splash), ships sink one after another (thud + bubbles), cloud shadow
sm("splash", 255, -19, .3, k=0); sm("whL", 256, -22, wide=True, k=0)
SINKF = [287 + d for d in (0, 12, 22, 30, 36, 41, 45, 48)]   # V5: matches dazzle_layout SINK (losses accelerate)
TKF = [SINKF[0] + 2, SINKF[1] + 2, SINKF[2] + 2, SINKF[3] + 2, SINKF[4] + 3]   # V6: matches dazzlecast ledger TK (glance, then tick); no tick for 6-8
for i, f in enumerate(TKF): sm("paper", f + 1, -25 + min(i, 4) * .5, .35, k=0 if i < 4 else 1, rt=1.0 + .06 * i, dur=4 if i < 4 else 7, fo=.04)
PAPER_TICK = dict(k=0, rt=1.0)   # the same scratch comes back, broken off, at the notebook (35,5 s)
for i, f in enumerate(SINKF):
    sm("boom", f + 4, -27 - (i % 2) + (i == 7) * 2, (-.4 + .12 * i), rt=.8); sm("bub", f + 8, -29, (-.4 + .12 * i), k=i, rt=.7)   # V6: the eighth too (the pencil stops on it)   # V2: deeper, subtler water instead of playful plops
# --- studio: room tone change, model slides on the table, "can't hide" tick, she takes it
sm("tok", 345, -17, 0, k=0); bed("scrape", 352, 362, -24, k=3); sm("cloth", 371, -24, .3, k=2, dur=8, fo=.03); sm("tok", 379, -20, .3, k=3, rt=1.35); sm("cloth", 397, -24, .3, k=5, dur=8, fo=.03); sm("tok", 405, -20, .3, k=1, rt=1.2); sm("tok", 414, -22, .35, k=2, rt=1.5)   # V6: blinds snap shut + bottom rod; brush picked up sm("tick", K["hide2"], -19, .2, k=1)
sm("tok", 446, -16, .2, k=1)
# --- painting: small brush dabs; the turntable flick + spinning rasp; hand pushed away
for j, f in enumerate(range(452, 496, 9)): sm("tick", f, -24, .2, k=j % 4, rt=.8)
sm("tok", K["spun"] + 4, -14, .1, k=2); bed("rasp", K["spun"] + 5, K["would"] - 6, -25, k=1); sm("cloth", K["spun"] + 25, -18, -.2); sm("pop", K["spun"] + 27, -18, -.1, k=0)
# --- periscope: brass clank when he grabs it, soft tok on the ring view
sm("clank", K["then"] + 6, -21, 0, k=0, rt=1.3); sm("scrape", K["then"] + 14, -27, .15, k=2, dur=8, fo=.05); sm("tok", K["would"] - 6, -18, 0, k=3, rt=1.25)   # V6: eyepiece pushed over; the drifting model stops audibly sm("tok", 585, -18, 0, k=3)
# --- point both ways: two quick cloth swishes
sm("cloth", K["what"] + 2, -19, -.3); sm("cloth", K["looking"] + 2, -19, .3)
# --- hidden cut model -> ship, ring opens, DIORAMA SIGNATURE: the plinth flap drops (wood creak + brass clack)
sm("whL", 666, -20, wide=True, k=1); sm("wh", 682, -18, wide=True, k=2)
sm("woodcreak", 688, -17, 0, k=0, rt=1.15); sm("tok", 705, -16, 0, k=4, rt=.85, lp_=2500)   # V6: soft wood, no brass   # V2: flap 6 frames shorter
sm("cloth", 712, -21, .2); sm("pop", K["scope"] - 1, -19, .2, k=1)          # cap slides down, pushed up
# --- aim: periscope ticks while the crosshair hunts, a firm tick on "aim"
for j, f in enumerate([744, 760, 778, 794]): sm("tick", f, -22, 0, k=j)
sm("tok", K["aim"] - 1, -14, 0, k=5)
# --- V3 zebras (now 828..896, ChatGPT V2 review): hoof patter, the herd overtakes close to the lens
for j, f in enumerate(range(830, 896, 5)): sm("base", f, -27 + 3 * np.sin(j * .3), -.3 + .2 * np.sin(j), k=j % 6, rt=1.3)
for j, f in enumerate(range(868, 896, 3)): sm("base", f, -23 + 2 * np.sin(j), -.8 + 1.6 * (j / 9), k=(j + 3) % 6, rt=1.15)
sm("wh", 880, -24, wide=True, k=2)
# --- V3 match cut zebra stripes -> hull stripes (897): one brush swish, then the sea under the hull glide
for j, (d, gg, lpf) in enumerate([(0, -17, 6000), (4, -25, 2200), (9, -30, 1400), (15, -35, 1000)]): sm("base", 894 + d, gg, -.1 + .1 * j, k=4, rt=.85, lp_=lpf)   # V6: the last hoof, hollow echo
sm("wh", 896, -22, wide=True, k=4); sm("scrape", 898, -23, .2, k=1); bed("waves", 897, 948, -31, k=1)
# --- V3 captain close-up: tick on "guesses", heartbeat (synth, lub-dub), the sweat drop lands, BUTTON (clack + boom)
sm("tick", K["guesses"] + 3, -18, 0, k=2)
def heart(f, g):
    t = np.arange(ns(.45)) / SR
    x = np.sin(2 * np.pi * 52 * t) * np.exp(-t / .05) * (t < .14) + .6 * np.sin(2 * np.pi * 61 * np.maximum(t - .17, 0)) * np.exp(-np.maximum(t - .17, 0) / .05) * (t >= .17)
    x = lp(x * np.minimum(1, t / .004), 180)
    x = x + .35 * lp(np.tanh(3 * x), 420)                          # V5: soft upper harmonics -> audible on phone speakers too
    EVLOG.append(("heart", f)); ev(x, f, g, 0, False)
HB = [950, 966, 979, 1016, 1034]   # V4: speeds up toward the button; in the frozen slow motion two big slow beats
for j, f in enumerate(HB): heart(f, -8 + (j in (1, 2)) * 1.5 + (j >= 3) * 5)   # V5 (ChatGPT V4): heartbeat more present
sm("drip", 986, -24, .2, k=0)
sm("clank", SLOW_BTN := K["fires"], -11, .1, k=2); sm("tok", K["fires"], -14, 0, k=5); sm("boom", K["fires"] + 1, -15, 0, k=0, lows=True)
# --- V4 chase + slow motion (997..1046): real-speed rush behind the torpedo, then the world "freezes" (everything muffled,
#     near silence, heartbeat), back to real speed with a clean splash; cap lands; nothing on the hard cut to the desk
sm("whL", 997, -14, -.2, wide=True, k=0, rt=1.0); bed("bub", 997, 1006, -22, k=1, p=-.2); sm("splash", 999, -21, -.3, k=0)
sm("whL", 1005, -17, 0, wide=True, k=1, rt=.45, lp_=900)          # the slow-down: a whoosh dropping into a muffled rumble
bed("bub", 1008, 1040, -30, k=2, p=-.1); sm("gasp", 1020, -22, .2, k=0, rt=.6, lp_=1800); sm("drip", 1027, -25, .1, k=1, rt=.6, lp_=2000)
sm("wh", 1041, -16, 0, wide=True, k=3, rt=1.7)   # V5: snap back to real speed (rising whoosh into the splash)
sm("plop", 1042, -12, -.1, k=0, rt=.55, lows=True); sm("plop", 1044, -14, .05, k=0, rt=.62, lows=True); sm("splash", 1046, -19, -.1, k=2, rt=1.15)   # V6: deep double plop with mids, then the back-splash, separately
sm("cloth", 1048, -21, .25, k=1, dur=6, fo=.05)   # V5b: cap lands on the head (now 5 frames earlier)
# --- note: pencil hover, no tick, pencil laid down
sm("paper", K["nobody"] + 4, -22, .1, dur=2, fo=.012, **PAPER_TICK)   # V6: the ledger scratch, broken off (tip never touches) sm("tok", K["prove"] + 16, -18, .1, k=0)
# --- safer: relieved exhale, rag dab
sm("cloth", K["crews"] - 3, -23, .2, k=1, dur=6, fo=.04); sm("cloth", K["crews"] + 14, -20, .2, k=3); sm("gasp", K["crews"] + 16, -19, .1, k=1)   # V6 Review Nr. 3: grip 5 f earlier, forehead contact at crews+14   # V6: rag toward the paint, stop; wipe; relieved exhale
# --- end: whoosh out, two pointing swishes, the finger fold
sm("wh", 1158, -17, wide=True, k=3); sm("cloth", K["they"] - 3, -20, .3); sm("cloth", K["they"] + 1, -20, -.3); sm("pop", K["they"] + 6, -21, -.3, k=2)
# --- V7 (Regie V7 Ton): only two new sounds, no whooshes. Bristle spring-back = short dry flutter (bristles slapping back
#     into shape, ~5 frames, AM ~38 Hz); the turntable run-out = quiet friction whirr whose pitch and level sink into the stop
def bristle(f, g, dur=.17, am=38.0, cut=5200):
    t = np.arange(ns(dur)) / SR; n = rng(int(f) * 7 + 1).standard_normal(len(t))
    x = hp(lp(n, cut), 900) * (.55 + .45 * np.sign(np.sin(2 * np.pi * am * t * (1 - .35 * t / dur)))) * np.exp(-t / (dur * .32)) * np.minimum(1, t / .002)
    EVLOG.append(("bristle", f)); ev(x, f, g, .1, False)
def runout(f_end, g, dur=.9):
    t = np.arange(ns(dur)) / SR; u = t / dur; n = rng(int(f_end) * 7 + 3).standard_normal(len(t))
    ph = 2 * np.pi * np.cumsum(70 * (1 - .55 * u)) / SR
    x = lp(n, 1400) * (.6 + .4 * np.sin(ph)) * (1 - u) ** 1.6 * np.minimum(1, t / .05)
    EVLOG.append(("runout", f_end)); ev(hp(x, 120), f_end - int(round(dur * 30)), g, 0, False)
bristle(HOOKREL_ := 82, -24); bristle(485, -31, dur=.12, am=52, cut=7000)   # hook release (2,7 s) + the miniature at 15 s
runout(K["would"] - 6, -29)                                                  # disc runs out into the existing stop tok
# --- loop: the brush wipe across the lens = the opening brush rasp (wrapped)
bed("rasp", 1229, 1246, -19, k=1); sm("scrape", 1233, -18, .2, k=1); sm("scrape", 1240, -18, -.2, k=2)   # V6: two-pass diagonal brush

# ============================================================ wrap the overflow (loop)
def wrap(x):
    y = x[:, :N].copy(); y[:, :x.shape[1] - N] += x[:, N:]; return y
sfx = wrap(sfx)

# ============================================================ voice
v = read_wav_at(os.path.join(HERE, "voice.wav"))      # voice.wav = 24 kHz TTS: resample, never place raw (2x speed bug)
voice = np.zeros((2, N)); vv = st(v.mean(0) if v.ndim > 1 else v); i0 = ns(PRE / FPS); voice[:, i0:i0 + vv.shape[1]] = vv[:, :N - i0]
words = [{"f": round(w["s"] * FPS), "e": round(w["e"] * FPS)} for w in json.load(open(os.path.join(HERE, "words.json")))]

# ============================================================ music (Sonican "Curious Background Music", approved; eiffel used the other track)
_m = read_wav_at(os.path.join(HERE, "music.wav")); _m = _m if _m.ndim == 2 else np.stack([_m, _m])
lead = int(np.argmax(np.abs(_m).max(0) > 0.01))
music = np.zeros((2, N + PAD)); seg = _m[:, lead:lead + N]; music[:, :seg.shape[1]] += fades(seg, 0.12, 0.6)
music = music[:, :N]; music = fades(music, 0.15, 1.2)
autom = np.zeros(N); tv = np.arange(N) / SR
def ramp_db(a, b, db, fi=0.08, fo=0.25):
    A, B = vt(a), vt(b); e = np.clip((tv - A) / fi + 1, 0, 1) * np.clip((B - tv) / fo + 1, 0, 1)
    return e * db
autom += ramp_db(948, 1046, -12.0, fi=.6, fo=.3)        # V3/V4: music thins under the captain close-up
autom += ramp_db(986, 1046, -30.0, fi=.1, fo=.4)        # out for the button and the slow motion (heartbeat carries it)
autom += ramp_db(1062, 1082, -40.0, fi=.03, fo=.5)      # silence on the hard cut to the desk, back on "nobody"
autom += ramp_db(K["german"], K["norman"], -3.0, fi=.3, fo=.6)          # U-boat threat: thinner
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
