// Short S06 — "The Craziest Race in Olympic History" (1904 Olympic marathon, St. Louis)
// Sets: stadium (packed stands), dusty road (cars, runners, well, farm, meadow), orchard. New in S06: director.js camera
// moves (follow/arcMove/revolve/speedRamp) + crowds, vfx word-details (iconPop/label/ringPulse/confetti/dustTrail).
// EVERY time below is derived from timeline.json word times via word(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { svgForKey, setCastStyle } from '../../engine3d/cast.js';
setCastStyle('lowpoly');
import * as CA from '../../engine3d/charanim.js';
import * as P from '../../engine3d/props.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as DR from '../../engine3d/director.js';
import * as TX from '../../engine3d/textures.js';
import { buildSets, ROAD, ORCH } from './sets.js';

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
  first: word('hook.a', 'first'), finish: word('hook.a', 'finish'), olympic: word('hook.a', 'olympic'), had: word('hook.a', 'had'), ridden: word('hook.a', 'ridden'), car0: word('hook.a', 'car'),
  andW: word('hook.b', 'and'), weirdest: word('hook.b', 'weirdest'),
  saint: word('set.a', 'saint'), august: word('set.a', 'august'), over: word('set.a', 'over'), ninety: word('set.a', 'ninety'), dusty: word('set.a', 'dusty'), andO: word('set.a', 'and'), one: word('set.a', 'one'), water: word('set.a', 'water'), stop: word('set.a', 'stop'), nearly: word('set.a', 'nearly'), twentyfive: word('set.a', 'twenty'), miles0: word('set.a', 'miles'),
  on: word('set.b', 'on'), purpose: word('set.b', 'purpose'), organizer: word('set.b', 'organizer'), study: word('set.b', 'study'), dehydration: word('set.b', 'dehydration'),
  cars: word('dust.a', 'cars'), ahead: word('dust.a', 'ahead'), kicking: word('dust.a', 'kicking'), dust: word('dust.a', 'dust'), oneM: word('dust.a', 'one'), died: word('dust.a', 'died'), breathing: word('dust.a', 'breathing'),
  fred: word('lorz.a', 'fred'), cramps: word('lorz.a', 'cramps'), nine: word('lorz.a', 'nine'), soL: word('lorz.a', 'so'), climbed: word('lorz.a', 'climbed'), carL: word('lorz.a', 'car'), rode: word('lorz.a', 'rode'), eleven: word('lorz.a', 'eleven'),
  he: word('lorz.b', 'he'), jogged: word('lorz.b', 'jogged'), stadium: word('lorz.b', 'stadium'), crowd: word('lorz.b', 'crowd'), cheered: word('lorz.b', 'cheered'), andL: word('lorz.b', 'and'), almost: word('lorz.b', 'almost'), gold: word('lorz.b', 'gold'), medal: word('lorz.b', 'medal'), then: word('lorz.b', 'then'), spotted: word('lorz.b', 'spotted'), carB: word('lorz.b', 'car'),
  real: word('hicks.a', 'real'), hicks: word('hicks.a', 'hicks'), fading: word('hicks.a', 'fading'), his: word('hicks.a', 'his'), fix: word('hicks.a', 'fix'), egg: word('hicks.a', 'egg'), brandy: word('hicks.a', 'brandy'), rat: word('hicks.a', 'rat'), poison: word('hicks.a', 'poison'),
  strychnine: word('hicks.b', 'strychnine'), stimulant: word('hicks.b', 'stimulant'), hallucinated: word('hicks.b', 'hallucinated'), staggered: word('hicks.b', 'staggered'), andH: word('hicks.b', 'and'), carried: word('hicks.b', 'carried'), line: word('hicks.b', 'line'), goldH: word('hicks.b', 'gold'),
  cuban: word('carv.a', 'cuban'), carvajal: word('carv.a', 'carvajal'), lost: word('carv.a', 'lost'), money: word('carv.a', 'money'), gambling: word('carv.a', 'gambling'), hitch: word('carv.a', 'hitchhiked'), saint2: word('carv.a', 'saint'), ran: word('carv.a', 'ran'), cutoff: word('carv.a', 'cut'), trousers: word('carv.a', 'trousers'),
  halfway: word('carv.b', 'halfway'), ate: word('carv.b', 'ate'), apples: word('carv.b', 'apples'), orchard: word('carv.b', 'orchard'), cramps2: word('carv.b', 'cramps'), took: word('carv.b', 'took'), nap: word('carv.b', 'nap'), still: word('carv.b', 'still'), fourth: word('carv.b', 'fourth'),
  andD: word('dogs.a', 'and'), len: word('dogs.a', 'len'), africans: word('dogs.a', 'africans'), was: word('dogs.a', 'was'), chased: word('dogs.a', 'chased'), mile: word('dogs.a', 'mile'), wild: word('dogs.a', 'wild'), dogs: word('dogs.a', 'dogs'),
  only: word('end.a', 'only'), fourteen: word('end.a', 'fourteen'), thirtytwo: word('end.a', 'thirty'), finished: word('end.a', 'finished'), its: word('end.a', 'it'), slowest: word('end.a', 'slowest'), ever: word('end.a', 'ever'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 140 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#C8DCEC', 80, 300);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 10, .6, .6, 1.5); scene.add(keyL); scene.add(keyL.target);

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX });
SETS.bindLights(sun, hemi);
scene.updateMatrixWorld(true);
const { stadA: SA, roadA: RA, orchA: OA } = SETS;
VFX.init(scene, cam);

// contact blobs
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .55, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [SA.official, SA.sullivan, SA.lorz, SA.hicks, SA.tr1, SA.tr2, ...SA.crowd, ...SA.rail, RA.sullivan, ...RA.pack, RA.lorz, RA.hicks, RA.garcia, RA.tr1, RA.tr2, RA.driver, RA.driver2, RA.driver3, RA.tay, ...RA.farmers, OA.carv, OA.carvLane, OA.driver];
for (const c of CARDS) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); b.rotation.x = -PI / 2; b.userData.noOutline = true; b.renderOrder = 1; b.scale.set(c.hgt * .5, c.hgt * .22, 1); c.parent.add(b); c.blob = b; c.home = c.position.clone(); }
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// ================= grade per location (festive blue stadium -> hot amber road -> fresh green orchard) =================
const LOOK = {
  stad: { exposure: 1.0, contrast: 1.13, sat: 1.32, gain: 1.02, gamma: .98, lift: .04, vignette: .24, tint: [1.0, 1.0, 1.01] },
  road: { exposure: 1.04, contrast: 1.14, sat: 1.3, gain: 1.04, gamma: .96, lift: .05, vignette: .3, tint: [1.07, 1.0, .9] },
  orch: { exposure: 1.0, contrast: 1.12, sat: 1.34, gain: 1.02, gamma: .98, lift: .04, vignette: .24, tint: [.97, 1.02, .98] },
};
const BASE = { exposure: 1 };
function setLook(name) { const L = LOOK[name]; BASE.exposure = L.exposure; renderer.toneMappingExposure = L.exposure; const u = grade.uniforms; u.contrast.value = L.contrast; u.sat.value = L.sat; u.gain.value = L.gain; u.gamma.value = L.gamma; u.lift.value = L.lift; u.vignette.value = L.vignette; u.tint.value.set(...L.tint); }
function use(set) { SETS.use(set); setLook(set); }

