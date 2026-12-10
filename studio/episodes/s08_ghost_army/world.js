// Short S08 — "The Army Made of Air" (US Ghost Army, 23rd HQ Special Troops, 1944-45)
// New in S08 (reference study, user: "learn everything from the two refs"): engine3d/military.js (vehicles, camp,
// bocage, paper explainer boards), shot grammar quota (macro / low hero / POV / aerial every ~10 s), per-set grade +
// card tint (day / dusk / night / dawn moods), hard cuts by default, binocular POV mask, inflatable gags.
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
import { buildSets, VILLAGE, RHINE, INSIDE, PAPER, LIFT, CAMP, ARMY } from './sets.js';

const { THREE, scene, cam, bloom, renderer, clamp, lerp, ease, hash, V, missingCards } = core;
const PI = Math.PI, TAU = PI * 2;

// ================= timeline helpers (word-keyed) =================
export const TL = window.TL;
export const CAPTION_MIN_START = .45;   // keep the cold-open image caption-free
export const OUTLINE = { thickness: 3.4, minAlpha: .7, fadeNear: 10, fadeFar: 90, thinFar: .8, depthK: .025, normalK: .18 };
const segOf = (sb) => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const findW = (sb, prefix, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(prefix) && ++k === n) return w; throw new Error(`word not found: ${sb} "${prefix}" #${n}`); };
const word = (sb, prefix, n = 1) => findW(sb, prefix, n).start;
const wend = (sb, prefix, n = 1) => findW(sb, prefix, n).end;
const segStart = sb => segOf(sb).words[0].start;
const DUR = TL.duration;
const TALK = CA.wordsToTalk(TL.segments.flatMap(g => g.words), 0, DUR);

const K = {
  nineteen: word('hook.a', 'nineteen'), frenchmen: word('hook.a', 'frenchmen'), bicycles: word('hook.a', 'bicycles'), saw: word('hook.a', 'saw'), four: word('hook.a', 'four'), lift: word('hook.a', 'lift'), forty: word('hook.a', 'forty', 2), tank0: word('hook.a', 'tank'),
  guard: segStart('hook.b'), shrugged: word('hook.b', 'shrugged'), americans: word('hook.b', 'americans'), very: word('hook.b', 'very'), strong: word('hook.b', 'strong'),
  reveal: segStart('reveal.a'), rubber: word('reveal.a', 'rubber'), weighed: word('reveal.a', 'weighed'), ninety: word('reveal.a', 'ninety'), pounds: word('reveal.a', 'pounds'),
  these: segStart('unit.a'), ghost: word('unit.a', 'ghost'), eleven: word('unit.a', 'eleven'), artists: word('unit.a', 'artists'), painters: word('unit.a', 'painters'), fashion: word('unit.a', 'fashion'), designers: word('unit.a', 'designers'),
  job0: segStart('unit.b'), enemy: word('unit.b', 'enemy'), see: word('unit.b', 'see'), armyW: word('unit.b', 'army'), wasnt: word('unit.b', "wasn't"), there: word('unit.b', 'there'),
  overnight: segStart('gear.a'), pumped: word('gear.a', 'pumped'), tanks: word('gear.a', 'tanks'), trucks: word('gear.a', 'trucks'), cannons: word('gear.a', 'cannons'), then: word('gear.a', 'then'), bulldozer: word('gear.a', 'bulldozer'), fake: word('gear.a', 'fake'), tracks: word('gear.a', 'tracks'),
  after: segStart('sound.a'), giant: word('sound.a', 'giant'), speakers: word('sound.a', 'speakers'), blasted: word('sound.a', 'blasted'), recorded: word('sound.a', 'recorded'), engines: word('sound.a', 'engines'), bridge: word('sound.a', 'bridge'), loud: word('sound.a', 'loud'), fifteen: word('sound.a', 'fifteen'), miles: word('sound.a', 'miles'),
  radio: segStart('radio.a'), faked: word('radio.a', 'faked'), chatter: word('radio.a', 'chatter'), actors: word('radio.a', 'actors'), generals: word('radio.a', 'generals'), talked: word('radio.a', 'talked'), loudly: word('radio.a', 'loudly'), cafes: word('radio.a', 'cafes'),
  from: segStart('count.a'), normandy: word('count.a', 'normandy'), rhineW: word('count.a', 'rhine'), staged: word('count.a', 'staged'), twenty: word('count.a', 'twenty'), shows: word('count.a', 'shows'),
  biggest0: segStart('rhine.a'), march: word('rhine.a', 'march'), rhine2: word('rhine.a', 'rhine'), faked2: word('rhine.a', 'faked'), two: word('rhine.a', 'two'), divisions: word('rhine.a', 'divisions'),
  germans: segStart('rhine.b'), shifted: word('rhine.b', 'shifted'), defenses: word('rhine.b', 'defenses'), balloons: word('rhine.b', 'balloons'),
  whileW: segStart('rhine.c'), real: word('rhine.c', 'real'), crossed: word('rhine.c', 'crossed'), somewhere: word('rhine.c', 'somewhere'), light: word('rhine.c', 'light'), losses: word('rhine.c', 'losses'),
  saved0: segStart('saved.a'), tricks: word('saved.a', 'tricks'), saved: word('saved.a', 'saved'), thousands: word('saved.a', 'thousands'), lives: word('saved.a', 'lives'),
  secret0: segStart('secret.a'), top: word('secret.a', 'top'), secret: word('secret.a', 'secret'), nineteen2: word('secret.a', 'nineteen'),
  turns: segStart('end.a'), americans2: word('end.a', 'americans'), really: word('end.a', 'really'), strong2: word('end.a', 'strong'), just: word('end.a', 'just'), not: word('end.a', 'not'), tanksE: word('end.a', 'tanks'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .6); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#D8E4F0', 160, 800);
const keyL = new THREE.PointLight('#FFC880', 0, 10, 1.6); scene.add(keyL);

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX, K });
SETS.bindLights(sun, hemi);
scene.updateMatrixWorld(true);
const { CO, CY, VI, RH, IN, PA, Y } = SETS;
cam.far = 1600; cam.updateProjectionMatrix();
VFX.init(scene, cam);

// contact blobs
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .55, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [...CY.rows, CY.cyc1, CY.cyc2, ...CY.lifters, CY.guard, CY.painter, CY.designer, CY.sketcher, CY.sarge, ...CY.campers, ...CY.armyGIs, CY.halfGI, CY.halfGI2, ...CY.cheer,
  VI.general, VI.aide, VI.spy, VI.waiter, ...VI.locals, ...VI.walkers, ...RH.scouts, ...RH.gis, ...RH.boats.flatMap(b => b.userData.crew), IN.radioman, IN.radioman2];
for (const c of CARDS) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); b.rotation.x = -PI / 2; b.userData.noOutline = true; b.renderOrder = 1; b.scale.set(c.hgt * .5, c.hgt * .22, 1); c.parent.add(b); c.blob = b; c.home = c.position.clone(); c.role0 = c.role; }
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// hand props (3D, follow CA.handLocal): paint brush, sketchbook, tape measure, microphone, notebook, tray
const handM = c => new THREE.MeshStandardMaterial({ color: c, roughness: .6 });
const brush = new THREE.Group(); { const h = new THREE.Mesh(new THREE.CylinderGeometry(.012, .016, .32, 6), handM('#8A5A2A')); h.rotation.z = .9; brush.add(h); const tip = new THREE.Mesh(new THREE.ConeGeometry(.02, .07, 6), handM('#C8202A')); tip.position.set(.14, .1, 0); tip.rotation.z = -.68; brush.add(tip); }
const sketch = new THREE.Mesh(new THREE.BoxGeometry(.3, .22, .02), handM('#F2ECDC'));
const tape = new THREE.Mesh(new THREE.BoxGeometry(.9, .04, .005), handM('#E8C84A'));
const mic = new THREE.Group(); { const s = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, .16, 6), handM('#2A2A26')); mic.add(s); const h = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), handM('#5A5A50')); h.position.y = .1; mic.add(h); }
const note = new THREE.Mesh(new THREE.BoxGeometry(.16, .22, .02), handM('#E8E0C8'));
const tray = new THREE.Group(); { const p = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .02, 12), handM('#B8B8B0')); tray.add(p); for (let i = 0; i < 2; i++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(.04, .03, .12, 8), handM('#F2ECDC')); g.position.set(-.07 + i * .14, .07, 0); tray.add(g); } }
const HP = [brush, sketch, tape, mic, note, tray]; HP.forEach(o => scene.add(o));
function hold(o, c, pose, side = 'r', off = [0, 0, .04]) { o.visible = true; const w = CA.handWorld(THREE, c, pose, side); o.position.copy(w).add(V(...off)); o.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z); }

// binocular POV mask (camera-attached overlay, portrait aspect: two overlapping circles)
const maskTex = core.canvasTex(540, 960, (c, W, H) => { c.fillStyle = '#05060A'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out'; c.filter = 'blur(14px)';
  c.fillStyle = '#000'; for (const x of [.3, .7]) { c.beginPath(); c.ellipse(W * x, H * .48, W * .36, H * .34, 0, 0, TAU); c.fill(); }
  c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(20,20,20,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * .5, H * .38); c.lineTo(W * .5, H * .58); c.moveTo(W * .38, H * .48); c.lineTo(W * .62, H * .48); c.stroke();
  for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(W * .5 + k * 18, H * .48 - 6); c.lineTo(W * .5 + k * 18, H * .48 + 6); c.stroke(); } });
const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maskTex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
mask.userData.noOutline = true; mask.renderOrder = 999; mask.frustumCulled = false; scene.add(mask);
function placeMask() { const d = .3, h = 2 * d * Math.tan(cam.fov * PI / 360); mask.scale.set(h * cam.aspect * 1.02, h * 1.02, 1); mask.position.copy(cam.position).add(V(0, 0, -d).applyQuaternion(cam.quaternion)); mask.quaternion.copy(cam.quaternion); }

