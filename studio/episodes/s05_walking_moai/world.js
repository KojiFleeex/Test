// Short S05 — "The Statues That Walked" (Rapa Nui moai; Hunt & Lipo 2012 walking experiment)
// Sets (sets.js): Rano Raraku slope (dawn), island flyover, quarry crater, coastal village (golden hour), grass road
// (experiment, fallen moai, sledge theory in sepia), kitchen insert (fridge). Exteriors dressed by engine3d/nature.js.
// EVERY time below is derived from timeline.json word times via word(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { svgForKey, setCastStyle } from '../../engine3d/cast.js';
setCastStyle('lowpoly');
import * as CA from '../../engine3d/charanim.js';
import * as P from '../../engine3d/props.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as TX from '../../engine3d/textures.js';
import { buildSets, ISL, QUA, VIL, ROAD, KIT } from './sets.js';

const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, easeIn, hash, V, missingCards } = core;
const PI = Math.PI, TAU = PI * 2;

// ================= timeline helpers (word-keyed) =================
export const TL = window.TL;
const segOf = (sb) => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const findW = (sb, prefix, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(prefix) && ++k === n) return w; throw new Error(`word not found: ${sb} "${prefix}" #${n}`); };
const word = (sb, prefix, n = 1) => findW(sb, prefix, n).start;
const DUR = TL.duration;
const TALK = CA.wordsToTalk(TL.segments.flatMap(g => g.words), 0, DUR);

const K = {
  carried: word('hook.a', 'carried'), giants: word('hook.a', 'giants'), walked0: word('hook.a', 'walked'),
  easter: word('hook.b', 'easter'), alone: word('hook.b', 'alone'), nearly: word('hook.b', 'nearly'), statues: word('hook.b', 'statues'), some: word('hook.b', 'some'), taller: word('hook.b', 'taller'), house: word('hook.b', 'house'), many: word('hook.b', 'many'), truck: word('hook.b', 'truck'),
  they: word('q.a', 'they'), carved: word('q.a', 'carved'), quarry: word('q.a', 'quarry'), volcano: word('q.a', 'volcano'), then: word('q.a', 'then'), moved: word('q.a', 'moved'), eighteen: word('q.a', 'eighteen'), km: word('q.a', 'kilometers'),
  no1: word('q.a', 'no', 1), wheels: word('q.a', 'wheels'), cranes: word('q.a', 'cranes'), animals: word('q.a', 'animals'),
  so: word('q.b', 'so'), how: word('q.b', 'how'),
  islanders: word('legend.a', 'islanders'), always: word('legend.a', 'always'), answer: word('legend.a', 'answer'), theL: word('legend.a', 'the', 3), moai: word('legend.a', 'moai'), walked: word('legend.a', 'walked'),
  visitors: word('doubt.a', 'visitors'), laughed: word('doubt.a', 'laughed'), surely: word('doubt.a', 'surely'), dragged: word('doubt.a', 'dragged'), sledges: word('doubt.a', 'sledges'), rolled: word('doubt.a', 'rolled'), logs: word('doubt.a', 'logs'),
  thenT: word('test.a', 'then'), twelve: word('test.a', 'twelve'), archaeologists: word('test.a', 'archaeologists'), built: word('test.a', 'built'), copy: word('test.a', 'copy'), three: word('test.a', 'three'), tall: word('test.a', 'tall'), four: word('test.a', 'four'), tonnes: word('test.a', 'tonnes'),
  tied: word('test.b', 'tied'), ropes: word('test.b', 'ropes'), head: word('test.b', 'head'), one1: word('test.b', 'one', 1), left: word('test.b', 'left'), one2: word('test.b', 'one', 2), right: word('test.b', 'right'), one3: word('test.b', 'one', 3), behind: word('test.b', 'behind'),
  pull1: word('walk.a', 'pull', 1), twists: word('walk.a', 'twists'), pull2: word('walk.a', 'pull', 2), swings: word('walk.a', 'swings'), step1: word('walk.a', 'step', 1), step2: word('walk.a', 'step', 2), step3: word('walk.a', 'step', 3),
  just: word('walk.b', 'just'), eighteenP: word('walk.b', 'eighteen'), people: word('walk.b', 'people'), statue: word('walk.b', 'statue'), strolled: word('walk.b', 'strolled'), down: word('walk.b', 'down'), road: word('walk.b', 'road'),
  its: word('fridge.a', 'it'), trick: word('fridge.a', 'trick'), heavy: word('fridge.a', 'heavy'), fridge: word('fridge.a', 'fridge'), tilt: word('fridge.a', 'tilt'), side: word('fridge.a', 'side'), waddles: word('fridge.a', 'waddles'),
  andC: word('clue.a', 'and', 1), real: word('clue.a', 'real'), fit: word('clue.a', 'fit'), wide: word('clue.a', 'wide'), dshaped: word('clue.a', 'd'), bases: word('clue.a', 'bases'), aL: word('clue.a', 'forward') - .16, forward: word('clue.a', 'forward'), lean: word('clue.a', 'lean'),
  and2: word('clue.a', 'and', 2), broken: word('clue.a', 'broken'), still: word('clue.a', 'still'), ancient: word('clue.a', 'ancient'), roads: word('clue.a', 'roads'), exactly: word('clue.a', 'exactly'), fell: word('clue.a', 'fell'),
  theE: word('end.a', 'the', 1), right2: word('end.a', 'right'), along: word('end.a', 'along'), theE2: word('end.a', 'the', 2), moaiE: word('end.a', 'moai'), walkedE: word('end.a', 'walked'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 120 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#E8C8B8', 60, 260);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 10, .6, .6, 1.5); scene.add(keyL); scene.add(keyL.target);

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX });
SETS.bindLights(sun, hemi);
scene.updateMatrixWorld(true);
const { slopeA: SA, islA: IA, quaA: QA, vilA: VA, roadA: RA, kitA: KA } = SETS;
VFX.init(scene, cam);