// ================= state =================
const CARS = [RA.car1, RA.car2, RA.car3, SA.car, OA.car];
const carHome = CARS.map(c => c.position.clone());
function reset(t, set) {
  use(set); SETS.update(t);
  for (const c of CARDS) { c.visible = false; c.position.copy(c.home); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.fixedYaw = null; }
  keyL.intensity = 0; bloom.strength = .4; bloom.threshold = .95; bloom.radius = .6; SA.cheer = 0;
  CARS.forEach((c, i) => { c.position.copy(carHome[i]); c.visible = true; });
  RA.dogs.forEach(d => d.position.set(0, -50, 0)); SA.tape.visible = true; SA.tape.scale.set(1, 1, 1); SA.tape.rotation.set(0, 0, 0);
  OA.apple.position.set(0, -5, 0);
}
const act = (c, t, spec) => { c.visible = true; return CA.act(c, t, { role: c.role, ...spec }); };
function post(t, group) {
  cam.updateMatrixWorld();
  for (const c of CARDS) {
    if (!c.visible) { c.blob.visible = false; continue; }
    const w = c.getWorldPosition(V(0, 0, 0));
    if (w.distanceTo(cam.position) < 1.2) { c.visible = false; c.blob.visible = false; continue; }   // never a giant face in the lens
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
    c.blob.visible = !c.userData.noBlob; c.blob.position.set(c.position.x, c.position.y + .03, c.position.z); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  VFX.update(t, group);
}
function runCam(rig, T, ...layers) { R.run(cam, rig, T, R.handheld(T + 3.1), ...layers); if (core.camHook) core.camHook(cam); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, travel: o.travel ?? null, travelBack: o.travelBack, travelArc: o.travelArc, fx: o.fx || 'exteriorDay', name: o.name || '' }); }
const headOf = c => { const w = c.getWorldPosition(V(0, 0, 0)); return V(w.x, w.y + c.hgt * .76, w.z); };
const W = (set, x, y, z) => V(set[0] + x, set[1] + y, set[2] + z);
const OUT_FX = (col, d = .004) => ({ fog: { color: col, density: d, start: 25, max: .35, skyFog: .1 }, dof: { farK: .22, maxBlur: 8 } });
const STAD_FX = OUT_FX('#D8E6F0'), ROAD_FX = OUT_FX('#F0DEC0', .006), ORCH_FX = OUT_FX('#D8E8F0');

// ================= movement helpers (deterministic paths) =================
const rz = RA.roadZ;
// a car on the road: x(t) = x0 + v (t - t0) (clamped to [xa, xb]); wheels roll; returns local position
function carOnRoad(c, t, { x0, t0, v, lane = 0, xa = -95, xb = 95, stopAt = null, stopT = null }) {
  let x = x0 + v * (t - t0); if (stopAt != null && t > stopT) x = stopAt; x = clamp(x, xa, xb);
  c.position.set(x, RA.y(x, rz(x) + lane), rz(x) + lane); c.rotation.set(0, -Math.atan(.09 * Math.cos(x * .03)), 0);
  c.userData.wheels.forEach(w => w.rotation.z = -x / w.userData.r); return c.position;
}
const runAt = (x0, x1, t0, t1, lane = 0) => t => { const x = lerp(x0, x1, clamp((t - t0) / (t1 - t0))); return V(x, 0, rz(x) + lane); };
function runCard(c, t, f, t0, t1, spec = {}) { const a = f(t0), b = f(t1); act(c, t, { walk: { from: [a.x, a.z], to: [b.x, b.z], t0, t1, run: true, cadence: 3 }, ...spec }); c.position.y = RA.y(c.position.x, c.position.z); }
const roadW = p => p.clone().add(V(...ROAD));
const seat = (c, back = false) => c.localToWorld(V(back ? -.8 : .05, .5, back ? .0 : .25)).sub(c.parent.getWorldPosition(V(0, 0, 0)));

