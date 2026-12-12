# Sound for "Pocket Change" (Big Ben pennies): original clockwork score (pizzicato + glock + tick percussion,
# night pad, playground music box, explanation ostinato that speeds up with the pendulum), synthesized SFX on the
# picture's frames, voice unchanged. Mix rule (user): music +3 dB, SFX -6 dB vs the old standard.
# Master -15 LUFS, true peak <= -1.2 dBTP, 48 kHz stereo 24-bit.
import os, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
sys.path.insert(0, AUD)
from dsp import SR, ns, dbg, rng, lp, hp, bp, pan, st, place, widen, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, fades, colored, momentary_max
import instruments as I
import sfx_gen as G

FPS, FR = 30, 1892   # v8: +1 s at the end for the penny
DUR = FR / FPS
N = ns(DUR)
fr = lambda f: f / FPS
words = json.load(open(os.path.join(HERE, "words.json")))
v, sr = read_wav(os.path.join(HERE, "voice.wav"))
if sr != SR:
    import scipy.signal as ss; v = ss.resample_poly(v, SR, sr, axis=-1)
voice = np.zeros((2, N)); vv = st(v.mean(0)); voice[:, : min(N, vv.shape[1])] = vv[:, :N]

# ------------------------------------------------------------------ helpers
def add(*xs):
    """sum signals of different length (zero-padded)"""
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def bell(f0, dur=4.0, vel=1.0, r=None):
    """church-bell partials (hum, prime, tierce, quint, nominal...) with long decays"""
    t = np.arange(ns(dur)) / SR; x = np.zeros_like(t)
    for ratio, amp, tau in [(0.5, 0.55, 3.2), (1.0, 0.8, 2.2), (1.19, 0.5, 1.6), (1.5, 0.35, 1.3), (2.0, 0.6, 1.1), (2.5, 0.25, 0.7), (3.0, 0.2, 0.5), (4.07, 0.12, 0.3)]:
        x += amp * np.sin(2 * np.pi * f0 * ratio * t + ratio) * np.exp(-t / tau)
    x *= np.minimum(1, t / 0.004) * vel
    return fades(x * 0.4, 0.001, 0.3)
def tick(r, f0=2600, dur=0.05, g=1.0):
    return hp(G.clink(r, f0=f0, dur=dur, bright=1.2), 900) * g
def pop_boom(r):
    t = np.arange(ns(1.6)) / SR; b = np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 20)) * t) * np.exp(-t * 3.5)
    n = lp(colored(len(t), r, 0.5), 3000) * np.exp(-t * 9) * 0.8
    crack = np.zeros_like(t);
    for k in range(40): i = int((0.25 + r.random() * 1.1) * SR); crack[i:i + 60] += r.uniform(-1, 1) * np.exp(-np.arange(min(60, len(t) - i)) / 8)
    return fades(b + n + 0.5 * crack, 0.001, 0.2)

# ------------------------------------------------------------------ music
BPM = 120; Q = 60 / BPM
m2f = I.m2f
mus = {k: np.zeros((2, N)) for k in ["pluck", "lead", "bass", "perc", "pad", "box"]}
R = rng(7)
# C major clockwork theme (bar, beat, len, midi) - tick-tock bounce
THEME = [(0, 0, .5, 72), (0, .5, .5, 76), (0, 1, .5, 79), (0, 1.5, .5, 76), (0, 2, 1, 77), (0, 3, .5, 74), (0, 3.5, .5, 71),
         (1, 0, .5, 72), (1, .5, .5, 74), (1, 1, 1, 76), (1, 2, .5, 74), (1, 2.5, .5, 72), (1, 3, 1, 67),
         (2, 0, .5, 69), (2, .5, .5, 72), (2, 1, .5, 77), (2, 1.5, .5, 76), (2, 2, 1, 74), (2, 3, .5, 76), (2, 3.5, .5, 77),
         (3, 0, 1, 79), (3, 1, .5, 77), (3, 1.5, .5, 74), (3, 2, 2, 72)]
