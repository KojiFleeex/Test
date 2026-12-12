// W05 Video 03 "What If Gravity Was 10x Stronger… But You Got Stronger Every Day?" — assembler (OWNER: world/ACT1).
// Loads sets (house H + town T, linked; V = abstract "inside Zed" void for Body cutaways), all characters, fx, cues, camkit
// and the act files (shots/index.js). Shot writers: read CONTRACTS.md "World API for shot writers".
//
// ============================== S = what every act file receives: build(S) -> [shot, ...] ==============================
//   shot = { start (s, ABSOLUTE, derive from S.Ls/S.Le/S.W!), name, fx ('interiorWarm'|'exteriorDay'|'night' lookfx preset),
//            cut (default true), fn(T, t) }   T = seconds since shot start, t = absolute time. fn may return
//            { focus: V3 (DoF focus point), fx: {...lookfx overrides, e.g. S.sets.T.fxWide} }.
//   ---- engine ----   S.core (core.js), S.R (camrig.js), S.V(x,y,z) -> THREE.Vector3, S.THREE, S.ctx {core, R, DUR}
//   ---- sets ----     S.sets.H house (origin 600,0,-15)  S.sets.T town (origin 600,0,0)  S.sets.V body-void (origin 900,0,0)
//                      Per frame: S.sets.X.set({...state}) BEFORE S.use('X', t). H and T are linked: using one shows the other.
//                      S.use(key, t, { mood:{...lights.js keys} }) -> the set: shows only that set (+ its link), hides every
//                      character, fx.reset(), set.update(t), applies set mood (+ overrides). key null = no set (black void).
//   ---- chars ----    S.chars.{zed, body, mom, pete, brock, plum, biscuit, crowd}: c.pose(p, t) shows + poses (API at the top of
//                      chars/<c>.js; humans share mom.js's folkRig API). S.lights.focus(V3) aims key/shadow at the subject.
//   ---- timing ----   S.Ls(i) / S.Le(i) start / end of VO line i, S.W(i, word, nth=0) / S.We(...) word start / end,
//                      S.gap(i) middle of the pause after line i, S.cue = full cue object (cues.js):
//                      S.cue.mouth(t, 'zed') lip-sync viseme of that character's own lines (rest 'S'), S.cue.talking(t, i).
//   ---- camera ----   (camkit.js) S.glide, S.move, S.keys, S.orbit, S.follow, S.cam(rig, T, layer), S.impact, S.flash,
//                      S.seg, S.twos, S.ones, S.ease, S.SS, S.L, S.L3, S.clamp
//   ---- fx ----       S.fx (fxlib.js: dustPuff, shockLines, floorCracks, sweatDrops, speedLines, xray, ...),
//                      S.fx.text.callout(str, lt, dur, o) (text.js), S.fx.mg.<insert>(lt, dur, o) (mg.js)
//   ---- misc ----     S.lights (lights.js), S.at(set, [x,y,z]) set-local -> world [x,y,z], S.ap(V3) -> [x,y,z],
//                      S.sfx(name, t, gain_db=0) registers an SFX cue (collected in window.SFX, names per CONTRACTS.md)
// Contracts: sets build(ctx) -> { group, origin, anchors, mood, fx, update(t), set(p) }; chars build(ctx) -> { root, pose(p,t), info }.
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import buildLights from './lights.js';
import buildHouse from './sets/house.js'; import buildTown from './sets/town.js';
import buildZed from './chars/zed.js'; import buildBody from './chars/body.js'; import buildMom from './chars/mom.js';
import buildPete from './chars/pete.js'; import buildBrock from './chars/brock.js'; import buildPlum from './chars/plum.js';
import buildBiscuit from './chars/biscuit.js'; import buildCat from './chars/cat.js'; import buildCrowd from './chars/crowd.js';
import buildFx from './fxlib.js'; import makeCamkit from './camkit.js'; import makeCues from './cues.js';
import shotFiles from './shots/index.js';
export const TL = window.TL;
const load = async f => (await fetch(new URL(f, import.meta.url))).json();
const [WORDS, VO, VOENV] = await Promise.all([load('./words.json'), load('./vo_lines.json'), load('./vo_env.json').catch(() => null)]);   // P3: vo_env = audio lip-sync envelope
TL.duration = VO.lines[VO.lines.length - 1].end + 3.15;   // full6: end card +2.35 s = 191.1 s, same as the mix   // video length follows the VO (page reads it after this import)
const ctx = { core, R, DUR: TL.duration };
const lights = buildLights(ctx);

