"""Synthesize SFX + music from cues.json, duck under the voice, write mix.wav.

SFX/music are synthesized with numpy, except cues that name a "file" (CC0/CC-BY
recordings from Openverse, credited in studio/ATTRIBUTION.md).
Usage: python audio.py <episode_dir>
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf

SR = 48000
rng = np.random.default_rng(7)
ep = sys.argv[1]
TL = json.load(open(os.path.join(ep, "timeline.json")))
CUES = json.load(open(os.path.join(ep, "cues.json")))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sfx2 import sfx as sfx2


def tt(n):
    return np.arange(int(n * SR)) / SR


def env(n, a=0.005, r=0.2, curve=4):
    t = tt(n)
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * np.maximum(0, t - a) / max(r, 1e-4))
    return e


def lowpass(x, cutoff):
    """one-pole lowpass; cutoff may be an array"""
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.zeros_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    # fixed-cutoff lowpass via FFT (fast)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bp_fast(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / np.sqrt(1 + (f / hi) ** 4)) * (1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4))
    return np.fft.irfft(X, len(x))


def sweep(f0, f1, n, shape="exp"):
    t = tt(n)
    k = t / n
    f = f0 * (f1 / f0) ** k if shape == "exp" else f0 + (f1 - f0) * k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def noise(n):
    return rng.standard_normal(int(n * SR))


def bell(freq, n, decay=1.5):
    t = tt(n)
    s = sum(a * np.sin(2 * np.pi * freq * m * t) * np.exp(-decay * m ** .7 * t) for m, a in [(1, 1), (2.76, .4), (5.4, .2), (8.9, .08)])
    return s * np.minimum(1, t / 0.002)


def add(out, p, b):
    k = min(len(b), len(out) - p)
    if k > 0: out[p:p + k] += b[:k]


STUDIO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_file(path, trim=0.0, dur=None):
    """decode any audio file (mono, SR) via ffmpeg; path relative to studio/"""
    args = ["ffmpeg", "-v", "error", "-ss", str(trim), "-i", os.path.join(STUDIO, path)]
    if dur: args += ["-t", str(dur)]
    raw = subprocess.run(args + ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def peak_rms(x, win=0.05):
    w = max(1, int(win * SR))
    return np.sqrt(np.max(np.convolve(x ** 2, np.ones(w) / w, mode="valid")) + 1e-12)


def norm(x, p=1.0):
    m = np.max(np.abs(x)) or 1
    return x / m * p


# ---------------- SFX library ----------------
def sfx(name, dur=None):
    if name == "whoosh" or name == "whoosh_down":
        n = 0.5
        t = tt(n)
        e = np.sin(np.pi * np.clip(t / n, 0, 1)) ** 2
        x = noise(n)
        lo = bp_fast(x, 300, 2500) * e
        hi = bp_fast(x, 1500, 6000) * e * np.clip((t / n) * 2 - .3, 0, 1)
        out = lo + (0 if name == "whoosh_down" else .6 * hi)
        if name == "whoosh_down":
            out += .4 * sweep(900, 150, n) * e
        return norm(out, .9)
    if name == "riser":
        n = 0.6
        t = tt(n)
        e = (t / n) ** 2
        return norm(bp_fast(noise(n), 800, 7000) * e + .5 * sweep(200, 1200, n) * e, .8)
    if name == "rewind":
        n = 0.7
        t = tt(n)
        s = sweep(1400, 300, n) * (0.6 + .4 * np.sign(np.sin(2 * np.pi * 18 * t)))
        return norm(s * env(n, .02, .5, 2), .6)
    if name == "pop" or name == "pop_big":
        n = 0.12 if name == "pop" else 0.2
        s = sweep(900 if name == "pop" else 600, 220, n) * env(n, .002, .06 if name == "pop" else .1, 3)
        if name == "pop_big":
            s += .5 * sweep(160, 60, n) * env(n, .002, .1, 3)
        return norm(s, .9)
    if name in ("boom", "slam", "thud"):
        n = {"boom": 1.6, "slam": 0.7, "thud": 0.45}[name]
        body = sweep(85 if name != "thud" else 120, 32, n) * env(n, .003, {"boom": .9, "slam": .3, "thud": .15}[name], 3)
        click = lp_fast(noise(n), 3000 if name != "boom" else 1500) * env(n, .001, .03 if name != "slam" else .08, 3)
        tail = lp_fast(noise(n), 400) * env(n, .005, .5 if name == "boom" else .15, 3) * .5
        return norm(body + .7 * click + tail, .95)
    if name == "notif":
        n = 0.35
        t = tt(n)
        a = bell(1046, n, 6) * (t < .09)
        b = np.roll(bell(1568, n, 5), int(.08 * SR))
        return norm(a + b, .7)
    if name == "tick":
        n = 0.04
        return norm(bp_fast(noise(n), 2000, 7000) * env(n, .0005, .006, 3), .8)
    if name == "tick_loop":
        n = dur or 2
        out = np.zeros(int(n * SR))
        tk = sfx("tick")
        for i in range(int(n)):
            p = int(i * SR); add(out, p, tk[: len(out) - p] * (1 if i % 2 == 0 else .7))
        return out
    if name == "clockspin":
        n = 0.8
        out = np.zeros(int(n * SR))
        tk = sfx("tick")
        times = np.cumsum(np.linspace(.09, .025, 22))
        for x in times:
            p = int(x * SR)
            if p + len(tk) < len(out): add(out, p, tk * .8)
        return out
    if name == "reel":
        n = dur or 2
        out = np.zeros(int(n * SR))
        tk = sfx("tick")
        for x in np.arange(0, n - .05, 1 / 22):
            p = int(x * SR); add(out, p, tk * .6 * (1 if int(x * 22) % 3 == 0 else .6))
        return out
    if name == "reelstop":
        n = 0.25
        return norm(sweep(300, 120, n) * env(n, .001, .05, 3) + .6 * bp_fast(noise(n), 800, 4000) * env(n, .001, .02, 3), .9)
    if name == "clunk":
        n = 0.3
        return norm(sweep(220, 90, n) * env(n, .002, .07, 3) + lp_fast(noise(n), 1800) * env(n, .001, .04, 3), .9)
    if name == "fail":
        n = 0.9
        t = tt(n)
        f = np.where(t < .3, 392, np.where(t < .6, 370, 349)) * (1 + .01 * np.sin(2 * np.pi * 6 * t))
        s = np.sin(2 * np.pi * np.cumsum(f) / SR)
        s = np.sign(s) * np.abs(s) ** .6
        return norm(lp_fast(s, 1800) * env(n, .01, .8, 1.5), .6)
    if name == "bubbles":
        n = dur or 1.6
        out = np.zeros(int(n * SR))
        for i in range(int(n * 9)):
            p = int(rng.uniform(0, n - .1) * SR)
            b = sweep(rng.uniform(400, 900), rng.uniform(1200, 2200), .07) * env(.07, .002, .03, 3)
            add(out, p, b * .5)
        return out
    if name == "desat":
        n = 0.9
        e = env(n, .02, .6, 2)
        return norm(sweep(1200, 80, n) * e + .4 * lp_fast(noise(n), 900) * e, .7)
    if name == "boing":
        n = 0.55
        t = tt(n)
        f = 250 + 250 * (t / n) + 60 * np.sin(2 * np.pi * 14 * t) * np.exp(-4 * t)
        return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .35, 2.5), .8)
    if name == "counter":
        n = dur or .6
        out = np.zeros(int(n * SR))
        for x in np.arange(0, n - .05, n / 10):
            b = bell(1800, .08, 40)
            p = int(x * SR); add(out, p, b * .5)
        return out
    if name == "chime":
        n = 2.0
        out = np.zeros(int(n * SR))
        for i, fq in enumerate([1046.5, 1318.5, 1568, 2093]):
            b = bell(fq, n - i * .07, 2.2)
            p = int(i * .07 * SR); add(out, p, b * .35)
        return out
    if name == "sparkle":
        n = dur or 1.5
        out = np.zeros(int(n * SR))
        for i in range(int(n * 8)):
            b = bell(rng.choice([2093, 2637, 3136, 3520]), .3, 14)
            p = int(rng.uniform(0, n - .3) * SR); add(out, p, b * .25)
        return out
    if name == "clang":  # hammer on hardened glass: metallic hit + glassy ring
        n = 1.2
        hit = lp_fast(noise(n), 5000) * env(n, .0005, .02, 3)
        ring = bell(2350, n, 3.5) * .6 + bell(3720, n, 5) * .35 + bell(1180, n, 4) * .4
        body = sweep(180, 70, n) * env(n, .001, .08, 3) * .8
        return norm(hit * 1.2 + ring + body, .95)
    if name == "ting":
        n = 1.0
        return norm(bell(3136, n, 4) + .5 * bell(4699, n, 6), .7)
    if name == "sizzle":
        n = dur or 1.8
        t = tt(n)
        crackle = (rng.random(len(t)) < .004) * rng.standard_normal(len(t)) * 3
        e = np.minimum(1, t / .03) * np.exp(-1.4 * t)
        return norm(bp_fast(noise(n) + crackle, 2500, 11000) * e + .4 * lp_fast(noise(n), 500) * e, .8)
    if name == "crack":  # tiny glass snap
        n = .25
        return norm(bp_fast(noise(n), 3000, 12000) * env(n, .0003, .01, 3) + .5 * bell(5200, n, 30), .9)
    if name == "shatter":
        n = 2.2
        out = bp_fast(noise(n), 1500, 14000) * env(n, .001, .35, 3) * 1.2
        for i in range(140):
            x = rng.exponential(.25)
            if x > n - .2: continue
            b = bell(rng.uniform(2500, 7500), .2, rng.uniform(20, 45)) * rng.uniform(.1, .5) * np.exp(-x * 1.5)
            add(out, int(x * SR), b)
        thump = sweep(120, 35, n) * env(n, .002, .25, 3) * .9
        return norm(out + thump, .95)
    if name == "press":  # screw press creak + grind
        n = dur or 1.0
        t = tt(n)
        f = 90 + 40 * np.sin(2 * np.pi * 1.3 * t)
        sq = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) < .3)
        return norm(bp_fast(sq + .3 * noise(n), 300, 2500) * np.minimum(1, t / .1) * np.minimum(1, (n - t) / .1), .6)
    if name == "steps":
        n = dur or 2
        out = np.zeros(int(n * SR))
        for x in np.arange(0, n - .2, .42):
            st = lp_fast(noise(.12), 900) * env(.12, .002, .03, 3)
            add(out, int(x * SR), st * (.8 if int(x / .42) % 2 else .6))
        return out
    if name == "laughs":  # synthetic crowd chuckle: pitched "ha" bursts
        n = dur or 1.6
        out = np.zeros(int(n * SR))
        for v in range(5):
            f0 = rng.uniform(150, 320); x = rng.uniform(0, .2)
            while x < n - .2:
                k = .13
                t = tt(k)
                vow = np.sin(2 * np.pi * np.cumsum(np.full(len(t), f0 * (1 - .15 * t / k))) / SR)
                vow = bp_fast(np.sign(vow) * np.abs(vow) ** .5 + .5 * noise(k), 400, 2600)
                add(out, int(x * SR), vow * np.sin(np.pi * t / k) ** 2 * .3)
                x += rng.uniform(.16, .24)
        return norm(out, .7)
    raise ValueError(name)


# ---------------- Music ----------------
def note_hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def pad(chord, n, bright=1.0):
    t = tt(n)
    s = np.zeros_like(t)
    for m in chord:
        for det in (-0.12, 0, 0.12):
            f = note_hz(m + det)
            ph = rng.uniform(0, 2 * np.pi)
            # soft saw: few harmonics
            for h in range(1, 6):
                s += np.sin(2 * np.pi * f * h * t + ph * h) / h ** (1.6 / bright)
    a = np.minimum(1, t / 0.6) * np.minimum(1, (n - t) / 0.4)
    return s * a


def pluck(m, n=0.6):
    t = tt(n)
    f = note_hz(m)
    s = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (5 + 3 * h)) / h for h in range(1, 6))
    return s * np.minimum(1, t / .003)


def kick(n=0.35):
    return sweep(140, 45, n) * env(n, .002, .12, 3)


def music(mood, n):
    out = np.zeros(int(n * SR))
    if mood == "room":  # hall room tone: brown noise + far air, no tones
        b = np.cumsum(noise(n)); b -= np.convolve(b, np.ones(4801) / 4801, mode="same")
        out = lp_fast(b, 350) * .7 + bp_fast(noise(n), 900, 3000) * .05
    elif mood == "void":  # x-ray world: airy low hum
        t = tt(n)
        out = (np.sin(2 * np.pi * 55 * t) + .5 * np.sin(2 * np.pi * 82.5 * t)) * (.6 + .4 * np.sin(2 * np.pi * .25 * t)) * .4
        out += bp_fast(noise(n), 200, 1500) * .3
    elif mood == "dark":
        chords = [[45, 52, 60], [41, 48, 57], [43, 50, 59], [40, 47, 55]]  # Am F G Em (low)
        bar = 2.4
        for i in range(int(np.ceil(n / bar))):
            seg = pad(chords[i % 4], bar + .5, .7)
            p = int(i * bar * SR)
            m = min(len(seg), len(out) - p)
            if m > 0: out[p:p + m] += seg[:m] * .5
        out = lp_fast(out, 900)
        # slow heartbeat pulse
        for x in np.arange(0.0, n, 1.2):
            k = kick(.3) * .5
            p = int(x * SR); m = min(len(k), len(out) - p)
            out[p:p + m] += k[:m]
            p2 = int((x + .22) * SR); m2 = min(len(k), len(out) - p2)
            if m2 > 0: out[p2:p2 + m2] += k[:m2] * .6
    else:
        bpm = 100; beat = 60 / bpm; bar = beat * 4
        chords = [[48, 55, 64], [43, 50, 59], [45, 52, 60], [41, 48, 57]]  # C G Am F
        arp = [0, 1, 2, 1, 2, 1, 0, 2]
        for i in range(int(np.ceil(n / bar))):
            ch = chords[i % 4]
            seg = pad(ch, bar + .4, 1.0) * .3
            p = int(i * bar * SR); m = min(len(seg), len(out) - p)
            if m > 0: out[p:p + m] += seg[:m]
            for j in range(8):
                pl = pluck(ch[arp[j]] + 24, .5) * .55
                q = int((i * bar + j * beat / 2) * SR); m = min(len(pl), len(out) - q)
                if m > 0: out[q:q + m] += pl[:m]
            for j in range(4):
                k = kick() * (.9 if j % 2 == 0 else .55)
                q = int((i * bar + j * beat) * SR); m = min(len(k), len(out) - q)
                if m > 0: out[q:q + m] += k[:m]
                hh = bp_fast(noise(.05), 6000, 12000) * env(.05, .001, .015, 3) * .25
                q2 = int((i * bar + j * beat + beat / 2) * SR); m2 = min(len(hh), len(out) - q2)
                if m2 > 0: out[q2:q2 + m2] += hh[:m2]
        out = lp_fast(out, 6000)
    fade = int(.3 * SR)
    out[:fade] *= np.linspace(0, 1, fade); out[-fade:] *= np.linspace(1, 0, fade)
    return norm(out, 1.0)


# ---------------- Mix ----------------
def beat_time(ref):
    if ref == "END": return TL["duration"]
    sc, bt = ref.split(".")
    for s in TL["segments"]:
        if s["scene"] == sc and s["beat"] == bt: return s["start"]
    raise KeyError(ref)


tmpv = os.path.join(ep, "_voice48.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(ep, "voice.wav"), "-ar", str(SR), "-ac", "1", tmpv], check=True)
voice, _ = sf.read(tmpv); os.remove(tmpv)
N = len(voice)
mus = np.zeros(N); fx = np.zeros(N)

for m in CUES["music"]:
    a = 0 if m["from"] in ("bed.a", "START") else beat_time(m["from"]) + m.get("off", 0)
    b = beat_time(m["to"]) + m.get("toff", 0)
    seg = music(m["mood"], b - a + .3) * m["gain"]
    p = int(a * SR); k = min(len(seg), N - p)
    mus[p:p + k] += seg[:k]

for ci, c in enumerate(CUES["sfx"]):
    if "word" in c:
        ref, pre = c["word"].split(":"); sc, bt = ref.split(".")
        nth = int(pre.split("#")[1]) if "#" in pre else 1; pre = pre.split("#")[0]
        sg = next(x for x in TL["segments"] if x["scene"] == sc and x["beat"] == bt)
        hits = [w["start"] for w in sg["words"] if "".join(ch for ch in w["w"].lower() if ch.isalpha()).startswith(pre)]
        at = (hits[nth - 1] if len(hits) >= nth else sg["start"]) + c.get("off", 0)
    else:
        at = beat_time(c["at"]) + c.get("off", 0)
    s = sfx2(c["sfx"], c.get("dur"), seed=ci)
    if "file" in c:  # recorded SFX, matched to the synth version's loudest 50 ms so cue gains still hold
        f = load_file(c["file"], c.get("trim", 0), c.get("fdur"))
        fo = int(.01 * SR); f[:fo] *= np.linspace(0, 1, fo); f[-fo:] *= np.linspace(1, 0, fo)
        s = f * peak_rms(s) / peak_rms(f) * c.get("fgain", 1.0)
    s = s * c.get("gain", .5)
    p = max(0, int(at * SR)); k = min(len(s), N - p)
    fx[p:p + k] += s[:k]

# ---------------- Bus processing (per loudness analysis vs reference shorts) ----------------
from scipy import signal
import pyloudnorm as pyln


def bq(x, kind, f, order=2):
    sos = signal.butter(order, f, btype=kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def peq(x, f0, gain_db, q):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


def env_follow(x, win_s):
    w = max(1, int(win_s * SR))
    return np.sqrt(np.convolve(x ** 2, np.ones(w) / w, mode="same") + 1e-12)


def smooth_gain(g, att, rel):
    out = np.empty_like(g); acc = 1.0
    ka = np.exp(-1 / (att * SR)); kr = np.exp(-1 / (rel * SR))
    for i in range(len(g)):
        k = ka if g[i] < acc else kr
        acc = k * acc + (1 - k) * g[i]; out[i] = acc
    return out


def downsampled_gain(g_fn, x, att, rel, hop=48):
    # compute gain on a hop grid (fast), then interpolate
    xs = x[::hop]
    g = g_fn(xs)
    out = np.empty_like(g); acc = 1.0
    ka = np.exp(-hop / (att * SR)); kr = np.exp(-hop / (rel * SR))
    for i in range(len(g)):
        k = ka if g[i] < acc else kr
        acc = k * acc + (1 - k) * g[i]; out[i] = acc
    return np.interp(np.arange(len(x)), np.arange(len(out)) * hop, out)


# voice: HPF 75 Hz, low-shelf-ish cut, 3:1 compression
voice = bq(voice, "highpass", 75)
voice = peq(voice, 120, -2, .7)
voice = peq(voice, 6500, CUES.get("deess_db", -5), 1.6); voice = peq(voice, 4200, -1.2, 1.0)   # tame TTS sibilance (review r1: 5-9 kHz only 7 dB under mids)
venv10 = env_follow(voice, .01)
thr = np.percentile(venv10[venv10 > 1e-4], 55)
def comp_gain(e):
    over = np.maximum(e / thr, 1.0)
    return over ** (1 / 4 - 1)
vg = downsampled_gain(lambda xs: comp_gain(xs), venv10, .005, .08)
voice = voice * vg
voice = voice / (np.max(np.abs(voice)) + 1e-9) * .89

# speech activity for ducking
vrms = env_follow(voice, .1)
talk = np.clip(vrms / (np.percentile(vrms, 60) + 1e-9), 0, 1)

# SFX bus: HPF 80, LPF 10k, -4 dB @3.5k, duck -3 dB under voice, peak ceiling voice_peak - 3 dB (was -6; soundedit rec.)
fx = bq(fx, "highpass", 80); fx = bq(fx, "lowpass", 10000)
fx = peq(fx, 3500, -2, .9); fx = peq(fx, 6500, 4, .8)   # r1: SFX top end was 25 dB down -> dull
dk = downsampled_gain(lambda xs: 1 - (1 - 10 ** (-3 / 20)) * xs, talk, .01, .15)
fx = fx * CUES.get("fx_gain", 1.1) * dk
ceil = np.max(np.abs(voice)) * 10 ** (-3 / 20)
fx = fx * downsampled_gain(lambda xs: np.minimum(1, ceil / (np.maximum.reduceat(np.abs(fx), np.arange(0, len(fx), 48))[:len(xs)] + 1e-9)), fx, .002, .05)

# ambience bed: HPF 110 (24 dB/oct), LPF 4k, duck ~6 dB under speech
mus = bq(mus, "highpass", 110, 4); mus = bq(mus, "lowpass", 4000)
mus = mus * downsampled_gain(lambda xs: 1 - CUES.get("duck", 0.5) * xs, talk, .05, .3)

# music bed (recorded track): own bus, set ~20 LU under the voice, light duck, lift at the end
bed = np.zeros(N)
mb = CUES.get("music_bed")
if mb:
    meter0 = pyln.Meter(SR)
    m = load_file(mb["file"], mb.get("trim", 0), N / SR + .1)[:N]
    bed[:len(m)] = m
    fo = int(mb.get("fade_out", .5) * SR); bed[N - fo:] *= np.linspace(1, 0, fo)
    bed = bq(bed, "highpass", mb.get("hpf", 70), 4)
    for f0, g, q in mb.get("peq", []): bed = peq(bed, f0, g, q)
    if mb.get("level", 0):   # slow leveller: lifts the quiet gaps of a staccato bed (ratio ~ 1/(1-level)), max +12 dB
        be = env_follow(bed, .25); ref = np.percentile(be[be > 1e-5], 70)
        bed = bed * downsampled_gain(lambda xs: np.clip((ref / (xs + 1e-6)) ** mb["level"], .7, 4.0), be, .02, .25)   # e.g. presence lift so the bed survives phone speakers
    bed *= 10 ** ((meter0.integrated_loudness(voice) + mb.get("lu_re_voice", -20) - meter0.integrated_loudness(bed)) / 20)
    bed *= downsampled_gain(lambda xs: 1 - (1 - 10 ** (-mb.get("duck_db", 2) / 20)) * xs, talk, .08, .5)
    tl = mb.get("tail_s", 4); t = np.arange(N) / SR
    bed *= 10 ** (mb.get("tail_db", 4) / 20 * np.clip((t - (N / SR - tl)) / 2.5, 0, 1))
    print("music bed LU re voice:", round(meter0.integrated_loudness(bed) - meter0.integrated_loudness(voice), 1))

mix = voice + fx + mus + bed
# master: two-pass normalize to -14 LUFS, then look-ahead true-peak-ish limiter at -1 dBTP
meter = pyln.Meter(SR)
def limit(mix):
    up = signal.resample_poly(mix, 4, 1)
    la = int(.005 * SR)
    pk = np.maximum.reduceat(np.abs(up), np.arange(0, len(up), 4))[:len(mix)]
    pkw = np.array([pk[i:i + la].max() for i in range(0, len(pk), la)]).repeat(la)[:len(pk)]
    lim = 10 ** (-1.2 / 20)
    gl = np.minimum(1, lim / (pkw + 1e-9))
    gl = np.minimum(gl, np.roll(gl, -la))
    gs = smooth_gain(gl[::24], 1e-4, .06).repeat(24)[:len(mix)]
    gs = np.minimum(gs, np.minimum(gl, 1))
    mix = mix * gs
    return mix

for _ in range(4):
    mix = mix * 10 ** ((-14 - meter.integrated_loudness(mix)) / 20)
    mix = limit(mix)
print("LUFS", round(meter.integrated_loudness(mix), 2), "peak dBFS", round(20 * np.log10(np.max(np.abs(mix))), 2))
sf.write(os.path.join(ep, "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
print("mix written", N / SR, "s")
