# Sound for "The Tower That War Saved": original score (pizzicato/mandolin Tuscan comedy theme, war drums,
# music-box time-lapse, night vibes, hopeful outro) + synthesized SFX on the picture's frames + the voice.
# Mix rule (user): music +3 dB, SFX -6 dB, voice unchanged vs. the old standard -> bed ~ -10 LU under the voice,
# SFX events ~ -12 LU, music ducked 3 dB under words. Master -15 LUFS, true peak <= -1.2 dBTP, 48 kHz stereo 24-bit.
import os, sys, json
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
AUD = os.path.join(HERE, "..", "..", ".claude", "skills", "cartoon-3d-short", "templates", "audio")
sys.path.insert(0, AUD)
from dsp import SR, ns, dbg, rng, lp, hp, bp, pan, st, place, widen, make_ir, convolve_st, integrated, true_peak, read_wav, write_wav, fades, colored, smooth_noise, momentary_max
import instruments as I
import sfx_gen as G

FPS, FR = 30, 2000
DUR = FR / FPS
N = ns(DUR)
fr = lambda f: f / FPS
words = json.load(open(os.path.join(HERE, "words.json")))

# ------------------------------------------------------------------ voice
v, sr = read_wav(os.path.join(HERE, "voice.wav")); assert sr == SR
voice = np.zeros((2, N)); vv = st(v.mean(0)); voice[:, : min(N, vv.shape[1])] = vv[:, :N]

# ------------------------------------------------------------------ music
BPM = 112; Q = 60 / BPM
m2f = I.m2f
mus = {k: np.zeros((2, N)) for k in ["pluck", "lead", "bass", "perc", "pad", "box"]}
R = rng(7)
# F major theme (bar, beat, len, midi) - light, bouncy, Tuscan-ish
THEME = [(0, 0, .5, 72), (0, .5, .5, 74), (0, 1, 1, 77), (0, 2, .5, 76), (0, 2.5, .5, 74), (0, 3, 1, 72),
         (1, 0, .5, 70), (1, .5, .5, 72), (1, 1, 1, 74), (1, 2, 1, 69), (1, 3, 1, 72),
         (2, 0, .5, 72), (2, .5, .5, 74), (2, 1, 1, 77), (2, 2, .5, 79), (2, 2.5, .5, 81), (2, 3, 1, 79),
         (3, 0, 1, 77), (3, 1, .5, 76), (3, 1.5, .5, 74), (3, 2, 2, 72)]
CHORDS = [[53, 57, 60], [46, 50, 53], [48, 52, 55], [53, 57, 60]]      # F  Bb  C  F
def section_theme(t0, t1, lead_inst="pluck", vel=0.6, bass=True, oct=0):
    bar = 4 * Q; b = 0; t = t0
    while t < t1 - 0.1:
        ch = CHORDS[b % 4]
        if bass:
            for k in range(4):
                tk = t + k * Q
                if tk < t1: place(mus["bass"], pan(I.pluck(m2f(ch[0] - 12 + (7 if k % 2 else 0)), 0.8, R, dur=0.6, bright=0.3), -0.1), tk)
                if tk + Q / 2 < t1: place(mus["pluck"], pan(sum(I.pluck(m2f(n), 0.35, R, dur=0.35, bright=0.7) for n in ch), 0.25), tk + Q / 2)
        for (bb, beat, ln, m) in THEME:
            if bb == b % 4:
                tn = t + beat * Q
                if tn < t1 - 0.05:
                    x = I.pluck(m2f(m + oct), vel, R, dur=max(0.4, ln * Q * 1.6), bright=0.8) if lead_inst == "pluck" else I.glock(m2f(m + 12 + oct), vel * 0.8, R, dur=1.2)
                    if lead_inst == "pluck":   # mandolin tremolo on long notes
                        if ln >= 1: x = sum(I.pluck(m2f(m + oct), vel * 0.55, R, dur=0.3, bright=0.9) * 1.0 for _ in [0]);
                    place(mus["lead"], pan(x, -0.15), tn)
                    if ln >= 1 and lead_inst == "pluck":
                        for k in range(1, int(ln * Q / 0.07)):
                            place(mus["lead"], pan(I.pluck(m2f(m + oct), vel * 0.35, R, dur=0.2, bright=0.9), -0.15), tn + k * 0.07)
        t += bar; b += 1

# A: hook + story (0 - 686)
section_theme(0.0, fr(684))
# war: drums + brass stabs (686 - 790)
for k in range(int((fr(790) - fr(686)) / (Q / 2))):
    tk = fr(686) + k * Q / 2; place(mus["perc"], pan(I.snare(0.55 + 0.25 * (k % 2 == 0), R), 0.1), tk)