// ---------- V: abstract "inside Zed" void for Body cutaways (pink-red vessel space, drifting blood cells) ----------
function buildVoid(ctx) {
  const { THREE } = core; const group = new THREE.Group(), origin = new THREE.Vector3(900, 0, 0); group.position.copy(origin); core.scene.add(group);
  const sky = core.canvasTex(32, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a0618'); gr.addColorStop(.45, '#9a1638');
    gr.addColorStop(.55, '#d8406a'); gr.addColorStop(1, '#4a0a20'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, depthWrite: false, fog: false }));
  dome.renderOrder = -20; dome.userData.noOutline = true; group.add(dome);
  const floorTex = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c23a5c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a1a3c'; g.lineWidth = 5;
    for (let i = 0; i < 14; i++) { g.beginPath(); let x = core.hash(i) * w, y = core.hash(i + 40) * h; g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (core.hash(i * 9 + k) - .5) * 90; y += (core.hash(i * 7 + k + 3) - .5) * 90; g.lineTo(x, y); } g.stroke(); } }, [4, 4]);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshToonMaterial({ color: '#ffffff', map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  // vessel walls: a few big curved tubes arching overhead
  const tubeM = new THREE.MeshToonMaterial({ color: '#e0506e' });
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4, r = 7 + i % 2 * 2;
    const tube = new THREE.Mesh(new THREE.TorusGeometry(r, .9 + .3 * (i % 2), 10, 28, Math.PI), tubeM);
    tube.position.set(Math.sin(a) * 3, 0, Math.cos(a) * 3 - 4); tube.rotation.y = a; tube.castShadow = false; group.add(tube); }
  // blood cells (instanced flattened tori)
  const N = 26, cellM = new THREE.MeshToonMaterial({ color: '#ff3a4a' }), cells = new THREE.InstancedMesh(new THREE.TorusGeometry(.22, .12, 8, 16), cellM, N); group.add(cells);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, .7);
  const anchors = { centre: origin.clone(), stage: origin.clone().add(new THREE.Vector3(0, 0, 0)) };
  const mood = { keyDir: [-5, 7, 6], keyCol: '#ffe0e6', keyI: 2.6, rimA: '#ff6a9a', rimAI: 1.8, rimB: '#ffd0a0', rimBI: 1.4, hemiSky: '#ff9ab8', hemiGround: '#4a0a20',
    hemi: .5, exp: 1.0, con: 1.2, sat: 1.15, vig: .42, bloomS: .35, shadowR: 6 };
  const api = { group, origin, anchors, mood, fx: 'interiorWarm', props: { cells, floor, dome }, set() { return api; },
    update(t) { for (let i = 0; i < N; i++) { const a = core.hash(i + 3) * 6.28, r = 2.5 + core.hash(i + 11) * 7, y = .6 + core.hash(i + 21) * 4 + Math.sin(t * .7 + i) * .25;
      p.set(Math.sin(a + t * .05) * r, y, Math.cos(a + t * .05) * r - 2); e.set(t * .4 + i, i * .7, 0); q.setFromEuler(e); m4.compose(p, q, sc); cells.setMatrixAt(i, m4); }
      cells.instanceMatrix.needsUpdate = true; } };
  return api;
}

const H = buildHouse(ctx), T = buildTown(ctx); H.link(T); T.link(H);
const sets = { H, T, V: buildVoid(ctx) };
const chars = { zed: buildZed(ctx), body: buildBody(ctx), mom: buildMom(ctx), pete: buildPete(ctx), brock: buildBrock(ctx), plum: buildPlum(ctx),
  biscuit: buildBiscuit(ctx), crowd: buildCrowd(ctx), cat: buildCat(ctx) };
const fx = buildFx(ctx);
const cue = makeCues(WORDS, VO, VOENV);
chars.zed.setCue(cue);   // P3: Zed's mouth patch scales with the live voice amplitude
// P3: while a character's own voice is playing (vo_env spk), its mouth ALWAYS follows the audio envelope (any shot, any pose);
// p.lipAmp === false opts out (e.g. mouth covered). Silent frames keep whatever mouth the shot asked for.
for (const k of ['zed', 'body', 'mom', 'pete', 'brock', 'plum']) { const c = chars[k], p0 = c.pose;
  c.pose = (p = {}, t = 0) => (p.lipAmp !== false && cue.amp(t, k) >= 0 ? p0(Object.assign({}, p, { mouth: cue.mouth(t, k) }), t) : p0(p, t)); }
