// Short S03 — "The Day the Sun Sent a Telegram" (Carrington Event, 1-2 Sep 1859)
// Sets (sets.js): Boston telegraph office (night), Carrington's observatory (day), tropical coast + Rocky Mountain camp
// under the aurora, space (Sun / CME / Earth's field), bicycle-dynamo insert.
// EVERY time below is derived from timeline.json word times via word(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { svgForKey, setCastStyle } from '../../engine3d/cast.js';
setCastStyle('lowpoly');
import * as CA from '../../engine3d/charanim.js';
import * as P from '../../engine3d/props.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as TX from '../../engine3d/textures.js';
import { buildSets, OBS, COAST, CAMP, SPACE, DYN } from './sets.js';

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
const PRE = .2;

const K = {
  telegram: word('hook.a', 'telegram'),
  on: word('flare.a', 'on'), carrington: word('flare.a', 'carrington'), sketching: word('flare.a', 'sketching'), when: word('flare.a', 'when'), two: word('flare.a', 'two'), flashes: word('flare.a', 'flashes'), burst: word('flare.a', 'burst'),
  five: word('flare.b', 'five'), gone: word('flare.b', 'gone'), first: word('flare.b', 'first'), recorded: word('flare.b', 'recorded'),
  seventeen: word('sky.a', 'seventeen'), caught: word('sky.a', 'caught'), red: word('sky.a', 'red'), cuba: word('sky.a', 'cuba'),
  inR: word('sky.b', 'in'), woke: word('sky.b', 'woke'), saw: word('sky.b', 'saw'), started: word('sky.b', 'started'), breakfast: word('sky.b', 'breakfast'),
  then: word('wires.a', 'then'), crazy: word('wires.a', 'crazy'), wires: word('wires.a', 'wires'), sparked: word('wires.a', 'sparked'), operators: word('wires.a', 'operators'), shocks: word('wires.a', 'shocks'), paper: word('wires.a', 'paper'), fire: word('wires.a', 'fire'),
  andB: word('boston.a', 'and'), strange: word('boston.a', 'strange'), they: word('boston.a', 'they'), unplugged: word('boston.a', 'unplugged'), chatting: word('boston.a', 'chatting'), two2: word('boston.a', 'two'), powered: word('boston.a', 'powered'), sky: word('boston.a', 'sky'), alone: word('boston.a', 'alone'),
  heres: word('how.a', 'here'), thrown: word('how.a', 'thrown'), cloud: word('how.a', 'cloud'), earth: word('how.a', 'earth'),
  shook: word('how.b', 'shook'), shaking: word('how.b', 'shaking'), pushes: word('how.b', 'pushes'), wire: word('how.b', 'wire'), just: word('how.b', 'just'), dynamo: word('how.b', 'dynamo'), bicycle: word('how.b', 'bicycle'),
  inE: word('end.a', 'in'), burn: word('end.a', 'burn'), today: word('end.a', 'today'), hit: word('end.a', 'hit'), grids: word('end.a', 'grids'), satellites: word('end.a', 'satellites'),
  so: word('end.b', 'so'), telegram2: word('end.b', 'telegram'), big: word('end.b', 'big'), hope: word('end.b', 'hope'), again: word('end.b', 'again'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#141A2E', 16, 60);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 8, .6, .6, 1.5); scene.add(keyL); scene.add(keyL.target);
const auroraL = new THREE.PointLight('#4CFF9A', 0, 9, 1.2); scene.add(auroraL);    // green spill from the window/sky

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX });
SETS.bindLights(sun, hemi);
scene.updateMatrixWorld(true);   // positions below are taken at module load
const { officeA: OA, obsA, coastA, campA, spaceA, dynA } = SETS;
VFX.init(scene, cam);

// contact blobs
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .7, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [OA.op, OA.op2, obsA.car, coastA.p1, coastA.p2, campA.m1, campA.m2];
for (const c of CARDS) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); b.rotation.x = -PI / 2; b.userData.noOutline = true; b.renderOrder = 1; b.scale.set(c.hgt * .5, c.hgt * .22, 1); b.position.y = .006; c.parent.add(b); c.blob = b; c.home = c.position.clone(); }
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// ================= grade per location =================
const LOOK = {
  office: { exposure: 1.05, contrast: 1.14, sat: 1.28, gain: 1.03, gamma: .95, lift: .05, vignette: .3, tint: [.96, 1.0, 1.04] },
  obs: { exposure: 1.0, contrast: 1.12, sat: 1.3, gain: 1.02, gamma: .98, lift: .04, vignette: .24, tint: [1.02, 1.0, .96] },
  night: { exposure: 1.08, contrast: 1.16, sat: 1.35, gain: 1.04, gamma: .94, lift: .05, vignette: .3, tint: [.94, 1.0, 1.06] },
  space: { exposure: 1.0, contrast: 1.15, sat: 1.3, gain: 1.0, gamma: 1.0, lift: .02, vignette: .32, tint: [1, 1, 1] },
  dyn: { exposure: 1.0, contrast: 1.1, sat: 1.25, gain: 1.02, gamma: 1.0, lift: .04, vignette: .22, tint: [1, 1, 1] },
};
const BASE = { exposure: 1 };
function setLook(name) { const L = LOOK[name]; BASE.exposure = L.exposure; renderer.toneMappingExposure = L.exposure; const u = grade.uniforms; u.contrast.value = L.contrast; u.sat.value = L.sat; u.gain.value = L.gain; u.gamma.value = L.gamma; u.lift.value = L.lift; u.vignette.value = L.vignette; u.tint.value.set(...L.tint); }
function use(set, look) { SETS.use(set); sun.castShadow = !(set === 'coast' || set === 'space'); setLook(look || ({ coast: 'night', camp: 'night' }[set] || set)); }

