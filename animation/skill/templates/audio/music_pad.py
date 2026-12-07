#!/usr/bin/env python3
"""Beatloses Ambient-Musikbett (Stil der Referenz-Shorts, analysis/audio.md Abschnitt 3).

Verwendung:
    python3 music_pad.py --dur 62 --key D --mood curious --seed 7 --out pad.wav
    Optionen: --key C..B (auch C#, Bb), --mood curious|tense|warm|night, --lufs -24
    Python: from music_pad import render_pad; x = render_pad(62, "D", "curious", 7)  # (2, N) float, 48 kHz

Aufbau: Drone (Grundton, Oktaven 60-300 Hz) + Pad aus 3-4 Akkordtoenen (3 detunte Stimmen, weiche
Attack/Release, Akkordwechsel alle 8-16 s per Ueberblendung) + weiche Mallet-Toene 0.8-2.4 kHz
(zufaellige Abstaende 0.5-2 s, kein Raster, deterministisch per Seed) + leiser 4-8 kHz-Schimmer + kurzer Hall.
Pegel wird sanft nivelliert (konstant +-2 dB) und auf -24 LUFS (Stem) gesetzt; Mix-Script legt es ca. -14 LU unter die Stimme.

Messung (2026-12-07, ffmpeg ebur128, 48 kHz stereo 24 bit):
  --dur 62 --key D --mood curious --seed 7 -> I -24.0 LUFS, LRA 0.6 LU, Peak -13.9 dBFS, Energie >4 kHz 0.7 %
  --dur 62 --key A --mood night  --seed 3 -> I -24.0 LUFS, LRA 0.3 LU, Peak -13.9 dBFS, Energie >4 kHz 0.8 %
  Kurzzeit-Lautheit (3 s) schwankt nur -24.5..-23.7 LUFS (< +-1 dB). Gleicher Seed -> identische Datei.
"""
import argparse
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dsp  # noqa: E402
from dsp import SR, TAU  # noqa: E402

NOTE = {"C": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3, "E": 4, "F": 5, "F#": 6, "GB": 6,
        "G": 7, "G#": 8, "AB": 8, "A": 9, "A#": 10, "BB": 10, "B": 11}

# Akkorde als Halbton-Abstand zum Grundton (Stufen-Progression), Skala fuer Mallets
MOODS = {
    "curious": dict(chords=[(0, 4, 7, 11), (5, 9, 12, 16), (7, 11, 14), (9, 12, 16), (2, 5, 9)],
                    scale=[0, 2, 4, 7, 9, 11], dark=0.55, pluck_db=-3, bright=1.0, change=(9, 14)),
    "tense": dict(chords=[(0, 3, 6, 10), (1, 5, 8), (0, 3, 7, 10), (6, 9, 12), (8, 11, 15)],
                  scale=[0, 1, 3, 6, 7, 10], dark=0.45, pluck_db=-5, bright=0.7, change=(8, 12)),
    "warm": dict(chords=[(0, 4, 7, 12), (9, 12, 16), (5, 9, 12, 16), (7, 11, 14), (0, 4, 7, 9)],
                 scale=[0, 2, 4, 7, 9], dark=0.7, pluck_db=-4, bright=0.8, change=(10, 16)),
    "night": dict(chords=[(0, 7, 12), (0, 3, 7, 10), (-2, 3, 7, 10), (-4, 0, 3, 7), (-5, 0, 2, 7)],
                  scale=[0, 3, 5, 7, 10], dark=0.4, pluck_db=-6, bright=0.5, change=(11, 16)),
}


def _f(root_midi, semis):
    return 440.0 * 2 ** ((root_midi + semis - 69) / 12.0)


def _root_midi(key, lo_hz=60.0):
    pc = NOTE[key.upper()]
    m = 36 + pc  # C2.. region
    while _f(m, 0) < lo_hz:
        m += 12
    return m


