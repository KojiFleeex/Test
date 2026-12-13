# Sound for "How He Got Rich Selling Ice" (Frederic Tudor, DIORAMA). Voice unchanged; real samples (Openverse CC0 / CC BY,
# shorts/ice/sfx_dl/CREDITS.md + the molasses library shorts/molasses/sfx_dl/CREDITS.md), cleaned by shorts/molasses/sfxlib.py.
# Music = approved Pixabay track Sonican "Whimsical Curious Music" (references/MUSIC.md; molasses used the other one),
# 16 LU under the voice, -3 dB duck on words, dips/stops on story beats. SFX bus voice-sidechained >= 6 dB under the voice.
# Master -14 LUFS, TP <= -1 dBTP. Output: mix.wav, 48 kHz stereo, (END + PRE + 15) / 30 s, voice at PRE / 30 s.
# LOOP: everything that rings past the last sample is wrapped onto the start (the closing ice crack IS the opening crack).
# usage: python sound.py      (STEMS=1 for stem / silence diagnostics)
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

# ============================================================ contract (engine_v2/v2/stories/ice_layout.js)
FPS, PRE, END = 30, 3, 1905
FR = END + PRE + 15                      # video frames = 1923 (64.1 s)
DUR = FR / FPS; N = ns(DUR); PAD = ns(4.0)
vt = lambda f: (f + PRE) / FPS           # voice frame -> video seconds

# ============================================================ ALL animation / word-tied times (VOICE frames) - CHANGE ONLY HERE
TIMINGS = dict(
    # hook 0-68
    crack0=-PRE, glitter0=4, scarf0=20, clink_ice=35, drop0=60, hook_out=64,
    # laugh 73-167
    sign1806=74, laugh_pts=147, laughs=[149, 156, 163], base_clacks=[152, 160, 166],
    # tudor23 172-208
    hat_fix=176, pop23=193,
    # cutsail 212-331 (saw on "cuts", block frees on "frozen", coins on "buys", sail on "sails")
    saw=(215, 246), ice_chip=[224, 238], block_free=252, coins_buy=272, sail_flap=301, waves_a=(296, 334), sail_wipe=324,
    # nojoke / slippery
    paper_snap=339, stamp_nojoke=362, music_dip=(352, 380), slip=413, slip_thud=424, paper_flutter=438, paper_lens=448,
    # arrive 457-550
    waves_b=(452, 515), gull=462, dock_thud=484, rope_creak=492, shed_hinge=518, shed_empty=532,
    # melt 556-622
    melt_drips=[562, 567, 573, 580], melt_slump=564, coin_fall=[596, 603, 609], last_coin=616,
    # prison 629-681: keys, the strong metal slam on "prison", music stops briefly
    sign1812=635, keys=655, slam=675, music_stop=(673, 700),
    # fruit / rots: music OUT on "The fruit rots", acoustic reset on "Wait"
    crate_in=688, crate_clack=703, ice_rustle=725, music_out=741, squelch=754, fly=(757, 776), low_note=756,
    reset=775, rev_suck=(763, 775), tick_wait=784, qmark=786, glassy_ice=808,
    # noCold / warmAir / cooler
    glassy_click=855, sign_flip=872, airflow=(918, 945), drips_air=[936, 943], lid_clack=965,
    # HERO sawdust crate (ice_layout HERO)
    crate=1002, slide0=1020, block_clicks=[1012, 1028, 1036], last_block=1044, pour=(1062, 1092), close=1090,
    heat=(1098, 1122), rack=1124, free_chord=1112, shaving=1130,
    # horse 1151-1268
    hooves=(1153, 1214), whinny=1158, blade=(1170, 1204), ice_break=1216, triples=1252, crane=1238,
    # ports 1274-1423: each ice house pops open on its city name
    houses=[1306, 1324, 1345], glass_clink=1396, slurp=1413,
    # calcutta 1430-1579
    sign1833=1442, rope=1440, ship_bell=1470, waves_c=(1466, 1548), calendar=[1550, 1556, 1563], sail_lead=1572,
    # joke -> 100 tons: music thins, ~0.25 s music+SFX silence (voice stays), BIGGEST crystal hit on "100"
    giggle=1598, music_thin=(1583, 1613), silence=(1613, 1621), crystal=1621, gasp=1640, flare=1652,
    # king 1676-1780
    coins_stack=[1700, 1705, 1710, 1716], applause=(1733, 1778), hat_lift=1745, crown=1772,
    # loop end (ice_layout LOOP): sawdust, gust, the drop, scarf wipe, ice crack builds and wraps into frame 0
    to_sawdust=1790, gust=1832, drop_spot=1856, scarf_wipe=1878, crack_build=(1888, 1914), crack_loop=FR - PRE,
)
T = TIMINGS