// contact blobs
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .6, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [QA.c1, QA.c2, VA.elder, VA.kid, VA.kid2, VA.explorer, ...RA.left, ...RA.right, ...RA.back, RA.arch1, RA.arch2, ...RA.crowd, ...RA.sledgePullers, RA.explorer, KA.cook];
const groundY = c => { const p = c.parent; const y = p === SETS.qua ? QA.y : p === SETS.vil ? VA.y : p === SETS.road ? RA.y : null; return y ? y(c.position.x, c.position.z) : 0; };
for (const c of CARDS) { c.position.y = groundY(c); const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); b.rotation.x = -PI / 2; b.userData.noOutline = true; b.renderOrder = 1; b.scale.set(c.hgt * .5, c.hgt * .22, 1); c.parent.add(b); c.blob = b; c.home = c.position.clone(); }
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// ================= grade per location (dawn pink-gold -> bright blue -> ochre -> golden hour -> sepia -> fresh green -> mint kitchen) =================
const LOOK = {
  slope: { exposure: 1.02, contrast: 1.14, sat: 1.32, gain: 1.03, gamma: .97, lift: .04, vignette: .28, tint: [1.05, .99, .95] },
  isl: { exposure: 1.0, contrast: 1.12, sat: 1.34, gain: 1.02, gamma: .98, lift: .03, vignette: .24, tint: [.97, 1.0, 1.03] },
  qua: { exposure: 1.0, contrast: 1.13, sat: 1.3, gain: 1.03, gamma: .98, lift: .04, vignette: .26, tint: [1.04, 1.0, .94] },
  vil: { exposure: 1.03, contrast: 1.15, sat: 1.36, gain: 1.03, gamma: .96, lift: .05, vignette: .3, tint: [1.07, .98, .92] },
  road: { exposure: 1.0, contrast: 1.12, sat: 1.32, gain: 1.02, gamma: .98, lift: .04, vignette: .24, tint: [.98, 1.01, 1.0] },
  sepia: { exposure: 1.0, contrast: 1.2, sat: .45, gain: 1.03, gamma: .98, lift: .07, vignette: .42, tint: [1.12, 1.0, .8] },
  kit: { exposure: 1.0, contrast: 1.1, sat: 1.28, gain: 1.02, gamma: 1.0, lift: .04, vignette: .22, tint: [1.0, 1.0, 1.0] },
};
const BASE = { exposure: 1 };
function setLook(name) { const L = LOOK[name]; BASE.exposure = L.exposure; renderer.toneMappingExposure = L.exposure; const u = grade.uniforms; u.contrast.value = L.contrast; u.sat.value = L.sat; u.gain.value = L.gain; u.gamma.value = L.gamma; u.lift.value = L.lift; u.vignette.value = L.vignette; u.tint.value.set(...L.tint); }
function use(set, look) { SETS.use(set); sun.castShadow = set !== 'isl'; setLook(look || set); }

// ================= walkers (statues + fridge) =================
// beats: [{ t, side }] — each beat rocks the object onto one base edge (side = -1 left / +1 right), twists it, and moves
// it `stride` forward (local +z of the outer group). Deterministic in t.
const smooth = x => x * x * (3 - 2 * x);
function walker(obj, t, beats, { amp = .14, twist = .16, stride = .35, hw = .5, pre = .28, post = .42 } = {}) {
  const inner = obj.userData.inner; let roll = 0, yaw = 0, dist = 0;
  for (const b of beats) { const u = (t - (b.t - pre)) / (pre + post); if (u <= 0) continue; if (u >= 1) { dist += stride; continue; }
    const bump = Math.sin(PI * u); roll += b.side * amp * bump; yaw += b.side * twist * bump; dist += stride * smooth(u); }
  inner.rotation.set(inner.userData.lean || 0, yaw, roll); inner.position.set(0, hw * Math.sin(Math.abs(roll)), 0);
  return dist;
}
const beatsFrom = (ts, s0 = -1) => ts.map((t, i) => ({ t, side: i % 2 ? -s0 : s0 }));
// replica walk beats: "Pull left" / "Pull right" / step / step / step / ... strolled down the road
const WALK_BEATS = beatsFrom([K.pull1 + .1, K.pull2 + .1, K.step1, K.step2, K.step3, K.just + .1, K.eighteenP + .2, K.people + .15, K.statue + .1, K.strolled + .1, K.down, K.road + .3, K.road + .8]);
function repWalk(t) { const d = walker(RA.rep, t, WALK_BEATS, { amp: .13, twist: .2, stride: .42, hw: .55 }); RA.rep.position.copy(RA.repHome).add(V(d, 0, 0)); RA.rep.position.y = RA.y(RA.rep.position.x, RA.rep.position.z); return d; }

