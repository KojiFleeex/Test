#!/usr/bin/env python
"""Provisional SFX for the wedding-cake test, synthesised (numpy) and placed BY EVENT TIME from torte.js (contacts, cloth, release).
Sound design rules from BLOKY_NEXT_START: SFX come from visible contacts, small speaker/mono check, no constant room tone/hiss (Creator taste).
Outputs: sfx.wav (SFX only), mix.wav (voice_dry + sfx, mono 48 k), events.json.   usage: python build_audio.py && python mix_sfx.py"""
import wave, json, os, numpy as np
from scipy import signal
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; T = 8.2
rng = np.random.default_rng(7)
def rd(name):
    w = wave.open(os.path.join(HERE, name)); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768; return x
def lp(x, f): b, a = signal.butter(2, f / (SR / 2), "low"); return signal.lfilter(b, a, x)
def hp(x, f): b, a = signal.butter(2, f / (SR / 2), "high"); return signal.lfilter(b, a, x)
def bp(x, f0, f1): b, a = signal.butter(2, [f0 / (SR / 2), f1 / (SR / 2)], "band"); return signal.lfilter(b, a, x)
def env(n, a=0.004, d=0.08): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def squish(dur=0.16, g=1.0):   # soft press into cream: low noise burst + falling thump, no click
    n = int(dur * SR); t = np.arange(n) / SR; nz = lp(rng.standard_normal(n), 900) * env(n, 0.006, 0.05); th = np.sin(2 * np.pi * (170 - 90 * t / dur) * t) * env(n, 0.004, 0.06) * 0.7
    return g * (0.55 * nz + th) * 0.5
def paper_tap(g=1.0):          # straw released: tiny dry tick + 2 wobble ticks
    n = int(0.12 * SR); a = bp(rng.standard_normal(n), 1800, 4200) * env(n, 0.001, 0.012); out = a.copy()
    for k, (dt, gg) in enumerate([(0.05, 0.5), (0.09, 0.25)]): i = int(dt * SR); out[i:] += 0.0 * out[i:]; out[i:i + int(0.02 * SR)] += (bp(rng.standard_normal(int(0.02 * SR)), 1800, 4200) * env(int(0.02 * SR), 0.0008, 0.006) * gg)
    return g * out * 0.5
def cloth(dur=0.22, g=1.0):    # hand over the eyes: soft broadband swish
    n = int(dur * SR); t = np.arange(n) / SR; return g * bp(rng.standard_normal(n), 300, 2400) * np.sin(np.pi * t / dur) ** 2 * 0.25
def plop(g=1.0):               # tiny cream plop in the speech pause
    n = int(0.08 * SR); t = np.arange(n) / SR; return g * np.sin(2 * np.pi * (520 - 260 * t / 0.08) * t) * env(n, 0.002, 0.02) * 0.35
def rub(dur=0.3, g=1.0):       # the held last contact: slow squeak-less press, cream sliding
    n = int(dur * SR); t = np.arange(n) / SR; return g * lp(rng.standard_normal(n), 700) * np.sin(np.pi * t / dur) ** 1.5 * 0.18
# event times = torte.js design constants
EV = [("press_straw0", 0.45, squish, dict(g=1.0)), ("press_straw0_b", 0.78, squish, dict(g=0.7, dur=0.22)), ("drop_plop", 1.05, plop, {}), ("straw0_release", 1.62, paper_tap, {}),
      ("cloth_cover", 5.12, cloth, {}), ("press1", 6.46, squish, dict(g=0.8)), ("press2", 6.76, squish, dict(g=0.8)), ("press3", 7.06, squish, dict(g=0.85)),
      ("press4", 7.36, squish, dict(g=0.9)), ("press5", 7.66, squish, dict(g=1.1, dur=0.2)), ("press5_hold", 7.72, rub, {})]
sfx = np.zeros(int(T * SR), np.float32)
for name, t, fn, kw in EV:
    x = fn(**kw).astype(np.float32); a = int(t * SR); sfx[a:a + len(x)] += x[:len(sfx) - a]
voice = rd("voice_dry.wav"); voice = np.pad(voice, (0, max(0, len(sfx) - len(voice))))[:len(sfx)]
# duck the SFX under speech (voice always first): simple envelope follower
e = np.sqrt(np.convolve(voice ** 2, np.ones(int(0.04 * SR)) / int(0.04 * SR), "same")); duck = 1 - 0.55 * np.clip(e / 0.12, 0, 1)
mix = voice + sfx * 1.15 * duck; mix = np.tanh(mix * 1.05) * 0.92
for nm, arr in (("sfx.wav", sfx / (np.abs(sfx).max() + 1e-9) * 0.8), ("mix.wav", mix)):
    w = wave.open(os.path.join(HERE, nm), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((arr * 32767).astype(np.int16).tobytes()); w.close()
json.dump([[n, t] for n, t, _, _ in EV], open(os.path.join(HERE, "events.json"), "w"))
print("ok", len(EV), "events; peak", float(np.abs(mix).max()))