// ================= state =================
function reset(t, set) {
  use(set); SETS.update(t);
  for (const c of CARDS) { c.visible = false; c.position.copy(c.home); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.fixedYaw = null; }
  keyL.intensity = 0; auroraL.intensity = 0; bloom.strength = .4; bloom.threshold = .95; bloom.radius = .6;
  // office props back home
  OA.key.rotation.z = 0; OA.sounderArm.rotation.z = 0; OA.leadEnd.position.copy(OA.leadHome); OA.burnt.material.opacity = 0; OA.tape.visible = true;
  for (const b of obsA.beads) b.scale.set(.001, .001, 1);
  spaceA.cme.visible = false; spaceA.sats.forEach(x => x.visible = false); spaceA.field.scale.set(1, 1, 1); spaceA.earthM.emissiveIntensity = 0;
  for (const e of campA.eggs) e.scale.setScalar(.001); for (const p of campA.pulses) p.visible = false;
  for (const a of [...coastA.aur, ...campA.aur]) a.material.uniforms.alpha.value = a.userData.a0 ?? (a.userData.a0 = a.material.uniforms.alpha.value);
  if (typeof tapeFlame !== 'undefined') { tapeFlame.userData.h = .001; tapeFlame.visible = false; if (tapeFlame.userData.glow) tapeFlame.userData.glow.visible = false; }
  dynA.lens.material.color.setScalar(0); dynA.lampSpr.material.opacity = 0; dynA.lampL.intensity = 0;
}
const act = (c, t, spec) => { c.visible = true; return CA.act(c, t, { role: c.role, ...spec }); };
function post(t, group) {
  cam.updateMatrixWorld();
  for (const c of CARDS) {
    if (!c.visible) { c.blob.visible = false; continue; }
    const w = c.getWorldPosition(V(0, 0, 0));
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
    c.blob.visible = true; c.blob.position.set(c.position.x, .006, c.position.z); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  VFX.update(t, group);
}
function runCam(rig, T, ...layers) { R.run(cam, rig, T, R.handheld(T + 3.1), ...layers); if (core.camHook) core.camHook(cam); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, travel: o.travel ?? null, travelBack: o.travelBack, travelArc: o.travelArc, fx: o.fx || 'interiorWarm', name: o.name || '' }); }
const flashExp = (t, hits, peak = .3) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak })); renderer.toneMappingExposure = BASE.exposure * (1 + 2 * f); };
const headOf = c => { const w = c.getWorldPosition(V(0, 0, 0)); return V(w.x, w.y + c.hgt * .76, w.z); };
const W = (set, x, y, z) => V(set[0] + x, set[1] + y, set[2] + z);
function keyOn(p, { from = V(.6, 1.0, .9), k = 5, color = '#FFF1D6' } = {}) { keyL.color.set(color); keyL.intensity = k; keyL.position.copy(p).add(from); keyL.target.position.copy(p); keyL.target.updateMatrixWorld(); }
// telegraph key + sounder chatter (Morse-like on/off pattern, deterministic)
const morse = (t, rate = 1) => { const f = Math.floor(t * 9 * rate); return hash(f * 1.7) < .55 ? 1 : 0; };
function chatter(t, amt = 1, rate = 1) { const m = morse(t, rate) * amt; OA.key.rotation.z = -.09 * m; OA.sounderArm.rotation.z = .12 * m; return m; }
function officeLights(t, k = 1) { auroraL.position.set(1.0, 2.0, -1.2); auroraL.color.setHSL(.38 + .05 * Math.sin(t * .7), 1, .55); auroraL.intensity = 3 * k * (1 + .2 * Math.sin(t * 1.9)); }
const OFFICE_FX = { fog: { color: '#1A2036', density: .02, start: 6, max: .25 } };
const NIGHT_FX = { fog: { color: '#1A2450', density: .004, start: 30, max: .3, skyFog: 0 }, dof: { farK: .2, maxBlur: 8 } };