// ================= grade per mood (refs: saturated, contrasty, warm highlights / cool shadows; night = blue + lanterns)
const GR = {
  morning: { exp: 1.0, contrast: 1.17, sat: 1.26, gain: 1.0, lift: .02, vig: .26, tint: [1.08, 1.0, .9] },
  golden: { exp: 1.02, contrast: 1.18, sat: 1.3, gain: 1.0, lift: .02, vig: .3, tint: [1.12, 1.0, .84] },
  day: { exp: 1.0, contrast: 1.16, sat: 1.24, gain: 1.0, lift: .015, vig: .24, tint: [1.03, 1.0, .96] },
  dusk: { exp: .98, contrast: 1.16, sat: 1.2, gain: 1.0, lift: .02, vig: .3, tint: [1.06, .97, .98] },
  night: { exp: 1.05, contrast: 1.14, sat: .92, gain: 1.0, lift: .02, vig: .38, tint: [.84, .93, 1.16] },
  village: { exp: 1.0, contrast: 1.15, sat: 1.22, gain: 1.0, lift: .02, vig: .32, tint: [1.06, .98, .96] },
  rhine: { exp: 1.02, contrast: 1.18, sat: 1.32, gain: 1.0, lift: .01, vig: .28, tint: [1.08, 1.0, .9] },
  inside: { exp: 1.05, contrast: 1.15, sat: 1.18, gain: 1.0, lift: .02, vig: .38, tint: [1.08, .99, .92] },
  paper: { exp: 1.0, contrast: 1.04, sat: 1.06, gain: 1.0, lift: 0, vig: .18, tint: [1, 1, 1] },
};
function grade(name) { const g = GR[name], u = core.grade.uniforms; renderer.toneMappingExposure = g.exp; u.contrast.value = g.contrast; u.sat.value = g.sat; u.gain.value = g.gain; u.lift.value = g.lift; u.vignette.value = g.vig; u.tint.value.set(...g.tint); }

// ================= state =================
let curL = null;
const tankHome = CY.liftTank.position.clone(), tankRot = CY.liftTank.rotation.clone();
function reset(t, light, at = null) {
  const L = SETS.use(light, at); curL = L; core.cardLight.rimCol.value.set(L.c); grade(light); SETS.update(t);
  for (const c of CARDS) { c.visible = false; c.position.copy(c.home); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.fixedYaw = null; c.role = c.role0; c.userData.noBlob = false;
    c.material.color.setRGB(1.04 * L.tint[0], 1.04 * L.tint[1], 1.04 * L.tint[2]); c.renderOrder = 0; c.material.depthTest = true; }
  HP.forEach(o => o.visible = false); mask.visible = false; if (cam.view && cam.view.enabled) cam.clearViewOffset(); hideHelmets(); ghostArmy(1);
  keyL.intensity = 0; keyL.distance = 10; keyL.color.set('#FFC880'); bloom.strength = .38; bloom.threshold = .92; bloom.radius = .6;
  CY.liftTank.position.set(tankHome.x, 0, tankHome.z); CY.liftTank.rotation.copy(tankRot); CY.liftTank.scale.setScalar(1); CY.liftTank.userData.ao.visible = true; CY.liftTank.scale.setScalar(1); CY.liftTank.userData.inflate(1); CY.liftTank.userData.wobble(0, -9);
  CO.inflTank.userData.inflate(1); CO.inflTank.userData.wobble(0, -9); CO.popTruck.visible = CO.popCannon.visible = false;
  CO.army.forEach(o => { o.userData.wobble?.(0, -9); }); CO.tracks.userData.reveal(1); CO.dozer.position.set(-34, 0, 14);
  [CY.bike1, CY.bike2].forEach((b, i) => { b.visible = ['day', 'morning'].includes(light); b.position.set(cycX(i, 0), 0, cycZ(i)); b.rotation.y = PI; }); CY.liftTank.visible = ['day', 'morning', 'golden'].includes(light);
  CO.half.userData.horns.forEach((h, i) => { h.position.y = 2.55 + i * .02; });
  RH.guns.forEach(g => g.rotation.y = -PI / 2); CO.army.forEach(o => o.visible = true); CO.tracks.visible = true; RH.dummies.forEach(o => o.visible = true); RH.boats.forEach((b, i) => b.position.x = 125 + i * 9);
  IN.folder.userData.stamp(0);
}
const act = (c, t, spec) => { c.visible = true; return CA.act(c, t, { role: c.role, ...spec }); };
function post(t, group) {
  cam.updateMatrixWorld();
  for (const c of CARDS) {
    if (!c.visible) { c.blob.visible = false; continue; }
    const w = c.getWorldPosition(V(0, 0, 0));
    if (w.distanceTo(cam.position) < 1.0) { c.visible = false; c.blob.visible = false; continue; }
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - w.x, cam.position.z - w.z) - (c.parent.rotation?.y || 0) - (c.parent.parent?.rotation?.y || 0);
    c.blob.visible = !c.userData.noBlob; c.blob.position.set(c.position.x, c.position.y + .03, c.position.z); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  if (mask.visible) placeMask();
  { // S08 premium card light: lit side + rim follow the real sun direction in screen space
    const sd = sun.position.clone().sub(sun.target.position).normalize(), right = V(1, 0, 0).applyQuaternion(cam.quaternion), fwd = V(0, 0, -1).applyQuaternion(cam.quaternion);
    core.cardLight.dir.value = clamp(sd.dot(right) * 2.2, -1, 1) || .5;
    const back = Math.max(0, sd.dot(fwd)); core.cardLight.rim.value = curL === SETS.LIGHT.paper ? 0 : (.35 + .55 * back) * (curL?.rimK ?? 1); core.cardLight.shade.value = curL?.shadeK ?? .16; }
  VFX.update(t, group);
}
function runCam(rig, T, keep = null, ko = {}, t = null, punch = null) { R.run(cam, rig, T, R.handheld(T + 3.1, R.DEFAULTS.handheld.amp * (ko.hh ?? 1))); if (keep) DR.keepInFrame(cam, keep, ko); if (punch && t != null) VFX.applyCam(cam, VFX.zoomPunch(t, punch.t0, { amount: punch.amount ?? .25 })); if (core.camHook) core.camHook(cam); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const dollyS = (st, scale, dur) => R.dolly({ from: st.pos, look: st.look, fov0: st.fov, scale, dur });
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: o.cut ?? true, travel: o.travel ?? null, travelBack: o.travelBack, travelArc: o.travelArc, fx: o.fx || 'exteriorDay', name: o.name || '' }); }
const W = (set, x, y, z) => V(set[0] + x, set[1] + y, set[2] + z);
const wp = c => c.getWorldPosition(V(0, 0, 0));
const headOf = c => { const w = wp(c); return V(w.x, w.y + c.hgt * .78, w.z); };
const OUT_FX = (col, d = .0022, o = {}) => ({ fog: { color: col, density: d, start: 30, max: .32, skyFog: .1 }, dof: { farK: .32, maxBlur: 9, ...o } });
const DAY_FX = { ...OUT_FX('#B8D0EC', .0018), fog: { color: '#B8D0EC', density: .0018, start: 40, max: .28, skyFog: 0 } }, DUSK_FX = OUT_FX('#C89AA8', .003), NIGHT_FX = OUT_FX('#1A2448', .006), DAWN_FX = { ...OUT_FX('#E8D8B8'), fog: { color: '#E8D8B8', density: .0018, start: 40, max: .28, skyFog: 0 } }, VIL_FX = OUT_FX('#7A6A8A', .006);
const MORN_FX = { ...DAY_FX, fog: { color: '#F2DCC6', density: .0016, start: 40, max: .24, skyFog: 0 } }, GOLD_FX = { ...DAY_FX, fog: { color: '#F2CC9C', density: .0011, start: 50, max: .18, skyFog: 0 } };
const MACRO_FX = (col = '#C8DCEC') => ({ fog: { color: col, density: .002, start: 30, max: .3 }, dof: { farK: 1.0, nearK: 1.6, maxBlur: 26 } });
const IN_FX = { dof: { farK: .45, maxBlur: 12 } };
const PAPER_FX = { fog: { enabled: false }, dof: { enabled: false } };
// shot grammar (refs): macro (0.4-0.9 m, fov 22-28, deep blur), lowHero (lens 0.3-0.6 m above ground, looking up), aerial
const lowHero = (target, { d = 4, yaw = 0, h = .4, lookY = 1.6, fov = 50, push = 1.15, dur = 2.5 } = {}) => {
  const p = V(target.x + Math.sin(yaw) * d, h, target.z + Math.cos(yaw) * d); return dollyS({ pos: p.toArray(), look: [target.x, lookY, target.z], fov }, push, dur); };
const macro = (pt, { d = .7, yaw = 0, dy = .05, fov = 26, push = 1.2, dur = 2 } = {}) => {
  const p = V(pt.x + Math.sin(yaw) * d, pt.y + dy, pt.z + Math.cos(yaw) * d); return dollyS({ pos: p.toArray(), look: pt.toArray(), fov }, push, dur); };

// ================= VFX (word-keyed, group = shot name) =================
const L0 = V(...LIFT);
VFX.label(K.nineteen + .05, V(14, 4.6, -1.5), '1944', { ss: 10, size: .9, dur: 1.4, color: '#FFFFFF', group: 'hook1' });
VFX.label(K.frenchmen + .05, V(16, 6.2, -3.4), 'FRANCE', { ss: 10, size: .55, dur: 1.0, color: '#FFE14A', group: 'hook1' });

