// Short S09 — "The War Australia Lost to Birds" (Great Emu War, Western Australia, Nov–Dec 1932)
// FIRST episode with REAL 3D low-poly characters (engine3d/char3d.js): jointed rigs, eased pose keys, geometric faces.
// EVERY time below is derived from timeline.json word times via word(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { makeChar3D } from '../../engine3d/char3d.js';
import * as CA from '../../engine3d/charanim.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as DR from '../../engine3d/director.js';
import * as TX from '../../engine3d/textures.js';
import { inkText, inkLine } from '../../engine3d/military.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildSets, FARM, DAM, PADDOCK, CAMP, PAPER } from './sets.js';

const { THREE, scene, cam, bloom, renderer, clamp, lerp, ease, V } = core;
const PI = Math.PI, TAU = PI * 2;

// ================= timeline =================
export const TL = window.TL;
export const OUTLINE = { thickness: 3.2, minAlpha: .7, fadeNear: 10, fadeFar: 90, thinFar: .8, depthK: .025, normalK: .18 };
const segOf = sb => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const findW = (sb, p, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(p) && ++k === n) return w; throw new Error(`word not found: ${sb} "${p}"`); };
const word = (sb, p, n = 1) => findW(sb, p, n).start;
const segStart = sb => segOf(sb).words[0].start;
const DUR = TL.duration;
const TALK = CA.wordsToTalk(TL.segments.flatMap(g => g.words), 0, DUR);
const K = {
  thirty: word('hook.a', 'thirty'), australia: word('hook.a', 'australia'), sent: word('hook.a', 'sent'), soldiers: word('hook.a', 'soldiers'), machine: word('hook.a', 'machine'), fight: word('hook.a', 'fight'), army: word('hook.a', 'army'), twenty: word('hook.a', 'twenty'), thousand: word('hook.a', 'thousand'),
  enemy: word('hook.b', 'enemy'), emus: word('hook.b', 'emus'), and: word('hook.b', 'and'), won: word('hook.b', 'won'),
  after: segStart('farm.a'), veterans: word('farm.a', 'veterans'), wheat: word('farm.a', 'wheat'), farmers: word('farm.a', 'farmers'), western: word('farm.a', 'western'),
  then: segStart('farm.b'), arrived: word('farm.b', 'arrived'), ate: word('farm.b', 'ate'), smashed: word('farm.b', 'smashed'), fences: word('farm.b', 'fences'),
  so: segStart('army.a'), major: word('army.a', 'major'), meredith: word('army.a', 'meredith'), two: word('army.a', 'two'), soldiers2: word('army.a', 'soldiers'), two2: word('army.a', 'two', 2), guns2: word('army.a', 'guns'), ten: word('army.a', 'ten'), bullets: word('army.a', 'bullets'),
  day: word('first.a', 'day'), split: word('first.a', 'split'), small: word('first.a', 'small'), ran: word('first.a', 'ran'), range: word('first.a', 'range'),
  twoDays: segStart('dam.a'), ambush: word('dam.a', 'ambush'), dam: word('dam.a', 'dam'), thousand3: word('dam.a', 'thousand'), walked: word('dam.a', 'walked'), inW: word('dam.a', 'in'),
  gun: word('dam.b', 'gun'), fired: word('dam.b', 'fired'), few: word('dam.b', 'few'), shots: word('dam.b', 'shots'), jammed: word('dam.b', 'jammed'),
  mounted: word('truck.a', 'mounted'), truck: word('truck.a', 'truck'), but: word('truck.a', 'but'), run: word('truck.a', 'run'), fifty: word('truck.a', 'fifty'), ride: word('truck.a', 'ride'), bumpy: word('truck.a', 'bumpy'), aim: word('truck.a', 'aim'),
  six: word('retreat.a', 'six'), pulled: word('retreat.a', 'pulled'), out: word('retreat.a', 'out'),
  five: segStart('return.a'), came: word('return.a', 'came'), kept: word('return.a', 'kept'), december: word('return.a', 'december'),
  final: segStart('tally.a'), nine: word('tally.a', 'nine'), eighty: word('tally.a', 'eighty'), emus4: word('tally.a', 'emus'), nine2: word('tally.a', 'nine', 2), bullets4: word('tally.a', 'bullets'), ten4: word('tally.a', 'ten'), bird: word('tally.a', 'bird'),
  meredith2: segStart('quote.a'), face: word('quote.a', 'face'), invuln: word('quote.a', 'invulnerability'), tanks: word('quote.a', 'tanks'),
  history: segStart('end.a'), great: word('end.a', 'great'), war: word('end.a', 'war'), emusQ: word('end.a', 'emus'), still: word('end.a', 'still'),
};

// ================= lights / moods =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#8A6A44', .85); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE6B8', 2.9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 220 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
scene.add(sun); scene.add(sun.target); scene.fog = new THREE.Fog('#E8D8C0', 260, 1300);
cam.far = 1400; cam.updateProjectionMatrix();
const MOOD = {
  dawn: { off: [-50, 14, -40], i: 2.8, c: '#FFC890', hemi: .9, hc: ['#FFE0C0', '#8A6A44'], fog: '#F0D0B0', sky: 'dawn', gr: { exp: 1.0, contrast: 1.16, sat: 1.22, gain: 1, lift: .02, vig: .28, tint: [1.04, 1.0, .95] } },
  day: { off: [-40, 46, 30], i: 3.0, c: '#FFF0D0', hemi: .85, hc: ['#D8ECFF', '#9A7A50'], fog: '#E8DCC8', sky: 'day', gr: { exp: 1.0, contrast: 1.14, sat: 1.24, gain: 1, lift: .015, vig: .24, tint: [1.03, 1.0, .96] } },
  heat: { off: [10, 60, 10], i: 3.3, c: '#FFF4D8', hemi: .9, hc: ['#F0F0F0', '#B08A58'], fog: '#F0E0C0', sky: 'day', gr: { exp: 1.04, contrast: 1.1, sat: 1.12, gain: 1, lift: .03, vig: .3, tint: [1.08, 1.0, .88] } },
  gold: { off: [60, 12, -30], i: 3.2, c: '#FFB060', hemi: .7, hc: ['#FFD8A8', '#7A5A3A'], fog: '#F2C8A0', sky: 'gold', gr: { exp: 1.02, contrast: 1.18, sat: 1.3, gain: 1, lift: .03, vig: .28, tint: [1.07, 1.0, .9] } },
  tent: { off: [-30, 40, 20], i: 2.8, c: '#FFE8C0', hemi: .8, hc: ['#FFF0DC', '#8A6A44'], fog: '#E8D8C0', sky: 'day', gr: { exp: 1.0, contrast: 1.14, sat: 1.2, gain: 1, lift: .02, vig: .3, tint: [1.05, 1.0, .94] } },
  paper: { off: [0, 10, 10], i: 1, c: '#FFFFFF', hemi: 1, hc: ['#FFFFFF', '#FFFFFF'], fog: '#F2EAD6', sky: null, gr: { exp: 1.0, contrast: 1.04, sat: 1.06, gain: 1, lift: 0, vig: .18, tint: [1, 1, 1] } },
};
function grade(g) { const u = core.grade.uniforms; renderer.toneMappingExposure = g.exp; u.contrast.value = g.contrast; u.sat.value = g.sat; u.gain.value = g.gain; u.lift.value = g.lift; u.vignette.value = g.vig; u.tint.value.set(...g.tint); }

