#!/usr/bin/env python3
"""voice_env: per-frame mouth openness 0..1 from a voice file, for Puppet.pose({talk}).
usage: python3 voice_env.py voice.wav talk.json [fps=30]
Smoothed RMS (attack 1 f, release 3 f), normalised to the 95th percentile, gated below -40 dB."""
import sys, json, subprocess, numpy as np
src, out = sys.argv[1], sys.argv[2]; fps = int(sys.argv[3]) if len(sys.argv) > 3 else 30
sr = 48000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32); hop = sr // fps; n = len(x) // hop
rms = np.sqrt(np.mean(x[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
db = 20 * np.log10(rms); v = np.clip((db + 40) / 40, 0, 1)
v = v / max(np.percentile(v[v > 0], 95) if (v > 0).any() else 1, 1e-6)
env, e = [], 0.0
for s in np.clip(v, 0, 1):
    e = s if s > e else e + (s - e) / 3
    env.append(round(float(e), 3))
json.dump(env, open(out, "w")); print(f"{len(env)} frames -> {out}")