# ============================================================ samples
RAWS = [os.path.join(HERE, "sfx_dl", "raw"), L.RAW]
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
# --- new (shorts/ice/sfx_dl)
_mk("crack", [_pr(i, lpf=9000, gdepth=42) for i in ("d0d5da51", "f0e06f5e", "8307d942", "ea33aaae")])
_mk("crackbig", [_pr("35a54b33", t0=1.2, t1=4.2, lpf=9000, gdepth=40, fb=.4)])
_mk("icebreak", [_pr(i, lpf=9000, gdepth=40) for i in ("02a89dbb", "64e225ba", "c092d1df")])
_mk("iceglass", [_pr(i, lpf=9000, gdepth=40) for i in ("37bb1b69", "dafaed76", "778cb33a")])
_mk("clink", L.hits("778cb33a", -24, .12, maxlen=.4, lpf=9000)[:6] + L.hits("dafaed76", -24, .12, maxlen=.4, lpf=9000)[:4])
_mk("icescrape", [_pr("86e36606", lpf=8000), _pr("8914db77", t0=3.4, t1=5.6, lpf=8000, gdepth=35)])
_mk("saw", [_pr("907855b4", t0=4.0, t1=6.4, mode="rms", target=-20, lpf=7000, hpf=150, gdepth=35, fa=.03, fb=.15),
            _pr("d4f5738b", lpf=7000, hpf=150, gdepth=35)])
_mk("fly", [_pr("1adc9929", t0=1.5, t1=4.5, mode="rms", target=-22, hpf=120, lpf=6000, gdepth=30, fa=.2, fb=.3),
            _pr("de22305f", t1=2.5, mode="rms", target=-22, hpf=120, lpf=6000, gdepth=30, fa=.2, fb=.3)])
_mk("keys", [_pr("d5dc49c5", lpf=9000, gdepth=40), _pr("ab9701c7", t0=3.6, lpf=9000, gdepth=40)])
_mk("slam", [_pr("3b4ce90d", t1=2.6, lpf=7000, hpf=40, gdepth=45, fb=.5), _pr("23810f0d", t0=.7, lpf=7000, hpf=40, gdepth=45, fb=.4),
             _pr("1b3b9f14", lpf=6000, hpf=40, gdepth=45, fb=.4)])
_mk("applause", [_pr("d4d056eb", mode="rms", target=-22, hpf=200, lpf=7000, gdepth=0, fa=.2, fb=.8),
                 _pr("546eec8d", mode="rms", target=-22, hpf=200, lpf=7000, gdepth=0, fa=.1, fb=.8)])
_mk("shipbell", [_pr("e785e1b3", t1=3.2, lpf=8000, gdepth=0, fb=.8)])
_mk("coin", [_pr(i, lpf=10000, gdepth=40) for i in ("3a374eff", "a4e7034b", "74ba2e43")] + L.hits("e56f9982", -22, .12, maxlen=.45, lpf=10000)[:6])
_mk("coins", [_pr("e56f9982", t0=1.2, t1=3.2, lpf=10000, gdepth=40, fa=.02, fb=.3), _pr("74ba2e43", lpf=10000)])
_mk("laughA", [_pr("d97d553e", t0=.3, t1=3.6, lpf=7000, hpf=150, gdepth=35, fb=.4), _pr("eca3d077", t0=4.4, t1=7.0, lpf=7000, hpf=150, gdepth=30, fa=.1, fb=.5)])
_mk("waves", [_pr("3dc7d50c", t0=20.0, t1=26.0, mode="rms", target=-24, hpf=150, lpf=3500, gdepth=0, fa=.8, fb=1.2),
              _pr("88336cd5", t0=4.0, t1=10.0, mode="rms", target=-24, hpf=150, lpf=3500, gdepth=0, fa=.8, fb=1.2)])
