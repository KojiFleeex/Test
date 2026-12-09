// Short S04 — "The Concrete That Heals Itself" (Roman self-healing concrete, Seymour/Masic et al. 2023)
// Sets (sets.js): Pantheon rotunda, modern overpass, Roman building site, MIT-style lab, micro world inside the
// concrete, Roman harbour at sunset.
// EVERY time below is derived from timeline.json word times via word(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { svgForKey, setCastStyle } from '../../engine3d/cast.js';
setCastStyle('lowpoly');
import * as CA from '../../engine3d/charanim.js';
import * as P from '../../engine3d/props.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as TX from '../../engine3d/textures.js';
import { buildSets, BRG, SITE, HARB, MICRO, LAB } from './sets.js';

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
  roof: word('hook.a', 'roof'), collapsed: word('hook.a', 'collapsed'), ago: word('hook.a', 'ago'),
  pantheon: word('hook.b', 'pantheon'), nineteen: word('hook.b', 'nineteen'), andS: word('hook.b', 'and'), biggest: word('hook.b', 'biggest'), dome: word('hook.b', 'dome'),
  meanwhile: word('set.a', 'meanwhile'), modern: word('set.a', 'modern'), starts: word('set.a', 'starts'), crumbling: word('set.a', 'crumbling'), decades: word('set.a', 'decades'),
  so: word('set.b', 'so'), romans: word('set.b', 'romans'), know: word('set.b', 'know'), dont: word('set.b', 'don'),
  forY: word('clue.a', 'for'), scientists: word('clue.a', 'scientists'), stared: word('clue.a', 'stared'), strange: word('clue.a', 'strange'), tiny: word('clue.a', 'tiny'), lumps: word('clue.a', 'lumps'), scattered: word('clue.a', 'scattered'),
  everyone: word('clue.b', 'everyone'), sloppy: word('clue.b', 'sloppy'), mixing: word('clue.b', 'mixing'), lazy: word('clue.b', 'lazy'), right: word('clue.b', 'right'),
  then: word('lab.a', 'then'), team: word('lab.a', 'team'), mit: word('lab.a', 'mit'), looked: word('lab.a', 'looked'), closer: word('lab.a', 'closer'), lumps2: word('lab.a', 'lumps'), mistakes: word('lab.a', 'mistakes'), medicine: word('lab.a', 'medicine'), they: word('lab.a', 'they'),
  romansH: word('hot.a', 'the'), mixed: word('hot.a', 'mixed'), quicklime: word('hot.a', 'quicklime'), scorching: word('hot.a', 'scorching'), hot: word('hot.a', 'hot'), that: word('hot.a', 'that'), pockets: word('hot.a', 'pockets'), calcium: word('hot.a', 'calcium'), first: word('hot.a', 'first'), kits: word('hot.a', 'kits'),
  now: word('heal.a', 'now'), watch: word('heal.a', 'watch'), crack: word('heal.a', 'crack'), rainwater: word('heal.a', 'rainwater'), seeps: word('heal.a', 'seeps'), hits: word('heal.a', 'hits'), lump: word('heal.a', 'lump'), dissolves: word('heal.a', 'dissolves'),
  calcium2: word('heal.b', 'the'), flows: word('heal.b', 'flows'), turns: word('heal.b', 'turns'), stone: word('heal.b', 'stone'), the3: word('heal.b', 'the', 3), seals: word('heal.b', 'seals'), itself: word('heal.b', 'itself'),
  test: word('test.a', 'the'), cracked: word('test.a', 'cracked'), running: word('test.a', 'running'), two: word('test.a', 'two'), weeks: word('test.a', 'weeks'), later: word('test.a', 'later'), cracks: word('test.a', 'cracks'), closed: word('test.a', 'closed'), normal: word('test.a', 'normal'), still: word('test.a', 'still'), leaking: word('test.a', 'leaking'),
  sea0: word('sea.a', 'two'), pliny: word('sea.a', 'pliny'), wrote: word('sea.a', 'wrote'), harbour: word('sea.a', 'harbo'), grew: word('sea.a', 'grew'), stronger: word('sea.a', 'stronger'), day: word('sea.a', 'day'), sea: word('sea.a', 'sea'),
  he: word('end.a', 'he'), right2: word('end.a', 'right'), built: word('end.a', 'built'), stone2: word('end.a', 'stone'), patches: word('end.a', 'patches'), andE: word('end.a', 'and'), catching: word('end.a', 'catching'), up: word('end.a', 'up'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#D8C4A0', 30, 90);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 8, .6, .6, 1.5); scene.add(keyL); scene.add(keyL.target);

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX });
SETS.bindLights(sun, hemi);
scene.updateMatrixWorld(true);   // positions below are taken at module load
const { panthA: PA, brgA: BA, siteA: SA, labA: LA, microA: MA, harbA: HA } = SETS;
VFX.init(scene, cam);