CHORDS = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]      # C  Am  F  G
def section_theme(t0, t1, lead="pluck", vel=0.6, bass=True, oct=0, ticks=True):
    bar = 4 * Q; b = 0; t = t0
    while t < t1 - 0.1:
        ch = CHORDS[b % 4]
        for k in range(4):
            tk = t + k * Q
            if tk >= t1: break
            if bass: place(mus["bass"], pan(I.pluck(m2f(ch[0] - 12 + (7 if k % 2 else 0)), 0.8, R, dur=0.5, bright=0.3), -0.1), tk)
            if tk + Q / 2 < t1: place(mus["pluck"], pan(sum(I.pluck(m2f(n + 12), 0.32, R, dur=0.3, bright=0.7) for n in ch), 0.25), tk + Q / 2)
            if ticks: place(mus["perc"], pan(tick(R, 3000 if k % 2 else 2200, 0.04), 0.3 * (-1) ** k), tk)
        for (bb, beat, ln, m) in THEME:
            if bb == b % 4:
                tn = t + beat * Q
                if tn < t1 - 0.05:
                    x = I.pluck(m2f(m + oct), vel, R, dur=max(0.35, ln * Q * 1.4), bright=0.8) if lead == "pluck" else I.glock(m2f(m + 12 + oct), vel * 0.8, R, dur=1.0)
                    place(mus["lead"], pan(x, -0.15), tn)
        t += bar; b += 1
# Westminster-style quarter chime opening (public-domain 1793 chime): E G# F# B / E F# G# E on glock + vibes
CHIME = [64, 68, 66, 59, 64, 66, 68, 64]
def chime(t0, vel=0.7, step=0.42):
    for k, m in enumerate(CHIME): place(mus["box"], pan(I.glock(m2f(m + 12), vel, R, dur=2.0), 0.15 * (-1) ** k), t0 + k * step); place(mus["box"], pan(0.5 * I.vibes(m2f(m), vel * 0.6, R), 0.15 * (-1) ** k), t0 + k * step)

chime(0.0, 0.55)                                     # hook over the river
section_theme(fr(66), fr(972), vel=0.58)             # clock room (story)
section_theme(fr(980), fr(1140), lead="glock", vel=0.5, bass=True, ticks=False)   # dusk, starlings
for i, (t0, ch) in enumerate([(1143, [52, 59, 64, 67]), (1200, [48, 55, 60, 64])]):   # snow night: pad + music box
    d = fr(60); place(mus["pad"], I.pad([m2f(n) for n in ch], d, 0.6, R, att=0.5, rel=0.6), fr(t0))
    for k in range(10): place(mus["box"], pan(I.musicbox(m2f(ch[k % 4] + 24), 0.45, R), 0.3 * np.sin(k)), fr(t0) + k * d / 10)
for i, (t0, ch) in enumerate([(1262, [45, 52, 57, 60]), (1316, [41, 48, 53, 57])]):    # "Wait...": mystery vibes
    d = fr(54); place(mus["pad"], I.pad([m2f(n) for n in ch], d, 0.55, R, att=0.4, rel=0.5), fr(t0))
    for k in range(5): place(mus["lead"], pan(I.vibes(m2f(ch[k % 4] + 12), 0.42, R), 0.2 * (-1) ** k), fr(t0) + k * d / 5)
arp = [72, 76, 79, 84, 79, 76]                        # playground: music-box waltz arpeggio
for k in range(int(fr(100) / 0.2)): place(mus["box"], pan(I.musicbox(m2f(arp[k % 6] + 12), 0.5, R), 0.3 * np.sin(k)), fr(1368) + k * 0.2)
# explanation: pluck ostinato on the pendulum beat, speeds up on "swings quicker" (1600)
t = fr(1470); k = 0
while t < fr(1690):
    f = t * FPS; per = 0.5 if f < 1590 else max(0.38, 0.5 - 0.12 * min(1, (f - 1590) / 30))
    place(mus["pluck"], pan(I.pluck(m2f([60, 67, 64, 67][k % 4] + 12), 0.45, R, dur=0.3, bright=0.6), 0.2 * (-1) ** k), t)
    place(mus["perc"], pan(tick(R, 2600 if k % 2 else 1800, 0.05), 0.4 * (-1) ** k), t); t += per; k += 1