_mk("woodcreak", [_pr("5ed7b499", t1=2.4, lpf=6000, gdepth=38)])
_mk("newspaper", [_pr("542da0b8", t0=1.4, t1=2.6, lpf=9000, gdepth=38), _pr("a4a1781b", t0=2.8, t1=4.4, lpf=9000, gdepth=38)])
_mk("flip", [_pr("677461f5", lpf=9000, gdepth=40), _pr("6046343d", lpf=9000, gdepth=40)])
_mk("slurp", [_pr("f29edeaa", t0=.6, t1=3.6, lpf=8000, hpf=120, gdepth=38, fb=.3)])
_mk("gust", [_pr("0346629e", t0=.6, t1=4.2, mode="rms", target=-24, hpf=120, lpf=5000, gdepth=0, fa=.4, fb=1.0),
             _pr("72f441df", mode="rms", target=-24, hpf=120, lpf=5000, gdepth=0, fa=.3, fb=.8)])
_mk("lid", [_pr("799d463a", lpf=8000, gdepth=40)])
_mk("gullC", [_pr("a7dd4db1", t0=1.4, t1=3.4, lpf=8000, hpf=300, gdepth=30, fb=.4)])
# --- molasses library (shorts/molasses/sfx_dl)
_mk("tok", [_pr(i, lpf=7000, gdepth=40) for i in ("c807c3a5", "2d74dfa6", "f59ad5bb", "8a3add3a", "0ce0533d", "bd1e7dfa")])
_mk("base", L.hits("371af256", -25, .12, maxlen=.3)[:4] + [_pr(i, lpf=7000, gdepth=40) for i in ("170bd73c", "a05c0c67")])
_mk("thud", [_pr("33fba93b", t1=.7, lpf=2500), _pr("92496458", t1=.7, lpf=2500), _pr("3e394aa2", t1=.7, lpf=2500), _pr("c73fcf52", lpf=2500)])
_mk("wh", [_pr(i, lpf=8000, gdepth=50, fa=.01, fb=.08) for i in ("b7ae7822", "f1dc6045", "7843f159", "edf585a5", "7941e04f")])
_mk("whL", [_pr("eab8a6e2", lpf=7000, gdepth=50, fa=.02, fb=.3), _pr("86d2b266", t1=3.0, lpf=7000, gdepth=50, fa=.02, fb=.3)])
_mk("cloth", [_pr(i, lpf=8000, gdepth=32, fa=.01, fb=.05) for i in ("8f0efd72", "fa8a2096", "d56c8827", "423723a6", "696f0ea0", "48e166fd")])
_mk("flag", [_pr("679a1675", lpf=6000, gdepth=30, fa=.05, fb=.2), _pr("48e166fd", lpf=6000, gdepth=30, fa=.02, fb=.1)])
_mk("paper", [_pr("910aa4c0", lpf=8000), _pr("30d3f72b", gdepth=30, lpf=8000), _pr("2280cf97", lpf=8000), _pr("b111da7d", lpf=8000)])
_mk("shovel", [_pr("3f4501af", lpf=7000), _pr("ff09df7c", t1=2.5, lpf=7000, gdepth=35), _pr("edbb42aa", lpf=7000)])
_mk("pour", [_pr("ff09df7c", t1=2.5, mode="rms", target=-22, lpf=6000, hpf=200, gdepth=0, fa=.2, fb=.6),
             _pr("a95f3a8b", t1=2.0, mode="rms", target=-24, gdepth=0, lpf=5000, hpf=200, fa=.1, fb=.4)])
