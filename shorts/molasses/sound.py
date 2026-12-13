# Sound for "Why A Wave Of Syrup Hit Boston" (DIORAMA). Voice unchanged; synthesized SFX on the picture's frames
# (voice time, story PRE = 3 frames added at the end); music = approved Pixabay track (Sonican "Curious Background
# Music", see references/MUSIC.md), 16 LU under the voice, -3 dB duck on words. Master -14 LUFS, TP <= -1 dBTP (v4: hp45 on all sfx, low-shelf -4 dB on rumble/boom types, beds lp 4k, voice +2 dB + gentle comp, ambience -40, side -24 dB rel. mid).
import os, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
sys.path.insert(0, AUD)
from dsp import biquad, SR, ns, dbg, rng, lp, hp, bp, pan, st, place, widen, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, fades, colored, momentary_max
import instruments as I
import sfx_gen as G

FPS, FR, PRE = 30, 1996, 3
DUR = FR / FPS; N = ns(DUR)
fr = lambda f: f / FPS
words = json.load(open(os.path.join(HERE, "words.json")))
v, sr = read_wav(os.path.join(HERE, "voice.wav"))
voice = np.zeros((2, N)); vv = st(v.mean(0) if v.ndim > 1 else v); voice[:, : min(N, vv.shape[1])] = vv[:, :N]
m2f = I.m2f
nrm = lambda x: x / (np.max(np.abs(x)) + 1e-9)

sfx = np.zeros((2, N)); r = rng(23)
from scipy import signal as _sg
_b_shelf = biquad("lowshelf", 120, 0.707, -4.0)
_sos_hp45 = _sg.butter(2, 45, "highpass", fs=SR, output="sos")
def ev(x, f, g=0.0, p=0.0, lows=False):
    # lows=True: rumble/wave/boom/burst-type sound -> -4 dB low shelf below 120 Hz; every event gets hp 45 Hz
    x = np.asarray(x)
    while x.ndim > 2: x = x[0]
    x = pan(x, p) if x.ndim == 1 else x
    x = _sg.sosfilt(_sos_hp45, x, axis=-1)
    if lows: x = _sg.lfilter(*_b_shelf, x, axis=-1)
    place(sfx, x * dbg(g), fr(f))
def rumble(dur, r, f_hi=160, rise=0.0):
    n = ns(dur); t = np.arange(n) / SR; x = lp(colored(n, r, 0.9), f_hi) * (0.4 + 0.6 * (t / dur) ** (1 + rise))
    return fades(nrm(x), 0.05, 0.2)
def boom(r, dur=2.2):
    t = np.arange(ns(dur)) / SR; b = np.sin(2 * np.pi * (48 + 50 * np.exp(-t * 14)) * t) * np.exp(-t * 2.2)
    n = lp(colored(len(t), r, 0.6), 2400) * np.exp(-t * 5) * 0.9
    return fades(nrm(b + n), 0.001, 0.3)
def clang(r, f0=420, dur=1.4):
    t = np.arange(ns(dur)) / SR; x = sum(a * np.sin(2 * np.pi * f0 * k * t + k) * np.exp(-t * (2.5 + k)) for k, a in [(1, 1), (2.76, 0.6), (5.4, 0.35), (8.9, 0.2)])
    return fades(nrm(x * np.minimum(1, t / 0.002)), 0.001, 0.2)
def squelch(r, dur=0.35, f=220):
    x = bp(colored(ns(dur), r, 0.6), f, f * 5) * np.hanning(ns(dur)) + 0.6 * G.bubbles(dur, r, 14, 120, 700)
    return nrm(x)
def scrape(r, dur=0.22):
    x = bp(colored(ns(dur), r, 0.3), 1800, 6000) * np.hanning(ns(dur)); return nrm(x)
def stroke(r, dur=0.25):
    x = bp(colored(ns(dur), r, 0.5), 500, 3500) * np.hanning(ns(dur)) ** 0.7; return nrm(x)