place(mus["pad"], I.pad([m2f(n) for n in [48, 55, 60, 64]], fr(220), 0.4, R, att=0.8, rel=0.8), fr(1470))
section_theme(fr(1692), fr(1838), vel=0.6)           # dawn: theme back
for n in [48, 55, 60, 64, 67]: place(mus["lead"], pan(I.pluck(m2f(n), 0.9, R, dur=1.8, bright=0.8), 0), fr(1840))
place(mus["perc"], st(I.timpani(m2f(36), 0.9, R)), fr(1840))

LEVEL = {"pluck": -7, "lead": -3, "bass": -6, "perc": -8, "pad": -8, "box": -5}
music = np.zeros((2, N))
for k, x in mus.items():
    L = integrated(x)
    if np.isfinite(L): music += x * dbg(-24 + LEVEL[k] - L)
music = music + 0.5 * convolve_st(music.mean(0), make_ir(1.2, 3, pre=0.015))[:, :N]

# ------------------------------------------------------------------ SFX (picture events)
sfx = np.zeros((2, N)); r = rng(11)
def ev(x, f, g=0.0, p=0.0):
    x = np.asarray(x); x = pan(x, p) if x.ndim == 1 else x
    place(sfx, x * dbg(g), fr(f))
for f, g in [(8, -14), (62, -14), (146, -9), (176, -8), (204, -6), (262, -5), (314, -6), (462, -6), (505, -6), (650, -6), (702, -4), (790, -7), (880, -7), (1100, -6), (1206, -3), (1400, -3), (1712, -6), (1764, -6), (1836, -5)]:
    ev(widen(G.whoosh(0.9, r, peak=0.18, tail=0.3), r), f - 3, g)
nrm = lambda x: x / (np.max(np.abs(x)) + 1e-9)
for s, d0, sp in [(80, 46, 18), (1260, 1243, 9), (1468, 1451, 9)]:   # ENTER (v5): the whole clock front swings open like a watch lid, room inside, dive in
    ev(G.latch(r), d0 - 1, -6, 0.1); ev(nrm(G.hinge(r, 0.3 + 0.02 * sp)), d0, -10, -0.2)
    ev(G.tok(r, 1.5), d0 + sp * 0.5, -6, -0.3)       # lid hits its stop (spring bounce)
    for k in range(8): ev(G.clink(r, f0=900 + 400 * (k % 3), dur=0.2, bright=0.5), d0 + 3 + k * 2.4, -16, r.uniform(-0.4, 0.4))   # gears behind
    ev(widen(G.whoosh(0.7, r, peak=0.6, f_lo=500, f_hi=4000, tail=0.15), r), s - 18, -3)
    ev(st(nrm(G.swell(0.6, r, 300, 5000))), s - 16, -10)
    ev(st(lp(I.timpani(m2f(31), 0.7, r, dur=0.6), 300)), d0 + sp * 0.35, -9)   # v5: the big stone lid hits its stop (no flash sparkle any more)
for s in [978, 1366, 1786]:                          # v8 EXIT: camera backs out through the open lid, the lid swings shut
    ev(widen(G.whoosh(0.7, r, peak=0.4, f_lo=300, f_hi=2600, tail=0.25), r), s - 4, -6)
    ev(nrm(G.hinge(r, 0.45)), s + 8, -11, -0.2)
    ev(st(lp(I.timpani(m2f(31), 0.7, r, dur=0.6), 300)), s + 32, -9)   # stone lid shuts
    ev(G.latch(r), s + 33, -6, 0.1); ev(G.tok(r, 1.5), s + 32, -7, -0.2)
