"""score.py -- original comedic underscore for W05 "10x Gravity II" (length + all section times from design.Timeline).

    from score import build_score
    mus, stops = build_score(N, T)     # (2, N) float, un-normalised, hard stops applied; stops = [(t0, t1)]

Style: upbeat YouTube-explainer cartoon band, grown out of the W04 orchestra (same pizzicato, strings, brass,
bassoon/clarinet, celesta/glock, timpani) plus marimba, xylophone, drum kit (kick/snare/hats/clap/crash/tamb)
and a muted "wah" trombone. Everything is synthesised here (no samples).

Story map (anchors in brackets; see SECTIONS in build_score):
  intro      0 -> "Tonight"            F major lullaby: celesta + soft marimba, 84 BPM
  shock      "Tonight" -> bass_hit     low tremolo + riser into a D-minor brass/timpani hit
  day1       hit -> "lights out!"      D minor sneaky pizz groove 108 BPM (bassoon motif), body cutaway adds
                                       urgency, MG builds with tremolo + riser -> HARD STOP (lights out)
  facts      "Pilots" -> 38.25         D minor info groove, Stapp swell, REAL LIFE stab -> STOP ("toast")
  cheat      "So we cheat" -> fall     F major tiptoe pizz, kitchen glock, strain -> STOP before the floor breaks
  plod       body cut -> "Bump"        G minor grumpy plod (tuba + bassoon) -> STOP for the three bumps
  pete1      door -> package drop      light walking pizz + clarinet -> STOP (package through the porch)
  week       "Week one" -> rug         C major bounce 112 BPM, kit + marimba + clarinet (montage builds),
                                       Brock swagger stabs -> STOP for "That is a rug." -> resume -> STOP (Pete pancake)
  month1     "Month one" -> month 6    D major build: marimba+pizz -> kit + pad -> brass swell on "standing"
  month6     "Month six" -> "Year one" D major swagger (half-time, brass stabs), sled = light, snare fill
  year1      "Year one" -> "Ready"     triumphant 120 BPM full band + brass fanfare
  wrestle    "Ready" -> table breaks   snare roll + tremolo crescendo -> HARD STOP on the SLAM
  table      "Table" -> "also"         sad-trombone wah button (after drumroll_short) -> silence
  return     "And then..." -> scratch  mysterious tremolo + reverse swell -> RECORD-SCRATCH STOP
  wonder     scratch -> "up-"          airy D lydian: celesta, harp arps, high pad (no drums)
  flight     "WHOAAAA" -> rooftop      heroic 126 BPM, D-Bb-C-D, brass fanfare, toms, crash on landing
  rooftop    "Package" -> drumroll     golden-hour G major chill (marimba strum, glock) -> STOP for the drumroll
  reveal     ding -> "Next time"       light G major
  teaser     "Next time" -> suction    accelerating pizz + tremolo + riser (cut on reverse_suction)
  float      suction -> end_sting      weightless celesta/pad; music STOPS on end_sting (the sting is an SFX)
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


# ---------------------------------------------------------------- the sections
def build_sections(bus, T):
    W, L, E, C = T.W, T.L, T.E, T.C
    s = {}   # name -> (t0, t1) for verify.py
    # ---------------------------------------------------------------- intro: lullaby
    t_tonight = W(2, "tonight")
    g = Grid(0.15, t_tonight - .1, 84, ["F", "Dm", "Bb", "C"], 2)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: marimba(m, v, -.2), vel=.28, oct_=0)
    bassline(bus, g, [(0, 0, 1), (2, 0, .8)], vel=.55)
    melody(bus, g, [(0, "C5", 1), (1, "A4", 1), (2, "F4", 1), (3, "A4", 1), (4, "As4", 1), (5, "D5", 1),
                    (6, "C5", 1.5)], mallet_fn("celesta", .25), vel=.42)
    bus.put(g.t(0), strings([M("F3"), M("A3"), M("C4")], g.t1 - g.t0, vel=.14, att=1.5, rel=.4, bright=.4))
    s["intro"] = (0, t_tonight)
    # ---------------------------------------------------------------- shock: into the 10G hit
    t_hit = C("bass_hit", 0, W(2, "ten"))
    bus.put(t_tonight - .05, strings([M("D2"), M("A2")], t_hit - t_tonight + .1, vel=.35, att=.3, rel=.02, trem=.9))
    bus.put(t_tonight - .05, riser(t_hit - t_tonight + .05, .45, 60, 500))
    bus.put(t_hit, brass([M("D2"), M("A2"), M("D3"), M("F3")], 1.3, vel=.95, att=.01, rel=.6))
    bus.put(t_hit, timpani(M("D2"), .95)); bus.put(t_hit, crash(.6)); bus.put(t_hit, pizz(M("D2"), 1.0))
    s["shock"] = (t_tonight, t_hit + 1)
    # ---------------------------------------------------------------- day 1: sneaky D minor
    t_lights = W(6, "lights") - .05
    t0 = t_hit + 1.0
    g = Grid(t0, 17.4, 108, ["Dm", "Dm", "Gm", "A7"])
    bassline(bus, g, [(0, 0, 1), (1.5, 0, .6), (2, 7, .8), (3.5, -1, .6)], vel=.85)
    stabs(bus, g, [.5, 1.5, 2.5, 3.5], lambda ms, v: sum(marimba(m, v * .6, .25) for m in ms[:3]), vel=.5, oct_=12)
    put_pattern(bus, g, [(1, .55), (3, .55)], lambda v, b: woodblock(v))
    kit(bus, g, k=(0,), s=(), hats=.5, hv=.12, kv=.35)
    melody(bus, g, [(4, "D3", .5), (5, "F3", .5), (5.5, "E3", .5), (6.5, "D3", .5), (7, "A2", 1),
                    (12, "D3", .5), (12.5, "E3", .5), (13, "F3", .5), (14, "G3", .5), (14.5, "Gs3", .5), (15, "A3", .7)],
           reed_fn("bassoon"), vel=.75, repeat=16)
    # body cutaway: urgency (16th shaker, short strings, snare, timpani)
    g = Grid(17.4, 24.35, 108, ["Dm", "Bb", "Gm", "A7"])
    bassline(bus, g, [(0, 0, 1), (1, 0, .6), (2, 0, .9), (3, 0, .6)], vel=.85)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: strings([m], .14, vel=v, att=.005, rel=.05, bright=.9, spread=.2), vel=.45, oct_=12)
    put_pattern(bus, g, [(i * .25, .25 if i % 2 else .4) for i in range(16)], lambda v, b: shaker(v))
    kit(bus, g, k=(0, 2), s=(1, 3), hats=0, kv=.5, sv=.3)
    put_pattern(bus, g, [(0, .6)], lambda v, b: timpani(g.chord(b)[0] - 12, v))
    t_man = W(5, "manager")
    bus.put(t_man, brass([M("A2"), M("Cs3"), M("G3")], .5, vel=.8, att=.01, rel=.2)); bus.put(t_man, crash(.35))
    # MG heart->brain: tremolo build + riser -> STOP
    g = Grid(24.35, t_lights, 108, ["Dm", "Bb", "Gm", "A7"])
    bassline(bus, g, [(0, 0, 1), (.5, 0, .5), (1, 0, .8), (1.5, 0, .5), (2, 0, .9), (2.5, 0, .5), (3, 0, .8), (3.5, 0, .5)], vel=.8)
    arp(bus, g, [0, 2, 1, 2], .5, lambda m, v: pizz(m, v, pan=.3), vel=.5, oct_=12)
    kit(bus, g, k=(0, 2), s=(1, 3), hats=.5, hv=.15, kv=.55, sv=.35)
    bus.put(27.0, strings([M("A3"), M("D4"), M("F4")], t_lights - 27.0 + .2, vel=.45, att=1.5, rel=.02, trem=.85))
    bus.put(t_lights - 2.6, riser(2.6, .5, 90, 700))
    fill(bus, t_lights - .9, t_lights - .05)
    s["day1"] = (t0, t_lights)
    # ---------------------------------------------------------------- facts: info groove
    t_f0 = W(6, "pilots") - .05; t_toast = 38.25
    g = Grid(t_f0, t_toast, 108, ["Dm", "C", "Bb", "A"])
    kit(bus, g, k=(0, 2), s=(1, 3), hats=.5, hv=.16, kv=.55, sv=.3, clap_on=True)
    bassline(bus, g, [(i * .5, 0 if i % 4 != 3 else 12, 1 if i % 2 == 0 else .6) for i in range(8)], inst="synth", vel=.6)
    arp(bus, g, [0, 1, 2, 3, 2, 1], .5, lambda m, v: marimba(m, v, .25), vel=.32, oct_=12)
    t_st = W(6, "stapp")
    bus.put(t_st, brass([M("D3"), M("A3")], W(7, "real") - t_st, vel=.5, att=2.0, rel=.1))
    for k in range(int((W(7, "real") - t_st) / (g.B / 2))): bus.put(t_st + k * g.B / 2, timpani(M("A2"), round(.2 + .02 * k, 2)))
    t_real = W(7, "real")
    bus.put(t_real, brass([M("D2"), M("A2"), M("D3"), M("F3")], .9, vel=.9, att=.01, rel=.3))
    bus.put(t_real, timpani(M("D2"), .9)); bus.put(t_real, crash(.4))
    s["facts"] = (t_f0, t_toast)
    # ---------------------------------------------------------------- cheat: F major tiptoe -> kitchen -> strain
    t_so = W(7, "so"); t_fall = C("floor_break", 0, W(10, "one")) - .08
    t_strain = C("strain", 0, W(9, "can't"))
    g = Grid(t_so, t_strain, 108, ["F", "C7", "F", "C7"])
    bassline(bus, g, [(0, 0, 1), (2, 7, .8)], vel=.75)
    put_pattern(bus, g, [(1, .45), (3, .45)], lambda v, b: woodblock(v, 1150, -.3))
    melody(bus, g, [(0, "C4", .4), (.5, "Cs4", .4), (1, "D4", .4), (2, "A4", .4), (2.5, "G4", .4), (3, "F4", .4),
                    (4, "E4", .4), (4.5, "F4", .4), (5, "G4", .4), (6, "C4", .4), (7, "E4", .4)],
           lambda m, d, v: pizz(m, v, pan=.25), vel=.6, repeat=8)
    melody(bus, g, [(4, "F5", .5), (4.5, "A5", .5), (5, "C6", 1)], mallet_fn("glock", -.3), vel=.35, repeat=None)
    t_bk = W(8, "breakfast")
    for k, m in enumerate(["C6", "A5", "F5", "C6"]): bus.put(t_bk + k * .14, mallet(M(m), .35, "glock", pan=.3))
    g = Grid(t_strain, t_fall, 108, ["Bb", "Bbm", "F", "C7"], 4)
    bus.put(t_strain, reed(M("As1") + 12, (t_fall - t_strain) * .55, .6, "bassoon", stacc=False))
    bus.put(t_strain + (t_fall - t_strain) * .55, reed(M("A1") + 12, (t_fall - t_strain) * .45 - .05, .6, "bassoon", stacc=False))
    put_pattern(bus, g, [(0, .6), (2, .5)], lambda v, b: pizz(g.chord(b)[0] - 12, v))
    bus.put(t_strain, strings([M("As3"), M("D4"), M("F4")], t_fall - t_strain, vel=.25, att=1.0, rel=.02, trem=.5))
    s["cheat"] = (t_so, t_fall)
    # ---------------------------------------------------------------- plod: body + stairs (G minor)
    t_p0 = 50.45; t_bump = W(12, "bump") - .05
    g = Grid(t_p0, t_bump, 96, ["Gm", "Gm", "Cm", "D"])
    put_pattern(bus, g, [(0, .75), (2, .6)], lambda v, b: brass([g.chord(b)[0] - 12], .45, vel=v, att=.02, rel=.15))
    put_pattern(bus, g, [(1, .4), (3, .4)], lambda v, b: sum(pizz(m + 12, v * .6) for m in g.chord(b)))
    melody(bus, g, [(0, "G3", .5), (1, "As3", .5), (1.5, "A3", .5), (2, "G3", .5), (3, "D3", .9),
                    (4, "Ds3", .5), (5, "D3", .5), (6, "C3", .5), (7, "D3", .9)], reed_fn("bassoon"), vel=.7, repeat=8)
    kit(bus, g, k=(0, 2), s=(), hats=0, kv=.4)
    # descending xylophone "storeys" gag on "ten-storey adventure"
    tt = W(12, "adventure")
    for k in range(6): bus.put(tt + k * .09, xylo(M("G5") - [0, 2, 3, 5, 7, 8][k], .4, .2))
    s["plod"] = (t_p0, t_bump)
    # ---------------------------------------------------------------- Pete #1: light walk
    t_d = 61.55; t_drop = C("floor_break", 1, E(15)) - .05
    g = Grid(t_d, t_drop, 96, ["Bb", "Gm", "Eb", "F"])
    bassline(bus, g, [(0, 0, 1), (1, 4, .7), (2, 7, .8), (3, 4, .7)], vel=.7)
    melody(bus, g, [(0, "D4", .4), (.5, "F4", .4), (1, "As4", .8), (2, "A4", .4), (2.5, "G4", .4), (3, "F4", .8)],
           reed_fn("clarinet", .25), vel=.6, repeat=4)
    put_pattern(bus, g, [(1, .35), (3, .35)], lambda v, b: tick(v, .4))
    bus.put(W(14, "pen") , strings([M("Ds3"), M("G3"), M("As3")], 1.0, vel=.2, att=.2, rel=.4))
    s["pete1"] = (t_d, t_drop)
    # ---------------------------------------------------------------- week 1 montage: C major bounce (builds)
    t_w = W(16, "week") - .03; t_rug = E(20) + .05; t_rug_end = 91.55; t_pan = C("pizza_box", 0, W(23, "fragile")) - .02
    g = Grid(t_w, t_rug, 112, ["C", "Am", "F", "G"])
    bassline(bus, g, [(0, 0, 1), (1, 7, .7), (2, 12, .8), (3, 7, .7), (3.5, 9, .5)], vel=.8)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: marimba(m, v, .25), vel=.32, oct_=12, accent=[1, .7, .85, .7])
    kit(bus, g, k=(0, 2.5), s=(1, 3), hats=.5, hv=.18, kv=.55, sv=.4)
    melody(bus, g, [(0, "E4", .5), (.5, "G4", .5), (1, "C5", .5), (2, "B4", .5), (2.5, "A4", .5), (3, "G4", 1),
                    (4, "A4", .5), (4.5, "C5", .5), (5, "F5", .5), (6, "E5", .5), (6.5, "D5", .5), (7, "C5", 1)],
           reed_fn("clarinet", -.25), vel=.55, repeat=16)
    gb = Grid(78.73, t_rug, 112, ["C", "Am", "F", "G"])       # kitchen + street: claps, tambourine, brass stabs
    gb.t0 = t_w; gb.t1 = t_rug
    put_pattern(bus, gb, [(1, .35), (3, .35)], lambda v, b: clap(v) if gb.t(b) > 78.7 else np.zeros((2, 1)))
    put_pattern(bus, gb, [(3.5, .5)], lambda v, b: brass([m + 12 for m in gb.chord(b)], .22, vel=v, att=.01, rel=.08)
                if gb.t(b) > 83.0 else np.zeros((2, 1)))
    s["week"] = (t_w, t_rug)
    g = Grid(t_rug_end, t_pan, 112, ["F", "G", "C", "C"])
    bassline(bus, g, [(0, 0, 1), (1, 7, .7), (2, 12, .8), (3, 7, .7)], vel=.8)
    kit(bus, g, k=(0, 2.5), s=(1, 3), hats=.5, hv=.18, kv=.55, sv=.4)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: xylo(m, v, .25), vel=.3, oct_=12)
    s["week_b"] = (t_rug_end, t_pan)
    # ---------------------------------------------------------------- month 1: D major build
    t_m1 = W(24, "month") - .03; t_m6 = W(27, "month") - .1; t_st2 = W(25, "standing")
    g = Grid(t_m1, t_m6, 112, ["D", "Bm", "G", "A"])
    arp(bus, g, [0, 1, 2, 1, 0, 1, 2, 3], .5, lambda m, v: marimba(m, v, .2), vel=.3, oct_=12)
    bassline(bus, g, [(0, 0, 1), (1.5, 0, .6), (2, 7, .8), (3, 7, .6)], vel=.75)
    bstart = int(np.ceil((103.3 - t_m1) / g.B / 4)) * 4
    sub = Grid(g.t(bstart), 112.3, 112, ["D", "Bm", "G", "A"])
    kit(bus, sub, k=(0, 2), s=(1, 3), hats=.5, hv=.16, kv=.5, sv=.32)
    pad(bus, sub, vel=.22, oct_=12, att=.4, rel=.4, bright=.7)
    bus.put(t_st2 - .02, brass([M("D3"), M("A3"), M("D4"), M("Fs4")], 2.2, vel=.75, att=.04, rel=.8))
    bus.put(t_st2 - .02, crash(.45)); bus.put(t_st2 - .02, timpani(M("D2"), .7))
    melody(bus, Grid(t_st2 + 2.2, 112.3, 112), [(0, "A4", 1), (1, "B4", 1), (2, "D5", 2)], brass_fn(.05, .3), vel=.45)
    # body + bark: no drums, pizz + pad
    sub = Grid(112.3, t_m6, 112, ["G", "A", "D", "D"])
    pad(bus, sub, vel=.2, oct_=12, att=.3, rel=.4, bright=.6)
    bus.put(W(26, "bark"), mallet(M("D6"), .4, "glock")); bus.put(W(26, "bark"), pizz(M("D3"), .8))
    s["month1"] = (t_m1, t_m6)
    # ---------------------------------------------------------------- month 6: swagger (half-time)
    t_y1 = W(33, "year") - .05; t_sled = 131.53
    g = Grid(t_m6, t_sled, 104, ["D", "G", "D", "A7"])
    kit(bus, g, k=(0, 2.5), s=(2,), hats=.5, hv=.2, kv=.6, sv=.5, swing=.25)
    bassline(bus, g, [(0, 0, 1), (1, 4, .7), (1.5, 5, .6), (2, 7, .9), (3, 9, .7), (3.5, 10, .6)], vel=.8)
    stabs(bus, g, [1.5, 3.5], lambda ms, v: brass(ms, .2, vel=v, att=.01, rel=.08), vel=.5, oct_=12)
    melody(bus, g, [(0, "Fs4", .5), (.5, "A4", .5), (1, "D5", 1), (2.5, "Cs5", .5), (3, "B4", .5), (3.5, "A4", 1),
                    (8, "G4", .5), (8.5, "B4", .5), (9, "D5", 1), (10.5, "E5", .5), (11, "Cs5", 1)],
           reed_fn("clarinet", -.25), vel=.5, repeat=16)
    t_purse = W(30, "purse")
    for k, m in enumerate(["D5", "Fs5", "A5", "D6"]): bus.put(t_purse + .3 + k * .08, mallet(M(m), .35, "glock", .3))
    g = Grid(t_sled, t_y1 - 1.0, 104, ["G", "A", "D", "D"])
    bassline(bus, g, [(0, 0, 1), (2, 7, .7)], vel=.7)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: marimba(m, v, .2), vel=.28, oct_=12)
    fill(bus, t_y1 - 1.0, t_y1 - .03)
    s["month6"] = (t_m6, t_y1)
    # ---------------------------------------------------------------- year 1: triumphant
    t_ready = W(34, "ready") - .05; t_slam = C("wood_crack", 0, W(36, "noodle")) - .03
    g = Grid(t_y1, t_ready, 120, ["D", "G", "Bm", "A"])
    bus.put(t_y1, crash(.6)); bus.put(t_y1, timpani(M("D2"), .9))
    kit(bus, g, k=(0, 1, 2, 3), s=(1, 3), hats=.5, hv=.2, kv=.55, sv=.5, clap_on=True, tamb_on=True)
    bassline(bus, g, [(i * .5, 0 if i % 2 == 0 else 12, 1 if i % 2 == 0 else .6) for i in range(8)], inst="synth", vel=.65)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: strings([m], .16, vel=v, att=.005, rel=.06, bright=.9, spread=.2), vel=.4, oct_=12)
    pad(bus, g, vel=.22, oct_=12, att=.2, rel=.3)
    melody(bus, g, [(0, "D4", .5), (.5, "Fs4", .5), (1, "A4", 1.5), (3, "Fs4", .5), (3.5, "A4", .5),
                    (4, "B4", 1.5), (6, "A4", .5), (6.5, "G4", .5), (7, "Fs4", 1),
                    (8, "Fs4", .5), (8.5, "A4", .5), (9, "D5", 1.5), (11, "Cs5", .5), (11.5, "B4", .5),
                    (12, "Cs5", 1.5), (14, "E5", 1.5)], brass_fn(.03, .2), vel=.6, repeat=16)
    s["year1"] = (t_y1, t_ready)
    # ---------------------------------------------------------------- arm wrestle: roll + tremolo -> SLAM stop
    bus.put(t_ready, snare_roll(t_slam - t_ready + .05, .12, .75))
    bus.put(t_ready, strings([M("A2"), M("E3"), M("A3"), M("Cs4")], t_slam - t_ready + .1, vel=.4, att=1.2, rel=.02, trem=.9))
    bus.put(t_ready, sub_drone(M("A1"), t_slam - t_ready + .1, .5, att=1.0, rel=.02))
    for k in range(int((t_slam - t_ready) / .25)): bus.put(t_ready + k * .25, timpani(M("A2"), round(.2 + .03 * k, 2)))
    s["wrestle"] = (t_ready, t_slam)
    # ---------------------------------------------------------------- table: sad trombone button
    t_tab = W(37, "table") - .05; t_also = W(37, "also", end=True)
    t_wah = W(37, "destroyed", end=True) + .05
    for k, (m, d) in enumerate([("D4", .38), ("Cs4", .38), ("C4", .38), ("B3", 1.1)]):
        bus.put(t_wah + k * .4, trombone_wah(M(m), d, .7))
    bus.put(W(37, "ego") - .02, pizz(M("D3"), .9)); bus.put(W(37, "ego") - .02, pizz(M("D2"), .9))
    s["table"] = (t_tab, t_also + .25)
    # ---------------------------------------------------------------- gravity returns: tremolo -> record scratch
    t_and = 156.45; t_scr = C("record_scratch", 0, W(38, "normal"))
    bus.put(t_and, strings([M("D4"), M("A4"), M("E5")], t_scr - t_and + .1, vel=.35, att=1.5, rel=.02, trem=.7))
    bus.put(t_and, sub_drone(M("D2"), t_scr - t_and + .1, .4, att=1.0, rel=.02))
    for k in range(int((t_scr - t_and) / .45)):
        bus.put(t_and + .2 + k * .45, mallet(M(["A5", "E6", "D6", "A6", "Fs6", "E6", "B5", "Cs6"][k % 8]), .25, "celesta", .35 * (-1) ** k))
    rev = crash(.5, 0, 2.0)[:, ::-1]
    bus.put(t_scr - rev.shape[1] / SR, rev)
    s["return"] = (t_and, t_scr)
    # ---------------------------------------------------------------- wonder: airy D lydian
    t_wo = t_scr + .45; t_up = W(40, "up")
    g = Grid(t_wo, t_up, 80, ["D", "E", "D", "E"])
    for b in range(0, g.nbeats(), 4):
        if g.ok(b): harp_arp(bus, g.t(b), [M(x) for x in (["D4", "Fs4", "A4", "Cs5", "E5"] if (b // 4) % 2 == 0 else ["E4", "Gs4", "B4", "D5", "Fs5"])], .08, .35)
    bus.put(t_wo, strings([M("D4"), M("A4"), M("Cs5"), M("E5")], (t_up - t_wo) * .5 + .3, vel=.22, att=.8, rel=.6, bright=.6))
    bus.put(t_wo + (t_up - t_wo) * .5, strings([M("E4"), M("Gs4"), M("B4"), M("Fs5")], (t_up - t_wo) * .5, vel=.22, att=.6, rel=.2, bright=.6))
    melody(bus, g, [(1, "A5", 1), (2, "Gs5", 1), (3, "Fs5", 2), (6, "E5", 1), (7, "Cs6", 2)], mallet_fn("celesta", .2), vel=.4, repeat=8)
    s["wonder"] = (t_wo, t_up)
    # ---------------------------------------------------------------- flight: heroic
    t_fl = W(40, "whoa"); t_roof = 178.75
    g = Grid(t_fl, t_roof, 126, ["D", "Bb", "C", "D"])
    bus.put(t_fl, crash(.7)); bus.put(t_fl, timpani(M("D2"), 1.0))
    kit(bus, g, k=(0, 1.5, 2), s=(1, 3), hats=.5, hv=.22, kv=.6, sv=.5, open_hat=3.5)
    bassline(bus, g, [(i * .5, 0 if i % 2 == 0 else 12, 1 if i % 2 == 0 else .7) for i in range(8)], inst="synth", vel=.65)
    arp(bus, g, [0, 1, 2, 1], .5, lambda m, v: strings([m], .16, vel=v, att=.005, rel=.06, bright=1.0, spread=.2), vel=.42, oct_=12)
    pad(bus, g, vel=.24, oct_=12, att=.15, rel=.3, bright=.9)
    melody(bus, g, [(0, "A4", 1.5), (1.5, "D5", .5), (2, "Fs5", 2), (4, "F5", 1.5), (5.5, "D5", .5), (6, "As4", 2),
                    (8, "C5", 1.5), (9.5, "E5", .5), (10, "G5", 2), (12, "Fs5", 3.5)], brass_fn(.03, .25), vel=.62, repeat=16)
    t_land = C("boing", 1, W(42, "roofs"))
    bus.put(t_land, crash(.55)); bus.put(t_land, timpani(M("D2"), .8))
    t_end = W(42, "estimating") + .25
    bus.put(t_end, brass([M("D3"), M("A3"), M("D4"), M("Fs4")], t_roof - t_end, vel=.8, att=.01, rel=.3))
    bus.put(t_end, crash(.5)); bus.put(t_end, timpani(M("D2"), .9))
    s["flight"] = (t_fl, t_roof)
    # ---------------------------------------------------------------- rooftop: golden-hour chill
    t_r0 = W(43, "package") + .6; t_roll = C("drumroll", 0, W(46, "ladder")); t_ding = C("ding", 0, t_roll + 2.8)
    t_next = W(50, "next") - .05; t_suc = C("reverse_suction", 0, W(50, "off")); t_sting = C("end_sting", 0, E(51) + .3)
    for a, b, nm in ((t_r0, t_roll, "rooftop"), (t_ding, t_next, "reveal")):
        g = Grid(a, b, 100, ["G", "Em", "C", "D"])
        bassline(bus, g, [(0, 0, 1), (1.5, 7, .6), (2, 7, .8), (3, 12, .5)], vel=.65)
        stabs(bus, g, [.5, 1.5, 2.5, 3.5], lambda ms, v: sum(marimba(m, v * .5, .2) for m in ms[:3]), vel=.45, oct_=12)
        kit(bus, g, k=(0, 2.5), s=(), hats=.5, hv=.12, kv=.35)
        put_pattern(bus, g, [(1, .25), (3, .25)], lambda v, b: tick(v, -.3))
        melody(bus, g, [(0, "B4", .5), (.5, "D5", .5), (1, "G5", 1), (3, "Fs5", .5), (4, "E5", 1), (6, "D5", 2)],
               mallet_fn("glock", .3), vel=.32, repeat=8)
        s[nm] = (a, b)
    bus.put(t_ding, mallet(M("G5"), .45, "glock")); bus.put(t_ding + .12, mallet(M("D6"), .45, "glock"))
    # teaser: accelerating pizz + tremolo + riser, cut on the suction
    d = t_suc - t_next
    k = 0
    while True:
        tt = t_next + d * (1 - (1 - k / 16) ** 1.6) if k < 16 else None
        if tt is None or tt >= t_suc - .05: break
        bus.put(tt, pizz(M("D3") + [0, 3, 7, 12][k % 4] + (k // 4) * 2, round(.5 + .03 * k, 2), pan=.2))
        k += 1
    bus.put(t_next, strings([M("D3"), M("A3"), M("D4")], d + .05, vel=.25, att=d * .7, rel=.01, trem=.9))
    bus.put(t_next, riser(d, .28, 80, 900))
    s["teaser"] = (t_next, t_suc)
    # float: weightless
    t_fl0 = t_suc + .1
    bus.put(t_fl0, strings([M("D4"), M("Gs4"), M("Cs5")], t_sting - t_fl0, vel=.18, att=.6, rel=.05, bright=.5))
    for k in range(int((t_sting - t_fl0) / .3)):
        bus.put(t_fl0 + k * .3 + .05, mallet(M(["Cs6", "Gs5", "D6", "A5", "E6", "Fs5"][k % 6]), .2, "celesta", .4 * (-1) ** k))
    s["float"] = (t_fl0, t_sting)
    stops = [(t_lights, t_f0), (t_toast, t_so - .02), (t_fall, t_p0), (t_bump, t_d), (t_drop, t_w),
             (t_rug, t_rug_end), (t_pan, t_m1), (t_slam, t_tab), (t_also + .25, t_and),
             (t_scr + .05, t_wo), (t_roof, t_r0), (t_roll, t_ding), (t_sting, T.dur + 1)]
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


SEC_GAIN = {"flight": -3, "year1": -2, "month6": 2, "pete1": 2, "week_b": 2.5, "teaser": -2, "reveal": -1}   # dB balance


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
