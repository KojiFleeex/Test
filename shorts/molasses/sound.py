# Sound for "Why A Wave Of Syrup Hit Boston" (DIORAMA). Voice unchanged; synthesized SFX on the picture's frames
# (voice time, story PRE = 3 frames added at the end); music = approved Pixabay track (Sonican "Curious Background
# Music", see references/MUSIC.md), 16 LU under the voice, -3 dB duck on words. Master -15 LUFS, TP <= -2 dBTP.
import os, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
sys.path.insert(0, AUD)
from dsp import SR, ns, dbg, rng, lp, hp, bp, pan, st, place, widen, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, fades, colored, momentary_max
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
def ev(x, f, g=0.0, p=0.0):
    x = np.asarray(x)
    while x.ndim > 2: x = x[0]
    x = pan(x, p) if x.ndim == 1 else x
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

# --- hook: the frozen board, then the rewind (tape-style reverse whoosh into the tank)
ev(widen(G.whoosh(1.2, r, peak=0.6, tail=0.3), r), 0, -12)
ev(st(nrm(G.swell(0.6, r, 300, 5000, rev=True))), 106, -8)
ev(widen(G.whoosh(0.55, r, peak=0.85, f_lo=400, f_hi=5000, tail=0.05)[::-1].copy(), r), 108, -6)
ev(G.tok(r, 1.4), 124, -8)
# --- street life before the burst: horse hooves, crowd, the El train
for k in range(int((760 - 126) / 7)): ev(G.tok(r, 0.55, wood=0.4), 126 + k * 7 + (k % 2) * 2, -24, -0.3)
ev(st(G.babble(fr(630), r, 180, 1.0)), 130, -22)
ev(st(rumble(fr(260), r, 260)), 140, -16)
for k in range(18): ev(G.clink(r, f0=900 + 200 * (k % 3), dur=0.15, bright=0.4), 150 + k * 6.5, -24, 0.3)   # rail joints
ev(widen(G.whoosh(0.8, r, peak=0.4, tail=0.2), r), 230, -10); ev(widen(G.whoosh(0.7, r, peak=0.3), r), 258, -12)
# kid scraping drips off with a stick
for k in range(9): ev(scrape(r), 382 + k * 7, -12, 0.2)
ev(G.boing(r, 260), 466, -12)
# giant brush paints the tank brown
ev(widen(G.whoosh(1.0, r, peak=0.7, f_lo=200, f_hi=1800, tail=0.1), r), 452, -6)
for k in range(8): ev(stroke(r), 471 + k * 7, -10, 0.25 * (-1) ** k)
ev(widen(G.whoosh(0.8, r, peak=0.3, f_lo=200, f_hi=1500), r), 516, -10)
# treasurer: clipboard toss
ev(G.tok(r, 0.7), 596, -14); ev(widen(G.whoosh(0.4, r, peak=0.4, f_lo=800, f_hi=4000), r), 600, -14); ev(G.tok(r, 0.5, wood=0.7), 614, -10)
# deep freeze: cold wind, thermometer pushed into the board, mercury shoots up
ev(st(G.breeze(fr(80), r, 1.0, gust=0.4, bright=1600)), 640, -10)
ev(widen(G.whoosh(0.7, r, peak=0.7, f_lo=300, f_hi=3000), r), 640, -8); ev(st(lp(I.timpani(m2f(33), 0.8, r, dur=0.8), 400)), 655, -8); ev(G.clink(r, f0=3000, dur=0.3, bright=1.0), 655, -12)
ev(st(nrm(G.swell(0.9, r, 200, 4000))), 688, -10); ev(I.glock(m2f(88), 0.8, r, dur=1.2), 715, -10)
ev(widen(G.whoosh(0.6, r, peak=0.4), r), 730, -12)
# 12:30 - the tank groans, rivets shoot off like gunfire
ev(I.glock(m2f(84), 0.6, r, dur=1.5), 738, -12)
ev(st(rumble(fr(30), r, 120, rise=2)), 736, -6)
ev(G.creak(0.9, r, rate0=50, rate1=110, scale=1.8), 742, -8)
for k in range(16): ev(nrm(G.clink(r, f0=1800 + 1500 * r.random(), dur=0.12, bright=1.2)), 744 + k * 1.4 + r.random(), -8, r.uniform(-0.6, 0.6))
# BURST
ev(st(boom(r)), 766, 0); ev(st(clang(r, 180, 2.0)), 766, -5); ev(st(clang(r, 310, 1.6)), 769, -8)
ev(G.timber_tear(r, 1.0), 767, -6); ev(st(nrm(G.splash_big(r))), 770, -3)
for k in range(5): ev(clang(r, 250 + 90 * k, 1.0), 775 + k * 5, -10, r.uniform(-0.6, 0.6))   # panels land
# the wave: a deep wet roar that decays as it spreads and slows
wav = rumble(fr(290), r, 400); t = np.arange(len(wav)) / SR; wav = wav * np.exp(-t / 4.5); wb2 = G.water_bed(fr(290), r, 1.0, 1.2); wb2 = wb2.mean(0) if wb2.ndim == 2 else wb2; wav = wav + 0.5 * nrm(wb2)[:len(wav)] * np.exp(-t / 3)
ev(widen(nrm(wav), r), 770, -2)
ev(widen(G.whoosh(0.9, r, peak=0.3, f_lo=150, f_hi=1200, tail=0.4), r), 786, -6)
ev(widen(G.whoosh(0.8, r, peak=0.5), r), 900, -8)
# the El cracks
ev(G.bolt_snap(r), 941, -5); ev(G.timber_tear(r, 0.8), 944, -8); ev(st(clang(r, 140, 2.0)), 952, -6)
ev(widen(G.whoosh(0.8, r, peak=0.5, tail=0.2), r), 935, -10)
# the firehouse: wood crack, crunch
ev(G.wood_crack(r), 983, -5); ev(G.timber_tear(r, 1.2), 986, -9); ev(st(boom(r, 1.4)), 994, -10)
ev(widen(G.whoosh(0.6, r, peak=0.5), r), 986, -12)
# horses swept along (wet slosh, cart wood)
ev(st(nrm(G.splash_big(r))), 1020, -12); ev(G.creak(0.6, r, rate0=120, rate1=200, scale=0.8), 1024, -12)
# "Wait, how can syrup hit that hard?"
ev(G.boing(r, 220), 1042, -12); ev(G.tok(r, 0.8), 1066, -14); ev(I.glock(m2f(79), 0.6, r, dur=1.4), 1072, -12)
# out to the table: balance tips, heavy thud, honey dipper drip
ev(widen(G.whoosh(1.2, r, peak=0.5, f_lo=250, f_hi=2500, tail=0.2), r), 1124, -6)
ev(G.creak(0.6, r, rate0=200, rate1=320, scale=0.6), 1180, -12); ev(st(lp(I.timpani(m2f(31), 1.0, r, dur=1.2), 300)), 1202, -6); ev(G.clink(r, f0=1500, dur=0.4, bright=0.6), 1204, -14)
ev(st(I.timpani(m2f(28), 1.0, r, dur=2.0)), 1232, -5)
ev(squelch(r, 0.6, 160), 1296, -12); ev(squelch(r, 0.4, 300), 1362, -12)
ev(st(nrm(G.swell(0.6, r, 3000, 300))), 1336, -14)
# back into the board: stuck pieces squelch
ev(widen(G.whoosh(1.2, r, peak=0.6, f_lo=250, f_hi=2500, tail=0.2), r), 1374, -6)
for k in range(10): ev(squelch(r, 0.3, 200 + 40 * (k % 3)), 1404 + k * 6, -14, r.uniform(-0.5, 0.5))
# sailors wade; shovels dig; DAY ticks
for k in range(12): ev(squelch(r, 0.35, 180), 1474 + k * 6.5, -12, 0.3 * (-1) ** k)
ev(widen(G.whoosh(1.0, r, peak=0.5), r), 1548, -10)
for k in range(12): ev(scrape(r, 0.3), 1556 + k * 7, -16, r.uniform(-0.5, 0.5))
for i in range(4): ev(I.glock(m2f(76 + 3 * i), 0.7, r, dur=1.2), 1562 + i * 9, -10)
# court: "anarchists?" + gavel
ev(widen(G.whoosh(0.8, r, peak=0.5), r), 1640, -10); ev(G.tok(r, 0.9), 1660, -12)
for k in range(2): ev(G.hammer_hit(r, 0.8), 1700 + k * 5, -6)
# summer: birds + a kid laughing
ev(widen(G.whoosh(0.8, r, peak=0.5), r), 1724, -10); ev(st(G.bird_chirps(fr(90), r, 1.0, kind="sparrow")), 1742, -12)
ev(st(G.hurrah(r, 300, 1.2, kid=True)), 1790, -16)
# outro: out to the table, the giant brush drops next to the model
ev(widen(G.whoosh(1.4, r, peak=0.5, f_lo=200, f_hi=2000, tail=0.3), r), 1828, -6)
ev(widen(G.whoosh(0.5, r, peak=0.8, f_lo=600, f_hi=4000, tail=0.1), r), 1856, -8)
ev(st(G.tok(r, 3.0, wood=1.0)), 1870, -2); ev(G.tok(r, 2.0), 1876, -10); ev(G.tok(r, 1.6), 1880, -16)
# ambience: breeze, harbour gulls/sparrows, lapping water
amb = np.zeros((2, N))
place(amb, G.breeze(DUR, r, 0.7), 0)
place(amb, pan(G.bird_chirps(fr(760), r, 0.35), 0.4) * 0.6, 0)
wb = nrm(G.water_bed(8.0, r, 0.3, 0.5)); wb = np.tile(wb, int(DUR / 8) + 1)[:, :N]; place(amb, wb * 0.25, 0)
amb *= dbg(-36 - integrated(amb))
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
words = [{**w, "s": w["s"] + PRE / FPS, "e": w["e"] + PRE / FPS} for w in words]
duck = np.ones(N)
for w in words: a, b = ns(w["s"] - 0.05), ns(w["e"] + 0.12); duck[max(0, a):min(N, b)] = dbg(-3)
k = ns(0.12); duck = np.convolve(duck, np.ones(k) / k, mode="same")
vL = integrated(voice); mL = integrated(music)
music *= dbg(vL - 16.0 - mL) * duck[None, :]
mix = voice + music + sfx
g = dbg(-15.0 - integrated(mix)); mix *= g
peak = np.max(np.abs(mix), 0); lim = np.minimum(1, dbg(-2.0) / np.maximum(peak, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
w_ = ns(0.004); lim = uniform_filter1d(minimum_filter1d(lim, w_ * 2), w_); mix *= lim[None, :]
mix = fades(mix, 0.002, 0.05)
write_wav(os.path.join(HERE, "mix.wav"), mix)
print("mix", round(integrated(mix), 2), "LUFS  TP", round(true_peak(mix), 2), "dBTP  voice", round(integrated(voice * g), 1), "music", round(integrated(music * g), 1), "sfx", round(integrated(sfx * g), 1))
