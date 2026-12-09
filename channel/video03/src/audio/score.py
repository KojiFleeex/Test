"""score.py -- original underscore for W04 "10x Gravity" (141.4 s, 85 BPM, 48 kHz stereo).

    from score import build_score
    mus = build_score(N)          # (2, N) float, un-normalised, hard stops already applied

Style: cinematic-playful "knowledge comic" underscore. Orchestral pizzicato, string ensemble,
brass, bassoon/clarinet, celesta/glockenspiel, timpani, synth sub + riser. Everything is
synthesised here (no samples): additive pizzicato, polyBLEP-saw strings/brass, modal mallets.

Cue map (seconds, all in CUES / STOPS below, edit there):
  0.00-16.10  Hook: D minor, sub drone + low string swell + bass pulse, dark riser -> "Bad idea" button
 16.10-26.90  Biology: pulse + pizz ostinato, Dm-Bb-Gm-A
 26.90-30.45  Tunnel vision: same material, progressive low-pass (muffled)
 30.45        HARD STOP (blackout), 1.5 s silence
 31.95-39.90  G-LOC / pilots: spiccato ostinato + timpani + brass swell
 39.90-48.30  Lab: curious celesta + pizz, D lydian
 48.60-90.40  Act 2: dry-humorous pizz walking bass + bassoon (3 variations: bedroom / stairs / lunch)
 90.70-112.4  Twist: hopeful C major strings + brass chorale, timpani drive for the rocket sled
112.40-123.80 Time-lapse: light ticking glockenspiel / pizz / woodblock
123.80-130.60 Good news -> jump for joy (D major build), HARD STOP at the bonk 130.60
131.50-134.40 warm string pad
134.40-140.30 riser to the cut, then silence to the end
"""
import numpy as np
from scipy.signal import fftconvolve

from sfx2 import SR, _N, _t, lp, hp, bp, peq, pink, white, brown, adsr, chirp, tv_bandpass

BPM = 85.0
B = 60.0 / BPM            # one beat = 0.70588 s
STOP_BLACKOUT = 30.45
SILENCE_AFTER_BLACKOUT = 1.5
STOP_BONK = 130.60
RESUME_AFTER_BONK = 131.50
CUT_END = 140.30
TUNNEL = (26.90, 30.45)

rng = np.random.default_rng(404)


def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)


NOTE = {n: i for i, n in enumerate(["C", "Cs", "D", "Ds", "E", "F", "Fs", "G", "Gs", "A", "As", "B"])}


def M(s):
    """'D3' / 'Fs4' / 'As2' -> midi"""
    return 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]


# ---------------------------------------------------------------- oscillators
def blep_saw(f, n):
    """band-limited sawtooth (polyBLEP). f: float or array of length n."""
    f = np.broadcast_to(np.asarray(f, float), (n,))
    dt = f / SR
    ph = np.mod(np.cumsum(dt) + rng.uniform(0, 1), 1.0)
    y = 2 * ph - 1
    m = ph < dt
    t = ph[m] / dt[m]; y[m] -= t + t - t * t - 1
    m = ph > 1 - dt
    t = (ph[m] - 1) / dt[m]; y[m] -= t * t + t + t + 1
    return y


def env_ar(n, a, r, hold=None):
    """attack / sustain / release envelope over n samples (raised cosine edges)."""
    t = np.arange(n) / SR; d = n / SR
    a = max(a, .002); r = max(r, .005)
    e = np.ones(n)
    m = t < a; e[m] = .5 - .5 * np.cos(np.pi * t[m] / a)
    m = t > d - r; e[m] *= .5 + .5 * np.cos(np.pi * np.clip((t[m] - (d - r)) / r, 0, 1))
    return e


def vibrato(n, rate=5.3, depth=.0035, delay=.25):
    t = np.arange(n) / SR
    return 1 + depth * np.clip((t - delay) / .4, 0, 1) * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6))


# ---------------------------------------------------------------- instruments (return (2,n))
def pan2(m, p):
    a = (p + 1) * np.pi / 4
    return np.vstack([np.cos(a) * m, np.sin(a) * m]) * np.sqrt(2)


