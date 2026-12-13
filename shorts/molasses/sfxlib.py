# Sample helpers for sound.py (molasses): real CC0 / CC-BY recordings (Openverse, see sfx_dl/CREDITS.md), cleaned
# (hp, lp, noise gate, trimmed, faded) so no hiss / room tone survives. Mono float64 @ 48 kHz.
import os, numpy as np
from scipy import signal as sg
from scipy.ndimage import uniform_filter1d, maximum_filter1d
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "sfx_dl", "raw")
_cache = {}
_sos = {}

def _hp(x, f, o=2):
    k = ("h", f, o)
    if k not in _sos: _sos[k] = sg.butter(o, f, "highpass", fs=SR, output="sos")
    return sg.sosfilt(_sos[k], x)
def _lp(x, f, o=3):
    k = ("l", f, o)
    if k not in _sos: _sos[k] = sg.butter(o, f, "lowpass", fs=SR, output="sos")
    return sg.sosfilt(_sos[k], x)

def load(i):
    if i not in _cache:
        import wave
        with wave.open(os.path.join(RAW, i + ".wav"), "rb") as w:
            n, ch = w.getnframes(), w.getnchannels(); raw = w.readframes(n)
        x = np.frombuffer(raw, "<i2").astype(np.float64) / 32768.0
        _cache[i] = x.reshape(-1, ch).mean(1)
    return _cache[i]

def gate(x, depth=45.0, win=0.012, hold=0.06, rel=0.05):
    """downward expander relative to the clip's own peak envelope: everything quieter than (peak - depth dB) is pulled down,
    so the noise floor between hits is removed (1:2 below the threshold, floor at -60 dB)."""
    if len(x) < 32: return x
    e = np.sqrt(uniform_filter1d(x ** 2, max(1, int(win * SR))) + 1e-14)
    e = maximum_filter1d(e, max(1, int(hold * SR)))
    e = uniform_filter1d(e, max(1, int(rel * SR)))
    db = 20 * np.log10(e + 1e-12); thr = db.max() - depth
    g = np.where(db >= thr, 0.0, np.maximum(-60.0, (db - thr) * 1.0))
    g = uniform_filter1d(g, max(1, int(0.02 * SR)))
    return x * 10 ** (g / 20)

def fade(x, a=0.004, b=0.03):
    x = x.copy(); na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na > 1: x[:na] *= np.linspace(0, 1, na)
    if nb > 1: x[-nb:] *= np.linspace(1, 0, nb)
    return x

def rate(x, r):
    """play r times faster (pitch+speed), r=1 unchanged"""
    if abs(r - 1) < 1e-3: return x
    n = int(len(x) / r); return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x)

def trim_silence(x, db=-50.0):
    pk = np.abs(x).max()
    if pk <= 0: return x
    idx = np.where(np.abs(x) > pk * 10 ** (db / 20))[0]
    return x[max(0, idx[0] - int(0.003 * SR)): idx[-1] + int(0.02 * SR)] if len(idx) else x

def level(x, mode="pk", target=-20.0):
    """pk: peak 1.  rms: active-part rms at `target` dBFS, peak capped at 1 (for beds / long textures)"""
    pk = np.abs(x).max()
    if pk < 1e-9: return x
    if mode == "pk": return x / pk
    e = np.sqrt(uniform_filter1d(x ** 2, int(0.05 * SR)) + 1e-14); act = e > e.max() * 0.25
    rms = np.sqrt(np.mean(x[act] ** 2)) if act.any() else np.sqrt(np.mean(x ** 2))
    y = x * 10 ** (target / 20) / (rms + 1e-12); p = np.abs(y).max()
    return y / p * 0.95 if p > 0.95 else y

def prep(i, t0=0.0, t1=None, hpf=70, lpf=10000, gdepth=45.0, rev=False, r=1.0, mode="pk", target=-20.0, fa=0.004, fb=0.03, trim=True):
    x = load(i); x = x[int(t0 * SR): (int(t1 * SR) if t1 else None)].copy()
    x = x - np.mean(x)
    if hpf: x = _hp(x, hpf)
    if lpf: x = _lp(x, lpf)
    if gdepth: x = gate(x, gdepth)
    if trim: x = trim_silence(x)
    if rev: x = x[::-1].copy()
    x = rate(x, r)
    return level(fade(x, fa, fb), mode, target)

def hits(i, thr_db=-28.0, gap=0.10, maxlen=0.6, pre=0.004, **kw):
    """split a multi-hit recording into single hits (onsets above thr relative to peak, min gap), each cleaned like prep()"""
    x = load(i); x = x - np.mean(x); x = _hp(x, 60)
    e = np.sqrt(uniform_filter1d(x ** 2, int(0.004 * SR)) + 1e-14); pk = e.max(); thr = pk * 10 ** (thr_db / 20)
    on = []; last = -1e9
    for j in np.where((e[1:] >= thr) & (e[:-1] < thr))[0]:
        if j - last > gap * SR: on.append(j); last = j
    out = []
    for k, j in enumerate(on):
        end = on[k + 1] if k + 1 < len(on) else len(x)
        a = max(0, j - int(pre * SR)); b = min(end, a + int(maxlen * SR), len(x))
        seg = x[a:b].copy(); seg = _lp(seg, kw.get("lpf", 10000)); seg = gate(seg, kw.get("gdepth", 40.0)); seg = fade(seg, 0.002, 0.04)
        out.append(level(seg, "pk"))
    return out