VFX.emphasis(K.four + .05, V(L0.x, 4.3, L0.z), 'exclaim', { size: .45, dur: .8, group: 'hook3' });
VFX.label(K.forty, V(L0.x, 5.2, L0.z), '40 TONS?!', { ss: 10, size: .95, dur: 1.4, color: '#FF4A3A', group: 'hook2' });
VFX.emphasis(K.forty + .1, V(5.45, 2.3, -2.25), 'shock', { size: .45, dur: .9, group: 'hook2' });
VFX.emphasis(K.shrugged, V(.4, 2.3, -2.4), 'question', { size: .3, dur: .7, group: 'guard' });
VFX.label(K.strong, V(.4, 2.75, -2.4), 'VERY STRONG', { ss: 10, size: .6, dur: 1.0, color: '#FFE14A', group: 'guard' });
VFX.emphasis(K.strong + .05, V(.2, 2.0, -2.2), 'stars', { size: .4, dur: .9, group: 'guard' });
VFX.label(K.rubber + .02, V(L0.x + .5, 2.1, L0.z + 1.6), 'RUBBER!', { ss: 10, size: .7, dur: 1.0, color: '#FF4A3A', group: 'poke' });
VFX.impactBurst(K.rubber - .05, V(L0.x + .4, 1.0, L0.z + 1.4), { scale: .35, sparks: 6, puffs: 2, group: 'poke' });
VFX.label(K.ghost, W(CAMP, -12, 6, -8), 'GHOST ARMY', { ss: 10, size: 1.0, dur: 1.8, color: '#FFE14A', group: 'ghost' });
VFX.label(K.eleven, W(CAMP, -12, 4.4, -8), '', { ss: 10, count: [0, 1100], suffix: ' MEN', size: .8, dur: 1.4, countDur: .3, color: '#FFE14A', group: 'ghost' });
VFX.label(K.artists + .35, W(CAMP, -4.6, 2.3, 0), 'ARTISTS', { ss: 10, size: .8, dur: .9, color: '#FFE14A', group: 'artists' });
VFX.label(K.designers, W(CAMP, -9.4, 2.7, -3.4), 'DESIGNERS', { ss: 10, size: .8, dur: 1.0, color: '#FFE14A', group: 'artists' });
VFX.iconPop(K.painters, W(CAMP, -3, 2.3, 1.6), 'heart', { size: .25, dur: .8, group: 'artists' });
VFX.screenFlash(K.wasnt - .05, { color: '#FFFFFF', hold: .066, dur: .1, peak: .8, group: 'job' });
for (const [x, z] of [[-22, 8], [-11, 8], [0, 8], [11, 8], [-19, -2], [-8, -2], [3, -2], [-22, -12], [-11, -12]]) VFX.cartoonSmoke(K.wasnt - .05, W(ARMY, x, .8, z), { n: 6, spread: 1.6, dur: .15, life: .7, size: 1.1, group: 'job' });
VFX.label(K.wasnt + .1, W(ARMY, 2, 5, -4), 'NOT REALLY THERE', { ss: 10, size: 1.3, dur: 1.2, color: '#B8E0FF', group: 'job' });

VFX.cartoonSmoke(K.tanks + .1, W(CAMP, -8.4, 1.2, -4.0), { scale: .5, group: 'pump' });
VFX.label(K.pumped, W(CAMP, -11, 3.2, -5.5), 'PSSHHH!', { ss: 10, size: .9, dur: .9, color: '#7CE0FF', group: 'pump' });
VFX.label(K.trucks + .05, W(CAMP, -14.5, 4.2, -1.5), '+ TRUCKS', { ss: 10, size: .7, dur: 1.0, color: '#FFE14A', group: 'pop2' });
VFX.label(K.cannons + .05, W(CAMP, -5.2, 3.0, -1.2), '+ CANNONS', { ss: 10, size: .7, dur: .8, color: '#FFE14A', group: 'pop2' });
VFX.dustTrail(K.then, K.after, t => dozerAt(t).p, { group: 'dozer' });
VFX.label(K.fake + .05, W(ARMY, 0, 5, 0), 'FAKE TRACKS', { ss: 10, size: .7, dur: 1.0, color: '#FFE14A', group: 'dozer' });
for (let i = 0; i < 7; i++) VFX.ringPulse(K.speakers + i * .35, V(-9.2, 3.0, -14.7), { size: 4.5 + i * 1.2, color: '#FFC070', group: 'night1' });
VFX.label(K.engines, V(-8.5, 4.4, -15), 'VROOOM!', { ss: 10, size: 1.3, tilt: .12, dur: Math.min(.9, K.bridge - K.engines + .1), color: '#FFB84A', group: 'horn' });
VFX.label(K.bridge + .1, V(-8.2, 3.4, -15), 'CLANG! BANG!', { ss: 10, size: 1.05, tilt: -.1, dur: 1.0, color: '#FF8A3A', group: 'horn' });
for (let i = 0; i < 5; i++) VFX.ringPulse(K.recorded + i * .3, V(-9.2, 3.0, -14.7), { size: 3.5 + i * 1.6, color: '#FFC070', group: 'horn' });
for (let i = 0; i < 5; i++) VFX.ringPulse(K.loud + i * .35, V(-8.4, 3, -15.2), { size: 14 + i * 5, dur: .9, color: '#FFC070', group: 'scout' });
VFX.label(K.loud, V(-58, 3.4, 30), '', { ss: 10, count: [0, 15], suffix: ' MILES', size: .8, dur: K.miles - K.loud + 1.0, countDur: K.fifteen - K.loud + .05, color: '#FFE14A', group: 'scout' });
VFX.emphasis(K.loud, V(-58.5, 2.3, 31.6), 'sweat', { size: .3, dur: 1.0, group: 'scout' });
VFX.label(K.chatter - .1, W(INSIDE, .5, 2.0, -1.3), '"TANKS MOVING NORTH!"', { ss: 10, size: 1.0, color: '#FFFFFF', dur: 1.0, color: '#FFFFFF', group: 'radio' });
VFX.iconPop(K.faked + .05, W(INSIDE, .4, 1.4, -2.2), 'bolt', { size: .25, dur: .8, group: 'radio' });
VFX.label(K.generals + .05, W(VILLAGE, -1.3, 2.3, -3.0), 'GENERAL?', { ss: 10, size: .8, dur: 1.0, color: '#FFE14A', group: 'cafe' });
VFX.emphasis(K.loudly, W(VILLAGE, 3.8, 2.2, -4.5), 'exclaim', { size: .3, dur: .8, group: 'cafe' });
VFX.label(K.march, W(RHINE, 0, 26, -30), 'MARCH 1945', { ss: 10, size: .9, dur: 1.15, color: '#FFFFFF', group: 'rhine1' });
VFX.label(K.rhine2 - .2, W(RHINE, 0, 14, -39), 'THE RHINE', { ss: 10, size: .8, dur: 1.0, color: '#B8E0FF', group: 'rhine1' });
VFX.label(K.faked2 + .28, W(RHINE, 0, 6, 14), '2 DIVISIONS', { ss: 10, size: .75, dur: 1.2, color: '#FFE14A', group: 'rhine2' });
VFX.emphasis(K.defenses + .2, W(RHINE, 11.3, 4.6, -79.4), 'question', { size: .45, dur: .9, group: 'guns' });
VFX.label(K.balloons, W(RHINE, 10.8, 4.8, -76), 'BALLOONS?!', { ss: 10, size: 1.0, dur: 1.0, color: '#FF4A3A', group: 'guns' });
VFX.label(K.real, W(RHINE, 128, 3.4, -24), 'THE REAL ARMY →', { ss: 10, size: 1.05, dur: 1.0, color: '#7CFF6A', group: 'boats' });
VFX.iconPop(K.light + .05, W(RHINE, 134, 2.6, -26), 'check', { size: .45, dur: 1.0, group: 'boats' });
for (let i = 0; i < 6; i++) VFX.iconPop(K.thousands + i * .08, V(-6 + i * 2.2, 3.2 + (i % 2) * .4, -14), 'heart', { size: .35, dur: 1.2, rise: 1.2, group: 'cheer' });
VFX.confetti(K.saved, V(0, 6, -14), { n: 50, group: 'cheer' });
VFX.label(K.saved + .1, V(-1, 3.3, -12), 'THOUSANDS OF LIVES', { ss: 10, size: 1.25, dur: 1.4, color: '#FFE14A', group: 'cheer' });
VFX.impactBurst(K.secret, W(INSIDE, 30, .9, -.5), { scale: .45, sparks: 10, puffs: 4, group: 'secret' });
VFX.label(K.nineteen2, W(INSIDE, 30, 1.25, -1.2), 'UNTIL 1996', { ss: 10, size: .7, dur: 1.4, color: '#FFFFFF', group: 'secret' });
VFX.emphasis(K.strong2, V(-1, 3.6, -6.5), 'stars', { size: .5, dur: 1.0, group: 'end1' });
VFX.label(K.not + .1, V(-1, 4.8, -6.5), 'PSSSHHH…', { ss: 10, size: .7, dur: 1.4, color: '#FFFFFF', group: 'end2' });
VFX.cartoonSmoke(K.not + .2, V(.6, 1.0, -6.0), { scale: .6, group: 'end2' }); VFX.impactBurst(K.not + .35, V(-1, 1.0, -6.0), { scale: .5, sparks: 0, puffs: 6, group: 'end2' });

