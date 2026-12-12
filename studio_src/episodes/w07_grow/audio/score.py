"""score.py -- original epic-comedic score for W07 "What if you doubled in size every night" (video 05).

    from score import build_score, plan
    mus, stops, sections = build_score(N, T)   # (2, N) float, un-normalised, hard stops applied
    sections, stops = plan(T)                  # times only (design.py writes them into cues_v05.md)

Everything synthesised (strings, brass, reeds, mallets, timpani, taiko, kit, villain synth, glass pads); all times from
design.Timeline (VO lines / words / shot beats), no absolute seconds. The W07 block at the bottom (plan, build_sections,
SEC_GAIN) overrides the earlier episodes' versions; their instruments/themes are reused.
"""
import numpy as np
from scipy.signal import fftconvolve

from sfx2 import SR, _N, _t, lp, hp, bp, peq, pink, white, brown, adsr, chirp, tv_bandpass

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


# ---------------------------------------------------------------- new instruments (W05)
_memo = {}


def memo(fn):
    """cache rendered notes: same args -> one of 3 pre-rendered variants (speed; variants keep it alive)."""
    def f(*a, **k):
        key = (fn.__name__, tuple(round(x, 3) if isinstance(x, float) else x for x in a), tuple(sorted(k.items())))
        ent = _memo.setdefault(key, [[], 0])
        if len(ent[0]) < 3: ent[0].append(fn(*a, **k)); return ent[0][-1]
        ent[1] += 1
        return ent[0][ent[1] % 3]
    f.__name__ = fn.__name__
    return f


pizz = memo(pizz); mallet = memo(mallet); timpani = memo(timpani); woodblock = memo(woodblock)
tick = memo(tick); shaker = memo(shaker)


@memo
def marimba(m, vel=.5, pan=0.0, dur=1.4):
    """rosewood bar: tuned partials 1 : 4 : 9.9, warm, short; soft yarn-mallet thump."""
    f = mtof(m); t = _t(dur)
    tau = .55 * (262 / f) ** .55
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
         + .22 * np.sin(2 * np.pi * f * 3.99 * t + 1) * np.exp(-t / (tau * .18))
         + .06 * np.sin(2 * np.pi * f * 9.9 * t + 2) * np.exp(-t / (tau * .07)))
    y += lp(white(len(t), rng), 1500) * np.exp(-t / .004) * .12
    y *= np.minimum(1, t / .0008)
    # resonator tube: a touch of the fundamental bloom
    y += .25 * np.sin(2 * np.pi * f * t) * (1 - np.exp(-t / .01)) * np.exp(-t / (tau * 1.3))
    return pan2(y * vel * .55, pan)


@memo
def xylo(m, vel=.5, pan=0.0):
    f = mtof(m); t = _t(.7)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / .12) + .4 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t / .05)
         + .15 * np.sin(2 * np.pi * f * 6.1 * t) * np.exp(-t / .02))
    y += bp(white(len(t), rng), 2000, 8000) * np.exp(-t / .002) * .2
    return pan2(y * np.minimum(1, t / .0005) * vel * .38, pan)


@memo
def kick(vel=.6):
    t = _t(.45)
    y = np.tanh(2.2 * chirp(48 + 95 * np.exp(-t / .028)) * np.exp(-t / .16))
    y += lp(white(len(t), rng), 3000) * np.exp(-t / .003) * .25          # beater click
    return pan2(y * vel * .42, 0)


@memo
def snare(vel=.5, pan=.05, bright=1.0):
    t = _t(.35)
    body = (np.sin(2 * np.pi * 185 * t) + .5 * np.sin(2 * np.pi * 330 * t)) * np.exp(-t / .045)
    wires = bp(white(len(t), rng), 1800, 9000 * bright) * np.exp(-t / .09)
    y = .55 * body + .8 * wires / (np.std(wires[:_N(.05)]) * 3 + 1e-9)
    return pan2(y * np.minimum(1, t / .0005) * vel * .32, pan)


@memo
def hat(vel=.3, open_=False, pan=.3):
    t = _t(.35 if open_ else .08)
    y = hp(bp(white(len(t), rng), 6000, 15000), 7000) * np.exp(-t / (.12 if open_ else .018))
    return pan2(y * vel * .5, pan)


@memo
def clap(vel=.5, pan=-.1):
    t = _t(.3); y = np.zeros(len(t))
    for d in (0, .011, .023):
        p = _N(d); k = len(t) - p
        y[p:] += bp(white(k, rng), 900, 3500) * np.exp(-t[:k] / (.008 if d < .02 else .07))
    return pan2(y * vel * .35, pan)


@memo
def crash(vel=.5, pan=-.25, dur=2.2):
    t = _t(dur)
    y = hp(white(len(t), rng), 3500) * np.exp(-t / .7) * .6
    for f in (3150, 4430, 5830, 7210, 8650):
        y += .05 * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / .5)
    y += bp(white(len(t), rng), 700, 3000) * np.exp(-t / .05) * .4
    return pan2(y * vel * .35, pan)


@memo
def tamb(vel=.3, pan=.45):
    t = _t(.2)
    y = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in (5100, 6650, 7900, 9300)) * np.exp(-t / .05) * .2
    y += hp(white(len(t), rng), 6000) * np.exp(-t / .03)
    return pan2(y * vel * .3, pan)


@memo
def tom(m, vel=.6, pan=0.0):
    f = mtof(m); t = _t(.6)
    y = np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.exp(-t / .03))) / SR) * np.exp(-t / .2)
    y += lp(white(len(t), rng), 2000) * np.exp(-t / .01) * .3
    return pan2(y * vel * .45, pan)


def snare_roll(dur, v0=.15, v1=.7, pan=.05):
    n = _N(dur); out = np.zeros((2, n + _N(.4))); tt = 0.0
    while tt < dur:
        v = v0 + (v1 - v0) * (tt / dur) ** 1.5
        y = snare(round(v * (.85 + .3 * rng.random()), 2), pan)
        p = _N(tt); k = min(y.shape[1], out.shape[1] - p); out[:, p:p + k] += y[:, :k]
        tt += 1 / 22.0
    return out


@memo
def trombone_wah(m, dur, vel=.6):
    """muted trombone with a wah (cup-mute) filter opening/closing: the sad-trombone 'wah'."""
    n = _N(dur); t = np.arange(n) / SR
    f = mtof(m) * (1 - .03 * np.exp(-t / .05)) * vibrato(n, 5.5, .006, .15)
    s = blep_saw(f, n)
    wah = 400 + 1400 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.2
    y = tv_bandpass(s, wah, 1.0) + .3 * lp(s, 600)
    return pan2(y * env_ar(n, .03, .12) * vel * .5, .1)


def harp_arp(bus, t0, notes, step=.07, vel=.35, pan=-.2):
    for i, m in enumerate(notes):
        bus.put(t0 + i * step, pizz(m, vel * (1 - .02 * i), dur=1.6, pan=pan))
        bus.put(t0 + i * step, mallet(m, vel * .25, "celesta", pan=-pan))


# ---------------------------------------------------------------- harmony / sequencing
CH = {"F": "F3 A3 C4", "Dm": "D3 F3 A3", "Bb": "As2 D3 F3", "C": "C3 E3 G3", "C7": "C3 E3 G3 As3",
      "Gm": "G2 As2 D3", "A7": "A2 Cs3 E3 G3", "A": "A2 Cs3 E3", "Am": "A2 C3 E3", "G": "G2 B2 D3",
      "D": "D3 Fs3 A3", "Bm": "B2 D3 Fs3", "Em": "E3 G3 B3", "Bbm": "As2 Cs3 F3", "Eb": "Ds3 G3 As3",
      "Gsus": "G2 C3 D3", "Dsus": "D3 G3 A3", "E": "E3 Gs3 B3", "D7": "D3 Fs3 A3 C4", "Cm": "C3 Ds3 G3"}
CH = {k: [M(x) for x in v.split()] for k, v in CH.items()}