// ================= sets + cast =================
const SETS = buildSets({ THREE, scene, core, TX });
const PR = SETS.props;
VFX.init(scene, cam);
const C3 = makeChar3D(THREE, core);
const KH = '#8C8A58', KH2 = '#6E6C46', PUT = '#5A5638';
const MAJ = C3.person({ name: 'major', hat: 'slouch', hatCol: '#9A8458', mustache: 'big', medal: true, shirt: '#9A9460', pants: '#76704A', puttees: PUT, belt: '#3A2A1A', tabs: '#C83A2A', hair: '#6A4A2A', nose: 'big', h: 1.74 });
const SGT = C3.person({ name: 'sgt', hat: 'slouch', hatCol: '#9A8458', shirt: KH, pants: KH2, puttees: PUT, belt: '#3A2A1A', skin: '#E8B48A', hair: '#3A2A1A', seed: 21, h: 1.9, girth: .88 });
const GUN = C3.person({ name: 'gunner', hat: 'slouch', hatCol: '#9A8458', shirt: KH, pants: KH2, puttees: PUT, belt: '#3A2A1A', skin: '#F2CCA8', hair: '#C8743A', brows: '#B8602A', girth: 1.22, seed: 33, h: 1.56 });
const FAR = C3.person({ name: 'farmer', hat: 'akubra', hatCol: '#6A4A2A', band: '#3A2418', shirt: '#C8D8E8', pants: '#5A6A88', beard: true, hair: '#9A7A5A', medal: true, seed: 44 });
const PEOPLE = [MAJ, SGT, GUN, FAR]; PEOPLE.forEach(p => scene.add(p));
const EMUS = Array.from({ length: 30 }, (_, i) => C3.emu({ seed: 100 + i, s: .92 + (i * 37 % 11) / 60 })); EMUS.forEach(e => scene.add(e));
const HERO = EMUS[0];
// CROWD: 140 cheap single-mesh emus (vertex-coloured, merged) for the "20,000" / "1,000" / victory wides
const LITE = (() => { const parts = [], col = (g, c) => { const cc = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const add = (g, c, x, y, z, rx = 0) => { g = g.toNonIndexed(); if (rx) g.rotateX(rx); g.translate(x, y, z); g.deleteAttribute('uv'); parts.push(col(g, c)); };
  const b = new THREE.IcosahedronGeometry(.45, 1); b.scale(1, .82, 1.25); add(b, '#6E5840', 0, 1.0, -.05);
  add(new THREE.CylinderGeometry(.07, .1, .75, 6), '#8A98B0', 0, 1.55, .32, -.2); add(new THREE.IcosahedronGeometry(.16, 1), '#5A5048', 0, 1.95, .42);
  add(new THREE.ConeGeometry(.06, .2, 5), '#C89A58', 0, 1.93, .62, PI / 2); for (const x of [-.13, .13]) add(new THREE.CylinderGeometry(.035, .03, .85, 5), '#7A766C', x, .42, .05);
  for (const x of [-.07, .07]) add(new THREE.SphereGeometry(.06, 8, 6), '#E6E2DA', x, 2.0, .54);
  return mergeGeometries(parts); })();
const liteMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
const CROWD = Array.from({ length: 140 }, (_, i) => { const m = new THREE.Mesh(LITE, liteMat); m.castShadow = true; m.scale.setScalar(.9 + (i * 37 % 13) / 40); m.visible = false; scene.add(m); return m; });
function crowd(t, n, f) { CROWD.forEach((m, i) => { m.visible = i < n; if (i < n) { const r = f(i); m.position.set(r[0], (r[2] || 0) + .03 * Math.abs(Math.sin(t * 6 + i)), r[1]); m.rotation.set(0, r[3] ?? 0, .03 * Math.sin(t * 3 + i)); } }); }
// the Major's spare hat for the final gag (built from a person rig, re-parented onto the hero emu's head)
const hatDonor = C3.person({ hat: 'slouch', hatCol: '#9A8458', seed: 77 }); const EHAT = hatDonor.userData.rig.hat; EHAT.parent.remove(EHAT);
HERO.userData.rig.head.add(EHAT); EHAT.position.set(0, .08, .03); EHAT.scale.setScalar(.7); EHAT.rotation.set(-.1, 0, .12); EHAT.visible = false;

// ================= state =================
let mood = null;
function reset(t, m, set, at = [0, 0, 0]) {
  mood = MOOD[m]; SETS.use(set); grade(mood.gr);
  for (const k in PR.skies) PR.skies[k].visible = k === mood.sky;
  sun.position.set(at[0] + mood.off[0], at[1] + mood.off[1], at[2] + mood.off[2]); sun.target.position.set(...at); sun.target.updateMatrixWorld();
  sun.intensity = mood.i; sun.color.set(mood.c); hemi.intensity = mood.hemi; hemi.color.set(mood.hc[0]); hemi.groundColor.set(mood.hc[1]); scene.fog.color.set(mood.fog);
  CROWD.forEach(m => m.visible = false);
  for (const c of [...PEOPLE, ...EMUS]) { c.visible = false; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); }
  MAJ.userData.rig.hat.visible = true; EHAT.visible = false;
  PR.ute.visible = PR.gun1.visible = PR.gun2.visible = false; PR.boxes.forEach(b => b.visible = false); PR.ute.userData.gun.rotation.set(0, 0, 0);
  PR.fence.forEach(p => { p.rotation.x = 0; p.position.y = .62; }); PR.wires.forEach(w => w.visible = true);
  bloom.strength = .3; bloom.threshold = .9; if (cam.view && cam.view.enabled) cam.clearViewOffset();
  SETS.update(t);
}
const act = (c, t, spec) => C3.act(c, t, { talk: null, ...spec });
const emu = (e, t, spec) => C3.emuAct(e, t, spec);
function post(t, group) { cam.updateMatrixWorld(); VFX.update(t, group); }
function runCam(rig, T, keep = null, ko = {}, t = null, punch = null) { R.run(cam, rig, T, R.handheld(T + 3.1, R.DEFAULTS.handheld.amp * (ko.hh ?? 1))); if (keep) DR.keepInFrame(cam, keep, ko); if (punch && t != null) VFX.applyCam(cam, VFX.zoomPunch(t, punch.t0, { amount: punch.amount ?? .2 })); }
const mv = (a, b, o = {}) => DR.arcMove({ pos: a[0], look: a[1], fov: a[2] }, { pos: b[0], look: b[1], fov: b[2] }, { arc: o.arc ?? 0, rise: o.rise ?? 0, dur: o.dur ?? 2.5 });
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: true, fx: 'exteriorDay', name: o.name || '' }); }
const OUT = (col, d = .0005) => ({ fog: { color: col, density: d, start: 60, max: .11, skyFog: 0 }, dof: { farK: .25, maxBlur: 7 } });
// herd: place a list of emus in a loose sunflower blob; walk = [dx, dz, t0, t1] arrive at home; run = [dx, dz, t0, t1] leave home
function herd(t, list, cx, cz, { spread = 6, face = 0, mode = 'idle', expr = 'neutral', walk = null, run = null, look = null } = {}) {
  list.forEach((e, i) => { const a = i * 2.39996, r = spread * Math.sqrt((i + .5) / list.length); const x = cx + Math.cos(a) * r * 1.3, z = cz + Math.sin(a) * r * .8;
    e.position.set(x, 0, z); const s = { mode: typeof mode === 'function' ? mode(i) : mode, expr, face, look };
    if (walk) s.run = { from: [x - walk[0], z - walk[1]], to: [x, z], t0: walk[2] + (i % 5) * .05, t1: walk[3] + (i % 5) * .05, walk: true };
    if (run) s.run = { from: [x, z], to: [x + run[0] * (1 + (i % 4) * .08), z + run[1] * (1 + (i % 3) * .08)], t0: run[2] + (i % 6) * .04, t1: run[3] };
    emu(e, t, s); }); }