// ======================================================================================
// SHOTS
// ======================================================================================
// cyclists ride west along the road and brake at the gap
const cycX = (i, t) => { const stop = 3.6 + i * 1.4, x0 = 13 + i * 2, v = 3.2; const tb = K.saw + .1; const xb = x0 - v * tb; if (t < tb) return x0 - v * t; const d = t - tb, dec = Math.min(d, .7); return Math.max(stop, xb - v * dec + v * dec * dec / 1.4); };
const cycZ = i => i ? -.55 : .6;
function bikes(t) { [CY.bike1, CY.bike2].forEach((b, i) => { const x = cycX(i, t); b.position.set(x, 0, cycZ(i)); b.rotation.y = PI; b.userData.wheels.forEach(w => w.rotation.z = x / .33); b.visible = true; });
  [CY.cyc1, CY.cyc2].forEach((c, i) => { const x = cycX(i, t), xq = cycX(i, t - .05), moving = Math.abs(x - xq) > .01;
    act(c, t, { walk: moving ? { from: [xq, cycZ(i)], to: [x, cycZ(i)], t0: t - .05, t1: t, cadence: 2.6, bob: .01 } : null, expr: t < K.lift - .1 ? (i ? 'happy' : 'neutral') : t < K.guard ? 'shocked' : 'surprised', pose: t < K.lift ? 'idle' : i ? 'cheeks' : 'point', gaze: t > K.saw ? 'U' : '', shake: { t0: K.forty, t1: K.forty + .4, amp: .01 } });
    c.position.set(x + .05, .32, cycZ(i) + .02); }); }
// the four GIs carry the rubber tank overhead (they stroll, the tank sways)
function lifters(t, o = {}) { CY.liftTank.userData.ao.visible = false; const sway = Math.sin(t * 2.2) * .03; CY.liftTank.position.set(tankHome.x + (o.dx || 0), 1.5 + Math.sin(t * 4.4) * .045 - .03 * Math.abs(Math.sin(t * 2.2)), tankHome.z); CY.liftTank.rotation.z = sway; CY.liftTank.rotation.x = Math.sin(t * 1.7) * .02;
  CY.lifters.forEach((c, i) => { act(c, t, { expr: o.expr ? o.expr[i % o.expr.length] : ['happy', 'smug', 'happy', 'proud'][i], pose: 'raise', gaze: o.gaze || '', hop: o.hop != null ? { t0: o.hop + i * .07, h: .04 } : null, lod: true }); c.position.y += .025 * Math.sin(t * 4.4 + i * 1.3); }); }

// 1) "In 1944, two Frenchmen on bicycles..." — LOW in the verge grass, the bikes roll past the lens (whoosh).
// 0) COLD OPEN: 0.45 s flash of the payoff image (four GIs holding a tank overhead) before the story starts.
shot(0, (T, t) => { const r = H3(K.lift + .45 + T - (K.saw - .12), K.lift + .45 + T); const p = T < .12 ? Math.sin(T / .12 * PI) : 0; CY.liftTank.position.y += .12 * p; CY.liftTank.scale.set(1 + .03 * p, 1 - .04 * p, 1 + .03 * p); return r; }, { name: 'cold' });
shot(.45, (T, t) => {
  reset(t, 'morning', [10, 0, 0]); bikes(t); lifters(t);
  const rig = DR.arcMove({ pos: [8.4, .6, 1.5], look: [12, 1.15, 1.1], fov: 42 }, { pos: [4.0, .75, 2.4], look: [3.5, 1.15, -2.5], fov: 46 }, { arc: -.8, rise: .1, dur: K.saw + .2 });
  runCam(rig, T + .45, [CY.cyc1, CY.cyc2], { x: [.06, .94], y: [.1, .74] }); post(t, 'hook1'); return { focus: Math.max(2.5, cycX(0, t) - 7), fx: MORN_FX };
}, { name: 'hook1' });

// 2) "...saw four American soldiers lift..." — swing round behind the cyclists: across the gap, GIs carry a TANK.
shot(K.forty - .15, (T, t) => {
  reset(t, 'morning', [2, 0, -5]); bikes(t); lifters(t, { expr: ['happy', 'smug', 'happy', 'proud'] });
  CY.cyc1.visible = false; CY.bike1.visible = false; CY.bike2.position.set(5.6, 0, -2.4); CY.bike2.rotation.y = PI + .9;
  act(CY.cyc2, t, { expr: t < K.forty + .05 ? 'surprised' : 'shocked', pose: t < K.forty + .05 ? 'idle' : 'cheeks', gaze: 'L', shake: { t0: K.forty + .05, t1: K.forty + .6, amp: .012 }, hop: { t0: K.forty + .05, h: .05 } }); CY.cyc2.position.set(5.45, .3, -2.25);
  const rig = DR.arcMove({ pos: [8.0, 1.1, 1.9], look: [-1, 1.6, -9.5], fov: 34 }, { pos: [7.7, 1.05, 1.75], look: [-1, 1.7, -9.5], fov: 32 }, { arc: .3, rise: 0, dur: 1.2 });
  runCam(rig, T, null, { hh: .6 }); post(t, 'hook2'); return { focus: 4.8, fx: { ...MORN_FX, dof: { farK: .22, nearK: 1.4, maxBlur: 8 } } };
}, { name: 'hook2' });

// 3) "...a forty-ton tank." — LOW HERO under the tank: sky, sun, four grinning GIs holding it like a sofa.
const H3 = (T, t) => {
  reset(t, 'morning', [L0.x, 0, L0.z]); lifters(t, { expr: ['laugh', 'proud', 'excited', 'smug'], hop: K.lift + .05 });
  const rig = DR.arcMove({ pos: [6.6, .65, -7.4], look: [-1, 1.9, -9.6], fov: 62 }, { pos: [5.8, .6, -7.8], look: [-1, 2.0, -9.6], fov: 60 }, { arc: .4, rise: 0, dur: K.forty - K.saw });
  runCam(rig, T, CY.lifters, { x: [.05, .95], y: [.12, .7], maxFov: 62, extra: [V(L0.x - 3, 3.0, L0.z), V(L0.x + 3, 3.0, L0.z)], extraW: 1 }, t, { t0: K.lift, amount: .15 }); post(t, 'hook3'); return { focus: 4.6, fx: MORN_FX };
};
shot(K.saw - .12, H3, { name: 'hook3' });

// 4) "The guard just shrugged: 'Americans are very strong.'" — guard MCU, the cyclists' heads in the foreground.
shot(K.guard - .14, (T, t) => {
  reset(t, 'morning', [4, 0, -2]); bikes(K.forty + 1.5); lifters(t); CY.bike1.visible = CY.bike2.visible = false; CY.cyc1.visible = CY.cyc2.visible = false;
  CY.guard.position.set(.4, 0, -2.4);
  act(CY.guard, t, { expr: t < K.shrugged ? 'neutral' : t < K.americans ? 'smug' : t < K.strong ? 'smug' : 'proud', pose: t < K.shrugged ? 'hips' : t < K.americans ? 'shrug' : t < K.strong ? 'idle' : 'flex', talk: [[K.americans, wend('hook.b', 'strong')]], gaze: 'R', hop: { t0: K.strong, h: .04 } });
  act(CY.cyc1, t, { expr: 'shocked', pose: 'cheeks', gaze: 'R' }); act(CY.cyc2, t, { expr: t < K.strong ? 'suspicious' : 'surprised', pose: 'idle', gaze: 'R' });
  const rig = R.chain([{ at: 0, rig: DR.arcMove({ pos: [2.5, 1.72, 2.3], look: [.4, 1.5, -2.4], fov: 40 }, { pos: [2.1, 1.66, 2.2], look: [.4, 1.55, -2.4], fov: 35 }, { arc: .4, rise: 0, dur: 2.8 }) }]);
  runCam(rig, T, [CY.guard], { x: [.08, .92], y: [.06, .66] }, t, { t0: K.strong, amount: .12 }); post(t, 'guard'); return { focus: 6, fx: MORN_FX };
}, { name: 'guard' });

// 5) "The tank was rubber." — MACRO on the tank's flank: a GI pokes it, the whole thing wobbles like jelly.
shot(K.reveal - .14, (T, t) => {
  reset(t, 'morning', [L0.x, 0, L0.z]); CY.liftTank.userData.wobble(t, K.rubber - .05, 1.8);
  CY.lifters.forEach((c, i) => { c.position.set(L0.x - 3.6 + i * 1.6, 0, L0.z - 2.3 - (i % 2) * .4); act(c, t, { expr: t < K.rubber ? 'smug' : ['laugh', 'happy', 'laugh', 'excited'][i], pose: i % 2 ? 'hips' : 'idle', lod: true, gaze: 'R' }); });
  CY.guard.position.set(L0.x + 2.0, 0, L0.z + 2.1); act(CY.guard, t, { expr: t < K.rubber ? 'smug' : 'laugh', pose: t < K.rubber - .12 ? 'idle' : 'point', gaze: 'L' });
  const rig = dollyS({ pos: [4.6, 1.45, -3.9], look: [.4, 1.15, -8.0], fov: 42 }, 1.15, 1.4);
  runCam(rig, T, [CY.guard], { x: [.06, .94], y: [.08, .72] }, t, { t0: K.rubber, amount: .2 }); post(t, 'poke'); return { focus: 5, fx: MORN_FX };
}, { name: 'poke' });

// 6) "It weighed ninety-three pounds." — PAPER insert: ink drawing of the tank on one finger, 93 LB.
shot(K.weighed - .1, (T, t) => {
  reset(t, 'paper'); PA.weight.update(t); bloom.strength = 0;
  const rig = dollyS({ pos: W(PAPER, 0, .9, 23).toArray(), look: W(PAPER, 0, .9, 0).toArray(), fov: 40 }, 1.03, 1.6);
  runCam(rig, T, null, { hh: .3 }); post(t, 'paper1'); return { focus: 22, fx: PAPER_FX };
}, { name: 'paper1', fx: 'off' });

