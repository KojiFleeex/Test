# python rejoin.py <lines_dir> <out.wav> [tail=0.12] [fade=0.09] [gap=0.08]
# Joins lNN_best.wav: lead trimmed to 20 ms before speech, tail kept `tail` s after the last sound above -55 dB
# with a `fade` s cosine fade-out ending there (no clipped decays), plus `gap` s of digital silence between sentences.
import sys, glob, wave, struct, math, os
d, out = sys.argv[1], sys.argv[2]
tail, fade, gap = (float(x) for x in (sys.argv[3:6] + ["0.12", "0.09", "0.08"][len(sys.argv[3:6]):]))
files = sorted(glob.glob(os.path.join(d, "l[0-9][0-9]_best.wav")))
res, sr = [], None
for f in files:
    w = wave.open(f); sr = w.getframerate(); n = w.getnframes(); s = list(struct.unpack('<%dh' % n, w.readframes(n))); w.close()
    win = int(sr * 0.01)
    db = [20 * math.log10(max(1e-9, (sum(x * x for x in s[i:i + win]) / win) ** .5 / 32768)) for i in range(0, n - win, win)]
    loud = [i for i, v in enumerate(db) if v > -55]
    a = max(0, loud[0] * win - int(sr * 0.02)); b = min(n, (loud[-1] + 1) * win + int(sr * tail))
    seg = s[a:b]; fl = int(sr * fade); fi = int(sr * 0.008)
    for k in range(fl): seg[-fl + k] = int(seg[-fl + k] * 0.5 * (1 + math.cos(math.pi * k / fl)))
    for k in range(fi): seg[k] = int(seg[k] * k / fi)
    res += seg
    if f != files[-1]: res += [0] * int(sr * gap)
    print(os.path.basename(f), f"{a/sr:.2f}-{b/sr:.2f}s")
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(struct.pack('<%dh' % len(res), *res)); w.close()
print(out, f"{len(res)/sr:.2f}s")