class Grid:
    """beat clock for one section: t(beat) = t0 + beat * 60 / bpm; chord(beat) from a cycled progression."""
    def __init__(self, t0, t1, bpm, prog=("C",), beats_per_chord=4):
        self.t0, self.t1, self.bpm = t0, t1, bpm
        self.B = 60.0 / bpm; self.prog = list(prog); self.bpc = beats_per_chord

    def t(self, beat): return self.t0 + beat * self.B

    def nbeats(self): return int(np.floor((self.t1 - self.t0) / self.B + 1e-6))

    def chord(self, beat): return CH[self.prog[int(beat // self.bpc) % len(self.prog)]]

    def ok(self, beat): return self.t(beat) < self.t1 - .03


def put_pattern(bus, g, pattern, fn, bar=4):
    """pattern: [(beat_in_bar, vel)] repeated every `bar` beats; fn(vel, beat) -> (2,n)."""
    nb = g.nbeats() + bar
    for b0 in range(0, nb, bar):
        for pb, v in pattern:
            bt = b0 + pb
            if g.ok(bt): bus.put(g.t(bt), fn(v, bt))


def kit(bus, g, k=(0, 2), s=(1, 3), hats=.5, hv=.22, kv=.6, sv=.45, clap_on=False, open_hat=None, tamb_on=False,
        swing=0.0):
    put_pattern(bus, g, [(b, kv) for b in k], lambda v, b: kick(v))
    put_pattern(bus, g, [(b, sv) for b in s], lambda v, b: snare(v))
    if clap_on: put_pattern(bus, g, [(b, sv * .8) for b in s], lambda v, b: clap(round(v, 2)))
    if hats:
        steps = int(round(4 / hats))
        pat = []
        for i in range(steps):
            b = i * hats + (swing * hats if i % 2 else 0)
            pat.append((b, round(hv * (1.0 if i % 2 == 0 else .6), 2)))
        put_pattern(bus, g, pat, lambda v, b: hat(v))
    if open_hat is not None: put_pattern(bus, g, [(open_hat, hv * 1.2)], lambda v, b: hat(round(v, 2), True))
    if tamb_on: put_pattern(bus, g, [(1, .35), (3, .35)], lambda v, b: tamb(v))


def bassline(bus, g, pattern, inst="pizz", oct_=-12, vel=.8):
    """pattern: [(beat_in_bar, semitone offset from chord root, vel_mul)] per 4-beat bar."""
    def f(v, b):
        r = g.chord(b)[0] + oct_
        while r > M("A2"): r -= 12
        while r < M("E1"): r += 12
        m = r + v[0]
        if inst == "pizz": return pizz(m, round(.8 * vel * v[1], 2))
        return synth_bass(m, round(g.B * .45, 3), round(.75 * vel * v[1], 2))
    put_pattern(bus, g, [(b, (o, vm)) for b, o, vm in pattern], f)


def arp(bus, g, idx, step, fn, vel=.4, oct_=12, accent=None):
    """chord-tone arpeggio: idx = chord-tone indices per step (None = rest)."""
    i = 0; b = 0.0
    while g.ok(b):
        j = idx[i % len(idx)]
        if j is not None:
            c = g.chord(b); m = c[j % len(c)] + oct_ + 12 * (j // len(c))
            v = vel * (accent[i % len(accent)] if accent else 1)
            bus.put(g.t(b), fn(m, round(v, 2)))
        i += 1; b = i * step


def stabs(bus, g, beats, fn, vel=.4, oct_=12, bar=4):
    put_pattern(bus, g, [(b, vel) for b in beats], lambda v, b: fn([m + oct_ for m in g.chord(b)], v), bar)


def pad(bus, g, vel=.25, oct_=12, **kw):
    b = 0
    while g.ok(b):
        d = min(g.bpc * g.B, g.t1 - g.t(b))
        bus.put(g.t(b), strings([m + oct_ for m in g.chord(b)], d + .4, vel=vel, **kw))
        b += g.bpc


def melody(bus, g, notes, fn, vel=.5, repeat=None):
    """notes: [(beat, 'A4' | None, dur_beats)] ; repeat every `repeat` beats until t1."""
    r = 0
    while True:
        base = r * repeat if repeat else 0
        if not g.ok(base): break
        for b, n, d in notes:
            if n and g.ok(base + b): bus.put(g.t(base + b), fn(M(n), round(d * g.B, 3), vel))
        if not repeat: break
        r += 1


def reed_fn(kind, pan=-.25, stacc=True):
    return lambda m, d, v: reed(m, max(d, .12), v, kind, pan=pan, stacc=stacc)


def mallet_fn(kind="glock", pan=.3):
    return lambda m, d, v: mallet(m, v, kind, pan=pan)


def marimba_fn(pan=.2):
    return lambda m, d, v: marimba(m, v, pan)


def brass_fn(att=.03, rel=.15):
    return lambda m, d, v: brass([m], d, vel=v, att=att, rel=rel)


def fill(bus, t0, t1, kind="snare"):
    """drum fill ending at t1 (16ths, crescendo)."""
    n = max(2, int((t1 - t0) / .11)); step = (t1 - t0) / n
    for i in range(n):
        v = .3 + .5 * i / n
        if kind == "toms": bus.put(t0 + i * step, tom(M("A2") - 3 * (i * 4 // n), round(v, 2)))
        else: bus.put(t0 + i * step, snare(round(v, 2)))


# ---------------------------------------------------------------- W06 themes
CH.update({k: [M(x) for x in v.split()] for k, v in {
    "Ab": "Gs2 C3 Ds3", "Fm": "F3 Gs3 C4", "E7": "E3 Gs3 B3 D4", "B7": "B2 Ds3 Fs3 A3", "Gm7": "G2 As2 D3 F3",
    "Bbm6": "As2 Cs3 F3 G3", "Dm7": "D3 F3 A3 C4", "Cmaj7": "C3 E3 G3 B3", "Fmaj7": "F3 A3 C4 E4"}.items()})


def _tr(prog, k):
    """transpose chord names by k semitones (keeps quality)."""
    names = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]
    alias = {"Db": "Cs", "Gb": "Fs"}
    out = []
    for c in prog:
        root = c[:2] if len(c) > 1 and c[1] == "b" else c[:1]
        qual = c[len(root):]
        r = (names.index(root) + k) % 12
        name = names[r] + qual
        if name not in CH:            # build it on the fly from the root quality
            base = {"": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11],
                    "sus": [0, 5, 7], "m6": [0, 3, 7, 9]}[qual]
            m0 = 48 + r
            if m0 > 55: m0 -= 12
            CH[name] = [m0 + x for x in base]
        out.append(name)
    return out


def mel(bus, g, notes, fn, vel=.5, repeat=None, tr=0):
    """melody with transposition: notes [(beat, 'A4' | None, dur_beats)]."""
    melody(bus, g, [(b, None if n is None else n, d) for b, n, d in notes],
           (lambda m, d, v: fn(m + tr, d, v)) if tr else fn, vel, repeat)


MAIN = [(0, "F4", .5), (.5, "A4", .5), (1, "C5", 1), (2, "A4", .5), (2.5, "C5", .5), (3, "F5", 1),
        (4, "E5", .5), (4.5, "D5", .5), (5, "C5", 1), (6, "As4", 1), (7, "G4", 1),
        (8, "A4", .5), (8.5, "As4", .5), (9, "C5", 1), (10, "D5", .5), (10.5, "C5", .5), (11, "A4", 1),
        (12, "G4", .5), (12.5, "A4", .5), (13, "As4", .5), (13.5, "A4", .5), (14, "G4", 1), (15, "C5", 1)]
MAIN_PROG = ["F", "Dm", "Bb", "C"]
DANGER = [(0, "D3", .5), (1, "F3", .5), (1.5, "E3", .5), (2, "D3", .5), (3, "A2", 1),
          (4, "D3", .5), (5, "F3", .5), (5.5, "G3", .5), (6, "Gs3", .5), (7, "A3", 1)]
PETE = [(0, "C5", .5), (.5, "E5", .5), (1, "G5", .5), (1.5, "E5", .5), (2, "F5", .5), (2.5, "D5", .5), (3, "C5", 1)]


def main_theme(bus, g, tr=0, drive=1.0, lead="clarinet", kitv=1.0):
    """the bouncy Zed theme (F major at tr=0)."""
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .85), (3, 7, .6)], vel=.8)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: marimba(m, v, .2), vel=.3, oct_=12)
    stabs(bus, g, [1, 3], lambda ms, v: sum(pizz(m, v, pan=.3) for m in ms), vel=.35, oct_=12)
    if kitv:
        kit(bus, g, k=(0, 2.5), s=(1, 3), hats=.5, hv=.13 * kitv, kv=.45 * kitv, sv=.3 * kitv, swing=.08)
    if lead == "clarinet": fn = reed_fn("clarinet", .15, stacc=True)
    elif lead == "xylo": fn = lambda m, d, v: xylo(m, v, .1)
    else: fn = mallet_fn("glock", .25)
    mel(bus, g, MAIN, fn, vel=.55 * drive, repeat=16, tr=tr)


def danger_theme(bus, g, tr=0, drive=1.0, hats=.5):
    """Biscuit / cat sneak (D minor at tr=0)."""
    bassline(bus, g, [(0, 0, 1), (1.5, 0, .6), (2, 7, .8), (3.5, -1, .6)], vel=.8)
    put_pattern(bus, g, [(1, .5), (3, .5)], lambda v, b: woodblock(v))
    if hats: kit(bus, g, k=(0,), s=(), hats=hats, hv=.1 * drive, kv=.35 * drive)
    mel(bus, g, DANGER, reed_fn("bassoon"), vel=.7, repeat=8, tr=tr)
    stabs(bus, g, [.5, 2.5], lambda ms, v: sum(marimba(m, v * .5, -.25) for m in ms[:3]), vel=.45 * drive, oct_=12)


def button(bus, t, root, vel=.8, minor=False):
    """cartoon button: pickup pizz + short brass chord + glock."""
    third = 3 if minor else 4
    bus.put(t - .16, pizz(root + 7, .7))
    bus.put(t, brass([root, root + 7, root + 12, root + 12 + third], .35, vel=vel, att=.008, rel=.12))
    bus.put(t, pizz(root - 12, .9)); bus.put(t, mallet(root + 24 + 7, .4, "glock"))
    bus.put(t, kick(.6))


def plan(T):
    """section + stop times (no audio) -> ({name: (t0, t1)}, [(t0, t1, gag)])."""
    L, E, W, gap = T.L, T.E, T.W, T.gap
    B = T.beats()
    s = {
        "hook": (.15, B["scratch"]),
        "day0": (gap(2), gap(4) - .1),
        "night": (gap(4), B["mid1"]),
        "day1": (B["day1"] - .05, B["s07"]),
        "day2": (B["pop2"] + .35, B["hop"]),
        "pete": (L(16) - .1, L(17) - .05),
        "day3": (L(17) - .05, B["pounce"]),
        "chase": (B["pounce"], gap(21)),
        "day4": (gap(21), B["bark"]),
        "fall": (B["blow"] + .05, B["land"]),
        "day5": (gap(27), L(31) - .2),
        "berry": (L(31) - .2, gap(31)),
        "brock": (gap(31), E(33) + .4),
        "day6": (L(34) - .05, B["splat"]),
        "stuck": (E(35) + .35, L(37) - .1),
        "spider": (L(37) - .1, L(39) - .15),
        "mom": (L(39) - .15, L(40) - .1),
        "day7": (L(40) - .1, B["boop"]),
        "finale": (L(46) - .35, B["read"]),
        "sting": (E(49) + .2, T.dur),
    }
    stops = [(B["scratch"], gap(2), "record scratch -> flash-back"),
             (B["mid1"], B["day1"] - .05, "midnight gong + shrink #1"),
             (B["s07"], B["pop2"] + .35, "midnight shrink #2"),
             (B["hop"], L(16) - .1, "'Less easy' toaster squash + tuft ding"),
             (B["bark"], B["blow"] + .05, "Biscuit bark"),
             (B["land"], gap(27), "landing -> 'Ouch! Oh... not ouch.'"),
             (E(33) + .4, L(34) - .05, "Day 5 button -> Day 6"),
             (B["splat"], E(35) + .35, "'Water is glue now.'"),
             (B["boop"] - .02, L(46) - .35, "'Boop!' + sneeze + 'Bless you'"),
             (B["read"] - .03, E(49) + .2, "'read the tiny print' -> end sting")]
    return s, stops


def build_sections(bus, T):
    L, E, W, Wx, gap = T.L, T.E, T.W, T.Wx, T.gap
    B = T.beats()
    s, stops3 = plan(T)
    # ---------------- hook: Biscuit sniffs (D minor danger, 96 BPM, low and sneaky)
    a, b = s["hook"]
    g = Grid(a, b, 96, ["Dm", "Dm", "Gm", "A7"])
    danger_theme(bus, g, 0, .8, hats=0)
    bus.put(a, strings([M("D2"), M("A2")], b - a, vel=.22, att=1.2, rel=.05, trem=.8))
    for k in range(int((b - a) / 1.25)):
        bus.put(a + .6 + k * 1.25, mallet(M(["A5", "Gs5", "A5", "F5"][k % 4]), .18, "celesta", .3))
    # ---------------- day 0 porch: main theme, F major 112
    a, b = s["day0"]
    g = Grid(a, b, 112, MAIN_PROG)
    main_theme(bus, g, 0, .9, "clarinet", .8)
    button(bus, W(4, "Fragile"), M("C3"), .55)
    # ---------------- night: lullaby + tiny-print darkness
    a, b = s["night"]
    g = Grid(a, b, 76, ["F", "Dm", "Bb", "C"], 2)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: mallet(m, v, "celesta", -.2), vel=.3, oct_=12)
    bassline(bus, g, [(0, 0, .8), (2, 0, .6)], vel=.5)
    put_pattern(bus, g, [(0, .25), (1, .2), (2, .25), (3, .2)], lambda v, b_: tick(v, .4))
    t_h = W(5, "halves")
    bus.put(t_h - .1, strings([M("D3"), M("F3"), M("Gs3"), M("B3")], 1.6, vel=.3, att=.15, rel=.6, trem=.5))
    bus.put(t_h - .1, brass([M("D2"), M("Gs2")], 1.2, vel=.35, att=.1, rel=.5))
    bus.put(L(6), riser(B["mid1"] - L(6), .35, 80, 400))
    # ---------------- day 1: main theme in G
    a, b = s["day1"]
    g = Grid(a, b, 112, _tr(MAIN_PROG, 2))
    main_theme(bus, g, 2, 1.0, "clarinet", 1.0)
    harp_arp(bus, W(11, "octave"), [M("G4") + 2 * k for k in range(12)], .045, .3)
    # ---------------- day 2: main theme in A, toaster stabs
    a, b = s["day2"]
    g = Grid(a, b, 116, _tr(MAIN_PROG, 4))
    main_theme(bus, g, 4, 1.0, "xylo", 1.0)
    bus.put(B["lift"] + .2, brass([M("A2"), M("E3"), M("A3"), M("Cs4")], .5, vel=.8, att=.01, rel=.2))
    bus.put(B["lift"] + .2, timpani(M("A2"), .7))
    bus.put(B["hop"] - 1.2, snare_roll(1.2, .1, .5))           # builds into the hop -> STOP
    # ---------------- Pete's jingle + pilot button
    a, b = s["pete"]
    g = Grid(a, b, 120, ["C", "F", "G", "C"], 2)
    bassline(bus, g, [(0, 0, 1), (1, 4, .7), (2, 7, .8), (3, 9, .7)], vel=.7)
    mel(bus, g, PETE, reed_fn("clarinet", .2), vel=.55, repeat=4)
    button(bus, E(16) + .1, M("C3"), .8)
    # ---------------- day 3: cat sneak, A minor 100, Brock swagger
    a, b = s["day3"]
    g = Grid(a, b, 100, _tr(["Dm", "Dm", "Gm", "A7"], 7))
    danger_theme(bus, g, 7, 1.0, hats=.5)
    bus.put(Wx(18, ["murderous"], .75), strings([M("E4"), M("F4"), M("B4")], .6, vel=.4, att=.01, rel=.2, trem=.9))
    g2 = Grid(L(19) - .05, E(19), 100, ["E7"])
    stabs(bus, g2, [0, 1.5, 3], lambda ms, v: brass(ms, .25, vel=v, att=.01, rel=.1), vel=.55, oct_=0)
    # ---------------- chase: 144 BPM xylo runs + snare
    a, b = s["chase"]
    g = Grid(a, b, 144, ["Am", "F", "E7", "Am"])
    bassline(bus, g, [(0, 0, 1), (1, 0, .7), (2, 0, .9), (3, 7, .7)], vel=.8)
    arp(bus, g, [0, 1, 2, 3, 2, 1], .25, lambda m, v: xylo(m, v, .2), vel=.35, oct_=24)
    kit(bus, g, k=(0, 2), s=(1, 3), hats=.5, hv=.15, kv=.5, sv=.4)
    bus.put(B["pounce"] + .62, crash(.5)); bus.put(B["pounce"] + .62, timpani(M("A2"), .8))
    # ---------------- day 4: Bb comic bounce 108
    a, b = s["day4"]
    g = Grid(a, b, 108, _tr(MAIN_PROG, 5))
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .9), (3, 7, .6)], inst="synth", vel=.75)
    arp(bus, g, [0, 2, 1, 2], .5, lambda m, v: marimba(m, v, .2), vel=.3, oct_=12)
    kit(bus, g, k=(0,), s=(2,), hats=1, hv=.1, kv=.4, sv=.3)
    mel(bus, g, MAIN, reed_fn("bassoon", -.2), vel=.6, repeat=16, tr=5 - 12)
    bus.put(L(25) - .5, strings([M("As2"), M("F3"), M("As3")], E(25) - L(25) + 1.0, vel=.2, att=.8, rel=.3))
    bus.put(B["bark"] - 1.6, riser(1.6, .35, 60, 300))
    # ---------------- fall: descending harp + high tremolo, stops on the landing
    a, b = s["fall"]
    bus.put(a, strings([M("D5"), M("A5")], b - a + .1, vel=.25, att=.05, rel=.02, trem=.9))
    harp_arp(bus, a + .1, [M("D7") - 2 * k for k in range(int((b - a - .2) / .07))], .07, .25, .2)
    # ---------------- day 5: tension starts, C minor 120 pulse
    a, b = s["day5"]
    g = Grid(a, b, 120, ["Cm", "Ab", "Fm", "G"])
    ostinato_g = lambda: arp(bus, g, [0, 0, 2, 0, 1, 0, 2, 1], .5, lambda m, v: pizz(m, v, pan=-.2), vel=.55, oct_=0)
    ostinato_g()
    pad(bus, g, vel=.16, oct_=0, att=.8, rel=.6, trem=.3)
    kit(bus, g, k=(0, 1.5), s=(), hats=.25, hv=.08, kv=.35)
    bus.put(a, sub_drone(M("C2"), b - a, .35, 2.0, 1.0))
    mel(bus, g, [(0, "C5", .5), (1, "Ds5", .5), (1.5, "D5", .5), (2, "C5", .5), (3, "G4", 1),
                 (4, "C5", .5), (5, "Ds5", .5), (5.5, "F5", .5), (6, "Fs5", .5), (7, "G5", 1)],
        mallet_fn("glock", .3), vel=.35, repeat=16)
    # ---------------- berry: C major lift fanfare
    a, b = s["berry"]
    g = Grid(a, b, 120, ["C", "F", "G", "C"], 2)
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .9), (3, 7, .6)], vel=.7)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: marimba(m, v, .2), vel=.3, oct_=12)
    tUpL = Wx(31, ["lifts"], .3) - .2 - .25 + 18 / 30
    bus.put(tUpL, brass([M("C3"), M("G3"), M("C4"), M("E4"), M("G4")], .9, vel=.85, att=.01, rel=.4))
    bus.put(tUpL, timpani(M("C2"), .8)); bus.put(tUpL, crash(.4))
    # ---------------- brock: giant push-ups (low brass + timpani on the thuds)
    a, b = s["brock"]
    tS = gap(31) + .45 - 6 / 30
    for t in (tS, tS + 6 / 30, *B["thuds"]):
        bus.put(t, timpani(M("C2"), .9)); bus.put(t, brass([M("C2"), M("G2")], .6, vel=.7, att=.01, rel=.3))
    bus.put(a, strings([M("C2"), M("G2")], b - a, vel=.18, att=.3, rel=.2, trem=.6))
    button(bus, E(33) + .25, M("C3"), .75, minor=True)
    # ---------------- day 6: D minor dark sneak 96 (more tension)
    a, b = s["day6"]
    g = Grid(a, b, 96, ["Dm", "Bbm6", "Gm", "A7"])
    danger_theme(bus, g, 0, 1.0, hats=.5)
    bus.put(a, sub_drone(M("D2"), b - a, .4, 1.5, .02))
    for k in range(int((b - a) / 1.5)):
        bus.put(a + .4 + k * 1.5, mallet(M(["D6", "A5", "F6", "E6"][k % 4]), .25, "celesta", .35 * (-1) ** k))
    bus.put(B["splat"] - 1.0, riser(1.0, .3, 100, 500))
    # ---------------- stuck: slow plod (bassoon + tuba) 80
    a, b = s["stuck"]
    g = Grid(a, b, 80, ["Dm", "A7"])
    bassline(bus, g, [(0, 0, 1), (2, 7, .8)], inst="synth", vel=.7)
    mel(bus, g, [(0, "D3", 1), (1, "Cs3", 1), (2, "C3", 1), (3, "B2", 1)], reed_fn("bassoon", -.1, False), vel=.6, repeat=4)
    # ---------------- spider: tremolo tension + creeping pizz (C minor)
    a, b = s["spider"]
    g = Grid(a, b, 110, ["Cm", "Ab", "Cm", "B7"])
    bus.put(a, strings([M("C4"), M("Ds4"), M("Fs4")], b - a, vel=.28, att=.4, rel=.3, trem=.9))
    arp(bus, g, [0, None, 1, None, 2, 1, None, 0], .5, lambda m, v: pizz(m, v, pan=.3), vel=.55, oct_=0)
    bus.put(a, sub_drone(M("C2"), b - a, .35, 1.0, .3))
    # ---------------- mom: sweet celesta
    a, b = s["mom"]
    g = Grid(a, b, 84, ["F", "Bb"], 2)
    mel(bus, g, [(0, "A5", .5), (.5, "C6", .5), (1, "F6", 1), (2, "E6", .5), (2.5, "D6", .5), (3, "C6", 1)],
        mallet_fn("celesta", .2), vel=.45, repeat=4)
    pad(bus, g, vel=.12, oct_=12, att=.4, rel=.4)
    # ---------------- day 7: Biscuit theme returns, E minor 126, builds into BOOP
    a, b = s["day7"]
    g = Grid(a, b, 126, _tr(["Dm", "Dm", "Gm", "A7"], 2))
    danger_theme(bus, g, 2, 1.2, hats=.25)
    bus.put(a, sub_drone(M("E2"), b - a, .4, 1.5, .02))
    pad(bus, g, vel=.14, oct_=0, att=.5, rel=.4, trem=.5)
    bus.put(L(44), riser(B["boop"] - L(44), .5, 70, 700))
    bus.put(B["boop"] - 1.0, snare_roll(1.0, .1, .6))
    # ---------------- finale: Pete jingle -> main theme in F, lighter on the teaser
    a, b = s["finale"]
    g = Grid(a, L(47) - .2, 120, ["C", "F", "G", "C"], 2)
    bassline(bus, g, [(0, 0, 1), (1, 4, .7), (2, 7, .8), (3, 9, .7)], vel=.7)
    mel(bus, g, PETE, reed_fn("clarinet", .2), vel=.55, repeat=4)
    g = Grid(L(47) - .2, b, 112, MAIN_PROG)
    main_theme(bus, g, 0, .8, "glock", .6)
    # ---------------- sting (end card)
    t = s["sting"][0] + .16
    bus.put(t - .16, brass([M("C4")], .13, vel=.8, att=.005, rel=.04)); bus.put(t - .16, pizz(M("C4"), .9))
    bus.put(t, brass([M("F2"), M("C3"), M("F3"), M("A3"), M("C4"), M("F4")], 1.4, vel=1.0, att=.01, rel=.8))
    bus.put(t, timpani(M("F2"), 1.0)); bus.put(t, crash(.8, 0, 2.2)); bus.put(t, kick(.9))
    bus.put(t, pizz(M("F2"), 1.0)); bus.put(t, mallet(M("F6"), .6, "glock")); bus.put(t + .06, mallet(M("C7"), .45, "glock"))
    bus.put(t + .12, mallet(M("F7"), .35, "glock"))
    # end card: box glow brightens to the last frame -> sustained F major swell + glock sparkle fills it
    tail = T.dur - (t + .6)
    if tail > .5:
        bus.put(t + .6, strings([M("F3"), M("C4"), M("F4"), M("A4"), M("C5")], tail + .2, vel=.35, att=tail * .6, rel=.4, bright=.8))
        for k in range(int(tail / .22)):
            bus.put(t + .7 + k * .22, mallet(M(["C6", "F6", "A6", "C7", "A6", "F6"][k % 6]), .12 + .02 * k, "celesta", .4 * (-1) ** k))
    stops = [(a_, b_) for a_, b_, _ in stops3]
    return s, stops