// 7) "These men were the Ghost Army: eleven hundred soldiers," — AERIAL crane down over camp + rubber army.
shot(K.these - .12, (T, t) => {
  reset(t, 'day', [CAMP[0] - 20, 0, CAMP[2] - 4]); DR.crowdAct(act, CY.campers, t, { expr: ['happy', 'smug', 'determined'] }); DR.crowdAct(act, CY.armyGIs, t, { expr: ['happy', 'neutral'] }); DR.crowdAct(act, CY.rows, t, { expr: ['proud', 'happy', 'smug'], hopAt: K.eleven, pose: t > K.eleven - .1 ? 'salute' : 'idle' });
  act(CY.painter, t, { expr: 'happy', pose: 'hold' }); act(CY.designer, t, { expr: 'determined', pose: 'hold_out' }); act(CY.sketcher, t, { expr: 'proud', pose: 'hold' });
  const rig = DR.arcMove({ pos: W(CAMP, 6, 9, 13).toArray(), look: W(CAMP, -24, 0, -14).toArray(), fov: 48 }, { pos: W(CAMP, 0, 2.1, 5.2).toArray(), look: W(CAMP, -18, 1.2, -12).toArray(), fov: 50 }, { arc: -1.5, rise: 0, dur: K.artists - K.these });
  runCam(rig, T); post(t, 'ghost'); return { focus: 8, fx: { ...DAY_FX, dof: { farK: .18, maxBlur: 5 } } };
}, { name: 'ghost' });

// 8) "...many of them artists, painters and fashion designers." — MACRO on the easel → pull back: painter at work,
//    the designer measures a rubber tank with a tape.
shot(K.artists - .25, (T, t) => {
  reset(t, 'day', CAMP); DR.crowdAct(act, CY.campers, t, { expr: ['happy', 'smug'] });
  act(CY.painter, t, { expr: t < K.painters ? 'determined' : 'proud', pose: 'hold', gaze: 'R' }); hold(brush, CY.painter, 'hold');
  act(CY.sketcher, t, { expr: 'happy', pose: 'hold', gaze: 'D' }); hold(sketch, CY.sketcher, 'hold');
  act(CY.designer, t, { expr: t < K.fashion ? 'suspicious' : 'proud', pose: 'hold_out', gaze: 'L' }); hold(tape, CY.designer, 'hold_out', 'l', [-.35, 0, .05]);
  const e = W(CAMP, -3.2, 1.25, 1.35);
  const rig = R.chain([{ at: 0, rig: DR.arcMove({ pos: e.clone().add(V(.5, .1, 1.5)).toArray(), look: e.clone().add(V(0, .1, 0)).toArray(), fov: 30 }, { pos: W(CAMP, 1.5, 1.7, 7.0).toArray(), look: W(CAMP, -5.5, 1.25, -1.2).toArray(), fov: 44 }, { arc: 1.2, rise: .3, dur: K.designers - K.artists + .5 }) }]);
  runCam(rig, T, T > .9 ? [CY.painter, CY.designer] : null, { x: [.04, .96] }); post(t, 'artists'); return { focus: T < .8 ? 1.58 : 6, fx: T < .8 ? { ...MACRO_FX(), dof: { farK: .6, nearK: .8, maxBlur: 14 } } : DAY_FX };
}, { name: 'artists' });

// 9) "Their job: make the enemy see an army that wasn't there." — round behind the sergeant: rows of rubber tanks.
shot(K.job0 - .12, (T, t) => {
  reset(t, 'day', [ARMY[0] + 10, 0, ARMY[2] + 10]); DR.crowdAct(act, CY.armyGIs, t, { expr: ['happy', 'smug', 'neutral'] });
  CO.army.forEach((o, i) => o.userData.wobble?.(t, K.there + i * .05, .8));
  { const d = t - K.wasnt + .05, hid = d > 0; CO.army.forEach(o => o.visible = !hid); CO.tracks.visible = !hid; }
  act(CY.sarge, t, { expr: t < K.enemy ? 'smug' : t < K.wasnt ? 'smug' : 'proud', pose: t < K.see ? 'hips' : 'point', gaze: 'L', talk: TALK });
  const sP = V(-14, 0, -14.5);
  const rig = DR.arcMove({ pos: [-10.4, 1.8, -12.0], look: [-15.2, 1.5, -16.4], fov: 46 }, { pos: [-15.2, 5.2, -18.4], look: [-34, 0, -32], fov: 56 }, { arc: -.4, rise: .3, dur: K.there - K.job0 + .3 });
  runCam(rig, T, null, { hh: .8 }); post(t, 'job'); return { focus: T < 1 ? 3 : 20, fx: DAY_FX };
}, { name: 'job' });

// 10) "Overnight they pumped up tanks, trucks and cannons," — DUSK, low by the compressor: the flat tank grows.
const inflK = t => clamp((t - K.pumped + .4) / (K.trucks - K.pumped + .3));
shot(K.overnight - .12, (T, t) => {
  reset(t, 'dusk', CAMP); keyL.position.copy(W(CAMP, -8.8, 2.4, -1.4)); keyL.intensity = 12; keyL.distance = 11; const u0 = inflK(t), k = u0 < 1 ? Math.min(1.12, ease(u0) * (1 + .12 * Math.sin(u0 * PI))) : 1; CO.inflTank.userData.inflate(k); if (k >= 1) CO.inflTank.userData.wobble(t, K.cannons + .4, .8);
  CY.designer.position.copy(V(-7.8, 0, -2.9));
  [[CO.popTruck, K.trucks], [CO.popCannon, K.cannons]].forEach(([o, k0]) => { const u = clamp((t - k0 + .05) / .35); o.visible = u > 0; o.scale.set(1 + .1 * Math.sin(u * PI), Math.max(.02, ease(u) * (1 + .25 * Math.sin(u * 9) * (1 - u))), 1 + .1 * Math.sin(u * PI)); }); act(CY.designer, t, { expr: t < K.tanks ? 'determined' : 'excited', pose: t < K.tanks ? 'hold' : 'raise', pump: { hz: 2 }, gaze: 'L' });
  CY.campers.slice(0, 3).forEach((c, i) => { c.position.copy(V(-7.8 + i * 1.2, 0, -7.2 + i * .3)); act(c, t, { expr: ['excited', 'laugh', 'happy'][i], pose: t < K.trucks ? 'idle' : 'clap', pump: { hz: 2.2 }, hop: { t0: K.cannons + i * .07, h: .05 }, lod: true }); });
  const rig = DR.arcMove({ pos: W(CAMP, -5.6, 1.7, 2.2).toArray(), look: W(CAMP, -10.5, .9, -5).toArray(), fov: 46 }, { pos: W(CAMP, -5.5, .9, 4.2).toArray(), look: W(CAMP, -11, 1.4, -5.3).toArray(), fov: 50 }, { arc: -1, rise: .2, dur: 3 });
  runCam(rig, T, [CY.designer], { x: [.14, .86], y: [.08, .74], extra: [W(CAMP, -11, 2.6, -5.5)], extraW: k }); post(t, 'pump'); return { focus: 6, fx: DUSK_FX };
}, { name: 'pump', fx: 'exteriorDay' });

// 10b) "...trucks and cannons," — wide on the dusk camp: a rubber truck and cannon pop up out of the grass.
shot(K.trucks - .1, (T, t) => {
  reset(t, 'dusk', CAMP); CO.inflTank.userData.inflate(1); CO.inflTank.userData.wobble(t, K.trucks - .2, .6);
  [[CO.popTruck, K.trucks], [CO.popCannon, K.cannons]].forEach(([o, k0]) => { const u = clamp((t - k0 + .05) / .3); o.visible = u > 0; o.scale.set(1 + .12 * Math.sin(u * PI), Math.max(.02, (1 - Math.pow(1 - u, 3)) * (1 + .3 * Math.sin(u * 8) * (1 - u))), 1 + .12 * Math.sin(u * PI)); });
  CY.campers.slice(0, 3).forEach((c, i) => { c.position.copy(V(-9.5 + i * 1.6, 0, 1.5 - i * .5)); act(c, t, { expr: ['excited', 'laugh', 'proud'][i], pose: 'raise', pump: { hz: 2.2 }, hop: { t0: K.cannons + i * .07, h: .06 }, lod: true }); });
  const rig = dollyS({ pos: W(CAMP, 1.5, 4.2, 9).toArray(), look: W(CAMP, -10.5, 1.0, -4).toArray(), fov: 50 }, 1.08, 1.2);
  runCam(rig, T, null, { hh: .8 }); post(t, 'pop2'); return { focus: 13, fx: DUSK_FX };
}, { name: 'pop2', fx: 'exteriorDay' });

// 11) "...then drove a bulldozer around to fake the tracks." — AERIAL follow of the bulldozer; tread marks appear.
const dozerPath = [[-34, 14], [-20, 12], [-6, 13], [8, 12], [24, 10], [32, 2], [26, -6], [10, -5]];
const dozerAt = t => { const u = clamp((t - K.then + .3) / 3.4) * (dozerPath.length - 1), i = Math.min(dozerPath.length - 2, Math.floor(u)), f = u - i; const a = dozerPath[i], b = dozerPath[i + 1]; return { p: W(ARMY, lerp(a[0], b[0], f), 0, lerp(a[1], b[1], f)), ry: -Math.atan2(b[1] - a[1], b[0] - a[0]), k: u / 14 }; };
shot(K.then - .12, (T, t) => {
  reset(t, 'day', [ARMY[0], 0, ARMY[2]]); const d = dozerAt(t); CO.dozer.position.copy(d.p.clone().sub(V(...ARMY))); CO.dozer.rotation.y = d.ry; CO.dozer.userData.wheels.forEach(w => w.rotation.z = -t * 3); CO.tracks.userData.reveal(d.k);
  DR.crowdAct(act, CY.armyGIs, t, { expr: ['laugh', 'smug'], hopAt: K.fake });
  const rig = () => { const k = ease(clamp((t - K.then) / 2.4)), off = V(lerp(7, 10, k), lerp(6.5, 5.5, k), lerp(9, 3, k)); return R.state(d.p.clone().add(off).toArray(), d.p.clone().add(V(0, .6, 0)).toArray(), 42); };
  runCam(rig, T); post(t, 'dozer'); return { focus: 11.5, fx: DAY_FX };
}, { name: 'dozer' });

