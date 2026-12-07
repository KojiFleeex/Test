"""w03_sound -- 3.000 s sound design for the Zed energy-drink test.

    python3 build_audio.py            -> a.wav (48 kHz, stereo, 16 bit, exactly 144000 frames)

Layers (times in s, fixed by the animation):
  0.00-1.00  tired night city: CC0 city ambience + synth wind + flickering neon hum + heavy breathing
  0.45       head sags: soft downward whoosh
  0.55-1.00  short tension riser that stops dead at 1.00
  1.00       jolt: sub hit + body punch + crack, flash whoosh; bed hard-muted 1.00-1.10
  1.15       can opens (CC0 pop) + synth fizz tail
  1.55/1.70/1.85  three gulps (CC0)
  1.95       "aah" exhale (CC0)
  2.00       caffeine rush: FM power-up sweep, electric swell, zap + crackles, fast heartbeat,
  2.45-3.00  cheeky stinger "ba-da-BAP!" (FM brass + bass + clap), A7 on the last hit
Master: high-pass, integrated loudness -> -14 LUFS (BS.1770 gated), true-peak limiter at -1 dBTP.
Sources: src/*.wav (CC0, see credits.txt). Needs numpy + scipy; helpers from engine/sfx2.py.
"""
import os
import sys
import wave

import numpy as np
from scipy.signal import resample_poly, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../../engine")))
from sfx2 import (SR, _N, _t, lp, hp, bp, peq, reson, pink, brown, white, adsr, chirp,  # noqa: E402
                  verb, tv_bandpass, _whoosh, _K1, _K2)

DUR = 3.0
N = _N(DUR)
rng = np.random.default_rng(303)


# ---------------------------------------------------------------- io / helpers
def load(name):
    w = wave.open(os.path.join(HERE, "src", name + ".wav"))
    assert w.getframerate() == SR
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    return x.reshape(-1, w.getnchannels()).T  # (2, n)