# ---------------------------------------------------------------- reverb / stops
def hall_ir(rt=1.6, pre=.02):
    n = _N(rt * 1.3 + pre)
    t = np.arange(n) / SR
    irs = []
    for s in (1, 2):
        r = np.random.default_rng(900 + s)
        x = r.standard_normal(n) * np.exp(-6.9 * t / rt) * (t >= pre)
        x = lp(x, 6000) * (1 - .5 * np.clip(t / rt, 0, 1)) + lp(x, 1500) * .5 * np.clip(t / rt, 0, 1)
        irs.append(x / np.sqrt(np.sum(x ** 2)))
    return irs


def gate_curve(N, stops):
    """music gain over time: hard stops (4 ms out), silence, short fade back in."""
    t = np.arange(N) / SR
    g = np.ones(N)
    for a, b in stops:
        m = (t >= a) & (t < b); g[m] = 0
        m = (t >= a - .004) & (t < a); g[m] *= (a - t[m]) / .004
        m = (t >= b) & (t < b + .02); g[m] *= (t[m] - b) / .02
    return g


SEC_GAIN = {"night": -2, "mom": -2, "fall": -1, "sting": 2, "brock": 1, "chase": -1}   # dB balance


def section_gain(N, sections):
    t = np.arange(N) / SR; g = np.zeros(N)
    for k, d in SEC_GAIN.items():
        if k not in sections: continue
        a, b = sections[k]
        g += d * np.clip(np.minimum((t - a + .3) / .3, (b + .3 - t) / .3), 0, 1)
    return 10 ** (g / 20)