// 12) "After dark, giant speakers on half-tracks blasted..." — NIGHT, LOW HERO on the sound truck against the stars.
shot(K.after - .12, (T, t) => {
  reset(t, 'night', [-8, 0, -15]); keyL.position.set(-6.4, 3.6, -13.2); keyL.intensity = 7; keyL.distance = 9; keyL.color.set('#FFD8A0');
  const on = t > K.giant; CO.half.userData.mouths.forEach((m, i) => { const p = on ? .5 + .5 * Math.abs(Math.sin(t * 14 + i)) : 0; m.material.emissiveIntensity = .25 + 1.1 * p; m.userData.halo.material.opacity = .85 * p; }); CO.half.userData.horns.forEach((h, i) => { h.position.y = 2.55 + i * .02 + (on ? Math.sin(t * 60 + i) * .02 : 0); });
  act(CY.halfGI, t, { expr: t < K.blasted ? 'determined' : 'excited', pose: t < K.blasted - .1 ? 'hold' : 'point', gaze: 'U', hop: { t0: K.blasted, h: .05 } });
  act(CY.halfGI2, t, { expr: t < K.blasted ? 'neutral' : 'scared', pose: t < K.blasted ? 'idle' : 'cheeks', shake: { t0: K.blasted, t1: K.blasted + .8, amp: .012 } });
  const rig = DR.arcMove({ pos: [1.6, 1.0, -6.4], look: [-8.4, 2.3, -15], fov: 50 }, { pos: [-1.6, 1.4, -8.6], look: [-8.2, 2.5, -15], fov: 46 }, { arc: .6, rise: 0, dur: 3 });
  runCam(rig, T, [CY.halfGI, CY.halfGI2], { x: [.05, .95], y: [.08, .76], extra: [V(-8.4, 3.4, -15.2), V(-11, 1, -15), V(-5, 1, -15)], extraW: 1 }, t, { t0: K.blasted, amount: .15 }); post(t, 'night1'); return { focus: 7, fx: NIGHT_FX };
}, { name: 'night1', fx: 'night' });

// 13) "...recorded tank engines and bridge building," — MACRO into the horn mouth: sound rings + VROOM / CLANG.
shot(K.recorded - .12, (T, t) => {
  reset(t, 'night', [-8, 0, -15]); keyL.position.set(-7, 3.4, -13); keyL.intensity = 2.5;
  CO.half.userData.mouths.forEach((m, i) => { const p = .5 + .5 * Math.abs(Math.sin(t * 14 + i)); m.material.emissiveIntensity = .25 + 1.1 * p; m.userData.halo.material.opacity = .85 * p; }); const h = CO.half.userData.horns[1]; CO.half.userData.horns.forEach((hh, i) => hh.position.y = 2.55 + i * .02 + Math.sin(t * 60 + i) * .025);
  const mouth = V(0, 0, 0); h.updateMatrixWorld(true); h.localToWorld(mouth.set(1.3, 0, 0));
  const dir = V(1, 0, 0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()));
  const rig = DR.arcMove({ pos: [-1.5, 2.6, -18.5], look: [-8.6, 2.6, -15], fov: 54 }, { pos: [-2.6, 2.2, -19.6], look: [-8.6, 2.7, -15], fov: 52 }, { arc: .6, rise: 0, dur: 2.2 });
  act(CY.halfGI, t, { expr: 'excited', pose: 'point', pump: { hz: 2 }, gaze: 'U' }); act(CY.halfGI2, t, { expr: 'scared', pose: 'cheeks', shake: { t0: K.recorded, t1: K.loud, amp: .01 } });
  runCam(rig, T, null, { hh: 1.2 }); VFX.applyCam(cam, VFX.zoomPunch(t, K.engines, { amount: .12 }), VFX.zoomPunch(t, K.bridge, { amount: .12 })); post(t, 'horn'); return { focus: 7, fx: NIGHT_FX };
}, { name: 'horn', fx: 'night' });

// 14) "...loud enough to hear fifteen miles away." — far away an enemy scout behind a haystack cups his ear.
const scoutC = CY.cheer[13]; const scoutP = V(-58, 0, 31.5);
shot(K.loud - .12, (T, t) => {
  reset(t, 'night', [-50, 0, 20]); scoutC.role = 'scout'; scoutC.position.copy(scoutP); scoutC.position.y = Y(scoutP.x, scoutP.z);
  act(scoutC, t, { expr: t < K.fifteen ? 'suspicious' : 'scared', pose: t < K.fifteen ? 'listen' : 'cheeks', gaze: 'R', shake: { t0: K.miles, t1: K.miles + .6, amp: .012 } });
  const rig = dollyS({ pos: scoutP.clone().add(V(-2.2, 1.55, -2.0)).toArray(), look: scoutP.clone().add(V(.4, 1.4, 0)).toArray(), fov: 46 }, 1.12, 2.2);
  runCam(rig, T, [scoutC], { x: [.12, .88], y: [.1, .72] }); post(t, 'scout'); return { focus: 3.2, fx: { ...NIGHT_FX, dof: { farK: .25, maxBlur: 6 } } };
}, { name: 'scout', fx: 'night' });

// 15) "Radio men faked chatter," — radio tent at night: push in to the operator with headphones + mic.
shot(K.radio - .12, (T, t) => {
  reset(t, 'inside', INSIDE); keyL.position.copy(W(INSIDE, -.8, 1.6, -1.6)); keyL.intensity = 3;
  act(IN.radioman, t, { expr: t < K.faked ? 'determined' : 'smug', pose: 'hold', talk: [[K.radio, K.actors - .1]], gaze: '' }); hold(mic, IN.radioman, 'hold', 'r', [0, .05, .05]);
  act(IN.radioman2, t, { expr: t < K.chatter ? 'neutral' : 'laugh', pose: 'idle', gaze: 'R', laugh: { t0: K.chatter, t1: K.chatter + .8 } });
  IN.radio.userData.lamp.material.emissiveIntensity = 2 + 2 * (Math.sin(t * 20) > 0 ? 1 : 0);
  const rig = dollyS({ pos: W(INSIDE, 1.4, 1.5, 2.6).toArray(), look: W(INSIDE, -.3, 1.25, -1.6).toArray(), fov: 42 }, 1.3, 1.6);
  runCam(rig, T, [IN.radioman, IN.radioman2], { x: [.05, .95], y: [.08, .72] }); post(t, 'radio'); return { focus: 3.6, fx: IN_FX };
}, { name: 'radio', fx: 'interiorWarm' });

// 16) "...and actors dressed as generals talked loudly in cafés." — village café at dusk: round behind the spy to the
//     fake general holding court.
const spyP = W(VILLAGE, 3.8, 0, -4.6), genH = () => headOf(VI.general);
shot(K.actors - .12, (T, t) => {
  reset(t, 'village', VILLAGE);
  act(VI.general, t, { expr: t < K.talked ? 'proud' : 'laugh', pose: t < K.generals ? 'hips' : 'gesture', pump: { hz: 1.6 }, talk: [[K.generals, K.from - .2]], gaze: 'R' });
  VI.aide.position.set(-2.6, 0, -4.4); act(VI.aide, t, { expr: 'excited', pose: 'clap', pump: { hz: 2 }, gaze: 'R' });
  VI.spy.position.copy(W(VILLAGE, .5, 0, -4.3).sub(V(...VILLAGE))); act(VI.spy, t, { expr: t < K.loudly ? 'suspicious' : 'excited', pose: t < K.talked ? 'hold' : 'listen', gaze: 'L', lean: { deg: -8, t0: K.talked, dur: .3 } }); if (t < K.talked) hold(note, VI.spy, 'hold');
  act(VI.waiter, t, { expr: 'smug', pose: 'hold' }); hold(tray, VI.waiter, 'hold', 'r', [0, -.02, .05]);
  VI.locals.forEach((c, i) => act(c, t, { expr: ['surprised', 'suspicious', 'happy'][i], pose: i ? 'idle' : 'cheeks', gaze: 'R', lean: { deg: -6, t0: K.loudly + i * .1, dur: .3 }, lod: true }));
  VI.walkers.forEach(c => { const u = c.userData, x = ((u.ph + u.v * u.dir * t) % 80 + 80) % 80 - 40; act(c, t, { walk: { from: [x - u.dir * u.v * .05, u.lane], to: [x, u.lane], t0: t - .05, t1: t, cadence: 1.9 }, expr: 'happy', lod: true, blinkMode: 'lite' }); });
  const rig = DR.arcMove({ pos: W(VILLAGE, -.6, 1.65, 1.4).toArray(), look: W(VILLAGE, -.9, 1.5, -3.6).toArray(), fov: 42 }, { pos: W(VILLAGE, -1.0, 1.6, .6).toArray(), look: W(VILLAGE, -1.0, 1.55, -3.6).toArray(), fov: 40 }, { arc: .6, rise: 0, dur: 2.8 });
  runCam(rig, T, [VI.general, VI.spy], { x: [.08, .92], y: [.08, .72] }); post(t, 'cafe'); return { focus: 5.4, fx: VIL_FX };
}, { name: 'cafe', fx: 'night' });