_mk("gasp", [_pr(i, lpf=7000, gdepth=35) for i in ("8e913f26", "5f6a964a", "dc075e45")])
_mk("hoof", L.hits("fd3314ae", -20, .12, maxlen=.35, lpf=3200)[:24])
_mk("whinny", [_pr("348004ad", lpf=7000), _pr("c97ac132", t1=3, lpf=7000)])
_mk("snort", [_pr("4a62498b", lpf=6000, gdepth=35)])
_mk("gull", [_pr("dc618b97", lpf=8000), _pr("257b31e3", t0=3.5, t1=7.0, lpf=8000, gdepth=0, fa=.05, fb=.8)])
_mk("squelch", L.hits("84bba13f", -22, .25, maxlen=.5, lpf=5000)[:6] + [_pr(i, lpf=5000, gdepth=40) for i in ("a11fb938", "0ef058e3")])
_mk("drip", [_pr("1d0f248e", lpf=7000), _pr("665da039", t1=.6, lpf=7000)] + L.hits("b5519886", -25, .2, maxlen=.5, lpf=7000)[:6])
_mk("creak", [_pr("6b26ddfa", lpf=6000), _pr("a87db996", lpf=6000)] + L.hits("2eb447ed", -22, .3, maxlen=.8, lpf=6000)[:4])
_mk("hinge", [_pr("8ade2613", t1=2.2, lpf=6000, gdepth=35, fb=.3), _pr("5be31974", lpf=6000, gdepth=35)])
_mk("pop", [_pr(i, lpf=8000, gdepth=40, fb=.01) for i in ("7b1f829e", "6ff2d0e8", "54410e5a", "130a70f2", "86a83b0f")])
_mk("tick", [_pr(i, lpf=9000, gdepth=40, fb=.01) for i in ("a1e70c65", "63f7ab1f", "aa763a9d", "af49dd2e")])
_mk("chime", [_pr("957f2cc6", lpf=9000, gdepth=0, fb=.8), _pr("04542d8c", lpf=6500, gdepth=0, fb=.8), _pr("bdb80941", lpf=9000, gdepth=0, fb=.8),
              _pr("979dc700", lpf=9000, fb=.5), _pr("0e0e350a", lpf=9000, fb=.5)])
_mk("ding", [_pr("252fc88e", lpf=8000)])
_mk("glass", [_pr(i, lpf=9000) for i in ("4a9f46e9", "2e508774")])
_mk("rev", [_pr("99eb6767", lpf=7000, gdepth=40), _pr("16cb6afc", lpf=7000, hpf=200, gdepth=50, fa=.02, fb=.05),
            _pr("1349736d", lpf=8000, hpf=200, gdepth=50, fa=.02, fb=.05)])
