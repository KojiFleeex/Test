#!/usr/bin/env python3
"""Frame QA for a rendered short: single-frame luma/sharpness spikes, frozen/duplicate frames, cut list.
usage: python3 qa_scan.py video.mp4 [--sheet out.jpg]
A real glitch = a SPIKE (frame differs from BOTH neighbours, +x then -x); a cut = a STEP (big diff on one side only).
Check every spike with:  ffmpeg -i video.mp4 -vf "select='between(n,A,B)',scale=360:640,tile=5x1" -vsync 0 -frames:v 1 x.jpg
"""
import subprocess, sys, numpy as np
f = sys.argv[1]; W, H = 108, 192
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(float)
lum = a.mean((1, 2)); lap = np.abs(np.diff(a, 2, axis=2)).mean((1, 2)); md = np.abs(np.diff(a, axis=0)).mean((1, 2))
def spikes(x, k=12, floor=4):
    d = x[1:-1] - (x[:-2] + x[2:]) / 2; s = np.median(np.abs(d)) + 1e-6
    return [(int(i + 1), round(float(d[i]), 1)) for i in np.where(np.abs(d) > k * s)[0] if abs(d[i]) > floor]
print('frames', len(a), 'dur %.2fs' % (len(a) / 30))
print('luma spikes (frame, size):', spikes(lum))
print('sharpness spikes:', spikes(lap, floor=2.5))
print('frozen/duplicate frames:', [i + 1 for i in range(len(md)) if md[i] < .05][:20])
hi = md > max(25, 6 * np.median(md))
cuts = [i + 1 for i in range(len(md)) if hi[i] and not (i > 0 and hi[i - 1]) and not (i + 1 < len(md) and hi[i + 1])]   # 1-frame jumps only (travels/whips span several)
print('hard cuts at s:', [round(c / 30, 2) for c in cuts], '| fast-move runs:', int(np.sum(hi)) - len(cuts), 'frames')
if '--sheet' in sys.argv:
    out = sys.argv[sys.argv.index('--sheet') + 1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-vf', 'fps=1/3,scale=216:384,tile=10x2', '-frames:v', '1', out]); print('sheet', out)
