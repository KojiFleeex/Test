// timewarp.js - SHARED story-time remapping (2026-12-17, Cher Ami V3). Generalises the two story-local solutions that existed
// before (dazzle_layout sceneF rate table, pigeon_layout slowT) [CM-45]. Voice/audio/captions stay in real time (frame f);
// the WORLD (bodies, wings, feathers, leg, surroundings) is evaluated at story time g = warp(f), so one time curve drives
// everything. Combine with engine.js SHUTTER: the shutter samples fractional f, so blur shrinks with the slow motion.
//
//   const W = makeWarp([[0, 398], [69, 445]], ...)        piecewise-linear knots [f, g] (a new knot list after a cut = new shot)
//   rateKnots(f0, g0, [[dur, rate], [dur, [r0, r1]], ...])  knots from a rate table; [r0, r1] = smooth ramp (no speed jump)
//   W(f) -> g        W.rate(f) -> dg/df (for audio pitch, particle spawn, sanity checks)
export function rateKnots(f0, g0, table, steps = 8) {
  const out = [[f0, g0]]; let f = f0, g = g0;
  for (const [dur, r] of table) {
    if (Array.isArray(r)) { for (let i = 0; i < steps; i++) { const a = r[0] + ((r[1] - r[0]) * (i + 0.5)) / steps; f += dur / steps; g += (a * dur) / steps; out.push([f, g]); } }
    else { f += dur; g += r * dur; out.push([f, g]); }
  }
  return out;
}
/** segs: array of shots; each shot = knot list [[f, g], ...] (ascending f). Shots may jump in g (non-monotone across cuts). */
export function makeWarp(segs) {
  const S = segs.map((k) => k.slice().sort((a, b) => a[0] - b[0]));
  const find = (f) => { let s = S[0]; for (const k of S) if (f >= k[0][0]) s = k; return s; };
  const W = (f) => { const k = find(f); if (f <= k[0][0]) return k[0][1] - (k[0][0] - f) * (k.length > 1 ? (k[1][1] - k[0][1]) / (k[1][0] - k[0][0]) : 1);
    for (let i = 0; i + 1 < k.length; i++) { const [f0, g0] = k[i], [f1, g1] = k[i + 1]; if (f < f1) return g0 + ((g1 - g0) * (f - f0)) / (f1 - f0); }
    const n = k.length - 1, r = n > 0 ? (k[n][1] - k[n - 1][1]) / (k[n][0] - k[n - 1][0]) : 1; return k[n][1] + (f - k[n][0]) * r; };
  W.rate = (f) => (W(f + 0.25) - W(f - 0.25)) / 0.5;
  W.shots = S.map((k) => k[0][0]);
  /** report: per shot f-range, g-range, min/max rate (flags rates < 0.5 or > 1.6 outside declared slow motion) */
  W.report = (end) => S.map((k, i) => { const a = k[0][0], b = i + 1 < S.length ? S[i + 1][0][0] : end; let lo = 9, hi = 0; for (let f = a; f < b - 0.5; f += 0.5) { const r = W.rate(f + 0.25); lo = Math.min(lo, r); hi = Math.max(hi, r); }
    return { f0: a, f1: b, g0: W(a), g1: W(b - 1e-3), minRate: +lo.toFixed(2), maxRate: +hi.toFixed(2) }; });
  return W;
}
