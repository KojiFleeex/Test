#!/usr/bin/env python3
"""Measure the CAMERA language of a vertical short: holds vs moves, speeds, zooms, cuts.
usage: python3 motion_profile.py video.mp4 [--json out.json]
Speeds are in px/frame at 1080-wide equivalents. Caption band (y 55-75 %) and UI corners are masked."""
import sys, json, cv2, numpy as np
path = sys.argv[1]; out = sys.argv[sys.argv.index('--json')+1] if '--json' in sys.argv else None
cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 30
W = 270; prev = None; rows = []
while True:
    ok, fr = cap.read()
    if not ok: break
    h, w = fr.shape[:2]; g = cv2.cvtColor(cv2.resize(fr, (W, int(h * W / w))), cv2.COLOR_BGR2GRAY)
    if prev is not None:
        diff = float(np.mean(cv2.absdiff(g, prev)))
        fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
        H = g.shape[0]; m = np.ones(g.shape, bool); m[int(H*.55):int(H*.75)] = False; m[:int(H*.08)] = False
        fx, fy = fl[..., 0][m], fl[..., 1][m]
        ys, xs = np.nonzero(m); cx, cy = W / 2, H / 2
        # zoom = mean radial component / radius
        rx, ry = xs - cx, ys - cy; r2 = rx*rx + ry*ry + 1e-6
        zoom = float(np.median((fx*rx + fy*ry) / r2))
        tx, ty = float(np.median(fx)), float(np.median(fy))
        mag = float(np.median(np.hypot(fx, fy)))
        k = 1080 / W
        rows.append(dict(f=len(rows)+1, diff=diff, tx=tx*k, ty=ty*k, speed=mag*k, zoom=zoom*100))
    prev = g
sp = np.array([r['speed'] for r in rows]); dz = np.array([r['diff'] for r in rows]); zm = np.array([r['zoom'] for r in rows])
cuts = [r['f'] for r in rows if r['diff'] > 28 and r['diff'] > 4 * np.median(dz)]
hold = sp < 1.5
moves = []; i = 0
while i < len(sp):
    if sp[i] >= 4:
        j = i
        while j < len(sp) and sp[j] >= 1.5: j += 1
        seg = sp[i:j]; moves.append(dict(start=i+1, frames=j-i, peak=round(float(seg.max()),1), peak_at=int(np.argmax(seg)), mean=round(float(seg.mean()),1)))
        i = j
    else: i += 1
res = dict(video=path, frames=len(rows), fps=fps,
    hold_pct=round(100*float(hold.mean()),1), slow_creep_pct=round(100*float(((sp>=1.5)&(sp<4)).mean()),1), fast_pct=round(100*float((sp>=12).mean()),1),
    speed_p50=round(float(np.median(sp)),2), speed_p90=round(float(np.percentile(sp,90)),1), speed_max=round(float(sp.max()),1),
    zoom_in_pct_frames=round(100*float((zm>0.05).mean()),1), zoom_p90=round(float(np.percentile(zm,90)),3),
    cuts=cuts, n_cuts=len(cuts), n_moves=len(moves), move_frames_p50=int(np.median([m['frames'] for m in moves])) if moves else 0,
    move_peak_p50=float(np.median([m['peak'] for m in moves])) if moves else 0,
    peak_in_first_third_pct=round(100*np.mean([m['peak_at'] < m['frames']/3 for m in moves]),1) if moves else 0,
    moves_per_10s=round(len(moves)/(len(rows)/fps)*10,1))
print(json.dumps(res, indent=1))
if out: json.dump(dict(summary=res, moves=moves, rows=rows), open(out, 'w'))
