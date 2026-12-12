// W04 "What If You Lived in 10x Gravity?" — assembler (OWNER: orchestrator only).
// Contracts (every module keeps these, see CONTRACTS.md):
//   sets/<x>.js   default build(ctx) -> { group, origin:Vector3, anchors:{name:Vector3 (world)}, mood:{...lights.js preset}, fx:'lookfx preset', update(t) }
//   chars/<c>.js  default build(ctx) -> { root:Object3D, pose(p, t), info:{height, headY} }   (p documented in the char file)
//   shots/actN.js default build(S)   -> [ { start, cut, fx, name, fn(T, t) } ]
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import buildLights from './lights.js';
import buildBedroom from './sets/bedroom.js'; import buildStreet from './sets/street.js'; import buildLab from './sets/lab.js';
import buildZed from './chars/zed.js'; import buildNutmeg from './chars/nutmeg.js'; import buildBody from './chars/body.js';
import buildFx from './fxlib.js'; import makeCamkit from './camkit.js'; import makeCues from './cues.js';
import shotFiles from './shots/index.js';
export const TL = window.TL;
const WORDS = await (await fetch(new URL('./words.json', import.meta.url))).json();
const ctx = { core, R, DUR: TL.duration };
const lights = buildLights(ctx);
const sets = { A: buildBedroom(ctx), B: buildStreet(ctx), C: buildLab(ctx) };
const chars = { zed: buildZed(ctx), nutmeg: buildNutmeg(ctx), body: buildBody(ctx) };
const fx = buildFx(ctx);
const cue = makeCues(WORDS);
const kit = makeCamkit(ctx, lights);
// use(setKey, t, opts): show only that set, park all characters (hidden), apply the set's mood (opts.mood overrides keys).
function use(k, t, o = {}) {
  for (const s in sets) sets[s].group.visible = s === k;
  for (const c in chars) chars[c].root.visible = false;
  fx.reset();
  const st = sets[k]; st.update(t);
  lights.apply(Object.assign({}, st.mood, o.mood || {}), st.origin);
  return st;
}
const S = { core, R, V: core.V, THREE: core.THREE, ctx, sets, chars, lights, fx, cue, use, ...kit };
export function neededCards() { return []; }
// R1 keepTuft: after every shot fn, if Zed's head is in frame but the tip of his tuft is cropped:
//  (1) dolly the camera straight back just enough (composition kept; a ray against the visible set stops it 20 cm
//      before any wall/prop, max 2.5x the distance), (2) if still cropped widen the fov (max +30 %), (3) last resort
//      tilt up a little (head centre stays above -.3 NDC). Head not in frame = the shot's choice (untouched).
const _tip = new core.THREE.Vector3(), _hd = new core.THREE.Vector3(), _TIP = new core.THREE.Vector3(-.1, .44, 0);
const _ray = new core.THREE.Raycaster(), _fw = new core.THREE.Vector3();
const visAll = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
function freeBehind(cam, want) {
  const g = Object.values(sets).find(s => s.group.visible); if (!g) return want;
  cam.getWorldDirection(_fw); _ray.set(cam.position, _fw.clone().negate()); _ray.camera = cam; _ray.near = 0; _ray.far = want + .25;
  const hit = _ray.intersectObject(g.group, true).find(h => h.object.isMesh && visAll(h.object) && !(h.object.material && h.object.material.transparent));
  return hit ? Math.max(0, hit.distance - .2) : want;
}
function occluded(cam, z) {   // per target (head centre, both cheeks, chest, knees): does a ray camera -> target hit the visible set?
  const g = Object.values(sets).find(s => s.group.visible); if (!g) return []; cam.updateMatrixWorld();
  const R = new core.THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = z.rig.upper.getWorldPosition(new core.THREE.Vector3()), rt = z.root.getWorldPosition(new core.THREE.Vector3());
  const T = [_hd.clone(), _hd.clone().addScaledVector(R, -.22), _hd.clone().addScaledVector(R, .22), up, rt.clone().lerp(up, .4)];
  return T.map(tg => { const dir = tg.clone().sub(cam.position), L = dir.length(); _ray.set(cam.position, dir.normalize()); _ray.camera = cam; _ray.near = 0; _ray.far = Math.max(.01, L - .3);
    return _ray.intersectObject(g.group, true).some(h => h.object.isMesh && visAll(h.object) && !(h.object.material && h.object.material.transparent)); });
}
function nearCount(cam) {   // R2: how many frustum-edge rays hit set geometry within 1 m (near-lens blobs)
  const g = Object.values(sets).find(s => s.group.visible); if (!g) return 0; cam.updateMatrixWorld(); let n = 0;
  for (const [x, y] of [[-.85, 0], [.85, 0], [0, .85], [0, -.85], [-.85, .85], [.85, .85], [-.85, -.85], [.85, -.85]]) {
    const d = new core.THREE.Vector3(x, y, .5).unproject(cam).sub(cam.position).normalize(); _ray.set(cam.position, d); _ray.camera = cam; _ray.near = 0; _ray.far = 1.0;
    if (_ray.intersectObject(g.group, true).some(h => h.object.isMesh && visAll(h.object) && !(h.object.material && h.object.material.transparent))) n++; }
  return n;
}
function tipCam(z, cam) { cam.updateMatrixWorld(); return { c: _tip.clone().applyMatrix4(cam.matrixWorldInverse), h: _hd.clone().applyMatrix4(cam.matrixWorldInverse) }; }
function keepTuft() {
  const z = chars.zed, cam = core.cam; if (!z.root.visible || !z.rig || !z.rig.tuft) return;
  z.root.updateMatrixWorld(true); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const tf = z.rig.tuft, bolt = tf.children[0];
  { // R2: if the bolt points (nearly) at the lens it is foreshortened to a blob -> swing it toward screen-up until it is
    // at least ~63° off the view axis (top-down shots of a lying Zed, low shots of a pitched head)
    tf.updateWorldMatrix(true, false); const q = tf.getWorldQuaternion(new core.THREE.Quaternion()), ax = new core.THREE.Vector3(0, 1, 0).applyQuaternion(q);
    const v = cam.position.clone().sub(tf.getWorldPosition(new core.THREE.Vector3())).normalize(), dv = ax.dot(v);
    if (Math.abs(dv) > .45) { const up = new core.THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); up.addScaledVector(v, -up.dot(v)).normalize();
      const a2 = v.clone().multiplyScalar(Math.sign(dv) * .45).addScaledVector(up, Math.sqrt(1 - .45 * .45)).normalize();
      const qw = new core.THREE.Quaternion().setFromUnitVectors(ax, a2).multiply(q), pq = tf.parent.getWorldQuaternion(new core.THREE.Quaternion()).invert();
      tf.quaternion.copy(pq.multiply(qw)); tf.updateMatrixWorld(true); } }
  { // R2: twist the bolt about its own long axis toward the camera (max 75°) so it always reads as a lightning shape, never edge-on
    tf.updateWorldMatrix(true, false); const q = tf.getWorldQuaternion(new core.THREE.Quaternion()), ax = new core.THREE.Vector3(0, 1, 0).applyQuaternion(q),
      n = new core.THREE.Vector3(0, 0, 1).applyQuaternion(q), v = cam.position.clone().sub(tf.getWorldPosition(new core.THREE.Vector3()));
    v.addScaledVector(ax, -v.dot(ax)); n.addScaledVector(ax, -n.dot(ax));
    if (v.lengthSq() > 1e-6 && n.lengthSq() > 1e-6) { v.normalize(); n.normalize(); if (n.dot(v) < 0) v.negate();
      let a = Math.atan2(new core.THREE.Vector3().crossVectors(n, v).dot(ax), n.dot(v)); a = Math.max(-1.3, Math.min(1.3, a));
      tf.quaternion.multiply(new core.THREE.Quaternion().setFromAxisAngle(new core.THREE.Vector3(0, 1, 0), a)); tf.updateMatrixWorld(true); } }
  _tip.copy(_TIP); (bolt || tf).localToWorld(_tip); z.rig.head.getWorldPosition(_hd);
  const ph = _hd.clone().project(cam); if (ph.z > 1 || Math.abs(ph.x) > .9 || Math.abs(ph.y) > .92) return;
  const M = .9; let th = Math.tan(cam.fov * Math.PI / 360), { c, h } = tipCam(z, cam); let d = -c.z; if (d <= .05 || -h.z <= .05) return;
  const needD = () => Math.max(Math.abs(c.y) / (M * th), Math.abs(c.x) / (M * th * cam.aspect));
  let dd = needD() - d; if (dd <= 0) return;
  dd = Math.min(dd, 2.5 * d, freeBehind(cam, dd));
  if (dd > .005) { cam.getWorldDirection(_fw); const p0 = cam.position.clone();
    const o0 = occluded(cam, z), n0 = nearCount(cam);
    for (const f of [1, .6, .3, 0]) { cam.position.copy(p0).addScaledVector(_fw, -dd * f); if (!f || (!occluded(cam, z).some((o, i) => o && !o0[i]) && nearCount(cam) <= n0)) break; }   // never dolly behind a prop / into near-lens blobs
    ({ c, h } = tipCam(z, cam)); d = -c.z; }
  const need = Math.max(Math.abs(c.y) / (M * d), Math.abs(c.x) / (M * d * cam.aspect)); if (need <= th) return;
  th = Math.min(need, th * 1.3); cam.fov = 360 / Math.PI * Math.atan(th); cam.updateProjectionMatrix();
  if (c.y <= 0 || c.y / d <= M * th) return;
  const a = Math.min(Math.atan2(c.y, d) - Math.atan(M * th), Math.atan2(h.y, -h.z) + Math.atan(.3 * th));
  if (a > 0) { cam.rotateX(a); cam.updateMatrixWorld(); }
}
export const SHOTS = shotFiles.flatMap(f => f(S)).sort((a, b) => a.start - b.start)
  .map(s => Object.assign({ cut: true, fx: 'interiorWarm', name: '' }, s))
  .map(s => { const fn = s.fn; return Object.assign({}, s, { fn(T, t) { const r = fn.call(s, T, t); keepTuft(); return r; } }); });
window.SHOTLIST = SHOTS.map(s => ({ start: s.start, name: s.name }));
