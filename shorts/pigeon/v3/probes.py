# probes.py - START_HIER section 2: motion probes V2 vs V3 side by side (same content, V2 windows from the order, V3 remapped),
# plus 12 frames/s strips for reading. Uses the delivered MP4s only (what the viewer gets).
# usage: python v3/probes.py <v3.mp4>
import subprocess, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); V2 = os.path.join(HERE, "..", "pigeon_v2_1080.mp4"); V3 = sys.argv[1]
OUT = os.path.join(HERE, "qa", "probes"); os.makedirs(OUT, exist_ok=True)
PAIRS = [("p1_korb_abfluege", (13.7, 16.5), (13.2, 16.8)), ("p2_treffer", (28.6, 31.1), (26.6, 31.1)), ("p3_landung_stille", (38.5, 40.5), (37.0, 41.0))]
TAG = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv"]
for name, (a2, b2), (a3, b3) in PAIRS:
    d = max(b2 - a2, b3 - a3)
    fc = (f"[0:v]trim={a2}:{b2},setpts=PTS-STARTPTS,scale=540:960,tpad=stop_mode=clone:stop_duration={d - (b2 - a2):.2f},drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='V2 {a2}-{b2} s':x=12:y=12:fontsize=28:fontcolor=white:borderw=3[l];"
          f"[1:v]trim={a3}:{b3},setpts=PTS-STARTPTS,scale=540:960,tpad=stop_mode=clone:stop_duration={d - (b3 - a3):.2f},drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='V3 {a3}-{b3} s':x=12:y=12:fontsize=28:fontcolor=white:borderw=3[r];"
          f"[l][r]hstack,format=yuv420p[v];[1:a]atrim={a3}:{b3},asetpts=PTS-STARTPTS[a]")
    o = os.path.join(OUT, name + ".mp4")
    r = subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", V2, "-i", V3, "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "20"] + TAG + ["-c:a", "aac", o], capture_output=True, text=True)
    print(o, r.returncode, r.stderr[:300])
    # 12 fps strip of the V3 window (180x320 tiles)
    n = int((b3 - a3) * 12); cols = 12; rows = (n + cols - 1) // cols
    s = os.path.join(OUT, name + "_v3_12fps.jpg")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(a3), "-t", str(b3 - a3), "-i", V3, "-vf", f"fps=12,scale=180:320,tile={cols}x{rows}", "-frames:v", "1", "-update", "1", s])
    print(s)