def build_score(N, T):
    _memo.clear()
    bus = Bus(N)
    sections, stops = build_sections(bus, T)
    x = bus.x * section_gain(N, sections)[None, :]
    # tilt: less sub mud, more presence so it reads on phone speakers
    x = np.vstack([peq(peq(peq(peq(hp(c, 40), 55, -6, .6), 120, -4, .5), 2600, 4, .6), 1100, 3, .7) for c in x])
    irL, irR = hall_ir()
    wet = np.vstack([fftconvolve(x[0], irL)[:N], fftconvolve(x[1], irR)[:N]])
    x = x + .22 * wet * (np.std(x) / (np.std(wet) + 1e-12))
    x = x * gate_curve(N, stops)[None, :]       # after reverb: stops cut the tails too
    return x, stops, sections


# ================================================================ W07 "Grow" (video 05): epic-comedic score
# Themes: ZED (= MAIN, playful, one key up per day F -> G -> A), MARCH (Day 3 army: snare + brass, Bb),
# VEX (villain motif: detuned synth lead + low brass, D minor), FIGHT (Day 4: dark, heavy taiko + low brass, C phrygian),
# REMATCH (Day 5: ZED theme as a brass anthem in D), WOOZY (Day 6 faint: detuned, sinking), OCEAN (Day 7 pads),
# COLD (Day 8: airy high harmonics + glass), SUNSET sting (cold open), end sting fills the end card.
CH.update({k: [M(x) for x in v.split()] for k, v in {
    "Db": "Cs3 F3 Gs3", "Bdim": "B2 D3 F3", "Bb": "As2 D3 F3", "Ebmaj7": "Ds3 G3 As3 D4", "Em9": "E3 G3 B3 Fs4",
    "Cmaj9": "C3 E3 G3 D4", "Am9": "A2 C3 E3 B3", "Gadd9": "G2 B2 D3 A3", "Bbmaj7": "As2 D3 F3 A3", "F/C": "C3 F3 A3",
    "Dsus4": "D3 G3 A3", "Bm7": "B2 D3 Fs3 A3", "Gmaj7": "G2 B2 D3 Fs3", "Asus": "A2 D3 E3"}.items()})