const kit = makeCamkit(ctx, lights);
// use(setKey, t, opts): show only that set (its linked partner is shown by its update), hide all characters, reset fx,
// update the set, apply its mood (opts.mood overrides keys). Call set.set({...}) BEFORE use().
function use(k, t, o = {}) {
  for (const s in sets) sets[s].group.visible = false;
  for (const c in chars) chars[c].root.visible = false;
  fx.reset();
  const st = k ? sets[k] : null;
  if (st) { st.group.visible = true; st.update(t); }
  lights.apply(Object.assign({}, st ? st.mood : {}, o.mood || {}), st ? st.origin : null);
  return st;
}
const SFX = window.SFX = [];
const sfx = (name, t, gain_db = 0) => { if (!SFX.some(s => s.name === name && Math.abs(s.t - t) < 1e-3)) SFX.push({ t: +t.toFixed(3), name, gain_db }); };
const at = (st, p) => [st.origin.x + p[0], st.origin.y + p[1], st.origin.z + p[2]];
const ap = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
const S = { core, R, V: core.V, THREE: core.THREE, ctx, sets, chars, lights, fx, cue, use, sfx, at, ap,
  Ls: cue.Ls, Le: cue.Le, W: cue.W, We: cue.We, gap: cue.gap, ...kit };