// ================= VFX (word-keyed) =================
const keyP = OA.keyPos();
VFX.impactBurst(.35, keyP.clone(), { scale: .15, sparks: 14, sparkColor: '#BFEFFF', puffs: 0, flash: false, group: 'hook' });
VFX.impactBurst(1.4, keyP.clone(), { scale: .15, sparks: 12, sparkColor: '#BFEFFF', puffs: 0, flash: false, group: 'hook' });
VFX.impactBurst(K.telegram, keyP.clone(), { scale: .2, sparks: 22, sparkColor: '#CFF6FF', puffs: 0, flash: true, group: 'hook' });
VFX.emphasis(K.telegram + .05, V(-.15, 1.75, -.95), 'exclaim', { size: .25, dur: .6, group: 'hook' });
const scrC = obsA.screenC();
VFX.impactBurst(K.flashes, scrC.clone().add(V(.05, 0, .02)), { scale: .2, sparks: 18, sparkColor: '#FFFFFF', puffs: 0, flash: true, normal: V(0, 0, 1), group: 'obs2' });
VFX.emphasis(K.burst + .05, W(OBS, .45, 1.95, .78), 'shock', { size: .5, dur: .5, group: 'obs2' });
VFX.emphasis(K.recorded, W(OBS, .45, 1.95, .78), 'exclaim', { size: .28, dur: .7, group: 'obs3' });
VFX.emphasis(K.woke + .05, W(CAMP, .9, 1.95, .9), 'shock', { size: .5, dur: .5, group: 'camp1' });
VFX.emphasis(K.crazy, V(1.35, 1.8, -.95), 'shock', { size: .5, dur: .5, group: 'wires1' });
for (const [i, d] of [[1, 0], [2, .12], [3, .22], [4, .3]]) VFX.impactBurst(K.sparked + d, OA.wirePts[i].clone().add(V(0, 0, .05)), { scale: .22, sparks: 24, sparkColor: '#9FEAFF', puffs: 2, puffColor: '#DDE6F4', flash: true, normal: V(0, 0, 1), group: 'wires2' });
VFX.emphasis(K.shocks, V(1.35, 1.8, -.95), 'shock', { size: .6, dur: .55, group: 'wires2' });
const tapeP = OA.tapePos();
VFX.cartoonSmoke(K.fire, tapeP.clone().add(V(0, .05, 0)), { n: 8, dur: 1.2, size: .08, grow: 1.6, rise: .25, group: 'wires3' });
VFX.impactBurst(K.unplugged + .1, V(.85 - .38, .83, -1.9 + .0), { scale: .12, sparks: 14, sparkColor: '#FFE08A', puffs: 0, flash: false, group: 'boston2' });
VFX.emphasis(K.chatting, V(-.15, 1.75, -.95), 'question', { size: .26, dur: .7, group: 'boston2' });
VFX.cartoonSmoke(K.inE - .2, tapeP.clone().add(V(0, .03, 0)), { n: 6, dur: 2.0, size: .06, grow: 1.5, rise: .3, group: 'endA' });
VFX.emphasis(K.burn, V(-.15, 1.78, -.95), 'sweat', { size: .16, dur: .9, group: 'endA' });
VFX.emphasis(K.again + .05, V(-.15, 1.75, -.95), 'sweat', { size: .16, dur: .9, group: 'endC' });
VFX.impactBurst(K.again, keyP.clone(), { scale: .18, sparks: 18, sparkColor: '#CFF6FF', puffs: 0, flash: true, group: 'endC' });
VFX.ambient('motes', new THREE.Box3(V(OBS[0] - 1.5, .5, OBS[2] - 3), V(OBS[0] + 1.5, 4, OBS[2] + 1)), { n: 140, color: '#FFE8B8', group: 'obs1' });
VFX.ambient('embers', new THREE.Box3(V(CAMP[0] - .2, .2, CAMP[2] - .1), V(CAMP[0] + .8, 2.5, CAMP[2] + .3)), { n: 40, group: 'camp1' });
VFX.ambient('embers', new THREE.Box3(V(CAMP[0] - .2, .2, CAMP[2] - .1), V(CAMP[0] + .8, 2.5, CAMP[2] + .3)), { n: 40, group: 'camp2' });

// ======================================================================================
// SHOTS
// ======================================================================================
const OP = OA.op, OP2 = OA.op2, CAR = obsA.car, M1 = campA.m1, M2 = campA.m2;