def pizz(m, vel=1.0, dur=None, pan=0.0):
    """string pizzicato: additive partials with stiffness, fast HF decay, pluck thump + body formants."""
    f = mtof(m)
    dur = dur or (1.2 if f < 150 else .8)
    t = _t(dur)
    y = np.zeros(len(t))
    tau0 = .45 * (220 / f) ** .35
    for k in range(1, 24):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk > 12000: break
        a = (1 / k ** 1.15) * (.6 + .4 * np.sin(np.pi * k * .23))   # pluck position comb
        y += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6)) * np.exp(-t * k ** .8 / tau0)
    thump = lp(white(len(t), rng), 900) * np.exp(-t / .006) * .25
    y = y + thump
    y = peq(peq(y, 280, 4, 1.2), 900, 2.5, 1.5)        # wooden body
    y *= np.minimum(1, t / .0015)
    y = lp(y, 4000 + 4000 * vel)
    return pan2(y * vel * .5, pan)


def strings(ms, dur, vel=.6, att=.35, rel=.5, bright=1.0, pan=0.0, trem=0.0, spread=.5):
    """string ensemble chord: 3 detuned blep saws per note, vibrato, body EQ, low-pass."""
    n = _N(dur); L = np.zeros(n); R = np.zeros(n)
    for i, m in enumerate(ms):
        f0 = mtof(m)
        for d, side in ((-.006, -1), (0, 0), (.0065, 1)):
            v = blep_saw(f0 * (1 + d) * vibrato(n), n)
            g = .55 + .45 * (side == 0)
            p = np.clip(pan + spread * side * .6 + (i - len(ms) / 2) * .08, -1, 1)
            a = (p + 1) * np.pi / 4
            L += np.cos(a) * v * g; R += np.sin(a) * v * g
    x = np.vstack([L, R]) / (len(ms) * 2.2)
    fc = 2200 + 4000 * bright * vel
    x = np.vstack([peq(peq(lp(c, fc), 450, 2, .9), 3000, 3, 1.0) for c in x])
    e = env_ar(n, att, rel)
    if trem:
        t = np.arange(n) / SR
        e = e * (1 - trem * .5 * (1 + np.sin(2 * np.pi * 11 * t)))
    return x * e * vel


def brass(ms, dur, vel=.6, att=.08, rel=.3, pan=0.0, bright=1.0):
    """brass section: saw through an envelope-tracking low-pass (brightness follows loudness)."""
    n = _N(dur); out = np.zeros((2, n))
    e = env_ar(n, att, rel)
    for i, m in enumerate(ms):
        f0 = mtof(m)
        sc = 1 - .015 * np.exp(-np.arange(n) / SR / .04)           # little lip scoop
        s = blep_saw(f0 * sc * vibrato(n, 5, .002, .4), n)
        dark = lp(lp(s, 500), 700); brt = lp(lp(s, 1800 * bright * (.6 + .6 * vel)), 2400)
        y = dark * (1 - e * vel) + brt * e * vel
        y = peq(y, 1100, 3, 1.0)
        out += pan2(y, np.clip(pan + (i - len(ms) / 2) * .12, -1, 1))
    return out * e / len(ms) * vel * 1.4


def reed(m, dur, vel=.6, kind="bassoon", pan=0.0, stacc=True):
    """bassoon / clarinet: additive (clarinet = odd partials), nasal formants, staccato envelope."""
    f = mtof(m); n = _N(dur); t = np.arange(n) / SR
    ph = 2 * np.pi * f * np.cumsum(vibrato(n, 5.2, .002, .3)) / SR
    y = np.zeros(n)
    for k in range(1, 30):
        if f * k > 9000: break
        if kind == "clarinet" and k % 2 == 0 and k < 8: continue
        y += np.sin(k * ph) / k ** (1.0 if kind == "bassoon" else 1.25)
    if kind == "bassoon":
        y = peq(peq(y, 500, 7, 2), 1150, 4, 2.5)
    else:
        y = peq(y, 1500, 3, 1.5)
    y = lp(y, 3500)
    breath = bp(white(n, rng), 600, 2500) * .02
    e = env_ar(n, .02, .04 if stacc else .15)
    if stacc: e *= np.exp(-t / (dur * .9))
    return pan2((y + breath) * e * vel * .35, pan)