# POP-UP book: the board builds itself (intro) and the playground pops up
for k in range(7): ev(G.popup(r, 0.9 + 0.12 * k), 1376 + 3 * k, -7, 0.3 * np.sin(k))        # playground
# game pieces: every hop lands with a wooden 'tok' (Tom: phase t*8 + seed 61), action changes = small tok, shocks = boing
def hops(a, b, seed=61, rate=8.0, g=-11, size=1.0, p=0.0):
    t0, t1 = a / FPS, b / FPS; k = int(np.ceil((rate * t0 + seed) / np.pi))
    while (k * np.pi - seed) / rate < t1: ev(G.tok(r, size), (k * np.pi - seed) / rate * FPS, g, p); k += 1
for a, b in [(182, 242), (242, 268), (586, 612), (656, 698)]: hops(a, b)
for f in [389, 440, 505, 586, 616, 700, 733, 836, 864, 898, 932, 1700, 1744]: ev(G.tok(r, 0.7), f, -15, 0.15)
for f in [309, 765]: ev(G.boing(r, 200 if f == 309 else 240), f, -9); ev(G.tok(r, 1.1), f + 11, -10)
for f0, sd in [(1766, 61), (1770, 62)]:              # end cheer jumps: land when sin((t-st)*9+sd) crosses to negative
    k = int(np.ceil((sd - np.pi) / (2 * np.pi)))
    while True:
        tl = ((2 * k + 1) * np.pi - sd) / 9 + f0 / FPS
        if tl > DUR: break
        if tl > f0 / FPS: ev(G.tok(r, 0.9), tl * FPS, -12, 0.2 if sd == 62 else -0.2)
        k += 1
ev(st(G.hurrah(r, 300, 1.25, kid=True)), 1392, -15)    # kids on the swings
# ending: the real penny drops onto the table next to the model (falls 1822, lands 1836, bounces, wobbles flat)
ev(widen(G.whoosh(0.5, r, peak=0.8, f_lo=800, f_hi=5000, tail=0.1), r), 1828, -8)
# v6 (user: "der Coin-Sound soll nach einem Coin klingen"): a REAL recording, CC0 - "Coin dropped on table 4" (Freesound
# 510731, via Openverse): hit, two bounces, rattle; + the wobble-out of "Coin Spin - 6" (Freesound 485743, CC0).
def smp(name, a=0.0, b=None, fin=0.003, fout=0.05):
    x, sr_ = read_wav(os.path.join(HERE, "sfx_dl", name)); x = x.mean(0) if x.ndim > 1 else x
    if sr_ != SR: import scipy.signal as ss; x = ss.resample_poly(x, SR, sr_)
    x = x[int(a * SR): int(b * SR) if b else None]; return fades(x / (np.max(np.abs(x)) + 1e-9), fin, fout)
place(sfx, pan(smp("coin_table4.wav", 0.45) * dbg(-1), 0.25), fr(1840) - 0.10)    # loudest hit (0.55 s in the file) = landing frame
place(sfx, pan(smp("coin_spin6.wav", 1.2, 3.6, 0.08, 0.8) * dbg(-15), 0.25), fr(1850))
ev(G.coin_wobble(r, 0.55, 2400), 1853, -9)
# clock room tick-tock (pendulum beat every 2 s, heavier clunk) while inside
inside = [(66, 978), (1260, 1366), (1468, 1786)]
for a, b in inside:
    tt_ = fr(a) - (fr(a) % 2.0) + 2.0
    while tt_ < fr(b): ev(add(lp(G.hammer_hit(r, 0.35), 1800), 0.5 * tick(r, 1500, 0.08)), tt_ * FPS, -14, -0.2); tt_ += 2.0