// ================= state =================
function reset(t, set, look) {
  use(set, look); SETS.update(t);
  for (const c of CARDS) { c.visible = false; c.position.copy(c.home); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.fixedYaw = null; }
  keyL.intensity = 0; bloom.strength = .4; bloom.threshold = .95; bloom.radius = .6;
  for (const o of [SA.hero, RA.rep, KA.fridge]) { o.userData.inner.rotation.set(0, 0, 0); o.userData.inner.position.set(0, 0, 0); o.userData.inner.userData.lean = 0; }
  SA.hero.visible = true; SA.hero.position.copy(SA.heroHome); RA.rep.position.copy(RA.repHome); KA.fridge.position.copy(KA.fridgeHome);
  RA.ropes.forEach(r => r.hide()); RA.sledge.position.x = -40;
  IA.route.geometry.setDrawRange(0, 0); Xs.forEach(x => x.scale.setScalar(.001)); dLine.visible = false; leanLines.visible = false;
}
const act = (c, t, spec) => { c.visible = true; return CA.act(c, t, { role: c.role, ...spec }); };
function post(t, group) {
  cam.updateMatrixWorld();
  for (const c of CARDS) {
    if (!c.visible) { c.blob.visible = false; continue; }
    const w = c.getWorldPosition(V(0, 0, 0));
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
    c.blob.visible = true; c.blob.position.set(c.position.x, c.position.y + .03, c.position.z); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  VFX.update(t, group);
}
function runCam(rig, T, ...layers) { R.run(cam, rig, T, R.handheld(T + 3.1), ...layers); if (core.camHook) core.camHook(cam); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, travel: o.travel ?? null, travelBack: o.travelBack, travelArc: o.travelArc, fx: o.fx || 'exteriorDay', name: o.name || '' }); }
const headOf = c => { const w = c.getWorldPosition(V(0, 0, 0)); return V(w.x, w.y + c.hgt * .76, w.z); };
const wp = c => c.getWorldPosition(V(0, 0, 0));
const W = (set, x, y, z) => V(set[0] + x, set[1] + y, set[2] + z);
function keyOn(p, { from = V(.6, 1.0, .9), k = 5, color = '#FFF1D6' } = {}) { keyL.color.set(color); keyL.intensity = k; keyL.position.copy(p).add(from); keyL.target.position.copy(p); keyL.target.updateMatrixWorld(); }
const OUT_FX = (col, d = .004) => ({ fog: { color: col, density: d, start: 25, max: .35, skyFog: .1 }, dof: { farK: .22, maxBlur: 8 } });
const SLOPE_FX = OUT_FX('#F0C8B0'), ISL_FX = OUT_FX('#CBE0F0', .002), QUA_FX = OUT_FX('#F0DCC0'), VIL_FX = OUT_FX('#F8C0A0'), ROAD_FX = OUT_FX('#CFE2F0');
const KIT_FX = { fog: { color: '#F0E8DC', density: .01, start: 6, max: .15 } };

// ================= overlays: red X icons, D-shaped base outline, lean guide =================
const xTex = core.canvasTex(128, 128, (g) => { g.strokeStyle = '#FFFFFF'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(26, 26); g.lineTo(102, 102); g.moveTo(102, 26); g.lineTo(26, 102); g.stroke(); g.strokeStyle = '#E0283A'; g.lineWidth = 18; g.stroke(); });
const Xs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: xTex, toneMapped: false, depthTest: false })); s.renderOrder = 6; s.scale.setScalar(.001); SETS.qua.add(s); return s; });
const heroBase = SA.hero.position.clone();
const dPts = []; { const h = 4.2, w = .2 * h, d = .135 * h; for (let i = 0; i <= 24; i++) { const a = -PI / 2 + i / 24 * PI; dPts.push(V(Math.sin(a) * w * 1.15, .06, Math.cos(a) * d * 1.6)); } dPts.push(V(-w * 1.15, .06, -d * 1.1), V(w * 1.15, .06, -d * 1.1), dPts[0].clone()); }
const dLine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dPts, false, 'catmullrom', .05), 120, .05, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE14A').multiplyScalar(1.6), toneMapped: false }));
dLine.userData.noOutline = true; dLine.position.copy(heroBase); SETS.slope.add(dLine); const dN = dLine.geometry.index.count;
const leanLines = new THREE.Group(); SETS.slope.add(leanLines); leanLines.position.copy(heroBase);
{ const m1 = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE14A').multiplyScalar(1.5), toneMapped: false }), m2 = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .7, toneMapped: false });
  const a = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 5.2, 6), m1); a.position.set(0, 2.6, 0); a.userData.noOutline = true; const aG = new THREE.Group(); aG.add(a); aG.rotation.x = .16; leanLines.add(aG); leanLines.userData.axis = aG;
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .35, 6), m2); s.position.set(0, .3 + i * .65, 0); s.userData.noOutline = true; leanLines.add(s); } }
leanLines.visible = false; dLine.visible = false;

// ================= VFX (word-keyed) =================
const heroStep = (tt) => VFX.cartoonSmoke(tt, heroBase.clone().add(V(0, .1, .6)), { n: 6, dur: .2, size: .35, grow: 1.6, rise: .25, spread: .8, fill: '#E8D8B8', shade: '#B8A07A', group: 'hook' });
heroStep(K.walked0 + .35);
VFX.emphasis(K.walked0 + .3, heroBase.clone().add(V(1.3, 4.4, 0)), 'exclaim', { size: .6, dur: .7, group: 'hook' });
for (const [i, w] of [K.carved, K.carved + .5, K.quarry + .3, K.volcano].entries()) VFX.impactBurst(w, W(QUA, -4.2 + i * 1.6, 1.4 + (i % 2) * 1.2, -9.2), { scale: .35, sparks: 10, sparkColor: '#FFE0A0', puffs: 4, puffColor: '#D8C4A4', flash: false, normal: V(0, 0, 1), group: 'qua1' });
VFX.emphasis(K.how, W(QUA, 3.4, 4.9, -3.2), 'question', { size: .7, dur: 1.0, group: 'qhow' });
VFX.emphasis(K.laughed + .05, headOf(VA.explorer).add(V(.3, .35, 0)), 'stars', { size: .3, dur: .9, group: 'vil3' });
for (const [i, b] of WALK_BEATS.entries()) { const grp = b.t < K.step1 - .3 ? 'walk1' : b.t < K.just - .3 ? 'walk2' : 'walk3'; const x = .42 * (i + .7), p = W(ROAD, x, 0, 0); p.y = RA.y(x, RA.roadZ(x) - b.side * .5) + .1; p.z = ROAD[2] + RA.roadZ(x) - b.side * .55;
  for (const g of [grp, ...(grp === 'walk1' ? [] : [])]) VFX.cartoonSmoke(b.t + .1, p, { n: 5, dur: .2, size: .28, grow: 1.6, rise: .2, spread: .6, fill: '#E8D8B8', shade: '#B8A07A', group: g }); }