VEX = [(0, "D4", .5), (.5, "D4", .5), (1, "F4", .5), (1.5, "E4", .5), (2, "As3", 1.5), (3.5, "Cs4", .5)]
MARCH = [(0, "F4", .75), (.75, "F4", .25), (1, "As4", 1), (2, "D5", 1), (3, "As4", .5), (3.5, "C5", .5),
         (4, "D5", .75), (4.75, "Ds5", .25), (5, "F5", 1), (6, "D5", .5), (6.5, "C5", .5), (7, "As4", 1)]


@memo
def vsynth(m, dur, vel=.5, pan=0.0):
    """villain lead: 3 detuned saws + square sub, resonant low-pass that sweeps down (synth + menace)."""
    n = _N(dur + .25); t = np.arange(n) / SR; f = mtof(m)
    s = blep_saw(f * .996, n) + blep_saw(f * 1.004, n) + .7 * blep_saw(f * 2.003, n)
    sq = np.sign(np.sin(2 * np.pi * f / 2 * t)) * .4
    fc = 600 + 3400 * np.exp(-t / .18)
    y = tv_bandpass(s, fc, .9) * .8 + lp(s, 900) * .5 + lp(sq, 400)
    return pan2(np.tanh(1.3 * y) * env_ar(n, .01, .2, hold=dur) * vel * .3, pan)


@memo
def taiko(vel=.7, pitch_=55.0, pan=0.0):
    n = _N(1.2); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(pitch_ * (1 + .8 * np.exp(-t / .02))) / SR) * np.exp(-t / .35)
    skin = lp(rng.standard_normal(n), 1500) * np.exp(-t / .03) * .5
    return pan2(np.tanh(1.5 * (body + skin)) * vel * .7, pan)


@memo
def wobble_pad(ms, dur, vel=.3, depth=.022, rate=.33):
    """woozy: each note drifts +-depth (~ +-38 cents) at its own slow rate -> seasick detune."""
    n = _N(dur + 1.0); t = np.arange(n) / SR; out = np.zeros((2, n))
    for i, m in enumerate(ms):
        f = mtof(m) * (1 + depth * np.sin(2 * np.pi * rate * (1 + .37 * i) * t + i * 1.7) - depth * .6 * t / max(dur, 1))
        ph = 2 * np.pi * np.cumsum(f) / SR
        y = np.sin(ph) + .35 * np.sin(2 * ph) + .2 * np.sin(3 * ph + .5)
        out += pan2(y, (-1) ** i * .4)
    trem = 1 - .25 * (1 + np.sin(2 * np.pi * 2.1 * t)) / 2
    return out * env_ar(n, .6, .9, hold=dur) * trem * vel * .25 / max(1, len(ms) ** .5)


@memo
def glass_pad(ms, dur, vel=.25):
    """airy cold: high sine pairs beating slowly + breathy filtered noise."""
    n = _N(dur + 1.5); t = np.arange(n) / SR; out = np.zeros((2, n))
    for i, m in enumerate(ms):
        f = mtof(m)
        y = np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * f * 1.0025 * t + 1) + .15 * np.sin(2 * np.pi * 2 * f * t)
        out += pan2(y, (-1) ** i * .5)
    air = tv_bandpass(pink(n, rng), 2500 + 1500 * np.sin(2 * np.pi * .07 * t), 1.0)
    out += np.vstack([air, np.roll(air, 97)]) / (np.std(air) + 1e-9) * .12
    return out * env_ar(n, 1.5, 1.5, hold=dur) * vel * .22 / max(1, len(ms) ** .5)


def rev_cym(dur, vel=.5):
    """reverse cymbal swell into a downbeat (transition)."""
    n = _N(dur); t = np.arange(n) / SR
    y = hp(rng.standard_normal(n), 5000) * (t / dur) ** 3
    return np.vstack([y, np.roll(y, 41)]) * vel * .25


def march_snare(bus, g, vel=1.0):
    put_pattern(bus, g, [(0, .55), (.5, .25), (.75, .3), (1, .45), (1.5, .25), (2, .55), (2.25, .25), (2.5, .3),
                         (3, .45), (3.25, .3), (3.5, .5), (3.75, .35)], lambda v, b: snare(round(v * vel, 2), .1, 1.2))