// 17) "From Normandy to the Rhine, they staged more than twenty shows." — PAPER map, red route, pins pop.
shot(K.from - .12, (T, t) => {
  reset(t, 'paper'); PA.map.update(t); bloom.strength = 0;
  const rig = DR.arcMove({ pos: W(PAPER, 19.4, 1.6, 19).toArray(), look: W(PAPER, 19.6, 1.8, 0).toArray(), fov: 46 }, { pos: W(PAPER, 20, -1.2, 22).toArray(), look: W(PAPER, 20, -1.0, 0).toArray(), fov: 46 }, { arc: .6, rise: 0, dur: K.biggest0 - K.from });
  runCam(rig, T, null, { hh: .3 }); post(t, 'map'); return { focus: 20, fx: PAPER_FX };
}, { name: 'map', fx: 'off' });

// 18) "Their biggest: March 1945. On the Rhine," — AERIAL dawn over the river; crane down onto the rubber divisions.
shot(K.biggest0 - .12, (T, t) => {
  reset(t, 'rhine', W(RHINE, 0, 0, -10).toArray()); RH.gis.forEach((c, i) => act(c, t, { expr: ['happy', 'smug', 'determined'][i], pose: i === 2 ? 'point' : 'idle', lod: true }));
  bloom.strength = .2; bloom.threshold = .97;
  const rig = DR.arcMove({ pos: W(RHINE, -46, 30, 46).toArray(), look: W(RHINE, 0, 0, -40).toArray(), fov: 46 }, { pos: W(RHINE, -24, 7, 26).toArray(), look: W(RHINE, 4, 1.5, -30).toArray(), fov: 50 }, { arc: 1.2, rise: 0, dur: K.faked2 - K.biggest0 });
  runCam(rig, T); post(t, 'rhine1'); return { focus: 50, fx: DAWN_FX };
}, { name: 'rhine1' });

// 19) "...they faked two whole divisions." — low lateral dolly along the rows; pennants 30 / 79 flap.
shot(K.faked2 + .2, (T, t) => {
  reset(t, 'rhine', W(RHINE, 0, 0, 0).toArray()); RH.gis.forEach((c, i) => act(c, t, { expr: ['proud', 'laugh', 'smug'][i], pose: ['hips', 'clap', 'point'][i], pump: { hz: 2 }, hop: { t0: K.divisions + i * .07, h: .05 }, lod: true }));
  RH.dummies.forEach((o, i) => { o.userData.wobble?.(t, K.two + i * .04, .5); if (o.userData.kind === 'truck' && o.position.z < 3) o.visible = false; });
  const rig = DR.arcMove({ pos: W(RHINE, -26, 4.2, -16).toArray(), look: W(RHINE, -10, 1.2, 10).toArray(), fov: 50 }, { pos: W(RHINE, -2, 5.0, -17).toArray(), look: W(RHINE, 8, 1.2, 12).toArray(), fov: 50 }, { arc: .6, rise: .3, dur: 2.2 });
  runCam(rig, T, null, { hh: .8 }); post(t, 'rhine2'); return { focus: 10, fx: DAWN_FX };
}, { name: 'rhine2' });

// 20) "The Germans shifted their defenses..." — POV through binoculars from the east bank: the rubber army.
shot(K.germans - .12, (T, t) => {
  reset(t, 'rhine', W(RHINE, 0, 0, -30).toArray()); mask.visible = true;
  RH.dummies.forEach((o, i) => o.userData.wobble?.(t, K.germans + .2 + i * .05, .35));
  const a = W(RHINE, -1, 3.9, -74), l0 = W(RHINE, -26, 1.6, -6), l1 = W(RHINE, -8, 1.8, -6);
  const rig = T2 => { const k = ease(clamp(T2 / 1.2)); const lk = l0.clone().lerp(l1, k); return R.state(a.toArray(), lk.toArray(), lerp(13, 10, k)); };
  runCam(rig, T, null, { hh: 2.2 }); post(t, 'pov'); return { focus: 75, fx: { fog: { color: '#E8C8C0', density: .002, start: 30, max: .3 }, dof: { enabled: false } } };
}, { name: 'pov' });

// 21) "...to face the balloons," — over the scouts' shoulders: the guns swing round toward the fake army.
shot(K.defenses - .1, (T, t) => {
  reset(t, 'rhine', W(RHINE, 5, 0, -74).toArray());
  RH.guns.forEach((g, i) => g.rotation.y = -PI / 2 + (1 - ease(clamp((t - K.defenses + .05 - i * .1) / .6))) * 1.5);
  RH.scouts.forEach((c, i) => { c.position.set(i ? 12.3 : 10.1, SETS.RY(0, -79.4) + .1, i ? -79.2 : -79.6); act(c, t, { expr: t < K.balloons ? 'determined' : i ? 'excited' : 'smug', pose: i ? 'point' : 'hold', gaze: 'L', lod: false }); });
  const rig = DR.arcMove({ pos: W(RHINE, 11.4, 3.9, -84).toArray(), look: W(RHINE, 9, 2.7, -70).toArray(), fov: 44 }, { pos: W(RHINE, 10.8, 3.8, -83).toArray(), look: W(RHINE, 7, 2.6, -62).toArray(), fov: 42 }, { arc: -.4, rise: 0, dur: 1.6 });
  runCam(rig, T, RH.scouts, { x: [.06, .94], y: [.1, .72], maxFov: 62 }); post(t, 'guns'); return { focus: 8, fx: DAWN_FX };
}, { name: 'guns' });

// 22) "...while the real army crossed somewhere else, with light losses." — follow the real boats in the dawn mist.
const boatX = (i, t) => 125 + i * 9 - (t - K.whileW) * 1.2;
shot(K.whileW - .12, (T, t) => {
  reset(t, 'rhine', W(RHINE, 130, 0, -26).toArray()); bloom.strength = .2; bloom.threshold = .97;
  RH.boats.forEach((b, i) => { b.position.set(boatX(i, t), -.25 + Math.sin(t * 2.6 + i) * .1, -20 - i * 6 - (t - K.whileW) * 3.2); b.rotation.z = Math.sin(t * 1.9 + i) * .06; b.rotation.x = Math.sin(t * 2.3 + i * 2) * .04;
    b.userData.crew.forEach((c, k) => act(c, t, { expr: t < K.light ? ['worried', 'neutral', 'worried'][k] : ['happy', 'proud', 'excited'][k], pose: t < K.light ? (k === 1 ? 'point' : k === 0 ? 'shush' : 'hold') : 'raise', pump: { hz: 2 }, lod: true })); });
  const rig = DR.follow(t2 => W(RHINE, boatX(0, t2), 0, -20 - (t2 - K.whileW) * 3.2), K.whileW - .12, { offset: [-8.5, 2.6, 6.5], offset1: [-4.5, 1.8, 8], look: [0, 1.1, -3], fov: 46, lead: .2, dur: 3 });
  runCam(rig, T, RH.boats[0].userData.crew, { x: [.2, .8], y: [.25, .74] }); post(t, 'boats'); return { focus: 8, fx: { fog: { color: '#D8E0E8', density: .004, start: 10, max: .35, skyFog: 0 }, dof: { enabled: false } } };
}, { name: 'boats' });

// 23) "Their tricks may have saved thousands of lives." — the camp cheers; revolve; hearts + confetti.
shot(K.saved0 - .12, (T, t) => {
  reset(t, 'golden', [0, 0, -14]); CY.liftTank.visible = false; CO.army.forEach(o => o.visible = true); DR.crowdAct(act, CY.cheer.slice(0, 13), t, { expr: ['excited', 'laugh', 'happy', 'proud'], cheer: true, poses: ['raise', 'raise', 'fists', 'raise', 'clap'] });
  act(CY.sarge, t, { expr: 'proud', pose: 'salute' }); CY.sarge.position.set(-1, 0, -10.5);
  CY.cheer.forEach(c => { if (c.role0 === 'radioman') c.role = 'gi2'; }); tossHelmets(t);
  const rig = DR.revolve(V(-1, 0, -14), { r: 11, r1: 7.5, h: 1.3, h1: 2.2, a0: -.3, a1: .3, fov: 52, dur: 2.6, lookY: 2.0 });
  runCam(rig, T, [CY.sarge], { x: [.2, .8], y: [.1, .72] }); post(t, 'cheer'); return { focus: 6, fx: { ...GOLD_FX, dof: { farK: .2, maxBlur: 6 } } };
}, { name: 'cheer' });