// ================= labels / FX (group = shot name) =================
const D3 = V(...DAM), P0 = V(...PADDOCK);
const L = (t0, p, text, o = {}) => VFX.label(t0, p, text, { ss: 10, size: 1.0, dur: 1.2, color: '#FFE14A', ...o });
L(K.thirty - .1, V(0, 3.2, -64), '1932', { size: 1.3, dur: 2.0, color: '#FFFFFF', group: 'hook1' });
L(K.machine - .05, V(.4, 1.9, -63.6), 'MACHINE GUNS', { size: 1.0, dur: 1.0, group: 'hook2' });
L(K.twenty, V(0, 3.4, -62.4), '', { count: [0, 20000], suffix: ' EMUS', size: 1.2, dur: 1.3, countDur: .5, group: 'hook3' });
L(K.won + .05, V(0, 3.6, -66), 'EMUS WON', { size: 1.3, dur: .9, color: '#FF5A3A', group: 'hook5' });
L(K.veterans, V(.3, 3.0, 1.2), 'WWI VETERANS', { size: .9, dur: .8, group: 'farm' });
L(K.wheat, V(.3, 3.0, 1.2), 'WHEAT FARMERS', { size: .9, dur: 1.4, group: 'farm' });
L(K.smashed + .1, V(1.5, 2.4, -2), 'CRUNCH!', { size: 1.2, dur: .7, color: '#FF7A3A', tilt: -.1, group: 'farm' });
L(K.meredith, V(-60, 2.9, 43.2), 'MAJOR MEREDITH', { size: .95, dur: 1.0, group: 'army' });
L(K.ten, V(-60, 3.1, 43.4), '', { count: [0, 10000], suffix: ' BULLETS', size: 1.1, dur: 1.4, countDur: .5, group: 'army' });
L(K.range - .1, V(0, 3, -50), 'OUT OF RANGE', { size: 1.1, dur: 1.0, color: '#FFFFFF', group: 'first' });
L(K.ambush, V(D3.x - 15.5, 3.0, D3.z + 15), 'AMBUSH', { size: 1.0, dur: 1.2, group: 'dam' });
L(K.thousand3 + .2, V(D3.x - 10, 3.4, D3.z + 10), '', { count: [0, 1000], suffix: ' EMUS', size: 1.1, dur: 1.4, countDur: .4, group: 'dam' });
L(K.jammed, V(D3.x - 13.9, 1.55, D3.z + 14.3), 'JAMMED!', { size: 1.25, dur: .9, color: '#FF5A3A', tilt: .08, group: 'dam4' });
L(K.fifty, V(P0.x + 8, 3.4, P0.z), '50 KM/H', { size: 1.2, dur: 1.2, color: '#FFFFFF', group: 'truck' });
L(K.bumpy, V(P0.x + 20, 4.2, P0.z), 'TOO BUMPY', { size: 1.1, dur: .9, color: '#FF7A3A', tilt: -.08, group: 'truck' });
L(K.six - .05, V(-1, 3.6, -1), 'DAY 6: RETREAT', { size: 1.0, dur: 1.4, color: '#FFFFFF', group: 'retreat' });
L(K.five, V(0, 3.0, 10), '5 DAYS LATER', { size: .9, dur: 1.0, color: '#FFFFFF', group: 'return' });
L(K.december - .05, V(0, 3.0, 10), 'UNTIL 10 DEC', { size: 1.0, dur: .9, group: 'return' });
L(K.invuln - .05, V(0, 3.4, -33), '"INVULNERABILITY', { size: 1.35, dur: K.tanks - K.invuln, color: '#FFFFFF', group: 'quote2' });
L(K.tanks - .05, V(0, 3.0, -33), 'OF TANKS"', { size: 1.5, dur: 1.0, color: '#FFE14A', group: 'quote2' });
L(K.great - .1, V(0, 4.2, -54), 'THE GREAT EMU WAR', { size: 1.3, dur: 1.6, group: 'end' });
const MUZ = V(D3.x - 13.25, .82, D3.z + 13.5);
VFX.cartoonSmoke(K.jammed + .02, V(D3.x - 13.7, .95, D3.z + 14.05), { n: 5, size: .12, dur: .3, group: 'dam4' });
for (const k of [K.fired, K.fired + .12, K.few, K.few + .1, K.shots, K.shots + .12]) VFX.impactBurst(k, MUZ, { scale: .35, sparks: 8, puffs: 2, flashColor: '#FFE8A0', group: 'dam' });

VFX.emphasis(K.jammed + .05, V(D3.x - 14.4, 1.35, D3.z + 14.9), 'shock', { size: .3, dur: .4, group: 'dam4' });
VFX.speedLines(K.but, K.ride - .1, { mode: 'linear', angle: 0, strength: .7, group: 'truck' });
VFX.speedLines(K.ride, K.six - .3, { mode: 'linear', angle: 0, strength: .55, group: 'truck' });
const uteDust = () => PR.ute.localToWorld(V(0, .3, -2.4));
VFX.dustTrail(K.mounted - .4, K.but, uteDust, { rate: 10, group: 'truck' });
VFX.dustTrail(K.but - .3, K.ride, uteDust, { rate: 5, size: .5, group: 'truck' });
VFX.dustTrail(K.ride - .3, K.six, uteDust, { rate: 10, group: 'truck' });
VFX.dustTrail(K.six - .4, K.five, uteDust, { rate: 8, group: 'retreat' });
VFX.cartoonSmoke(K.jammed + 1.0, V(D3.x + 11, .3, D3.z + 10), { n: 9, size: .22, spread: 4.5, dur: .25, life: .8, fill: '#E2C8A0', shade: '#B09070', group: 'dam5' });

for (let i = 0; i < 6; i++) VFX.emphasis(K.won + .1 + i * .06, V(-6 + i * 2.4, 3.0, -68), 'stars', { size: .3, dur: .7, group: 'hook5' });