def taiko_pat(bus, g, vel=1.0, busy=False):
    pat = [(0, .9), (1.5, .6), (2, .8), (3, .5), (3.5, .7)] if busy else [(0, .9), (2, .7), (2.75, .5)]
    put_pattern(bus, g, pat, lambda v, b: taiko(round(v * vel, 2), 52.0 if b % 4 == 0 else 64.0, -.15 if b % 2 else .15))


def vex_motif(bus, g, vel=.55, brass_v=.5, tr=0, repeat=8):
    mel(bus, g, VEX, lambda m, d, v: vsynth(m, d, v, .1), vel=vel, repeat=repeat, tr=tr)
    mel(bus, g, VEX, lambda m, d, v: brass([m - 12, m - 24], d, vel=v, att=.02, rel=.15), vel=brass_v, repeat=repeat, tr=tr)


def hit(bus, t, ms, vel=.9, crash_v=.6, timp=None):
    bus.put(t, brass(ms, 1.1, vel=vel, att=.008, rel=.6)); bus.put(t, kick(.9))
    if crash_v: bus.put(t, crash(crash_v))
    bus.put(t, timpani(timp if timp is not None else ms[0], .9))


SEC_DESC = {
    "hook": "sunset cold-open sting -> epic villain chase (VEX motif, taiko, low brass), D minor 100",
    "title": "ZED theme fanfare (title card), F 112", "day0": "ZED theme, playful, F 112 (clarinet)",
    "night": "lullaby + fine-print tension, riser into the midnight gong", "day1": "ZED theme in G 116",
    "day2": "ZED theme in A 120 (xylophone)", "vex1": "VEX motif first heard (synth + low brass), cliffhanger sting",
    "day3": "military march: snare + brass, Bb 120 (Day 3 army)", "news": "march resolves, news fanfare",
    "day4": "ZED theme uneasy, C/Cm 104 (bassoon), drone into the reveal",
    "vex2": "VEX motif full, Titan reveal (riser -> clang hit)", "fight2": "FIGHT: heavy + dark, C phrygian 92, taiko, low brass, Zed loses",
    "hill": "warm hilltop: ZED theme slow on celesta/clarinet, F 76", "vex3": "VEX motif bigger (Titan doubled)",
    "idea": "lightbulb: pizz ostinato + rising strings into the rematch", "rematch": "REMATCH: ZED theme as brass anthem, D 132",
    "pod": "triumphant finish fanfare, D", "day6": "dawn beach, fragile pads (A minor)",
    "woozy": "WOOZY: detuned sinking pads for the faint", "flat": "relief: warm F pads + celesta",
    "ocean": "OCEAN: calm pads, harp, celesta (Fmaj7 / Cmaj9), 66", "day8": "COLD: airy high harmonics + glass (Em9), tease",
    "sting": "end sting + end-card swell"}


def plan(T):
    """W07 section + stop times (no audio) -> ({name: (t0, t1)}, [(t0, t1, gag)])."""
    L, E, gap = T.L, T.E, T.gap
    B = T.beats()
    s = {
        "hook": (0.0, B["scratch"]), "title": (B["s02"] + .3, B["s03"] - .05), "day0": (B["s03"], B["s05"]),
        "night": (B["s05"], B["gong"]), "day1": (B["pop1"] + .45, B["s08"]), "day2": (B["s08"], B["s09"]),
        "vex1": (B["s09"], B["s10"] - .05), "day3": (B["s10"], B["s14"]), "news": (B["s14"], B["s15"]),
        "day4": (B["s15"], B["s16"]), "vex2": (B["s16"], B["s17"]), "fight2": (B["s17"], B["s20"]),
        "hill": (B["s20"], B["s21"]), "vex3": (B["s21"], B["s22"]), "idea": (B["s22"], B["s23"]),
        "rematch": (B["s23"], B["land5"]), "pod": (B["land5"] + 2.4, B["s27"]), "day6": (B["s27"], B["s28"]),
        "woozy": (B["s28"], B["land6"]), "flat": (L(53) - .3, B["s30"] + .3), "ocean": (B["s30"] + .3, B["s33"]),
        "day8": (B["s33"], L(65) - .1), "sting": (E(65) + .3, T.dur)}
    stops = [(B["scratch"], B["s02"] + .3, "record scratch -> rewind"),
             (B["gong"] - .02, B["pop1"] + .45, "midnight gong + GROW pop"),
             (B["shell"] - .02, E(24) + .1, "BOINK -> 'That tickles!'"),
             (B["catch"] - .01, B["catch"] + 1.0, "van catch"),
             (B["creak"] - .02, E(36) + .3, "'Did his leg just creak?'"),
             (B["land5"] - .02, B["land5"] + 2.4, "Titan collapse + silence beat"),
             (B["land6"] - .02, L(53) - .3, "'Timber.' faint landing"),
             (B["ominous"] - .05, B["s33"], "'Ominous.'"),
             (L(65) - .1, E(65) + .3, "'Wear a hat, sweetie.' -> end sting")]
    return s, stops