for k in range(int((568 - 505) / 15)): ev(add(tick(r, 2200, 0.08, 1.4), lp(G.hammer_hit(r, 0.3), 1500)), 510 + k * 15, -6)   # escapement close-up: loud ticks
# Tom on the iron spiral stair + walking
# (Tom's steps are game-piece hops now: see hops() above)
ev(G.clink(r, f0=3400, dur=0.12), 268, -10)          # pocket watch click
ev(G.oof(r, "oof"), 337, -6)                         # gasp
for k in range(14): ev(G.clink(r, f0=700 + 500 * r.random(), dur=0.25, bright=0.4), 400 + k * 5, -18, r.uniform(-0.5, 0.5))   # gears turning (crane)
ev(I.glock(m2f(88), 0.8, r, dur=1.5), 458, -8)       # "1859" ding
ev(st(I.timpani(m2f(31), 1.0, r, dur=2.0)), 650, -4) # "300 kilos" thud
ev(G.creak(0.4, r, rate0=180, rate1=260, scale=0.7), 700, -12)   # tin lid
ev(G.clink(r, f0=2400, dur=0.25, bright=0.9), 738, -8)           # coin picked up
ev(I.glock(m2f(96), 0.8, r, dur=1.2), 748, -9)       # coin glint
# starlings: wing flutter + chirps, hand creak under the weight
ev(st(G.bird_chirps(fr(110), r, 3.0, kind="sparrow")), 1030, -8)
for k in range(30): ev(bp(colored(ns(0.12), r, 0.5), 600, 3000) * np.hanning(ns(0.12)), 1035 + k * 1.3, -20, r.uniform(-0.6, 0.6))
ev(st(G.creak(fr(45), r, rate0=60, rate1=90, scale=1.6)), 1060, -8)
# New Year: crowd murmur, fireworks booms + crackle, cheer, confused "huh"
ev(st(G.babble(fr(70), r, 170, 1.0)), 1184, -16)
for f in [1189, 1195, 1203, 1212, 1222]: ev(widen(pop_boom(r), r), f, -4)
ev(st(G.hurrah(r, 200, 1.0)), 1192, -9)
ev(G.whoa(r), 1236, -10)
# playground swing squeaks (long chain T 3.5 s, short T 2.4 s)
for T, g, p in [(3.5, -10, 0.3), (2.4, -12, -0.3)]:
    t_ = fr(1368); k = 0
    while t_ < fr(1466): ev(G.swing_squeak(r, 0.8, fwd=k % 2 == 0), t_ * FPS, g, p); t_ += T / 2; k += 1
# explanation: penny drops on the tray, "+0.4 s" dings
ev(G.clink(r, f0=2100, dur=0.3, bright=0.9), 1490, -6)
for i, f in enumerate([1640, 1654, 1668]): ev(I.glock(m2f(84 + 4 * i), 0.7, r, dur=1.2), f, -10)
for k in range(4): ev(G.clink(r, f0=2000 + 300 * k, dur=0.2, bright=0.8), 1712 + k * 6, -10, 0.2)   # pennies lifted off
ev(I.glock(m2f(91), 0.8, r, dur=1.4), 1764, -8); ev(st(G.hurrah(r, 230, 1.05)), 1770, -12)
ev(st(bell(m2f(40), 4.0, 1.0, r)), 1840, -2)          # the big bell on the last word
# ambience: breeze + city murmur outside (sparrows by day), wind in the room, snow wind at night
amb = np.zeros((2, N))
place(amb, G.breeze(DUR, r, 0.7), 0)
for a, b in [(0, 66), (978, 1143), (1786, 1892)]: place(amb, pan(G.bird_chirps(fr(b - a), r, 0.4), 0.4) * 0.6, fr(a))
place(amb, widen(G.crickets(fr(100), r), r) * 1.0, fr(1366))
ambL = integrated(amb); amb *= dbg(-36 - ambL)
sL = momentary_max(sfx); sfx *= dbg(-15 - sL)   # v4: SFX +2 dB (user: "mehr und bessere Soundeffekte")
sfx += amb

