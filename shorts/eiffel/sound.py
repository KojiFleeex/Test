# Sound for "Why The Eiffel Tower Grows In Summer" (DIORAMA). Adapted from shorts/copper/sound.py (same chain, same rules).
# Real samples (Openverse CC0 / CC BY, credits in shorts/molasses/sfx_dl/CREDITS.md + shorts/ice/sfx_dl/CREDITS.md), cleaned by
# shorts/molasses/sfxlib.py. Music = approved Pixabay track Sonican "Whimsical Curious Music" (references/MUSIC.md; copper used the
# other one), 16.5 LU under the voice, -3 dB duck on words, OUT for 0.35 s on "still". SFX bus voice-sidechained. Master -14 LUFS,
# TP <= -1 dBTP. Output mix.wav 48 kHz stereo. Every time hangs on a WORD from words.json (eiffel_keys K/KE) -> new take = re-run.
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

# ============================================================ contract (engine_v2/v2/stories/eiffel_layout.js + eiffel_keys.js)
FPS, PRE, END = 30, 3, 1196
FR = END + PRE
DUR = FR / FPS; N = ns(DUR); PAD = ns(4.0)
vt = lambda f: (f + PRE) / FPS
import re as _re
_kj = open(os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "engine_v2", "v2", "stories", "eiffel_keys.js"), encoding="utf-8").read()
K = json.loads(_re.search(r"export const K = (\{.*?\});", _kj).group(1)); KE = json.loads(_re.search(r"export const KE = (\{.*?\});", _kj).group(1))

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

# ============================================================ the hits (in story order, all on words)
# --- hook: pencil on the clipboard, proud tick on "taller", the pencil slips on "weird"
bed("paper", 4, 40, -27, k=0); sm("tick", K["taller"] - 1, -17, .2, k=0); sm("paper", K["weird"] - 1, -15, .2, k=2); sm("cloth", K["weird"] + 3, -20, .2)
sm("gull", 30, -27, -.5, k=1)
# --- totale: pull back, a gull, the sunny day
sm("wh", 100, -16, wide=True, k=0); sm("gullC", 150, -24, .5, k=0)
# --- drawer reveal (diorama signature: wood slide + brass clack), plotter scratches the sand
sm("cloth", 186, -20, .2); sm("tok", K["over"] - 2, -12, 0, k=0); sm("clank", K["over"], -20, 0, k=1, rt=1.45)
bed("scrape", K["over"], K["over"] + 18, -17, k=1); sm("tok", K["over"] + 18, -13, 0, k=2); sm("woodcreak", K["over"] + 6, -22, 0, k=0, rt=1.2)
bed("rasp", K["traces"], KE["wide"] + 4, -26, k=0)
# --- wind: match cut pop, pinwheel gust, crane up with the wind
sm("tick", K["is_it"], -18, .2, k=1); sm("flag", K["wind2"], -15, .3, k=0); sm("whL", K["wind2"] + 4, -17, wide=True, k=0); sm("cloth", K["wind2"] + 10, -19, .3)
sm("wh", 345, -17, wide=True, k=1)
# --- still: everything drops out, one small tick
sm("tick", K["still"] + 9, -21, 0, k=2)   # V2 review: tick was right on the chopped "still" end (heard as a click) -> after the word, softer
# --- push: wooden squeak of the base sliding back, deadpan
sm("cloth", K["pushing"] - 4, -18, -.3); sm("creak", K["pushing"] + 6, -17, -.3, k=0); sm("base", K["pushing"] + 10, -14, -.3, k=0)
# --- rivet: slide under the arch, rivet passes the notch, bright tick on "hot"
sm("wh", 486, -18, k=2); bed("rivet", K["grows"], KE["hot"], -24, k=0, p=.1); sm("tick", K["hot"] + 2, -12, 0, k=3)
# --- jar: table thud on the cut, strain on the lid, crank chain, hot water, lid turns, PLOP
sm("thud", 543, -16, 0, k=1, lows=True); sm("creak", K["stuck"] + 2, -18, .2, k=1, rt=1.3); sm("gasp", K["jar"] + 4, -22, .2, k=0)
bed("chain", K["hot2"] - 4, K["water"] + 8, -24, k=0, p=-.2); bed("drip", K["hot2"] + 4, K["stretches"] - 2, -20, k=0)
bed("rasp", K["stretches"], K["loose"] - 2, -22, k=1); sm("plop", K["loose"], -9, 0, k=0); sm("pop", K["loose"] + 1, -14, 0, k=0); sm("gasp", K["loose"] + 5, -20, .2, k=1)
# --- heat: tick like at the jar, soft whoosh into the strut model, metal creak on "tips"
sm("wh", 680, -16, wide=True, k=3); sm("tick", K["heats"], -16, -.2, k=0); sm("tick", K["stretches2"] + 2, -18, -.3, k=1)
sm("tick", K["shady"] + 2, -19, .3, k=2); sm("woodcreak", K["tips"], -15, .2, k=0, rt=.8); sm("whL", K["one"], -22, wide=True, k=1)
# --- again: same view as the hook, pencil tick succeeds, tiny tick in the finger gap
sm("wh", 905, -16, wide=True, k=4); sm("paper", K["taller2"] - 6, -18, .2, k=1); sm("tick", K["taller2"], -14, .2, k=0); sm("tick", K["few"], -20, .2, k=3, rt=1.4)
# --- winter: cold chime, blowing into hands
sm("chime", K["winter"], -20, k=0, wide=True); sm("gasp", K["shrinks"] + 6, -20, .2, k=2); sm("tick", K["back"], -17, 0, k=1)
# --- reveal: long whoosh out, glint chime, the PLOP returns on the sun reflex, iris click into the loop
sm("whL", K["turns"], -16, wide=True, k=0); sm("chime", K["sun2"] - 1, -18, k=1, wide=True); sm("plop", K["sun2"] + 2, -16, .3, k=0)
sm("tok", 1186, -15, 0, k=3); sm("paper", END + 4, -27, 0, k=0)   # = the opening pencil scratch, wrapped