def mallet(m, vel=.5, kind="glock", pan=0.0, dur=1.6):
    """glockenspiel / celesta: modal bar partials."""
    f = mtof(m); t = _t(dur)
    if kind == "glock":
        parts = [(1, 1, 1.2), (2.76, .35, .3), (5.40, .15, .12), (8.93, .06, .06)]
    else:  # celesta: softer, more fundamental, hammer felt
        parts = [(1, 1, .9), (2.0, .12, .4), (3.0, .05, .2), (4.1, .04, .1)]
    y = sum(a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6)) * np.exp(-t / tau)
            for r, a, tau in parts if f * r < 16000)
    y *= np.minimum(1, t / .0008)
    return pan2(y * vel * .35, pan)


def timpani(m, vel=.7, dur=2.2, roll=0.0):
    f = mtof(m); t = _t(dur)
    parts = [(1, 1, .9), (1.5, .5, .6), (1.98, .35, .45), (2.44, .2, .3), (2.9, .1, .2)]
    y = sum(a * np.sin(2 * np.pi * f * r * t * (1 + .02 * np.exp(-t / .05)) + rng.uniform(0, 6)) * np.exp(-t / tau)
            for r, a, tau in parts)
    y += lp(white(len(t), rng), 1500) * np.exp(-t / .012) * .4
    return pan2(y * vel * .45, -.15)


def woodblock(vel=.4, f=950, pan=.3):
    t = _t(.18)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / .025) + .4 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / .012)
    y += bp(white(len(t), rng), 1500, 5000) * np.exp(-t / .002) * .3
    return pan2(y * vel * .4, pan)


def tick(vel=.3, pan=0.0):
    t = _t(.06)
    y = bp(white(len(t), rng), 3000, 9000) * np.exp(-t / .004)
    y += np.sin(2 * np.pi * 2400 * t) * np.exp(-t / .006) * .4
    return pan2(y * vel * .4, pan)


def shaker(vel=.2, pan=-.3):
    t = _t(.12)
    y = bp(white(len(t), rng), 4000, 11000) * np.sin(np.pi * np.clip(t / .09, 0, 1)) ** 2
    return pan2(y * vel * .3, pan)


def kick(vel=.6):
    t = _t(.5)
    y = np.tanh(2 * chirp(45 + 80 * np.exp(-t / .03)) * np.exp(-t / .18))
    return pan2(y * vel * .5, 0)


def sub_drone(m, dur, vel=.5, att=2.0, rel=1.0):
    n = _N(dur); f = mtof(m); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) + .15 * np.tanh(3 * np.sin(2 * np.pi * f * t))
    y = y * (1 + .12 * np.sin(2 * np.pi * .21 * t))
    return pan2(y * env_ar(n, att, rel) * vel * .25, 0)


def synth_bass(m, dur, vel=.6):
    n = _N(dur); f = mtof(m)
    s = blep_saw(f, n) + .5 * blep_saw(f * 1.004, n)
    t = np.arange(n) / SR
    e = np.exp(-t / .08)
    y = lp(lp(s, 1100), 1400) * e + lp(lp(s, 180), 300) * (1 - e)
    y += .6 * np.sin(2 * np.pi * f * t)
    return pan2(y * env_ar(n, .005, .08) * np.exp(-t / (dur * 1.2)) * vel * .45, 0)