// ================= VFX (word-keyed) =================
// stadium
VFX.confetti(K.finish, V(4, 4.5, -19), { n: 50, group: 'hook' });
VFX.iconPop(K.car0 + .02, V(40, 3.2, 2.5), 'car', { size: .9, dur: 1.2, group: 'gatecar' });
VFX.ringPulse(K.car0, V(40, 1.2, 2.5), { size: 4, color: '#FFE14A', group: 'gatecar' });
VFX.emphasis(K.weirdest, headOf(SA.official).add(V(.3, .35, 0)), 'question', { size: .45, dur: 1.0, group: 'weird' });
VFX.confetti(K.cheered, V(0, 5, -20), { n: 60, group: 'stadL1' });
VFX.iconPop(K.gold, headOf(SA.official).add(V(.55, -.3, .4)), 'medal', { size: .55, dur: 1.6, rise: .05, group: 'stadL2' });
VFX.ringPulse(K.gold, headOf(SA.official).add(V(.55, -.3, .4)), { size: 1.6, color: '#FFE14A', group: 'stadL2' });
VFX.iconPop(K.carB, V(40, 3.2, 2.5), 'cross', { size: .9, dur: 1.0, group: 'busted' });
VFX.emphasis(K.spotted, V(-4.4, 2.2, -19.5), 'exclaim', { size: .45, dur: .9, group: 'busted' });
VFX.iconPop(K.goldH + .02, V(-1.2, 2.9, -16), 'medal', { size: .8, dur: 1.2, group: 'carried' });
VFX.confetti(K.goldH, V(0, 5, -18), { n: 70, group: 'carried' });
VFX.label(K.fourteen, V(0, 5.5, -16), '', { ss: 10, count: [0, 14], suffix: ' / 32', size: 1.0, dur: 2.0, countDur: .8, group: 'end1' });
VFX.iconPop(K.slowest, V(0, 9, -16), 'clock', { size: 2.2, dur: 1.8, group: 'end2' });
VFX.label(K.slowest + .2, V(0, 6.4, -16), '3:28:53', { ss: 10, size: 1.4, dur: 2.2, color: '#FFFFFF', group: 'end2' });
// road
VFX.label(K.saint, W(ROAD, -60, 3.2, 0), 'ST. LOUIS 1904', { ss: 10, size: .9, dur: 1.4, color: '#FFFFFF', group: 'start' });
VFX.iconPop(K.ninety - .05, W(ROAD, -55, 4.2, 0), 'sun', { size: 1.1, dur: 1.6, spin: .6, group: 'heat' });
VFX.label(K.ninety, W(ROAD, -55, 3.0, 0), '', { ss: 10, count: [60, 90], suffix: '°F', size: .7, dur: 1.6, color: '#FF8A2A', group: 'heat' });
for (const [i, c] of [0, 1, 2].entries()) VFX.emphasis(K.dusty + i * .15, W(ROAD, -54 - i * 1.4, 2.1, rz(-54) + (i - 1) * 1.2), 'sweat', { size: .16, dur: .9, group: 'heat' });
VFX.iconPop(K.one, RA.wellP.clone().add(V(0, 1.8, 0)), 'drop', { size: .7, dur: 2.2, group: 'well' });
VFX.label(K.nearly, RA.wellP.clone().add(V(0, 3.0, 0)), '', { ss: 10, count: [0, 25], suffix: ' MILES', size: .7, dur: 1.4, group: 'well' });
VFX.iconPop(K.dehydration, RA.wellP.clone().add(V(1.6, 2.4, 1.6)), 'drop', { size: .55, dur: 1.2, group: 'sullivan' });
VFX.iconPop(K.dehydration + .2, RA.wellP.clone().add(V(1.6, 2.4, 1.6)), 'cross', { size: .4, dur: 1.0, group: 'sullivan' });
VFX.emphasis(K.purpose, headOf(RA.sullivan).add(V(.3, .3, 0)), 'exclaim', { size: .35, dur: .7, group: 'sullivan' });
VFX.label(K.nine, W(ROAD, 8, 3.2, 0), 'MILE 9', { ss: 10, size: .6, dur: 1.2, color: '#FFFFFF', group: 'lorz1' });
VFX.label(K.eleven, W(ROAD, 30, 3.4, 0), '', { ss: 10, count: [0, 11], suffix: ' MILES', size: .7, dur: 1.3, group: 'lorz2' });
VFX.label(K.egg, W(ROAD, -10.2, 2.6, rz(-10) + 2.6), 'EGG WHITES', { ss: 10, size: .38, dur: .9, color: '#FFFFFF', group: 'fix' });
VFX.label(K.brandy, W(ROAD, -10.2, 2.25, rz(-10) + 2.6), 'BRANDY', { ss: 10, size: .38, dur: .9, color: '#FFB050', group: 'fix' });
VFX.label(K.rat, W(ROAD, -10.2, 2.6, rz(-10) + 2.6), 'RAT POISON', { ss: 10, size: .42, dur: 1.2, color: '#7CFF6A', group: 'fix' });
VFX.iconPop(K.poison, W(ROAD, -9.6, 1.9, rz(-10) + 2.0), 'skull', { size: .5, dur: 1.0, group: 'fix' });
VFX.iconPop(K.stimulant, W(ROAD, -4, 2.6, rz(-4) + .6), 'bolt', { size: .6, dur: .9, group: 'trippy' });
VFX.emphasis(K.hallucinated + .1, W(ROAD, -4, 2.2, rz(-4)), 'stars', { size: .35, dur: 1.4, group: 'trippy' });
// orchard
for (let i = 0; i < 5; i++) VFX.iconPop(K.money + i * .12, W(ORCH, 2 + i * .25, 1.3 + i * .1, 7.4), 'coin', { size: .3, dur: .9, rise: 1.1, spin: 4, group: 'carv1' });
VFX.label(K.cutoff, W(ORCH, 1.6, 1.0, 7.9), 'SNIP!', { ss: 10, size: .4, dur: .8, color: '#FFFFFF', group: 'carv2' });
VFX.iconPop(K.apples, W(ORCH, 1.6, 1.7, 1.6), 'apple', { size: .45, dur: 1.2, group: 'apples' });
VFX.iconPop(K.cramps2, W(ORCH, 1.6, 1.7, 1.6), 'bolt', { size: .45, dur: .8, group: 'apples' });
VFX.label(K.nap, W(ORCH, 1.6, 1.0, 1.8), 'Z z z', { ss: 10, size: .45, dur: 1.2, color: '#BFE6FF', group: 'nap' });
VFX.label(K.fourth, W(ORCH, .2, 2.1, 1.0), '4TH', { ss: 10, size: .7, dur: 1.0, color: '#FFE14A', group: 'nap' });
VFX.emphasis(K.dogs, W(ROAD, 48, 2.3, -14), 'shock', { size: .7, dur: .6, group: 'chase' });

// ======================================================================================
// SHOTS
// ======================================================================================
const lorzStad = t => V(lerp(22, 2.5, clamp((t + .4) / 4.3)), 0, -16);