// (step dust positions are set below once the walk path is known)
VFX.emphasis(K.waddles, W(KIT, 1.6, 2.2, -1.2), 'exclaim', { size: .35, dur: .6, group: 'kit2' });
VFX.emphasis(K.right2, W(VIL, 0, 2.15, 7.2).add(V(.3, .3, 0)), 'stars', { size: .3, dur: .9, group: 'end1' });
heroStep(K.walkedE + .35);
VFX.ambient('motes', new THREE.Box3(V(-6, .3, -6), V(6, 4, 4)), { n: 120, color: '#FFE0B0', group: 'hook' });
for (const g of ['slope2', 'clue1', 'clue2', 'end2']) VFX.ambient('motes', new THREE.Box3(V(-6, .3, -6), V(6, 4, 4)), { n: 120, color: '#FFE0B0', group: g });
VFX.ambient('embers', new THREE.Box3(W(VIL, 1.8, .3, 5.6), W(VIL, 2.6, 2.5, 6.4)), { n: 30, group: 'vil1' });
VFX.ambient('embers', new THREE.Box3(W(VIL, 1.8, .3, 5.6), W(VIL, 2.6, 2.5, 6.4)), { n: 30, group: 'end1' });

// ======================================================================================
// SHOTS
// ======================================================================================
const HERO_BEATS0 = beatsFrom([K.walked0 + .05]), HERO_BEATS1 = beatsFrom([K.walkedE + .05], 1);
const heroWalk = (t, beats) => { const d = walker(SA.hero, t, beats, { amp: .12, twist: .18, stride: .5, hw: .84 }); SA.hero.position.copy(SA.heroHome).add(V(0, 0, d)); };

