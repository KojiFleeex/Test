import subprocess, sys, glob, os
import numpy as np

SR = 11025

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def feats(x):
    n = 2048; hop = 512
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    S = np.abs(np.fft.rfft(frames, axis=1)) + 1e-9
    freqs = np.fft.rfftfreq(n, 1 / SR)
    edges = np.geomspace(40, SR / 2, 33)
    bands = np.stack([S[:, (freqs >= a) & (freqs < b)].mean(1) for a, b in zip(edges[:-1], edges[1:])], 1)
    L = np.log(bands)
    prof = L.mean(0); prof -= prof.mean()
    # tempo from spectral flux autocorrelation
    flux = np.maximum(np.diff(L, axis=0), 0).sum(1); flux -= flux.mean()
    ac = np.correlate(flux, flux, "full")[len(flux) - 1:]
    fps = SR / hop
    lags = np.arange(len(ac)); bpm = 60 * fps / np.maximum(lags, 1)
    ok = (bpm > 70) & (bpm < 180)
    tempo = bpm[ok][np.argmax(ac[ok])]
    centroid = (S * freqs).sum(1) / S.sum(1)
    density = (flux > flux.std()).mean()
    # chroma for duplicate check
    pc = (np.round(12 * np.log2(np.maximum(freqs, 1) / 440)) % 12).astype(int)
    chroma = np.stack([S[:, (pc == k) & (freqs > 60) & (freqs < 4000)].sum(1) for k in range(12)], 1)
    chroma /= chroma.sum(1, keepdims=True)
    return dict(prof=prof, tempo=tempo, cent=np.median(centroid), dens=density, chroma=chroma, x=x)

def dup(a, b):
    # best correlation of downsampled envelopes over shifts
    ea = np.abs(a["x"][: 256 * 2500]).reshape(-1, 256).mean(1); eb = np.abs(b["x"][: 256 * 2500]).reshape(-1, 256).mean(1)
    ea = (ea - ea.mean()) / ea.std(); eb = (eb - eb.mean()) / eb.std()
    c = np.correlate(ea, eb, "full") / len(ea)
    return c.max()

refs = sys.argv[1:3]; folder = sys.argv[3]
R = {os.path.basename(r): feats(load(r)) for r in refs}
for k, f in R.items():
    print(f"REF {k[:28]:28s} tempo {f['tempo']:5.0f}  centroid {f['cent']:6.0f} Hz  density {f['dens']:.2f}")
rows = []
for p in sorted(glob.glob(os.path.join(folder, "*.mp3"))):
    f = feats(load(p))
    sims = [float(np.dot(f["prof"], r["prof"]) / np.linalg.norm(f["prof"]) / np.linalg.norm(r["prof"])) for r in R.values()]
    dups = [dup(f, r) for r in R.values()]
    rows.append((max(sims), os.path.basename(p), f, sims, dups))
for s, n, f, sims, dups in sorted(rows, reverse=True):
    print(f"{s:.3f}  {n[:46]:46s} tempo {f['tempo']:5.0f} cent {f['cent']:5.0f} dens {f['dens']:.2f}  simP {sims[0]:.2f} simN {sims[1]:.2f}  dupP {dups[0]:.2f} dupN {dups[1]:.2f}")
