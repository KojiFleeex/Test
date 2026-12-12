// Shared light rig + grade (OWNER: orchestrator / LOOK). Sets only supply a mood preset (plain object).
// Mood keys (all optional, defaults below):
//   keyDir [x,y,z] direction the key comes FROM (relative to set origin), keyCol, keyI
//   rimA/rimB colours, rimAI/rimBI intensities, rimDirA/rimDirB [x,y,z] (from behind subject)
//   hemiSky, hemiGround, hemi | exp | con sat gam lift tint[3] vig | bloomS bloomT bloomR | env
//   shadowR (half size of shadow frustum, m)
// apply(m, origin)   once per frame from S.use(); focus(v) moves the shadow/anti-key target to a character.
// Rules from the Zed look (keep): hard cel terminator from a side key, anti-key spot so the toon shadow band reads
// dark, two coloured back rims, low hemi fill, bloom only on emissives (threshold 1.2).
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, bloom, grade, renderer } = core;
const hemi = new THREE.HemisphereLight('#6a5cc0', '#1a1030', .15); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffffff', 2.4); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0005; key.shadow.normalBias = .02; scene.add(key, key.target);
const anti = new THREE.SpotLight('#ffffff', -1, 0, .2, .3, 0); scene.add(anti, anti.target);
const rimA = new THREE.DirectionalLight('#f048ff', 2.0); const rimB = new THREE.DirectionalLight('#22e6d6', 2.0);
scene.add(rimA, rimA.target, rimB, rimB.target);
const D = { keyDir: [-7, 5.5, 2.5], keyCol: '#fff4e6', keyI: 2.6, rimA: '#ffb36b', rimAI: 1.4, rimB: '#7fb6ff', rimBI: 1.4,
  rimDirA: [-3.5, 2.5, -9], rimDirB: [3.5, 2.5, -9], hemiSky: '#cfd8ff', hemiGround: '#3a2c3a', hemi: .35, exp: 1.0,
  con: 1.25, sat: 1.15, gam: 1.0, lift: .02, tint: [1, 1, 1], vig: .3, bloomS: .3, bloomT: 1.2, bloomR: .55, env: .2, shadowR: 9, anti: 0 };
const tgt = new THREE.Vector3(); let O = new THREE.Vector3(); let cur = D;
function focus(v) { tgt.copy(v); place(); }
function place() {
  const m = cur; const k = new THREE.Vector3(...m.keyDir).normalize();
  key.target.position.copy(tgt); key.position.copy(tgt).addScaledVector(k, 20);
  const r = m.shadowR; Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 45 }); key.shadow.camera.updateProjectionMatrix();
  anti.target.position.copy(tgt); anti.position.copy(tgt).addScaledVector(k, -9);
  rimA.target.position.copy(tgt); rimA.position.copy(tgt).add(new THREE.Vector3(...m.rimDirA));
  rimB.target.position.copy(tgt); rimB.position.copy(tgt).add(new THREE.Vector3(...m.rimDirB));
}
function apply(mood, origin) {
  const m = cur = Object.assign({}, D, mood); O = origin || O;
  if (!tgt.lengthSq() || tgt.distanceTo(O) > 60) tgt.copy(O).add(new THREE.Vector3(0, 1, 0));
  key.color.set(m.keyCol); key.intensity = m.keyI; anti.intensity = -m.keyI * m.anti;
  // R8 LIGHT (w06): rims <= .6 and tinted to the key (night key = blue -> #9DB8FF, else #FFD9A8); m.rimFree skips (flash fx).
  const _kc = new THREE.Color(m.keyCol), _night = _kc.b > _kc.r; m.night = _night;
  if (m.rimFree) { rimA.color.set(m.rimA); rimA.intensity = m.rimAI; rimB.color.set(m.rimB); rimB.intensity = m.rimBI; }
  else { const rc = m.rimCol || (_night ? '#9DB8FF' : '#FFD9A8'); rimA.color.set(rc); rimB.color.set(rc); rimA.intensity = Math.min(m.rimAI, .6); rimB.intensity = Math.min(m.rimBI, .6); }
  hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGround); hemi.intensity = m.hemi; scene.environmentIntensity = m.env;
  BASE.exposure = m.exp; renderer.toneMappingExposure = m.exp;
  const u = grade.uniforms; u.contrast.value = m.con; u.sat.value = m.sat; u.gain.value = 1; u.gamma.value = m.gam; u.lift.value = m.lift; u.vignette.value = 0;   /* R14: no vignette */ u.tint.value.set(...m.tint);
  bloom.strength = Math.min(m.bloomS, .1); bloom.threshold = 2.2;   /* R15: head is >1 pre-tonemap now - keep it out of bloom; R14: weaker bloom - no colour bleed onto the head */ bloom.radius = m.bloomR;   // R8: no halo on Zed's white head
  place();
}
const BASE = { exposure: 1 };
return { apply, focus, BASE, key, anti, rimA, rimB, hemi, DEFAULT: D };
}
