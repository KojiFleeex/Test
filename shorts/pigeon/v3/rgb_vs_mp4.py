# rgb_vs_mp4.py - START_HIER section 2: source RGB frame vs decoded MP4 frame at fixed times.
# usage: python rgb_vs_mp4.py <frames_dir> <mp4>   -> qa/rgb_vs_mp4.jpg + qa/rgb_vs_mp4.md
import subprocess, sys, os, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); FR, MP4 = sys.argv[1], sys.argv[2]
TIMES = [15.0, 19.5, 25.65, 30.1, 39.85, 46.3]
f = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 20)
W, H = 270, 480
out = Image.new("RGB", (W * len(TIMES), H * 2 + 40), "#111"); d = ImageDraw.Draw(out); rows = []
for i, t in enumerate(TIMES):
    F = int(round(t * 30))                                       # export frame index (mux starts at frame 0, 30 fps)
    a = Image.open(os.path.join(FR, f"f_{F:05d}.png")).convert("RGB")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t + 0.5/30:.4f}", "-i", MP4, "-frames:v", "1",
                          "-vf", "scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb24", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    b = Image.open(io.BytesIO(raw)).convert("RGB")
    A, B = np.asarray(a).astype(float), np.asarray(b.resize(a.size)).astype(float)
    m = A.reshape(-1, 3).mean(0); n = B.reshape(-1, 3).mean(0); diff = np.abs(A - B).mean()
    sat = lambda X: (X.max(2) - X.min(2)).mean()
    rows.append((t, F, m, n, diff, sat(A), sat(B)))
    out.paste(a.resize((W, H)), (i * W, 40)); out.paste(b.resize((W, H)), (i * W, 40 + H))
    d.text((i * W + 6, 44), f"RGB F{F}", fill="white", font=f, stroke_width=2, stroke_fill="black")
    d.text((i * W + 6, 44 + H), f"MP4 {t:.2f}s", fill="white", font=f, stroke_width=2, stroke_fill="black")
d.text((6, 8), "oben: Quellframe PNG (RGB)  ·  unten: dekodierter MP4-Frame (BT.709, tv->pc)", fill="white", font=f)
out.save(os.path.join(HERE, "qa", "rgb_vs_mp4.jpg"), quality=90)
with open(os.path.join(HERE, "qa", "rgb_vs_mp4.md"), "w", encoding="utf-8") as fh:
    fh.write("| t | Frame | Mittel RGB PNG | Mittel RGB MP4 | mittl. |Diff| | Sättigung PNG | Sättigung MP4 |\n|---|---|---|---|---|---|---|\n")
    for t, F, m, n, df, sa, sb in rows:
        fh.write(f"| {t:.2f} s | F{F} | {m.round(1).tolist()} | {n.round(1).tolist()} | {df:.2f} | {sa:.1f} | {sb:.1f} |\n")
print(open(os.path.join(HERE, "qa", "rgb_vs_mp4.md"), encoding="utf-8").read())
