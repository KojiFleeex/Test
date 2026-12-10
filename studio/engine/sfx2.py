"""sfx2 -- procedurally synthesized, physically-inspired sound effects (v2).

    from sfx2 import sfx as sfx2
    x = sfx2("clang")            # float32 mono, 48 kHz
    x = sfx2("steps", dur=4.0, seed=3)

Design rules applied to every effect (see _finish):
  * DC / sub-rumble removed (2nd-order high-pass at 25-40 Hz)
  * "anti-harsh" EQ: broad -3.5 dB bell at ~4.5 kHz (3-8 kHz region) + gentle
    2nd-order low-pass (per effect, 6-12 kHz)
  * raised-cosine fade-in (>= 1 ms) and fade-out (>= 8 ms) -> no clicks
  * loudness-normalised: the *max momentary loudness* (400 ms K-weighted window,
    ITU BS.1770 / EBU R128 "momentary") is set to a per-effect target in LUFS
    (table LOUD below), then the sample peak is capped at PEAK_CAP (-4.4 dBFS).
    For very short transients (tick, crack, pop...) the peak cap usually wins,
    which keeps them perceptually in line with the rest.

Loudness classes (max momentary LUFS, before the cue "gain" in cues.json):
  big    -18 : boom, shatter, slam
  medium -20 : whoosh, whoosh_down, riser, clang, thud, crack, pop_big, boing,
               press, sizzle, rewind, fail, chime, notif, clunk, reelstop
  soft   -23..-26 : pop, ting, tick, desat, sparkle, steps, bubbles, counter,
               reel, clockspin, tick_loop, laughs (-26, deliberately subtle)
  bed    -38 : room (room tone)
Because cue gains (0.2-0.9) and the mixer's fx*0.8 are applied on top, a
"medium" effect at gain 0.5 lands near -27 LUFS momentary in the mix, i.e.
~10 dB under a -17 LUFS voice, which matches how far the SFX sit under the
narration in the reference shorts.

Only numpy + scipy are needed.
"""
import zlib
import numpy as np
from scipy.signal import sosfilt, butter, lfilter, fftconvolve, stft, istft

SR = 48000
PEAK_CAP = 0.6  # -4.4 dBFS

# per-effect max-momentary-loudness targets (LUFS)
LOUD = {
    "boom": -18, "shatter": -18, "slam": -18,
    "whoosh": -20, "whoosh_down": -20, "riser": -20, "clang": -20, "thud": -20,
    "crack": -20, "pop_big": -21, "boing": -21, "press": -21, "sizzle": -22,
    "rewind": -21, "fail": -21, "chime": -22, "notif": -22, "clunk": -20, "reelstop": -21,
    "pop": -23, "ting": -23, "tick": -24, "desat": -23, "sparkle": -25,
    "steps": -24, "bubbles": -24, "counter": -24, "reel": -25, "clockspin": -24,
    "tick_loop": -26, "laughs": -26, "room": -38,
    # v3 additions (measured on the reference shorts, see autocue.py)
    "impact": -18, "rubble": -18, "run_steps": -23, "bloop": -21, "clink": -22,
    "swish": -22, "waves": -27, "wind": -30, "bed_curious": -26,
    # v3audio additions
    "rustle": -26, "furnace": -26, "drone": -22, "crackle_rise": -20, "murmur": -32,
}


# ---------------------------------------------------------------- helpers
def _t(n):
    return np.arange(int(round(n * SR))) / SR


def _N(n):
    return int(round(n * SR))


def _sos(kind, f, order=2):
    return butter(order, f, kind, fs=SR, output="sos")


def lp(x, f, order=2):
    return sosfilt(_sos("lowpass", min(f, SR * .45), order), x)


def hp(x, f, order=2):
    return sosfilt(_sos("highpass", f, order), x)


def bp(x, lo, hi, order=2):
    return sosfilt(_sos("bandpass", [lo, min(hi, SR * .45)], order), x)


def peq(x, f0, gain_db, q=0.7):
    """RBJ peaking EQ."""
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


def reson(x, f, q):
    """2-pole resonator (constant peak gain bandpass)."""
    w = 2 * np.pi * f / SR; r = np.exp(-w / (2 * q))
    b = [(1 - r * r) / 2, 0, -(1 - r * r) / 2]; a = [1, -2 * r * np.cos(w), r * r]
    return lfilter(b, a, x)


def pink(n, rng):
    N = _N(n) if isinstance(n, float) else n
    X = np.fft.rfft(rng.standard_normal(N))
    f = np.fft.rfftfreq(N, 1 / SR); f[0] = f[1]
    y = np.fft.irfft(X / np.sqrt(f), N)
    return y / (np.std(y) + 1e-12)


def brown(n, rng):
    N = _N(n) if isinstance(n, float) else n
    y = np.cumsum(rng.standard_normal(N)); y = hp(y, 20)
    return y / (np.std(y) + 1e-12)


def white(n, rng):
    return rng.standard_normal(_N(n) if isinstance(n, float) else n)


def adsr(n, a=.005, tau=.2, hold=0.0):
    """soft (raised-cosine) attack, optional hold, exponential decay."""
    t = _t(n)
    att = np.where(t < a, .5 - .5 * np.cos(np.pi * np.clip(t / max(a, 1e-5), 0, 1)), 1.0)
    dec = np.exp(-np.maximum(0, t - a - hold) / tau)
    return att * dec


def chirp(f, phase0=0.0):
    """sine from an instantaneous-frequency array."""
    return np.sin(phase0 + 2 * np.pi * np.cumsum(f) / SR)


def place(out, p, b):
    p = int(p)
    if p < 0: b = b[-p:]; p = 0
    k = min(len(b), len(out) - p)
    if k > 0: out[p:p + k] += b[:k]


def pad_to(x, n):
    N = _N(n)
    return np.pad(x, (0, max(0, N - len(x))))[:max(N, 1)]