export function neededCards() { return []; }
// R1 keepTuft: after every shot fn, if Zed's head is in frame but the tip of his tuft is cropped:
//  (1) dolly the camera straight back just enough (composition kept; a ray against the visible set stops it 20 cm
//      before any wall/prop, max 2.5x the distance), (2) if still cropped widen the fov (max +30 %), (3) last resort
//      tilt up a little (head centre stays above -.3 NDC). Head not in frame = the shot's choice (untouched).
const _tip = new core.THREE.Vector3(), _hd = new core.THREE.Vector3(), _TIP = new core.THREE.Vector3(-.1, .44, 0);
const _ray = new core.THREE.Raycaster(), _fw = new core.THREE.Vector3();
const visAll = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
const visSets = () => Object.values(sets).filter(s => s.group.visible).map(s => s.group);
const hitSet = (far) => _ray.intersectObjects(visSets(), true).filter(h => h.distance <= far);
function freeBehind(cam, want) {
  if (!visSets().length) return want;
  cam.getWorldDirection(_fw); _ray.set(cam.position, _fw.clone().negate()); _ray.camera = cam; _ray.near = 0; _ray.far = want + .25;
  const hit = hitSet(want + .25).find(h => h.object.isMesh && visAll(h.object) && !(h.object.material && h.object.material.transparent));
  return hit ? Math.max(0, hit.distance - .2) : want;
}
function occluded(cam, z) {   // per target (head centre, both cheeks, chest, knees): does a ray camera -> target hit the visible set?
  if (!visSets().length) return []; cam.updateMatrixWorld();
  const Rv = new core.THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = z.rig.upper.getWorldPosition(new core.THREE.Vector3()), rt = z.root.getWorldPosition(new core.THREE.Vector3());
  const Tg = [_hd.clone(), _hd.clone().addScaledVector(Rv, -.22), _hd.clone().addScaledVector(Rv, .22), up, rt.clone().lerp(up, .4)];
  return Tg.map(tg => { const dir = tg.clone().sub(cam.position), Ln = dir.length(); _ray.set(cam.position, dir.normalize()); _ray.camera = cam; _ray.near = 0; _ray.far = Math.max(.01, Ln - .3);
    return hitSet(_ray.far).some(h => h.object.isMesh && visAll(h.object) && !(h.object.material && h.object.material.transparent)); });
}
function nearCount(cam) {   // R2: how many frustum-edge rays hit set geometry within 1 m (near-lens blobs)
  if (!visSets().length) return 0; cam.updateMatrixWorld(); let n = 0;
  for (const [x, y] of [[-.85, 0], [.85, 0], [0, .85], [0, -.85], [-.85, .85], [.85, .85], [-.85, -.85], [.85, -.85]]) {
    const d = new core.THREE.Vector3(x, y, .5).unproject(cam).sub(cam.position).normalize(); _ray.set(cam.position, d); _ray.camera = cam; _ray.near = 0; _ray.far = 1.0;
    if (hitSet(1).some(h => h.object.isMesh && visAll(h.object) && !(h.object.material && h.object.material.transparent))) n++; }
  return n;
}
function tipCam(z, cam) { cam.updateMatrixWorld(); return { c: _tip.clone().applyMatrix4(cam.matrixWorldInverse), h: _hd.clone().applyMatrix4(cam.matrixWorldInverse) }; }
function keepTuft() {
  const z = chars.zed, cam = core.cam; if (!z.root.visible || !z.rig || !z.rig.tuft) return;
  z.root.updateMatrixWorld(true); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const tf = z.rig.tuft, bolt = tf.children[0];
  { // R2: if the bolt points (nearly) at the lens it is foreshortened to a blob -> swing it toward screen-up (~63° off axis)
    tf.updateWorldMatrix(true, false); const q = tf.getWorldQuaternion(new core.THREE.Quaternion()), ax = new core.THREE.Vector3(0, 1, 0).applyQuaternion(q);
    const v = cam.position.clone().sub(tf.getWorldPosition(new core.THREE.Vector3())).normalize(), dv = ax.dot(v);
    if (Math.abs(dv) > .45) { const up = new core.THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); up.addScaledVector(v, -up.dot(v)).normalize();
      const a2 = v.clone().multiplyScalar(Math.sign(dv) * .45).addScaledVector(up, Math.sqrt(1 - .45 * .45)).normalize();
      const qw = new core.THREE.Quaternion().setFromUnitVectors(ax, a2).multiply(q), pq = tf.parent.getWorldQuaternion(new core.THREE.Quaternion()).invert();
      tf.quaternion.copy(pq.multiply(qw)); tf.updateMatrixWorld(true); } }
  { // R2: twist the bolt about its own long axis toward the camera (max 75°) so it always reads as a lightning shape
    tf.updateWorldMatrix(true, false); const q = tf.getWorldQuaternion(new core.THREE.Quaternion()), ax = new core.THREE.Vector3(0, 1, 0).applyQuaternion(q),
      n = new core.THREE.Vector3(0, 0, 1).applyQuaternion(q), v = cam.position.clone().sub(tf.getWorldPosition(new core.THREE.Vector3()));
    v.addScaledVector(ax, -v.dot(ax)); n.addScaledVector(ax, -n.dot(ax));
    if (v.lengthSq() > 1e-6 && n.lengthSq() > 1e-6) { v.normalize(); n.normalize(); if (n.dot(v) < 0) v.negate();
      let a = Math.atan2(new core.THREE.Vector3().crossVectors(n, v).dot(ax), n.dot(v)); a = Math.max(-1.3, Math.min(1.3, a));
      tf.quaternion.multiply(new core.THREE.Quaternion().setFromAxisAngle(new core.THREE.Vector3(0, 1, 0), a)); tf.updateMatrixWorld(true); } }
  if (globalThis.__KT_OFF) return;   /* R20: shot frames the tuft itself (toaster gag) - no auto reframe */
  _tip.copy(_TIP); (bolt || tf).localToWorld(_tip); z.rig.head.getWorldPosition(_hd);
  const ph = _hd.clone().project(cam); if (ph.z > 1 || Math.abs(ph.x) > .9 || Math.abs(ph.y) > .92) return;
  const M = .9; let th = Math.tan(cam.fov * Math.PI / 360), { c, h } = tipCam(z, cam); let d = -c.z; if (d <= .05 || -h.z <= .05) return;
  const needD = () => Math.max(Math.abs(c.y) / (M * th), Math.abs(c.x) / (M * th * cam.aspect));
  let dd = needD() - d; if (dd <= 0) return;
  dd = Math.min(dd, 2.5 * d, freeBehind(cam, dd));
  if (dd > .005) { cam.getWorldDirection(_fw); const p0 = cam.position.clone();
    const o0 = occluded(cam, z), n0 = nearCount(cam);
    for (const f of [1, .6, .3, 0]) { cam.position.copy(p0).addScaledVector(_fw, -dd * f); if (!f || (!occluded(cam, z).some((o, i) => o && !o0[i]) && nearCount(cam) <= n0)) break; }
    ({ c, h } = tipCam(z, cam)); d = -c.z; }
  const need = Math.max(Math.abs(c.y) / (M * d), Math.abs(c.x) / (M * d * cam.aspect)); if (need <= th) return;
  th = Math.min(need, th * 1.3); cam.fov = 360 / Math.PI * Math.atan(th); cam.updateProjectionMatrix();
  if (c.y <= 0 || c.y / d <= M * th) return;
  const a = Math.min(Math.atan2(c.y, d) - Math.atan(M * th), Math.atan2(h.y, -h.z) + Math.atan(.3 * th));
  if (a > 0) { cam.rotateX(a); cam.updateMatrixWorld(); }
}
// shots/index.js exports [act1, act2, act3] builders; each returns a shot list. Flatten + sort by start; defaults.
export const SHOTS = shotFiles.flatMap(f => f(S) || []).sort((a, b) => a.start - b.start)
  .map(s => Object.assign({ cut: true, fx: 'interiorWarm', name: '' }, s))
  .map(s => { const fn = s.fn; return Object.assign({}, s, { fn(T, t) { const r = fn.call(s, T, t); keepTuft(); return r; } }); });
if (!SHOTS.length || SHOTS[0].start > 0) SHOTS.unshift({ start: 0, name: 'black', cut: true, fx: 'interiorWarm', fn(T, t) { use(null, t); core.renderer.toneMappingExposure = 0; } });
window.SHOTLIST = SHOTS.map(s => ({ start: s.start, name: s.name }));