for k, tk in enumerate([fr(686), fr(733), fr(745), fr(779)]):
    place(mus["perc"], st(I.timpani(m2f(41), 0.9, R)), tk)
    for n in [53, 57, 60]: place(mus["lead"], pan(I.brass(m2f(n), 0.35, 0.7, R, kind="horn"), 0.0), tk)
place(mus["perc"], st(I.cymbal(0.6, R)), fr(745))
# time-lapse: fast music-box arpeggio (790 - 860)
arp = [65, 69, 72, 77, 72, 69]
for k in range(int(fr(70) / 0.09)):
    place(mus["box"], pan(I.musicbox(m2f(arp[k % 6] + 12), 0.5, R), 0.3 * np.sin(k)), fr(790) + k * 0.09)
# B: grandkids, farmer, construction, banana (860 - 1286)
section_theme(fr(862), fr(1284), vel=0.62)
place(mus["box"], pan(I.glock(m2f(84), 0.9, R), 0), fr(1234)); place(mus["box"], pan(I.glock(m2f(89), 0.9, R), 0), fr(1240))
# dusk + night: mysterious vibes over a pad (1286 - 1640)
for i, (t0, ch) in enumerate([(1286, [53, 60, 65, 69]), (1358, [50, 57, 62, 65]), (1430, [46, 53, 58, 62]), (1500, [48, 55, 60, 64]), (1570, [53, 57, 60, 65])]):
    d = fr(72); place(mus["pad"], I.pad([m2f(n) for n in ch], d, 0.6, R, att=0.4, rel=0.6), fr(t0))
    for k in range(6): place(mus["lead"], pan(I.vibes(m2f(ch[k % 4] + 12), 0.45, R), 0.2 * (-1) ** k), fr(t0) + k * d / 6)
# C: 1990s engineers - lighter pluck groove (1640 - 1895)
section_theme(fr(1640), fr(1893), vel=0.55, oct=0)
# end: tutti hit on the last word, glock sparkle
for n in [53, 57, 60, 65]: place(mus["lead"], pan(I.brass(m2f(n), 0.6, 0.8, R, kind="horn"), 0), fr(1897))
section_theme(fr(1897), fr(1976), vel=0.6)
for n in [41, 53, 57, 60, 65, 69]: place(mus["lead"], pan(I.pluck(m2f(n), 0.9, R, dur=1.6, bright=0.8), 0), fr(1979))
place(mus["perc"], st(I.timpani(m2f(41), 1.0, R)), fr(1979)); place(mus["box"], pan(I.glock(m2f(89), 0.8, R), 0), fr(1980))

LEVEL = {"pluck": -7, "lead": -3, "bass": -6, "perc": -6, "pad": -8, "box": -7}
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
# camera whooshes on every burst move
for f, g in [(70, -4), (104, -6), (150, -2), (160, -3), (266, -4), (376, -3), (498, -5), (530, -4), (626, -8), (690, -2), (790, -5), (858, -5), (880, -6), (996, -6), (1068, -5), (1090, -4), (1190, -6), (1262, -4), (1356, -4), (1398, -5), (1424, -7), (1536, -5), (1640, -4), (1712, -3), (1790, -4), (1895, -5), (1942, -4)]:
    ev(widen(G.whoosh(0.9, r, peak=0.18, tail=0.3), r), f - 3, g)
# tools dropping: hammer clinks / stone thuds
for i, f in enumerate([96, 99, 102]):
    ev(G.clink(r, f0=2400 + 300 * i, dur=0.2) if i % 2 else lp(G.hammer_hit(r, 0.7), 900), f + 10, -6, -0.3 + 0.3 * i)
# swords drawn (shing)
for f in [128, 131, 745, 748]:
    ev(hp(G.clink(r, f0=3200, dur=0.5, bright=1.6), 1500), f, -8, 0.2)
# running footsteps (war) - boots on grass
for k in range(int((790 - 692) / 3.5)):
    ev(lp(G.boot(r, 0.5), 2500), 692 + k * 3.5 + r.uniform(-0.6, 0.6), -14, r.uniform(-0.4, 0.4))
# war horn (brass, low) on "war"
ev(I.brass(m2f(46), 1.2, 0.8, r, kind="tuba") + I.brass(m2f(53), 1.2, 0.6, r, kind="horn"), 714, -6)
# stone placing (Bruno, scaffold)
for f in [312, 346]: ev(lp(G.hammer_hit(r, 0.6), 1200), f, -10)
# tower creaks: lean grows (512-585), lean 1990 (1655-1705), straightening (1800-1882)
for a, b, g in [(512, 590, -6), (1655, 1708, -8), (1800, 1884, -9)]:
    ev(st(G.creak(fr(b - a), r, rate0=70, rate1=110, scale=1.4)), a, g)
