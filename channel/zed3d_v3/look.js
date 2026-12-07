// OWNER look: lights + grade + exposure. Returns {setLook, setMood, BASE, lights}.
//
// API
//   setLook()      every frame (world.prepare). Applies the grade for the current mood (last t passed to setMood).
//   setMood(t)     NEW. Colour script by emotion; sets light colours/intensities, grade, BASE.exposure (camera flash
//                  multiplies BASE.exposure, so it stays the base) and bloom. Orchestrator: call it in world.prepare
//                  AFTER the bloom lines, i.e.  `look.setLook(); bloom...; look.setMood(t);`
//                  Until it is wired, a fallback hook on window.renderAt feeds t to setLook() (render-time only;
//                  bloom then stays at world's values .3/1.15/.6).
//   Mood keys (seconds): 0-1.0 tired (cool blue-violet, low key, teal rim) | 1.0 shock (white key kick, desat, hard
//   contrast; camera adds the exposure flash) | 1.1-2.0 drink (cool -> neutral) | 2.0-3 rush (warm yellow/orange key
//   vs strong magenta rim, more saturation).
//   Light rig: key = DirectionalLight from camera-left/up/front (hard cel terminator on Zed, casts shadows),
//   two back DirectionalLights nearly behind Zed (magenta left-back, teal right-back): with the 3-step toon
//   gradient their mid band lands as a ring on the silhouette = rim; no point lights on Zed (extra band lines), low violet hemi fill (shadow side
//   readable but dark). Bloom threshold sits above any lit surface: only toneMapped:false emitters (moon, windows,
//   red beacon, sparks) bloom.
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#6a5cc0', '#1a1030', .15); scene.add(hemi);
const key = new THREE.DirectionalLight('#c9d2ff', 2.0); key.position.set(-7, 5.5, 2.5); key.castShadow = true;
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02; scene.add(key);
// anti-key: negative light from the opposite side. MeshToonMaterial's gradient (model: 70/150/255 = .27/.59/1 linear)
// never goes darker than 27 % per light; this subtracts on the far side so the cel shadow really reads dark.
// Narrow SpotLight aimed at Zed only, so the set (emissive windows, crates) never receives negative light.
const anti = new THREE.SpotLight('#ffffff', -1, 0, .2, .3, 0); anti.target.position.set(0, 1.0, 0); scene.add(anti, anti.target);
const rimM = new THREE.DirectionalLight('#f048ff', 2.6); rimM.position.set(-3.5, 2.5, -9); scene.add(rimM);
const rimT = new THREE.DirectionalLight('#22e6d6', 2.4); rimT.position.set(3.5, 2.5, -9); scene.add(rimT);
scene.environmentIntensity = .15;

const BASE = { exposure: 1.0 }; const ANTI = .28;
const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const C = (h) => new THREE.Color(h);
const P = {   // mood presets
  tired: { key: C('#d0d6ff'), keyI: 2.4, hemi: .1, rimM: .4, rimT: 1.5, exp: .95, con: 1.3, sat: 1.05, gam: 1.0, lift: .015, tint: [.92, .96, 1.1], vig: .42 },
  shock: { key: C('#ffffff'), keyI: 2.1, hemi: .05, rimM: 1.2, rimT: 1.2, exp: 1.0, con: 1.45, sat: .85, gam: 1.0, lift: .0, tint: [1, 1, 1.02], vig: .3 },
  drink: { key: C('#e4e6ff'), keyI: 2.7, hemi: .08, rimM: 1.2, rimT: 1.4, exp: 1.0, con: 1.32, sat: 1.18, gam: .98, lift: .015, tint: [.98, .98, 1.04], vig: .36 },
  rush:  { key: C('#fff0d2'), keyI: 2.8, hemi: .16, rimM: 1.2, rimT: .6, exp: 1.0, con: 1.35, sat: 1.2, gam: .97, lift: .015, tint: [1.04, 1.0, .97], vig: .4 },
};
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = a[n].isColor ? a[n].clone().lerp(b[n], k) : Array.isArray(a[n]) ? a[n].map((v, i) => lerp(v, b[n][i], k)) : lerp(a[n], b[n], k); return o; };
function moodAt(t) {
  if (t < .98) return P.tired;
  if (t < 1.1) return mix(P.tired, P.shock, sm(.98, 1.0, t));
  if (t < 2.0) return mix(P.shock, P.drink, sm(1.1, 1.5, t));
  return mix(P.drink, P.rush, sm(2.0, 2.15, t));
}
let cur = P.tired, lastT = 0, wired = false;
function apply() {
  const m = cur;
  key.color.copy(m.key); key.intensity = m.keyI; anti.position.copy(key.position).normalize().multiplyScalar(-9).add(anti.target.position); anti.intensity = -m.keyI * ANTI; hemi.intensity = m.hemi; rimM.intensity = m.rimM; rimT.intensity = m.rimT;
  BASE.exposure = m.exp; renderer.toneMappingExposure = BASE.exposure;
  const u = grade.uniforms; u.contrast.value = m.con; u.sat.value = m.sat; u.gain.value = 1.0; u.gamma.value = m.gam; u.lift.value = m.lift; u.vignette.value = m.vig; u.tint.value.set(...m.tint);
}
function setMood(t) {
  wired = true; lastT = t; cur = moodAt(t); apply();
  bloom.strength = t >= 2 ? .45 : .32; bloom.threshold = 1.2; bloom.radius = .55;
}
function setLook() { if (!wired) cur = moodAt(lastT); apply(); }
// fallback until world.prepare calls setMood(t): capture t from the page's renderAt
try {
  let ra = window.renderAt;
  Object.defineProperty(window, 'renderAt', { configurable: true, get: () => ra, set: (f) => { ra = (t) => { lastT = t; return f(t); }; } });
} catch (e) { /* ignore */ }
  return { setLook, setMood, BASE, lights: { key, anti, hemi, rimM, rimT } };
}