# ------------------------------------------------------------------ v6 PRE-ROLL (2 s before the voice)
PRE = 3; NP = ns(PRE / FPS); frp = lambda f: (-3 + (f + 50) * 0.42 + PRE) / FPS   # v8: voice starts at once, board pops compressed under it (story PT())            # f in voice time (negative = pre-roll)
pre_s = np.zeros((2, NP + ns(1.5))); pre_m = np.zeros((2, NP + ns(1.5)))
def evp(x, f, g=0.0, p=0.0):
    x = np.asarray(x); x = pan(x, p) if x.ndim == 1 else x; place(pre_s, x * dbg(g - 4), frp(f))
evp(G.popup(r, 0.7), -50, -13, -0.3)                                      # parliament
for k in range(7): evp(G.popup(r, 1.3 + 0.1 * k), -40 + k * 1.6, -19, r.uniform(-0.6, 0.6))   # trees
evp(G.popup(r, 0.6), -33, -14, 0.3)                                       # bridge
for k in range(9): evp(G.popup(r, 1.1 + 0.08 * k), -44 + k * 3.5, -22, r.uniform(-0.7, 0.7))   # house wave
for k in range(2): evp(G.popup(r, 1.6), -24 + 3 * k, -18, 0.4)          # buses
for k, m in enumerate([72, 76, 79, 84, 79, 76, 77, 74]):                 # music box hums the theme while the board builds
    place(pre_m, pan(I.glock(m2f(m + 12), 0.35, R, dur=1.6), 0.2 * (-1) ** k), frp(-58 + k * 7))
def prep(main, pre):
    o = np.zeros((2, NP + main.shape[1])); o[:, NP:] += main; o[:, :pre.shape[1]] += pre[:, :o.shape[1]]; return o
voice = prep(voice, np.zeros((2, 1))); music = prep(music, pre_m); sfx = prep(sfx, pre_s)
# v7 (user): background music = the user's own track "Simple Pleasantries" (C:/KojiFleeex/Musik), replaces the synth score
_m, _sr = read_wav(os.path.join(HERE, "sfx_dl", "music_simple_pleasantries.wav"))
_m = _m if _m.ndim == 2 else np.stack([_m, _m]); _m = _m[:, :voice.shape[1]]
music = np.zeros_like(voice); music[:, :_m.shape[1]] = _m; music = fades(music, 0.8, 2.5)
N = voice.shape[1]; words = [{**w, "s": w["s"] + PRE / FPS, "e": w["e"] + PRE / FPS} for w in words]

# ------------------------------------------------------------------ duck music under words, mix, master
duck = np.ones(N)
for w in words:
    a, b = ns(w["s"] - 0.05), ns(w["e"] + 0.12); duck[max(0, a):min(N, b)] = dbg(-3)
k = ns(0.12); duck = np.convolve(duck, np.ones(k) / k, mode="same")
vL = integrated(voice); mL = integrated(music)
music *= dbg(vL - 16.0 - mL) * duck[None, :]   # v8b (user): music quieter again (-8 -> -12 -> -16)
mix = voice + music + sfx
g = dbg(-15.0 - integrated(mix)); mix *= g
peak = np.max(np.abs(mix), 0); lim = np.minimum(1, dbg(-2.0) / np.maximum(peak, 1e-9))
from scipy.ndimage import minimum_filter1d, uniform_filter1d
w_ = ns(0.004); lim = uniform_filter1d(minimum_filter1d(lim, w_ * 2), w_); mix *= lim[None, :]
mix = fades(mix, 0.002, 0.05)
write_wav(os.path.join(HERE, "mix.wav"), mix)
write_wav(os.path.join(HERE, "stem_music.wav"), music * g); write_wav(os.path.join(HERE, "stem_sfx.wav"), sfx * g)
print("mix", round(integrated(mix), 2), "LUFS  TP", round(true_peak(mix), 2), "dBTP  voice", round(integrated(voice * g), 1), "music", round(integrated(music * g), 1), "sfx", round(integrated(sfx * g), 1))