def seg(x, a, b, fi=.003, fo=.02):
    """cut [a,b) seconds from a (2,n) clip with raised-cosine fades."""
    y = x[:, _N(a):_N(b)].copy()
    n = y.shape[1]; fi = max(1, min(n // 3, _N(fi))); fo = max(1, min(n // 2, _N(fo)))
    y[:, :fi] *= .5 - .5 * np.cos(np.pi * np.arange(fi) / fi)
    y[:, n - fo:] *= .5 + .5 * np.cos(np.pi * np.arange(fo) / fo)
    return y


def st(m, pan=0.0, width=0.0):
    """mono -> stereo, constant-power pan (-1..1); width adds a short decorrelated (Haas-free) side."""
    m = np.asarray(m, float)
    a = (pan + 1) * np.pi / 4
    L, R = np.cos(a) * m * np.sqrt(2), np.sin(a) * m * np.sqrt(2)
    if width:
        side = lfilter([0, 0, 0, 1], [1], m) - m  # cheap comb as side signal, mono-compatible
        side = hp(side, 300) * width * .5
        L, R = L + side, R - side
    return np.vstack([L, R])


def ch(x, f):
    """apply a mono filter function per channel."""
    return np.vstack([f(x[0]), f(x[1])])


def put(bus, t, x, g=1.0):
    p = _N(t)
    if x.ndim == 1: x = st(x)
    if p < 0: x = x[:, -p:]; p = 0
    k = min(x.shape[1], N - p)
    if k > 0: bus[:, p:p + k] += g * x[:, :k]


def db(v): return 10 ** (v / 20)


def norm_pk(x): return x / (np.max(np.abs(x)) + 1e-12)


def env_pts(pts, n=N):
    """piecewise-linear envelope from [(t, gain), ...] over the whole clip."""
    t = np.arange(n) / SR
    ts, gs = zip(*pts)
    return np.interp(t, ts, gs)


def pitch(x, semis):
    """resample-based pitch shift (changes length) for a (2,n) clip."""
    r = 2 ** (semis / 12); up, down = int(round(1000 / r)), 1000
    return np.vstack([resample_poly(c, up, down) for c in x])


# ---------------------------------------------------------------- 0-1 s: tired night
def bed():
    city = load("city_night")[:, _N(.5):_N(.5) + N]
    city = ch(city, lambda c: peq(hp(c, 60), 2500, -3, .8))  # keep it distant
    city = norm_pk(city) * db(-17)
    # distant traffic swell (a car passing far away, 0.1-0.9 s), lowpassed brown noise
    car = lp(brown(N, rng), 380, 2) * np.exp(-.5 * ((np.arange(N) / SR - .55) / .28) ** 2)
    car = st(norm_pk(car) * db(-26), pan=-.35, width=.4)
    # wind: two decorrelated band-passed pink noises with slow gusts
    gust = 1 + .45 * np.sin(2 * np.pi * .7 * np.arange(N) / SR + 1.3)
    wl = bp(pink(N, rng), 180, 1400) * gust; wr = bp(pink(N, rng), 180, 1400) * gust[::-1]
    wind = np.vstack([wl, wr]); wind = norm_pk(wind) * db(-27)
    # neon hum: 100 Hz buzz rich in odd/even harmonics (not a sine), band-limited, slight flicker
    t = np.arange(N) / SR
    ph = 2 * np.pi * 100 * t
    buzz = sum(np.sin(k * ph + k * .7) / k ** 1.1 for k in range(2, 30))
    fl = lp(rng.standard_normal(N), 9); fl /= np.std(fl) + 1e-9
    buzz = bp(buzz, 180, 3200) * np.clip(1 + .2 * fl, .4, 1.6)
    hum = st(norm_pk(buzz) * db(-36), pan=.4)
    b = city + car + wind + hum
    # automation: present 0-1.0, HARD mute 1.00-1.10, return lower and duck under the rush
    g = env_pts([(0, 0), (.04, 1), (.999, 1), (1.0, 0), (1.10, 0), (1.28, .55), (1.95, .5), (2.05, .22), (3.0, .2)])
    return b * g


def breath(dur, kind, rng):
    """breath noise shaped by vowel-ish formants; kind = 'in' (brighter, rising) / 'out' (heavy, falling)."""
    t = _t(dur); u = t / dur
    src = pink(len(t), rng) * .6 + white(len(t), rng) * .4
    if kind == "out":
        e = np.sin(np.pi * np.clip(u, 0, 1) ** .55) ** 1.4 * (1 - .4 * u)
        forms = [(650, 4, 1.0), (1150, 5, .6), (2600, 6, .25)]
    else:
        e = np.sin(np.pi * np.clip(u, 0, 1) ** 1.3) ** 1.2
        forms = [(500, 3, .6), (1700, 5, .7), (3100, 6, .35)]
    y = sum(g * reson(src, F, q) for F, q, g in forms) + .15 * bp(src, 300, 900)
    return lp(y, 5000) * e


def tired_layer():
    b = np.zeros((2, N))
    put(b, .02, st(norm_pk(breath(.42, "out", rng)) * db(-17), pan=.05))   # heavy sigh out
    put(b, .58, st(norm_pk(breath(.34, "in", rng)) * db(-22), pan=.05))    # slow drowsy in
    # head sags at ~0.45: soft, dark downward whoosh (cloth/air)
    w = _whoosh(rng, .38, down=True)
    w = lp(w, 2500)
    put(b, .36, st(norm_pk(w) * db(-21), pan=-.15, width=.3))
    return b


# ---------------------------------------------------------------- 1.0 s: jolt
def riser():
    """0.55 -> 1.00: noise + FM swell climbing, cut dead at 1.00 (the 'stop')."""
    n = .45; t = _t(n); u = t / n
    fc = 400 * (6000 / 400) ** (u ** 1.6)
    air = tv_bandpass(pink(len(t), rng), fc, 1.2)
    f = 110 * 2 ** (u ** 1.4 * 2.0)                          # 110 -> 440 Hz
    mod = np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR + (1 + 3 * u) * mod)  # FM, gets brighter
    x = (norm_pk(air) + .35 * norm_pk(tone)) * u ** 2.2
    x[-_N(.002):] *= np.linspace(1, 0, _N(.002))            # 2 ms -> dead stop, no click
    return st(norm_pk(x) * db(-11), width=.6)


def impact():
    n = 1.4; t = _t(n)
    f = 46 + (160 - 46) * np.exp(-t / .04)                  # pitch-dropping sub kick
    sub = chirp(f) * adsr(n, .001, .12)
    sub = np.tanh(2.2 * sub) / np.tanh(2.2)                  # saturation -> harmonics audible on phones
    punch = lp(brown(len(t), rng), 900, 2) * adsr(n, .001, .06)
    crack = bp(white(len(t), rng), 1800, 7000) * adsr(n, .0005, .012)
    boom = lp(pink(len(t), rng), 250) * adsr(n, .01, .25) * .35  # low rumble tail
    x = norm_pk(sub) + .55 * norm_pk(punch) + .35 * norm_pk(crack) + .5 * norm_pk(boom)
    x = verb(x, wet=.12, rt=.8, bright=2500, rng=rng)[:len(t)]
    return st(norm_pk(x) * db(-4), width=.25)


def flash_whoosh():
    """bright upward air + shimmer for the white flash (0.98-1.30)."""
    n = .32; t = _t(n); u = t / n
    fc = 900 * (9000 / 900) ** np.minimum(1, u / .35)
    air = tv_bandpass(pink(len(t), rng), fc, 1.4)
    e = np.minimum(1, u / .06) ** 1.5 * np.exp(-np.maximum(0, u - .06) / .28)
    sh = sum(np.sin(2 * np.pi * f0 * t + rng.uniform(0, 6)) for f0 in (2637, 3520, 4186)) * e * .15
    x = norm_pk(air) * e + sh
    L = x * np.linspace(1.0, .6, len(t)); R = x * np.linspace(.6, 1.0, len(t))  # sweeps L->R
    return np.vstack([L, R]) * db(-13) / (np.max(np.abs(x)) + 1e-12)


# ---------------------------------------------------------------- 1.15-2.0 s: drink
def can_open():
    pop = seg(load("can_open"), .03, .34, fi=.002, fo=.08)
    pop = ch(pop, lambda c: hp(c, 120))
    # synth fizz tail: dense tiny bubbles = sparse impulses through a high band, decaying
    n = .55; k = _N(n)
    imp = (rng.random(k) < .02) * rng.standard_normal(k)
    fizz = bp(imp + .25 * white(k, rng), 3000, 11000) * np.exp(-_t(n) / .22) * np.minimum(1, _t(n) / .03)
    out = np.zeros((2, _N(.8)))
    put_local(out, 0, norm_pk(pop) * db(-6))
    put_local(out, .05, st(norm_pk(fizz) * db(-22), pan=.2, width=.6))
    return out


def put_local(bus, t, x, g=1.0):
    p = _N(t); k = min(x.shape[1], bus.shape[1] - p)
    bus[:, p:p + k] += g * x[:, :k]


def gulps():
    a = seg(load("gulp_a"), .02, .26, fo=.04)
    b = seg(load("gulp_b"), .08, .34, fo=.05)
    c = pitch(a, -1.5)
    out = []
    # (event time, clip, clip onset->peak offset, gain dB)
    for te, x, off, g in [(1.55, a, .075, -8), (1.70, b, .072, -8.5), (1.85, c, .081, -7.5)]:
        x = ch(x, lambda v: peq(hp(v, 90), 300, 3, .9))  # a bit more throat body
        out.append((te + .03 - off, norm_pk(x) * db(g)))  # peak lands ~30 ms after the event
    return out


def aah():
    x = seg(load("aah"), .08, .62, fi=.01, fo=.12)
    x = ch(x, lambda v: hp(v, 120))
    return norm_pk(x) * db(0)


# ---------------------------------------------------------------- 2.0-3.0 s: caffeine rush
def power_up():
    n = .55; t = _t(n); u = t / n
    f = 140 * (8.0) ** (u ** .7)                              # 140 -> 1120 Hz
    idx = 4 * (1 - u) + .8
    mod = np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    car = np.sin(2 * np.pi * np.cumsum(f) / SR + idx * mod)
    car2 = np.sin(2 * np.pi * np.cumsum(f * 1.006) / SR + idx * mod)  # detuned copy -> width
    noise = tv_bandpass(pink(len(t), rng), f * 4, 1.0)
    e = np.minimum(1, u / .05) * (1 - np.clip((u - .8) / .2, 0, 1)) ** 1.5
    L = (car + .35 * norm_pk(noise)) * e; R = (car2 + .35 * norm_pk(noise)) * e
    x = np.vstack([L, R])
    swell = seg(load("elec_swell"), 0, .55, fi=.05, fo=.15)
    swell = ch(swell, lambda v: hp(v, 150))
    out = norm_pk(x) * db(-14)
    out[:, :swell.shape[1]] += norm_pk(swell) * db(-18)
    return out


def sparks():
    out = np.zeros((2, _N(1.0)))
    zap = seg(load("zap"), 0, .22, fi=.001, fo=.06)
    zap = ch(zap, lambda v: lp(peq(v, 6000, -4, .7), 9000)) * np.exp(-_t(.22) / .07)[None, :len(zap[0])]
    put_local(out, 0, norm_pk(zap) * db(-12))
    cr = seg(load("sparks"), .05, .95, fi=.002, fo=.2)
    cr = ch(cr, lambda v: lp(v, 10000))
    # alternate crackle bursts left/right
    panlfo = np.sign(np.sin(2 * np.pi * 7 * _t(.9)))[:cr.shape[1]]
    m = cr.mean(0)
    crs = np.vstack([m * (1 + .6 * panlfo), m * (1 - .6 * panlfo)]) * .7
    put_local(out, .05, norm_pk(crs) * db(-15))
    # extra synthetic sparks: tiny bright clicks with fast decay, random pans
    for i in range(14):
        tt = .08 + i * .055 + rng.uniform(-.015, .015)
        k = .03; c = bp(white(_N(k), rng), 2500, 9000) * adsr(k, .0003, .004)
        put_local(out, tt, st(norm_pk(c) * db(-19 - 4 * rng.random()), pan=rng.uniform(-.8, .8)))
    return out


def heartbeats():
    hb = seg(load("heartbeat"), 0, .33, fi=.002, fo=.06)
    m = hb.mean(0)
    # punch layer so the beat reads on small speakers (60-180 Hz thump + saturated 2nd harmonic)
    def thump(f0):
        n = .12; t = _t(n)
        x = chirp(f0 * (1 + .6 * np.exp(-t / .01))) * adsr(n, .002, .035)
        return np.tanh(2.5 * x)
    lay = np.zeros(len(m))
    lay[_N(.022):_N(.022) + _N(.12)] += thump(70)[:len(lay) - _N(.022)]
    lay[_N(.180):_N(.180) + _N(.12)] += .8 * thump(62)[:len(lay) - _N(.180)]
    beat = norm_pk(m) + .7 * norm_pk(lay)
    beat = st(norm_pk(beat))
    beat = pitch(beat, 2.0)                                   # a bit tighter / faster
    return [(t0, beat * db(g)) for t0, g in [(2.04, -9), (2.31, -8), (2.58, -9), (2.85, -9)]]


def note_fm(f, dur, scoop=0.0, bright=1.0):
    """FM brass stab: 1:1 ratio, index follows the amp envelope (brass-like), optional pitch scoop."""
    t = _t(dur); u = t / dur
    fi = f * (1 - scoop * np.exp(-t / .025))
    env = np.minimum(1, t / .012) * np.exp(-t / (dur * .9)) * (1 - np.clip((u - .85) / .15, 0, 1))
    mod = np.sin(2 * np.pi * np.cumsum(fi) / SR)
    y = np.sin(2 * np.pi * np.cumsum(fi) / SR + bright * 3.2 * env * mod)
    return y * env


def stinger():
    out = np.zeros((2, _N(.56)))
    E4, G4, A4, Cs5, E5, G5 = 329.63, 392.0, 440.0, 554.37, 659.26, 783.99
    E2, G2, A2 = 82.41, 98.0, 110.0
    hits = [(0.0, .10, [E4, G4], E2, .55), (.14, .10, [G4, A4], G2, .6), (.28, .27, [A4, Cs5, E5, G5], A2, 1.0)]
    for t0, d, chord, bass, g in hits:
        stab = sum(note_fm(f, d, scoop=.06 if d > .2 else .03) for f in chord) / len(chord)
        stab_r = sum(note_fm(f * 1.004, d, scoop=.06 if d > .2 else .03) for f in chord) / len(chord)
        s = np.vstack([stab, stab_r])
        s = ch(s, lambda v: lp(hp(v, 200), 6000))
        put_local(out, t0, norm_pk(s) * g * db(-9))
        # bass: saturated saw-ish (FM ratio 1, high index) through lowpass
        tb = _t(d + .02)
        bb = np.sin(2 * np.pi * bass * tb + 2.5 * np.sin(2 * np.pi * bass * tb)) * adsr(d + .02, .004, d * .7)
        bb = lp(np.tanh(1.8 * bb), 900)
        put_local(out, t0, st(norm_pk(bb) * g * db(-10)))
    # clap/snare on the final hit: 3 quick noise bursts + body
    k = .2; cl = np.zeros(_N(k))
    for o in (0, .008, .017):
        p = _N(o); burst = bp(white(_N(.04), rng), 900, 5000) * adsr(.04, .0005, .006)
        cl[p:p + len(burst)] += burst
    cl += bp(white(_N(k), rng), 1000, 4000) * adsr(k, .001, .05) * .5
    put_local(out, .28, st(norm_pk(cl) * db(-12), width=.5))
    # tiny kick on the 1st and last hit so it lands
    for t0 in (0.0, .28):
        tk = _t(.15); kk = np.tanh(2 * chirp(50 + 90 * np.exp(-tk / .02)) * adsr(.15, .001, .06))
        put_local(out, t0, st(norm_pk(kk) * db(-11)))
    return out


# ---------------------------------------------------------------- loudness / mastering
def lufs_integrated(x):
    """ITU BS.1770-4 integrated loudness (abs gate -70, rel gate -10), stereo (2,n)."""
    y = np.vstack([lfilter(*_K2, lfilter(*_K1, c)) for c in x])
    w, hop = _N(.4), _N(.1)
    ms = np.array([np.sum(np.mean(y[:, i:i + w] ** 2, axis=1)) for i in range(0, y.shape[1] - w + 1, hop)])
    l = -0.691 + 10 * np.log10(ms + 1e-20)
    g = ms[l > -70]
    if not len(g): return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(g)) - 10
    g = ms[(l > -70) & (l > rel)]
    return -0.691 + 10 * np.log10(np.mean(g))