_mk("boom", [_pr("2223e34e", t1=1.6, lpf=900, hpf=30, gdepth=0, fb=.5)])
_mk("woodcrash", [_pr("90a9a5c2", t1=1.5, lpf=8000)])
_mk("cheer", [_pr("c5ff6b85", mode="rms", target=-22, hpf=200, lpf=6000, gdepth=0, fa=.1, fb=.6)])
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
# --- hook: ice crack at 0 (this one rings into the start; the loop crack at the end lands on the same instant), glitter, scarf, drop
# (the opening crack at video frame 0 is the loop crack placed at the very end and wrapped onto the start, see below)
sm("chime", T["glitter0"], -21, k=0, wide=True)
sm("cloth", T["scarf0"], -15, .3); sm("clink", T["clink_ice"], -16, .2)
sm("drip", T["drop0"], -14, .25, k=0); sm("whL", T["hook_out"] - 8, -12, wide=True, k=0)
# --- laugh: BOSTON 1806 sign, staggered laughs + base clacks
sm("tok", T["sign1806"], -12, -.2, k=0); sm("pop", T["sign1806"] + 2, -16, -.2, k=0)
sm("cloth", T["laugh_pts"], -19, -.3)
sm("laughA", T["laughs"][0], -13, -.4, k=0); sm("laughA", T["laughs"][1], -15, .35, k=1); sm("laughA", T["laughs"][2], -16, -.1, k=0, rt=1.12)
for j, f in enumerate(T["base_clacks"]): sm("base", f, -15, (-.4, .3, -.1)[j], k=j)
# --- tudor 23
sm("cloth", T["hat_fix"], -17, .1); sm("pop", T["pop23"], -13, .2, k=1)
# --- cuts ice, buys ship, sails
bed("saw", T["saw"][0], T["saw"][1], -14, k=0, p=-.2)
for f in T["ice_chip"]: sm("clink", f, -17, RN(-.4, .0))
sm("icebreak", T["block_free"], -9, -.1, k=0); sm("crack", T["block_free"] + 1, -14, -.1, k=2)
sm("coin", T["coins_buy"], -12, .2, k=0); sm("coin", T["coins_buy"] + 4, -15, .25, k=1)
sm("flag", T["sail_flap"], -12, .2, k=0); bed("waves", T["waves_a"][0], T["waves_a"][1], -20, k=0)
sm("wh", T["sail_wipe"], -12, wide=True, k=0)                      # transition: sail wipes the lens
# --- no joke: paper snap, music dips, stamp
sm("newspaper", T["paper_snap"], -10, .1, k=0); sm("thud", T["stamp_nojoke"], -12, 0, k=1, lows=True); sm("paper", T["stamp_nojoke"] + 2, -18, 0, k=0)
# --- slippery: slip + thud, paper flutter, paper at the lens
sm("icescrape", T["slip"], -13, -.3, k=0, rt=.8); sm("thud", T["slip_thud"], -11, -.3, k=0, lows=True)
sm("paper", T["paper_flutter"], -15, .2, k=1); sm("wh", T["paper_lens"], -13, wide=True, k=2); sm("paper", T["paper_lens"] + 2, -14, 0, k=2)
# --- arrive: waves, gull, docking, rope, empty shed hinge
bed("waves", T["waves_b"][0], T["waves_b"][1], -19, k=1); sm("gull", T["gull"], -20, .5, k=0)
sm("thud", T["dock_thud"], -11, .2, k=2, lows=True); sm("woodcreak", T["rope_creak"], -16, .3, k=0)
sm("hinge", T["shed_hinge"], -14, .4, k=0); sm("gust", T["shed_empty"], -24, .3, k=1, dur=40)
# --- melt: drips, slump, coins falling, last coin fills the frame
for j, f in enumerate(T["melt_drips"]): sm("drip", f, -14 - j, RN(-.3, .3), k=j + 1)
sm("squelch", T["melt_slump"], -17, 0, k=0)
for j, f in enumerate(T["coin_fall"]): sm("coin", f, -13, RN(-.3, .3), k=j + 2)
sm("coin", T["last_coin"], -8, 0, k=1, rt=.85)
# --- prison: 1812 sign, keys, STRONG slam (music stops)
sm("tok", T["sign1812"], -13, -.2, k=1); sm("keys", T["keys"], -12, .3, k=0)
sm("slam", T["slam"], -2, 0, k=0, rt=.95, lows=True); sm("slam", T["slam"], -9, 0, k=1, rt=1.0); sm("boom", T["slam"], -10, 0, k=0, lows=True)
sm("keys", T["slam"] + 12, -16, .3, k=1)
# --- fruit: crate slides in, clack, ice rustle
sm("wh", T["crate_in"] - 4, -14, k=3); sm("tok", T["crate_in"] + 2, -13, 0, k=2)
sm("lid", T["crate_clack"], -11, .1, k=0); sm("iceglass", T["ice_rustle"], -14, .1, k=0)
# --- the fruit rots: squelch, fly, one low note (music is out)
sm("squelch", T["squelch"], -10, 0, k=3); bed("fly", T["fly"][0], T["fly"][1], -17, k=0, p=.3)
ev(tone(55.0, 0.7, 2.0), T["low_note"], -16); EVLOG.append(("low_note", T["low_note"]))
# --- WAIT: acoustic reset (reverse suck into the word, then a clean tick), question mark piece pops
_rv = pick("rev", 0, 1.0); _rv = _rv[-ns((T["rev_suck"][1] - T["rev_suck"][0]) / FPS):]
ev(widen(fades(_rv, 0.05, 0.01), r), T["rev_suck"][0], -12); EVLOG.append(("rev", T["rev_suck"][0]))
sm("tick", T["tick_wait"], -14, 0, k=0); sm("pop", T["qmark"], -13, .2, k=2); sm("glass", T["glassy_ice"], -17, .1, k=1)
# --- noCold / warmAir / cooler
sm("glass", T["glassy_click"], -15, 0, k=0); sm("flip", T["sign_flip"], -13, -.2, k=0); sm("wh", T["sign_flip"] + 2, -17, k=4)
bed("gust", T["airflow"][0], T["airflow"][1], -22, k=0, p=-.2)
for f in T["drips_air"]: sm("drip", f, -16, RN(-.2, .2))
sm("lid", T["lid_clack"], -9, 0, k=0, rt=.9); sm("tok", T["lid_clack"] + 1, -14, 0, k=3)
# --- HERO: crate, blocks slide + click, deep last block (slow-mo), sawdust pour, lid, heat, rack, FREE chord, shaving
sm("thud", T["crate"], -10, 0, k=3, lows=True); sm("tok", T["crate"] + 3, -15, .2, k=4)
for j, f in enumerate(T["block_clicks"]): sm("clink", f, -14, (-.3, .3, 0)[j], k=j + 4)
sm("icescrape", T["slide0"], -15, 0, k=1)
sm("icebreak", T["last_block"], -7, 0, k=2, rt=.62, lows=True); sm("thud", T["last_block"], -6, 0, k=0, rt=.7, lows=True)
sm("boom", T["last_block"], -14, 0, k=0, rt=1.15, lows=True); sm("clink", T["last_block"] + 5, -17, .2, k=1, rt=.7)
bed("pour", T["pour"][0], T["pour"][1], -15, k=0); sm("shovel", T["pour"][0], -14, -.2, k=0); sm("paper", T["pour"][0] + 10, -21, .2, k=3)
sm("lid", T["close"], -12, 0, k=0, rt=.8)
bed("gust", T["heat"][0], T["heat"][1], -27, k=1)
sm("glass", T["rack"], -18, 0, k=1, rt=1.2)
for j, m in enumerate((72, 76, 79, 84)): ev(I.glock(I.m2f(m), 0.5, r, dur=1.6), T["free_chord"] + j * .8, -22, (-.3, .3, -.1, .1)[j])
EVLOG.append(("free_chord", T["free_chord"])); sm("pop", T["free_chord"] + 1, -14, 0, k=3)
sm("wh", T["shaving"], -16, -.2, k=1)
# --- horse: hooves, whinny, blade scrape, ice breaks, x3 + crane
for j, f in enumerate(np.arange(T["hooves"][0], T["hooves"][1], 7.5)): sm("hoof", f, -14 + RN(-2, 0), (-1) ** j * .25, k=j)
sm("whinny", T["whinny"], -15, -.3, k=0); sm("snort", T["whinny"] + 26, -19, -.3, k=0)
bed("icescrape", T["blade"][0], T["blade"][1], -18, k=1, p=.1)
sm("icebreak", T["ice_break"], -9, 0, k=1); sm("crack", T["ice_break"] + 2, -13, .1, k=1)
sm("whL", T["crane"], -12, wide=True, k=1)
for j in range(3): sm("pop", T["triples"] + j * 3, -13 - j, (-.3, 0, .3)[j], k=j, rt=1 + .08 * j)
# --- ports: three ice houses pop open, ice in glass, slurp + "ah"
for j, f in enumerate(T["houses"]): sm("lid", f, -12, .2 + .1 * j, k=0, rt=1 + .06 * j); sm("pop", f + 2, -16, .2, k=j + 1)
sm("clink", T["glass_clink"], -12, .1, k=2); sm("iceglass", T["glass_clink"] + 4, -15, .1, k=2); sm("slurp", T["slurp"], -12, -.1, k=0)
# --- Calcutta: rope, ship bell, sea, calendar pages, sail leads on
sm("tok", T["sign1833"], -14, -.2, k=5); sm("woodcreak", T["rope"], -17, -.3, k=0, rt=.9)
sm("shipbell", T["ship_bell"], -11, .2, k=0); bed("waves", T["waves_c"][0], T["waves_c"][1], -20, k=0); sm("gullC", T["ship_bell"] + 30, -21, -.5, k=0)
for f in T["calendar"]: sm("flip", f, -13, RN(-.2, .2))
sm("wh", T["sail_lead"], -12, wide=True, k=0); sm("flag", T["sail_lead"] + 4, -17, .3, k=1)
# --- joke: giggle (music thins), silence, then the BIGGEST crystal hit on "100"
sm("laughA", T["giggle"], -17, .2, k=0, rt=1.15, dur=15, fo=.1)
c = T["crystal"]
sm("crack", c, -4, 0, k=0, rt=.8, lows=True); sm("chime", c, -8, k=3, wide=True, rt=1.0); sm("chime", c, -10, k=0, wide=True, rt=1.0)
sm("glass", c + 1, -12, .2, k=1, rt=1.0); sm("boom", c, -9, 0, k=0, lows=True)
for j, m in enumerate((79, 83, 86, 91)): ev(I.glock(I.m2f(m), 0.6, r, dur=2.2), c + 1 + j * 1.2, -16, (-.4, .4, -.2, .2)[j])
sm("gasp", T["gasp"], -14, .2, k=0); sm("whL", T["flare"], -15, wide=True, k=0)
# --- king: coins stack, applause, hat lift, crown ting
for j, f in enumerate(T["coins_stack"]): sm("coin", f, -13 + j, RN(-.2, .2), k=j, rt=1 + .05 * j)
bed("applause", T["applause"][0], T["applause"][1], -17, k=0)
sm("cloth", T["hat_lift"], -17, .1)
sm("ding", T["crown"], -11, 0, k=0, rt=1.3); sm("chime", T["crown"], -14, k=2, wide=True)
for j, m in enumerate((84, 88, 91, 96)): ev(I.glock(I.m2f(m), 0.5, r, dur=1.8), T["crown"] + 1 + j * 1.5, -19, (-.2, .2, -.1, .1)[j])
# --- loop end: sawdust, gust, drop, scarf over the lens, ice crack builds and wraps into frame 0
sm("shovel", T["to_sawdust"], -16, -.2, k=1); sm("paper", T["to_sawdust"] + 6, -21, 0, k=1)
sm("gust", T["gust"], -14, -.2, k=0, dur=50, fo=.6); sm("chime", T["drop_spot"] - 2, -21, k=4, wide=True); sm("drip", T["drop_spot"], -14, .25, k=0)
sm("cloth", T["scarf_wipe"] - 2, -14, 0); sm("wh", T["scarf_wipe"], -12, wide=True, k=2)
for j, f in enumerate(np.linspace(T["crack_build"][0], T["crack_build"][1], 4)): sm("crack", f, -22 + 3 * j, RN(-.3, .3), k=j + 1, rt=1.2)
sm("crack", T["crack_loop"], -5, -.1, k=0, rt=1.0); sm("icebreak", T["crack_loop"], -10, .1, k=2, rt=.85, lows=True)   # = the opening crack