def modal(freqs, amps, taus, n, rng, strike=0.0002, detune=0.0):
    """Sum of exponentially decaying sinusoids (modal synthesis).
    strike: width (s) of the raised-cosine excitation -> softer = fewer highs.
    detune: adds a second, slightly detuned copy of each mode (beating)."""
    t = _t(n); y = np.zeros(len(t))
    for f, a, tau in zip(freqs, amps, taus):
        if f > SR * .45: continue
        # spectral weight of a hann pulse of width `strike`
        x = f * strike
        w = 1.0 if x < 1e-6 else abs(np.sinc(x) / (1 - x * x + 1e-9)) if abs(1 - x * x) > 1e-3 else .5
        ph = rng.uniform(0, 2 * np.pi)
        y += a * w * np.sin(2 * np.pi * f * t + ph) * np.exp(-t / tau)
        if detune:
            y += .5 * a * w * np.sin(2 * np.pi * f * (1 + detune * rng.uniform(.5, 1)) * t + ph) * np.exp(-t / tau)
    att = np.minimum(1, t / max(strike, 1 / SR))
    return y * (.5 - .5 * np.cos(np.pi * att))


def room_ir(rt=.35, bright=3000, rng=None, pre=.008):
    rng = rng or np.random.default_rng(1)
    n = rt * 1.2 + pre
    t = _t(n)
    ir = rng.standard_normal(len(t)) * np.exp(-6.9 * t / rt) * (t >= pre)
    ir = lp(ir, bright)
    # a few early reflections
    for d, g in [(.011, .5), (.017, .35), (.023, .3), (.031, .22)]:
        ir[_N(d)] += g * rng.choice([-1, 1])
    ir[0] = 0
    return ir / np.sqrt(np.sum(ir ** 2) + 1e-12)


def verb(x, wet=.15, rt=.35, bright=3000, rng=None):
    ir = room_ir(rt, bright, rng)
    y = fftconvolve(x, ir)[: len(x) + len(ir) - 1]
    xx = np.pad(x, (0, len(y) - len(x)))
    # scale wet so that its energy is `wet` relative to dry
    return xx + wet * y * (np.sqrt(np.sum(x ** 2)) / (np.sqrt(np.sum(y ** 2)) + 1e-12))