def true_peak(x):
    return np.max(np.abs(np.vstack([resample_poly(c, 4, 1) for c in x])))


def limiter(x, ceil_db=-1.2, look=.003, rel=.06):
    """look-ahead peak limiter on the 4x-oversampled peak envelope (linked stereo)."""
    ceil = db(ceil_db)
    up = np.vstack([resample_poly(c, 4, 1) for c in x])
    pk = np.max(np.abs(up), axis=0).reshape(-1, 4).max(axis=1)[:x.shape[1]]
    pk = np.pad(pk, (0, x.shape[1] - len(pk)))
    need = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    L = _N(look)
    # minimum over look-ahead window, then smooth release
    from numpy.lib.stride_tricks import sliding_window_view
    nd = np.concatenate([need, np.ones(L)])
    g = sliding_window_view(nd, L + 1).min(axis=1)[:len(need)]
    a = np.exp(-1 / (rel * SR)); out = np.empty_like(g); cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else a * cur + (1 - a) * v
        out[i] = cur
    # short attack smoothing (moving average over the look-ahead), never above required gain
    sm = np.convolve(out, np.ones(L) / L, mode="full")[:len(out)]
    out = np.minimum(out, np.maximum(sm, g))
    return x * out[None, :]


def master(mix, target=-14.0):
    mix = ch(mix, lambda c: hp(c, 28, 2))
    for _ in range(4):
        mix *= db(target - lufs_integrated(mix))
        mix = limiter(mix)
    mix = limiter(mix, -1.2)
    return mix