# ============================================================ wrap the overflow (loop) + silence window
def wrap(x):
    y = x[:, :N].copy(); y[:, :x.shape[1] - N] += x[:, N:]; return y
sfx = wrap(sfx)

# ============================================================ voice
v, _ = read_wav(os.path.join(HERE, "voice.wav"))
voice = np.zeros((2, N)); vv = st(v.mean(0) if v.ndim > 1 else v); i0 = ns(PRE / FPS); voice[:, i0:i0 + vv.shape[1]] = vv[:, :N - i0]
words = json.load(open(os.path.join(HERE, "words_f.json")))

# ============================================================ music (Sonican "Whimsical Curious Music", approved)
_m, _ = read_wav(os.path.join(HERE, "sfx_dl", "music.wav")); _m = _m if _m.ndim == 2 else np.stack([_m, _m])
lead = int(np.argmax(np.abs(_m).max(0) > 0.01))                 # skip the track's leading silence
A_END = vt(T["music_out"] + 5)                                   # segment A = track start .. "The fruit rots"
B_AT = vt(T["reset"])                                            # segment B starts fresh on "Wait"
ENDHIT = 56.0                                                    # last full chord of the track (its tail rings to ~59 s)
p = ENDHIT - (DUR - 1.6 - B_AT)                                  # chord lands 1.6 s before the loop point, tail fades into the start
_env = np.sqrt(uniform_filter1d(_m.mean(0) ** 2, ns(0.02)))      # snap the resume point to a nearby onset
_w = slice(ns(p - 0.5), ns(p + 0.5)); p = (_w.start + int(np.argmax(np.diff(_env[_w])))) / SR - 0.01
music = np.zeros((2, N + PAD))
segA = _m[:, lead:lead + ns(A_END)]; music[:, :segA.shape[1]] += fades(segA, 0.12, 0.18)
segB = _m[:, ns(p):]; place(music, fades(segB, 0.02, 0.05), B_AT)
music = music[:, :N]
music = fades(music, 0.15, 1.3)                                  # soft head + tail: the end flows into the start
# story automation (dB, video time)
autom = np.zeros(N); tv = np.arange(N) / SR
def ramp_db(a, b, db, fi=0.08, fo=0.25):
    A, B = vt(a), vt(b); e = np.clip((tv - A) / fi + 1, 0, 1) * np.clip((B - tv) / fo + 1, 0, 1)
    return e * db