def tv_bandpass(x, fc, bw_oct=1.0, nper=1024):
    """time-varying gaussian band-pass in the STFT domain (smooth, click-free).
    fc: array of centre frequencies (one per sample)."""
    f, tt_, Z = stft(x, SR, nperseg=nper, noverlap=nper * 3 // 4, boundary="even")
    tc = np.clip((tt_ * SR).astype(int), 0, len(fc) - 1)
    c = fc[tc][None, :]
    lf = np.log2(np.maximum(f, 1))[:, None]
    g = np.exp(-.5 * ((lf - np.log2(c)) / (bw_oct / 2.355 * 2)) ** 2)
    _, y = istft(Z * g, SR, nperseg=nper, noverlap=nper * 3 // 4, boundary=True)
    return y[: len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))


# ---------------------------------------------------------------- loudness
_K1 = ([1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585])
_K2 = ([1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621])


def momentary_max_lufs(x):
    """max 400 ms K-weighted loudness (EBU R128 momentary), 48 kHz."""
    x = np.asarray(x, float)
    if len(x) < _N(.4): x = np.pad(x, (0, _N(.4) - len(x)))
    y = lfilter(*_K2, lfilter(*_K1, x))
    w = _N(.4); hop = _N(.01)
    c = np.concatenate([[0], np.cumsum(y * y)])
    ms = (c[w::hop] - c[:-w:hop][: len(c[w::hop])]) / w
    return -0.691 + 10 * np.log10(np.max(ms) + 1e-20)


def _finish(x, name, lpf=11000, hpf=30, fade_in=.001, fade_out=.012, harsh_cut=-3.5):
    x = np.asarray(x, float)
    x = hp(x, hpf)
    x = peq(x, 4500, harsh_cut, .6)
    x = lp(x, lpf)
    x -= np.mean(x)
    n = len(x)
    fi = max(1, min(n // 4, _N(fade_in))); fo = max(1, min(n // 2, _N(fade_out)))
    x[:fi] *= .5 - .5 * np.cos(np.pi * np.arange(fi) / fi)
    x[n - fo:] *= .5 + .5 * np.cos(np.pi * np.arange(fo) / fo)
    if not np.any(x): return x.astype(np.float32)
    target = LOUD.get(name, -20)
    x = x / np.max(np.abs(x))
    x *= 10 ** ((target - momentary_max_lufs(x)) / 20)
    pk = np.max(np.abs(x))
    if pk > PEAK_CAP: x *= PEAK_CAP / pk
    return x.astype(np.float32)


# ---------------------------------------------------------------- building blocks
def _whoosh(rng, n, down=False):
    t = _t(n); u = t / n
    if down:
        fc = 2200 * (180 / 2200) ** (u ** .8)
        e = np.sin(np.pi * np.clip(u, 0, 1) ** .6) ** 1.5
    else:
        # doppler-ish: rises toward the pass-by point (~60%), then falls
        peak = .58
        fc = np.where(u < peak, 350 * (1500 / 350) ** (u / peak), 1500 * (500 / 1500) ** ((u - peak) / (1 - peak)))
        e = np.where(u < peak, np.sin(.5 * np.pi * u / peak) ** 2, np.maximum(0, np.cos(.5 * np.pi * np.clip((u - peak) / (1 - peak), 0, 1))) ** 1.6)
    src = pink(len(t), rng)
    air = tv_bandpass(src, fc, 1.6)
    body = tv_bandpass(pink(len(t), rng), fc * .35 + 60, 1.2)
    x = (air + .55 * body) * e
    # slight turbulent amplitude flutter
    fl = lp(rng.standard_normal(len(t)), 25); fl /= np.std(fl) + 1e-9
    return x * (1 + .12 * fl)


def _thump(rng, n, f0, f1, tau, noise_lp=500, noise_tau=None, sweep_tau=.05):
    t = _t(n)
    f = f1 + (f0 - f1) * np.exp(-t / sweep_tau)
    body = chirp(f) * adsr(n, .002, tau)
    nz = lp(brown(len(t), rng), noise_lp, 2) * adsr(n, .001, noise_tau or tau * .6)
    return body + .6 * nz


def _glass_tick(rng, n=.08, f=None, tau=None, bright=1.0):
    """small glass shard / bead tick: a few inharmonic modes, very short."""
    f = f or rng.uniform(1700, 4200)
    tau = tau or rng.uniform(.006, .025)
    ratios = [1, 1.47 + rng.uniform(-.05, .05), 2.09 + rng.uniform(-.08, .08), 2.76 + rng.uniform(-.1, .1)]
    amps = [1, .45 * bright, .2 * bright, .1 * bright]
    taus = [tau, tau * .7, tau * .5, tau * .35]
    y = modal([f * r for r in ratios], amps, taus, n, rng, strike=.00012)
    click = bp(white(len(y), rng), 1000, 4500) * adsr(n, .0002, .0012) * .25
    return y + click


def _footstep(rng, scuff=1.0):
    n = .35
    heel = _thump(rng, n, 170, 85, .018, noise_lp=900, noise_tau=.012, sweep_tau=.01)
    grit = bp(white(_N(n), rng), 900, 3500) * adsr(n, .001, .008) * .2
    toe = np.zeros(_N(n))
    d = rng.uniform(.06, .09)
    tt_ = lp(white(_N(.12), rng), 1600) * adsr(.12, .002, .015) * .5
    tt_ += bp(white(_N(.12), rng), 1500, 4500) * adsr(.12, .01, .03) * .18 * scuff  # scrape
    place(toe, _N(d), tt_)
    return heel + grit + toe


def _syllable(rng, f0, dur, formants, breath=.25, jitter=.012):
    """one 'ha' syllable: aspirated onset + voiced vowel with falling pitch."""
    t = _t(dur); u = t / dur
    # pitch: quick rise, then fall; jitter as smoothed noise
    jit = lp(rng.standard_normal(len(t)), 30); jit /= np.std(jit) + 1e-9
    f = f0 * (1 + .08 * np.sin(np.pi * np.minimum(u * 2, 1)) - .18 * u) * (1 + jitter * jit)
    ph = 2 * np.pi * np.cumsum(f) / SR
    # glottal-ish source: harmonics with -12 dB/oct roll-off
    K = int(4500 / f0)
    src = sum(np.sin(k * ph) / k ** 1.6 for k in range(1, K + 1))
    shim = 1 + .1 * lp(rng.standard_normal(len(t)), 60) / .1
    voiced_env = np.clip((u - .18) / .12, 0, 1) ** 1.5 * np.clip((1 - u) / .35, 0, 1) ** 1.2
    asp_env = np.exp(-((u - .12) / .1) ** 2)
    exc = src * voiced_env * np.clip(shim, .5, 1.5) + breath * white(len(t), rng) * (asp_env + .15 * voiced_env)
    y = sum(g * reson(exc, F, F / bw) for F, bw, g in formants)
    return y


# ---------------------------------------------------------------- main
def sfx(name, dur=None, seed=0):
    rng = np.random.default_rng((zlib.crc32(name.encode()) + 7919 * seed) & 0xFFFFFFFF)

    if name in ("whoosh", "whoosh_down"):
        n = dur or (.55 if name == "whoosh" else .6)
        x = _whoosh(rng, n, name == "whoosh_down")
        if name == "whoosh_down":
            x += .25 * lp(brown(_N(n), rng), 200) * np.sin(np.pi * _t(n) / n) ** 2
        return _finish(x, name, lpf=7000, fade_in=.03, fade_out=.06)

    if name == "riser":
        n = dur or .7
        t = _t(n); u = t / n
        fc = 250 * (3500 / 250) ** (u ** 1.3)
        x = tv_bandpass(pink(len(t), rng), fc, 1.3) * u ** 2.2
        f = 160 * (720 / 160) ** (u ** 1.5)
        tone = sum(chirp(f * d) for d in (1, 1.006, .994)) / 3
        tone = lp(tone + .3 * chirp(2 * f), 2500) * u ** 2.5
        return _finish(x + .35 * tone, name, lpf=8000, fade_in=.05, fade_out=.025)

    if name == "rewind":  # tape rewind: warbling, high-to-low chirps through a band
        n = dur or .7
        t = _t(n)
        f = 1400 * (300 / 1400) ** (t / n) * (1 + .25 * np.sin(2 * np.pi * 14 * t))
        x = lp(chirp(f) + .5 * chirp(f * 1.5), 2500) * .6
        x += tv_bandpass(pink(len(t), rng), f * 2, 1.0) * .8
        return _finish(x * adsr(n, .03, .5) * np.minimum(1, (n - t) / .08), name, lpf=6000, fade_in=.02, fade_out=.05)

    if name in ("pop", "pop_big"):  # mouth / bubble pop: resonant cavity with rising pitch
        big = name == "pop_big"
        n = .25 if big else .14
        t = _t(n)
        f0 = 260 if big else 420
        f = f0 * (1 + 1.1 * (1 - np.exp(-t / .012)))
        x = chirp(f) * adsr(n, .0015, .045 if big else .028)
        x += .15 * chirp(2 * f) * adsr(n, .0015, .015)
        x += .25 * lp(white(len(t), rng), 2500) * adsr(n, .0005, .003)
        if big:
            x += .7 * chirp(95 * np.exp(-t / .2) + 50) * adsr(n, .003, .06)
        return _finish(x, name, lpf=5000, fade_out=.03)

    if name == "boom":  # low cinematic impact with a gentle sub
        n = dur or 2.2
        t = _t(n)
        sub = chirp(38 + 30 * np.exp(-t / .12)) * adsr(n, .006, .55)
        body = lp(brown(len(t), rng), 220, 2) * adsr(n, .004, .35) * .8
        punch = lp(pink(len(t), rng), 1400, 2) * adsr(n, .001, .018) * .5
        x = sub + body + punch
        x = verb(x, .25, 1.4, 1500, rng)[: len(t)]
        x = np.tanh(1.3 * x / np.max(np.abs(x))) / np.tanh(1.3)  # gentle glue
        return _finish(x, name, lpf=4000, hpf=25, fade_out=.3)

    if name == "slam":  # heavy door / object hitting a floor in a room
        n = .9
        x = _thump(rng, n, 120, 60, .11, noise_lp=1400, noise_tau=.05, sweep_tau=.03)
        x += bp(pink(_N(n), rng), 300, 2500) * adsr(n, .001, .012) * .5
        x = verb(x, .35, .6, 2500, rng)[: _N(n)]
        return _finish(x, name, lpf=6000, fade_out=.1)

    if name == "thud":  # dull wooden thud
        n = .45
        t = _t(n)
        x = _thump(rng, n, 180, 80, .06, noise_lp=700, noise_tau=.03, sweep_tau=.015)
        x += modal([230, 520, 880], [.5, .3, .15], [.03, .02, .012], n, rng, .0008)
        x = verb(x, .18, .35, 2000, rng)[: len(t)]
        return _finish(x, name, lpf=4000, fade_out=.06)

    if name == "clunk":
        n = .35
        x = _thump(rng, n, 200, 100, .05, noise_lp=1500, noise_tau=.02, sweep_tau=.01)
        x += modal([410, 980, 1720], [.6, .35, .2], [.04, .025, .015], n, rng, .0004)
        return _finish(verb(x, .15, .3, 2500, rng)[: _N(n)], name, lpf=5000, fade_out=.05)

    if name == "tick":  # small clock / mechanism tick: two clicky modes, very short
        n = .06
        x = modal([1650, 2900, 4300], [1, .45, .15], [.005, .003, .002], n, rng, .0002)
        x += .2 * bp(white(_N(n), rng), 1000, 4500) * adsr(n, .0002, .0015)
        return _finish(x, name, lpf=7000, fade_out=.01)

    if name in ("tick_loop", "reel", "clockspin", "counter"):
        n = dur or {"tick_loop": 2, "reel": 2, "clockspin": .8, "counter": .6}[name]
        out = np.zeros(_N(n))
        if name == "tick_loop":
            times = np.arange(0, n - .05, 1.0)
        elif name == "reel":
            times = np.arange(0, n - .05, 1 / 22)
        elif name == "clockspin":
            times = np.cumsum(np.linspace(.09, .025, 22)); times = times[times < n - .06]
        else:
            times = np.arange(0, n - .05, n / 10)
        for i, x0 in enumerate(times):
            seedi = rng.integers(1 << 30)
            r2 = np.random.default_rng(seedi)
            k = modal([1650 * r2.uniform(.97, 1.03), 2900, 4300], [1, .45, .15], [.004, .003, .002], .06, r2, .00015)
            if name == "counter":
                k = modal([1800, 1800 * 2.76], [1, .25], [.03, .01], .08, r2, .0003)
            g = (1 if i % 2 == 0 else .75) if name == "tick_loop" else (1 if i % 3 == 0 else .6) if name == "reel" else 1
            place(out, _N(x0), k * g * r2.uniform(.85, 1))
        return _finish(out, name, lpf=7000, fade_out=.02)

    if name == "reelstop":
        n = .35
        x = _thump(rng, n, 260, 120, .05, noise_lp=2000, noise_tau=.015, sweep_tau=.01)
        x += modal([900, 2100], [.4, .2], [.03, .015], n, rng, .0003)
        return _finish(x, name, lpf=6000, fade_out=.05)

    if name == "clang":  # hammer on (hardened) glass: wooden/metal thunk + short glass tick, not a gong
        n = .7
        t = _t(n)
        # hammer head + handle: low-mid wooden/metal modes, quickly damped
        thunk = modal([190, 430, 870, 1540], [1, .7, .4, .22], [.05, .035, .02, .012], n, rng, .0005)
        thunk += _thump(rng, n, 160, 90, .04, noise_lp=1200, noise_tau=.015, sweep_tau=.01) * .8
        # contact click
        click = bp(white(len(t), rng), 600, 3500) * adsr(n, .0003, .003) * .45
        # short glass response of the pane: inharmonic, damped (it's clamped / thick)
        glass = modal([1870, 2960, 4400], [.5, .25, .08], [.06, .035, .02], n, rng, .0003, detune=.004)
        x = thunk + click + .3 * glass
        x = verb(x, .22, .45, 3000, rng)[: len(t)]
        return _finish(x, name, lpf=6000, harsh_cut=-5, fade_out=.1)

    if name == "whistle":  # pea whistle (foreman): ~2.9 kHz tone, fast pea trill (FM + AM ~28 Hz), breathy attack
        n = dur or .6
        tt = _t(n); trill = np.sin(2 * np.pi * 28 * tt)
        f = 2900 * rng.uniform(.98, 1.02) + 120 * trill
        x = chirp(f) * (.75 + .25 * trill) + .25 * chirp(2 * f)
        x += .12 * bp(white(_N(n), rng), 2200, 5000)
        x *= adsr(n, .02, 9.0) * np.clip((n - tt) / .08, 0, 1)
        x = verb(x, .15, .4, 7000, rng)[: _N(n)]
        return _finish(x, name, lpf=9000, fade_out=.05)
    if name == "ting":  # small glass bead / rim: modal synthesis, inharmonic partials, short decay
        n = .9
        f0 = 1960 * rng.uniform(.98, 1.02)
        ratios = [1, 1.0035, 2.32, 2.36, 4.18, 6.3]   # closely-spaced pairs -> natural beating
        amps = [1, .7, .22, .15, .04, .015]
        taus = [.22, .2, .07, .06, .025, .012]
        x = modal([f0 * r for r in ratios], amps, taus, n, rng, .0002)
        x += .08 * bp(white(_N(n), rng), 1000, 4000) * adsr(n, .0002, .002)
        x = verb(x, .12, .5, 6000, rng)[: _N(n)]
        return _finish(x, name, lpf=6000, harsh_cut=-4, fade_out=.15)

    if name == "sparkle":  # sparse soft glints
        n = dur or 1.2
        out = np.zeros(_N(n))
        k = max(3, int(n * 7))
        for i in range(k):
            x0 = rng.uniform(0, max(.01, n - .35))
            f = rng.choice([1568, 1760, 2093, 2349, 2637, 3136]) * rng.uniform(.995, 1.005)
            b = modal([f, f * 2.01, f * 3.4], [1, .2, .06], [.12, .05, .02], .35, rng, .0003)
            b *= np.minimum(1, _t(.35) / .004)
            place(out, _N(x0), b * rng.uniform(.3, 1) * (1 - .5 * x0 / n))
        shimmer = tv_bandpass(pink(len(out), rng), np.full(len(out), 4000.0), 1.0) * .03
        out = verb(out + shimmer * np.sin(np.pi * _t(n) / n), .3, .8, 7000, rng)[: len(out)]
        return _finish(out, name, lpf=7000, harsh_cut=-4, fade_in=.01, fade_out=.15)

    if name == "chime":
        n = 2.0
        out = np.zeros(_N(n))
        for i, fq in enumerate([1046.5, 1318.5, 1568, 2093]):
            b = modal([fq, fq * 2.0, fq * 3.0, fq * 4.2], [1, .25, .08, .04], [.7, .3, .12, .06], n - i * .08, rng, .0008)
            place(out, _N(i * .08), b * .8)
        return _finish(verb(out, .2, 1.0, 5000, rng)[: len(out)], name, lpf=9000, fade_out=.3)

    if name == "notif":
        n = .45
        out = np.zeros(_N(n))
        for d, fq in [(0, 1046.5), (.085, 1568)]:
            place(out, _N(d), modal([fq, 2 * fq, 3.9 * fq], [1, .2, .05], [.18, .06, .02], n - d, rng, .0007))
        return _finish(verb(out, .15, .5, 5000, rng)[: len(out)], name, lpf=8000, fade_out=.08)

    if name == "fail":  # soft descending three-note (muted brass-ish, low-passed)
        n = 1.0
        t = _t(n)
        f = np.where(t < .3, 392, np.where(t < .6, 370, 349)) * (1 + .006 * np.sin(2 * np.pi * 5.5 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 9))
        seg = (np.minimum(1, (t % .3) / .02) if True else 1)
        x = lp(x, 1600) * seg * adsr(n, .01, .9) * np.minimum(1, (n - t) / .1)
        return _finish(x, name, lpf=3000, fade_out=.1)

    if name == "bubbles":  # Minnaert bubbles: sine with rising pitch + fast decay
        n = dur or 1.6
        out = np.zeros(_N(n))
        for i in range(int(n * 11)):
            x0 = rng.uniform(0, n - .1)
            f0 = rng.uniform(350, 1100); tau = rng.uniform(.012, .03)
            t = _t(.1)
            b = chirp(f0 * (1 + .1 * t / tau)) * np.exp(-t / tau) * np.minimum(1, t / .0015)
            place(out, _N(x0), b * rng.uniform(.3, 1))
        return _finish(verb(out, .15, .3, 4000, rng)[: len(out)], name, lpf=6000, fade_out=.05)

    if name == "desat":  # colour draining: closing low-pass on a soft detuned cluster + tape-slow pitch drop
        n = dur or 1.0
        t = _t(n); u = t / n
        f = 520 * (130 / 520) ** (u ** 1.4)
        x = sum(chirp(f * r) / (i + 1) for i, r in enumerate([1, 1.005, 1.5, 2.003]))
        x += .4 * tv_bandpass(pink(len(t), rng), 1800 * (150 / 1800) ** u, 2.0)
        fc = 4000 * (200 / 4000) ** u
        x = tv_bandpass(x, fc, 3.0)
        e = np.minimum(1, t / .06) * np.exp(-1.2 * u)
        return _finish(x * e, name, lpf=5000, fade_in=.05, fade_out=.25)

    if name == "boing":  # spring: decaying pitch wobble + dispersive spring "zip"
        n = .65
        t = _t(n)
        f = 165 * (1 + .1 * t / n) * (1 + .3 * np.exp(-t / .16) * np.sin(2 * np.pi * 10 * t))
        x = chirp(f) + .25 * chirp(2 * f) + .08 * chirp(3 * f)
        x *= adsr(n, .004, .22)
        zip_ = chirp(2600 * np.exp(-t / .02) + 300) * adsr(n, .001, .03) * .15
        thunk = _thump(rng, n, 140, 90, .03, noise_lp=600, noise_tau=.01, sweep_tau=.01) * .4
        return _finish(lp(x, 2500) + zip_ + thunk, name, lpf=4000, fade_out=.1)

    if name == "sizzle":  # hiss + crackles, decaying (hot glass hitting water)
        n = dur or 1.8
        t = _t(n)
        e = np.minimum(1, t / .04) * np.exp(-1.3 * t / max(n, .3) * 1.8)
        flut = lp(rng.standard_normal(len(t)), 12); flut = 1 + .35 * flut / (np.std(flut) + 1e-9)
        hiss = bp(pink(len(t), rng), 900, 4500) * np.clip(flut, .2, 2) * e
        steam = lp(brown(len(t), rng), 350) * e * .35
        cr = np.zeros(len(t))
        rate = 90 * np.exp(-1.8 * t / max(n, .3))  # crackles/s
        times = t[rng.random(len(t)) < rate / SR]
        for x0 in times:
            r = rng.uniform()
            b = reson(rng.standard_normal(_N(.01)) * np.exp(-_t(.01) / .0012), rng.uniform(900, 3500), 4)
            place(cr, _N(x0), b * (.3 + 2 * r ** 3))
        x = hiss + steam + .8 * cr * e ** .5
        return _finish(x, name, lpf=5500, harsh_cut=-5, fade_in=.02, fade_out=min(.3, n / 4))

    if name == "crack":  # glass / brittle snap: sharp click + a few micro fractures + tiny body
        n = .35
        t = _t(n)
        x = lp(white(len(t), rng), 4500) * adsr(n, .0002, .0025)
        for k in range(rng.integers(3, 6)):
            d = rng.uniform(.002, .03)
            place(x, _N(d), _glass_tick(rng, .06, tau=rng.uniform(.004, .012)) * rng.uniform(.2, .6))
        x += modal([520, 1150], [.5, .3], [.02, .01], n, rng, .0004)
        x = verb(x, .18, .35, 4000, rng)[: len(t)]
        return _finish(x, name, lpf=6500, harsh_cut=-5, fade_out=.08)

    if name == "shatter":  # impact + many micro glass ticks with exponentially decaying density
        n = dur or 1.8
        t = _t(n)
        out = np.zeros(len(t))
        # initial impact
        out += _thump(rng, n, 110, 55, .07, noise_lp=1500, noise_tau=.02, sweep_tau=.02) * .8
        out += bp(pink(len(t), rng), 1000, 8000) * adsr(n, .001, .1) * .3   # soft burst of breaking
        # fracture cascade + shards landing (second, sparser wave)
        lam = lambda x: 900 * np.exp(-x / .06) + 160 * np.exp(-x / .35) + 40 * np.exp(-((x - .4) / .2) ** 2)
        x0 = 0.0
        while x0 < n - .1:
            x0 += rng.exponential(1 / max(lam(x0), 1))
            if x0 >= n - .1: break
            a = rng.uniform(.15, 1) * np.exp(-x0 / .35)
            place(out, _N(x0), _glass_tick(rng, .08, bright=rng.uniform(.5, 1)) * a * .5)
        # little tinkling settle at the end
        for k in range(6):
            x0 = rng.uniform(.5, n - .2)
            place(out, _N(x0), _glass_tick(rng, .1, f=rng.uniform(2200, 3600), tau=.03) * .06)
        out = verb(out, .25, .6, 5000, rng)[: len(t)]
        return _finish(out, name, lpf=7000, harsh_cut=-5, fade_out=.25)

    if name == "press":  # screw-press: wooden creak (stick-slip) + low grind
        n = dur or 1.0
        t = _t(n)
        out = np.zeros(len(t))
        # stick-slip pulse train, irregular rate, rate modulated slowly
        x0 = .03
        while x0 < n - .05:
            rate = 38 + 25 * np.sin(2 * np.pi * .9 * x0 + 1) + rng.normal(0, 4)
            x0 += 1 / max(rate, 12) * rng.uniform(.85, 1.15)
            imp = np.hanning(_N(.0012)) * rng.uniform(.6, 1)
            out[_N(x0):_N(x0) + len(imp)] += imp[: max(0, len(out) - _N(x0))]
        creak = sum(g * reson(out, f, q) for f, q, g in [(310, 12, 1), (720, 15, .7), (1240, 18, .45), (2050, 20, .2)])
        creak = lp(creak, 2200, 4); creak /= np.std(creak) + 1e-12
        grind = lp(brown(len(t), rng), 300); grind *= .3 / (np.std(grind) + 1e-12)
        e = np.minimum(1, t / .08) * np.minimum(1, (n - t) / .12)
        swell = .7 + .3 * np.sin(np.pi * t / n)
        return _finish((creak + grind) * e * swell, name, lpf=5000, fade_in=.03, fade_out=.1)

    if name == "steps":  # footsteps on stone floor, light hall reverb
        n = dur or 2.0
        out = np.zeros(_N(n))
        x0 = rng.uniform(.0, .05); i = 0
        while x0 < n - .3:
            g = (.85 if i % 2 else 1.0) * rng.uniform(.85, 1.05)
            place(out, _N(x0), _footstep(rng, scuff=rng.uniform(.5, 1.2)) * g)
            x0 += rng.normal(.5, .03); i += 1
        out = verb(out, .3, .9, 3500, rng)[: len(out)]
        return _finish(out, name, lpf=7000, fade_out=.15)

    if name == "laughs":  # small crowd chuckling: layered formant-filtered voices, kept subtle
        n = dur or 1.6
        out = np.zeros(_N(n) + _N(.5))
        nv = 9
        for v in range(nv):
            female = rng.random() < .45
            f0 = rng.uniform(190, 280) if female else rng.uniform(100, 150)
            sc = 1.15 if female else 1.0
            vowel = rng.choice(3)
            F = [[(760, 9, 1), (1250, 12, .6), (2550, 18, .25), (3400, 20, .1)],   # "ha"
                 [(560, 8, 1), (1650, 12, .55), (2500, 18, .25), (3400, 20, .1)],  # "heh"
                 [(650, 8, 1), (1050, 11, .55), (2450, 18, .2), (3300, 20, .08)]][vowel]
            F = [(f * sc * rng.uniform(.95, 1.05), q, g) for f, q, g in F]
            x0 = rng.uniform(0, .35)
            nsyl = rng.integers(3, 8)
            amp = rng.uniform(.5, 1)
            for s in range(nsyl):
                if x0 > n - .15: break
                d = rng.uniform(.11, .17)
                syl = _syllable(rng, f0 * (1 - .035 * s) * rng.uniform(.97, 1.03), d, F)
                place(out, _N(x0), syl * amp * (1 - .1 * s) * rng.uniform(.7, 1))
                x0 += d + rng.uniform(.04, .1)
        # diffuse murmur bed
        out[: _N(n)] += bp(pink(_N(n), rng), 300, 2500) * .02 * np.sin(np.pi * _t(n) / n)
        out = verb(out, .45, 1.0, 3500, rng)[: _N(n) + _N(.5)]
        return _finish(out, name, lpf=5500, fade_in=.03, fade_out=.3)

    # ------------------------------------------------------------ v3 additions
    if name == "impact":  # refs' main hit: short, LOW-dominant (60-75% of energy < 150 Hz), soft top
        n = .6
        t = _t(n)
        x = _thump(rng, n, 230, 75, .07, noise_lp=1100, noise_tau=.025, sweep_tau=.02)
        x += .25 * chirp(52 + 40 * np.exp(-t / .04)) * adsr(n, .002, .12)
        x += modal([310, 540, 830], [.5, .3, .15], [.04, .025, .015], n, rng, .0008)
        x += bp(pink(len(t), rng), 400, 2500) * adsr(n, .0008, .01) * .35
        x = verb(x, .2, .45, 2000, rng)[: len(t)]
        return _finish(x, name, lpf=4500, hpf=28, fade_out=.1)

    if name == "rubble":  # collapse / debris: low rumble swell + many stone knocks + gravel hiss
        n = dur or 1.6
        t = _t(n); u = t / n
        e = np.minimum(1, t / .12) * np.exp(-2.2 * u)
        out = lp(brown(len(t), rng), 180) * e * 1.2
        out += bp(pink(len(t), rng), 700, 5000) * e ** 1.5 * .25
        x0 = 0.0
        while x0 < n - .15:
            x0 += rng.exponential(.035 + .09 * x0 / n)
            if x0 >= n - .15: break
            k = modal([rng.uniform(180, 700) * r for r in (1, 1.7, 2.9)], [1, .5, .2], [.025, .015, .008], .12, rng, .0006)
            place(out, _N(x0), k * rng.uniform(.2, 1) * np.exp(-x0 / (n * .5)) * .6)
        out = verb(out, .3, .9, 2500, rng)[: len(t)]
        return _finish(out, name, lpf=6000, hpf=28, fade_in=.01, fade_out=.25)

    if name == "run_steps":  # quick cartoon running feet (~5 steps/s), falling-pitch patter
        n = dur or 1.6
        out = np.zeros(_N(n))
        x0 = .0; i = 0
        while x0 < n - .1:
            k = .09; t = _t(k)
            f = 650 + 800 * np.exp(-t / .02)
            st = chirp(f) * adsr(k, .001, .018) * .5 + _thump(rng, k, 160, 90, .02, noise_lp=1200, noise_tau=.008, sweep_tau=.01)
            place(out, _N(x0), st * (1 if i % 2 else .8) * rng.uniform(.85, 1))
            x0 += rng.normal(.19, .01); i += 1
        return _finish(verb(out, .15, .35, 3000, rng)[: len(out)], name, lpf=6000, fade_out=.05)

    if name == "bloop":  # cartoon pop-off / take-away: descending pitched pluck 1.5k -> 450 Hz in ~0.15 s
        n = .3
        t = _t(n)
        f = 450 + 1050 * np.exp(-t / .05)
        x = chirp(f) * adsr(n, .002, .07) + .3 * chirp(2 * f) * adsr(n, .002, .03)
        x += .4 * _thump(rng, n, 140, 80, .03, noise_lp=500, noise_tau=.01, sweep_tau=.01)
        return _finish(x, name, lpf=5000, fade_out=.06)

    if name == "clink":  # small metal (bronze) object: bright harmonic-ish ring, ~0.4 s
        n = .8
        f0 = 1180 * rng.uniform(.97, 1.03)
        x = modal([f0, f0 * 2.02, f0 * 2.98, f0 * 4.1, f0 * 5.4], [1, .55, .3, .15, .06], [.25, .12, .07, .04, .02], n, rng, .00025, detune=.003)
        x += .25 * bp(white(_N(n), rng), 1500, 6000) * adsr(n, .0002, .002)
        return _finish(verb(x, .15, .5, 6000, rng)[: _N(n)], name, lpf=7000, harsh_cut=-4, fade_out=.12)

    if name == "swish":  # short light whoosh (0.3 s) for small fast moves / pop-ins of objects
        n = dur or .3
        x = _whoosh(rng, n)
        return _finish(x, name, lpf=8000, fade_in=.015, fade_out=.04)

    if name in ("waves", "wind"):  # location ambience: slow noise swells (sea wash / wind gusts)
        n = dur or 6.0
        t = _t(n)
        if name == "waves":
            per = 4.5
            sw = .35 + .65 * np.clip(np.sin(np.pi * ((t / per + rng.uniform()) % 1)) ** 3, 0, 1)
            fc = 500 + 2500 * sw
            x = tv_bandpass(pink(len(t), rng), fc, 2.5) * sw + .4 * lp(brown(len(t), rng), 200) * sw
        else:
            g = lp(rng.standard_normal(len(t)), .6); g = (g - g.min()) / (np.ptp(g) + 1e-9)
            x = tv_bandpass(pink(len(t), rng), 300 + 900 * g, 1.2) * (.4 + .6 * g)
        e = np.minimum(1, t / .8) * np.minimum(1, (n - t) / .8)
        return _finish(x * e, name, lpf=7000, fade_in=.3, fade_out=.3)

    if name == "bed_curious":  # light, NOT sad music bed: G-major pentatonic, 100 bpm, no drums
        n = dur or 16.0
        out = np.zeros(_N(n) + _N(3))
        bpm = 100; beat = 60 / bpm; bar = 4 * beat
        hz = lambda m: 440 * 2 ** ((m - 69) / 12)
        chords = [[55, 59, 62, 66], [52, 55, 59, 62], [48, 55, 59, 64], [50, 54, 57, 62]]  # Gmaj7 Em7 Cmaj9 D
        mel = [[74, 71, 67, 71, 74, 76, 74, 71], [71, 67, 64, 67, 71, 74, 71, 67], [72, 71, 67, 64, 67, 71, 72, 76], [74, 69, 66, 69, 74, 78, 76, 74]]
        nb = int(np.ceil(n / bar)) + 1
        for b in range(nb):
            ci = b % 4; t0 = b * bar
            # soft sustained pad (few harmonics, slow attack) -> refs' bed is sustained & rich
            L = bar + .6; t = _t(L)
            pad = sum(np.sin(2 * np.pi * hz(m) * d * t + rng.uniform(0, 6.3)) * (1 if h == 1 else .25 / h)
                      for m in chords[ci] for d in (1, 1.003) for h in (1, 2, 3))
            pad *= np.minimum(1, t / .35) * np.minimum(1, (L - t) / .5) * .05
            place(out, _N(t0), lp(pad, 2500))
            # bass (warm pluck) on beats 1 and 3
            for j in (0, 2):
                m = chords[ci][0] - 12; tb = _t(.6)
                bs = sum(np.sin(2 * np.pi * hz(m) * h * tb) * np.exp(-tb * (4 + 3 * h)) / h for h in range(1, 5))
                place(out, _N(t0 + j * beat), bs * np.minimum(1, tb / .004) * .22)
            # marimba/pizzicato-like melody in eighths, every other bar sparser
            for j, m in enumerate(mel[ci]):
                if b % 2 == 1 and j % 2 == 1: continue
                pl_ = modal([hz(m), hz(m) * 3.9, hz(m) * 9.2], [1, .18, .05], [.22, .05, .015], .7, rng, .0006)
                place(out, _N(t0 + j * beat / 2 + rng.normal(0, .004)), pl_ * .16 * rng.uniform(.8, 1))
        out = verb(out, .25, 1.2, 4000, rng)[: _N(n)]
        out *= np.minimum(1, _t(n) / .05)
        return _finish(out, name, lpf=7000, hpf=60, fade_in=.02, fade_out=.25)

    if name in ("room", "roomtone", "room_tone"):
        n = dur or 4.0
        t = _t(n)
        x = lp(brown(len(t), rng), 250) + .25 * lp(pink(len(t), rng), 1800)
        mod = lp(rng.standard_normal(len(t)), 1.5); mod = 1 + .15 * mod / (np.std(mod) + 1e-9)
        return _finish(x * mod, "room", lpf=3000, fade_in=.3, fade_out=.3)

    # ------------------------------------------------------------ v3audio additions (s01 v3 brief)
    if name == "rustle":  # courtiers' snicker as a tiny cloth / hand-fan flutter (NOT a laugh)
        n = dur or .6
        t = _t(n)
        flap = .5 + .5 * np.sin(2 * np.pi * 11 * t + rng.uniform(0, 6.3)) ** 2   # fan flaps ~11/s
        x = bp(pink(len(t), rng), 1200, 5500) * flap + .4 * bp(white(len(t), rng), 2500, 7000) * flap ** 3
        x *= np.sin(np.pi * np.clip(t / n, 0, 1)) ** 1.2
        x = verb(x, .2, .4, 5000, rng)[: len(t)]
        return _finish(x, name, lpf=7500, fade_in=.03, fade_out=.12)

    if name == "furnace":  # glasshouse furnace roar: low rumble + breathing flame + small crackles
        n = dur or 3.0
        t = _t(n)
        fl = lp(rng.standard_normal(len(t)), 3); fl = 1 + .3 * fl / (np.std(fl) + 1e-9)
        rumble = lp(brown(len(t), rng), 220, 4)
        flame = tv_bandpass(pink(len(t), rng), 350 + 250 * np.clip(fl, 0, 2), 1.5)
        cr = np.zeros(len(t))
        for x0 in t[rng.random(len(t)) < 14 / SR]:
            place(cr, _N(x0), reson(rng.standard_normal(_N(.008)) * np.exp(-_t(.008) / .001), rng.uniform(1200, 3000), 3))
        x = (rumble + .6 * flame) * np.clip(fl, .4, 1.8) + .25 * cr
        x *= np.minimum(1, t / .5) * np.minimum(1, (n - t) / .6)
        return _finish(x, name, lpf=4000, hpf=35, fade_in=.2, fade_out=.3)

    if name == "drone":  # ominous low tone ("one weak spot"): D minor-ish low cluster, swell + slow fade
        n = dur or 2.2
        t = _t(n)
        f = [73.4, 87.3, 110.0, 146.8]
        x = sum(a * sum(np.sin(2 * np.pi * fr * h * t * (1 + .002 * k)) / h ** 1.3 for h in (1, 2, 3, 4))
                for k, (fr, a) in enumerate(zip(f, [1, .7, .45, .25])))
        x += .15 * lp(brown(len(t), rng), 300)
        x *= np.minimum(1, t / .35) ** 1.5 * np.exp(-np.maximum(0, t - .6) / (n * .5))
        return _finish(x, name, lpf=2500, hpf=40, fade_in=.05, fade_out=.4)

    if name == "crackle_rise":  # crack racing through the drop: crackles accelerating + rising hiss, ends hot
        n = dur or 1.85
        t = _t(n); u = t / n
        out = np.zeros(len(t))
        rate = 12 * (450 / 12) ** (u ** 1.3)
        for i in np.nonzero(rng.random(len(t)) < rate / SR)[0]:
            uu = i / len(t)
            tick = _glass_tick(rng, .05, f=rng.uniform(1500, 2500) * (1 + 1.2 * uu), tau=rng.uniform(.003, .01))
            place(out, i, tick * rng.uniform(.3, 1) * (.15 + .85 * uu ** 1.5))
        hiss = tv_bandpass(pink(len(t), rng), 800 * (5 ** u), 1.0) * u ** 2.5 * .5
        x = out + hiss
        x = verb(x, .15, .35, 5000, rng)[: len(t)]
        return _finish(x, name, lpf=8000, fade_in=.02, fade_out=.01)

    if name == "murmur":  # quiet, indistinct hall murmur (low-passed babble, no laughs)
        n = dur or 6.0
        out = np.zeros(_N(n) + _N(.5))
        for v in range(10):
            f0 = rng.uniform(95, 210)
            F = [(rng.uniform(500, 800), 8, 1), (rng.uniform(1000, 1700), 12, .5), (2500, 18, .15)]
            x0 = rng.uniform(0, .8)
            while x0 < n - .3:
                d = rng.uniform(.12, .22)
                place(out, _N(x0), _syllable(rng, f0 * rng.uniform(.92, 1.08), d, F, breath=.15) * rng.uniform(.3, .8))
                x0 += d + rng.uniform(.03, .5) + (rng.uniform(.5, 1.5) if rng.random() < .15 else 0)
        out = lp(verb(out, .6, 1.2, 1500, rng)[: len(out)], 1100)
        t = _t(len(out) / SR)
        out *= np.minimum(1, t / .6) * np.minimum(1, np.maximum(0, (len(out) / SR - t)) / .8)
        return _finish(out, name, lpf=1200, fade_in=.4, fade_out=.5)

    raise ValueError(name)


NAMES = ["whoosh", "whoosh_down", "riser", "rewind", "pop", "pop_big", "boom", "slam", "thud", "clunk",
         "tick", "tick_loop", "reel", "clockspin", "counter", "reelstop", "clang", "ting", "sparkle", "chime",
         "notif", "fail", "bubbles", "desat", "boing", "sizzle", "crack", "shatter", "press", "steps", "laughs", "room",
         "impact", "rubble", "run_steps", "bloop", "clink", "swish", "waves", "wind", "bed_curious",
         "rustle", "furnace", "drone", "crackle_rise", "murmur"]

if __name__ == "__main__":
    import sys, soundfile as sf, os
    od = sys.argv[1] if len(sys.argv) > 1 else "."
    for nm in NAMES:
        x = sfx(nm)
        sf.write(os.path.join(od, nm + ".wav"), x, SR)
        print(f"{nm:12s} {len(x)/SR:5.2f}s  peak {20*np.log10(np.max(np.abs(x))):6.1f} dBFS  Mmax {momentary_max_lufs(x):6.1f} LUFS")