def build_sections(bus, T):
    L, E, W, Wx, gap = T.L, T.E, T.W, T.Wx, T.gap
    B = T.beats()
    s, stops3 = plan(T)
    # ---------------- hook: sunset sting, then the villain chase (D minor 100)
    a, b = s["hook"]
    t0 = .12
    bus.put(t0, brass([M("D2"), M("A2"), M("D3"), M("F3"), M("A3"), M("D4")], 2.2, vel=1.0, att=.01, rel=1.2))
    bus.put(t0, timpani(M("D2"), 1.0)); bus.put(t0, crash(.8, 0, 2.6)); bus.put(t0, taiko(1.0, 48.0))
    bus.put(t0, strings([M("A4"), M("D5"), M("F5")], 3.0, vel=.35, att=.02, rel=1.5, bright=1.2))    # sunset shimmer
    g = Grid(L(1) - .2, b, 100, ["Dm", "Bb", "Gm", "A"])
    taiko_pat(bus, g, .9, busy=False)
    bassline(bus, g, [(0, 0, 1), (.75, 0, .6), (1.5, 0, .8), (2, 0, 1), (3, 7, .7)], inst="synth", vel=.85)
    bus.put(g.t0, strings([M("D3"), M("A3")], b - g.t0, vel=.22, att=.5, rel=.05, trem=.8))
    vex_motif(bus, Grid(L(2) - .3, b, 100, ["Dm"]), vel=.5, brass_v=.55, repeat=4)
    bus.put(L(3), snare_roll(b - L(3), .15, .8))
    bus.put(B["scratch"] - 1.2, riser(1.2, .5, 80, 500))
    # ---------------- title card fanfare
    a, b = s["title"]
    g = Grid(a, b, 112, MAIN_PROG)
    mel(bus, g, MAIN[:6], lambda m, d, v: xylo(m, v, .1), vel=.6)
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .85), (3, 7, .6)], vel=.8)
    kit(bus, g, k=(0, 2.5), s=(1, 3), hats=.5, hv=.12, kv=.45, sv=.3)
    button(bus, b - .1, M("C3"), .6)
    # ---------------- day 0: ZED theme in F
    a, b = s["day0"]
    g = Grid(a, b, 112, MAIN_PROG)
    main_theme(bus, g, 0, .9, "clarinet", .8)
    mel(bus, Grid(L(7), L(7) + 2.2, 112), PETE, mallet_fn("glock", .3), vel=.4, tr=5)          # Pete cameo
    button(bus, b - .2, M("C3"), .5)
    # ---------------- night: lullaby + fine print, riser into the gong
    a, b = s["night"]
    g = Grid(a, b, 76, ["F", "Dm", "Bb", "C"], 2)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: mallet(m, v, "celesta", -.2), vel=.3, oct_=12)
    bassline(bus, g, [(0, 0, .8), (2, 0, .6)], vel=.5)
    tf = B["fantasy"]
    bus.put(L(10), strings([M("D3"), M("F3"), M("Gs3"), M("B3")], 1.8, vel=.28, att=.3, rel=.6, trem=.5))
    bus.put(tf, brass([M("F2"), M("C3"), M("F3")], .5, vel=.8, att=.005, rel=.2)); bus.put(tf, timpani(M("F2"), .7))
    bus.put(L(11), riser(B["gong"] - L(11), .4, 70, 400))
    # ---------------- day 1: ZED theme in G (Brock's "Bulk season" + square-cube dings)
    a, b = s["day1"]
    g = Grid(a, b, 116, _tr(MAIN_PROG, 2))
    main_theme(bus, g, 2, 1.0, "clarinet", 1.0)
    harp_arp(bus, W(14, "Eight"), [M("G4") + 2 * k for k in range(10)], .05, .3)
    button(bus, b - .15, M("D3"), .6)
    # ---------------- day 2: ZED theme in A (xylophone), Pete cameo
    a, b = s["day2"]
    g = Grid(a, b, 120, _tr(MAIN_PROG, 4))
    main_theme(bus, g, 4, 1.0, "xylo", 1.0)
    mel(bus, Grid(L(17), L(17) + 2.0, 120), PETE, mallet_fn("glock", .3), vel=.45, tr=9 - 12)
    bus.put(b - .8, rev_cym(.8, .6))
    # ---------------- vex1: control room, VEX motif enters, cliffhanger sting on E19
    a, b = s["vex1"]
    g = Grid(a, E(19), 96, ["Dm", "Bb", "Gm", "A"])
    bus.put(a, sub_drone(M("D2"), E(19) - a, .4, 1.2, .1))
    vex_motif(bus, g, vel=.45, brass_v=.35)
    put_pattern(bus, g, [(0, .5), (1, .25), (2, .5), (3, .25)], lambda v, b_: tick(v, .3))
    bus.put(L(19), snare_roll(E(19) - L(19), .1, .55))
    hit(bus, E(19), [M("D2"), M("A2"), M("D3"), M("F3"), M("Gs3")], .95, .7, M("D2"))
    bus.put(b - .95, snare_roll(.95, .2, .7))                                                    # pickup into the march
    # ---------------- day 3: the army march (Bb 120), net -> tank -> van
    a, b = s["day3"]
    g = Grid(a, b, 120, ["Bb", "Eb", "F", "Bb"])
    march_snare(bus, g, .9)
    put_pattern(bus, g, [(0, .9), (2, .7)], lambda v, b_: kick(v))
    bassline(bus, g, [(0, 0, 1), (1, 7, .7), (2, 0, .9), (3, 7, .7)], inst="synth", vel=.7)
    mel(bus, g, MARCH, brass_fn(.02, .12), vel=.55, repeat=8)
    mel(bus, Grid(B["s11"], b, 120), MARCH, lambda m, d, v: mallet(m + 12, v, "glock", .3), vel=.35, repeat=8)
    stabs(bus, Grid(B["s11"], b, 120, ["Bb", "Eb", "F", "Bb"]), [1, 3], lambda ms, v: brass(ms, .2, vel=v, att=.01, rel=.08), vel=.45, oct_=12)
    for t in (B["drop"], B["snap"], B["fire"]): hit(bus, t, [M("As2"), M("F3"), M("As3"), M("D4")], .7, .45, M("As1"))
    bus.put(B["slide"], strings([M("F4"), M("As4"), M("D5")], B["catch"] - B["slide"], vel=.3, att=.05, rel=.02, trem=.9))
    bus.put(B["catch"] - 1.0, snare_roll(1.0, .2, .8))
    # ---------------- news: march resolves, fanfare
    a, b = s["news"]
    hit(bus, a + .1, [M("As2"), M("F3"), M("As3"), M("D4"), M("F4")], .85, .6, M("As1"))
    g = Grid(a + .6, b, 120, ["Bb", "F", "Bb", "F"])
    mel(bus, g, MARCH[:6], lambda m, d, v: xylo(m, v, .1), vel=.5)
    bassline(bus, g, [(0, 0, 1), (2, 7, .7)], vel=.7)
    bus.put(L(28) - .2, brass([M("F3"), M("As3"), M("D4")], .3, vel=.7, att=.01, rel=.1))
    bus.put(L(28) + .15, brass([M("G3"), M("C4"), M("E4")], .3, vel=.7, att=.01, rel=.1))
    bus.put(L(28) + .5, brass([M("A3"), M("D4"), M("F4")], .6, vel=.8, att=.01, rel=.3))
    # ---------------- day 4: ZED theme uneasy in C/Cm (bassoon), drone into the reveal
    a, b = s["day4"]
    g = Grid(a, b, 104, ["C", "Am", "F", "G"])
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .9), (3, 7, .6)], inst="synth", vel=.7)
    arp(bus, g, [0, 2, 1, 2], .5, lambda m, v: marimba(m, v, .2), vel=.28, oct_=12)
    mel(bus, g, MAIN, reed_fn("bassoon", -.2), vel=.55, repeat=16, tr=7 - 12)
    kit(bus, g, k=(0,), s=(2,), hats=1, hv=.1, kv=.4, sv=.3)
    bus.put(W(29, "whale"), strings([M("C3"), M("Ds3"), M("Fs3")], b - W(29, "whale") + .5, vel=.22, att=1.0, rel=.4, trem=.4))
    # ---------------- vex2: the reveal (VEX motif full), riser -> clang hit at s17-.8
    a, b = s["vex2"]
    g = Grid(a, B["whip"], 92, ["Dm", "Bb", "Gm", "A"])
    bus.put(a, sub_drone(M("D2"), B["whip"] - a + 1, .45, 1.0, .5))
    vex_motif(bus, g, vel=.55, brass_v=.5)
    taiko_pat(bus, g, .55)
    bus.put(L(31), strings([M("F4"), M("A4"), M("D5")], E(31) - L(31) + .6, vel=.18, att=.2, rel=.5))   # "I just want a cure"
    hit(bus, B["whip"], [M("D2"), M("A2"), M("D3"), M("F3")], .8, .5, M("D2"))
    bus.put(B["whip"] + .3, riser(B["s17"] - .8 - B["whip"] - .3, .55, 50, 600))
    hit(bus, B["s17"] - .8, [M("C2"), M("G2"), M("C3"), M("Ds3"), M("G3")], 1.0, .8, M("C2"))
    # ---------------- fight 2: heavy + dark, C phrygian 92 (Zed loses)
    a, b = s["fight2"]
    g = Grid(a, b, 92, ["Cm", "Db", "Cm", "Bdim"])
    taiko_pat(bus, g, 1.0, busy=True)
    put_pattern(bus, g, [(0, .7), (.75, .4), (1.5, .5), (2, .7), (3, .4), (3.5, .5)],
                lambda v, b_: brass([g.chord(b_)[0] - 12, g.chord(b_)[0] - 24], .3, vel=v, att=.01, rel=.12))
    bus.put(a, strings([M("C3"), M("G3"), M("C4")], b - a, vel=.22, att=.3, rel=.3, trem=.9))
    bus.put(a, sub_drone(M("C2"), b - a, .5, .5, .5))
    vex_motif(bus, Grid(B["s18"], b, 92), vel=.45, brass_v=.55, tr=-2)
    for t in (B["hit2"], B["land2"], B["rhit"], B["stomp"]):
        hit(bus, t, [M("C2"), M("Cs3"), M("G3")], .9, .5, M("C2"))
    bus.put(B["rocket"] - .6, riser(.6, .4, 100, 700))
    bus.put(B["stomp"] + .3, strings([M("C4"), M("Cs4"), M("G4")], B["creak"] - B["stomp"], vel=.3, att=.6, rel=.05, trem=.9))
    bus.put(E(36) + .3, brass([M("C2"), M("G2")], b - E(36), vel=.4, att=.3, rel=.8))             # defeat: low brass dies away
    # ---------------- hill: warm hilltop (Mom), ZED theme slow
    a, b = s["hill"]
    g = Grid(a, b, 76, ["F", "Dm", "Bb", "C"], 2)
    pad(bus, g, vel=.13, oct_=12, att=.6, rel=.5)
    mel(bus, g, MAIN[:6], mallet_fn("celesta", .2), vel=.4)
    mel(bus, Grid(L(37), b, 76), MAIN[6:11], reed_fn("clarinet", .1, False), vel=.35, tr=-12)
    # ---------------- vex3: Titan doubled (VEX motif bigger)
    a, b = s["vex3"]
    g = Grid(a, b, 96, ["Dm", "Bb", "Gm", "A"])
    taiko_pat(bus, g, .9)
    vex_motif(bus, Grid(L(39) - .2, b, 96), vel=.6, brass_v=.7)
    bus.put(a, sub_drone(M("D2"), b - a, .5, .8, .5))
    hit(bus, L(39), [M("D2"), M("A2"), M("D3"), M("F3"), M("As3")], .95, .7, M("D2"))
    # ---------------- idea: realisation -> lightbulb -> build into the rematch
    a, b = s["idea"]
    g = Grid(a, b, 120, ["Bm", "G", "D", "A"])
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: pizz(m, v, pan=-.2), vel=.5, oct_=0)
    tl = W(40, "Steel")
    harp_arp(bus, tl, [M("D5") + k for k in (0, 4, 7, 12, 16, 19, 24)], .05, .35)
    bus.put(tl, mallet(M("A6"), .6, "glock"))
    bus.put(tl, strings([M("D4"), M("Fs4"), M("A4")], b - tl, vel=.25, att=(b - tl) * .8, rel=.05, bright=1.2))
    bus.put(b - 1.2, snare_roll(1.2, .15, .8)); bus.put(b - 1.2, rev_cym(1.2, .7))
    # ---------------- rematch: the brass anthem, D 132
    a, b = s["rematch"]
    hit(bus, a, [M("D2"), M("A2"), M("D3"), M("Fs3"), M("A3")], .95, .8, M("D2"))
    g = Grid(a, B["jump"], 132, _tr(MAIN_PROG, 9))
    march_snare(bus, g, .8)
    put_pattern(bus, g, [(0, .9), (2, .7), (2.5, .5)], lambda v, b_: kick(v))
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .85), (3, 7, .6)], inst="synth", vel=.8)
    mel(bus, g, MAIN, brass_fn(.02, .15), vel=.6, repeat=16, tr=9 - 12)
    mel(bus, g, MAIN, lambda m, d, v: mallet(m + 12, v, "glock", .3), vel=.3, repeat=16, tr=9 - 12)
    pad(bus, g, vel=.14, oct_=12, att=.3, rel=.3)
    for t in B["stepT"]: bus.put(t, timpani(M("D2"), .7))
    bus.put(B["bolt"], brass([M("Fs3"), M("A3"), M("D4")], .3, vel=.8, att=.005, rel=.1))
    hit(bus, B["jump"], [M("D2"), M("A2"), M("D3"), M("Fs3"), M("A3"), M("D4")], 1.0, .7, M("D2"))
    bus.put(B["jump"] + .1, strings([M("A4"), M("D5"), M("Fs5")], b - B["jump"], vel=.35, att=.2, rel=.02, trem=.9))
    bus.put(B["jump"] + .2, riser(b - B["jump"] - .2, .55, 80, 900))
    # ---------------- pod: triumphant finish
    a, b = s["pod"]
    g = Grid(a, b, 120, ["D", "G", "A", "D"], 2)
    bassline(bus, g, [(0, 0, 1), (1, 7, .6), (2, 0, .85), (3, 7, .6)], vel=.75)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: marimba(m, v, .2), vel=.3, oct_=12)
    mel(bus, Grid(L(47), b, 120), PETE, reed_fn("clarinet", .2), vel=.5, tr=2)
    hit(bus, B["podcatch"], [M("D3"), M("A3"), M("D4"), M("Fs4")], .8, .5, M("D2"))
    button(bus, b - .4, M("D3"), .85)
    # ---------------- day 6: dawn beach, fragile
    a, b = s["day6"]
    g = Grid(a, b, 72, ["Am", "Fmaj7", "C", "G"])
    pad(bus, g, vel=.14, oct_=0, att=1.0, rel=.6)
    arp(bus, g, [0, 2, 1, 2], 1, lambda m, v: mallet(m, v, "celesta", .3), vel=.25, oct_=24)
    # ---------------- woozy: the faint, detuned and sinking
    a, b = s["woozy"]
    for k, ch_ in enumerate((["A3", "C4", "E4", "G4"], ["Gs3", "B3", "E4"], ["G3", "As3", "D4", "F4"], ["Fs3", "A3", "Cs4"])):
        t = a + k * (b - a) / 4
        bus.put(t, wobble_pad(tuple(M(x) for x in ch_), (b - a) / 4 + .2, .45 + .1 * k, .02 + .008 * k))
    for k in range(int((b - a) / .45)):
        bus.put(a + .2 + k * .45, mallet(M(["E6", "D6", "C6", "B5", "A5", "G5"][k % 6]) - .3 * k / 3, .2, "celesta", .4 * (-1) ** k))
    bus.put(B["fall"], riser(b - B["fall"], .4, 300, 60))                                           # falling
    # ---------------- flat: relief
    a, b = s["flat"]
    g = Grid(a, b, 84, ["F", "Bb"], 2)
    pad(bus, g, vel=.12, oct_=12, att=.6, rel=.5)
    mel(bus, g, [(0, "A5", .5), (.5, "C6", .5), (1, "F6", 1), (2, "E6", .5), (2.5, "D6", .5), (3, "C6", 1)],
        mallet_fn("celesta", .2), vel=.4, repeat=8)
    # ---------------- ocean: calm pads, harp, celesta
    a, b = s["ocean"]
    g = Grid(a, b, 66, ["Fmaj7", "Cmaj9", "Dm7", "Bbmaj7"])
    pad(bus, g, vel=.16, oct_=0, att=2.0, rel=1.2, bright=.6)
    bus.put(a, sub_drone(M("F1"), b - a, .3, 3.0, 1.0))
    bb = 0
    while g.ok(bb):
        harp_arp(bus, g.t(bb) + .1, [m + 12 for m in g.chord(bb)] + [m + 24 for m in g.chord(bb)], .11, .22)
        bb += 4
    mel(bus, Grid(L(59) - .4, L(59) + 2.5, 120), MAIN[:6], lambda m, d, v: mallet(m, v, "celesta", .2), vel=.4)   # Island gains
    mel(bus, Grid(L(60), L(60) + 2.0, 120), PETE, mallet_fn("glock", .3), vel=.35, tr=5)
    # ---------------- day 8: airy, cold tease
    a, b = s["day8"]
    g = Grid(a, b, 60, ["Em9", "Cmaj9", "Am9", "Gadd9"])
    bb = 0
    while g.ok(bb):
        d = min(4 * g.B, b - g.t(bb))
        bus.put(g.t(bb), glass_pad(tuple(m + 24 for m in g.chord(bb)), d + .3, .5))
        bb += 4
    for k in range(int((b - a) / 1.6)):
        bus.put(a + .8 + k * 1.6, mallet(M(["B6", "Fs6", "E7", "D6"][k % 4]), .14, "celesta", .5 * (-1) ** k))
    bus.put(a, strings([M("E5"), M("B5")], b - a, vel=.1, att=3.0, rel=.2, bright=1.4))
    # ---------------- sting (end card): fanfare + sustained swell to the last frame
    t = s["sting"][0] + .16
    bus.put(t - .16, brass([M("D4")], .13, vel=.8, att=.005, rel=.04)); bus.put(t - .16, pizz(M("D4"), .9))
    bus.put(t, brass([M("G2"), M("D3"), M("G3"), M("B3"), M("D4"), M("G4")], 1.4, vel=1.0, att=.01, rel=.8))
    bus.put(t, timpani(M("G2"), 1.0)); bus.put(t, crash(.8, 0, 2.2)); bus.put(t, kick(.9)); bus.put(t, taiko(.9, 50.0))
    bus.put(t, mallet(M("G6"), .6, "glock")); bus.put(t + .06, mallet(M("D7"), .45, "glock"))
    tail = T.dur - (t + .6)
    if tail > .5:
        bus.put(t + .6, strings([M("G3"), M("D4"), M("G4"), M("B4"), M("D5")], tail + .2, vel=.33, att=tail * .6, rel=.4, bright=.8))
        bus.put(t + .6, glass_pad((M("B5"), M("D6"), M("Fs6")), tail, .35))
    stops = [(a_, b_) for a_, b_, _ in stops3]
    return s, stops


SEC_GAIN = {"night": -2, "hill": -3, "day6": -2, "flat": -2, "ocean": -1, "day8": -1, "sting": 2,
            "fight2": -.5, "rematch": -2.0, "hook": 0, "day3": -1.5}