# ===== v12: REAL SAMPLES (Openverse, CC0 / CC BY, see sfx_dl/CREDITS.md). Cleaned by sfxlib (hp/lp/noise-gate/trim/fade) =====
import sfxlib as L
# --- PLACEHOLDER TIMINGS for the two scenes that are being re-animated (story frames) - CHANGE ONLY HERE -----------------
TIMINGS = dict(
    rewind_start=82, rewind_end=120,         # FINAL (rewind agent): tape-stop hitch 82-91, reverse flow 86-120 (peak ~103), flood back at 120
    assemble_start=109, assemble_end=141,    # rivet ticks span 110-141
    panel_snaps=[109, 111, 113, 116, 118, 122, 124, 125, 129, 131, 132, 133], big_snaps=[125, 132],
    assemble_rivets=24,
    roof_lift=120, roof_flip=128,
    tank_lock=136,                           # roof lands = tank complete (bounces until ~142)
    paint_peel=(138, 151), fast_rewind=(136, 162), crane_whoosh=(140, 170),
    # BIRDS (final story frames from the lead, NOT through wf()). kind: burst = take-off flutter + chirps (loud, centre);
    # flock = pass with light flaps+chirps panned p0->p1; laps = street pigeon flutter every `every` frames; gulls = n quiet cries; scatter = wave scare
    birds=[
        dict(kind="burst", f0=15, f1=45, g=-9, p0=0.0, p1=0.0),
        dict(kind="flock", f0=45, f1=117, g=-17, p0=-0.3, p1=0.6),
        dict(kind="laps", f0=127, f1=213, g=-21, every=88),
        dict(kind="flock", f0=227, f1=309, g=-19, p0=-0.8, p1=0.8),
        dict(kind="gulls", f0=227, f1=409, g=-26, n=3, p0=-0.7, p1=-0.4),
        dict(kind="flock", f0=655, f1=697, g=-19, p0=-0.8, p1=0.8),
        dict(kind="scatter", f0=803, f1=812, g=-8),
        dict(kind="flock", f0=807, f1=925, g=-24, p0=0.3, p1=-0.3),
        dict(kind="gulls", f0=977, f1=1025, g=-26, n=1, p0=0.4, p1=0.4),
        dict(kind="flock", f0=1057, f1=1123, g=-19, p0=-0.8, p1=0.8),
        dict(kind="gulls", f0=1129, f1=1151, g=-26, n=1, p0=-0.6, p1=-0.6),
        dict(kind="gulls", f0=1387, f1=1437, g=-26, n=1, p0=0.3, p1=0.3),
        dict(kind="flock", f0=1387, f1=1437, g=-22, p0=-0.4, p1=0.4),
        dict(kind="gulls", f0=1473, f1=1599, g=-25, n=3, p0=0.8, p1=-0.8),
        dict(kind="flock", f0=1479, f1=1581, g=-21, p0=0.6, p1=-0.5),
        dict(kind="close", f0=1565, f1=1581, g=-11, p0=0.2, p1=0.8),
        dict(kind="gulls", f0=1815, f1=1995, g=-28, n=3, p0=-0.5, p1=0.5),
        dict(kind="laps", f0=1823, f1=1851, g=-20, every=28),
    ],
)
SFX_TRIM = 0.0        # dB, whole sample layer relative to the synth layer
POOL = {}
def _mk(name, items): POOL[name] = [a for a in items if len(a) > 64]
_pr = L.prep
_mk("tok", [_pr(i, lpf=7000, gdepth=40) for i in ("c807c3a5", "2d74dfa6", "f59ad5bb", "8a3add3a", "0ce0533d", "bd1e7dfa")])
_mk("step", L.hits("371af256", -25, .12, maxlen=.3)[:3] + [_pr(i, lpf=7000, gdepth=40) for i in ("170bd73c", "59d59ce4", "6e730098", "a05c0c67", "35389ea5")])
_mk("hoof", L.hits("fd3314ae", -20, .12, maxlen=.35)[:24])
_mk("hoofd", L.hits("8d17cf5f", -20, .2, maxlen=.3, lpf=6000)[:20])
_mk("thud", [_pr("33fba93b", t1=.7, lpf=2500), _pr("92496458", t1=.7, lpf=2500), _pr("3e394aa2", t1=.7, lpf=2500), _pr("c73fcf52", lpf=2500)])
_mk("wh", [_pr(i, lpf=8000, gdepth=50, fa=.01, fb=.08) for i in ("b7ae7822", "f1dc6045", "7843f159", "edf585a5", "7941e04f")])
_mk("whL", [_pr("eab8a6e2", lpf=7000, gdepth=50, fa=.02, fb=.3), _pr("86d2b266", t1=3.0, lpf=7000, gdepth=50, fa=.02, fb=.3), _pr("0453066f", lpf=7000, fa=.01, fb=.2), _pr("18573bee", lpf=6000, hpf=200, gdepth=50, fa=.02, fb=.4)])
_mk("cloth", [_pr(i, lpf=8000, gdepth=32, fa=.01, fb=.05) for i in ("8f0efd72", "fa8a2096", "d56c8827", "423723a6", "696f0ea0", "48e166fd")])
_mk("flag", [_pr("679a1675", lpf=6000, gdepth=30, fa=.05, fb=.2), _pr("48e166fd", lpf=6000, gdepth=30, fa=.02, fb=.1)])
_mk("paper", [_pr("910aa4c0", lpf=8000), _pr("30d3f72b", gdepth=30, lpf=8000), _pr("2280cf97", lpf=8000), _pr("b111da7d", lpf=8000), _pr("6a3970d8", lpf=8000), _pr("d23cdeef", t1=1.2, lpf=8000)])
_mk("brush", L.hits("14f0a79f", -25, .3, maxlen=1.2, lpf=7000) + [_pr("47b83008", lpf=7000, gdepth=30, fb=.2), _pr("a95f3a8b", t1=2.0, mode="rms", target=-22, gdepth=0, lpf=5000, fa=.1, fb=.4)])
_mk("scrape", [_pr(i, gdepth=35, lpf=8000) for i in ("35fc2ab5", "71e089c4", "5892387e", "2e0fe0da")] + [_pr("3a1bc12c", t1=1.2, lpf=6000)])
_mk("bucket", [_pr(i, lpf=7000) for i in ("31e2d774", "cfa9b186", "c7099dfd")])
_mk("shovel", [_pr("edbb42aa", lpf=7000), _pr("3f4501af", lpf=7000), _pr("ff09df7c", t1=2.5, lpf=7000, gdepth=35), _pr("8a094249", t1=1.2, lpf=7000)])
_mk("gavel", [_pr(i, lpf=8000) for i in ("e5cd2f16", "cbf3f86c", "48d111cb")])
_mk("gasp", [_pr(i, lpf=7000, gdepth=35) for i in ("dc075e45", "a58ceb4d", "6cf1a4f5", "0b3e9906", "5f6a964a", "8e913f26")])
_mk("ooh", [_pr("53640464", lpf=6000, gdepth=35, fa=.05, fb=.3)])
_mk("murmur", [_pr("2c99b37f", t0=1.5, t1=9, mode="rms", target=-24, hpf=150, lpf=5000, gdepth=0, fa=.6, fb=.9), _pr("526fed3a", t0=5.0, t1=11.5, mode="rms", target=-24, hpf=150, lpf=5000, gdepth=0, fa=.1, fb=1.0), _pr("93fc7f6c", t0=2, t1=9, mode="rms", target=-24, hpf=150, lpf=5000, gdepth=0, fa=.6, fb=.9)])
_mk("cheer", [_pr("bfb7ab87", t1=5.5, mode="rms", target=-22, hpf=200, lpf=6000, gdepth=0, fa=.1, fb=.8), _pr("c5ff6b85", mode="rms", target=-22, hpf=200, lpf=6000, gdepth=0, fa=.1, fb=.6)])
_mk("laugh", L.hits("9e08858d", -25, .4, maxlen=.6, lpf=7000)[:4] + [_pr("8a565223", lpf=7000, gdepth=35)])
_mk("train", [_pr("df39815f", t0=3.0, t1=9.0, mode="rms", target=-22, hpf=60, lpf=6000, gdepth=0, fa=1.2, fb=1.5), _pr("7eb6e6e2", t0=3.5, t1=9.0, mode="rms", target=-22, hpf=60, lpf=6000, gdepth=0, fa=1.2, fb=1.5)])
_mk("tbell", [_pr("978c19d7", lpf=7000), _pr("10d5d7d7", lpf=7000)])
_mk("ding", [_pr("252fc88e", lpf=7000)])
_mk("whinny", [_pr("348004ad", lpf=7000), _pr("c97ac132", t1=3, lpf=7000), _pr("1b2bbcb4", lpf=7000)])
_mk("snort", [_pr("4a62498b", lpf=6000, gdepth=35), _pr("2203bcaf", lpf=6000, gdepth=35)])
_mk("cart", [_pr("f6e782d6", t0=1.0, t1=4.5, mode="rms", target=-24, gdepth=0, lpf=5000, fa=.3, fb=.6)])
_mk("gull", [_pr("dc618b97", lpf=8000), _pr("6e92e8ff", t0=.5, t1=3.5, lpf=8000, gdepth=0, fa=.05, fb=.8), _pr("257b31e3", t0=3.5, t1=7.0, lpf=8000, gdepth=0, fa=.05, fb=.8)])
_mk("chirp", L.hits("5e6e5327", -30, .08, maxlen=.5, lpf=9000) + L.hits("71d69c05", -22, .15, maxlen=.5, lpf=9000) + [_pr("4548222c", lpf=9000)])
_mk("wing", [_pr("226eb629", t1=3, lpf=7000, hpf=120), _pr("d2dbdf96", t1=2.5, lpf=7000, hpf=120), _pr("836af996", t0=1, t1=3, lpf=7000, hpf=120), _pr("05e3472a", t1=1.6, lpf=7000, hpf=120), _pr("facd9246", t1=1.2, lpf=7000, hpf=120), _pr("83354024", t1=2, lpf=7000, hpf=120)])
_mk("coo", [_pr("7145d7d5", lpf=6000)])
_mk("squelch", L.hits("84bba13f", -22, .25, maxlen=.5, lpf=5000)[:12] + [_pr(i, lpf=5000, gdepth=40) for i in ("c0e232b4", "a11fb938", "0ef058e3")])
_mk("ooze", [_pr("1285aa09", t0=1.0, t1=5.5, mode="rms", target=-22, gdepth=0, lpf=5000, fa=.3, fb=.6), _pr("07847f2f", lpf=6000)])
_mk("splat", [_pr("1343c154", t1=1.2, lpf=6000)])
_mk("glug", L.hits("bbf68549", -20, .15, maxlen=.35, lpf=5000)[:8] + L.hits("9e5715ff", -20, .1, maxlen=.4, lpf=5000)[:3])
_mk("drip", [_pr("1d0f248e", lpf=7000), _pr("665da039", t1=.6, lpf=7000)] + L.hits("b5519886", -25, .2, maxlen=.5, lpf=7000)[:6])
_mk("splash", [_pr("60466366", lpf=7000), _pr("e1feeabe", t0=.4, t1=2.2, lpf=6000), _pr("56bb430b", t1=1.8, lpf=6000)])
_mk("wave", [_pr("d84a648f", t0=1.0, t1=6.5, mode="rms", target=-20, gdepth=0, lpf=5000, fa=.4, fb=1.8)])
_mk("creak", [_pr("6b26ddfa", lpf=6000), _pr("a87db996", lpf=6000)] + L.hits("2eb447ed", -22, .3, maxlen=.8, lpf=6000)[:6])
_mk("mcreak", [_pr("5be31974", lpf=6000, gdepth=35), _pr("4669386e", lpf=6000, gdepth=35), _pr("8ade2613", t1=3, lpf=6000, gdepth=35), _pr("03531e4d", lpf=6000, gdepth=35), _pr("46c7aa3d", lpf=6000, gdepth=35)])
_mk("pop", [_pr(i, lpf=8000, gdepth=40, fb=.01) for i in ("7b1f829e", "6ff2d0e8", "54410e5a", "8a497b13", "778a4c44", "130a70f2", "86a83b0f")])
_mk("tick", [_pr(i, lpf=9000, gdepth=40, fb=.01) for i in ("a1e70c65", "63f7ab1f", "aa763a9d", "af49dd2e", "cbe601e6")])
_mk("crash", [_pr("853204ec", t1=2.5, lpf=7000), _pr("e077ecb1", t1=2.0, lpf=7000), _pr("18768365", t1=2.5, lpf=7000), _pr("0f0df267", t1=2.5, lpf=7000), _pr("90a9a5c2", t1=1.5, lpf=8000)])
_mk("collapse", [_pr("42f9368a", lpf=6000, gdepth=40, fb=.5), _pr("01a78b71", lpf=6000, gdepth=40, fb=.4)])
_mk("rubble", [_pr(i, lpf=6000, gdepth=40) for i in ("f1c97148", "42a49669", "81b337c6", "1ceff886", "e331fb1f", "5aa6543b")])
_mk("rtick", [h for h in L.hits("0789650f", -25, .08, maxlen=.2, lpf=9000) if len(h) < 0.2 * 48000][:10])
_mk("rivet", [_pr(i, lpf=9000, gdepth=40, r=0.6) for i in ("eda4ef4b", "ff318bd7", "353b0f1a", "2e4847fe", "3875a525")] + L.hits("5d50f6a2", -20, .05, maxlen=.1, lpf=9000)[:5])
_mk("anvil", [_pr(i, lpf=7000, gdepth=45) for i in ("e6ebaebe", "f1a82be4", "89a73851", "d4fef66d")] + L.hits("b57905f7", -25, .5, maxlen=1.2, lpf=7000)[:4])
_mk("latch", [_pr(i, lpf=9000) for i in ("ade81d7a", "2ea35434", "bb67bce4", "920e46ae")])
_mk("clunk", [_pr("3e83fccf", t1=1.3, lpf=4000), _pr("1b3b9f14", t1=1.4, lpf=5000)])
_mk("ice", [_pr(i, lpf=8000, gdepth=40) for i in ("ea33aaae", "f0e06f5e", "d0d5da51")])
_mk("wind", [_pr("d2fa14e5", t1=5.5, mode="rms", target=-24, hpf=100, lpf=3500, gdepth=0, fa=1.0, fb=1.5)])
_mk("heart", [_pr("f17a90d0", hpf=30, lpf=250, gdepth=40), _pr("95973822", hpf=30, lpf=250, gdepth=40)])
_mk("chime", [_pr("957f2cc6", lpf=8000, gdepth=0, fb=.8), _pr("04542d8c", lpf=5500, gdepth=0, fb=.8), _pr("bdb80941", lpf=8000, gdepth=0, fb=.8), _pr("979dc700", lpf=8000, fb=.5), _pr("0e0e350a", lpf=8000, fb=.5)])
_mk("plunger", [_pr(i, lpf=6000, gdepth=40) for i in ("7851797e", "d70ac96d", "6806253c", "3f219461", "34e2726e")])
_mk("slidew", [_pr("2ee4028c", lpf=8000, gdepth=40), _pr("891e50cc", lpf=8000, gdepth=40)])
_mk("boing", [_pr("0525ca2f", lpf=7000), _pr("b856b5cb", t1=1.2, lpf=7000, gdepth=40), _pr("52bfa506", lpf=7000)])
_mk("bing", [_pr("0525ca2f", lpf=7000)])
_mk("glass", [_pr(i, lpf=8000) for i in ("4a9f46e9", "2e508774")])
# reverse / rewind / build-up material (opening rewind + tank reassembly)
_mk("rev", [_pr("99eb6767", lpf=7000, gdepth=40), _pr("f99b9aad", lpf=7000, gdepth=50, fa=.02, fb=.05), _pr("4d75fce3", lpf=6000, hpf=200, gdepth=50, fa=.02, fb=.05), _pr("16cb6afc", lpf=7000, hpf=200, gdepth=50, fa=.02, fb=.05), _pr("1349736d", lpf=7000, hpf=200, gdepth=50, fa=.02, fb=.05)])
_mk("revwet", [_pr("60466366", rev=True, lpf=6000), _pr("e1feeabe", t0=.4, t1=2.2, rev=True, lpf=5000), _pr("56bb430b", t1=1.8, rev=True, lpf=5000)] + [h[::-1].copy() for h in L.hits("bbf68549", -20, .15, maxlen=.35, lpf=5000)[:4]])
_mk("tape", [_pr("2ae7f6c9", lpf=7000, gdepth=40, fb=.1), _pr("cc1edba1", t1=2.5, lpf=6000, hpf=300, r=1.4, gdepth=40, fb=.1)])
_mk("boom", [_pr("2223e34e", t1=1.6, lpf=900, hpf=30, gdepth=0, fb=.5)])
_mk("chain", [_pr("8b05e6f9", t0=1.0, t1=4.0, lpf=7000, gdepth=30, mode="rms", target=-24, fa=.1, fb=.5)])
for _k, _v in POOL.items(): assert _v, _k
_cnt = {}
_rr = rng(777)
def pick(name, k=None, rt=None):
    pool = POOL[name]
    if k is None: _cnt[name] = _cnt.get(name, -1) + 1; k = (_cnt[name] * 5 + (_cnt[name] // len(pool))) % len(pool)   # cycle, offset each round
    x = pool[k % len(pool)]
    rt = _rr.uniform(0.94, 1.07) if rt is None else rt
    return L.rate(x, rt) if abs(rt - 1) > 1e-3 else x
import collections as _co
EVLOG = []
def sm(name, f, g=-12, p=0.0, lows=False, k=None, rt=None, wide=False, lp_=None):
    EVLOG.append((name, f)); x = pick(name, k, rt)
    if lp_: x = lp(x, lp_)
    ev(widen(x, r) if wide else x, f, g + SFX_TRIM, p, lows)
def seq(name, f0, n, step, g, jit=1.0, pan_=0.0, alt=0.0, glo=-2.0, **kw):
    for j in range(n): sm(name, f0 + j * step + _rr.uniform(-jit, jit), g + _rr.uniform(glo, 0), pan_ * (alt if j % 2 else 1) if alt else pan_, **kw)

# --- hook: the frozen board, then the rewind (tape-style reverse whoosh into the tank)
ev(widen(G.whoosh(1.2, r, peak=0.6, tail=0.3), r), 0, -12)
# --- street life before the burst: horse hooves, crowd, the El train
ev(widen(G.whoosh(0.8, r, peak=0.4, tail=0.2), r), 230, -10); ev(widen(G.whoosh(0.7, r, peak=0.3), r), 258, -12)
# kid scraping drips off with a stick
ev(G.boing(r, 260), 466, -12)
# giant brush paints the tank brown
ev(widen(G.whoosh(1.0, r, peak=0.7, f_lo=200, f_hi=1800, tail=0.1), r), 452, -6)
ev(widen(G.whoosh(0.8, r, peak=0.3, f_lo=200, f_hi=1500), r), 516, -10)
# treasurer: clipboard toss
ev(G.tok(r, 0.7), 596, -14); ev(widen(G.whoosh(0.4, r, peak=0.4, f_lo=800, f_hi=4000), r), 600, -14); ev(G.tok(r, 0.5, wood=0.7), 614, -10)
# deep freeze: cold wind, thermometer pushed into the board, mercury shoots up
ev(lp(st(G.breeze(fr(80), r, 1.0, gust=0.4, bright=1600)), 4000), 640, -10)
ev(widen(G.whoosh(0.7, r, peak=0.7, f_lo=300, f_hi=3000), r), 640, -8); ev(st(lp(I.timpani(m2f(33), 0.8, r, dur=0.8), 400)), 655, -8, lows=True); ev(G.clink(r, f0=3000, dur=0.3, bright=1.0), 655, -12)
ev(st(nrm(G.swell(0.9, r, 200, 4000))), 688, -10); ev(I.glock(m2f(88), 0.8, r, dur=1.2), 715, -10)
ev(widen(G.whoosh(0.6, r, peak=0.4), r), 730, -12)
# ---- SLOW MOTION (picture v10): the WORLD runs on SF(f) (molasses.js SL table) - world events are placed at their REAL
# story frame wf(w) = SF^-1(w). Burst flash world 766 -> real ~760, freeze 771-786 (world stands at ~768), out by 806.
import math as _m
def _SFtab():
    cl_ = lambda x, a=0, b=1: min(b, max(a, x)); lr = lambda a, b, t: a + (b - a) * t
    def sm_(a, b, x): t = cl_((x - a) / (b - a)); return t * t * (3 - 2 * t)
    PR = [[756, 1], [759, 0.2], [768, 0.2], [771, 0], [786, 0], [789, 0.2], [794, 0.2], [806, 1]]; pre, post, G1 = (700, 756), (828, 938), 8
    def rate(f):
        if f <= PR[0][0] or f >= PR[-1][0]: return 1
        i = 0
        while f >= PR[i + 1][0]: i += 1
        return lr(PR[i][1], PR[i + 1][1], sm_(PR[i][0], PR[i + 1][0], f))
    bump = lambda f, ab: 0 if f <= ab[0] or f >= ab[1] else _m.sin(_m.pi * (f - ab[0]) / (ab[1] - ab[0])) ** 2
    N0, N1, sub = pre[0] - 2, post[1] + 2, 16
    def integ(A, B):
        t = [N0]; v = N0
        for f in range(N0, N1):
            for j in range(sub): x = f + (j + 0.5) / sub; v += (rate(x) + A * bump(x, pre) + B * bump(x, post)) / sub
            t.append(v)
        return t
    A = G1 / ((pre[1] - pre[0]) / 2); t = integ(A, 0); B = (N1 - t[-1]) / ((post[1] - post[0]) / 2); t = integ(A, B); B += (N1 - t[-1]) / ((post[1] - post[0]) / 2); t = integ(A, B)
    return N0, N1, t
_N0, _N1, _T = _SFtab()
def SFw(f):
    if f <= _N0 or f >= _N1: return f
    i = int(_m.floor(f - _N0)); k = f - _N0 - i; return _T[i] + (_T[i + 1] - _T[i]) * k
def wf(w):   # world frame -> real story frame
    lo, hi = _N0 - 60, _N1 + 60
    for _ in range(50):
        mid = (lo + hi) / 2
        if SFw(mid) < w: lo = mid
        else: hi = mid
    return (lo + hi) / 2
def slowx(x, k):   # play k times slower (tape-style: longer + pitched down)
    x = np.asarray(x); n = int(x.shape[-1] * k); return _sg.resample(x, n, axis=-1)
# 12:30 - the tank groans, rivets shoot off like gunfire (world-timed, so the slow-mo stretches the last ones apart)
ev(I.glock(m2f(84), 0.6, r, dur=1.5), 738, -12)                       # word "12:30" (voice time)
ev(st(rumble(fr(30), r, 120, rise=2)), wf(736), -6, lows=True)
ev(G.creak(0.9, r, rate0=50, rate1=110, scale=1.8), wf(742), -8)
for k in range(16):
    w = 744 + k * 1.4 + r.random(); rf = wf(w)
    sl = max(1.0, wf(w + 0.5) - wf(w - 0.5))                            # local stretch factor real/world
    x = nrm(G.clink(r, f0=1800 + 1500 * r.random(), dur=0.12, bright=1.2))
    if sl > 1.6: x = lp(slowx(x, min(sl, 4)), 2500)                     # slowed rivets: longer, lower, duller
    ev(x, rf, -8 - 3 * (sl > 1.6), r.uniform(-0.6, 0.6))
# INTO THE FREEZE: reverse swell sucks in to the burst flash (real 760)
_rw = widen(G.whoosh(0.5, r, peak=0.85, f_lo=200, f_hi=4000, tail=0.05)[::-1].copy(), r); ev(_rw, 760 - 0.5 * FPS, -6)
ev(st(nrm(G.swell(0.55, r, 150, 3500))), 760 - 0.55 * FPS, -12)
# the burst in slow motion: the boom + steel clang slowed 2x, low-passed (heard "under water")
ev(st(lp(slowx(boom(r), 2.0), 520)), 760, -1, lows=True); ev(st(lp(slowx(clang(r, 180, 2.0), 2.5), 900)), 760, -9, lows=True)
ev(lp(slowx(G.timber_tear(r, 1.0), 2.0), 1200), wf(767), -12)
# the freeze 771-786: muffled low drone + faint ringing + two slow heartbeat thuds; everything else is low-passed (see FRZ below)
_dr = lp(colored(ns(fr(46)), r, 0.9), 200); _dr = fades(nrm(_dr) * np.sin(np.pi * np.linspace(0, 1, len(_dr))) ** 0.8, 0.05, 0.2); ev(widen(_dr, r), 764, -10, lows=True)
_tt = np.arange(ns(fr(40))) / SR; _ring = np.sin(2 * np.pi * 2900 * _tt) * np.sin(np.pi * _tt / _tt[-1]) ** 2; ev(st(_ring), 766, -36)
for fz in (773, 785): ev(st(lp(I.timpani(m2f(26), 0.9, r, dur=0.7), 180)), fz, -9, lows=True)
# TIME RESUMES (rate 0.2 -> 1, 789-806): a fast forward whoosh into the full-band hit + the real splash
ev(widen(G.whoosh(0.35, r, peak=0.9, f_lo=300, f_hi=6000, tail=0.02), r), wf(769.5) - 0.3 * FPS, -6)
ev(st(boom(r)), wf(769.5), -1, lows=True); ev(st(clang(r, 310, 1.6)), wf(769.5) + 1, -8)
ev(st(nrm(G.splash_big(r))), wf(770), -3, lows=True)
for k in range(5): ev(clang(r, 250 + 90 * k, 1.0), wf(775 + k * 5), -10, r.uniform(-0.6, 0.6))   # panels land (world 775-795)
# the wave: a deep wet roar that decays as it spreads and slows
wav = rumble(fr(290), r, 400); t = np.arange(len(wav)) / SR; wav = wav * np.exp(-t / 4.5); wb2 = G.water_bed(fr(290), r, 1.0, 1.2); wb2 = wb2.mean(0) if wb2.ndim == 2 else wb2; wav = wav + 0.5 * nrm(wb2)[:len(wav)] * np.exp(-t / 3)
ev(widen(nrm(wav), r), wf(770), -2, lows=True)
ev(widen(G.whoosh(0.9, r, peak=0.3, f_lo=150, f_hi=1200, tail=0.4), r), wf(786), -6, lows=True)
ev(widen(G.whoosh(0.8, r, peak=0.5), r), 900, -8)
# the El cracks
ev(G.bolt_snap(r), 941, -5); ev(G.timber_tear(r, 0.8), 944, -8); ev(st(clang(r, 140, 2.0)), 952, -6, lows=True)
ev(widen(G.whoosh(0.8, r, peak=0.5, tail=0.2), r), 935, -10)
# the firehouse: wood crack, crunch
ev(G.wood_crack(r), 983, -5); ev(G.timber_tear(r, 1.2), 986, -9); ev(st(boom(r, 1.4)), 994, -10, lows=True)
ev(widen(G.whoosh(0.6, r, peak=0.5), r), 986, -12)
# horses swept along (wet slosh, cart wood)
ev(st(nrm(G.splash_big(r))), 1020, -12, lows=True); ev(G.creak(0.6, r, rate0=120, rate1=200, scale=0.8), 1024, -12)
# "Wait, how can syrup hit that hard?"
ev(G.boing(r, 220), 1042, -12); ev(G.tok(r, 0.8), 1066, -14); ev(I.glock(m2f(79), 0.6, r, dur=1.4), 1072, -12)
# out to the table: balance tips, heavy thud, honey dipper drip
ev(widen(G.whoosh(1.2, r, peak=0.5, f_lo=250, f_hi=2500, tail=0.2), r), 1124, -6)
ev(G.creak(0.6, r, rate0=200, rate1=320, scale=0.6), 1180, -12); ev(st(lp(I.timpani(m2f(31), 1.0, r, dur=1.2), 300)), 1202, -6, lows=True); ev(G.clink(r, f0=1500, dur=0.4, bright=0.6), 1204, -14)
ev(st(I.timpani(m2f(28), 1.0, r, dur=2.0)), 1232, -5, lows=True)
ev(squelch(r, 0.6, 160), 1296, -12); ev(squelch(r, 0.4, 300), 1362, -12)
ev(st(nrm(G.swell(0.6, r, 3000, 300))), 1336, -14)
# back into the board: stuck pieces squelch
ev(widen(G.whoosh(1.2, r, peak=0.6, f_lo=250, f_hi=2500, tail=0.2), r), 1374, -6)
# sailors wade; shovels dig; DAY ticks
ev(widen(G.whoosh(1.0, r, peak=0.5), r), 1548, -10)
for i in range(4): ev(I.glock(m2f(76 + 3 * i), 0.7, r, dur=1.2), 1562 + i * 9, -10)
# court: "anarchists?" + gavel
ev(widen(G.whoosh(0.8, r, peak=0.5), r), 1640, -10); ev(G.tok(r, 0.9), 1660, -12)
for k in range(2): ev(G.hammer_hit(r, 0.8), 1700 + k * 5, -6)
# summer: birds + a kid laughing
# outro: out to the table, the giant brush drops next to the model
ev(widen(G.whoosh(1.4, r, peak=0.5, f_lo=200, f_hi=2000, tail=0.3), r), 1828, -6)
ev(widen(G.whoosh(0.5, r, peak=0.8, f_lo=600, f_hi=4000, tail=0.1), r), 1856, -8)
ev(st(G.tok(r, 3.0, wood=1.0)), 1870, -2); ev(G.tok(r, 2.0), 1876, -10); ev(G.tok(r, 1.6), 1880, -16)

# ===================== v12 SAMPLE EVENTS (story frames; world-timed ones use wf()) =====================
def smfit(name, f0, f1, g, k=None, p=0.0, lows=False, wide=True):
    EVLOG.append((name, f0)); x = POOL[name][(k or 0) % len(POOL[name])]; n = max(64, int((f1 - f0) / FPS * SR)); x = L.rate(x, len(x) / n)
    ev(widen(x, r) if wide else x, f0, g + SFX_TRIM, p, lows)
RN = lambda a, b: float(_rr.uniform(a, b))
T = TIMINGS
# ---- a) opening rewind + tank reassembly (PLACEHOLDER frames in TIMINGS) ----
rs, re_ = T["rewind_start"], T["rewind_end"]; as_, ae = T["assemble_start"], T["assemble_end"]
smfit("rev", rs, re_, -8, k=1); smfit("tape", rs, re_, -13, k=0); smfit("tape", rs + 6, re_ - 4, -17, k=1, wide=False)
smfit("rev", re_ - 22, re_ + 3, -9, k=3)                                           # reverse cymbal swell up to the end of the rewind
for j in range(6): sm("revwet", rs + 3 + j * (re_ - rs - 8) / 6, -15 + RN(-3, 0), RN(-.6, .6), k=j)   # reversed splashes / glugs
smfit("chain", as_ - 2, ae, -24)
for j, f in enumerate(T["panel_snaps"]):                                           # each panel snaps home (exact frames)
    big = f in T["big_snaps"]
    sm("anvil", f, (-10 if big else -14) + RN(-1.5, 0), (-1) ** j * RN(.2, .6), lows=True, k=j, rt=RN(.9, 1.1)); sm("latch", f + 1.5, -19 if big else -22, (-1) ** j * .3)
    if big: sm("wh", f - 7, -17, (-1) ** j * .5, k=j)
for j in range(T["assemble_rivets"]):                                                # rivets tick in (a bit denser toward the end)
    f = as_ + (ae - as_) * (j / T["assemble_rivets"]) ** 0.8 + RN(-.6, .6)
    sm("rivet", f, -17 + RN(-3, 0), RN(-.7, .7))
    if j % 3 == 0: sm("rtick", f + .5, -21, RN(-.5, .5))
sm("wh", T["roof_lift"] - 2, -18, .2, k=1); sm("wh", T["roof_flip"] - 3, -16, -.2, k=2)   # roof lifts / flips
smfit("scrape", T["paint_peel"][0], T["paint_peel"][1], -22)                       # paint peels back up (soft)
smfit("rev", T["fast_rewind"][0], T["fast_rewind"][1], -18, k=2)                   # fast rewind of the morning
sm("wh", T["crane_whoosh"][0] + 4, -14, .4, k=3)                               # crane down to the street
tl = T["tank_lock"]
sm("clunk", tl, -5, lows=True, k=0, rt=1.0); sm("latch", tl, -9, k=0); sm("anvil", tl + 1, -11, lows=True, k=3, rt=.8); sm("chime", tl + 4, -19, k=0, wide=True)

# ---- BIRDS (final frames) ----
def birds_ev(b):
    kd, f0, f1, g = b["kind"], b["f0"], b["f1"], b["g"]; span = max(1, f1 - f0)
    pa = lambda f: b.get("p0", 0) + (b.get("p1", 0) - b.get("p0", 0)) * (f - f0) / span
    if kd == "burst":                                                                 # 15-45 pigeons burst off the wharf
        for j in range(6): sm("wing", f0 + j * 1.8 + RN(-.5, .5), g + RN(-3, 0), RN(-.3, .3), k=j, rt=RN(.95, 1.1), wide=True)
        for j in range(int(span / 3.5)): sm("chirp", f0 + 2 + j * 3.5 + RN(-1.2, 1.2), g - 6 + RN(-4, 0) - 4 * j / (span / 3.5), RN(-.5, .5))
        for j in range(5): sm("wing", f0 + 12 + j * 5.5 + RN(-1, 1), g - 4 - j * 1.5, RN(-.4, .4), k=j + 2, wide=True)
    elif kd == "flock":
        f = f0
        while f < f1:
            fade_ = 1 - 0.55 * (f - f0) / span; sm("wing", f, g - 4 + 6 * (fade_ - 1), pa(f), rt=RN(1.0, 1.25), wide=True); f += RN(14, 24)
        f = f0 + 2
        while f < f1: sm("chirp", f, g - 6 + RN(-4, 0) + 8 * ((f - f0) / span - 1) * 0.5, pa(f) + RN(-.15, .15)); f += RN(11, 22)
    elif kd == "laps":
        f = f0 + 6
        while f < f1: sm("wing", f, g + RN(-2, 0), RN(-.5, .5), rt=RN(1.15, 1.35), wide=True); sm("coo", f + 9, g - 6, RN(-.5, .5), rt=RN(.95, 1.1)); f += b["every"] * RN(.8, 1.2)
    elif kd == "gulls":
        for j in range(b["n"]): f = f0 + (j + .5) * span / b["n"] + RN(-6, 6); sm("gull", f, g + RN(-2, 0), b["p0"] + (b["p1"] - b["p0"]) * (j + .5) / b["n"], k=j, lp_=5500, wide=True)
    elif kd == "scatter":                                                             # wave scare: 2 close pigeons then ~15 flee
        for j in range(2): sm("wing", f0 + j * 1.5, g + 2, -.5 + j * .1, k=j, rt=RN(.95, 1.05), wide=True)
        for j in range(10): sm("wing", f0 + 2 + j * 1.1 + RN(-.4, .4), g + RN(-3, 0), RN(-.7, .7), k=j + 1, rt=RN(1.0, 1.25), wide=True)
        for j in range(8): sm("chirp", f0 + 3 + j * 1.3, g - 3 + RN(-4, 0), RN(-.7, .7))
        for j in range(4): sm("wing", f0 + 12 + j * 6, g - 6 - 2 * j, RN(-.6, .6), k=j + 3, rt=RN(1.1, 1.3), wide=True)
    elif kd == "close":                                                               # close flock pass: flutter + a whoosh
        for j in range(5): f = f0 + j * 3.2; sm("wing", f, g + RN(-2, 0), pa(f), rt=RN(1.0, 1.2), k=j, wide=True)
        smfit("wh", f0 + 2, f1, g - 6, k=0, p=pa((f0 + f1) / 2))
for _b in T["birds"]: birds_ev(_b)

# ---- street life before the burst ----
sm("wh", 8, -14, wide=True); sm("wh", 16, -12, wide=True, k=1); sm("wh", 66, -16, wide=True, k=2); smfit("whL", 76, 100, -16, k=3)
sm("squelch", 28, -22, -.3); sm("squelch", 49, -24, .3)
for f in (143, 151, 159, 167): sm("hoof", f, -18 + RN(-3, 0), -.2 + (f - 143) * .01, rt=RN(.9, 1.0))
seq("hoofd", 146, 8, 8, -22, pan_=-.1, jit=.7)
smfit("cart", 140, 178, -19, wide=True); sm("whinny", 170, -21, .2, k=0)
sm("murmur", 128, -27, k=0, wide=True)
smfit("train", 140, 205, -15, k=0); sm("tbell", 152, -22, .2, k=0); sm("tbell", 189, -24, .2, k=1)
sm("flag", 141, -26, -.4, k=0); sm("flag", 160, -27, .4, k=1)
smfit("whL", 214, 232, -9, k=0)
# ---- worker at the tank (230-340) ----
sm("step", 238, -16, .0); sm("cloth", 283, -22, -.2); sm("cloth", 298, -21, .2); sm("cloth", 311, -20, .0); sm("cloth", 318, -22, .1)
sm("pop", 326, -15, .0); sm("gasp", 331, -16, -.3, k=0); sm("wh", 333, -13, wide=True); sm("wh", 338, -15, wide=True, k=1)
for f, k in ((346, 0), (354, 1), (361, 2)): sm("drip", f, -17, .3, k=k)
sm("tick", 369, -22); smfit("wh", 366, 374, -15)
# ---- kid with the stick (370-450) ----
sm("step", 372, -17, -.2); sm("cloth", 380, -22, .2); sm("cloth", 388, -23, -.1); smfit("wh", 390, 400, -13, k=2)
sm("cloth", 396, -20, .1)
for k in range(7): sm("scrape", 404 + k * 5.6, -14 + RN(-3, 0), RN(-.3, .3), k=k)
sm("bucket", 440, -19, .3, k=0); sm("laugh", 427, -15, 0, k=0); sm("laugh", 437, -17, .1, k=1); sm("tok", 447, -17, .2)
smfit("whL", 449, 462, -9, k=2)
# ---- giant brush paints the tank brown (460-520) ----
sm("thud", 466, -12, .3, lows=True, k=0, rt=1.1)
for j, f in enumerate((470, 482, 494, 506)): sm("brush", f, -9 - j * .5, RN(-.3, .3), k=j % 3, wide=True)
smfit("ooze", 474, 514, -17, k=0); sm("chime", 520, -23, 0, k=1, wide=True)
# ---- treasurer and clipboard (520-640) ----
sm("step", 524, -17, 0); sm("cloth", 535, -22, -.2); sm("cloth", 548, -23, .2); sm("step", 566, -19, .3); sm("paper", 569, -17, .2, k=0)
sm("paper", 581, -19, .2, k=1); sm("cloth", 592, -21, -.1); sm("paper", 598, -15, .0, k=2)
sm("pop", 610, -15, 0); sm("thud", 621, -17, .1, rt=1.2); sm("paper", 622, -17, .0, k=3); sm("cloth", 634, -20, .0); smfit("wh", 636, 646, -14, k=1)
# ---- the freeze: thermometer 2F -> 41F (640-740) ----
smfit("wind", 641, 700, -17, k=0)
sm("pop", 658, -15, 0); sm("ice", 666, -19, -.3, k=0); sm("ice", 680, -21, .3, k=1); sm("tick", 690, -24)
sm("step", 702, -19, 0); sm("pop", 707, -15, 0); sm("chime", 710, -20, k=3, wide=True); smfit("slidew", 722, 736, -15, k=0)
sm("ice", 696, -23, .2, k=2); smfit("wh", 728, 738, -13, k=0)
# ---- 12:30: ticks + rivets (world-timed) ----
sm("pop", 741, -14, 0)
for j, f in enumerate((744, 751, 757)): sm("tick", f, -17 + j, 0, k=j)
sm("mcreak", wf(736), -14, 0, lows=True, k=0, wide=True); sm("mcreak", wf(745), -15, .2, lows=True, k=1, wide=True)
for k in range(16):
    w = 744 + k * 1.4 + RN(0, 1); rf = wf(w); sl = max(1.0, wf(w + .5) - wf(w - .5))
    sm("rivet", rf, -14 - 3 * (sl > 1.6), RN(-.6, .6), rt=RN(.9, 1.15) / min(sl, 3.5) ** .6)
# burst + slow motion layers
sm("boom", 759, -4, 0, lows=True, rt=.9, wide=True); sm("crash", 760, -11, 0, lows=True, k=4, rt=.7, lp_=1500)
sm("heart", 773, -10, 0, lows=True, k=0); sm("heart", 785, -9, 0, lows=True, k=1)
sm("splash", wf(770), -7, 0, lows=True, k=1, rt=.85, wide=True); sm("wave", wf(771), -10, 0, lows=True, wide=True)
for j in range(5): sm("anvil", wf(775 + j * 5), -15, RN(-.6, .6), lows=True, k=j, rt=RN(.7, .9))
sm("splash", wf(786), -14, .0, lows=True, k=0, wide=True)
# ---- wave scene (810-935) ----
smfit("ooze", 812, 870, -19, k=0)
for j in range(8): sm("step", 818 + j * 5.6, -16 + RN(-2, 0), RN(-.2, .2), k=j, rt=RN(1.0, 1.15))
sm("pop", 822, -15, 0); sm("cloth", 830, -21, .2); sm("cloth", 846, -21, -.2); sm("gasp", 852, -17, 0, k=3)
sm("wh", 866, -12, wide=True, k=2); smfit("whL", 870, 886, -11, k=1)
sm("pop", 899, -14, 0)
for j, f in enumerate((903, 912, 921, 929)): sm("rubble", f, -19, RN(-.6, .6), k=j, lows=True)
smfit("wave", 884, 935, -15, wide=True)
# ---- El cracks, firehouse, horses (935-1065) ----
sm("mcreak", 942, -9, 0, lows=True, k=0, wide=True); sm("crash", 945, -12, .1, k=4); sm("anvil", 949, -14, .2, lows=True, k=1, rt=.8)
sm("mcreak", 953, -13, -.2, lows=True, k=2, wide=True); sm("rubble", 966, -17, .3, k=0)
sm("collapse", 983, -8, 0, lows=True, k=0, wide=True); sm("crash", 990, -11, -.2, k=2); sm("tbell", 1000, -17, .2, k=0, rt=.7)
for j, f in enumerate((996, 1004, 1011)): sm("rubble", f, -18, RN(-.5, .5), k=j + 1, lows=True)
sm("splash", 1019, -11, 0, lows=True, k=0, wide=True); sm("whinny", 1022, -13, -.3, k=1); sm("whinny", 1033, -16, .3, k=2); sm("splash", 1036, -14, .2, k=2)
smfit("wh", 1026, 1034, -14, k=3)
for f in (1040, 1046, 1052): sm("tok", f, -19, RN(-.4, .4))
sm("flag", 1058, -23, .2)
# ---- "Wait, how can syrup hit that hard?" (1070-1120) ----
sm("cloth", 1074, -22, 0); sm("pop", 1080, -14, 0); sm("bing", 1081, -17, 0); sm("cloth", 1092, -22, -.1); sm("cloth", 1106, -21, .1); sm("cloth", 1117, -21, 0)
smfit("whL", 1124, 1146, -10, k=2); sm("wh", 1148, -14, wide=True, k=4)
# ---- scale / balance (1150-1330) ----
sm("thud", 1156, -14, 0, lows=True, k=1); sm("pop", 1160, -15, -.3); sm("glass", 1171, -19, -.4, k=0); sm("thud", 1176, -14, .3, lows=True, k=2)
sm("creak", 1181, -14, 0, k=2); sm("creak", 1189, -16, .1, k=3); sm("pop", 1197, -15, -.3); sm("pop", 1203, -15, .3); sm("creak", 1212, -17, 0, k=5)
smfit("wh", 1224, 1234, -12, k=1); sm("pop", 1236, -15, 0); smfit("wh", 1244, 1252, -14, k=2)
sm("step", 1256, -21, .3); sm("step", 1263, -22, .3); sm("drip", 1292, -19, .3, k=3); sm("squelch", 1298, -20, .2)
smfit("whL", 1306, 1322, -10, k=1); sm("chime", 1318, -23, k=2, wide=True)
# ---- honey dipper (1330-1375) ----
for f, k in ((1334, 0), (1344, 2), (1356, 3), (1366, 4)): sm("drip", f, -16, RN(-.2, .2), k=k); sm("glug", f + 3, -20, .1, k=k)
sm("cloth", 1340, -21, -.1); sm("gasp", 1342, -17, 0, k=4); sm("pop", 1348, -15, 0); sm("ice", 1352, -22, .0, k=1); sm("cloth", 1360, -21, .1)
smfit("whL", 1373, 1386, -9, k=0); smfit("wh", 1388, 1398, -14, k=1)
# ---- stuck in the syrup (1400-1470) ----
for j, f in enumerate((1424, 1436, 1448, 1458)): sm("plunger", f, -15, RN(-.5, .5), k=j); sm("squelch", f - 3, -17, RN(-.4, .4), k=j)
smfit("ooze", 1410, 1470, -22, k=1)
sm("cloth", 1432, -21, -.2); sm("cloth", 1444, -21, .2); sm("gasp", 1457, -16, 0, k=1); sm("flag", 1468, -22, .3, k=0)
# ---- sailors wade (1470-1560), DAY ticks, shovels ----
for k in range(10): sm("squelch", 1476 + k * 7.5, -16 + RN(-2, 0), (-1) ** k * .3)
sm("cloth", 1496, -22, 0); sm("laugh", 1501, -18, .1, k=2); sm("cloth", 1526, -21, -.1)
for k in range(5): sm("squelch", 1522 + k * 7, -16, (-1) ** k * .3)
for k in range(9): sm("shovel", 1566 + k * 8.5, -14 + RN(-3, 0), RN(-.4, .4), k=k)
sm("pop", 1570, -16, 0); sm("pop", 1578, -17, 0); sm("pop", 1588, -17, 0); sm("ding", 1567, -22, .3, k=0)
sm("wh", 1558, -13, wide=True, k=0)
# ---- court (1640-1740) ----
smfit("murmur", 1644, 1700, -21, k=1); sm("pop", 1662, -14, 0); sm("step", 1664, -19, .2); sm("cloth", 1670, -21, 0); sm("cloth", 1690, -21, -.2)
sm("gavel", 1699, -5, .1, k=0, rt=1.0); sm("gavel", 1704, -6, .1, k=1); sm("pop", 1708, -14, 0); sm("ooh", 1712, -17, 0); sm("cloth", 1716, -21, .1)
sm("flag", 1727, -22, .2, k=1); sm("tick", 1738, -22); sm("wh", 1736, -13, wide=True, k=3)
# ---- summer street (1740-1850) ----
for f in (1744, 1748, 1752): sm("squelch", f, -23, RN(-.4, .4), k=int(f) % 5)
sm("whL", 1752, -13, wide=True, k=2); sm("cloth", 1768, -22, .1); sm("cloth", 1781, -21, -.1); sm("step", 1798, -19, .2); sm("laugh", 1804, -14, .0, k=3)
sm("step", 1808, -19, .2); sm("chime", 1818, -23, k=2, wide=True); sm("cloth", 1822, -21, 0); sm("cloth", 1832, -21, .1); sm("cheer", 1812, -24, 0, k=1, wide=True)
smfit("wh", 1836, 1846, -13, k=1); sm("flag", 1840, -24, -.3)
# ---- outro: the brush drops on the table ----
sm("thud", 1871, -4, 0, lows=True, k=0, rt=.9); sm("thud", 1877, -11, .3, lows=True, k=1, rt=1.0); sm("thud", 1882, -17, -.3, lows=True, k=2)
sm("bucket", 1873, -19, .5, k=1, rt=1.2); sm("tok", 1879, -16, -.3); sm("tok", 1885, -20, -.2); sm("chime", 1888, -22, k=0, wide=True)

# ambience: breeze, harbour gulls/sparrows, lapping water
amb = np.zeros((2, N))
place(amb, lp(G.breeze(DUR, r, 0.7), 4000, 4), 0)
place(amb, pan(G.bird_chirps(fr(760), r, 0.35), 0.4) * 0.6, 0)
wb = nrm(G.water_bed(8.0, r, 0.3, 0.5)); wb = lp(np.tile(wb, int(DUR / 8) + 1)[:, :N], 4000, 4); place(amb, hp(wb, 45) * 0.25, 0)
amb = hp(amb, 45); amb *= dbg(-40 - integrated(amb))
# FRZ: freeze window (real 760-800) -> ambience + music muffled (crossfade to a 350 Hz low-pass, -3 dB)
def frz_env(n, off=0):
    tt = np.arange(n) / SR * FPS - off; up = np.clip((tt - 756) / 6, 0, 1); dn = np.clip((806 - tt) / 10, 0, 1); return np.minimum(up, dn)
def muffle(x, off=0):
    w_ = frz_env(x.shape[1], off)[None, :]; return x * (1 - w_) + lp(x, 350, 4) * w_ * dbg(-3)
amb = muffle(amb)
sfx *= dbg(-15 - momentary_max(sfx)); sfx += amb

# --- PRE shift (story voice frames start at engine frame 3)
NP = ns(PRE / FPS)
def prep(x): o = np.zeros((2, NP + x.shape[1])); o[:, NP:] = x; return o
voice, sfx = prep(voice), prep(sfx); N = voice.shape[1]
_m, _sr = read_wav(os.path.join(HERE, "sfx_dl", "music.wav")); _m = _m if _m.ndim == 2 else np.stack([_m, _m])
music = np.zeros_like(voice); L = min(N, _m.shape[1]); music[:, :L] = _m[:, :L]
if N > _m.shape[1]:   # loop the last bar if the short outlasts the track (cut on the beat, 0.3 s crossfade)
    seg = _m[:, -ns(4.0):]; music[:, L - ns(0.3):L - ns(0.3) + seg.shape[1]][:, :max(0, N - L + ns(0.3))] += seg[:, :max(0, N - L + ns(0.3))]
music = fades(music, 0.5, 2.5)
music = muffle(music, PRE)
words = [{**w, "s": w["s"] + PRE / FPS, "e": w["e"] + PRE / FPS} for w in words]
duck = np.ones(N)
for w in words: a, b = ns(w["s"] - 0.05), ns(w["e"] + 0.12); duck[max(0, a):min(N, b)] = dbg(-3)
k = ns(0.12); duck = np.convolve(duck, np.ones(k) / k, mode="same")
from scipy.ndimage import minimum_filter1d, uniform_filter1d
def compress(x, thr=-24.0, ratio=2.0, att=0.01, rel=0.12, hop=ns(0.005)):   # gentle feed-forward compressor (stereo-linked), no make-up
    nb = x.shape[1] // hop; e = np.sqrt(np.mean(x[:, :nb * hop].reshape(2, nb, hop) ** 2, axis=(0, 2))) + 1e-9
    lvl = 20 * np.log10(e); gr = np.minimum(0, (thr - lvl) * (1 - 1 / ratio)); sm = np.zeros(nb); c = 0.0
    ka, kr = np.exp(-hop / SR / att), np.exp(-hop / SR / rel)
    for i in range(nb): k = ka if gr[i] < c else kr; c = k * c + (1 - k) * gr[i]; sm[i] = c
    gdb = np.interp(np.arange(x.shape[1]), (np.arange(nb) + 0.5) * hop, sm)
    return x * dbg(gdb)[None, :]
# voice mix-EQ (recording untouched): hp 100 Hz for sub/rumble, -5 dB high shelf above 7 kHz for hiss/sibilance
voice = _sg.lfilter(*biquad("highshelf", 7000, 0.707, -5.0), _sg.sosfilt(_sg.butter(2, 100, "highpass", fs=SR, output="sos"), voice, axis=-1), axis=-1)
voice = compress(voice)
vL = integrated(voice); mL = integrated(music)
VOICE_DB = 2.0                                     # voice +2 dB relative to music/sfx/ambience (music stays 16 LU under the voice)
music *= dbg(vL - 16.0 - mL) * duck[None, :]
sfx = compress(sfx, thr=-34.0, ratio=2.5, att=0.02, rel=0.25)        # evens out the big synth hits vs the many small sample hits
SFX_REL = -2.0                                      # sfx bus integrated loudness relative to the voice (LU), after the word-duck
sfx *= dbg(vL + VOICE_DB + SFX_REL - integrated(sfx))
print('sfx momentary max vs voice momentary max (LU):', round(momentary_max(sfx) - momentary_max(voice * dbg(VOICE_DB)), 1))
def sidechain(x, key, margin=6.0, maxred=9.0, hop=ns(0.01)):
    """voice-keyed ducking of the sfx bus: while the voice speaks, sfx short-term level is kept >= `margin` dB under the voice (max reduction `maxred`)"""
    nb = x.shape[1] // hop
    rms = lambda a: 10 * np.log10(np.mean(a[:, :nb * hop].reshape(2, nb, hop) ** 2, axis=(0, 2)) + 1e-12)
    xs = uniform_filter1d(rms(x), 8); ks = uniform_filter1d(rms(key), 25)
    red = np.where(ks > -48, np.clip(ks - margin - xs, -maxred, 0), 0.0)
    sm_ = np.zeros(nb); c = 0.0; ka, kr = np.exp(-hop / SR / 0.015), np.exp(-hop / SR / 0.25)
    for q in range(nb): k_ = ka if red[q] < c else kr; c = k_ * c + (1 - k_) * red[q]; sm_[q] = c
    gdb = np.interp(np.arange(x.shape[1]), (np.arange(nb) + .5) * hop, sm_); return x * dbg(gdb)[None, :]
_sfx_pre = sfx.copy(); sfx = sidechain(sfx, voice * dbg(VOICE_DB))
sfx_ = sfx
def narrow(x, db=-4.0):                           # M/S: side down so side-mid ~ -24 dB
    m_, s_ = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2; s_ = s_ * dbg(db); return np.stack([m_ + s_, m_ - s_])
def build(vdb): return narrow(voice * dbg(vdb) + music * dbg(vdb) + sfx)  # music rides with the voice -> relation kept
def limit(mix, ceil):
    peak = np.max(np.abs(mix), 0); lim = np.minimum(1, dbg(ceil) / np.maximum(peak, 1e-9))
    w_ = ns(0.004); lim = uniform_filter1d(minimum_filter1d(lim, w_ * 2), w_); return mix * lim[None, :]
sfx = limit(sfx, 20 * np.log10(np.abs(voice).max() * dbg(VOICE_DB)) - 1.0)      # no sfx transient above the voice peak (keeps the master limiter from pumping the voice)
raw = build(VOICE_DB)
ceil = -1.6
for _ in range(6):                                 # iterate: -14 LUFS integrated after the limiter, TP <= -1 dBTP
    g = dbg(-14.0 - integrated(raw)); mix = limit(raw * g, ceil)
    for _ in range(4):
        g *= dbg(-14.0 - integrated(mix)); mix = limit(raw * g, ceil)
    if true_peak(mix) <= -1.05: break
    ceil -= 0.3
mix = fades(mix, 0.002, 0.05)
voice, music, sfx = voice * dbg(VOICE_DB), music * dbg(VOICE_DB), sfx
assert mix.shape[1] == N
write_wav(os.path.join(HERE, "mix.wav"), mix)
print("mix", round(integrated(mix), 2), "LUFS  TP", round(true_peak(mix), 2), "dBTP  voice", round(integrated(voice * g), 1), "music", round(integrated(music * g), 1), "sfx", round(integrated(sfx * g), 1))
if os.environ.get("STEMS"):
    def _band(x, lo, hi): return round(10 * np.log10(np.mean(_sg.sosfilt(_sg.butter(4, [lo, hi], "bandpass", fs=SR, output="sos"), x * g, axis=-1) ** 2) + 1e-20), 1)
    for nm, x in (("voice", voice), ("music", music), ("sfx", sfx), ("amb", amb)): print(nm, "sub", _band(x, 20, 120), "hiss", _band(x, 6000, 20000), "full", round(10 * np.log10(np.mean((x * g) ** 2)), 1))
if os.environ.get("STEMS"):
    _h = SR // 2; _nb = N // _h
    _db = lambda x: 10 * np.log10(np.mean((x[:, :_nb * _h].reshape(2, _nb, _h) * g) ** 2, axis=(0, 2)) + 1e-12)
    _dv, _ds, _dm = _db(voice), _db(sfx), _db(music); bad = []
    for i in range(_nb):
        if _dv[i] > -40 and _ds[i] > _dv[i] - 4: bad.append((round(i * .5 - PRE / FPS + .0, 1), round(_dv[i], 1), round(_ds[i], 1)))
    print("sfx within 4 dB of the voice while voice speaks (t_story_s, voice, sfx):", bad)
    print("max sfx 0.5s rms", round(_ds.max(), 1), "at", round(_ds.argmax() * .5, 1), "s; voice max", round(_dv.max(), 1), "; music max", round(_dm.max(), 1))
    ev_ = np.abs(sfx * g).max(axis=0); print("sfx peak dBFS", round(20 * np.log10(ev_.max()), 1))

if os.environ.get("STEMS"):
    cat = {"footsteps/steps/hooves/tok": ("tok", "step", "hoof", "hoofd", "thud"), "whoosh/camera": ("wh", "whL"), "cloth/flag/paper": ("cloth", "flag", "paper"),
           "tools: brush/scrape/bucket/shovel/gavel": ("brush", "scrape", "bucket", "shovel", "gavel"), "crowd: gasp/ooh/murmur/cheer/laugh": ("gasp", "ooh", "murmur", "cheer", "laugh"),
           "train/bells": ("train", "tbell", "ding"), "horses/cart": ("whinny", "snort", "cart"), "birds": ("gull", "chirp", "wing", "coo"),
           "syrup/water": ("squelch", "ooze", "splat", "glug", "drip", "splash", "wave", "plunger"), "wood/metal creak": ("creak", "mcreak"), "label pops/ticks/chimes": ("pop", "tick", "chime", "bing", "glass"),
           "destruction": ("crash", "collapse", "rubble", "boom"), "build/rewind (metal/rev)": ("rtick", "rivet", "anvil", "latch", "clunk", "rev", "revwet", "tape", "chain"), "weather/misc": ("ice", "wind", "heart", "slidew", "boing")}
    c = _co.Counter(n for n, _ in EVLOG); tot = 0
    for k, v in cat.items(): n_ = sum(c[x] for x in v); tot += n_; print("  ", k, n_)
    print("sample events total", len(EVLOG), "| per 10 s:", [sum(1 for _, f in EVLOG if a <= f < a + 300) for a in range(0, 1996, 300)])
    _q = _db(sfx)  # quiet-section check
    print("sfx bus 0.5 s dB last 6 s:", [round(x) for x in _q[-12:]])
    print("mix max abs", round(float(np.abs(mix).max()), 3))
