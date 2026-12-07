// Per-section grade presets measured against 5 reference shorts (see grading agent report).
// Same format as GR in episodes/*/world.js, plus `lift` (core.js grade shader already has a lift uniform:
// add `gu.lift.value = GR.lift ?? 0;` where world.js reset() applies GR), and optional fog/bloom.
// Fitted by inverting the v2 grade on v2 frames and re-grading to hit reference section stats; verify with stills.
// target = reference means for that section (luma Rec709 on 0..1 sRGB, caption band masked):
//   L mean luma, p5/p95 luma percentiles, S mean HSV saturation, hlRB/shRB = mean(R-B) of top/bottom 20% luma pixels.

export const GRADES = {
  // 0 - ~4 s: claim + first image. Neutral-warm, lifted blacks, clean whites.
  hook: {
    exposure: 0.85, contrast: 1.22, sat: 1.20, gain: 1.12, gamma: 1.05, lift: 0.04, vignette: 0.30, tint: [0.88, 1.0, 1.08],
    fog: { color: '#8d8496', near: 14, far: 55 }, bloom: { strength: 0.30, threshold: 0.90, radius: 0.55 },
    target: { L: 0.41, p5: 0.145, p95: 0.795, S: 0.49, hlRB: 0.06, shRB: 0.01 },
  },
  // story / conflict (court, hammer): neutral-to-cool, cool lifted shadows, most lifted blacks.
  conflict: {
    exposure: 0.87, contrast: 1.22, sat: 1.25, gain: 1.06, gamma: 1.00, lift: 0.10, vignette: 0.30, tint: [0.88, 1.0, 1.10],
    fog: { color: '#7e8196', near: 14, far: 55 }, bloom: { strength: 0.28, threshold: 0.90, radius: 0.55 },
    target: { L: 0.45, p5: 0.153, p95: 0.777, S: 0.46, hlRB: 0.00, shRB: -0.07 },
  },
  // explanation ("you see ..."): refs go BRIGHTEST and WARMEST here (golden-hour light, in-world cutaways).
  explain: {
    exposure: 1.50, contrast: 1.20, sat: 0.85, gain: 1.00, gamma: 0.80, lift: 0.06, vignette: 0.25, tint: [1.06, 1.0, 0.92],
    fog: { color: '#c9a58a', near: 16, far: 60 }, bloom: { strength: 0.40, threshold: 0.85, radius: 0.65 },
    target: { L: 0.49, p5: 0.169, p95: 0.832, S: 0.50, hlRB: 0.17, shRB: 0.04 },
  },
  // payoff (snap / burst): bright, punchy, saturated, cool-shadowed; bloom may spike on the event.
  payoff: {
    exposure: 1.00, contrast: 1.22, sat: 1.25, gain: 0.90, gamma: 0.75, lift: 0.05, vignette: 0.30, tint: [0.98, 1.0, 0.94],
    fog: { color: '#8a86a0', near: 14, far: 55 }, bloom: { strength: 0.35, threshold: 0.85, radius: 0.60 },
    target: { L: 0.44, p5: 0.15, p95: 0.80, S: 0.54, hlRB: 0.06, shRB: -0.03 },
  },
};

// s01_glass_drop section boundaries (seconds, from timeline.json)
export const SECTIONS_S01 = [['hook', 0, 4.3], ['conflict', 4.3, 24.0], ['explain', 24.0, 43.4], ['payoff', 43.4, 99]];

const lerp = (a, b, k) => a + (b - a) * k;
// Returns a GR-format object for time t, blending over `blend` s at section boundaries.
export function gradeAt(t, sections = SECTIONS_S01, blend = 0.5) {
  let i = sections.findIndex(([, a, b]) => t >= a && t < b); if (i < 0) i = sections.length - 1;
  const cur = GRADES[sections[i][0]], nxt = sections[i + 1] && GRADES[sections[i + 1][0]];
  const k = nxt ? Math.max(0, Math.min(1, (t - (sections[i][2] - blend)) / blend)) : 0;
  if (!nxt || k <= 0) return { ...cur };
  const o = {};
  for (const key of ['exposure', 'contrast', 'sat', 'gain', 'gamma', 'lift', 'vignette']) o[key] = lerp(cur[key], nxt[key], k);
  o.tint = cur.tint.map((v, j) => lerp(v, nxt.tint[j], k));
  o.fog = k < 0.5 ? cur.fog : nxt.fog; o.bloom = k < 0.5 ? cur.bloom : nxt.bloom;
  return o;
}
