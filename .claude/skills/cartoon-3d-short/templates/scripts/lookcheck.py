#!/usr/bin/env python3
"""lookcheck: measure OUR frames against REFERENCE frames and print a fix list with concrete knobs.
This is the self-correction loop of the v2 skill: render stills -> lookcheck -> apply knobs -> re-render (max 4 rounds).

usage:
  python3 lookcheck.py --ref refs/*.png refs/*.mp4 --ours out/stills/*.png [--json report.json]
  python3 lookcheck.py --targets references/targets.json [--biome snow|green|all] --ours out/stills/*.png
  (targets.json = stored reference medians, no images needed; make it with --save-targets out.json --ref ...)
  (mp4 inputs are sampled at 1 frame/2 s; caption band y 55-75 % and top 8 % UI are masked)
exit code 0 = all PASS, 1 = something to fix.
"""
import sys, json, glob, subprocess, tempfile
import numpy as np
from PIL import Image

def args():
    d = {"ref": [], "ours": [], "json": None, "targets": None, "biome": "all", "save_targets": None}; k = None
    for x in sys.argv[1:]:
        if x in ("--ref", "--ours", "--json", "--targets", "--biome", "--save-targets"): k = x[2:].replace("-", "_"); continue
        if k in ("json", "targets", "biome", "save_targets"): d[k] = x; k = None
        elif k: d[k] += sorted(glob.glob(x)) or [x]
    return d

def frames(paths):
    out = []
    for p in paths:
        if p.lower().endswith((".mp4", ".mov", ".webm")):
            td = tempfile.mkdtemp()
            subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", "fps=1/2,scale=540:-2", f"{td}/f_%04d.png"], check=True)
            out += sorted(glob.glob(f"{td}/*.png"))
        else: out.append(p)
    return out

def stats(path):
    im = Image.open(path).convert("RGB"); w, h = im.size
    im = im.resize((270, int(270 * h / w)))
    a = np.asarray(im).astype(np.float32) / 255.0; H = a.shape[0]
    m = np.ones(a.shape[:2], bool); m[int(H * .55):int(H * .75)] = False; m[:int(H * .08)] = False
    px = a[m]; r, g, b = px[:, 0], px[:, 1], px[:, 2]
    Y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    mx, mn = px.max(1), px.min(1); sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    dark, bright = Y < np.percentile(Y, 20), Y > np.percentile(Y, 80)
    gray = np.asarray(im.convert("L")).astype(np.float32) / 255.0
    lap = np.abs(gray[1:-1, 1:-1] * 4 - gray[:-2, 1:-1] - gray[2:, 1:-1] - gray[1:-1, :-2] - gray[1:-1, 2:])
    ink = ((gray[1:-1, 1:-1] < 0.09) & (lap > 0.25)).mean() * 1000   # thin near-black lines on edges (v1 world ink)
    top = a[int(H * .08):int(H * .3)]; tb = top[..., 2] - top[..., 0]
    return dict(
        Y_mean=float(Y.mean()), Y_p10=float(np.percentile(Y, 10)), Y_p90=float(np.percentile(Y, 90)),
        sat=float(sat.mean()),
        shadow_cool=float((b[dark] - r[dark]).mean()),   # >0 = blue/lavender shadows (target), <0 = brown
        hi_warm=float((r[bright] - b[bright]).mean()),   # >0 = warm highlights
        detail=float(lap.mean() * 100),                  # micro-contrast: textures, grass, bevels
        ink=float(ink),
        sky_blue=float((tb > 0.08).mean()),              # share of the upper frame that is blue sky
    )

# metric: (tolerance, relative?, fix if ours too LOW, fix if ours too HIGH)
KNOBS = {
    "Y_mean":      (0.06, False, "brighter: look.apply({exposure:+0.1}) or sunI +0.5; envI >= 1",          "darker: exposure -0.1 or grade.gain -0.03"),
    "Y_p10":       (0.05, False, "shadows too dark: envI +0.2, grade.lift +0.01, AO intensity -0.5",        "shadows washed out: envI -0.2, AO intensity +0.5, grade.contrast +0.04"),
    "Y_p90":       (0.06, False, "highlights dull: sunI +0.5 or bloom.intensity +0.15",                      "highlights clipping: exposure -0.08, sunI -0.4"),
    "sat":         (0.05, False, "too grey: grade.sat +0.08 or richer albedos",                              "too saturated (v1 trap): grade.sat -0.08, desaturate albedos 10-20 %"),
    "shadow_cool": (0.03, False, "shadows brown/neutral: grade.coolLo +0.05, bluer sky (= env light), bluer fog", "shadows too blue: grade.coolLo -0.05"),
    "hi_warm":     (0.03, False, "highlights cold: warmer sunColor (#ffe3c0), grade.warmHi +0.04",           "highlights too orange: whiter sunColor, warmHi -0.04"),
    "detail":      (0.35, True,  "too smooth/blocky: more geometry detail (bevels, planks, grass, rocks), texture noise, AO radius", "too busy: fewer small props, more DOF on backgrounds"),
    "ink":         (0.6,  True,  None,                                                                        "world ink lines present: v2 has NO world ink (remove InkPass); ink only on character cards"),
    "sky_blue":    (0.12, False, "little sky: lower the camera / tilt up so wides show ~20-30 % sky",        None),
}

def main():
    a = args()
    if a["save_targets"]:
        R = [stats(p) for p in frames(a["ref"])]
        json.dump({k: float(np.median([s[k] for s in R])) for k in KNOBS}, open(a["save_targets"], "w"), indent=1); print("saved", a["save_targets"]); return
    if not (a["ref"] or a["targets"]) or not a["ours"]: print(__doc__); sys.exit(2)
    O = [stats(p) for p in frames(a["ours"])]
    if a["targets"]:
        T = json.load(open(a["targets"]))["look"][a["biome"]]; R = [T]
    else:
        R = [stats(p) for p in frames(a["ref"])]
    med = lambda L, k: float(np.median([s[k] for s in L]))
    rows, fail = [], 0
    for k, (tol, rel, lo, hi) in KNOBS.items():
        rv, ov = med(R, k), med(O, k); d = ov - rv
        x = d / max(abs(rv), 1e-3) if rel else d
        status, fix = "PASS", ""
        if x < -tol and lo: status, fix = "FIX", lo
        elif x > tol and hi: status, fix = "FIX", hi
        fail += status == "FIX"
        rows.append(dict(metric=k, ref=round(rv, 3), ours=round(ov, 3), delta=round(d, 3), status=status, fix=fix))
    print(f"lookcheck: {len(R)} reference frames vs {len(O)} of ours\n")
    print(f"{'metric':12} {'ref':>7} {'ours':>7} {'delta':>7}  status  fix")
    for r in rows: print(f"{r['metric']:12} {r['ref']:7.3f} {r['ours']:7.3f} {r['delta']:+7.3f}  {r['status']:6}  {r['fix']}")
    print(f"\n{'ALL PASS' if not fail else str(fail) + ' metric(s) to fix'} - numbers are necessary, not sufficient: also LOOK at a side-by-side (sbs_sheet.py).")
    if a["json"]: json.dump(dict(rows=rows, ref=R, ours=O), open(a["json"], "w"), indent=1)
    sys.exit(1 if fail else 0)

if __name__ == "__main__": main()