def _voice(f, n, r, dark, nh=5):
    """weiche Pad-Stimme: 3 detunte Saegezahn-artige Obertoene (Chorus), tiefpass-gewichtet"""
    t = np.arange(n) / SR
    y = np.zeros(n)
    for det in (-6.0, 0.0, 5.0):  # cent
        fd = f * 2 ** (det / 1200.0 + r.uniform(-1, 1) * 0.0004)
        ph = r.uniform(0, TAU)
        vib = 1 + 0.0006 * np.sin(TAU * r.uniform(0.15, 0.4) * t + r.uniform(0, TAU))
        for h in range(1, nh + 1):
            if fd * h > 3000:
                break
            y += np.sin(TAU * fd * h * t * vib + ph * h) / h ** (1.0 + 2.0 * (1 - dark))
    return y / 3


def _env(n, a, rel):
    e = np.ones(n)
    na, nr = min(n, dsp.ns(a)), min(n, dsp.ns(rel))
    e[:na] = 0.5 - 0.5 * np.cos(np.pi * np.arange(na) / max(na, 1))
    e[n - nr:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(nr) / max(nr, 1))
    return e


def _mallet(f, r, bright):
    """glockiger Einzelton: Sinus + inharmonische Teiltoene, exp. Abklang, weicher Anschlag"""
    d = r.uniform(0.9, 1.8)
    n = dsp.ns(d * 1.6)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, dec in ((1, 1.0, d * 0.45), (2.76, 0.18 * bright, d * 0.18), (5.4, 0.05 * bright, d * 0.08)):
        if f * ratio < 6000:
            y += amp * np.sin(TAU * f * ratio * t) * np.exp(-t / dec)
    y *= np.minimum(1, t / 0.008)  # 8 ms Attack, kein Klick
    return y