autom += ramp_db(*T["music_dip"], -9.0)                          # "no joke"
autom += ramp_db(*T["music_thin"], -6.0, fi=.3, fo=.05)          # Calcutta laughs
_mute = np.ones(N)
def mute(a, b, fi=0.03, fo=0.4):
    A, B = vt(a), vt(b); e = np.clip((tv - A) / max(fi, 1e-3), 0, 1) * np.clip((B - tv) / max(fo, 1e-3) + 1, 0, 1); return 1 - e
_mute *= mute(*T["music_stop"], fi=.03, fo=.5)                     # prison slam: music stops, comes back softly
_mute *= mute(T["silence"][0], T["silence"][1], fi=.04, fo=.02)    # 0.25 s before "100 tons"
music *= (dbg(autom) * _mute)[None, :]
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
sfx *= mute(T["silence"][0], T["silence"][1], fi=.04, fo=.0)[None, :]   # SFX silent too (voice stays)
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
print("sample events:", len(EVLOG), "| per 10 s:", [sum(1 for _, f in EVLOG if a <= f < a + 300) for a in range(0, 1905, 300)])
if os.environ.get("STEMS"):
    h = ns(0.05); nb = N // h
    db = lambda x: 10 * np.log10(np.mean(x[:, :nb * h].reshape(2, nb, h) ** 2, axis=(0, 2)) + 1e-14)
    dm, dv, ds, dx = db(M), db(V), db(S), db(mix)
    a, b = int(vt(T["silence"][0] + 1) / .05), int(vt(T["silence"][1]) / .05)
    print("silence window (music, sfx, voice dB per 50 ms):", [(round(dm[i]), round(ds[i]), round(dv[i])) for i in range(a, b)])
    a, b = int(vt(T["music_out"] + 8) / .05), int(vt(T["reset"]) / .05)
    print("rots window music dB:", [round(dm[i]) for i in range(a, b)])
    print("quietest 50 ms blocks of the mix (dBFS):", sorted(round(x, 1) for x in dx)[:6])
    print("music short-term max vs voice:", round(db(M).max(), 1), round(db(V).max(), 1))
    print(collections.Counter(n for n, _ in EVLOG))