# tick-tock time-lapse
for k in range(int(70 / 4)): ev(hp(G.clink(r, f0=5200, dur=0.05), 3000), 792 + k * 4, -20, 0.5 * (-1) ** k)
# cart wheels while the kids walk in
ev(st(lp(G.rattle(fr(83), r, density=14), 1800)), 862, -18)
# construction: hammer taps as the floors rise
for k in range(24): ev(G.hammer_hit(r, 0.4 + 0.2 * (k % 3 == 0)), 1086 + k * 4.2 + r.uniform(-1, 1), -16, r.uniform(-0.5, 0.5))
# banana boing
t = np.arange(ns(0.6)) / SR; boing = np.sin(2 * np.pi * (220 + 160 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 4)) * t) * np.exp(-t * 5)
ev(fades(boing * 0.6), 1232, -6)
# sponge: step + squelch + drips
ev(lp(G.boot(r, 0.6), 1500), 1440, -10)
ev(st(G.bubbles(1.6, r, rate=40, f_lo=200, f_hi=1200)), 1462, -6)
for k in range(10): ev(G.clink(r, f0=1600 + 600 * r.random(), dur=0.12, bright=0.6), 1470 + k * 4.5, -16, r.uniform(-0.5, 0.5))
# clay draining drips in the pit
for k in range(14): ev(bp(G.clink(r, f0=1300 + 500 * r.random(), dur=0.18, bright=0.5), 600, 4000), 1545 + k * 6.5, -14, r.uniform(-0.3, 0.3))
# drill rumble (1736 - 1885) + soil trickle
tt_ = np.arange(ns(fr(150))) / SR
drill = (lp(colored(len(tt_), r, 1.0), 400) * 0.6 + 0.4 * np.sin(2 * np.pi * 52 * tt_) * (1 + 0.2 * np.sin(2 * np.pi * 9 * tt_))) * np.minimum(1, tt_ / 0.4)
ev(st(fades(drill, 0.2, 0.6)), 1736, -14)
# cheer + final drill-hole cheer
ev(st(G.hurrah(r, 190, 1.0)), 1886, -10); ev(st(G.hurrah(r, 210, 1.05)), 1968, -10)
# ambience beds: birds + breeze by day, crickets by night, wind high up
amb = np.zeros((2, N))
place(amb, G.breeze(DUR, r, 0.7), 0)
for a, b in [(0, 1356), (1640, 2000)]: place(amb, pan(G.bird_chirps(fr(b - a), r, 0.35), 0.4) * 0.6, fr(a))
place(amb, widen(G.crickets(fr(282), r), r) * 1.2, fr(1358))
ambL = integrated(amb); amb *= dbg(-36 - ambL)
sL = momentary_max(sfx); sfx *= dbg(-17 - sL)
sfx += amb

# ------------------------------------------------------------------ duck music under words, mix, master
duck = np.ones(N)
for w in words:
    a, b = ns(w["s"] - 0.05), ns(w["e"] + 0.12); duck[max(0, a):min(N, b)] = dbg(-3)
k = ns(0.12); duck = np.convolve(duck, np.ones(k) / k, mode="same")
vL = integrated(voice); mL = integrated(music)
music *= dbg(vL - 7.0 - mL) * duck[None, :]
mix = voice + music + sfx
g = dbg(-15.0 - integrated(mix)); mix *= g
# simple look-ahead limiter
peak = np.max(np.abs(mix), 0); lim = np.minimum(1, dbg(-1.4) / np.maximum(peak, 1e-9))
w_ = ns(0.004); lim = -np.convolve(-lim, np.ones(1), "same")
from scipy.ndimage import minimum_filter1d, uniform_filter1d
lim = uniform_filter1d(minimum_filter1d(lim, w_ * 2), w_); mix *= lim[None, :]
mix = fades(mix, 0.002, 0.05)
write_wav(os.path.join(HERE, "mix.wav"), mix)
write_wav(os.path.join(HERE, "stem_music.wav"), music * g); write_wav(os.path.join(HERE, "stem_sfx.wav"), sfx * g)
print("mix", round(integrated(mix), 2), "LUFS  TP", round(true_peak(mix), 2), "dBTP  voice", round(integrated(voice * g), 1), "music", round(integrated(music * g), 1), "sfx", round(integrated(sfx * g), 1))