// 1) HOOK "In 1859, the Sun sent a telegram.": CU the key clattering by itself, sparks; pull back -> operator gapes, aurora in the window.
{
  const A = R.frameAt(keyP, { size: .55, frac: .9, fov: 42, yaw: .35, dy: .2, screen: [.5, .62] });
  const B = R.frameAt(V(.3, 1.35, -1.6), { size: 2.0, frac: .95, fov: 46, yaw: -.25, dy: .15, screen: [.5, .45] });
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.06, dur: 1.2, ease: R.ease.inOutSine }) },
    { at: 1.15, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.06, dur: 1.2, ease: R.ease.inOutSine })(1.15), B, { dur: 1.5, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.2);
    chatter(t, 1, 1.3);
    act(OP, t, { expr: t < 1.1 ? 'neutral' : 'shocked', pose: t < 1.1 ? 'idle' : 'cheeks', gaze: 'D', hop: { t0: 1.15, h: .06 } });
    act(OP2, t, { expr: 'worried', pose: 'idle', gaze: 'L' });
    runCam(rig, T); post(t, 'hook');
    return { focus: T < 1.4 ? keyP : headOf(OP), fx: OFFICE_FX };
  }, { cut: true, name: 'hook' });
}
// 2) Observatory: crane down the sunbeam from the roof hatch onto Carrington sketching at the projection board.
{
  const t0 = K.on - .25;
  const A = R.state([OBS[0] + .2, 3.3, OBS[2] + 2.6], [OBS[0], 2.6, OBS[2] - 2.4], 50);
  const B = R.frameAt(W(OBS, .15, 1.35, .6), { size: 1.05, frac: .95, fov: 46, yaw: .55, dy: .15, screen: [.5, .45] });
  const rig = R.flyTo(A, B, { dur: K.when - t0 + .2, ease: R.ease.inOutSine, drift: .03 });
  shot(t0, (T, t) => {
    reset(t, 'obs');
    act(CAR, t, { expr: t > K.sketching ? 'happy' : 'neutral', pose: t > K.carrington ? 'think' : 'idle', gaze: t > K.sketching ? 'L' : '', talk: null });
    keyOn(W(OBS, .3, 1.4, .7), { from: V(-.6, 1.6, 1.2), k: 3 });
    runCam(rig, T); post(t, 'obs1');
    return { focus: headOf(CAR), fx: { fog: { color: '#E9D9B6', density: .01, start: 6, max: .2 } } };
  }, { cut: true, name: 'obs1', fx: 'interiorWarm' });
}
// 3) "two blinding white flashes burst out": CU board, the beads swell into white HDR flares; Carrington jolts.
{
  const t0 = K.when - .05;
  const A = R.frameAt(scrC, { size: .9, frac: .9, fov: 44, yaw: -.45, dy: .05, screen: [.45, .42] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.22, dur: K.five - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'obs');
    const k = easeOut(clamp((t - K.flashes + .1) / .25));
    obsA.beads.forEach((b, i) => { const s = k * (1 + .15 * Math.sin(t * 30 + i)); b.scale.set(s, s, 1); });
    bloom.strength = .4 + .9 * k; bloom.threshold = .8;
    act(CAR, t, { expr: t > K.flashes ? 'shocked' : 'happy', pose: t > K.flashes ? 'cheeks' : 'think', gaze: 'L', hop: { t0: K.burst, h: .07 } });
    runCam(rig, T); VFX.applyCam(cam, VFX.zoomPunch(t, K.burst, { amount: .07, hold: .25, release: .4 }));
    flashExp(t, [K.burst], .18); post(t, 'obs2');
    return { focus: scrC };
  }, { name: 'obs2', travelBack: 0, travelArc: 0 });
}
// 4) "Five minutes later, they were gone. ... the first solar flare ever recorded.": he checks his watch, then holds up the sketch.
{
  const t0 = K.five - .15;
  const A = fc(W(OBS, .45, 0, .78), CAR.hgt, { size: 'mcu', yaw: 2.2, x: .45, fov: 44, eyeY: .32 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.14, dur: K.heres - t0, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'obs');
    const k = 1 - easeIn(clamp((t - t0) / (K.gone - t0)));
    obsA.beads.forEach(b => b.scale.set(k + .001, k + .001, 1));
    act(CAR, t, { expr: t < K.gone ? 'worried' : t < K.first ? 'neutral' : 'happy', pose: t < K.gone ? 'hold' : t < K.first ? 'think' : 'hold_out', gaze: t < K.gone ? 'D' : '', hop: { t0: K.recorded, h: .05 } });
    runCam(rig, T); post(t, 'obs3');
    return { focus: headOf(CAR) };
  }, { name: 'obs3', travelBack: 0 });
}
// 5) "Seventeen hours later, the night sky caught fire.": tropical coast; tilt up from the sea as the aurora ignites.
const auroraIgnite = (t, arr) => { const k = easeOut(clamp((t - K.seventeen) / (K.caught - K.seventeen + .5))); arr.forEach(a => a.material.uniforms.alpha.value = a.userData.a0 * (.08 + .92 * k)); return k; };
{
  const t0 = K.seventeen - .3;
  const A = R.state([COAST[0] + 1, 1.2, COAST[2] + 14], [COAST[0] - 2, 1.4, COAST[2] - 20], 52);
  const B = R.state([COAST[0] + 1, 1.6, COAST[2] + 13], [COAST[0] - 4, 14, COAST[2] - 30], 60);
  const rig = R.flyTo(A, B, { dur: K.red - t0, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'coast'); auroraIgnite(t, coastA.aur);
    act(coastA.p1, t, { expr: t > K.caught ? 'shocked' : 'neutral', pose: t > K.caught ? 'cheeks' : 'idle', gaze: 'U', hop: { t0: K.caught + .1, h: .05 } });
    act(coastA.p2, t, { expr: t > K.caught + .15 ? 'happy' : 'neutral', pose: t > K.caught + .15 ? 'point' : 'idle', gaze: 'U' });
    runCam(rig, T); post(t, 'coast1');
    return { focus: 40, fx: NIGHT_FX };
  }, { fx: 'night', name: 'coast1' });
}
// 6) "Red and green auroras glowed as far south as Cuba.": glide along the palms to the fort and lighthouse.
{
  const t0 = K.red - .2;
  const A = R.state([COAST[0] + 5, 2.2, COAST[2] + 9], [COAST[0] - 4, 6, COAST[2] - 20], 54);
  const B = R.state([COAST[0] - 2, 1.4, COAST[2] + 6], [COAST[0] - 14, 6.5, COAST[2] - 26], 48);
  const rig = R.flyTo(A, B, { dur: K.inR - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'coast');
    coastA.light.material.color.setScalar(2 + 1.5 * Math.max(0, Math.sin(t * 2.4)));
    act(coastA.p1, t, { expr: 'happy', pose: 'cheeks', gaze: 'U' });
    act(coastA.p2, t, { expr: 'happy', pose: 'point', gaze: 'U' });
    runCam(rig, T); post(t, 'coast2');
    return { focus: 30, fx: NIGHT_FX };
  }, { fx: 'night', name: 'coast2' });
}
// 7) "In the Rocky Mountains, gold miners woke up in the middle of the night, saw the glow,": wide peaks -> push to camp.
{
  const t0 = K.inR - .15;
  const A = R.state([CAMP[0] + 6, 4.5, CAMP[2] + 10], [CAMP[0] - 3, 6, CAMP[2] - 30], 56);
  const B = fc(V(CAMP[0] + .9, 0, CAMP[2] + .9), 1.72, { size: 'ms', yaw: .35, x: .55, fov: 46, eyeY: .34, height: 'low' });
  const rig = R.chain([{ at: 0, rig: R.flyTo(A, B, { dur: K.woke - t0 + .1, ease: R.ease.inOutSine, drift: .03 }) },
    { at: K.saw - t0, rig: R.flyTo(B, R.state(B.pos.map((v, i) => v + [0, -.15, .3][i]), [CAMP[0] - 1, 4.5, CAMP[2] - 12], 50), { dur: .9, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'camp');
    act(M1, t, { expr: t < K.woke ? 'sleepy' : t < K.saw ? 'shocked' : 'happy', pose: t < K.woke ? 'idle' : t < K.saw ? 'cheeks' : 'point', gaze: t > K.saw ? 'U' : '', hop: { t0: K.woke, h: .09 }, blink: t > K.woke });
    act(M2, t, { expr: t < K.saw + .2 ? 'sleepy' : 'shocked', pose: 'idle', gaze: t > K.saw + .2 ? 'U' : '' });
    keyOn(W(CAMP, .6, 1.2, .8), { from: V(-.4, .5, .3), k: 2.5, color: '#FF9A40' });
    runCam(rig, T); post(t, 'camp1');
    return { focus: headOf(M1), fx: NIGHT_FX };
  }, { fx: 'night', name: 'camp1' });
}
// 8) "...and started making breakfast.": low CU on the pan; eggs pop in, the miner beams with his coffee.
{
  const t0 = K.started - .15;
  const panP = W(CAMP, .85, .14, .55);
  const A = R.frameAt(panP, { size: .9, frac: .9, fov: 44, yaw: .2, dy: .45, screen: [.5, .62] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: K.then - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'camp');
    campA.eggs.forEach((e, i) => { const k = clamp((t - K.breakfast - i * .12) / .2); e.scale.setScalar(.001 + (k < 1 ? easeOut(k) * 1.15 : 1)); });
    act(M1, t, { expr: 'happy', pose: t > K.breakfast ? 'hold_out' : 'hold', gaze: 'D' });
    act(M2, t, { expr: 'sleepy', pose: 'idle' });
    keyOn(panP, { from: V(-.3, .5, .2), k: 2.5, color: '#FF9A40' });
    runCam(rig, T); post(t, 'camp2');
    return { focus: panP, fx: NIGHT_FX };
  }, { fx: 'night', name: 'camp2' });
}
// 9) "Then the telegraphs went crazy.": office, everything chatters; push across the desk.
{
  const t0 = K.then - .15;
  const A = R.frameAt(V(.2, 1.1, -1.7), { size: 1.6, frac: .95, fov: 48, yaw: .3, dy: .25, screen: [.5, .45] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.12, dur: K.wires - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.3);
    chatter(t, 1, t > K.crazy ? 2.2 : 1.2);
    act(OP, t, { expr: 'worried', pose: 'cheeks', gaze: 'D', shake: { t0: K.crazy, amp: .008 } });
    act(OP2, t, { expr: t > K.crazy ? 'shocked' : 'worried', pose: t > K.crazy ? 'cheeks' : 'idle', hop: { t0: K.crazy, h: .06 } });
    runCam(rig, T, R.dutch(t, .07, K.crazy, .4)); VFX.applyCam(cam, VFX.screenShake(t, [K.crazy]));
    post(t, 'wires1');
    return { focus: V(.3, 1.2, -1.5), fx: OFFICE_FX };
  }, { fx: 'interiorWarm', name: 'wires1' });
}
// 10) "Wires sparked. Operators got shocks.": tilt up the wall along the sparking wire, then down to the jolted operator.
{
  const t0 = K.wires - .1;
  const A = R.state([.9, 1.6, .4], [.5, 2.6, -2.5], 50);
  const B = fc(V(1.35, 0, -.95), 1.66, { size: 'mcu', yaw: -.3, x: .5, fov: 46, eyeY: .36 });
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 50, scale: 1.05, dur: 1.2, ease: R.ease.inOutSine }) },
    { at: K.operators - t0 - .25, rig: R.flyTo(A, B, { dur: .5, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.3); chatter(t, 1, 2);
    act(OP2, t, { expr: t > K.shocks ? 'shocked' : 'worried', pose: t > K.shocks ? 'cheeks' : 'idle', hop: { t0: K.shocks, h: .1 }, shake: { t0: K.shocks, t1: K.shocks + .6, amp: .02, hz: 18 } });
    act(OP, t, { expr: 'worried', pose: 'idle' });
    keyOn(V(1.35, 1.3, -.95), { from: V(.3, .4, .9), k: 3, color: '#BFEFFF' });
    keyL.intensity *= t > K.shocks && t < K.shocks + .5 ? 1 + 3 * (hash(Math.floor(t * 20)) > .5) : 1;
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.sparked, K.shocks]));
    flashExp(t, [K.sparked, K.shocks], .12); post(t, 'wires2');
    return { focus: T < K.operators - t0 ? V(.6, 2.7, -2.5) : headOf(OP2), fx: OFFICE_FX };
  }, { fx: 'interiorWarm', name: 'wires2' });
}
// 11) "Paper tape caught fire.": CU the register; the tape tip catches fire.
const tapeFlame = P.addFlame(OA.reg, .78, .06, .08, .001, { glow: .8 }); const tapeFlameMax = .07;
{
  const t0 = K.paper - .15;
  const A = R.frameAt(tapeP, { size: .5, frac: .9, fov: 42, yaw: .5, dy: .12, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.15, dur: K.andB - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.1); chatter(t, 1, 2);
    const k = easeOut(clamp((t - K.fire + .1) / .3)); tapeFlame.userData.h = .001 + tapeFlameMax * k; tapeFlame.visible = k > .01; tapeFlame.userData.glow && (tapeFlame.userData.glow.visible = k > .01);
    keyOn(tapeP, { from: V(.3, .4, .5), k: 2 + 6 * k, color: '#FFB050' });
    runCam(rig, T); post(t, 'wires3');
    return { focus: tapeP, fx: OFFICE_FX };
  }, { fx: 'interiorWarm', name: 'wires3' });
}
// 12) "And in Boston, operators tried something strange.": MCU the Boston operator, sly idea, finger up.
{
  const t0 = K.andB - .15;
  const A = fc(V(-.15, 0, -.95), 1.7, { size: 'mcu', yaw: .35, x: .48, fov: 44, eyeY: .34 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: K.they - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.0); chatter(t, .6, 1.5);
    act(OP, t, { expr: t > K.strange - .3 ? 'smug' : 'neutral', pose: t > K.strange - .3 ? 'point' : 'think', talk: TALK, gaze: t > K.strange ? 'R' : '' });
    act(OP2, t, { expr: 'worried', pose: 'idle', gaze: 'L' });
    runCam(rig, T); post(t, 'boston1');
    return { focus: headOf(OP), fx: OFFICE_FX };
  }, { fx: 'interiorWarm', name: 'boston1' });
}
// 13) "They unplugged their batteries, and kept chatting with Portland, Maine,": CU the jars, the lead is pulled; glide to the key — it keeps working.
{
  const t0 = K.they - .1;
  const batP = V(.85, .95, -1.95);
  const A = R.frameAt(batP, { size: .6, frac: .9, fov: 42, yaw: -.25, dy: .25, screen: [.5, .5] });
  const B = R.frameAt(keyP, { size: .55, frac: .9, fov: 44, yaw: 1.15, dy: .2, screen: [.5, .55] });
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.06, dur: 1.3, ease: R.ease.inOutSine }) },
    { at: K.chatting - t0 - .35, rig: R.flyTo(A, B, { dur: .7, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.2);
    const u = easeOut(clamp((t - K.unplugged) / .3)); OA.leadEnd.position.copy(OA.leadHome).add(V(-.12 * u, .22 * u, .12 * u)); OA.updateLead();
    chatter(t, t > K.chatting - .3 ? 1 : .4, 1.4);
    act(OP, t, { expr: t > K.chatting ? 'laugh' : 'smug', pose: 'idle' });
    runCam(rig, T); post(t, 'boston2');
    return { focus: T < K.chatting - t0 - .2 ? batP : keyP, fx: OFFICE_FX };
  }, { fx: 'interiorWarm', name: 'boston2' });
}
// 14) "...for two hours, powered by the sky alone.": wide, the operator leans back tapping happily; tilt up to the aurora window.
{
  const t0 = K.two2 - .3;
  const A = R.frameAt(V(.2, 1.2, -1.4), { size: 2.2, frac: .95, fov: 48, yaw: -.35, dy: .1, screen: [.5, .5] });
  const B = R.state([.7, 1.4, .6], [1.25, 2.2, -2.8], 46);
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.05, dur: 1.4, ease: R.ease.inOutSine }) },
    { at: K.powered - t0 - .1, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.05, dur: 1.4, ease: R.ease.inOutSine })(K.powered - t0 - .1), B, { dur: 1.1, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, 1.6);
    OA.leadEnd.position.copy(OA.leadHome).add(V(-.12, .22, .12)); OA.updateLead();
    chatter(t, 1, 1);
    act(OP, t, { expr: 'happy', pose: 'hips', lean: -8, talk: TALK });
    act(OP2, t, { expr: t > K.sky ? 'shocked' : 'happy', pose: t > K.sky ? 'point' : 'idle', gaze: 'U' });
    runCam(rig, T); post(t, 'boston3');
    return { focus: T < K.powered - t0 ? headOf(OP) : 3.4, fx: OFFICE_FX };
  }, { cut: true, fx: 'interiorWarm', name: 'boston3' });
}
// 15) "Here's how. The Sun had thrown a giant cloud of charged gas at Earth.": space wide; the CME launches and flies to Earth.
const sunP = spaceA.sun.getWorldPosition(V(0, 0, 0)), earthP = spaceA.earth.getWorldPosition(V(0, 0, 0));
const cmeAt = t => { const u = clamp((t - K.thrown) / (K.shook - K.thrown + .05)); return { u, p: sunP.clone().lerp(earthP, easeIn(u * .9 + .1 * u * u)).add(V(0, 0, 0)) }; };
function cmeUpdate(t) { const c = cmeAt(t); spaceA.cme.visible = t > K.thrown - .05 && c.u < 1; spaceA.cme.position.copy(c.p); spaceA.cme.scale.setScalar(.4 + 1.2 * c.u); spaceA.cme.rotation.x = t * .5; return c; }
{
  const t0 = K.heres - .2;
  const A = R.state([SPACE[0] + 30, 6, SPACE[2] + 60], [SPACE[0] + 8, 15, SPACE[2] - 30], 60);
  const B = R.state([SPACE[0] + 30, 3, SPACE[2] + 34], [SPACE[0] + 18, 5, SPACE[2] - 6], 54);
  const rig = R.flyTo(A, B, { dur: K.shook - t0, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'space'); cmeUpdate(t);
    bloom.strength = .7; bloom.threshold = .9;
    runCam(rig, T); post(t, 'space1');
    return { focus: 40, fx: { fog: { enabled: false } } };
  }, { fx: 'off', name: 'space1' });
}
// 16) "It shook Earth's magnetic field, and a shaking magnet": close on Earth; the cloud hits, field lines wobble.
{
  const t0 = K.shook - .25;
  const A = R.state([SPACE[0] + 14, 2.5, SPACE[2] + 17], [SPACE[0] + 22, 0, SPACE[2]], 48);
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.12, dur: K.pushes - t0 + .4, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'space'); cmeUpdate(t);
    const d = t - K.shook, w = d > 0 ? Math.exp(-d * 1.2) * Math.sin(d * 14) : 0;
    spaceA.field.scale.set(1 - .12 * w - .1 * clamp(d * 3) , 1 + .08 * w, 1 - .05 * w);
    bloom.strength = .7 + .6 * Math.max(0, w); bloom.threshold = .9;
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.shook]));
    post(t, 'space2');
    return { focus: earthP, fx: { fog: { enabled: false } } };
  }, { fx: 'off', name: 'space2' });
}
// 17) "...pushes electricity through any long wire,": the telegraph line under the aurora; current pulses race along it.
{
  const t0 = K.pushes - .25;
  const wp = campA.wire;
  const A = R.state([CAMP[0] + 2, 3.5, CAMP[2] + 7], [CAMP[0] + 14, 5, CAMP[2] - 8], 56);
  const B = R.state([CAMP[0] + 8, 4.5, CAMP[2] + 3], [CAMP[0] + 30, 5, CAMP[2] - 26], 50);
  const rig = R.flyTo(A, B, { dur: K.dynamo - t0 + .2, ease: R.ease.inOutSine, drift: .03 });
  shot(t0, (T, t) => {
    reset(t, 'camp');
    const L = wp.length;
    campA.pulses.forEach((p, i) => { const u = (((t - K.pushes) * .55 + i / campA.pulses.length) % 1 + 1) % 1; if (t < K.pushes - .1) return; const f = u * (L - 1), j = Math.floor(f); p.visible = true; p.position.copy(wp[j]).lerp(wp[Math.min(L - 1, j + 1)], f - j).add(V(0, 0, 0)); p.scale.setScalar(1.1 + .3 * Math.sin(t * 20 + i)); });
    act(M1, t, { expr: 'shocked', pose: 'point', gaze: 'U' }); act(M2, t, { expr: 'happy', pose: 'cheeks', gaze: 'U' });
    runCam(rig, T); post(t, 'line');
    return { focus: 14, fx: NIGHT_FX };
  }, { fx: 'night', name: 'line' });
}
// 18) "...just like the dynamo on a bicycle.": the wheel spins, the dynamo whirs, the lamp lights up.
{
  const t0 = K.dynamo - .25;
  const c = V(DYN[0], .5, DYN[2]);
  const A = R.frameAt(c, { size: .85, frac: .85, fov: 40, yaw: 1.25, dy: .08, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 40, scale: 1.12, dur: K.inE - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'dyn');
    const sp = clamp((t - t0) / .5); dynA.spin.rotation.z = -(t - t0) * 9 * sp; dynA.roller.rotation.y = (t - t0) * 60;
    const k = easeOut(clamp((t - K.bicycle + .25) / .2)); dynA.lens.material.color.setRGB(3 * k, 2.6 * k, 1.8 * k); dynA.lampSpr.material.opacity = .9 * k; dynA.lampL.intensity = 4 * k;
    bloom.strength = .5 + .4 * k; bloom.threshold = .9;
    runCam(rig, T); post(t, 'dyn');
    return { focus: c, fx: { fog: { enabled: false } } };
  }, { cut: true, fx: 'interiorWarm', name: 'dyn' });
}
// 19) "In 1859, the worst it could do was burn some paper.": CU the charred, smoking tape; the operator dabs his brow.
{
  const t0 = K.inE - .15;
  const A = R.frameAt(tapeP, { size: .7, frac: .9, fov: 42, yaw: .2, dy: .2, screen: [.5, .58] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.1, dur: K.today - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, .9);
    OA.burnt.material.opacity = 1;
    act(OP, t, { expr: 'worried', pose: 'idle', gaze: 'D' });
    runCam(rig, T); post(t, 'endA');
    return { focus: tapeP, fx: OFFICE_FX };
  }, { cut: true, fx: 'interiorWarm', name: 'endA' });
}
// 20) "Today, it would hit power grids and satellites.": Earth's night side; the city lights stutter out, satellites spark.
{
  const t0 = K.today - .15;
  const A = R.state([SPACE[0] + 30, 2, SPACE[2] + 7], [SPACE[0] + 22, 0, SPACE[2]], 44);
  const B = R.state([SPACE[0] + 29, 3, SPACE[2] + 4], [SPACE[0] + 22, .5, SPACE[2]], 46);
  const rig = R.flyTo(A, B, { dur: K.so - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  spaceA.sats.forEach((s, i) => { const a = i * 2.1 + .5; s.position.set(SPACE[0] + 22 + Math.cos(a) * 4.6, -.8 + i * .9, SPACE[2] + Math.sin(a) * 4.6 + 1.5); });
  spaceA.sats.forEach((s, i) => VFX.impactBurst(K.satellites + i * .12, s.position.clone(), { scale: .5, sparks: 16, sparkColor: '#BFEFFF', puffs: 0, flash: true, group: 'endB' }));
  shot(t0, (T, t) => {
    reset(t, 'space'); spaceA.sats.forEach(x => x.visible = true);
    const off = t > K.hit ? (hash(Math.floor(t * 14)) < .5 ? .2 : 1) * Math.max(0, 1 - (t - K.hit) / 1.2) : 1;
    spaceA.earthM.emissiveIntensity = 1.6 * off;
    spaceA.earth.rotation.y = -.4 + t * .03;
    spaceA.sats.forEach((s, i) => { s.rotation.set(t * .3 + i, t * .2, t > K.satellites + i * .12 ? (t - K.satellites) * 3 : 0); });
    runCam(rig, T); post(t, 'endB');
    return { focus: earthP, fx: { fog: { enabled: false } } };
  }, { fx: 'off', name: 'endB' });
}
// 21) "So far, the Sun has only sent one telegram that big. Let's hope it doesn't write again.": the key; one last click.
{
  const t0 = K.so - .2;
  const A = R.frameAt(V(-.05, 1.25, -1.5), { size: 1.4, frac: .95, fov: 46, yaw: .15, dy: .1, screen: [.5, .45] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.25, dur: DUR - t0 + .2, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'office'); officeLights(t, .8);
    OA.burnt.material.opacity = 1;
    const click = t > K.again - .03 && t < K.again + .12 ? 1 : 0; OA.key.rotation.z = -.09 * click; OA.sounderArm.rotation.z = .12 * click;
    act(OP, t, { expr: t < K.hope ? 'neutral' : t < K.again ? 'worried' : 'shocked', pose: t < K.again ? 'idle' : 'cheeks', gaze: 'D', hop: { t0: K.again, h: .07 } });
    act(OP2, t, { expr: t < K.again ? 'smug' : 'shocked', pose: 'idle', gaze: 'L' });
    runCam(rig, T); VFX.applyCam(cam, VFX.zoomPunch(t, K.again, { amount: .05, hold: .3, release: .5 }));
    post(t, 'endC');
    return { focus: headOf(OP), fx: OFFICE_FX };
  }, { fx: 'interiorWarm', name: 'endC' });
}

shots.sort((a, b) => a.start - b.start);
// continuous camera: same-set boundaries travel (length scaled to shot length), dissolves on location change.
const SETOF = n => ({ hook: 'o', wires1: 'o', wires2: 'o', wires3: 'o', boston1: 'o', boston2: 'o', boston3: 'o', endA: 'o', endC: 'o', obs1: 'b', obs2: 'b', obs3: 'b', coast1: 'c', coast2: 'c', camp1: 'm', camp2: 'm', line: 'm', space1: 's', space2: 's', endB: 's', dyn: 'd' }[n]);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && SETOF(s.name) === SETOF(shots[i - 1].name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