def riser(dur, vel=.6, f0=60, f1=600, cut=True):
    """dark cinematic riser: filtered noise + rising detuned saws + accelerating pulse; dead stop at the end."""
    n = _N(dur); t = np.arange(n) / SR; u = t / dur
    fc = 200 * (7000 / 200) ** (u ** 1.8)
    air = tv_bandpass(pink(n, rng), fc, 1.3)
    f = f0 * (f1 / f0) ** (u ** 1.5)
    tone = blep_saw(f, n) + blep_saw(f * 1.01, n) + .5 * blep_saw(f * .5, n)
    tone = lp(tone, 3000)
    rate = 2 + 14 * u ** 2                                      # pulse accelerates
    pulse = .6 + .4 * np.cos(2 * np.pi * np.cumsum(rate) / SR) ** 2
    x = (air / (np.std(air) + 1e-9) * .5 + tone / 3 * pulse) * u ** 2.0
    if cut:
        x[-_N(.004):] *= np.linspace(1, 0, _N(.004))
    else:
        x *= env_ar(n, .01, .3)
    a = np.vstack([x, np.roll(x, 37)])
    return a * vel * .5


# ---------------------------------------------------------------- sequencing helpers
class Bus:
    def __init__(self, n):
        self.x = np.zeros((2, n)); self.n = n

    def put(self, t, y, g=1.0):
        p = _N(t)
        if p >= self.n: return
        if p < 0: y = y[:, -p:]; p = 0
        k = min(y.shape[1], self.n - p)
        self.x[:, p:p + k] += g * y[:, :k]


def chord_track(bus, t0, chords, beats_each, vel=.5, octs=0, **kw):
    """chords: list of midi lists; each lasts beats_each beats (legato with overlap)."""
    for i, c in enumerate(chords):
        bus.put(t0 + i * beats_each * B, strings([m + 12 * octs for m in c], beats_each * B + .5, vel=vel, **kw))


def ostinato(bus, t0, t1, notes, step, fn, vel=.5, accent=None, **kw):
    """repeat `notes` (midi list, None = rest) every `step` beats from t0 to t1."""
    i = 0; t = t0
    while t < t1 - 1e-6:
        m = notes[i % len(notes)]
        if m is not None:
            v = vel * (accent[i % len(accent)] if accent else 1)
            bus.put(t, fn(m, v, **kw))
        i += 1; t = t0 + i * step * B


# ---------------------------------------------------------------- the cues
Dm = [M("D3"), M("F3"), M("A3")]; Bb = [M("As2"), M("D3"), M("F3")]
Gm = [M("G2"), M("As2"), M("D3")]; A7 = [M("A2"), M("Cs3"), M("E3"), M("G3")]
C = [M("C3"), M("E3"), M("G3")]; G_B = [M("B2"), M("D3"), M("G3")]; Am = [M("A2"), M("C3"), M("E3")]
F = [M("F2"), M("A2"), M("C3")]; G = [M("G2"), M("B2"), M("D3")]
D = [M("D3"), M("Fs3"), M("A3")]; Bm = [M("B2"), M("D3"), M("Fs3")]; Gmaj = [M("G2"), M("B2"), M("D3")]
Aj = [M("A2"), M("Cs3"), M("E3")]


def cue_hook(bus):
    # sub + low cluster swell 0-15.3
    bus.put(0.0, sub_drone(M("D1"), 15.3, .9, att=3.0, rel=.4))
    bus.put(0.3, strings([M("D2"), M("A2"), M("D3")], 15.0, vel=.45, att=4.0, rel=.4, bright=.5))
    bus.put(6.0, strings([M("F3"), M("Gs3")], 9.3, vel=.25, att=3.5, rel=.4, bright=.4, trem=.6))  # uneasy tritone
    # bass pulse (heartbeat-ish: ONE-and) from bar 2
    t = 2 * B
    while t < 14.9:
        bus.put(t, synth_bass(M("D1"), .45, .9)); bus.put(t + .5 * B, synth_bass(M("D1"), .3, .5))
        t += 2 * B
    # playful sparse pizz "comic" figure from "Meet Zed"
    for k, (tt, m) in enumerate([(5.45, "D4"), (5.8, "A3"), (7.0, "F4"), (7.35, "E4"), (9.95, "D4"),
                                 (10.3, "Cs4"), (10.65, "D4"), (12.3, "A4"), (13.1, "G4"), (13.45, "F4"), (13.8, "E4")]):
        bus.put(tt, pizz(M(m), .55, pan=.25 - .1 * (k % 3)))
    for tt in (2 * B * 2, 2 * B * 4, 2 * B * 6, 2 * B * 8, 2 * B * 10):
        if tt < 14.9: bus.put(tt, timpani(M("D2"), .35))
    bus.put(9.0, riser(6.3, .55, 50, 420))                       # dark riser, dead stop at 15.3
    # "Bad idea." button: low brass + pizz + timp
    bus.put(15.36, brass([M("D2"), M("A2"), M("D3")], .55, vel=.8, att=.01, rel=.25))
    bus.put(15.36, pizz(M("D2"), 1.0)); bus.put(15.36, timpani(M("D2"), .8))