// 1) HOOK "Nobody carried these giants. They walked.": low in the grass in front of a moai at dawn; it rocks and steps.
{
  const A = R.state([2.6, .55, 11.5], [.2, 2.4, 0], 50);
  const B = R.state([1.6, .6, 9.6], [0, 2.6, 0], 48);
  const rig = R.flyTo(A, B, { dur: K.easter, ease: R.ease.inOutSine, drift: .02 });
  shot(0, (T, t) => {
    reset(t, 'slope'); heroWalk(t, HERO_BEATS0);
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.walked0 + .35], { amp: .012 })); post(t, 'hook');
    return { focus: V(0, 2.5, 0), fx: SLOPE_FX };
  }, { cut: true, name: 'hook' });
}
// 2) "Easter Island, alone in the Pacific.": high orbit around the island, ocean sparkle, clouds below us.
{
  const t0 = K.easter - .2;
  const rig = R.orbit({ center: [ISL[0], 2, ISL[2]], radius: 110, height: 72, a0: .9, a1: .55, lookOffset: [0, -2, 6], fov: 48, dur: K.nearly - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'isl');
    runCam(rig, T); post(t, 'isl1');
    return { focus: 100, fx: ISL_FX };
  }, { name: 'isl1', fx: 'exteriorDay' });
}
// 3) "Nearly nine hundred stone statues,": glide along the buried heads on the slope.
{
  const t0 = K.nearly - .15;
  const A = R.state([-9, 2.2, 2], [-2, 4.2, -14], 50);
  const B = R.state([4, 2.8, -1], [3, 4.6, -16], 48);
  const rig = R.flyTo(A, B, { dur: K.some - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'slope'); SA.hero.visible = false;
    runCam(rig, T); post(t, 'slope2');
    return { focus: 12, fx: SLOPE_FX };
  }, { name: 'slope2' });
}
// 4) "some taller than a house, and many weighing as much as a loaded truck.": quarry, low angle up the standing
//    moai with a carver beside it for scale (rest shot).
{
  const t0 = K.some - .15;
  const A = R.frameAt(W(QUA, 2.6, 2.4, -3.4), { size: 6.2, frac: .95, fov: 50, yaw: .45, dy: -.1, screen: [.5, .47] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 50, scale: 1.1, dur: K.they - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'qua');
    QA.c2.position.set(1.6, QA.y(1.6, -2.6), -2.6);
    act(QA.c2, t, { expr: t < K.truck ? 'happy' : 'shocked', pose: t < K.house ? 'point' : t < K.truck ? 'raise' : 'cheeks', gaze: 'U', hop: { t0: K.truck, h: .08 } });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.truck + .05], { amp: .01 })); post(t, 'qstd');
    return { focus: W(QUA, 3.4, 3, -3.6), fx: QUA_FX };
  }, { name: 'qstd', fx: 'exteriorDay' });
}
// 5) "They were carved in one quarry, inside a volcano.": crane down from the crater rim onto carvers chipping a moai.
{
  const t0 = K.they - .15;
  const A = R.state([QUA[0] + 2, 13, QUA[2] + 20], [QUA[0], 2, QUA[2] - 6], 54);
  const B = R.state([QUA[0] + .5, 2.2, QUA[2] + 6.5], [QUA[0] - 1, 2.2, QUA[2] - 9], 50);
  const rig = R.flyTo(A, B, { dur: K.then - t0 + .3, ease: R.ease.inOutSine, drift: .03 });
  shot(t0, (T, t) => {
    reset(t, 'qua');
    const sw = i => Math.floor((t + i * .21) * 2.6) % 2;
    act(QA.c1, t, { expr: 'happy', pose: sw(0) ? 'swing_up' : 'swing_down', gaze: 'U' });
    act(QA.c2, t, { expr: 'neutral', pose: sw(1) ? 'swing_up' : 'swing_down', gaze: 'U' });
    runCam(rig, T); post(t, 'qua1');
    return { focus: W(QUA, -1, 1.5, -8), fx: QUA_FX };
  }, { name: 'qua1', fx: 'exteriorDay' });
}
// 6) "Then moved up to eighteen kilometers.": top-down over the island, the route draws from the quarry to the coast.
{
  const t0 = K.then - .15;
  const A = R.state([ISL[0] + 4, 150, ISL[2] + 55], [ISL[0], 0, ISL[2] - 2], 46);
  const B = R.state([ISL[0] - 2, 132, ISL[2] + 44], [ISL[0] - 2, 0, ISL[2] - 4], 46);
  const rig = R.flyTo(A, B, { dur: K.no1 - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'isl');
    const u = easeOut(clamp((t - K.moved) / (K.km - K.moved + .5))); IA.route.geometry.setDrawRange(0, Math.floor(IA.routeN * u / 3) * 3);
    bloom.strength = .5; bloom.threshold = .9;
    runCam(rig, T); post(t, 'isl2');
    return { focus: 90, fx: ISL_FX };
  }, { name: 'isl2', fx: 'exteriorDay' });
}
// 7) "No wheels. No cranes. No big animals.": the two carvers shrug at the camera, three red X pop in.
{
  const t0 = K.no1 - .15;
  const A = R.frameAt(W(QUA, -.3, 1.25, -1.4), { size: 3.8, frac: .95, fov: 46, yaw: .15, dy: .1, screen: [.5, .55] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.08, dur: K.how - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'qua');
    [K.wheels, K.cranes, K.animals].forEach((w, i) => { const k = clamp((t - w + .05) / .18); Xs[i].position.set(-1.3 + i * 1.3, 2.9 - (i % 2) * .25, -1.2); Xs[i].scale.setScalar(.001 + (k < 1 ? easeOut(k) * .85 : .72)); });
    act(QA.c1, t, { expr: t < K.cranes ? 'worried' : 'smug', pose: 'shrug', talk: null }); act(QA.c2, t, { expr: t < K.animals ? 'neutral' : 'laugh', pose: t < K.animals ? 'hips' : 'shrug' });
    runCam(rig, T); post(t, 'isl3');
    return { focus: headOf(QA.c1), fx: QUA_FX };
  }, { cut: true, name: 'isl3', fx: 'exteriorDay' });
}
// 8) "So how?": punch in on the standing moai's stony face.
{
  const t0 = K.animals - .1;
  const A = R.frameAt(W(QUA, 3.4, 3.6, -3.6), { size: 2.2, frac: .95, fov: 42, yaw: -.55, dy: .05, screen: [.5, .45] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.12, dur: K.islanders - t0, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'qua');
    runCam(rig, T); VFX.applyCam(cam, VFX.zoomPunch(t, K.how, { amount: .08, hold: .3, release: .4 }));
    post(t, 'qhow');
    return { focus: W(QUA, 3.4, 3.6, -3.6), fx: QUA_FX };
  }, { name: 'qhow', fx: 'exteriorDay' });
}
// 9) "The islanders had always given the same answer.": golden hour village, the elder tells the kids by the fire.
{
  const t0 = K.islanders - .15;
  const A = R.state([VIL[0] + 6, 2.2, VIL[2] + 15], [VIL[0] - .5, 1.4, VIL[2] + 4], 50);
  const B = fc(W(VIL, .2, 0, 7.6), 1.74, { size: 'ms', yaw: .4, x: .5, fov: 46, eyeY: .33 });
  const rig = R.flyTo(A, B, { dur: K.theL - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'vil');
    act(VA.elder, t, { expr: 'happy', pose: t < K.always ? 'gesture' : 'gesture2', talk: TALK, gaze: 'R' });
    act(VA.kid, t, { expr: 'happy', pose: 'idle', gaze: 'L' }); act(VA.kid2, t, { expr: 'neutral', pose: 'idle', gaze: 'R' });
    keyOn(headOf(VA.elder), { from: V(.6, .4, .9), k: 3, color: '#FFA060' });
    runCam(rig, T); post(t, 'vil1');
    return { focus: headOf(VA.elder), fx: VIL_FX };
  }, { name: 'vil1', fx: 'exteriorDay' });
}
// 10) "The moai walked.": low past the elder's raised hand to the five moai on the ahu, sun behind.
{
  const t0 = K.theL - .15;
  const A = R.state([VIL[0] - 1.2, 1.0, VIL[2] + 6.5], [VIL[0] - 1, 3.6, VIL[2] - 4.5], 54);
  const B = R.state([VIL[0] - .6, .8, VIL[2] + 4.0], [VIL[0] - 1, 3.9, VIL[2] - 4.5], 52);
  const rig = R.flyTo(A, B, { dur: K.visitors - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'vil');
    act(VA.elder, t, { expr: 'smug', pose: 'raise', gaze: 'U', hop: { t0: K.walked, h: .05 } });
    runCam(rig, T); post(t, 'vil2');
    return { focus: W(VIL, -1, 3.5, -4.5), fx: VIL_FX };
  }, { cut: true, name: 'vil2', fx: 'exteriorDay' });
}
// 11) "Visitors laughed.": hard cut MCU on the explorer guffawing.
{
  const t0 = K.visitors - .15;
  const A = fc(W(VIL, 4.8, 0, 9.5), 1.76, { size: 'mcu', yaw: -.5, x: .5, fov: 44, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.1, dur: K.surely - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'vil');
    act(VA.explorer, t, { expr: t < K.laughed ? 'smug' : 'laugh', pose: t < K.laughed ? 'hips' : 'laugh', shake: { t0: K.laughed, t1: K.surely, amp: .012, hz: 9 } });
    keyOn(headOf(VA.explorer), { from: V(-.6, .4, .9), k: 2.5, color: '#FFA060' });
    runCam(rig, T); post(t, 'vil3');
    return { focus: headOf(VA.explorer), fx: VIL_FX };
  }, { cut: true, name: 'vil3', fx: 'exteriorDay' });
}
// 12) "Surely they were dragged on wooden sledges, or rolled over logs.": the visitors' theory, graded sepia.
{
  const t0 = K.surely - .15;
  const sp = W(ROAD, -38, 1.0, RA.roadZ(-38));
  const A = R.frameAt(sp, { size: 6.5, frac: .95, fov: 48, yaw: 1.0, dy: .2, screen: [.5, .5] });
  const B = R.frameAt(sp.clone().add(V(1.0, 0, 0)), { size: 5.2, frac: .95, fov: 46, yaw: 1.25, dy: .15, screen: [.5, .52] });
  const rig = R.flyTo(A, B, { dur: K.thenT - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'road', 'sepia');
    const d = .35 * Math.max(0, t - t0) + .12 * Math.sin((t - t0) * 6); RA.sledge.position.x = -40 + d;
    RA.logs.forEach(l => l.rotation.y = -d / .22);
    RA.sledgePullers.forEach((c, i) => { c.position.x = c.home.x + d; act(c, t, { expr: 'worried', pose: 'carry', lean: -14, shake: { t0: t0, t1: t0 + 5, amp: .006, hz: 6 } }); });
    RA.explorer.position.x = RA.explorer.home.x + d * .8; act(RA.explorer, t, { expr: 'smug', pose: 'point', talk: null });
    runCam(rig, T); post(t, 'sled');
    return { focus: sp, fx: ROAD_FX };
  }, { name: 'sled', fx: 'exteriorDay' });
}
// shared: rope teams follow the walking replica; ropes from its head to the first card of each team
const headPt = (sx, sz) => RA.rep.userData.inner.localToWorld(V(sx, 2.7, sz));
function teams(t, d, { pullL = 0, pullR = 0, cheer = false } = {}) {
  const all = [...RA.left, ...RA.right, ...RA.back];
  all.forEach(c => c.position.set(c.home.x + d, RA.y(c.home.x + d, c.home.z), c.home.z));
  RA.left.forEach((c, i) => act(c, t, { expr: cheer ? 'laugh' : 'worried', pose: cheer && i ? 'raise' : 'carry', lean: -8 - 10 * pullL, hop: cheer ? { t0: K.people + i * .07, h: .06 } : null, gaze: 'R' }));
  RA.right.forEach((c, i) => act(c, t, { expr: cheer ? 'laugh' : 'worried', pose: cheer && i ? 'raise' : 'carry', lean: -8 - 10 * pullR, hop: cheer ? { t0: K.people + .1 + i * .07, h: .06 } : null, gaze: 'L' }));
  RA.back.forEach(c => act(c, t, { expr: cheer ? 'happy' : 'neutral', pose: 'carry', lean: -6 }));
  RA.ropes[0].set(headPt(.32, 0), headOf(RA.left[0]).add(V(0, -.35, 0)), .2 * (1 - pullL));
  RA.ropes[1].set(headPt(-.32, 0), headOf(RA.right[0]).add(V(0, -.35, 0)), .2 * (1 - pullR));
  RA.ropes[2].set(headPt(0, -.3), headOf(RA.back[0]).add(V(0, -.35, 0)), .3);
}
const pullOf = (t, tw) => Math.max(0, Math.sin(PI * clamp((t - tw + .25) / .7)));
const repP = () => RA.rep.getWorldPosition(V(0, 0, 0));
// 13) "Then, in twenty twelve, two archaeologists built a copy.": the light-grey replica on the old road; the two
//     archaeologists stride in from both sides.
{
  const t0 = K.thenT - .15;
  const A = R.state([ROAD[0] + 9, 1.6, ROAD[2] + 9], [ROAD[0], 1.6, ROAD[2]], 50);
  const B = R.state([ROAD[0] + 7.4, 1.4, ROAD[2] + 6.6], [ROAD[0] + .4, 1.7, ROAD[2]], 48);
  const rig = R.flyTo(A, B, { dur: K.three - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    act(RA.arch1, t, { expr: 'happy', pose: t < K.built ? 'gesture' : 'point', gaze: 'L', hop: { t0: K.copy, h: .05 } });
    act(RA.arch2, t, { expr: 'happy', pose: t < K.copy ? 'idle' : 'hips', gaze: 'R' });
    runCam(rig, T); post(t, 'test1');
    return { focus: V(ROAD[0] + 1, 1.5, ROAD[2]), fx: ROAD_FX };
  }, { name: 'test1' });
}
// 14) "Three meters tall, over four tonnes.": low angle up the replica, the archaeologist measures against it.
{
  const t0 = K.three - .15;
  const A = R.frameAt(W(ROAD, .6, 1.6, 0), { size: 3.8, frac: .95, fov: 48, yaw: 1.15, dy: -.35, screen: [.5, .46] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.1, dur: K.tied - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'road');
    RA.arch1.position.set(1.0, RA.y(1, -1.1), -1.1);
    act(RA.arch1, t, { expr: t < K.four ? 'neutral' : 'shocked', pose: t < K.four ? 'raise' : 'cheeks', gaze: 'U', hop: { t0: K.tonnes, h: .06 } });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.tonnes + .05], { amp: .008 })); post(t, 'test2');
    return { focus: W(ROAD, .3, 1.8, 0), fx: ROAD_FX };
  }, { name: 'test2' });
}
// 15) "They tied three ropes to its head.": CU the head, three ropes snake on and pull taut.
{
  const t0 = K.tied - .15;
  const A = R.frameAt(W(ROAD, 0, 2.5, 0), { size: 2.0, frac: .95, fov: 44, yaw: .55, dy: .15, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.1, dur: K.one1 - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'road');
    teams(t, 0); [0, 1, 2].forEach(i => { if (t < K.ropes + i * .15) RA.ropes[i].hide(); });
    runCam(rig, T); post(t, 'ropes');
    return { focus: W(ROAD, 0, 2.6, 0), fx: ROAD_FX };
  }, { name: 'ropes' });
}
// 16) "One team on the left, one on the right, one behind.": high wide; each team hops on its word.
{
  const t0 = K.one1 - .15;
  const A = R.state([ROAD[0] + 8, 9.5, ROAD[2] + 9], [ROAD[0] + .4, .4, ROAD[2]], 50);
  const B = R.state([ROAD[0] + 9.5, 8.5, ROAD[2] + 6], [ROAD[0] + .4, .4, ROAD[2]], 48);
  const rig = R.flyTo(A, B, { dur: K.pull1 - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'road'); teams(t, 0);
    RA.left.forEach((c, i) => act(c, t, { expr: t > K.left ? 'happy' : 'neutral', pose: t > K.left ? 'wave' : 'carry', hop: { t0: K.left + i * .06, h: .1 } }));
    RA.right.forEach((c, i) => act(c, t, { expr: t > K.right ? 'happy' : 'neutral', pose: t > K.right ? 'wave' : 'carry', hop: { t0: K.right + i * .06, h: .1 } }));
    RA.back.forEach((c, i) => act(c, t, { expr: t > K.behind ? 'happy' : 'neutral', pose: t > K.behind ? 'wave' : 'carry', hop: { t0: K.behind + i * .06, h: .1 } }));
    act(RA.arch1, t, { expr: 'happy', pose: 'point', gaze: 'L' });
    runCam(rig, T); post(t, 'teams');
    return { focus: W(ROAD, 0, 1, 0), fx: ROAD_FX };
  }, { name: 'teams' });
}
// 17) "Pull left, and it twists forward. Pull right, and it swings again.": front 3/4, the replica rocks and waddles.
{
  const t0 = K.pull1 - .15;
  const A = R.frameAt(W(ROAD, 1.4, 1.6, 0), { size: 6.2, frac: .95, fov: 50, yaw: 1.05, dy: .05, screen: [.5, .5] });
  const B = R.frameAt(W(ROAD, 2.0, 1.6, 0), { size: 5.6, frac: .95, fov: 50, yaw: 1.3, dy: .05, screen: [.5, .5] });
  const rig = R.flyTo(A, B, { dur: K.step1 - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'road'); const d = repWalk(t); teams(t, d, { pullL: pullOf(t, K.pull1), pullR: pullOf(t, K.pull2) });
    act(RA.arch1, t, { expr: 'happy', pose: 'point', gaze: 'L' }); RA.arch1.position.x = RA.arch1.home.x + d;
    runCam(rig, T); post(t, 'walk1');
    return { focus: repP().add(V(0, 1.6, 0)), fx: ROAD_FX };
  }, { name: 'walk1' });
}
// 18) "Step. Step. Step.": ground level, the base thuds toward the lens, dust on each step.
{
  const t0 = K.step1 - .15;
  const A = R.state([ROAD[0] + 7.5, .35, ROAD[2] + 1.6], [ROAD[0] + 1.2, 1.2, ROAD[2]], 50);
  const B = R.state([ROAD[0] + 7.0, .3, ROAD[2] + 1.4], [ROAD[0] + 2.2, 1.6, ROAD[2]], 50);
  const rig = R.flyTo(A, B, { dur: K.just - t0 + .3, ease: R.ease.inOutSine, drift: .015 });
  shot(t0, (T, t) => {
    reset(t, 'road'); const d = repWalk(t); teams(t, d);
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.step1 + .1, K.step2 + .1, K.step3 + .1], { amp: .01 })); post(t, 'walk2');
    return { focus: repP().add(V(0, 1, 0)), fx: ROAD_FX };
  }, { cut: true, name: 'walk2' });
}
// 19) "Just eighteen people, and the statue strolled down the road.": crane up and back; crowd cheers.
{
  const t0 = K.just - .15;
  const A = R.state([ROAD[0] + 10, 2.2, ROAD[2] - 9], [ROAD[0] + 3, 1.6, ROAD[2]], 50);
  const B = R.state([ROAD[0] + 16, 8.5, ROAD[2] - 14], [ROAD[0] + 5, .8, ROAD[2]], 52);
  const rig = R.flyTo(A, B, { dur: K.its - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'road'); const d = repWalk(t); teams(t, d, { cheer: t > K.people });
    RA.crowd.forEach((c, i) => act(c, t, { expr: t > K.people + .1 ? 'laugh' : 'happy', pose: t > K.people + .1 ? 'raise' : 'idle', hop: { t0: K.people + .12 + i * .08, h: .08 }, gaze: 'L' }));
    act(RA.arch1, t, { expr: 'laugh', pose: 'raise', hop: { t0: K.statue, h: .07 } }); act(RA.arch2, t, { expr: 'happy', pose: 'wave' });
    runCam(rig, T); post(t, 'walk3');
    return { focus: repP().add(V(0, 1.5, 0)), fx: ROAD_FX };
  }, { name: 'walk3' });
}
// 20) "It's the same trick you use to move a heavy fridge.": kitchen, the cook grips a big fridge.
const FRIDGE_BEATS = beatsFrom([K.tilt + .05, K.side + .05, word('fridge.a', 'side', 2) + .05, K.waddles + .02, K.waddles + .5]);
const fridgeWalk = t => { const d = walker(KA.fridge, t, FRIDGE_BEATS, { amp: .11, twist: .18, stride: .16, hw: .37 }); const dir = V(Math.sin(-.25), 0, Math.cos(-.25)); KA.fridge.position.copy(KA.fridgeHome).addScaledVector(dir, d); return d; };
{
  const t0 = K.its - .15;
  const A = R.frameAt(W(KIT, 1.3, 1.1, -1.3), { size: 2.6, frac: .95, fov: 46, yaw: .35, dy: .1, screen: [.5, .52] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.1, dur: K.tilt - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'kit'); fridgeWalk(t);
    act(KA.cook, t, { expr: t < K.heavy ? 'happy' : 'worried', pose: t < K.heavy ? 'gesture' : 'carry', talk: TALK, gaze: 'R', shake: { t0: K.heavy, t1: K.tilt, amp: .005, hz: 10 } });
    runCam(rig, T); post(t, 'kit1');
    return { focus: headOf(KA.cook), fx: KIT_FX };
  }, { name: 'kit1', fx: 'interiorWarm' });
}
// 21) "Tilt it side to side, and it waddles.": wider, the fridge waddles forward like the statue.
{
  const t0 = K.tilt - .15;
  const A = R.frameAt(W(KIT, 1.3, 1.0, -1.0), { size: 3.2, frac: .95, fov: 46, yaw: -.15, dy: .1, screen: [.5, .52] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.08, dur: K.andC - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'kit'); const d = fridgeWalk(t);
    KA.cook.position.copy(KA.cook.home).add(V(Math.sin(-.25) * d, 0, Math.cos(-.25) * d));
    act(KA.cook, t, { expr: t < K.waddles ? 'worried' : 'laugh', pose: 'carry', lean: -6, talk: null });
    runCam(rig, T); post(t, 'kit2');
    return { focus: W(KIT, 1.5, 1.2, -1.2), fx: KIT_FX };
  }, { name: 'kit2', fx: 'interiorWarm' });
}
// 22) "And the real moai fit. Wide, D-shaped bases.": the hero on the slope; a glowing D traces its base.
{
  const t0 = K.andC - .15;
  const A = R.state([4.2, 2.6, 8.0], [0, 1.4, 0], 50);
  const B = R.state([2.6, 3.6, 5.6], [0, .5, 0], 50);
  const rig = R.flyTo(A, B, { dur: K.aL - t0 + .1, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'slope');
    dLine.visible = t > K.dshaped - .1; dLine.geometry.setDrawRange(0, Math.floor(dN * easeOut(clamp((t - K.dshaped + .1) / .6)) / 3) * 3);
    bloom.strength = .5; bloom.threshold = .9;
    runCam(rig, T); post(t, 'clue1');
    return { focus: V(0, .8, 0), fx: SLOPE_FX };
  }, { name: 'clue1' });
}
// 23) "A forward lean.": side view; the statue tips forward a little and a yellow axis shows the lean.
{
  const t0 = K.aL - .25;
  const A = R.frameAt(V(0, 2.2, .1), { size: 5.4, frac: .95, fov: 48, yaw: PI / 2, dy: .05, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.06, dur: K.and2 - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'slope');
    const k = easeOut(clamp((t - K.forward) / .4)); SA.hero.userData.inner.rotation.x = .16 * k; leanLines.visible = k > .02; leanLines.userData.axis.rotation.x = .16 * k;
    bloom.strength = .5; bloom.threshold = .9;
    runCam(rig, T); post(t, 'clue2');
    return { focus: V(0, 2.2, 0), fx: SLOPE_FX };
  }, { cut: true, name: 'clue2' });
}
// 24) "And broken statues still lie along the ancient roads, exactly where they fell.": glide along the old road past
//     the fallen giants (rest shot).
{
  const t0 = K.and2 - .15;
  const f1 = RA.fallen[0].getWorldPosition(V(0, 0, 0)).add(V(0, .6, 0)), f2 = RA.fallen[1].getWorldPosition(V(0, 0, 0)).add(V(0, .6, 0));
  const A = R.frameAt(f1, { size: 7, frac: .95, fov: 48, yaw: .8, dy: .35, screen: [.5, .55] });
  const B = R.frameAt(f2, { size: 7, frac: .95, fov: 48, yaw: .6, dy: .35, screen: [.5, .55] });
  const rig = R.flyTo(A, B, { dur: K.theE - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    runCam(rig, T); post(t, 'clue3');
    return { focus: 10, fx: ROAD_FX };
  }, { name: 'clue3' });
}
// 25) "The islanders were right all along.": back in the village, the elder beams; kids cheer.
{
  const t0 = K.theE - .15;
  const A = fc(W(VIL, .4, 0, 7.8), 1.74, { size: 'ms', yaw: -.35, x: .5, fov: 46, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.1, dur: K.theE2 - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'vil');
    act(VA.elder, t, { expr: t < K.right2 ? 'happy' : 'smug', pose: t < K.right2 ? 'idle' : 'hips', talk: null });
    act(VA.kid, t, { expr: 'laugh', pose: t < K.right2 ? 'idle' : 'raise', hop: { t0: K.right2 + .05, h: .1 } }); act(VA.kid2, t, { expr: 'laugh', pose: t < K.right2 ? 'idle' : 'raise', hop: { t0: K.right2 + .15, h: .1 } });
    keyOn(headOf(VA.elder), { from: V(.6, .4, .9), k: 3, color: '#FFA060' });
    runCam(rig, T); post(t, 'end1');
    return { focus: headOf(VA.elder), fx: VIL_FX };
  }, { name: 'end1' });
}
// 26) "The moai walked.": dawn slope; the hero takes one more step and we rise over the slope toward the sea.
{
  const t0 = K.theE2 - .15;
  const A = R.state([2.6, 1.0, 7.0], [0, 2.6, 0], 50);
  const B = R.state([4.5, 6.5, 13], [0, 2.0, -2], 52);
  const rig = R.flyTo(A, B, { dur: DUR - t0 + .2, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'slope'); heroWalk(t, HERO_BEATS1);
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.walkedE + .35], { amp: .01 })); post(t, 'end2');
    return { focus: V(0, 2.5, 0), fx: SLOPE_FX };
  }, { name: 'end2' });
}

// step dust follows the replica's path (positions known now)
VFX.ambient('motes', new THREE.Box3(W(ROAD, -4, .2, -4), W(ROAD, 12, 3, 4)), { n: 80, color: '#FFF6D8', group: 'walk3' });

shots.sort((a, b) => a.start - b.start);
const SETOF = n => ({ hook: 's', slope2: 's', clue1: 's', clue2: 's', end2: 's', isl1: 'i', isl2: 'i', qstd: 'q', qua1: 'q', isl3: 'q', qhow: 'q', vil1: 'v', vil2: 'v', vil3: 'v', end1: 'v', sled: 'x', test1: 'r', test2: 'r', ropes: 'r', teams: 'r', walk1: 'r', walk2: 'r', walk3: 'r', clue3: 'r2', kit1: 'k', kit2: 'k' }[n]);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && SETOF(s.name) === SETOF(shots[i - 1].name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