# ---------------------------------------------------------------- build
def build():
    bus_bed = bed() * db(2)
    fx = np.zeros((2, N))
    fx += tired_layer()
    put(fx, .55, riser())
    put(fx, 1.0, impact())
    put(fx, .985, flash_whoosh())
    put(fx, 1.15 - .05, can_open())                 # pop transient (src .08 - .03 trim) lands at 1.15
    for t0, x in gulps(): put(fx, t0, x)
    put(fx, 1.95 - .03, aah())                      # breath onset at ~1.95
    put(fx, 2.0, power_up() * db(3))
    put(fx, 2.0, sparks())
    for t0, x in heartbeats(): put(fx, t0, x)
    put(fx, 2.45, stinger() * db(3))
    # duck the rush FX slightly under the stinger, keep the hit untouched
    duck = env_pts([(0, 1), (2.44, 1), (2.47, .7), (3.0, .7)])
    fx[:, :] *= np.where(np.arange(N) / SR < 2.0, 1.0, duck)[None, :]
    mix = bus_bed + fx
    mix[:, :_N(.005)] *= np.linspace(0, 1, _N(.005))[None, :]
    mix[:, -_N(.03):] *= np.linspace(1, 0, _N(.03))[None, :]
    return master(mix)


def write(path, x):
    assert x.shape == (2, N)
    pcm = (np.clip(x, -1, 1) * 32767).round().astype("<i2").T.copy()
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    out = build()
    path = os.path.join(HERE, "a.wav")
    write(path, out)
    print(f"wrote {path}: {out.shape[1]} frames = {out.shape[1] / SR:.3f} s, "
          f"I={lufs_integrated(out):.2f} LUFS, TP={20 * np.log10(true_peak(out)):.2f} dBTP")