def cue_biology(bus, t0=16.10, t1=30.45):
    # pizz ostinato 8ths + strings Dm Bb Gm A, pulse bass
    seq = [Dm, Bb, Gm, A7, Dm, Bb, Gm, A7]
    chord_track(bus, t0, seq, 4, vel=.35, att=.6, rel=.6, bright=.6)
    arp = {0: ["D4", "A3", "F4", "A3"], 1: ["D4", "As3", "F4", "As3"], 2: ["D4", "As3", "G4", "As3"], 3: ["Cs4", "A3", "E4", "A3"]}
    i = 0; t = t0
    while t < t1:
        c = (i // 8) % 4
        bus.put(t, pizz(M(arp[c][i % 4]), .45 if i % 2 else .6, pan=.3))
        i += 1; t = t0 + i * .5 * B
    i = 0; t = t0
    roots = ["D2", "As1", "G1", "A1"]
    while t < t1:
        r = M(roots[(i // 2) % 4])
        bus.put(t, synth_bass(r, .45, .7)); bus.put(t + .5 * B, synth_bass(r, .3, .4))
        i += 1; t = t0 + i * 2 * B
    # tunnel: rising string tremolo
    bus.put(TUNNEL[0], strings([M("A3"), M("D4"), M("F4")], TUNNEL[1] - TUNNEL[0] + .3, vel=.4, att=1.5, rel=.05, trem=.8))
    bus.put(TUNNEL[1] - 2.2, riser(2.2, .35, 80, 500))


def cue_gloc(bus, t0=STOP_BLACKOUT + SILENCE_AFTER_BLACKOUT, t1=39.9):
    # spiccato ostinato (short strings) on D, timpani on bars, brass swell to the lab
    i = 0; t = t0 + .1
    pat = ["D3", "D3", "F3", "D3", "G3", "D3", "F3", "E3"]
    while t < t1 - .2:
        bus.put(t, strings([M(pat[i % 8])], .16, vel=.5 + .15 * (i % 4 == 0), att=.01, rel=.06, bright=.9, spread=.2))
        i += 1; t = t0 + .1 + i * .5 * B
    for k in range(0, 12, 4):
        tt = t0 + .1 + k * B
        if tt < t1: bus.put(tt, timpani(M("D2"), .6))
    bus.put(t0 + .1, sub_drone(M("D1"), t1 - t0, .5, att=1.0, rel=.3))
    bus.put(t1 - 4.0, brass([M("D3"), M("A3"), M("F3")], 4.0, vel=.55, att=3.0, rel=.15))
    bus.put(t1 - 2.0, riser(2.0, .3, 120, 700))


def cue_lab(bus, t0=39.9, t1=48.3):
    # curious: celesta motif (D lydian), pizz bass on 1 & 3, string harmonics pad
    bus.put(t0, strings([M("D4"), M("A4"), M("E5")], t1 - t0, vel=.22, att=1.2, rel=.8, bright=.8))
    motif = ["A4", "Gs4", "A4", "B4", "Cs5", None, "E5", None, "D5", "Cs5", "B4", "Gs4", "A4", None, None, None]
    ostinato(bus, t0, t1 - .3, [M(x) if x else None for x in motif], .5, lambda m, v: mallet(m, v, "celesta", pan=-.25), vel=.55)
    ostinato(bus, t0, t1 - .3, [M("D2"), None, M("A2"), None, M("Gs2"), None, M("A2"), None], 1, lambda m, v: pizz(m, v, pan=.1), vel=.7)
    ostinato(bus, t0 + .25 * B, t1 - .3, [1], 1, lambda m, v: tick(v, pan=.4), vel=.35)
    bus.put(t1 - .05, pizz(M("D3"), .8)); bus.put(t1 - .05, pizz(M("D2"), .8))


def act2_groove(bus, t0, t1, var):
    """dry humour: pizz walking bass (G minor), bassoon staccato motif, woodblock on 2 & 4."""
    walk = ["G2", "As2", "C3", "Cs3", "D3", "C3", "As2", "A2",
            "G2", "D2", "Ds2", "E2", "F2", "Fs2", "G2", "D2"]
    if var == "stairs":  # heavier, plodding half-time with low brass on 1
        ostinato(bus, t0, t1, [M(x) for x in walk[::2]], 2, lambda m, v: pizz(m, v), vel=.95)
        k = 0; t = t0
        while t < t1 - .3:
            bus.put(t, brass([M("G1") if k % 2 == 0 else M("D2")], 1.0 * B, vel=.55, att=.03, rel=.2))
            k += 1; t = t0 + k * 4 * B
    else:
        ostinato(bus, t0, t1, [M(x) for x in walk], 1, lambda m, v: pizz(m, v), vel=.85)
    ostinato(bus, t0 + B, t1, [1], 2, lambda m, v: woodblock(v), vel=.6)
    if var == "lunch":
        ostinato(bus, t0, t1, [1, 1, 1, 1], .5, lambda m, v: shaker(v), vel=.35, accent=[1, .5, .8, .5])
    # reed motif every 2 bars (4 bars phrase)
    phr = {"bedroom": ("bassoon", ["G3", None, "As3", "G3", None, "D3", None, None, "Fs3", "G3", None, None, None, None, None, None]),
           "stairs": ("bassoon", ["D3", None, None, "C3", None, None, "As2", None, "A2", None, "G2", None, None, None, None, None]),
           "lunch": ("clarinet", ["D4", "Ds4", "D4", None, "As3", None, "G4", None, "Fs4", None, "D4", None, "G4", None, None, None])}
    kind, mel = phr[var]
    t = t0 + 4 * B; bar = 0
    while t < t1 - 2:
        if bar % 2 == 0:
            for j, x in enumerate(mel):
                tt = t + j * .5 * B
                if x and tt < t1 - .3:
                    bus.put(tt, reed(M(x), .32 * B * 2, .7, kind, pan=-.3))
        bar += 1; t = t0 + 4 * B + bar * 8 * B
    # light string stabs on chord changes
    stab = [[M("G3"), M("As3"), M("D4")], [M("Ds3"), M("G3"), M("As3")], [M("C3"), M("Ds3"), M("G3")], [M("D3"), M("Fs3"), M("A3")]]
    k = 0; t = t0
    while t < t1 - .3:
        bus.put(t + 1.5 * B, strings(stab[k % 4], .22, vel=.35, att=.01, rel=.08, bright=.8))
        k += 1; t = t0 + k * 4 * B


def cue_act2(bus):
    bus.put(48.6, timpani(M("G2"), .5))
    act2_groove(bus, 48.6, 68.0, "bedroom")
    act2_groove(bus, 68.0, 79.2, "stairs")
    act2_groove(bus, 79.2, 90.4, "lunch")
    bus.put(90.05, pizz(M("G2"), .9)); bus.put(90.05, pizz(M("D3"), .7))   # dry button


def cue_twist(bus, t0=90.7, t1=112.4):
    seq = [C, G_B, Am, F] * 2 + [C, G, Am, F, C, G, F, C]
    chord_track(bus, t0, seq, 2, vel=.4, att=.5, rel=.5, bright=.9, octs=1)
    chord_track(bus, t0, [[c[0] - 12] for c in seq], 2, vel=.45, att=.3, rel=.4, bright=.6)   # celli/basses
    # pizz arpeggio 8ths (major, light)
    i = 0; t = t0
    while t < t1 - 1.2:
        c = seq[int((t - t0) / (2 * B)) % len(seq)]
        m = c[[0, 1, 2, 1][i % 4]] + 12
        bus.put(t, pizz(m, .45, pan=-.3))
        i += 1; t = t0 + i * .5 * B
    # brass chorale from "So humans survive" + rocket sled drive
    bus.put(96.7, brass([M("C3"), M("G3"), M("E4")], 2.8, vel=.45, att=1.0, rel=.6))
    bus.put(99.5, brass([M("F3"), M("C4"), M("A4")], 2.8, vel=.5, att=.8, rel=.6))
    k = 0; t = 99.8
    while t < 107.9:
        bus.put(t, timpani(M("C2") if k % 2 == 0 else M("G2"), .55 + .1 * (k % 4 == 0)))
        bus.put(t + .5 * B, timpani(M("C2"), .3))
        k += 1; t = 99.8 + k * B
    bus.put(102.3, brass([M("G3"), M("D4"), M("B4")], 2.8, vel=.55, att=.6, rel=.6))
    bus.put(105.0, brass([M("C3"), M("G3"), M("E4"), M("C5")], 3.0, vel=.6, att=.4, rel=.8))
    bus.put(105.0, riser(2.9, .3, 150, 900, cut=False))
    # "Forever." held chord (110.87), comic pause feel
    bus.put(110.85, strings([M("F3"), M("A3"), M("C4"), M("E4")], 1.55, vel=.35, att=.05, rel=.7))


def cue_timelapse(bus, t0=112.4, t1=123.8):
    seq = [C, G, Am, F] * 4
    chord_track(bus, t0, seq, 2, vel=.25, att=.15, rel=.3, bright=.9, octs=1)
    glk = [0, 2, 1, 2, 0, 2, 1, 2]
    i = 0; t = t0
    while t < t1:
        c = seq[int((t - t0) / (2 * B)) % len(seq)]
        bus.put(t, mallet(c[glk[i % 8]] + 24, .35 + .15 * (i % 4 == 0), "glock", pan=.35))
        if i % 2 == 0: bus.put(t, tick(.6, pan=-.4))
        if i % 4 == 0: bus.put(t, pizz(c[0], .7))
        if i % 4 == 2: bus.put(t, pizz(c[0] + 7, .5))
        i += 1; t = t0 + i * .25 * B
    bus.put(t1 - .05, mallet(M("C6"), .5, "glock")); bus.put(t1 - .05, pizz(M("C3"), .7))


def cue_goodnews(bus, t0=123.8, t1=STOP_BONK):
    seq = [D, Gmaj, Bm, Aj, D, Gmaj, Aj, Aj]
    chord_track(bus, t0, seq, 1.5, vel=.42, att=.1, rel=.2, bright=1.0, octs=1)
    i = 0; t = t0
    while t < t1:
        c = seq[min(int((t - t0) / (1.5 * B)), len(seq) - 1)]
        bus.put(t, pizz(c[i % 3] + 12, .5, pan=.3))
        if i % 2 == 0: bus.put(t, pizz(c[0] - 12, .8))
        i += 1; t = t0 + i * .5 * B
    # fanfare when he jumps (128.45) -> holds into the bonk
    bus.put(128.45, brass([M("D3"), M("A3"), M("Fs4"), M("D5")], STOP_BONK - 128.45 + .5, vel=.75, att=.15, rel=.05))
    bus.put(128.45, timpani(M("D2"), .8))
    bus.put(127.0, riser(STOP_BONK - 127.0, .35, 200, 1200))
    ostinato(bus, 128.45, t1, [1], .5, lambda m, v: shaker(v), vel=.8)


def cue_outro(bus):
    bus.put(RESUME_AFTER_BONK, strings([M("D3"), M("Fs3"), M("A3"), M("E4")], 134.4 - RESUME_AFTER_BONK + 1.0,
                                       vel=.35, att=1.2, rel=1.0, bright=.6))
    bus.put(RESUME_AFTER_BONK, sub_drone(M("D2"), 3.6, .25, att=1.0, rel=.8))
    # 134.4 -> 140.3 riser to the cut
    d = CUT_END - 134.4
    bus.put(134.4, riser(d, .8, 45, 700))
    bus.put(134.4, strings([M("D3"), M("A3"), M("D4")], d, vel=.45, att=d * .8, rel=.01, trem=.9))
    k = 0
    while True:   # accelerating low pulse
        tt = 134.4 + d * (1 - (1 - k / 20) ** 1.7) if k < 20 else None
        if tt is None or tt >= CUT_END - .05: break
        bus.put(tt, synth_bass(M("D1"), .25, .4 + .5 * k / 20))
        k += 1


# ---------------------------------------------------------------- reverb / stops
def hall_ir(rt=2.0, pre=.02):
    n = _N(rt * 1.3 + pre)
    t = np.arange(n) / SR
    irs = []
    for s in (1, 2):
        r = np.random.default_rng(900 + s)
        x = r.standard_normal(n) * np.exp(-6.9 * t / rt) * (t >= pre)
        x = lp(x, 6000) * (1 - .5 * np.clip(t / rt, 0, 1)) + lp(x, 1500) * .5 * np.clip(t / rt, 0, 1)
        irs.append(x / np.sqrt(np.sum(x ** 2)))
    return irs


def gate_curve(N):
    """music gain over time: hard stops (4 ms), silence windows, final cut."""
    t = np.arange(N) / SR
    g = np.ones(N)
    def kill(a, b, fo=.004, fi=.02):
        m = (t >= a) & (t < b); g[m] = 0
        m = (t >= a - fo) & (t < a); g[m] *= (a - t[m]) / fo
        m = (t >= b) & (t < b + fi); g[m] *= (t[m] - b) / fi
    kill(STOP_BLACKOUT, STOP_BLACKOUT + SILENCE_AFTER_BLACKOUT, fi=.15)
    kill(STOP_BONK, RESUME_AFTER_BONK, fi=.4)
    kill(CUT_END, t[-1] + 1)
    return g


def tunnel_filter(x):
    """26.9-30.45: cross-fade into a 250 Hz low-passed copy (muffled tunnel vision)."""
    t = np.arange(x.shape[1]) / SR
    a0, a1 = TUNNEL
    w = np.clip((t - a0) / 1.6, 0, 1) * (t < a1 + .5)
    i0, i1 = _N(a0 - .1), _N(a1 + .6)
    seg = x[:, i0:i1]
    muff = np.vstack([lp(lp(c, 260), 320) * 1.6 for c in seg])
    mid = np.vstack([lp(c, 900) for c in seg])
    ww = w[i0:i1]
    y = x.copy()
    y[:, i0:i1] = seg * np.clip(1 - 2 * ww, 0, 1) + mid * (1 - abs(2 * ww - 1)) + muff * np.clip(2 * ww - 1, 0, 1)
    return y


def build_score(N):
    bus = Bus(N)
    cue_hook(bus); cue_biology(bus); cue_gloc(bus); cue_lab(bus); cue_act2(bus)
    cue_twist(bus); cue_timelapse(bus); cue_goodnews(bus); cue_outro(bus)
    x = bus.x
    # tilt: less sub mud, more presence so the orchestra reads on phone speakers
    x = np.vstack([peq(peq(peq(hp(c, 32), 55, -6, .6), 2600, 5, .6), 900, 1.5, .8) for c in x])
    irL, irR = hall_ir()
    wet = np.vstack([fftconvolve(x[0], irL)[:N], fftconvolve(x[1], irR)[:N]])
    x = x + .28 * wet * (np.std(x) / (np.std(wet) + 1e-12))
    x = tunnel_filter(x)
    x = x * gate_curve(N)[None, :]       # after reverb: stops cut the tails too
    return x
