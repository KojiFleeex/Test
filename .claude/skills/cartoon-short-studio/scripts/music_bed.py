#!/usr/bin/env python3
"""Fit a music track to the video length so its NATURAL ENDING lands on the last frame, with no silent gaps.
usage: python3 -I music_bed.py track.mp3 out.flac DUR [--gapless]
 - default: take the last DUR s before the track's final decay (ending lands on the cut).
 - --gapless: remove internal silences (>0.4 s) by splicing at spectrally matched points, then loop-extend
   with self-similar splices (corr >= .9 found automatically) until >= DUR, keeping the ending.
Prints the splice points + correlation; write them into cues.json music_bed._why.
"""
import subprocess, sys, numpy as np, soundfile as sf
src, dst, DUR = sys.argv[1], sys.argv[2], float(sys.argv[3]); sr = 44100
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '2', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
m = x.mean(1); hop = 512; N = 2048; w = np.hanning(N)
F = np.log(np.array([np.abs(np.fft.rfft(m[i:i + N] * w))[5:400] for i in range(0, len(m) - N, hop)]) + 1e-4); F -= F.mean(1, keepdims=True)
rms = np.array([np.sqrt(np.mean(m[i:i + hop] ** 2)) for i in range(0, len(m) - hop, hop)]); db = 20 * np.log10(rms + 1e-9)
loud = np.where(db > db.max() - 40)[0]; end_t = (loud[-1] + 1) * hop / sr          # last audible moment
sil = []; i = 0                                                                    # internal silences
while i < len(db):
    if db[i] < db.max() - 40 and i < loud[-1]:
        j = i
        while j < len(db) and db[j] < db.max() - 40: j += 1
        if (j - i) * hop / sr > .4 and i > loud[0]: sil.append((i * hop / sr, j * hop / sr))
        i = j
    else: i += 1
fr = lambda t: int(t * sr / hop)
def best(a0, a1, b0, b1, wl=1.5):
    n = int(wl * sr / hop); bs, out = -9, None
    for ia in range(max(n, fr(a0)), fr(a1)):   # clamp: a silence near the start has < wl s of history
        ref = F[ia - n:ia].ravel()
        for ib in range(max(n, fr(b0)), fr(b1)):
            c = np.corrcoef(ref, F[ib - n:ib].ravel())[0, 1]
            if c > bs: bs, out = c, (ia * hop / sr, ib * hop / sr)
    return out, bs
fad = int(.03 * sr)
def join(p, q): r = np.linspace(0, 1, fad)[:, None]; return np.concatenate([p[:-fad], p[-fad:] * (1 - r) + q[:fad] * r, q[fad:]])
seg = lambda a, b: x[int(a * sr):int(b * sr)]
if '--gapless' not in sys.argv:
    st = max(0, end_t - DUR); y = seg(st, end_t + .3); print('excerpt %.2f-%.2f s (silences inside: %s)' % (st, end_t, sil))
else:
    pieces = []; cur = 0
    for s0, s1 in sil:   # jump over each silence: from before it to a matching point after it
        (a, b), c = best(s0 - 3, s0 - .2, s1 + .2, s1 + 4); pieces.append((cur, a)); cur = b; print('skip gap %.2f->%.2f corr %.2f' % (a, b, c))
    pieces.append((cur, end_t + .3)); y = seg(*pieces[0])
    for p in pieces[1:]: y = join(y, seg(*p))
    L = len(y) / sr
    while L < DUR:   # extend: repeat a self-similar chunk from the middle
        mid = L / 2; (a, b), c = best(mid, mid + 4, max(2, mid - 14), mid - 2)
        y = join(join(y[:int(a * sr)], y[int(b * sr):int(a * sr)]), y[int(a * sr):]); L = len(y) / sr; print('repeat %.2f->%.2f corr %.2f -> %.2f s' % (a, b, c, L))
    if L > DUR + .5: y = y[int((L - DUR - .3) * sr):]; print('trimmed head to keep the ending')
sf.write(dst, y, sr, subtype='PCM_16'); print('written', dst, '%.2f s' % (len(y) / sr))
