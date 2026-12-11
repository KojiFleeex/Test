# synthesized SFX + ambience, mixed under voice.wav -> mix.wav (48 kHz)
import numpy as np, soundfile as sf, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "blender"))
import timemap
SR = 48000
v, vsr = sf.read("../voice2/voice.wav")
v = np.interp(np.arange(0, len(v), vsr / SR), np.arange(len(v)), v)
DUR = timemap.NEW_FRAMES / 24; N = int(DUR * SR)
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]
rng = np.random.default_rng(7)
fx = np.zeros(N); amb = np.zeros(N)
F = lambda f: timemap.sec(f)
def add(buf, t, s, g=1.0):
    i = int(t * SR); j = min(N, i + len(s))
    if i < N: buf[i:j] += g * s[: j - i]
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r); return e
def lp(x, a):  # one-pole lowpass
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
def noise(d): return rng.standard_normal(int(d * SR))
def thump(f0=70, d=0.35, g=1.0):
    t = np.arange(int(d * SR)) / SR; f = f0 * (1 + 2 * np.exp(-t * 30))
    return g * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, d / 4)
def whoosh(d=0.35):
    n = noise(d); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
    return lp(n, 0.08) * e * 0.9
def crack():
    n = noise(0.12) * env(int(0.12 * SR), 0.0005, 0.02); return n * 0.9 + thump(90, 0.25, 0.8)[: len(n)].sum() * 0 + np.pad(thump(90, 0.25, 0.7), (0, 0))[: len(n)]
def squelch(d=0.18, f=380):
    t = np.arange(int(d * SR)) / SR; fr = f * (1 - 0.6 * t / d)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.003, d / 3)
    return s * 0.5 + lp(noise(d), 0.15) * env(len(t), 0.002, d / 5) * 0.6
def clink(f=2200, d=0.6):
    t = np.arange(int(d * SR)) / SR
    return sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2.76, 5.4)) * env(len(t), 0.0005, 0.12) * 0.35
def slice_(d=0.45):
    n = noise(d); hp = n - lp(n, 0.3); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 3
    return hp * e * 0.5
def hiss(d):
    n = noise(d); hp = n - lp(n, 0.5); e = np.minimum(1, np.minimum(np.linspace(0, 6, len(n)), np.linspace(6, 0, len(n))))
    return hp * e * 0.18
def ding():
    t = np.arange(int(0.9 * SR)) / SR
    return (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 1976 * t)) * env(len(t), 0.002, 0.25) * 0.35
def crickets(d):
    t = np.arange(int(d * SR)) / SR; s = np.zeros_like(t)
    for k in range(int(d / 0.9)):
        t0 = k * 0.9 + rng.uniform(0, 0.2)
        for p in range(3):
            i0 = int((t0 + p * 0.06) * SR); n = int(0.035 * SR)
            if i0 + n < len(s): s[i0:i0 + n] += np.sin(2 * np.pi * 4300 * t[:n]) * np.sin(np.pi * np.linspace(0, 1, n))
    return s * 0.12
# --- ambience: warm low drone + desert wind, silent before the punchline
tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt) + 0.25 * np.sin(2 * np.pi * 110 * tt + 0.3 * np.sin(2 * np.pi * 0.2 * tt)))
wind = lp(rng.standard_normal(N), 0.02) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * tt))
amb = drone * 0.05 + wind * 0.25
gate = np.ones(N); a, b = int(F(31.65 * 24) * SR), int(F(32.5 * 24) * SR); gate[a:] = 0.0
gate[a - int(0.3 * SR):a] = np.linspace(1, 0, int(0.3 * SR))
amb *= gate
# --- events (frame numbers from scenes.py)
for f in (130, 194, 248, 299, 376, 425, 440, 462, 473, 490, 519, 582, 708, 777, 848):
    add(fx, F(f) - 0.12, whoosh(0.3), 0.35)
add(fx, F(172), slice_(0.3), 0.6)             # hook slides in
add(fx, F(197), crack(), 0.9)                 # bone breaks
for i in range(8): add(fx, F(222 + i * 3), squelch(0.12, 500 + 30 * i), 0.35)
for i in range(9): add(fx, F(250 + i * 4 + 9), squelch(0.16, 330 + 20 * i), 0.55)
add(fx, F(304), clink(900, 0.5), 0.5)          # bowl tips
for i in range(9): add(fx, F(326 + i * 2), squelch(0.1, 260), 0.35)
add(fx, F(389), slice_(0.6), 0.9)              # knife
for i, f in enumerate((427, 440, 462, 473)): add(fx, F(f + 7), thump(110, 0.25), 0.7); add(fx, F(f + 7), squelch(0.15, 300), 0.4)
for i in range(4): add(fx, F(499 + i * 2), clink(1700 + 200 * i, 0.5), 0.5)
for f in range(519, 582, 12): add(fx, F(f + 2), thump(55, 0.3), 0.9); add(fx, F(f + 5), thump(50, 0.25), 0.6)
add(fx, F(575), ding() * 0.4, 0.5)           # thought bubble pop
add(fx, F(595), hiss(4.0), 1.0)               # natron pouring
add(fx, F(801), ding(), 0.9)                  # review card pops
add(fx, F(35.2 * 24), crickets(2.6), 1.0)             # crickets: no reply
mix_bg = fx * 0.55 + amb
mix = voice * 1.0 + mix_bg
# duck bg under voice
envv = np.convolve(np.abs(voice), np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same')
duck = 1 - 0.45 * np.clip(envv / 0.05, 0, 1)
mix = voice + mix_bg * duck
mix /= max(1e-6, np.max(np.abs(mix))) / 0.89
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
sf.write("mix.wav", np.stack([mix, mix], 1), SR)
print("ok", len(mix) / SR)