// contact blobs
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .7, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [PA.tourist, PA.eng, BA.eng, SA.b1, SA.b2, LA.sci, HA.pliny];
for (const c of CARDS) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); b.rotation.x = -PI / 2; b.userData.noOutline = true; b.renderOrder = 1; b.scale.set(c.hgt * .5, c.hgt * .22, 1); b.position.y = .006; c.parent.add(b); c.blob = b; c.home = c.position.clone(); }
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// ================= grade per location (palette: gold -> cool -> clean blue -> sunny -> teal -> dusk -> gold) =================
const LOOK = {
  panth: { exposure: 1.02, contrast: 1.14, sat: 1.3, gain: 1.03, gamma: .97, lift: .04, vignette: .3, tint: [1.04, 1.0, .93] },
  brg: { exposure: 1.0, contrast: 1.12, sat: 1.28, gain: 1.02, gamma: .98, lift: .04, vignette: .24, tint: [.95, 1.0, 1.05] },
  site: { exposure: 1.02, contrast: 1.12, sat: 1.34, gain: 1.03, gamma: .98, lift: .04, vignette: .22, tint: [1.03, 1.0, .95] },
  lab: { exposure: 1.0, contrast: 1.13, sat: 1.3, gain: 1.02, gamma: .98, lift: .04, vignette: .24, tint: [.96, 1.0, 1.04] },
  micro: { exposure: 1.02, contrast: 1.16, sat: 1.32, gain: 1.02, gamma: .96, lift: .03, vignette: .32, tint: [.96, 1.0, 1.03] },
  harb: { exposure: 1.04, contrast: 1.14, sat: 1.36, gain: 1.03, gamma: .96, lift: .05, vignette: .3, tint: [1.05, .98, .96] },
};
const BASE = { exposure: 1 };
function setLook(name) { const L = LOOK[name]; BASE.exposure = L.exposure; renderer.toneMappingExposure = L.exposure; const u = grade.uniforms; u.contrast.value = L.contrast; u.sat.value = L.sat; u.gain.value = L.gain; u.gamma.value = L.gamma; u.lift.value = L.lift; u.vignette.value = L.vignette; u.tint.value.set(...L.tint); }
function use(set) { SETS.use(set); sun.castShadow = !(set === 'panth' || set === 'micro' || set === 'harb'); setLook(set); }