# ============================================================ wrap the overflow (loop)
def wrap(x):
    y = x[:, :N].copy(); y[:, :x.shape[1] - N] += x[:, N:]; return y
sfx = wrap(sfx)

# ============================================================ voice
v = read_wav_at(os.path.join(HERE, "voice.wav"))      # voice.wav = 24 kHz TTS: resample, never place raw (2x speed bug, review 2026-12-15)
_cuts = []; v = soften_cuts(v, report=_cuts, only=[(14.2, 14.5)])   # ChatGPT V2: "still" ends chopped (clone gate) -> 35 ms fade at the edge
print("soften_cuts:", _cuts)
voice = np.zeros((2, N)); vv = st(v.mean(0) if v.ndim > 1 else v); i0 = ns(PRE / FPS); voice[:, i0:i0 + vv.shape[1]] = vv[:, :N - i0]
words = [{"f": round(w["s"] * FPS), "e": round(w["e"] * FPS)} for w in json.load(open(os.path.join(HERE, "words.json")))]

# ============================================================ music (Sonican "Whimsical Curious Music", approved; copper used the other track)
_m = read_wav_at(os.path.join(HERE, "..", "ice", "sfx_dl", "music.wav")); _m = _m if _m.ndim == 2 else np.stack([_m, _m])
lead = int(np.argmax(np.abs(_m).max(0) > 0.01))
music = np.zeros((2, N + PAD)); seg = _m[:, lead:lead + N]; music[:, :seg.shape[1]] += fades(seg, 0.12, 0.6)
music = music[:, :N]; music = fades(music, 0.15, 1.2)
autom = np.zeros(N); tv = np.arange(N) / SR
def ramp_db(a, b, db, fi=0.08, fo=0.25):
    A, B = vt(a), vt(b); e = np.clip((tv - A) / fi + 1, 0, 1) * np.clip((B - tv) / fo + 1, 0, 1)
    return e * db
autom += ramp_db(K["still"], K["still"] + 11, -40.0, fi=.05, fo=.12)     # 0.35 s silence on "still"
autom += ramp_db(K["winter"], K["turns"], -3.0, fi=.3, fo=.6)           # winter: thinner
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
