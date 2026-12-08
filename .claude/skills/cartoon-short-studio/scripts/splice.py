#!/usr/bin/env python3
"""Replace frame ranges of a full render with partial re-renders (render3d.js --from A --dur B), frame-exact.
usage: python3 splice.py full.mp4 out.mp4 A1:part1.mp4 A2:part2.mp4 ...   (A = start time in s used for --from)
Each part replaces frames [round(A*30), round(A*30)+len(part)) — part length is counted, not assumed (render3d uses
ceil((dur-from)*30), which is often 1 frame more than expected). Parts must not overlap; later parts win overlaps.
Only splice ranges whose camera/world code is unchanged OUTSIDE the range (else a jump appears at the seam): when a
shot's rig changes, re-render the whole shot plus its travel window. Verify with qa_scan.py afterwards.
"""
import subprocess, sys
full, out, parts = sys.argv[1], sys.argv[2], [p.split(':', 1) for p in sys.argv[3:]]
cnt = lambda f: int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())
N = cnt(full); segs = []; pos = 0
P = sorted([(round(float(a) * 30), f, cnt(f)) for a, f in parts])
for i, (s, f, n) in enumerate(P):
    e = min(s + n, P[i + 1][0] if i + 1 < len(P) else N)
    if s > pos: segs.append((0, pos, s))
    segs.append((f, 0, e - s)); pos = e
if pos < N: segs.append((0, pos, N))
inputs = [full] + [f for _, f, _ in P]; idx = {f: i + 1 for i, (_, f, _) in enumerate(P)}
fl = []; lab = []
for k, (src, a, b) in enumerate(segs):
    i = 0 if src == 0 else idx[src]
    fl.append(f'[{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[s{k}]'); lab.append(f'[s{k}]')
fc = ';'.join(fl) + ';' + ''.join(lab) + f'concat=n={len(segs)}:v=1[o]'
cmd = ['ffmpeg', '-v', 'error', '-y'] + sum([['-i', f] for f in inputs], []) + ['-filter_complex', fc, '-map', '[o]', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', out]
subprocess.run(cmd, check=True); print('frames', cnt(out), 'expected', N)