// ================= CAMERA PATHS (S09 v2: long takes instead of cut-cut-cut) =================
// keys: [[t, [x,y,z], [lx,ly,lz], fov], ...] in absolute time; centripetal Catmull-Rom through the keys, ease-in on the
// first and ease-out on the last segment, constant flow in between. rel(t) (optional) offsets every key (moving targets).
function camPath(keys, rel = null) {
  const P = new THREE.CatmullRomCurve3(keys.map(k => V(...k[1])), false, 'centripetal'), Lk = new THREE.CatmullRomCurve3(keys.map(k => V(...k[2])), false, 'centripetal'), n = keys.length - 1;
  return t => { let i = 0; while (i < n - 1 && t >= keys[i + 1][0]) i++; let u = clamp((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    if (n === 1) u = u * u * (3 - 2 * u); else if (i === 0) u = 2 * u * u - u * u * u; else if (i === n - 1) u = u + u * u - u * u * u;
    const f = (i + u) / n, p = P.getPoint(f), l = Lk.getPoint(f); if (rel) { const o = rel(t); p.add(o); l.add(o); }
    return R.state(p.toArray(), l.toArray(), lerp(keys[i][3], keys[i + 1][3], u)); };
}
const runPath = (path, t, T, keep = null, ko = {}) => runCam(() => path(t), T, keep, ko);
// ================= SHOTS =================
// A) "In 1932, Australia sent soldiers…" — ONE CRANE: from far and high (tiny crew vs. a crest full of emus) down to a low 3/4 on the crew
const crewHook = (t, faceAll = null) => {
  MAJ.position.set(-1.7, 0, -62.8); SGT.position.set(1.7, 0, -63.3); GUN.position.set(0, 0, -62.2);
  act(MAJ, t, { pose: [[0, 'hips'], [K.soldiers, 'point']], expr: [[0, 'proud'], [1.8, 'surprised']], face: faceAll ?? .15, look: t > 1.8 ? V(0, 2.4, -72) : null });
  act(SGT, t, { pose: [[0, 'idle'], [K.soldiers + .1, 'salute']], expr: [[0, 'determined'], [1.9, 'worried']], face: faceAll ?? -.2, look: t > 1.9 ? V(0, 2.4, -72) : null });
  act(GUN, t, { pose: 'hold', expr: [[0, 'happy'], [2.0, 'shocked']], face: faceAll ?? 0, look: t > 2.0 ? V(0, 2.4, -72) : null });
};
const emuCrest = (t, t0 = -.3) => { const rise = i => -1.2 + 1.2 * ease(clamp((t - t0 - (i % 9) * .08) / .6));
  crowd(t, 110, i => [-30 + (i % 36) * 1.7 + (Math.floor(i / 36) % 2), -74.2 - Math.floor(i / 36) * 2.0, rise(i), 0]);
  EMUS.slice(1, 11).forEach((e, i) => { e.position.set(-8 + i * 1.7, 0, -73.4 - (i % 2) * .6); emu(e, t, { mode: 'alert', expr: i % 3 ? 'neutral' : 'smug', face: 0, scan: false }); e.position.y = rise(i * 2); }); };
const PATH_A = camPath([[0, [22, 12, -36], [0, 1.4, -68], 40], [1.5, [8, 3.6, -52], [0, 1.4, -66], 44], [K.machine - .3, [2.6, 1.05, -57.4], [0, 1.4, -64], 46]]);
shot(0, (T, t) => {
  reset(t, 'dawn', 'farm', [0, 0, -66]); crewHook(t); emuCrest(t);
  PR.gun1.visible = true; PR.gun1.position.set(0, .95, -61.75); PR.gun1.rotation.set(0, 0, 0);
  runPath(PATH_A, t, T); post(t, 'hook1'); return { focus: t < 1.5 ? 28 : 7, fx: { ...OUT('#F0D0B0'), dof: { farK: .1, maxBlur: 4 } } };
}, { name: 'hook1' });
// 2) "…with machine guns" — macro on the Lewis gun, the gunner squints down the sights
shot(K.machine - .3, (T, t) => {
  reset(t, 'dawn', 'farm', [0, 0, -64]);
  GUN.position.set(.2, 0, -62.0); act(GUN, t, { pose: 'aim', legs: 'crouch', expr: [[0, 'determined'], [K.fight, 'grit']], face: PI });
  SGT.position.set(1.6, 0, -62.4); act(SGT, t, { pose: 'hold', expr: 'determined', face: PI - .3 });
  PR.gun1.visible = true; PR.gun1.position.set(.18, .92, -62.75); PR.gun1.rotation.set(-.04, PI, 0);
  PR.boxes[0].visible = true; PR.boxes[0].position.set(.2, .16, -63.1); PR.boxes[1].visible = true; PR.boxes[1].position.set(.25, .48, -63.1);
  const rig = mv([[1.5, 1.1, -65.6], [.1, 1.0, -62.6], 30], [[1.1, 1.05, -65.0], [.1, 1.05, -62.4], 26], { dur: 2 });
  runCam(rig, T, null, { hh: .6 }, t, { t0: K.fight, amount: .12 }); post(t, 'hook2'); return { focus: 2.8, fx: { ...OUT('#F0D0B0'), dof: { farK: .7, nearK: 1.2, maxBlur: 14 } } };
}, { name: 'hook2' });
// C) "…to fight an army of twenty thousand." — ORBIT: over the shoulders at the emu crest, around the flank, onto the gulp
const PATH_C = camPath([[K.fight - .3, [2.6, 2.5, -56.0], [-.4, 1.3, -66], 44], [K.army + .1, [3.6, 2.1, -58.0], [-.6, 1.3, -66], 46], [K.twenty + .25, [2.6, 1.45, -66.4], [0, 1.35, -62.6], 40], [K.enemy - .14, [.6, 1.45, -67.4], [0, 1.35, -62.4], 36]]);
shot(K.fight - .3, (T, t) => {
  reset(t, 'dawn', 'farm', [0, 0, -66]);
  MAJ.position.set(-1.4, 0, -62.4); SGT.position.set(1.4, 0, -62.7); GUN.position.set(0, 0, -62.0);
  act(MAJ, t, { pose: [[0, 'binoc'], [K.twenty, 'cheeks']], expr: [[0, 'determined'], [K.twenty, 'shocked']], face: PI, lean: { deg: -6, t0: K.twenty, dur: .2 } });
  act(SGT, t, { pose: [[0, 'hold'], [K.thousand, 'cover']], expr: [[0, 'neutral'], [K.thousand, 'scared']], face: PI, lean: { deg: -6, t0: K.thousand, dur: .2 } });
  act(GUN, t, { pose: [[0, 'aim'], [K.thousand - .1, 'flail']], expr: [[0, 'determined'], [K.thousand - .1, 'shocked']], face: PI, hop: K.thousand - .1 });
  PR.gun1.visible = true; PR.gun1.position.set(0, .95, -62.85); PR.gun1.rotation.set(0, PI, 0);
  emuCrest(t, -5);
  runPath(PATH_C, t, T); post(t, 'hook3'); return { focus: 5.5, fx: { ...OUT('#F0D0B0'), dof: { farK: .2, nearK: 1.4, maxBlur: 7 } } };
}, { name: 'hook3' });
// 4) "The enemy? Emus." — the hero emu, low and close: alert → smug blink + head tilt
shot(K.enemy - .14, (T, t) => {
  reset(t, 'dawn', 'farm', [0, 0, -78]);
  HERO.position.set(0, 0, -78); emu(HERO, t, { mode: t < K.emus ? 'alert' : 'idle', expr: [[0, 'curious'], [K.emus, 'smug']], face: .55, scan: false, tilt: t > K.emus ? .25 : 0, hop: K.emus - .02 });
  EMUS.slice(1, 7).forEach((e, i) => { e.position.set((i < 3 ? -7 : 4) + i * 1.8, 0, -84 - (i % 2) * 1.2); emu(e, t, { mode: 'idle', face: 0 }); });
  const rig = mv([[2.2, 1.6, -76.2], [.1, 1.85, -77.7], 34], [[2.0, 1.65, -76.4], [.1, 1.9, -77.7], 30], { dur: 1.3 });
  runCam(rig, T, null, { hh: .5 }, t, { t0: K.emus, amount: .15 }); post(t, 'hook4'); return { focus: 3.5, fx: { ...OUT('#F0D0B0'), dof: { farK: .5, maxBlur: 12 } } };
}, { name: 'hook4' });
// E) "And the emus won." — CRANE UP AND BACK from the jaw-drop until the whole victorious army fills the frame
const PATH_E = camPath([[K.and - .1, [0, 1.5, -57.2], [0, 1.5, -62], 44], [K.won + .3, [0, 3.4, -52.5], [0, 1.6, -66], 50], [K.after - .14, [0, 6.2, -47.5], [0, 1.2, -69], 54]]);
shot(K.and - .1, (T, t) => {
  reset(t, 'dawn', 'farm', [0, 0, -64]);
  MAJ.position.set(-1.2, 0, -62); SGT.position.set(1.3, 0, -62.2); GUN.position.set(.1, 0, -61.6);
  for (const [c, ex, p] of [[MAJ, 'shocked', 'cheeks'], [SGT, 'scared', 'shrug'], [GUN, 'shocked', 'cheeks']]) act(c, t, { pose: [[0, 'idle'], [K.won - .05, p]], expr: [[0, 'surprised'], [K.won - .05, ex]], face: 0, hop: K.won - .05 });
  EMUS.forEach((e, i) => { e.position.set(-14 + (i % 15) * 2, 0, -66 - Math.floor(i / 15) * 2.2); emu(e, t, { mode: 'idle', expr: [[0, 'neutral'], [K.won, 'happy']], face: 0, hop: K.won + (i % 6) * .05, wings: t > K.won ? 'up' : null }); });
  crowd(t, 110, i => [-30 + (i % 36) * 1.7 + (Math.floor(i / 36) % 2), -74.2 - Math.floor(i / 36) * 2.0, .04 * Math.max(0, Math.sin((t - K.won) * 9 + i)), 0]);
  runPath(PATH_E, t, T); post(t, 'hook5'); return { focus: 6, fx: OUT('#F0D0B0') };
}, { name: 'hook5' });
// F) FARM — ONE LONG TAKE (9.7–17 s): crane down the windmill onto the veteran, pan to the fence as heads pop up,
//    arc around the pecking chaos, whip onto the emu that bursts through the fence past him.
const PATH_F = camPath([[K.after - .14, [7, 8.5, 9.5], [2, 5.5, -2], 46], [K.veterans - .05, [2.5, 1.75, 6.4], [.3, 1.55, 1.2], 44], [K.then, [2.0, 1.65, 5.5], [.3, 1.5, 1.2], 40], [K.arrived + .35, [3.4, 1.85, 6.3], [-.8, 1.4, -5], 48], [K.ate + .1, [-2.4, 1.6, 5.4], [-.6, 1.2, -4], 48], [K.smashed - .15, [4.4, 1.9, 7.0], [1.3, 1.0, -2], 46], [K.so - .14, [4.6, 2.6, 8.4], [.4, .9, -.2], 48]]);
shot(K.after - .14, (T, t) => {
  reset(t, 'day', 'farm', [0, 0, -4]);
  const turn = ease(clamp((t - K.arrived - .1) / .25)), hit = t - K.smashed;
  FAR.position.set(.3, 0, 1.2);
  act(FAR, t, { pose: [[0, 'idle'], [K.veterans - .05, 'salute'], [K.wheat, 'hips'], [K.arrived + .3, 'cheeks'], [K.smashed + .12, 'flail']], expr: [[0, 'happy'], [K.veterans, 'proud'], [K.wheat + .3, 'happy'], [K.arrived + .3, 'shocked'], [K.smashed + .1, 'scared']],
    face: hit > 0 ? lerp(2.6, -1.0, ease(clamp(hit / .3))) : lerp(.2, 2.6, turn), hop: hit > 0 ? K.smashed + .05 : K.arrived + .3, shake: { t0: K.smashed, t1: K.smashed + .6 } });
  EMUS.slice(1, 13).forEach((e, i) => { const x = -9 + i * 1.6, z = -7 - (i % 3) * 1.8; e.position.set(x, 0, z); const up = clamp((t - K.arrived + .15 - (i % 5) * .07) / .25);
    emu(e, t, { mode: t > K.ate ? 'peck' : 'alert', expr: t > K.ate ? 'happy' : (i % 4 ? 'curious' : 'smug'), face: t > K.ate ? (i % 5 - 2) * .4 : 0, scan: false }); e.position.y = -1.6 + 1.6 * ease(up); });
  HERO.position.set(1.6, 0, -6.5); emu(HERO, t, { run: { from: [1.6, -6.5], to: [1.9, 5], t0: K.smashed - .25, t1: K.smashed + .55 }, mode: 'alert', expr: t < K.smashed - .25 ? 'happy' : 'angry' }); if (t < K.arrived) HERO.position.y = -1.6;
  PR.fence.forEach((p, i) => { if (hit > 0) { const k = ease(clamp(hit / .25)); p.rotation.x = k * (1.2 + (i % 2) * .3); p.position.y = .62 - k * .3; } }); PR.wires.forEach(w => w.visible = hit < 0);
  runPath(PATH_F, t, T); if (hit > 0 && hit < .5) VFX.applyCam(cam, VFX.screenShake(t, [K.smashed + .05], { amp: .02 })); post(t, 'farm'); return { focus: 5, fx: OUT('#E8DCC8') };
}, { name: 'farm' });
// G) ARMY CAMP — ONE TAKE: low hero salute, then a rising pull-back as the line-up assembles and the crates stack
const PATH_G = camPath([[K.so - .14, [-61.2, .45, 40.0], [-60, 1.85, 43.6], 46], [K.two - .1, [-60.8, .9, 39.2], [-60, 1.55, 43.6], 46], [K.two2, [-60, 1.45, 38.0], [-60, 1.25, 43.6], 52], [K.day - .36, [-60, 2.3, 36.6], [-60, 1.05, 43.4], 54]]);
shot(K.so - .14, (T, t) => {
  reset(t, 'tent', 'camp', CAMP);
  MAJ.position.set(-60, 0, 43.6); act(MAJ, t, { pose: [[0, 'hips'], [K.major - .05, 'salute'], [K.two, 'hips']], expr: [[0, 'determined'], [K.meredith, 'proud']], face: PI, hop: K.major - .05 });
  act(SGT, t, { pose: [[0, 'idle'], [K.soldiers2 + .15, 'salute']], expr: 'determined', face: PI, walk: { from: [-64.2, 43.8], to: [-61.8, 43.8], t0: K.two - .15, t1: K.soldiers2 + .15, stopFace: PI }, armSwing: true });
  act(GUN, t, { pose: [[0, 'idle'], [K.soldiers2 + .2, 'salute']], expr: 'happy', face: PI, walk: { from: [-55.8, 43.8], to: [-58.2, 43.8], t0: K.two - .15, t1: K.soldiers2 + .15, stopFace: PI }, armSwing: true });
  for (const [gg, x, k0] of [[PR.gun1, -61.3, K.two2], [PR.gun2, -58.7, K.two2 + .15]]) { gg.visible = t > k0 - .1; const u = clamp((t - k0) / .3); gg.position.set(x, .32 + 2.1 * (1 - u) * (1 - u), 42.4); gg.rotation.set(0, PI + .3, 0); }
  PR.boxes.forEach((b, i) => { const k0 = K.ten + i * .09; b.visible = t > k0 - .05; const u = clamp((t - k0) / .22); b.position.set(-61.0 + (i % 2) * .6, .16 + Math.floor(i / 2) * .33 + 2.5 * (1 - u * u), 44.9); b.rotation.y = .1 * i; });
  runPath(PATH_G, t, T); post(t, 'army'); return { focus: 5, fx: OUT('#E8D8C0') };
}, { name: 'army' });
// H) DAY ONE — ONE TAKE: over the gunner's shoulder at the grazing herd, rising into an aerial as the packs scatter
const PATH_H = camPath([[K.day - .36, [2.6, 2.3, -14.8], [-.8, .8, -34], 42], [K.split, [2.6, 4.2, -17], [0, .4, -42], 48], [K.range - .1, [0, 15, -23], [0, 0, -48], 56], [K.twoDays - .14, [0, 16.5, -22], [0, 0, -49], 58]]);
shot(K.day - .36, (T, t) => {
  reset(t, 'day', 'farm', [0, 0, -40]);
  GUN.position.set(0, 0, -20); act(GUN, t, { pose: 'aim', legs: 'crouch', expr: [[0, 'grit'], [K.ran, 'confused']], face: PI });
  SGT.position.set(1.4, 0, -20.4); act(SGT, t, { pose: [[0, 'binoc'], [K.range, 'shrug']], expr: [[0, 'determined'], [K.range, 'confused']], face: PI });
  PR.gun1.visible = true; PR.gun1.position.set(-.02, .92, -20.75); PR.gun1.rotation.set(0, PI, 0);
  EMUS.forEach((e, i) => { const g = i % 6, a = PI / 2 + (g - 2.5) * 1.0, base = V(Math.cos(a) * 2.5, 0, -46 + Math.sin(a) * 2.5); const off = V((i % 3 - 1) * 1.1, 0, Math.floor(i / 6) * 1.2 - 2);
    const from = base.clone().add(off), to = from.clone().add(V(Math.cos(a) * 18, 0, Math.sin(a) * 16)); e.position.copy(from);
    emu(e, t, { run: { from: [from.x, from.z], to: [to.x, to.z], t0: K.split + g * .05, t1: K.split + 2.4 }, mode: t < K.split ? (i % 3 ? 'peck' : 'idle') : 'idle', expr: 'happy' }); });
  runPath(PATH_H, t, T); post(t, 'first'); return { focus: t < K.split ? 20 : 30, fx: { ...OUT('#E8DCC8'), dof: { farK: .1, maxBlur: 5 } } };
}, { name: 'first' });
// I) DAM — ONE TAKE (26–32.3 s): from far and high over the whole dam, swoop down behind the hidden crew as the herd
//    strolls past them, then swing round to the gunner's front for the burst.
const hide = t => [[MAJ, -17.4, 15.2], [SGT, -15.6, 16.0], [GUN, -14.4, 14.8]];
function gunAtDam() { PR.gun1.visible = true; PR.gun1.position.set(D3.x - 13.9, .78, D3.z + 14.2); PR.gun1.rotation.set(0, 2.37, 0); }
const PATH_I = camPath([[K.twoDays - .14, [D3.x - 48, 17, D3.z + 42], [D3.x - 6, 0, D3.z + 2], 40], [K.ambush + .25, [D3.x - 27, 4.6, D3.z + 23], [D3.x - 14, 1, D3.z + 14], 42], [K.thousand3, [D3.x - 19.6, 1.3, D3.z + 12.4], [D3.x - 11, 1.4, D3.z + 10.5], 52], [K.gun - .15, [D3.x - 18.0, 1.3, D3.z + 11.4], [D3.x - 9.5, 1.3, D3.z + 9.5], 52], [K.fired + .05, [D3.x - 12.4, 1.3, D3.z + 13.4], [D3.x - 14.5, 1.0, D3.z + 14.9], 42], [K.jammed - .2, [D3.x - 12.0, 1.25, D3.z + 13.9], [D3.x - 14.5, .95, D3.z + 14.9], 40]]);
shot(K.twoDays - .14, (T, t) => {
  reset(t, 'day', 'dam', DAM);
  herd(t, EMUS.slice(0, 16), D3.x - 4.5, D3.z + 8.5, { spread: 3.6, walk: [15.7, -16.2, K.thousand3 - 1.9, K.gun + .2], mode: t > K.fired ? 'alert' : 'idle', face: 2.37, expr: [[0, 'curious'], [K.fired + .1, 'shocked']] });
  crowd(t, 60, i => [D3.x - 3 + (i % 10) * 1.4 + Math.floor(i / 10) * .6, D3.z + 3 - Math.floor(i / 10) * 1.6, 0, 2.37]);
  for (const [[c, x, z], ex] of hide(t).map((h, i) => [h, ['shocked', 'surprised', 'excited'][i]])) { c.position.set(D3.x + x, 0, D3.z + z);
    if (c === GUN) act(c, t, { pose: 'aim', legs: 'crouch', expr: [[0, 'grit'], [K.walked, 'excited'], [K.gun, 'grit']], face: 2.37, recoil: [K.fired, K.fired + .12, K.few, K.few + .1, K.shots, K.shots + .12], shake: { t0: K.fired, t1: K.shots + .3, amp: .006 } });
    else act(c, t, { pose: c === SGT && t > K.fired ? 'cover' : 'binoc', legs: 'crouch', expr: [[0, 'determined'], [K.walked, ex], [K.fired, 'scared']], face: 2.37, gaze: t > K.walked && t < K.gun ? 'L' : '' }); }
  gunAtDam();
  runPath(PATH_I, t, T); if (t > K.fired) VFX.applyCam(cam, VFX.screenShake(t, [K.fired, K.few, K.shots], { amp: .012 })); post(t, 'dam'); return { focus: t < K.thousand3 ? 30 : 4, fx: { ...OUT('#E8DCC8'), dof: { farK: .2, maxBlur: 7 } } };
}, { name: 'dam' });
// 16) "…and jammed." — MACRO on the gun: CLICK + smoke puff + the gunner's face behind it
shot(K.jammed - .2, (T, t) => {
  reset(t, 'day', 'dam', DAM);
  GUN.position.set(D3.x - 14.4, 0, D3.z + 14.8); act(GUN, t, { pose: [[0, 'aim'], [K.jammed + .12, 'cheeks']], legs: 'crouch', expr: [[0, 'grit'], [K.jammed + .02, 'shocked']], face: 2.37, hop: K.jammed + .1 });
  gunAtDam();
  const rig = mv([[D3.x - 12.0, 1.6, D3.z + 12.6], [D3.x - 14.2, 1.0, D3.z + 14.6], 46], [[D3.x - 12.2, 1.55, D3.z + 12.9], [D3.x - 14.2, 1.0, D3.z + 14.6], 43], { dur: .7 });
  runCam(rig, T, null, { hh: .4 }, t, { t0: K.jammed, amount: .15 }); VFX.applyCam(cam, VFX.screenShake(t, [K.jammed], { amp: .02 })); post(t, 'dam4'); return { focus: 2.8, fx: { ...OUT('#E8DCC8'), dof: { farK: .5, maxBlur: 10 } } };
}, { name: 'dam4' });
// 16b) the emus on the far shore all turn to stare at the lens… then bolt in a cloud of dust
shot(K.jammed + .4, (T, t) => {
  reset(t, 'day', 'dam', DAM);
  const B = K.jammed + .98;
  herd(t, EMUS.slice(0, 14), D3.x + 10.5, D3.z + 9.5, { spread: 3.4, mode: 'alert', expr: [[0, 'curious'], [K.jammed + .6, 'shocked']], face: -2.2, look: t < B ? cam.position : null, run: [18, 10, B, B + .9] });
  crowd(t, 30, i => [D3.x + 13 + (i % 6) * 1.4 + (t > B ? (t - B) * 18 : 0), D3.z + 12 + Math.floor(i / 6) * 1.5 + (t > B ? (t - B) * 10 : 0), 0, -2.2]);
  const rig = mv([[D3.x + 4.2, 1.8, D3.z + 15.6], [D3.x + 10.5, 1.5, D3.z + 9.5], 42], [[D3.x + 4.5, 1.8, D3.z + 15.3], [D3.x + 10.5, 1.5, D3.z + 9.5], 40], { dur: 1.0 });
  runCam(rig, T); post(t, 'dam5'); return { focus: 9, fx: OUT('#E8DCC8') };
}, { name: 'dam5' });
// J) TRUCK — ONE TRACKING TAKE (33.5–38.6 s): wide as the ute roars in, tuck in behind-side as the emus overtake it,
//    then swing up onto the tray for the bumpy ride. Keys are RELATIVE to the moving ute.
const uteAt = (t, t0, x0, v) => V(P0.x + x0 + v * Math.max(0, t - t0), 0, P0.z);
function placeUte(t, x, bump = 0, ry = PI / 2) { const u = PR.ute; u.visible = true; u.position.copy(x); u.rotation.y = ry; const b = u.userData.body; b.position.y = .55 + bump * (.06 * Math.sin(t * 23) + .05 * Math.sin(t * 37)); b.rotation.z = bump * .05 * Math.sin(t * 19); b.rotation.x = bump * .04 * Math.sin(t * 29); u.userData.wheels.forEach(w => w.rotation.x = -t * 14); u.updateMatrixWorld(true); }
function rideGunner(t, bump, ex) { const tr = PR.ute.userData.tray; const p = tr.localToWorld(V(0, .05, -.55)); GUN.position.set(p.x, 0, p.z); act(GUN, t, { pose: bump > 1 ? 'flail' : 'aim', expr: ex, face: PR.ute.rotation.y, y: p.y + bump * .12 * Math.abs(Math.sin(t * 13 + 1.7)), lean: bump * 8 * Math.sin(t * 9), shake: bump ? { t0: -1, t1: 1e9, amp: .02 * bump, hz: 11 } : null }); GUN.userData.rig.hat.position.y = GUN.userData.rig.hat.userData.y0 ?? (GUN.userData.rig.hat.userData.y0 = GUN.userData.rig.hat.position.y); GUN.userData.rig.hat.position.y += bump > 1 ? .12 * Math.abs(Math.sin(t * 13)) : 0; }
const T0 = K.mounted - .05, uteX = t => V(P0.x - 16 + 8.5 * Math.max(0, t - T0), 0, P0.z);
const PATH_J = camPath([[T0, [-9, 5, 14], [-1, 1.2, 0], 46], [K.but, [-6.5, 2.6, 8.6], [5, 1.0, -2.5], 46], [K.ride, [-1.6, 2.4, 4.4], [-.6, 1.6, 0], 46], [K.ride + .45, [1.2, 2.2, 3.4], [-1.8, 1.5, 0], 46], [K.six - .3, [1.0, 2.3, 3.2], [-1.8, 1.6, 0], 46]], t => uteX(t));
shot(T0, (T, t) => {
  reset(t, 'day', 'paddock', PADDOCK);
  const x = uteX(t), bump = t < K.ride ? .4 : 2.2; placeUte(t, x, bump);
  if (t > K.ride) { const gg = PR.ute.userData.gun; gg.rotation.set(.25 * Math.sin(t * 17) - .15, .3 * Math.sin(t * 11), 0); }
  rideGunner(t, bump, [[0, 'determined'], [K.truck, 'excited'], [K.but, 'worried'], [K.ride, 'grit'], [K.bumpy, 'dizzy']]);
  EMUS.slice(0, 7).forEach((e, i) => { const ex = (x.x - P0.x) - 6 + i * 1.7 + Math.max(0, t - K.but + .4) * 6.5, ez = P0.z - 2.6 - (i % 3) * 1.3; e.position.set(P0.x + ex, 0, ez); emu(e, t, { trot: {}, expr: i === 3 ? 'smug' : 'happy', face: PI / 2 }); });
  runPath(PATH_J, t, T, null, { hh: t > K.ride ? 2.6 : 1.0 }); if (t > K.ride) VFX.applyCam(cam, VFX.screenShake(t, [K.ride, K.ride + .3, K.bumpy, K.bumpy + .25], { amp: .02 }));
  post(t, 'truck'); return { focus: t > K.ride ? 2.8 : 8, fx: { ...OUT('#E8DCC8'), dof: { farK: .2, maxBlur: 7 } } };
}, { name: 'truck' });
// 20) "After six days, the army pulled out." — the emus cheer, wings up; the ute retreats down the track behind them
shot(K.six - .3, (T, t) => {
  reset(t, 'gold', 'farm', [0, 0, -4]);
  const u = clamp((t - K.six + .5) / 2.9); placeUte(t, V(lerp(3.0, -4.5, u), 0, 3.6), .4, -PI / 2);
  { const tr = PR.ute.userData.tray; [[SGT, -.35, 'scared', 'cheeks'], [GUN, .35, 'shocked', 'flail']].forEach(([c, dx, ex, po]) => { const p = tr.localToWorld(V(dx, .05, -.3)); c.position.set(p.x, 0, p.z); act(c, t, { pose: po, expr: ex, face: .25, y: p.y, shake: { t0: -1, t1: 1e9, amp: .01 } }); }); }
  EMUS.slice(0, 4).forEach((e, i) => { e.position.set(-1.2 + i * 1.7, 0, -1.4 - (i % 2) * 1.2); emu(e, t, { mode: 'idle', expr: 'happy', face: (i - 1.5) * .15, wings: t > K.six + .25 + i * .09 ? 'up' : null, hop: (() => { const t0 = K.six + .2 + i * .13; return t < t0 ? t0 : t - ((t - t0) % .55); })(), hopH: .45, tilt: .3 * Math.sin(t * 7 + i) }); });
  crowd(t, 30, i => [-12 + (i % 15) * 1.8, -5 - Math.floor(i / 15) * 2, 0, 0]);
  const rig = mv([[1.0, 2.6, 14.0], [.3, 1.2, 0], 50], [[.6, 4.6, 15.5], [0, 1.0, -.5], 52], { dur: 2.6 });
  runCam(rig, T); post(t, 'retreat'); return { focus: 6, fx: OUT('#F2C8A0') };
}, { name: 'retreat' });
// 21) "Five days later they came back, and kept shooting until December." — heat: they trudge back in, sweating
shot(K.five + .1, (T, t) => {
  reset(t, 'heat', 'farm', [0, 0, 8]);
  const w0 = K.five - .1, w1 = K.december + .9;
  [[MAJ, -1.4, 'determined'], [SGT, 0, 'exhausted'], [GUN, 1.4, 'grit']].forEach(([c, x, ex], i) => act(c, t, { pose: c === GUN ? 'carry' : 'idle', expr: ex, walk: { from: [x - 3, 14], to: [x + 1.2, 6], t0: w0 + i * .1, t1: w1 }, armSwing: c !== GUN }));
  PR.gun1.visible = true; GUN.updateMatrixWorld(true); PR.gun1.position.copy(GUN.localToWorld(V(0, 1.15, .32))); PR.gun1.rotation.set(0, GUN.rotation.y, 0);
  const rig = mv([[1.2, 1.4, 1.4], [-.4, 1.4, 10], 40], [[1.3, 1.35, 1.8], [.2, 1.3, 8], 42], { dur: 3.2 });
  runCam(rig, T, [MAJ, SGT, GUN], { x: [.08, .92], y: [.12, .74] }); post(t, 'return'); return { focus: 6, fx: { ...OUT('#F0E0C0'), dof: { farK: .3, maxBlur: 9 } } };
}, { name: 'return' });
// 22) TALLY — explainer paper: 986 emus vs 9,860 bullets, "10 PER BIRD" stamp
const PAPERB = SETS.MI.paper(9, 16, (c, W, H, t) => {
  const k = (t0, d = .3) => clamp((t - t0) / d);
  inkText(c, 'FINAL COUNT', W / 2, 120, { size: 88, k: 1 });
  inkLine(c, [[W * .12, 175], [W * .88, 175]], 1, { w: 6 });
  const pop = (t0) => 1 + .35 * Math.exp(-Math.max(0, t - t0) * 9) * Math.max(0, Math.sin(Math.max(0, t - t0) * 14));
  if (t >= K.nine - .45) { c.save(); c.translate(W * .56, 420); const s1 = pop(K.nine - .45); c.scale(s1, s1); inkText(c, '986', 0, 0, { size: 250, k: 1, col: '#C8302A', stroke: '#1E1A16' }); c.restore(); }
  // emu icon: body + neck + head + legs
  c.save(); c.translate(W * .15, 480); c.fillStyle = '#5E4A34'; c.strokeStyle = '#1E1A16'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 70, 50, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(45, -20); c.quadraticCurveTo(70, -90, 60, -150); c.lineWidth = 16; c.strokeStyle = '#7E8CA6'; c.stroke(); c.fillStyle = '#4A4038'; c.beginPath(); c.arc(62, -160, 26, 0, TAU); c.fill(); c.lineWidth = 6; c.strokeStyle = '#1E1A16'; c.stroke(); c.fillStyle = '#C89A58'; c.beginPath(); c.moveTo(84, -165); c.lineTo(118, -158); c.lineTo(84, -150); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(68, -166, 9, 0, TAU); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(70, -166, 4, 0, TAU); c.fill(); c.strokeStyle = '#1E1A16'; c.lineWidth = 7; for (const x of [-20, 20]) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x + 6, 110); c.stroke(); } c.restore();
  inkText(c, 'EMUS', W * .56, 590, { size: 86, k: k(K.emus4 - .2) });
  if (t < K.nine2 - .1) { c.save(); c.globalAlpha = .18; inkText(c, '?', W * .56, 820, { size: 200, k: 1 }); c.restore(); }
  c.save(); c.translate(W * .56, 820); const s2 = pop(K.nine2); c.scale(s2, s2); inkText(c, '9,860', 0, 0, { size: 200, k: k(K.nine2 - .1, .15) }); c.restore();
  // bullet pile
  for (let i = 0; i < Math.round(14 * k(K.nine2, .6)); i++) { const bx = W * .12 + (i % 5) * 30 + (Math.floor(i / 5) % 2) * 15, by = 920 - Math.floor(i / 5) * 26; c.fillStyle = '#C8A048'; c.strokeStyle = '#1E1A16'; c.lineWidth = 4; c.beginPath(); c.roundRect(bx - 9, by - 30, 18, 34, 4); c.fill(); c.stroke(); c.fillStyle = '#8A6A3A'; c.beginPath(); c.arc(bx, by - 30, 9, PI, 0); c.fill(); c.stroke(); }
  inkText(c, 'BULLETS', W * .56, 960, { size: 86, k: k(K.bullets4 - .2) });
  inkLine(c, [[W * .2, 1020], [W * .8, 1020]], k(K.ten4 - .3), { w: 8, col: '#C8302A' });
  { const u = clamp((t - K.ten4) / 1.2); if (u > 0 && u < 1) { const ex = 120 + u * (W - 240), ey = 1175 + 18 * Math.abs(Math.sin(u * 40)); c.save(); c.strokeStyle = 'rgba(30,26,22,.5)'; c.lineWidth = 5; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(ex - 90 - k * 30, ey - 20 + k * 14); c.lineTo(ex - 60 - k * 30, ey - 20 + k * 14); c.stroke(); } c.translate(ex, ey); c.scale(1.05, 1.05); c.fillStyle = '#5E4A34'; c.strokeStyle = '#1E1A16'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 60, 40, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 14; c.strokeStyle = '#7E8CA6'; c.beginPath(); c.moveTo(40, -15); c.lineTo(60, -110); c.stroke(); c.fillStyle = '#4A4038'; c.beginPath(); c.arc(62, -118, 22, 0, TAU); c.fill(); c.lineWidth = 7; c.strokeStyle = '#1E1A16'; const ph = Math.sin(u * 40); c.beginPath(); c.moveTo(-15, 35); c.lineTo(-15 + 25 * ph, 95); c.moveTo(15, 35); c.lineTo(15 - 25 * ph, 95); c.stroke(); c.restore(); } }
  const sk = k(K.ten4, .16); if (sk > 0) { c.save(); c.translate(W / 2, 1075); c.rotate(-.12); c.scale(.85, .85); const sc = 1 + 1.4 * (1 - sk) * (1 - sk); c.scale(sc, sc); c.globalAlpha = Math.min(1, sk * 1.5); c.strokeStyle = '#C8302A'; c.lineWidth = 12; c.strokeRect(-340, -95, 680, 190); c.fillStyle = '#C8302A'; c.font = 'bold 112px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10 PER BIRD', 0, 6); c.restore(); }
}, { px: 1024 });
SETS.sets.paper.add(PAPERB.mesh);
shot(K.final - .14, (T, t) => {
  reset(t, 'paper', 'paper', PAPER); PAPERB.update(t); bloom.strength = 0;
  const P = V(...PAPER); const rig = mv([[P.x, P.y + .2, P.z + 21.9], [P.x, P.y, P.z], 42], [[P.x, P.y + .1, P.z + 21.1], [P.x, P.y - .1, P.z], 42], { dur: 6.5 });
  runCam(rig, T, null, { hh: .3 }); post(t, 'tally'); return { focus: 15, fx: { fog: { enabled: false }, dof: { enabled: false } } };
}, { name: 'tally' });
// 23) "Meredith said the emus could face machine guns…" — the Major at his camp table, talking to the press
shot(K.meredith2 - .14, (T, t) => {
  reset(t, 'tent', 'camp', CAMP);
  MAJ.position.set(-60, 0, 41.9); act(MAJ, t, { pose: [[0, 'idle'], [K.face, 'point'], [K.invuln, 'fists']], expr: [[0, 'worried'], [K.invuln, 'determined']], face: .15, talk: TALK });
  SGT.position.set(-58.4, 0, 42.6); act(SGT, t, { pose: 'think', expr: 'worried', face: -1.2 });
  const rig = mv([[-58.4, 1.6, 45.6], [-60, 1.55, 41.9], 36], [[-58.8, 1.6, 45.0], [-60, 1.6, 41.9], 32], { dur: 2.6 });
  runCam(rig, T, [MAJ], { x: [.2, .8], y: [.08, .72] }); post(t, 'quote1'); return { focus: 4, fx: { ...OUT('#E8D8C0'), dof: { farK: .4, maxBlur: 10 } } };
}, { name: 'quote1' });
// 24) "…with the invulnerability of tanks." — LOW, slow: the hero emu marches at the lens like a tank
shot(K.invuln - .14, (T, t) => {
  reset(t, 'gold', 'farm', [0, 0, -30]);
  emu(HERO, t, { run: { from: [0, -36], to: [0, -31.5], t0: K.invuln - .3, t1: K.tanks + .8, walk: true }, expr: 'angry' });
  const z = HERO.position.z;
  EMUS.slice(1, 7).forEach((e, i) => { e.position.set((i - 2.5) * 2.2, 0, z - 3 - (i % 3) * 1.5); emu(e, t, { trot: { walk: true }, expr: 'angry', face: 0 }); });
  const rig = mv([[.2, 1.05, -27.4], [0, 1.75, -34], 40], [[.2, 1.0, -28.0], [0, 1.85, -34], 36], { dur: 1.8 });
  runCam(rig, T, null, { hh: .4 }, t, { t0: K.tanks, amount: .14 }); post(t, 'quote2'); return { focus: 4, fx: { ...OUT('#F2C8A0'), dof: { farK: .3, maxBlur: 10 } } };
}, { name: 'quote2' });
// K) "History calls it the Great Emu War. The emus? They're still there." — ONE CRANE: from high over the golden
//    victory herd straight down onto the emu in the Major's hat, standing on the ammo crates.
const PATH_K = camPath([[K.history - .14, [0, 13, -16], [0, 2, -52], 44], [K.war, [1.8, 4.2, -29], [0, 1.8, -44], 44], [K.emusQ, [1.0, 1.9, -35.2], [.5, 1.75, -40.6], 46], [DUR, [.9, 1.85, -35.6], [.55, 1.75, -40.6], 44]]);
shot(K.history - .14, (T, t) => {
  reset(t, 'gold', 'farm', [0, 0, -45]);
  EMUS.slice(1).forEach((e, i) => { e.position.set(-15 + (i % 15) * 2.1 + (i % 2) * .6, 0, -52 - Math.floor(i / 15) * 2.6); emu(e, t, { mode: i % 4 ? 'idle' : 'alert', expr: 'happy', face: (i % 3 - 1) * .3 }); });
  crowd(t, 120, i => [-36 + (i % 40) * 1.8 + (Math.floor(i / 40) % 2), -56 - Math.floor(i / 40) * 2.4, 0, (i % 5 - 2) * .2]);
  HERO.position.set(0, 0, -40); EHAT.visible = true; PR.boxes[0].visible = PR.boxes[1].visible = true; PR.boxes[0].position.set(-.3, .16, -40); PR.boxes[1].position.set(.3, .16, -40); PR.boxes[0].rotation.y = PR.boxes[1].rotation.y = .35; emu(HERO, t, { mode: 'idle', expr: [[0, 'smug'], [K.still, 'happy']], face: .35, tilt: .12, hop: K.still - .05, wings: t > K.emusQ + .05 ? 'salute' : null }); HERO.position.y += .32;
  MAJ.position.set(1.05, 0, -41.4); MAJ.userData.rig.hat.visible = false; act(MAJ, t, { pose: [[0, 'shrug'], [K.emusQ + .35, 'salute']], expr: [[0, 'confused'], [K.emusQ + .35, 'sad']], face: -.5 });
  runPath(PATH_K, t, T); post(t, 'end'); return { focus: t < K.war ? 18 : 5, fx: OUT('#F2C8A0') };
}, { name: 'end' });

export const SHOTS = shots;
export function neededCards() { return []; }
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, name: s.name }));