// ================= state =================
const lumpS0 = MA.lumps.map(l => l.scale.clone());
function reset(t, set) {
  use(set); SETS.update(t);
  for (const c of CARDS) { c.visible = false; c.position.copy(c.home); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.fixedYaw = null; }
  keyL.intensity = 0; bloom.strength = .4; bloom.threshold = .95; bloom.radius = .6;
  PA.pebble.position.set(0, -5, 0);
  BA.crack.reveal(0); BA.crack2.reveal(0); BA.chunk.position.copy(BA.chunkHome); BA.chunk.rotation.set(0, 0, 0); BA.chunk.visible = true;
  SA.lumps.forEach(l => l.position.set(0, -3, 0));
  LA.rings.forEach(r => r.scale.setScalar(.001)); LA.monCross.scale.setScalar(.001); LA.microT.repeat.set(1, 1); LA.microT.offset.set(0, 0);
  LA.pages.forEach(p => p && (p.rotation.x = 0));
  LA.samples.forEach(s => { s.drops.forEach(d => d.visible = false); s.pool.scale.set(1, 1, 1); s.water.visible = false; s.cr.visible = true; });
  MA.crack.reveal(0); MA.lumps.forEach((l, i) => { l.scale.copy(lumpS0[i]); l.visible = true; }); MA.drops.forEach(d => d.visible = false);
  MA.ions.forEach(s => s.scale.setScalar(.001)); MA.crystals.forEach(c => c.scale.setScalar(.001)); MA.kits.forEach(k => k.scale.setScalar(.001));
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
const PANTH_FX = { fog: { color: '#E8D2A8', density: .005, start: 10, max: .18 } };
const DAY_FX = { fog: { color: '#CFE0F0', density: .004, start: 25, max: .3, skyFog: 0 }, dof: { farK: .25, maxBlur: 8 } };
const SITE_FX = { fog: { color: '#E8DCC0', density: .004, start: 20, max: .3, skyFog: 0 }, dof: { farK: .25, maxBlur: 8 } };
const LAB_FX = { fog: { color: '#DDE8F0', density: .01, start: 6, max: .2 } };
const MICRO_FX = { fog: { enabled: false } };
const HARB_FX = { fog: { color: '#D8808A', density: .004, start: 25, max: .3, skyFog: 0 }, dof: { farK: .2, maxBlur: 8 } };

// ================= VFX (word-keyed) =================
const pebbleLand = K.ago + .25, pebbleP = V(-3.8, .08, -4.3);
VFX.impactBurst(pebbleLand, pebbleP.clone(), { scale: .25, sparks: 0, puffs: 5, puffColor: '#E8DCC0', flash: false, group: 'hook' });
VFX.emphasis(pebbleLand + .05, headOf(PA.tourist).add(V(.25, .35, 0)), 'exclaim', { size: .3, dur: .6, group: 'hook' });
const BCR = BA.crackBase.clone().add(V(...BRG));
VFX.impactBurst(K.crumbling + .35, BCR.clone(), { scale: .4, sparks: 0, puffs: 7, puffColor: '#D8D4CA', puffShade: '#9A968C', debris: 10, debrisColor: '#9A968C', flash: false, normal: V(0, 0, 1), group: 'brg2' });
VFX.impactBurst(K.crumbling + .95, W(BRG, 1.3, .1, 7.9), { scale: .35, sparks: 0, puffs: 6, puffColor: '#D8D4CA', flash: false, group: 'brg2' });
VFX.emphasis(K.crumbling + .4, W(BRG, 3.1, 2.05, 9.8), 'shock', { size: .5, dur: .55, group: 'brg2' });
VFX.emphasis(K.know, W(BRG, 3.1, 1.95, 9.8).add(V(.3, .25, 0)), 'question', { size: .32, dur: 1.2, group: 'brg3' });
VFX.emphasis(K.lazy + .05, headOf(SA.b2).add(V(.3, .3, 0)), 'sweat', { size: .18, dur: .9, group: 'site2' });
VFX.emphasis(K.medicine + .05, headOf(LA.sci).add(V(.25, .3, 0)), 'exclaim', { size: .3, dur: .7, group: 'lab4' });
VFX.steamPuffs(K.romansH - .2, K.that + .2, SA.pitP.clone().add(V(0, .05, 0)), { mode: 'head', width: 1.6, size: .35, period: .18, life: 1.1, group: 'site3' });
VFX.cartoonSmoke(K.scorching, SA.pitP.clone().add(V(0, .1, 0)), { n: 14, dur: .5, size: .4, grow: 2.2, rise: 1.4, spread: .7, group: 'site3' });
VFX.impactBurst(K.quicklime + .25, SA.pitP.clone().add(V(-.3, .05, .3)), { scale: .5, sparks: 16, sparkColor: '#FFE6A0', puffs: 4, puffColor: '#FFFFFF', flash: false, group: 'site3' });
const MK = MA.key.getWorldPosition(V(0, 0, 0));
const crackTop = MA.crack.pointAt(0).add(V(...MICRO));
VFX.impactBurst(K.crack, crackTop.clone(), { scale: .6, sparks: 20, sparkColor: '#FFFFFF', puffs: 5, puffColor: '#D8D4CA', debris: 8, debrisColor: '#8A867C', flash: true, normal: V(0, 0, 1), group: 'micro2' });
VFX.splash(K.hits + .05, MK.clone().add(V(0, .3, .2)), { scale: .35, group: 'micro3' });
VFX.impactBurst(K.seals + .1, MA.crack.pointAt(.5).add(V(...MICRO)).add(V(0, 0, .2)), { scale: .7, sparks: 30, sparkColor: '#BFF6FF', puffs: 0, flash: true, normal: V(0, 0, 1), group: 'micro5' });
VFX.impactBurst(K.closed, LA.samples[0].top().add(V(0, -.1, .1)), { scale: .25, sparks: 18, sparkColor: '#BFF6FF', puffs: 0, flash: true, normal: V(0, 0, 1), group: 'lab6' });
VFX.emphasis(K.leaking + .1, LA.samples[1].top().add(V(.15, .15, .1)), 'sweat', { size: .14, dur: .9, group: 'lab7' });
VFX.splash(K.stronger, HA.splashP.clone(), { scale: 1.3, group: 'harb2' }); VFX.splash(K.day, HA.splashP.clone().add(V(-.2, 0, -3)), { scale: 1.5, group: 'harb2' });
VFX.splash(K.wrote + .2, HA.splashP.clone().add(V(0, 0, -6)), { scale: 1.1, group: 'harb1' });
VFX.impactBurst(K.stronger + .25, HA.splashP.clone().add(V(-.5, .3, 0)), { scale: .6, sparks: 22, sparkColor: '#FFE6A0', puffs: 0, flash: false, normal: V(1, .5, 0), group: 'harb2' });
VFX.ambient('motes', new THREE.Box3(V(-7, .5, -8), V(-2, 12, -3)), { n: 160, color: '#FFE8B8', group: 'hook' });
for (const g of ['panth2', 'panth3', 'end1', 'end2']) VFX.ambient('motes', new THREE.Box3(V(-7, .5, -8), V(-2, 12, -3)), { n: 160, color: '#FFE8B8', group: g });
VFX.ambient('motes', new THREE.Box3(W(MICRO, -4, 0, -.5), W(MICRO, 4, 5, 3)), { n: 90, color: '#BFEFFF', group: 'micro1' });
for (const g of ['micro2', 'micro3', 'micro4', 'micro5']) VFX.ambient('motes', new THREE.Box3(W(MICRO, -4, 0, -.5), W(MICRO, 4, 5, 3)), { n: 90, color: '#BFEFFF', group: g });

// ======================================================================================
// SHOTS
// ======================================================================================
const TOUR = PA.tourist, ENGP = PA.eng, ENG = BA.eng, B1 = SA.b1, B2 = SA.b2, SCI = LA.sci, PLI = HA.pliny;
function pebble(t) { const t0 = K.collapsed + .2; if (t < t0) return; const d = Math.min(t - t0, pebbleLand - t0); const y = 11.5 * (1 - (d / (pebbleLand - t0)) ** 2); PA.pebble.position.set(pebbleP.x, Math.max(.1, y), pebbleP.z); PA.pebble.rotation.set(t * 5, t * 3, 0); }
const panthLight = (t, k = 1) => { PA.sunSpot.intensity = 3.5 * k; PA.beam.material.opacity = .085 * k * (1 + .06 * Math.sin(t * 1.3)); };

// 1) HOOK "This roof should have collapsed centuries ago.": worm's-eye up into the coffered dome + oculus, slow spin;
//    a pebble drops, we tilt down to the startled tourist standing in the sunbeam.
{
  const A = R.state([-1.2, 1.1, 2.4], [-.4, 27, -1.2], 66);
  const B = R.state([-1.0, 1.2, 2.0], [.6, 27, -.4], 64);
  const C = fc(V(-4.3, 0, -5.0), 1.66, { size: 'ms', yaw: .55, x: .5, fov: 46, eyeY: .34 });
  const rig = R.chain([{ at: 0, rig: R.flyTo(A, B, { dur: 2.0, ease: R.ease.inOutSine, drift: .02 }) }, { at: K.ago - .25, rig: R.flyTo(B, C, { dur: .75, ease: R.ease.inOutSine, drift: .02 }) }]);
  shot(0, (T, t) => {
    reset(t, 'panth'); panthLight(t); pebble(t);
    act(TOUR, t, { expr: t < pebbleLand ? 'happy' : 'shocked', pose: t < pebbleLand ? 'idle' : 'cheeks', gaze: 'U', hop: { t0: pebbleLand, h: .08 } });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [pebbleLand], { amp: .01 })); post(t, 'hook');
    return { focus: T < K.ago ? 26 : headOf(TOUR), fx: PANTH_FX };
  }, { cut: true, name: 'hook' });
}
// 2) "The Pantheon in Rome. Nineteen hundred years old,": wide from the doorway — the tiny tourist in the light column.
{
  const t0 = K.pantheon - .2;
  const A = R.state([-.4, 1.3, 2.4], [-4.3, 3.2, -5.2], 56);
  const B = R.state([-1.2, 1.5, 1.3], [-4.5, 3.6, -5.2], 54);
  const rig = R.flyTo(A, B, { dur: K.andS - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'panth'); panthLight(t);
    act(TOUR, t, { expr: 'happy', pose: t > K.nineteen ? 'wave' : 'cheeks', gaze: 'U' });
    runCam(rig, T); post(t, 'panth2');
    return { focus: headOf(TOUR), fx: PANTH_FX };
  }, { name: 'panth2', fx: 'interiorWarm' });
}
// 3) "...and still the biggest unreinforced concrete dome on Earth.": MCU tourist in awe, crane up the dome.
{
  const t0 = K.andS - .15;
  const A = fc(V(-4.3, 0, -5.0), 1.66, { size: 'mcu', yaw: .35, x: .5, fov: 44, eyeY: .33 });
  const B = R.state([-2.2, 2.6, -1.2], [-1.2, 24, -5.5], 64);
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.06, dur: 1.2, ease: R.ease.inOutSine }) }, { at: K.biggest - t0 - .1, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.06, dur: 1.2, ease: R.ease.inOutSine })(K.biggest - t0 - .1), B, { dur: K.meanwhile - K.biggest, ease: R.ease.inOutSine, drift: .02 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'panth'); panthLight(t, 1.1);
    act(TOUR, t, { expr: t < K.biggest ? 'happy' : 'shocked', pose: t < K.biggest ? 'idle' : 'cheeks', gaze: 'U', hop: { t0: K.biggest, h: .05 } });
    runCam(rig, T); post(t, 'panth3');
    return { focus: T < K.biggest - t0 ? headOf(TOUR) : 20, fx: PANTH_FX };
  }, { name: 'panth3', fx: 'interiorWarm' });
}
// 4) "Meanwhile, our modern concrete": wide motorway overpass, traffic.
{
  const t0 = K.meanwhile - .15;
  const A = R.state([BRG[0] + 11, 1.7, BRG[2] + 24], [BRG[0] - 1, 4.5, BRG[2] + 3], 52);
  const B = R.state([BRG[0] + 8.5, 1.9, BRG[2] + 20], [BRG[0] + .4, 4.2, BRG[2] + 5], 50);
  const rig = R.flyTo(A, B, { dur: K.starts - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'brg');
    act(ENG, t, { expr: 'neutral', pose: 'hips', gaze: 'L' });
    runCam(rig, T); post(t, 'brg1');
    return { focus: W(BRG, 1, 3, 7.5), fx: DAY_FX };
  }, { name: 'brg1', fx: 'exteriorDay' });
}
// 5) "starts crumbling after a few decades.": CU pier, the crack races up, a chunk breaks off, rust rebar shows.
{
  const t0 = K.starts - .15;
  const A = R.frameAt(W(BRG, 1.2, 3.0, 7.46), { size: 4.6, frac: .95, fov: 46, yaw: .3, dy: .1, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.12, dur: K.so - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'brg');
    const k = easeOut(clamp((t - K.crumbling + .05) / .7)); BA.crack.reveal(k, 1 + .6 * k); BA.crack2.reveal(easeOut(clamp((t - K.crumbling - .3) / .5)));
    const d = t - (K.crumbling + .35); if (d > 0) { const y = BA.chunkHome.y - 4.9 * d * d; BA.chunk.position.set(BA.chunkHome.x + .3 * d, Math.max(.16, y), BA.chunkHome.z + .5 * d); BA.chunk.rotation.set(d * 3, 0, d * 2); }
    act(ENG, t, { expr: t < K.crumbling + .4 ? 'worried' : 'shocked', pose: t < K.crumbling + .4 ? 'idle' : 'cheeks', hop: { t0: K.crumbling + .4, h: .09 } });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.crumbling + .35, K.crumbling + .95]));
    post(t, 'brg2');
    return { focus: W(BRG, 1.2, 3, 7.5), fx: DAY_FX };
  }, { name: 'brg2', fx: 'exteriorDay', travelBack: 0 });
}
// 6) "So what on Earth did the Romans know that we don't?": MCU engineer, scratches head, question mark.
{
  const t0 = K.so - .15;
  const A = fc(W(BRG, 3.1, 0, 9.8), 1.74, { size: 'mcu', yaw: .5, x: .5, fov: 44, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: K.forY - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'brg'); BA.crack.reveal(1, 1.6); BA.crack2.reveal(1); BA.chunk.visible = false;
    act(ENG, t, { expr: t < K.romans ? 'worried' : t < K.dont ? 'neutral' : 'smug', pose: t < K.romans ? 'think' : 'shrug', talk: null, gaze: t > K.know ? 'U' : '' });
    runCam(rig, T); post(t, 'brg3');
    return { focus: headOf(ENG), fx: DAY_FX };
  }, { name: 'brg3', fx: 'exteriorDay' });
}
// 7) "For years, scientists stared at one strange clue:": lab wide, scientist bends to the microscope.
{
  const t0 = K.forY - .15;
  const A = R.frameAt(W(LAB, -.7, 1.25, -1.5), { size: 2.6, frac: .95, fov: 48, yaw: .6, dy: .15, screen: [.5, .46] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.14, dur: K.tiny - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'lab');
    act(SCI, t, { expr: t < K.stared ? 'neutral' : t < K.strange ? 'think' : 'worried', pose: t < K.stared ? 'idle' : 'think', lean: t > K.stared ? 10 : 0, gaze: 'D' });
    runCam(rig, T); post(t, 'lab1');
    return { focus: headOf(SCI), fx: LAB_FX };
  }, { name: 'lab1', fx: 'interiorWarm' });
}
// 8) "...tiny white lumps scattered all through the old concrete.": CU monitor, yellow rings pop around the lumps.
const scrC = LA.screenC();
{
  const t0 = K.tiny - .15;
  const A = R.frameAt(scrC, { size: 1.05, frac: .95, fov: 42, yaw: .15, dy: .05, screen: [.5, .48] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.14, dur: K.everyone - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'lab');
    LA.rings.forEach((r, i) => { const k = clamp((t - K.lumps - i * .14) / .18); r.scale.setScalar(.001 + (k < 1 ? easeOut(k) * 1.3 : 1 + .06 * Math.sin(t * 8 + i))); });
    runCam(rig, T); post(t, 'lab2');
    return { focus: scrC, fx: LAB_FX };
  }, { name: 'lab2', fx: 'interiorWarm' });
}
// 9) "Everyone assumed it was just sloppy mixing.": Roman site, the builder flings lime lumps in carelessly.
const lumpArc = (t, i, tA) => { const d = t - tA; if (d < 0 || d > .9) return null; const a = W(SITE, -2.2, .5, -.4), b = W(SITE, -1.2 + (i - 3) * .5, 2.9, -3.4); return a.clone().lerp(b, d / .9).add(V(0, 1.6 * Math.sin(PI * d / .9), 0)); };
{
  const t0 = K.everyone - .15;
  const A = R.frameAt(W(SITE, -1.1, 1.0, .3), { size: 3.0, frac: .95, fov: 48, yaw: .25, dy: .1, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.1, dur: K.lazy - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'site');
    SA.lumps.forEach((l, i) => { const p = lumpArc(t, i, K.sloppy - .1 + i * .16); if (p) { l.position.copy(p).sub(V(...SITE)); l.rotation.set(t * 6, t * 4, 0); } });
    const sw = Math.floor((t - t0) * 3.2) % 2; B1.position.set(-.3, 0, .5); B2.position.set(-1.9, 0, .1);
    act(B1, t, { expr: 'happy', pose: sw ? 'swing_up' : 'swing_down', talk: null });
    act(B2, t, { expr: 'sleepy', pose: 'idle', lean: -6 });
    runCam(rig, T); post(t, 'site1');
    return { focus: headOf(B1), fx: SITE_FX };
  }, { name: 'site1', fx: 'exteriorDay' });
}
// 10) "Lazy Romans, right?": hard cut MCU on the dozing builder leaning on his shovel; he cracks one eye open.
{
  const t0 = K.lazy - .12;
  const A = fc(W(SITE, -1.5, 0, .6), 1.66, { size: 'mcu', yaw: -.35, x: .5, fov: 42, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.1, dur: K.then - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'site');
    act(B2, t, { expr: t < K.right ? 'sleepy' : 'smug', pose: t < K.right ? 'idle' : 'shrug', lean: -10, gaze: t > K.right ? 'R' : '' });
    runCam(rig, T); VFX.applyCam(cam, VFX.zoomPunch(t, K.right, { amount: .05, hold: .3, release: .4 }));
    post(t, 'site2');
    return { focus: headOf(B2), fx: SITE_FX };
  }, { cut: true, name: 'site2', fx: 'exteriorDay' });
}
// 11) "Then, in twenty twenty-three, a team at MIT looked closer.": MCU scientist, she leans into the microscope.
{
  const t0 = K.then - .15;
  const A = fc(W(LAB, -1.05, 0, -1.05), 1.66, { size: 'mcu', yaw: 1.0, x: .45, fov: 44, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.08, dur: K.lumps2 - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'lab');
    act(SCI, t, { expr: t < K.looked ? 'happy' : 'think', pose: t < K.looked ? 'gesture' : 'pinch', lean: t > K.looked ? 5 : 0, talk: t < K.looked ? TALK : null, gaze: t > K.looked ? 'L' : '' });
    keyOn(headOf(SCI), { from: V(.6, .6, .9), k: 2.5, color: '#E8F2FF' });
    runCam(rig, T); post(t, 'lab3');
    return { focus: headOf(SCI), fx: LAB_FX };
  }, { name: 'lab3', fx: 'interiorWarm' });
}
// 12) "The lumps weren't mistakes. They were medicine.": the screen zooms into one lump; a first-aid cross pops on
//     "medicine"; quick glide to the scientist's delighted face.
{
  const t0 = K.lumps2 - .15;
  const A = R.frameAt(scrC, { size: .9, frac: .95, fov: 42, yaw: -.1, dy: .05, screen: [.5, .48] });
  const B = fc(W(LAB, -1.05, 0, -1.05), 1.66, { size: 'mcu', yaw: .45, x: .5, fov: 44, eyeY: .33 });
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 42, scale: 1.08, dur: 1.4, ease: R.ease.inOutSine }) }, { at: K.they - t0 - .35, rig: R.flyTo(A, B, { dur: .55, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'lab');
    const z = easeOut(clamp((t - t0) / 1.2)), rep = 1 - .72 * z, [u, v] = LA.lumpUV[1]; LA.microT.repeat.set(rep, rep); LA.microT.offset.set(u * (1 - rep), (1 - v) * (1 - rep));
    const c = clamp((t - K.medicine + .05) / .2); LA.monCross.scale.setScalar(.001 + (c < 1 ? easeOut(c) * 1.2 : 1));
    act(SCI, t, { expr: t < K.medicine ? 'shocked' : 'laugh', pose: t < K.medicine ? 'cheeks' : 'raise', hop: { t0: K.medicine, h: .07 }, gaze: '' });
    keyOn(headOf(SCI), { from: V(.6, .6, .9), k: 2.5, color: '#E8F2FF' });
    runCam(rig, T); post(t, 'lab4');
    return { focus: T < K.they - t0 ? scrC : headOf(SCI), fx: LAB_FX };
  }, { name: 'lab4', fx: 'interiorWarm', travelBack: 0 });
}
// 13) "The Romans mixed in quicklime while it was scorching hot.": the builder tips quicklime into the pit; steam erupts.
{
  const t0 = K.romansH - .15;
  const A = R.frameAt(W(SITE, 1.1, .9, .4), { size: 3.0, frac: .95, fov: 48, yaw: .7, dy: .3, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.12, dur: K.that - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'site');
    const h = easeOut(clamp((t - K.scorching) / .3)); SA.slurryM.emissiveIntensity = .35 + .9 * h;
    act(B1, t, { expr: t < K.scorching ? 'happy' : 'shocked', pose: t < K.quicklime ? 'carry' : t < K.scorching ? 'hold_out' : 'cheeks', hop: { t0: K.scorching, h: .1 }, lean: t > K.scorching ? -10 : 0 });
    act(B2, t, { expr: t < K.scorching + .1 ? 'sleepy' : 'shocked', pose: t < K.scorching + .1 ? 'idle' : 'cheeks', hop: { t0: K.scorching + .1, h: .08 } });
    keyOn(SA.pitP, { from: V(0, 1.2, .8), k: 2 + 4 * h, color: '#FFE2B0' });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.scorching]));
    post(t, 'site3');
    return { focus: headOf(B1), fx: SITE_FX };
  }, { name: 'site3', fx: 'exteriorDay' });
}
// 14) "That left little pockets of calcium, like tiny first-aid kits.": inside the block; lumps glow, first-aid icons pop.
const kitPop = (t, t0) => MA.kits.forEach((k, i) => { const c = clamp((t - t0 - i * .07) / .18); k.scale.setScalar(.001 + (c < 1 ? easeOut(c) * 1.1 : .9 + .04 * Math.sin(t * 6 + i))); });
{
  const t0 = K.that - .15;
  const A = R.state([MICRO[0] + 1.5, 2.0, MICRO[2] + 8.5], [MICRO[0], 2.3, MICRO[2]], 46);
  const B = R.state([MICRO[0] - .6, 2.4, MICRO[2] + 7.0], [MICRO[0], 2.3, MICRO[2]], 46);
  const rig = R.flyTo(A, B, { dur: K.now - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'micro');
    const g = clamp((t - K.pockets) / .4); MA.lumps.forEach((l, i) => l.scale.copy(lumpS0[i]).multiplyScalar(1 + .12 * g * Math.max(0, Math.sin((t - K.pockets) * 6 - i))));
    if (t > K.first - .05) kitPop(t, K.first - .05);
    bloom.strength = .5; bloom.threshold = .9;
    runCam(rig, T); post(t, 'micro1');
    return { focus: MK, fx: MICRO_FX };
  }, { name: 'micro1', fx: 'off' });
}
// 15) "Now watch closely. A crack forms.": push in; the crack shoots down from the top edge.
{
  const t0 = K.now - .15;
  const A = R.state([MICRO[0] - .4, 2.8, MICRO[2] + 6.0], [MICRO[0] + .1, 2.8, MICRO[2]], 46);
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.12, dur: K.rainwater - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'micro');
    MA.crack.reveal(easeOut(clamp((t - K.crack) / .35)), 1);
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.crack]), VFX.zoomPunch(t, K.crack, { amount: .05, hold: .25, release: .4 }));
    flashExp(t, [K.crack], .1); post(t, 'micro2');
    return { focus: MA.crack.pointAt(.3).add(V(...MICRO)), fx: MICRO_FX };
  }, { name: 'micro2', fx: 'off' });
}
// 16) "Rainwater seeps in. It hits a lump, and dissolves it.": drops fall from the cartoon cloud and run down the crack.
const dropAt = (t, i, tA) => { const d = t - tA - i * .14; if (d < 0) return null; const top = MA.crack.pointAt(0); if (d < .35) return top.clone().add(V(0, 1.6 * (1 - d / .35), .12)); const u = Math.min(MA.crackU, (d - .35) * .55); return MA.crack.pointAt(u).add(V(0, 0, .12)); };
{
  const t0 = K.rainwater - .15;
  const A = R.state([MICRO[0] + .8, 4.2, MICRO[2] + 5.0], [MICRO[0] - .1, 3.6, MICRO[2]], 46);
  const B = R.state([MICRO[0] + 1.4, 2.4, MICRO[2] + 4.0], [MICRO[0] + .45, 1.9, MICRO[2]], 44);
  const rig = R.flyTo(A, B, { dur: K.calcium2 - t0 + .2, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'micro'); MA.crack.reveal(1, 1.15);
    MA.drops.forEach((d, i) => { const p = dropAt(t, i, K.rainwater - .05); if (p) { d.visible = true; d.position.copy(p); } });
    const s = 1 - .75 * easeIn(clamp((t - K.dissolves) / .5)); MA.key.scale.copy(lumpS0[0]).multiplyScalar(s);
    runCam(rig, T); post(t, 'micro3');
    return { focus: T < 1.2 ? MA.crack.pointAt(.1).add(V(...MICRO)) : MK, fx: MICRO_FX };
  }, { name: 'micro3', fx: 'off' });
}
// 17) "The calcium flows into the crack and turns back into stone.": glowing calcium streams along; crystals grow.
{
  const t0 = K.calcium2 - .15;
  const A = R.state([MICRO[0] + 1.8, 2.2, MICRO[2] + 4.4], [MICRO[0] + .3, 2.4, MICRO[2]], 46);
  const B = R.state([MICRO[0] - 1.2, 2.8, MICRO[2] + 4.8], [MICRO[0] + .1, 2.7, MICRO[2]], 48);
  const rig = R.flyTo(A, B, { dur: K.the3 - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'micro'); MA.crack.reveal(1, 1.15); MA.key.scale.copy(lumpS0[0]).multiplyScalar(.25);
    MA.ions.forEach((s, i) => { if (t < K.flows - .2) return; const u = (((t - K.flows) * .35 + i / MA.ions.length) % 1 + 1) % 1; const p = MA.crack.pointAt(MA.crackU * (1 - u)).add(V(0, 0, .08)); s.position.copy(p); s.scale.setScalar(.22 + .06 * Math.sin(t * 9 + i)); s.material.opacity = .9; });
    MA.crystals.forEach(c => { const k = clamp((t - K.turns - (1 - c.userData.u) * .5) / .35); c.scale.setScalar(.001 + easeOut(k)); });
    bloom.strength = .6; bloom.threshold = .85;
    runCam(rig, T); post(t, 'micro4');
    return { focus: MA.crack.pointAt(.4).add(V(...MICRO)), fx: MICRO_FX };
  }, { name: 'micro4', fx: 'off' });
}
// 18) "The crack seals itself.": the crack closes, sparkle; the lump is a little smaller.
{
  const t0 = K.the3 - .15;
  const A = R.state([MICRO[0] + .3, 2.6, MICRO[2] + 7.2], [MICRO[0] + .2, 2.6, MICRO[2]], 46);
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.08, dur: K.test - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'micro'); MA.key.scale.copy(lumpS0[0]).multiplyScalar(.6);
    const c = easeInOut(clamp((t - K.seals + .15) / .35)); MA.crack.reveal(1, 1.15 * (1 - c) + .001);
    MA.crystals.forEach(x => x.scale.setScalar(.001 + (1 - c * .6)));
    bloom.strength = .6; bloom.threshold = .85;
    runCam(rig, T); post(t, 'micro5');
    return { focus: MA.crack.pointAt(.4).add(V(...MICRO)), fx: MICRO_FX };
  }, { cut: true, name: 'micro5', fx: 'off' });
}
function easeInOut(x) { return x * x * (3 - 2 * x); }
// 19) "The team put it to the test: cracked samples, running water.": the two samples under running taps.
const tapRun = (t, s, leak) => { s.water.visible = true; s.drops.forEach((d, i) => { if (!leak) return; const u = ((t * 1.6 + i / 3) % 1); d.visible = true; d.position.set(.13, .1 - u * .05, .1); }); s.pool.scale.set(1, 1, 1); };
{
  const t0 = K.test - .15;
  const A = R.frameAt(W(LAB, 1.65, 1.3, -1.85), { size: 1.6, frac: .95, fov: 46, yaw: -.35, dy: .1, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.12, dur: K.two - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'lab');
    if (t > K.running - .1) LA.samples.forEach(s => tapRun(t, s, true));
    SCI.position.set(2.7, 0, -1.25);
    act(SCI, t, { expr: t < K.cracked ? 'happy' : 'smug', pose: t < K.cracked ? 'gesture' : 'point', talk: TALK, gaze: 'L' });
    runCam(rig, T); post(t, 'lab5');
    return { focus: W(LAB, 1.65, 1.2, -1.85), fx: LAB_FX };
  }, { name: 'lab5', fx: 'interiorWarm' });
}
// 20) "Two weeks later, the cracks had closed.": the calendar flips 1 -> 14, glide down onto sample A: dry, sealed.
{
  const t0 = K.two - .15;
  const calC = LA.calC();
  const A = R.frameAt(calC, { size: .9, frac: .95, fov: 44, yaw: .1, dy: .05, screen: [.5, .45] });
  const B = R.frameAt(W(LAB, 1.35, 1.2, -1.85), { size: .7, frac: .95, fov: 44, yaw: -.2, dy: .15, screen: [.5, .5] });
  const rig = R.chain([{ at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.05, dur: 1, ease: R.ease.inOutSine }) }, { at: K.cracks - t0 - .3, rig: R.flyTo(A, B, { dur: .55, ease: R.ease.inOutSine, drift: .03 }) }]);
  shot(t0, (T, t) => {
    reset(t, 'lab');
    for (let d = 1; d < 14; d++) { const k = clamp((t - K.two - (d - 1) * .055) / .12); LA.pages[d].rotation.x = -k * 2.9; }
    LA.samples[0].water.visible = true; LA.samples[0].cr.visible = t < K.closed;
    tapRun(t, LA.samples[1], true);
    runCam(rig, T); post(t, 'lab6');
    return { focus: T < K.cracks - t0 ? calC : W(LAB, 1.35, 1.2, -1.85), fx: LAB_FX };
  }, { name: 'lab6', fx: 'interiorWarm', travelBack: 0 });
}
// 21) "Normal concrete? Still leaking.": hard cut, CU sample B dribbling into its tray; the scientist pulls a face.
{
  const t0 = K.normal - .15;
  const A = R.frameAt(W(LAB, 2.05, 1.25, -1.85), { size: 1.0, frac: .95, fov: 44, yaw: -.55, dy: .1, screen: [.45, .55] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.1, dur: K.sea0 - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'lab');
    for (let d = 1; d < 14; d++) LA.pages[d].rotation.x = -2.9;
    LA.samples[0].water.visible = true; LA.samples[0].cr.visible = false;
    tapRun(t, LA.samples[1], true); LA.samples[1].pool.scale.set(1.4 + .3 * clamp((t - K.normal) / 1.2), 1, 1.4 + .3 * clamp((t - K.normal) / 1.2));
    SCI.position.set(2.55, 0, -1.2);
    act(SCI, t, { expr: t < K.still ? 'neutral' : 'smug', pose: t < K.still ? 'hips' : 'shrug', gaze: 'L' });
    runCam(rig, T); post(t, 'lab7');
    return { focus: W(LAB, 2.0, 1.2, -1.85), fx: LAB_FX };
  }, { cut: true, name: 'lab7', fx: 'interiorWarm' });
}
// 22) "Two thousand years ago, Pliny wrote that harbour concrete": sunset harbour, Pliny writing, waves on the mole.
{
  const t0 = K.sea0 - .15;
  const A = fc(W(HARB, .4, 0, 1.4), 1.72, { size: 'ms', yaw: .3, x: .4, fov: 48, eyeY: .32 });
  const B = fc(W(HARB, .4, 0, 1.4), 1.72, { size: 'mcu', yaw: .15, x: .4, fov: 46, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 48, scale: 1.12, dur: K.grew - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'harb');
    act(PLI, t, { expr: t < K.wrote ? 'neutral' : 'happy', pose: t < K.wrote ? 'think' : 'pinch', talk: null, gaze: 'D' });
    keyOn(headOf(PLI), { from: V(1.2, .8, .8), k: 3, color: '#FFB070' });
    runCam(rig, T); post(t, 'harb1');
    return { focus: headOf(PLI), fx: HARB_FX };
  }, { name: 'harb1', fx: 'exteriorDay' });
}
// 23) "...grew stronger every day in the sea.": waves crash against the mole, it shrugs them off with a golden glint.
{
  const t0 = K.grew - .15;
  const A = R.state([HARB[0] + 2.2, 1.0, HARB[2] - 4.0], [HARB[0] - 2.2, .6, HARB[2] - 11], 50);
  const B = R.state([HARB[0] + 2.6, 1.3, HARB[2] - 5.5], [HARB[0] - 2.6, .8, HARB[2] - 13], 48);
  const rig = R.flyTo(A, B, { dur: K.he - t0 + .3, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'harb');
    PLI.position.set(-3.2, .2, -8.5);
    act(PLI, t, { expr: 'happy', pose: t < K.stronger ? 'gesture2' : 'point', gaze: 'L', hop: { t0: K.stronger + .1, h: .05 } });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.stronger, K.day], { amp: .008 }));
    post(t, 'harb2');
    return { focus: HA.splashP, fx: HARB_FX };
  }, { cut: true, name: 'harb2', fx: 'exteriorDay' });
}
// 24) "He was right. The Romans built stone that quietly patches itself,": back in the Pantheon; the engineer from the
//     bridge stands in the sunbeam beside the tourist, looking up, delighted.
{
  const t0 = K.he - .15;
  const A = R.frameAt(V(-4.8, 1.0, -4.8), { size: 2.6, frac: .95, fov: 46, yaw: .5, dy: .1, screen: [.5, .52] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.14, dur: K.andE - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t, 'panth'); panthLight(t, 1.15);
    act(ENGP, t, { expr: t < K.built ? 'smug' : 'happy', pose: t < K.built ? 'hips' : 'point', gaze: 'U', talk: null, hop: { t0: K.patches, h: .05 } });
    act(TOUR, t, { expr: 'happy', pose: t < K.right2 ? 'idle' : 'cheeks', gaze: 'U' });
    runCam(rig, T); post(t, 'end1');
    return { focus: headOf(ENGP), fx: PANTH_FX };
  }, { name: 'end1', fx: 'interiorWarm' });
}
// 25) "...and we're still catching up.": rise straight up the sunbeam toward the oculus and the blue sky.
{
  const t0 = K.andE - .15;
  const A = R.state([-3.6, 2.0, -2.4], [-1.2, 26, -1.0], 62);
  const B = R.state([-.6, 21, -1.2], [0, 40, 0], 58);
  const rig = R.flyTo(A, B, { dur: DUR - t0 + .2, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t, 'panth'); panthLight(t, 1.2); PA.beam.material.opacity *= 1 - clamp((t - K.andE) / .4);
    act(ENGP, t, { expr: 'happy', pose: 'wave', gaze: 'U' }); act(TOUR, t, { expr: 'happy', pose: 'wave', gaze: 'U' });
    runCam(rig, T); post(t, 'end2');
    return { focus: 24, fx: PANTH_FX };
  }, { name: 'end2', fx: 'interiorWarm' });
}

shots.sort((a, b) => a.start - b.start);
// continuous camera: same-set boundaries travel (length scaled to shot length), dissolves on location change.
const SETOF = n => ({ hook: 'p', panth2: 'p', panth3: 'p', end1: 'p', end2: 'p', brg1: 'b', brg2: 'b', brg3: 'b', lab1: 'l', lab2: 'l', lab3: 'l', lab4: 'l', lab5: 'l', lab6: 'l', lab7: 'l', site1: 's', site2: 's', site3: 's', micro1: 'm', micro2: 'm', micro3: 'm', micro4: 'm', micro5: 'm', harb1: 'h', harb2: 'h' }[n]);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && SETOF(s.name) === SETOF(shots[i - 1].name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