// tossed helmets (cheer): 5 olive half-domes fly up on "saved" and fall back (deterministic arcs)
const helmets = [...Array(5)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 6, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#7A8A4A', emissive: '#2A3018', roughness: .7, flatShading: true, side: THREE.DoubleSide })); m.castShadow = true; const brim = new THREE.Mesh(new THREE.TorusGeometry(.32, .045, 5, 14), m.material); brim.rotation.x = PI / 2; m.add(brim); scene.add(m); m.visible = false; return m; });
function tossHelmets(t) { helmets.forEach((m, i) => { const d = t - (K.saved - .05 + i * .09); if (d < 0 || d > 1.5) { m.visible = false; return; } m.visible = true;
  const x0 = -5 + i * 2.3, z0 = -13.5 + (i % 2) * 1.2, v = 6.2 + (i % 3) * .7; m.position.set(x0 + (i - 2) * .4 * d, 1.9 + v * d - 4.9 * d * d, z0); m.rotation.set(d * (6 + i), d * 3, d * (4 - i)); if (m.position.y < .1) m.visible = false; }); }
const ghostMats = []; CO.army.forEach(o => o.traverse(m => { if (m.isMesh && m.material && !m.material.userData.ghost) { m.material = m.material.clone(); Object.assign(m.material.userData, { ghost: true, wasT: m.material.transparent, wasDW: m.material.depthWrite, wasO: m.material.opacity }); ghostMats.push(m.material); } }));
function ghostArmy(op) { ghostMats.forEach(m => { const u = m.userData; m.transparent = op < 1 || u.wasT; m.opacity = u.wasO * op; m.depthWrite = op > .95 ? u.wasDW : false; }); }
function hideHelmets() { helmets.forEach(m => m.visible = false); }
// 24) "And it all stayed top secret until 1996." — MACRO on the folder: TOP SECRET stamp slams, dust.
shot(K.secret0 - .12, (T, t) => {
  reset(t, 'inside', W(INSIDE, 30, 0, 0).toArray()); keyL.position.copy(W(INSIDE, 30.6, 1.6, .2)); keyL.intensity = 3.2;
  IN.folder.userData.stamp(clamp((t - K.secret + .05) / .12));
  const f = W(INSIDE, 30, .87, -.5);
  const rig = DR.arcMove({ pos: f.clone().add(V(.25, 2.5, 1.4)).toArray(), look: f.clone().add(V(0, 0, -.05)).toArray(), fov: 34 }, { pos: f.clone().add(V(.08, 2.25, 1.2)).toArray(), look: f.clone().add(V(0, 0, -.05)).toArray(), fov: 33 }, { arc: .2, rise: 0, dur: 2.7 });
  runCam(rig, T, null, { hh: .7 }, t, { t0: K.secret, amount: .18 }); VFX.applyCam(cam, VFX.screenShake(t, [K.secret], { amp: .02 })); post(t, 'secret'); return { focus: 2.6, fx: { ...IN_FX, dof: { farK: .3, maxBlur: 8 } } };
}, { name: 'secret', fx: 'interiorWarm' });

const bounce = x => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
function finaleCyc(t) { [CY.bike1, CY.bike2].forEach((b, i) => { b.position.set(i ? 2.3 : -4.1, 0, i ? -4.6 : -4.2); b.rotation.y = i ? -.5 : PI + .5; b.visible = true; });
  CY.cyc1.position.set(-2.7, 0, -5.2); CY.cyc2.position.set(.8, 0, -5.5); CY.bike1.position.set(-3.2, 0, -5.0); CY.bike2.position.set(1.3, 0, -5.4); }
// 25) "Turns out the Americans really were very strong." — callback: the guard alone holds the tank overhead.
shot(K.turns - .12, (T, t) => {
  reset(t, 'morning', [-1, 0, -5]); finaleCyc(t);
  CY.guard.position.set(-1, 0, -6.5); act(CY.guard, t, { expr: t < K.really ? 'determined' : t < K.strong2 ? 'smug' : 'proud', pose: 'raise', gaze: 'D', hop: { t0: K.strong2, h: .03 }, shake: { t0: K.turns, t1: K.really, amp: .006 } });
  CY.liftTank.userData.ao.visible = false; CY.liftTank.position.set(-1, 1.62 + Math.sin(t * 3) * .04, -6.9); CY.liftTank.rotation.set(0, .1, Math.sin(t * 2.4) * .03);
  act(CY.cyc1, t, { expr: t < K.strong2 ? 'shocked' : 'dizzy', pose: 'cheeks', gaze: 'U', shake: { t0: K.really, t1: K.really + .6, amp: .01 } }); act(CY.cyc2, t, { expr: t < K.very ? 'surprised' : 'excited', pose: t < K.strong2 ? 'idle' : 'raise', pump: { hz: 2 }, gaze: 'U' });
  const rig = dollyS({ pos: [-1.2, 1.05, 2.3], look: [-1, 1.95, -6.5], fov: 62 }, 1.16, 2.6);
  runCam(rig, T, [CY.guard, CY.cyc1, CY.cyc2], { x: [.06, .94], y: [.1, .74], maxFov: 66, extra: [V(-1, 3.3, -6.9)], extraW: 1 }); { const z = 1.26 + .08 * T, w = 1080 / z, h = 1920 / z; cam.setViewOffset(1080, 1920, .5 * 1080 - w * .5, .5 * 1920 - h * .5, w, h); } post(t, 'end1'); return { focus: 8.4, fx: { ...MORN_FX, dof: { farK: .25, nearK: 1.6, maxBlur: 6 } } };
}, { name: 'end1' });

// 26) "Just not the tanks." — PSSSH: the tank deflates and flops over him like a blanket. Hold.
shot(K.just - .1, (T, t) => {
  reset(t, 'morning', [-1, 0, -5]); finaleCyc(t);
  CY.liftTank.userData.ao.visible = false; const x8 = clamp((t - K.not + .05) / .9), k = x8 < .65 ? 1 - .92 * ease(x8 / .65) : .08 - .08 * bounce((x8 - .65) / .35); CY.liftTank.userData.inflate(Math.max(.06, k)); if (t < K.not - .05) CY.liftTank.userData.wobble(t, K.not - .4, 1.6);
  const wob = (1 - k) * Math.sin((t - K.not) * 18) * Math.exp(-Math.max(0, t - K.not - .3) * 3) * .06, sc = lerp(.13, 1, Math.pow(k, .7)), land = t - (K.not + .62), sq = land > 0 && land < .4 ? 1 + .35 * Math.sin(land / .4 * PI) * (1 - land / .4) : 1;
  CY.liftTank.scale.set(sc * sq, sc / sq, sc * sq); CY.liftTank.position.set(-1, lerp(2.12, 1.62, Math.sqrt(k)), lerp(-6.45, -6.55, k)); CY.liftTank.rotation.set(wob + (1 - k) * .8, .1, -wob * .8 + (1 - k) * .08);
  CY.guard.position.set(-1, 0, -6.5); act(CY.guard, t, { expr: t < K.not ? 'proud' : t < K.not + .62 ? 'surprised' : 'worried', pose: t < K.not + .2 ? 'raise' : 'shrug', hop: { t0: K.not + .62, h: -.03 }, gaze: 'U', shake: { t0: K.not, t1: K.not + .5, amp: .015 } });
  act(CY.cyc1, t, { expr: t < K.not ? 'shocked' : 'laugh', pose: t < K.not ? 'cheeks' : 'laugh', laugh: { t0: K.not + .3, t1: DUR } }); act(CY.cyc2, t, { expr: t < K.not ? 'surprised' : 'laugh', pose: t < K.not ? 'idle' : 'laugh', laugh: { t0: K.not + .4, t1: DUR } });
  const rig = DR.arcMove({ pos: [-.6, 1.15, -.2], look: [-1, 1.8, -6.4], fov: 56 }, { pos: [-.8, 1.75, -2.4], look: [-1, 1.6, -6.4], fov: 50 }, { arc: 0, rise: 0, dur: K.not - K.just + .5 });
  runCam(rig, T, [CY.guard], { x: [.12, .88], y: [.08, .74] }, t, { t0: K.not, amount: .1 }); post(t, 'end2'); return { focus: 4.4, fx: MORN_FX };
}, { name: 'end2' });

// 27) final beat: the cyclists laugh (guard in his rubber tutu behind them)
shot(K.not + .95, (T, t) => {
  reset(t, 'morning', [-1, 0, -5]); finaleCyc(t); CY.liftTank.userData.ao.visible = false; CY.liftTank.userData.inflate(.06); { const q = t - (K.not + 1.55), sq = q > 0 && q < .3 ? 1 - .35 * Math.sin(q / .3 * PI) : 1; CY.liftTank.scale.set(.15 * (2 - sq), .3 * sq, .15 * (2 - sq)); } CY.liftTank.position.set(-1, 1.84, -6.35); CY.liftTank.rotation.set(1.0, .69, .2, 'YXZ');
  CY.guard.position.set(-1, 0, -6.5); act(CY.guard, t, { expr: t < K.not + 1.2 ? 'worried' : t < K.not + 1.55 ? 'happy' : 'laugh', pose: t < K.not + 1.2 ? 'shrug' : t < K.not + 1.55 ? 'idle' : 'laugh', gaze: 'U', hop: { t0: K.not + 1.55, h: .04 }, laugh: { t0: K.not + 1.6, t1: DUR } });
  act(CY.cyc1, t, { expr: t < K.not + 1.0 ? 'shocked' : 'laugh', pose: t < K.not + 1.0 ? 'cheeks' : 'laugh', laugh: { t0: K.not + 1.0, t1: DUR } }); act(CY.cyc2, t, { expr: t < K.not + 1.05 ? 'surprised' : 'laugh', pose: t < K.not + 1.05 ? 'idle' : 'laugh', laugh: { t0: K.not + 1.05, t1: DUR }, hop: { t0: K.not + 1.05, h: .04 } });
  CY.cyc1.position.set(-2.25, 0, -5.3); CY.cyc2.position.set(.75, 0, -5.4); CY.bike1.visible = CY.bike2.visible = false;
  const rig = dollyS({ pos: [2.4, 1.25, -1.6], look: [-1.1, 1.15, -5.8], fov: 54 }, 1.1, 1.4);
  runCam(rig, T, [CY.cyc1, CY.cyc2, CY.guard], { x: [.16, .84], y: [.1, .72], maxFov: 64 }); post(t, 'end3'); return { focus: 4, fx: MORN_FX };
}, { name: 'end3' });

shots.sort((a, b) => a.start - b.start);
const SETOF = n => ({ hook1: 'c', hook2: 'c', hook3: 'c', guard: 'c', poke: 'c' }[n] || n);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && SETOF(s.name) === SETOF(shots[i - 1].name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });
// the held tank's wheel textures shimmer under the bob: mipmapped + anisotropic sampling
CY.liftTank.traverse(o => { const m = o.material; if (m && m.map) { m.map.anisotropy = 8; m.map.minFilter = THREE.LinearMipmapLinearFilter; m.map.generateMipmaps = true; m.map.needsUpdate = true; } });
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