// 1) "In 1904, the first man to finish the Olympic marathon": tracking Lorz down the straight, crowd roaring.
{
  const rig = DR.follow(t => lorzStad(t), 0, { offset: [-4.2, 1.2, 4.6], offset1: [-5.4, 1.9, 2.6], look: [0, 1.2, 0], fov: 46, lead: .05, dur: 2.9 });
  shot(0, (T, t) => {
    reset(t, 'stad'); SA.cheer = 1;
    const p = lorzStad(t); act(SA.lorz, t, { walk: { from: [lorzStad(-.4).x, -16], to: [2.5, -16], t0: -.4, t1: 3.9, run: true, cadence: 2.6 }, expr: 'excited', pose: 'raise', pump: { hz: 1.4 } });
    DR.crowdAct(act, SA.crowd, t, { expr: ['excited', 'laugh', 'happy'], cheer: true }); DR.crowdAct(act, SA.rail, t, { expr: ['excited', 'laugh'], cheer: true });
    act(SA.official, t, { expr: 'happy', pose: 'wave', gaze: 'R' });
    runCam(rig, T); post(t, 'hook');
    return { focus: headOf(SA.lorz), fx: STAD_FX };
  }, { cut: true, name: 'hook' });
}
// 2) "...had ridden in a car.": speed-ramped push out through the gate onto the parked car.
{
  const t0 = K.had - .1;
  const A = R.state([29, 1.6, -2], [36, 1.6, 0], 50), B = R.state([35.5, 1.4, -.5], [40, 1.1, 2.5], 46);
  const rig = DR.speedRamp(DR.arcMove(A, B, { arc: 1.2, rise: .3, dur: 1.6 }), { at: .05, dur: .35, factor: 2.4 });
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = .6;
    runCam(rig, T); VFX.applyCam(cam, VFX.zoomPunch(t, K.car0, { amount: .06, hold: .3, release: .5 }));
    post(t, 'gatecar');
    return { focus: V(40, 1, 2.5), fx: STAD_FX };
  }, { cut: true, name: 'gatecar' });
}
// 3) "And that wasn't even the weirdest part.": MCU the official, record-scratch freeze, question mark.
{
  const t0 = K.andW - .15;
  const A = fc(V(2.0, 0, -19), 1.76, { size: 'mcu', yaw: .35, x: .5, fov: 44, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: K.saint - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'stad');
    act(SA.official, t, { expr: t < K.weirdest ? 'happy' : 'surprised', pose: t < K.weirdest ? 'gesture' : 'cheeks', pump: t < K.weirdest ? { hz: 1.5 } : null, hop: { t0: K.weirdest, h: .07 } });
    act(SA.sullivan, t, { expr: t < K.weirdest ? 'smug' : 'suspicious', pose: 'hips' });
    DR.crowdAct(act, SA.rail, t, { expr: t < K.weirdest ? 'happy' : ['shocked', 'surprised', 'scared'], pose: t < K.weirdest ? null : 'cheeks', hopAt: K.weirdest + .05 });
    runCam(rig, T, R.dutch(t, .08, K.weirdest, .25)); VFX.applyCam(cam, VFX.zoomPunch(t, K.weirdest, { amount: .07, hold: .4, release: .5 }));
    post(t, 'weird');
    return { focus: headOf(SA.official), fx: STAD_FX };
  }, { cut: true, name: 'weird' });
}
// 4) "Saint Louis, August.": crane over the farm and corn onto the pack of runners on the dusty road.
const packX = (i, t) => -62 + (t - K.saint) * 3.2 - (i % 6) * 1.5 - Math.floor(i / 6) * 1.1;
function pack(t, spec = {}) { RA.pack.forEach((c, i) => { const x = packX(i, t), z = rz(x) + ((i % 3) - 1) * 1.15; act(c, t, { walk: { from: [packX(i, t - .05), z], to: [x, z], t0: t - .05, t1: t, run: true, cadence: 2.8 }, ...spec, expr: Array.isArray(spec.expr) ? spec.expr[i % spec.expr.length] : spec.expr || (i % 3 ? 'determined' : 'exhausted') }); c.position.y = RA.y(c.position.x, c.position.z); }); }
{
  const t0 = K.saint - .15;
  const A = R.state([ROAD[0] - 44, 12, ROAD[2] + 22], [ROAD[0] - 58, 1, ROAD[2]], 50);
  const B = R.state([ROAD[0] - 52, 2.6, ROAD[2] + 7.5], [ROAD[0] - 60, 1.2, ROAD[2]], 48);
  const rig = DR.arcMove(A, B, { arc: 4, rise: 2, dur: K.over - t0 + .4 });
  shot(t0, (T, t) => {
    reset(t, 'road'); pack(t);
    runCam(rig, T); post(t, 'start');
    return { focus: W(ROAD, -60, 1, 0), fx: ROAD_FX };
  }, { name: 'start' });
}
// 5) "Over ninety degrees, dusty roads,": low tracking shot beside the sweating pack; sun icon + 60->90°F counter.
{
  const t0 = K.over - .15;
  const rig = DR.follow(t => W(ROAD, packX(2, t), 0, rz(packX(2, t))), t0, { offset: [2.5, .7, 5.0], offset1: [1.2, .9, 4.2], look: [0, 1.4, 0], fov: 48, lead: .2, dur: K.andO - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'road'); pack(t, { expr: ['determined', 'exhausted', 'worried'], pose: 'idle' });
    runCam(rig, T); post(t, 'heat');
    return { focus: W(ROAD, packX(2, t), 1.3, 0), fx: ROAD_FX };
  }, { name: 'heat' });
}
// 6) "and one water stop in nearly twenty-five miles.": revolve round the lonely well, one cup on the table.
{
  const t0 = K.andO - .15;
  const rig = DR.revolve(RA.wellP.clone().add(V(1, -1, .6)), { r: 6.5, r1: 4.6, h: 1.4, h1: 2.4, a0: .2, a1: -.5, fov: 48, dur: K.on - t0 + .3, lookY: 1.1 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    act(RA.sullivan, t, { expr: 'suspicious', pose: 'hips', gaze: 'L' });
    runCam(rig, T); post(t, 'well');
    return { focus: RA.wellP, fx: ROAD_FX };
  }, { name: 'well' });
}
// 7) "On purpose. The organizer wanted to study dehydration.": MCU Sullivan, smug, notes on his clipboard.
{
  const t0 = K.on - .15;
  const A = fc(RA.sullivan.position.clone().add(V(...ROAD)), 1.8, { size: 'mcu', yaw: .55, x: .5, fov: 44, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: K.cars - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'road');
    act(RA.sullivan, t, { expr: t < K.organizer ? 'smug' : t < K.dehydration ? 'happy' : 'smug', pose: t < K.organizer ? 'point' : t < K.study ? 'gesture' : 'think', talk: TALK, hop: { t0: K.purpose, h: .05 } });
    runCam(rig, T); post(t, 'sullivan');
    return { focus: headOf(RA.sullivan), fx: ROAD_FX };
  }, { name: 'sullivan' });
}
// 8) "Cars drove ahead of the runners, kicking up so much dust,": chase cam behind the cars; dust trails swallow
//    the pack.
const dustCar = (c, x0, t0, v, lane) => t => roadW(V(x0 + v * (t - t0) - 1.4, 0, rz(x0 + v * (t - t0)) + lane));
const c1 = { x0: -40, t0: K.cars - .3, v: 5.2, lane: -.9 }, c2 = { x0: -46, t0: K.cars - .3, v: 5.0, lane: .9 };
VFX.dustTrail(K.cars - .3, K.fred, dustCar(RA.car1, c1.x0, c1.t0, c1.v, c1.lane), { rate: 10, size: 1.3, life: 2.0, group: 'dust' });
VFX.dustTrail(K.cars - .3, K.fred, dustCar(RA.car2, c2.x0, c2.t0, c2.v, c2.lane), { rate: 10, size: 1.3, life: 2.0, group: 'dust' });
VFX.dustTrail(K.cars - .3, K.fred, dustCar(RA.car1, c1.x0, c1.t0, c1.v, c1.lane), { rate: 10, size: 1.4, life: 2.0, group: 'garcia' });
const packD = (i, t) => -50 + (t - K.cars) * 3.0 - (i % 6) * 1.4 - Math.floor(i / 6) * 1.1;
function packDust(t, cough = false) { RA.pack.forEach((c, i) => { const x = packD(i, t), z = rz(x) + ((i % 3) - 1) * 1.15; act(c, t, { walk: { from: [packD(i, t - .05), z], to: [x, z], t0: t - .05, t1: t, run: true, cadence: 2.8 }, expr: cough ? (i % 2 ? 'disgusted' : 'exhausted') : (i % 2 ? 'determined' : 'neutral'), pose: cough && i % 3 === 0 ? 'cheeks' : 'idle', shake: cough ? { t0: K.dust + i * .05, t1: K.dust + 1.5, amp: .01, hz: 10 } : null }); c.position.y = RA.y(c.position.x, c.position.z); }); }
{
  const t0 = K.cars - .15;
  const rig = DR.follow(t => roadW(V(c1.x0 + c1.v * (t - c1.t0), 0, rz(c1.x0 + c1.v * (t - c1.t0)))), t0, { offset: [-9, 2.6, 4.5], offset1: [-12, 1.8, 3.2], look: [-3, 1, 0], fov: 50, lead: .1, dur: K.oneM - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    carOnRoad(RA.car1, t, c1); carOnRoad(RA.car2, t, c2); RA.driver.position.copy(seat(RA.car1)); act(RA.driver, t, { expr: 'happy', pose: 'idle' }); RA.driver.userData.noBlob = true;
    RA.driver2.position.copy(seat(RA.car2)); act(RA.driver2, t, { expr: 'smug', pose: 'idle' }); RA.driver2.userData.noBlob = true;
    packDust(t, t > K.dust);
    runCam(rig, T); post(t, 'dust');
    return { focus: roadW(V(c1.x0 + c1.v * (t - c1.t0) - 4, 1, 0)), fx: ROAD_FX };
  }, { name: 'dust' });
}
// 9) "one man nearly died breathing it.": in the dust cloud a runner staggers and keels over.
{
  const t0 = K.oneM - .15;
  const gx = packD(4, t0);
  const A = fc(W(ROAD, gx, 0, rz(gx) + 1.2), 1.7, { size: 'ms', yaw: .7, x: .5, fov: 46, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.14, dur: K.fred - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'road'); RA.car1.visible = RA.car2.visible = RA.car3.visible = false;
    const fall = easeIn(clamp((t - K.died - .1) / .35));
    RA.garcia.position.set(gx + .3 * clamp((t - t0) / 1), RA.y(gx, rz(gx) + 1.2), rz(gx) + 1.2);
    act(RA.garcia, t, { expr: t < K.died ? 'exhausted' : 'dizzy', pose: t < K.died ? 'cheeks' : 'idle', shake: { t0, t1: K.died, amp: .014, hz: 9 } });
    RA.garcia.rotation.z += -fall * 1.45; RA.garcia.position.y += .1 * fall;
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.died + .45], { amp: .01 }));
    post(t, 'garcia');
    return { focus: headOf(RA.garcia), fx: ROAD_FX };
  }, { name: 'garcia' });
}
// 10) "Fred Lorz got cramps after nine miles,": MCU Lorz jogging, the cramp hits, he hops and grabs his side.
const lorzX = t => 4 + (Math.min(t, K.climbed) - K.fred) * 2.4;
{
  const t0 = K.fred - .15;
  const rig = DR.follow(t => W(ROAD, lorzX(t), 0, rz(lorzX(t))), t0, { offset: [2.2, .5, 2.4], offset1: [2.6, .6, 2.0], look: [0, 1.3, 0], fov: 44, lead: .15, dur: K.soL - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'road'); RA.car1.visible = RA.car2.visible = RA.car3.visible = false;
    const x = lorzX(t); act(RA.lorz, t, { walk: { from: [lorzX(t - .05), rz(x)], to: [x, rz(x)], t0: t - .05, t1: t, run: t < K.cramps, cadence: t < K.cramps ? 2.8 : 1.6 }, expr: t < K.cramps ? 'determined' : 'exhausted', pose: t < K.cramps ? 'idle' : 'cheeks', hop: { t0: K.cramps, h: .08 }, shake: { t0: K.cramps, t1: K.cramps + .5, amp: .012, hz: 12 } });
    RA.lorz.position.y = RA.y(x, rz(x));
    runCam(rig, T); post(t, 'lorz1');
    return { focus: headOf(RA.lorz), fx: ROAD_FX };
  }, { cut: true, name: 'lorz1' });
}
VFX.emphasis(K.cramps + .05, W(ROAD, 4 + (K.cramps - K.fred) * 2.4, 2.2, rz(4)), 'anger', { size: .3, dur: .7, group: 'lorz1' });
// 11) "so he climbed into a car and rode for eleven miles.": the car pulls up, he hops in, leans back, waves, off it
//     goes in a cloud of dust (follow cam, speed ramp on take-off).
const cL = { t0: K.soL - 1.5, v: 6.5, lane: .4, stopAt: lorzX(K.climbed) + .2, stopT: K.climbed - .1 }; cL.x0 = cL.stopAt - cL.v * (cL.stopT - cL.t0);
const cLgo = { x0: lorzX(K.climbed) + .2, t0: K.carL + .1, v: 9, lane: .4 };
const lorzCar = t => t < cLgo.t0 ? cL : cLgo;
VFX.dustTrail(K.carL + .1, K.he, t => { const s = lorzCar(t), x = s.x0 + s.v * (t - s.t0); return roadW(V(x - 1.4, 0, rz(x) + .4)); }, { rate: 9, size: 1.2, life: 1.8, group: 'lorz2' });
{
  const t0 = K.soL - .15;
  const A = R.frameAt(W(ROAD, lorzX(K.climbed), 1.1, rz(lorzX(K.climbed))), { size: 4.4, frac: .95, fov: 48, yaw: 1.35, dy: .1, screen: [.5, .5] });
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.05, dur: 1, ease: R.ease.inOutSine }) },
    { at: K.carL - t0 + .1, rig: DR.follow(t => { const s = lorzCar(t), x = clamp(s.x0 + s.v * (t - s.t0), -95, 95); return W(ROAD, x, 0, rz(x)); }, K.carL + .1, { offset: [6, 1.8, 4.5], offset1: [-7, 2.6, 4.5], look: [0, 1, 0], fov: 48, lead: .1, dur: 2 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'road');
    const s = lorzCar(t); carOnRoad(RA.car3, t, s); RA.driver3.position.copy(seat(RA.car3)); act(RA.driver3, t, { expr: 'happy', pose: 'idle' }); RA.driver3.userData.noBlob = true;
    const x = lorzX(t), k = easeOut(clamp((t - K.climbed) / .35));
    const onFoot = V(x, RA.y(x, rz(x)), rz(x) - 1.3), inCar = seat(RA.car3, true);
    RA.lorz.position.copy(onFoot.lerp(inCar, k)); RA.lorz.userData.noBlob = k > .5;
    act(RA.lorz, t, { expr: t < K.climbed ? 'exhausted' : 'proud', pose: t < K.rode ? 'idle' : 'wave', hop: { t0: K.climbed, h: .15 } });
    runCam(rig, T); post(t, 'lorz2');
    return { focus: RA.car3.getWorldPosition(V(0, 0, 0)).add(V(0, 1.2, 0)), fx: ROAD_FX };
  }, { name: 'lorz2' });
}
// 12) "He jogged into the stadium, the crowd cheered,": Lorz trots in through the gate, the stands erupt.
const lorzIn = t => { const u = clamp((t - K.jogged + .3) / 2.4); return V(lerp(33, 20, u), 0, lerp(-1, -15.5, Math.min(1, u * 1.6))); };
{
  const t0 = K.he - .15;
  const rig = DR.follow(lorzIn, t0, { offset: [-1.5, 1.5, 4.2], offset1: [-.5, 2.0, 5.2], look: [0, 1.2, 0], fov: 46, lead: .1, dur: K.andL - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = t > K.crowd ? 1 : .3;
    const p = lorzIn(t); act(SA.lorz, t, { walk: { from: [lorzIn(t - .05).x, lorzIn(t - .05).z], to: [p.x, p.z], t0: t - .05, t1: t, run: true, cadence: 2.4 }, expr: t < K.cheered ? 'smug' : 'proud', pose: t < K.cheered ? 'idle' : 'raise', pump: { hz: 1.3 } });
    DR.crowdAct(act, SA.crowd, t, { expr: ['excited', 'laugh', 'happy'], cheer: t > K.crowd }); DR.crowdAct(act, SA.rail, t, { expr: ['laugh', 'excited'], cheer: t > K.crowd });
    runCam(rig, T); post(t, 'stadL1');
    return { focus: headOf(SA.lorz), fx: STAD_FX };
  }, { name: 'stadL1' });
}
// 13) "and he almost got the gold medal.": two-shot at the finish, the official holds out the medal.
{
  const t0 = K.andL - .15;
  const rig = DR.revolve(V(1.4, 0, -17.8), { r: 5.2, r1: 4.2, h: .3, h1: .9, a0: .9, a1: .35, fov: 44, dur: K.then - t0 + .3, lookY: 1.35 });
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = 1;
    SA.lorz.position.set(.8, 0, -17.3);
    act(SA.lorz, t, { expr: t < K.gold ? 'excited' : 'proud', pose: t < K.gold ? 'raise' : 'hips', pump: { hz: 1.3 }, gaze: 'R' });
    act(SA.official, t, { expr: t < K.gold ? 'happy' : 'excited', pose: t < K.gold ? 'clap' : 'hold_out', pump: { hz: 2.4 }, gaze: 'L' });
    DR.crowdAct(act, SA.rail, t, { expr: 'laugh', cheer: true });
    runCam(rig, T); post(t, 'stadL2');
    return { focus: headOf(SA.lorz), fx: STAD_FX };
  }, { name: 'stadL2' });
}
// 14) "Then someone spotted the car.": a boy at the rail points; whip pan to the car outside the gate; the crowd gasps.
{
  const t0 = K.then - .15;
  const boy = SA.rail[3];
  const A = fc(boy.position.clone(), boy.hgt, { size: 'ms', yaw: .4, x: .45, fov: 46, eyeY: .33 });
  const B = R.state([34, 2.0, 8], [40, 1.1, 2.5], 44);
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.06, dur: 1, ease: R.ease.inOutSine }) }, { at: K.carB - t0 - .32, rig: R.flyTo(A, B, { dur: .3, ease: R.ease.inOutExpo || R.ease.inOutSine, drift: .02 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = 0;
    act(boy, t, { expr: t < K.spotted ? 'suspicious' : 'shocked', pose: t < K.spotted ? 'idle' : 'point', pump: { hz: 2.2 }, hop: { t0: K.spotted, h: .08 }, gaze: 'R' });
    DR.crowdAct(act, SA.rail.filter(c => c !== boy), t, { expr: t < K.spotted + .1 ? 'happy' : ['shocked', 'disgusted', 'surprised'], pose: t < K.spotted + .1 ? null : 'cheeks', hopAt: K.spotted + .1 });
    runCam(rig, T); post(t, 'busted');
    return { focus: T < K.carB - t0 ? headOf(boy) : V(40, 1, 2.5), fx: STAD_FX };
  }, { name: 'busted' });
}
// 15) "The real leader, Thomas Hicks, was fading.": Hicks slows, the trainers' car crawls beside him.
const hicksX = t => -16 + (t - K.real) * 1.6;
const cH = t => ({ x0: hicksX(K.real) + 1.4, t0: K.real, v: 1.6, lane: 2.6 });
{
  const t0 = K.real - .15;
  const rig = DR.follow(t => W(ROAD, hicksX(t), 0, rz(hicksX(t))), t0, { offset: [3.8, 1.3, -4.2], offset1: [3.0, 1.1, -3.4], look: [0, 1.2, .8], fov: 48, lead: .2, dur: K.his - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    const x = hicksX(t); act(RA.hicks, t, { walk: { from: [hicksX(t - .05), rz(x)], to: [x, rz(x)], t0: t - .05, t1: t, run: true, cadence: t < K.fading ? 2.4 : 1.7 }, expr: t < K.fading ? 'exhausted' : 'dizzy', lean: t > K.fading ? 8 : 0 });
    RA.hicks.position.y = RA.y(x, rz(x));
    carOnRoad(RA.car1, t, cH(t)); RA.tr1.position.copy(seat(RA.car1)); RA.tr1.userData.noBlob = true; act(RA.tr1, t, { expr: 'determined', pose: 'point', pump: { hz: 1.8 }, gaze: 'R' });
    runCam(rig, T); post(t, 'hicks1');
    return { focus: headOf(RA.hicks), fx: ROAD_FX };
  }, { name: 'hicks1' });
}
VFX.emphasis(K.fading + .05, W(ROAD, hicksX(K.fading), 2.1, rz(hicksX(K.fading))), 'sweat', { size: .18, dur: 1, group: 'hicks1' });
// 16) "His trainers' fix? Egg whites, brandy, and rat poison.": the trainers hop out with three items; labels pop.
{
  const t0 = K.his - .15;
  const A = R.frameAt(W(ROAD, -10.2, 1.3, rz(-10) + 1.5), { size: 2.9, frac: .95, fov: 46, yaw: .25, dy: .1, screen: [.5, .52] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.1, dur: K.strychnine - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'road');
    RA.tr1.position.set(-10.9, RA.y(-10.9, rz(-10) + 1.5), rz(-10) + 1.5); RA.tr2.position.set(-9.4, RA.y(-9.4, rz(-9) + 1.9), rz(-9) + 1.9);
    act(RA.tr1, t, { expr: t < K.rat ? 'suspicious' : 'smug', pose: t < K.egg ? 'think' : 'hold_out', talk: null, hop: { t0: K.fix, h: .05 } });
    act(RA.tr2, t, { expr: t < K.poison ? 'determined' : 'scared', pose: t < K.brandy ? 'idle' : 'hold_out', gaze: 'L' });
    runCam(rig, T); VFX.applyCam(cam, VFX.zoomPunch(t, K.rat, { amount: .05, hold: .4, release: .5 }));
    post(t, 'fix');
    return { focus: W(ROAD, -10.2, 1.4, rz(-10) + 1.5), fx: ROAD_FX };
  }, { name: 'fix' });
}
// 17) "Strychnine was a stimulant back then. He hallucinated, staggered,": swaying dutch camera, colours swim.
{
  const t0 = K.strychnine - .15;
  const A = fc(W(ROAD, -4, 0, rz(-4)), 1.72, { size: 'ms', yaw: .5, x: .5, fov: 46, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.12, dur: K.andH - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'road');
    const trip = clamp((t - K.hallucinated + .2) / .5); const u = grade.uniforms;
    u.tint.value.set(1.07 + .12 * trip * Math.sin(t * 5), 1.0 + .1 * trip * Math.sin(t * 4 + 2), .9 + .18 * trip * Math.sin(t * 3 + 4)); u.sat.value = 1.3 + .4 * trip;
    const wob = trip * Math.sin(t * 4.2);
    RA.hicks.position.set(-4 + .35 * wob, RA.y(-4, rz(-4)), rz(-4) + .25 * Math.sin(t * 2.1) * trip);
    act(RA.hicks, t, { expr: t < K.stimulant ? 'exhausted' : t < K.hallucinated ? 'excited' : 'dizzy', pose: t < K.stimulant ? 'idle' : t < K.staggered ? 'raise' : 'shrug', pump: { hz: 2 }, lean: 14 * wob, hop: { t0: K.stimulant, h: .1 } });
    runCam(rig, T, { roll: .09 * trip * Math.sin(t * 3.1) }); post(t, 'trippy');
    return { focus: headOf(RA.hicks), fx: ROAD_FX };
  }, { name: 'trippy' });
}
// 18) "and was half carried over the line. Gold.": stadium, trainers half-carry Hicks through the tape; confetti.
const hicksIn = t => lerp(7, -1.6, clamp((t - K.andH + .2) / 1.8));
{
  const t0 = K.andH - .15;
  const A = R.state([-5.5, 1.2, -11.5], [1.5, 1.3, -16.5], 50), B = R.state([-4.2, 1.6, -12.2], [-.5, 1.4, -16.5], 46);
  const rig = DR.arcMove(A, B, { arc: -1, rise: .4, dur: K.cuban - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = t > K.goldH ? 1 : .5;
    const x = hicksIn(t); SA.hicks.position.set(x, .12 + .05 * Math.sin(t * 9), -16); SA.tr1.position.set(x + .1, 0, -15.3); SA.tr2.position.set(x + .1, 0, -16.7);
    act(SA.hicks, t, { expr: t < K.goldH ? 'dizzy' : 'proud', pose: t < K.goldH ? 'idle' : 'raise', lean: t < K.goldH ? 10 * Math.sin(t * 3) : 0 });
    act(SA.tr1, t, { expr: 'determined', pose: 'carry', lean: 6 }); act(SA.tr2, t, { expr: 'exhausted', pose: 'carry', lean: -6 });
    const brk = clamp((x - 0) / -.6); SA.tape.visible = brk < 1; SA.tape.scale.set(1, 1, 1 - .5 * brk);
    DR.crowdAct(act, SA.rail, t, { expr: t > K.goldH ? ['laugh', 'excited'] : ['worried', 'scared'], cheer: t > K.goldH, pose: t > K.goldH ? null : 'cheeks' });
    act(SA.official, t, { expr: t > K.goldH ? 'excited' : 'surprised', pose: t > K.goldH ? 'hold_out' : 'cheeks' });
    runCam(rig, T); post(t, 'carried');
    return { focus: headOf(SA.hicks), fx: STAD_FX };
  }, { cut: true, name: 'carried' });
}
// 19) "Cuban mailman Andarín Carvajal lost his money gambling,": orchard lane, MCU, coins fly out of his pockets.
{
  const t0 = K.cuban - .15;
  const A = fc(W(ORCH, 1.8, 0, 7.4), 1.66, { size: 'ms', yaw: .2, x: .5, fov: 44, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.14, dur: K.hitch - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'orch'); OA.car.position.set(-40, 0, 7.6);
    OA.carvLane.position.set(1.8, 0, 7.4);
    act(OA.carvLane, t, { expr: t < K.money ? 'excited' : t < K.gambling ? 'shocked' : 'scared', pose: t < K.money ? 'gesture' : t < K.gambling ? 'cheeks' : 'shrug', hop: { t0: K.money, h: .08 } });
    runCam(rig, T); post(t, 'carv1');
    return { focus: headOf(OA.carvLane), fx: ORCH_FX };
  }, { name: 'carv1' });
}
// 20) "hitchhiked to Saint Louis, and ran in cut-off trousers.": thumb out, a car brakes beside him; SNIP.
{
  const t0 = K.hitch - .15;
  const cO = { x0: -14, t0: t0, v: 6, stop: 3.6 };
  const A = R.state([ORCH[0] - 3.5, 1.5, ORCH[2] + 15], [ORCH[0] + 1.5, 1.2, ORCH[2] + 9], 48), B = R.state([ORCH[0] + 6, 1.8, ORCH[2] + 14.5], [ORCH[0] + 2.4, 1.2, ORCH[2] + 9.2], 46);
  const rig = DR.arcMove(A, B, { arc: 1.5, rise: .4, dur: K.halfway - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'orch');
    const x = Math.min(cO.stop, cO.x0 + cO.v * (t - t0) * (1 - .5 * clamp((t - t0 - 2) / 1))); OA.car.position.set(x, 0, 7.6); OA.car.userData.wheels.forEach(w => w.rotation.z = -x / w.userData.r);
    OA.driver.position.copy(OA.car.localToWorld(V(.05, .5, .25)).sub(OA.car.parent.getWorldPosition(V(0, 0, 0)))); OA.driver.userData.noBlob = true; act(OA.driver, t, { expr: 'happy', pose: 'wave' });
    OA.carvLane.position.set(2.6, 0, 9.6);
    act(OA.carvLane, t, { expr: t < K.saint2 ? 'determined' : t < K.cutoff ? 'excited' : 'shocked', pose: t < K.ran ? 'point' : t < K.cutoff ? 'idle' : 'cheeks', hop: { t0: K.cutoff, h: .1 } });
    runCam(rig, T); post(t, 'carv2');
    return { focus: headOf(OA.carvLane), fx: ORCH_FX };
  }, { name: 'carv2' });
}
// 21) "Halfway, he ate rotten apples from an orchard, got cramps,": orbit round the apple tree as he munches.
{
  const t0 = K.halfway - .15;
  const rig = DR.revolve(W(ORCH, .8, 0, .8), { r: 6, r1: 3.6, h: 1.0, h1: 1.5, a0: -.6, a1: .5, fov: 46, dur: K.took - t0 + .3, lookY: 1.3 });
  shot(t0, (T, t) => {
    reset(t, 'orch');
    act(OA.carv, t, { expr: t < K.ate ? 'excited' : t < K.cramps2 ? 'laugh' : 'disgusted', pose: t < K.ate ? 'point' : t < K.cramps2 ? 'pinch' : 'cheeks', talk: t > K.ate && t < K.cramps2 ? [[K.ate, K.cramps2]] : null, hop: { t0: K.cramps2, h: .08 }, shake: { t0: K.cramps2, t1: K.cramps2 + .6, amp: .012, hz: 12 } });
    if (t > K.ate && t < K.cramps2) OA.apple.position.copy(OA.carv.position).add(V(.35, 1.3, .2));
    runCam(rig, T); post(t, 'apples');
    return { focus: headOf(OA.carv), fx: ORCH_FX };
  }, { cut: true, name: 'apples' });
}
// 22) "took a nap, and still finished fourth.": he lies down under the tree... then springs up and dashes off.
{
  const t0 = K.took - .15;
  const A = R.frameAt(W(ORCH, .2, .6, 1.2), { size: 3.2, frac: .95, fov: 46, yaw: 2.3, dy: .35, screen: [.5, .55] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.1, dur: K.andD - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'orch');
    const lie = easeOut(clamp((t - K.nap + .2) / .3)) * (1 - easeOut(clamp((t - K.still) / .2)));
    const run = clamp((t - K.still - .2) / 1.2);
    OA.carv.position.set(1.2 - 3.5 * run, .12 * lie, 1.4 - 1.0 * run);
    act(OA.carv, t, { expr: lie > .5 ? 'sleepy' : t > K.still ? 'shocked' : 'neutral', pose: lie > .5 ? 'idle' : t > K.still ? 'raise' : 'idle', hop: { t0: K.still, h: .14 }, blink: lie < .5 });
    OA.carv.rotation.z += -lie * 1.5;
    runCam(rig, T); post(t, 'nap');
    return { focus: OA.carv.getWorldPosition(V(0, 0, 0)).add(V(0, .7, 0)), fx: ORCH_FX };
  }, { name: 'nap' });
}
// 23) "And Len Taunyane, one of the first Africans at the Olympics,": low tracking shot alongside him.
const tayP = t => t < K.chased ? V(40 + (t - K.andD) * 2.8, 0, rz(40 + (t - K.andD) * 2.8)) : (() => { const u = t - K.chased; const x0 = 40 + (K.chased - K.andD) * 2.8; return V(x0 + u * 3.6, 0, rz(x0) - u * 4.2); })();
const dogP = (i, t) => { const p = tayP(t - .55 - i * .18); return p.add(V(-1.2 - i * .9, 0, .8 * (i - 1))); };
VFX.dustTrail(K.chased - .2, K.only, t => roadW(dogP(1, t)), { rate: 10, size: .9, life: 1.4, group: 'chase' });
{
  const t0 = K.andD - .15;
  const rig = DR.follow(t => roadW(tayP(t)), t0, { offset: [1.6, .7, 3.6], offset1: [2.4, .9, 3.0], look: [.3, 1.3, 0], fov: 46, lead: .15, dur: K.was - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    const p = tayP(t), q = tayP(t - .05); act(RA.tay, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, run: true, cadence: 2.8 }, expr: 'happy', pose: 'idle' }); RA.tay.position.y = RA.y(p.x, p.z);
    runCam(rig, T); post(t, 'tay');
    return { focus: headOf(RA.tay), fx: ROAD_FX };
  }, { name: 'tay' });
}
// 24) "was chased a mile off course by wild dogs.": wide chase through the meadow, dogs bounding, dust flying.
function dogsRun(t) { RA.dogs.forEach((d, i) => { if (t < K.chased - .6) return; const p = dogP(i, t), q = dogP(i, t - .05); d.position.set(p.x, RA.y(p.x, p.z), p.z); d.rotation.y = Math.atan2(-(p.z - q.z), p.x - q.x);
  const ph = t * 14 + i; d.userData.legs.forEach((l, k) => l.rotation.z = .7 * Math.sin(ph + (k < 2 ? 0 : PI))); d.userData.body.position.y = .06 * Math.abs(Math.sin(ph)); }); }
{
  const t0 = K.was - .15;
  const rig = DR.follow(t => roadW(tayP(t)), t0, { offset: [3.5, 2.0, -3.0], offset1: [5.5, 2.8, -6], look: [-1.2, .8, 0], fov: 50, lead: .2, dur: K.only - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'road');
    const p = tayP(t), q = tayP(t - .05); act(RA.tay, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, run: true, cadence: 3.6 }, expr: t < K.dogs ? 'surprised' : 'scared', pose: t < K.dogs ? 'idle' : 'cheeks' }); RA.tay.position.y = RA.y(p.x, p.z);
    dogsRun(t);
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.dogs], { amp: .008 })); post(t, 'chase');
    return { focus: headOf(RA.tay), fx: ROAD_FX };
  }, { name: 'chase' });
}
// 25) "Only fourteen of thirty-two runners finished.": stadium, a few weary finishers; counter 0 -> 14 / 32.
{
  const t0 = K.only - .15;
  const A = R.state([-14, 3.6, -6], [0, 2.4, -16], 50), B = R.state([-10, 6, -2], [0, 3, -16], 52);
  const rig = DR.arcMove(A, B, { arc: 2, rise: 1, dur: K.its - t0 + .3 });
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = .3;
    for (const [c, x0, sp] of [[SA.lorz, 18, .9], [SA.hicks, 10, .7], [SA.tr1, 24, .8]]) { const x = x0 - sp * (t - t0) * 2; act(c, t, { walk: { from: [x + .2, -16], to: [x, -16], t0: t - .05, t1: t, run: false, cadence: 1.8 }, expr: 'exhausted' }); }
    DR.crowdAct(act, SA.crowd, t, { expr: ['neutral', 'happy'], hopAt: K.fourteen });
    runCam(rig, T); post(t, 'end1');
    return { focus: V(0, 2, -16), fx: STAD_FX };
  }, { name: 'end1' });
}
// 26) "It's still the slowest Olympic marathon ever.": big crane up and around the stadium; clock + 3:28:53.
{
  const t0 = K.its - .15;
  const rig = DR.revolve(V(0, 0, -12), { r: 22, r1: 34, h: 6, h1: 22, a0: -.5, a1: .25, fov: 50, dur: DUR - t0 + .2, lookY: 3 });
  shot(t0, (T, t) => {
    reset(t, 'stad'); SA.cheer = .5;
    DR.crowdAct(act, SA.crowd, t, { expr: ['excited', 'laugh', 'happy'], cheer: true }); DR.crowdAct(act, SA.rail, t, { expr: ['laugh', 'excited'], cheer: true });
    runCam(rig, T); post(t, 'end2');
    return { focus: 28, fx: STAD_FX };
  }, { name: 'end2' });
}

shots.sort((a, b) => a.start - b.start);
const SETOF = n => ({ hook: 's', gatecar: 's', weird: 's', stadL1: 's', stadL2: 's', busted: 's', carried: 's', end1: 's', end2: 's', start: 'r', heat: 'r', well: 'r', sullivan: 'r', dust: 'r', garcia: 'r', lorz1: 'r', lorz2: 'r', hicks1: 'r', fix: 'r', trippy: 'r', tay: 'r', chase: 'r', carv1: 'o', carv2: 'o', apples: 'o', nap: 'o' }[n]);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && SETOF(s.name) === SETOF(shots[i - 1].name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