def render_pad(dur, key="D", mood="curious", seed=7, lufs=-24.0):
    if mood not in MOODS:
        raise ValueError("mood: " + "|".join(MOODS))
    mp = MOODS[mood]
    r = dsp.rng(seed)
    pre = 3.0
    total = dur + pre + 3.0  # Vorlauf/Nachlauf, wird abgeschnitten (Hall-Einschwingen)
    N = dsp.ns(total)
    t = np.arange(N) / SR
    root = _root_midi(key)
    drone_root = root  # 60-130 Hz je nach Tonart
    pad = np.zeros((2, N))

    # ---- Drone: Grundton in Oktaven 60-300 Hz, langsame Amplitudenatmung
    drone = np.zeros(N)
    for k, (oct_, amp) in enumerate(((0, 1.0), (1, 0.55), (2, 0.28))):
        f = _f(drone_root, 12 * oct_)
        if f > 300:
            continue
        lfo = 1 + 0.12 * np.sin(TAU * r.uniform(0.04, 0.09) * t + r.uniform(0, TAU))
        drone += amp * lfo * (np.sin(TAU * f * t) + 0.25 * np.sin(TAU * 2.003 * f * t)) * (1 if k else 1.2)
    pad += dsp.widen(drone * 0.4, r, 9.0, 0.3)

    # ---- Pad: Akkordwechsel mit Ueberblendung
    seq = []
    tc, ci = 0.0, int(r.integers(len(mp["chords"])))
    while tc < total:
        seg = r.uniform(*mp["change"])
        seq.append((tc, seg, mp["chords"][ci]))
        tc += seg
        ci = (ci + int(r.integers(1, len(mp["chords"])))) % len(mp["chords"])
    xf = 3.5
    for (c0, seg, chord) in seq:
        s0 = max(0.0, c0 - xf / 2)
        s1 = min(total, c0 + seg + xf / 2)
        n = dsp.ns(s1 - s0)
        env = _env(n, xf if c0 > 0 else 0.05, xf)
        for j, semi in enumerate(chord[:4]):
            f = _f(root + 12, semi)  # Pad ab ca. 130 Hz aufwaerts
            while f > 700:
                f /= 2
            while f < 120:
                f *= 2
            v = _voice(f, n, r, mp["dark"]) * env
            v = dsp.pan(v, (j / max(len(chord) - 1, 1) - 0.5) * 0.9 + r.uniform(-0.1, 0.1))
            dsp.place(pad, v, s0, 0.5 / np.sqrt(len(chord)))
    pad = dsp.lp(pad, 2200 + 2500 * mp["dark"], 2)

    # ---- Mallets 0.8-2.4 kHz, Abstaende 0.5-2 s (ohne Raster)
    pl = np.zeros((2, N))
    tp = pre - 1.0 + r.uniform(0, 1)
    last = None
    while tp < total - 2.0:
        # aktiver Akkord -> Toene aus Skala, bevorzugt Akkordtoene
        act = [c for (c0, seg, c) in seq if c0 <= tp][-1]
        pool = [s for s in mp["scale"]] + list(act) * 2
        for _ in range(8):
            semi = int(r.choice(pool))
            f = _f(root + 12, semi)
            while f < 800:
                f *= 2
            while f > 2400:
                f /= 2
            if last is None or abs(f - last) > 1.0:
                break
        last = f
        y = _mallet(f, r, mp["bright"]) * 10 ** (r.uniform(-4, 0) / 20)
        dsp.place(pl, dsp.pan(y, r.uniform(-0.7, 0.7)), tp, 10 ** (mp["pluck_db"] / 20) * 0.35)
        tp += r.uniform(0.5, 2.0)

    # ---- Schimmer 4-8 kHz: gefiltertes Rauschen, langsam moduliert + selten Glitzer-Sinus
    sh = dsp.bp(r.standard_normal((2, N)), 4500, 7500, 2)
    sh *= (0.5 + 0.5 * dsp.smooth_noise(N, r, 0.3)) if hasattr(dsp, "smooth_noise") else 1
    sh *= 0.4

    wet_in = pad + pl * 0.8
    ir = dsp.make_ir(2.6, seed + 101, hf=1.2)
    wet = dsp.convolve_st(wet_in, ir)
    mix = pad + pl + 0.5 * wet + sh + drone[None, :] * 0.0

    # ---- Ausschnitt (Vorlauf weg), Fades, Nivellierung, Normalisierung
    a = dsp.ns(pre)
    mix = mix[:, a: a + dsp.ns(dur)]
    mix = mix - mix.mean(axis=1, keepdims=True)
    fin, fout = min(dsp.ns(0.4), mix.shape[1] // 4), min(dsp.ns(1.2), mix.shape[1] // 4)
    mix[:, :fin] *= (0.5 - 0.5 * np.cos(np.pi * np.arange(fin) / fin))
    mix[:, -fout:] *= (0.5 + 0.5 * np.cos(np.pi * np.arange(fout) / fout))
    mix = _level(mix)
    return dsp.norm_to(mix, lufs, "integrated") if _has_int() else mix


def _has_int():
    return True


def _level(x, win=3.0, depth=0.85):
    """sanftes Nivellieren: langsame RMS-Huellkurve (K-gewichtet) glaetten und Schwankung zu 85 % ausgleichen"""
    k = dsp.kfilt(x)
    p = (k ** 2).sum(axis=0)
    n = int(SR * win)
    c = np.cumsum(np.pad(p, (n // 2, n - n // 2), mode="edge"))
    m = (c[n:] - c[:-n])[: x.shape[1]] / n
    db = 10 * np.log10(m + 1e-12)
    # Fade-Bereiche nicht ausgleichen: Referenz = Median
    ref = np.median(db[int(SR * 2): max(int(SR * 3), x.shape[1] - int(SR * 2))])
    g = 10 ** (-(db - ref) * depth / 20)
    edge = min(dsp.ns(1.0), x.shape[1] // 4)
    w = np.ones(x.shape[1])
    w[:edge] = np.linspace(0, 1, edge)
    w[-edge:] = np.linspace(1, 0, edge)
    g = 1 + (np.clip(g, 0.5, 2.0) - 1) * w
    return x * g[None, :]


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--dur", type=float, default=62.0)
    ap.add_argument("--key", default="D")
    ap.add_argument("--mood", default="curious", choices=list(MOODS))
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--lufs", type=float, default=-24.0)
    ap.add_argument("--out", default="pad.wav")
    a = ap.parse_args(argv)
    x = render_pad(a.dur, a.key, a.mood, a.seed, a.lufs)
    dsp.write_wav(a.out, x, 24)
    print(f"{a.out}: {x.shape[1] / SR:.1f} s, {dsp.integrated(x):.1f} LUFS, TP {dsp.true_peak(x):.1f} dBTP, LRA {dsp.lra(x):.1f}")


if __name__ == "__main__":
    main()
