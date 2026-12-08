// Short S02 — "The Chess Machine That Beat Napoleon" (the Turk, 1770-1854)
// Sets (sets.js): rococo palace hall with the cabinet automaton + crowd, country road (tour), Poe's study.
// EVERY time below is derived from timeline.json word times via word()/wend(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { svgForKey, setCastStyle } from '../../engine3d/cast.js';
setCastStyle('lowpoly');
import * as CA from '../../engine3d/charanim.js';
import * as P from '../../engine3d/props.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as TX from '../../engine3d/textures.js';
import { makeShaft } from '../../engine3d/lookfx.js';
import { buildSets, ROAD, STUDY } from './sets.js';

const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, easeIn, hash, V, M, card, missingCards } = core;
const PI = Math.PI, TAU = PI * 2;

// ================= timeline helpers (word-keyed) =================
export const TL = window.TL;
const segOf = (sb) => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const findW = (sb, prefix, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(prefix) && ++k === n) return w; throw new Error(`word not found: ${sb} "${prefix}" #${n}`); };
const word = (sb, prefix, n = 1) => findW(sb, prefix, n).start;
const DUR = TL.duration;
const TALK = CA.wordsToTalk(TL.segments.flatMap(g => g.words), 0, DUR);   // narrator-synced mouth flaps for the on-screen 'speaker'
const PRE = .2;

const K = {
  cheated: word('hook.a', 'cheated'), machine1: word('hook.a', 'machine'), machine2: word('hook.a', 'machine', 2), swept: word('hook.a', 'swept'), boardH: word('hook.a', 'board'),
  meet: word('meet.a', 'meet'), turk: word('meet.a', 'turk'), cabinet: word('meet.a', 'cabinet'), robed: word('meet.a', 'robed'), top: word('meet.a', 'top'),
  built: word('meet.a', 'built'), dazzle: word('meet.a', 'dazzle'), empress: word('meet.a', 'empress'), vienna: word('meet.a', 'vienna'),
  andB: word('meet.b', 'and'), play: word('meet.b', 'play'), usually: word('meet.b', 'usually'), won: word('meet.b', 'won'),
  before: word('doors.a', 'before'), showman: word('doors.a', 'showman'), opened: word('doors.a', 'opened'), one1: word('doors.a', 'one', 1), one2: word('doors.a', 'one', 2),
  gears: word('doors.a', 'gears'), wheels: word('doors.a', 'wheels'), candle: word('doors.a', 'candle'), through: word('doors.a', 'through'),
  nothing: word('doors.b', 'nothing'), clockwork: word('doors.b', 'clockwork'),
  toured: word('tour.a', 'toured'), took: word('tour.a', 'took'), franklin: word('tour.a', 'franklin'), benjamin: word('tour.a', 'benjamin'), eighteen: word('tour.a', 'eighteen'), faced: word('tour.a', 'faced'), napT: word('tour.a', 'napoleon'), himself: word('tour.a', 'himself'),
  heA: word('nap.a', 'he'), illegal: word('nap.a', 'illegal'), turkA: word('nap.a', 'turk'), put: word('nap.a', 'put'), back: word('nap.a', 'back'),
  heB: word('nap.b', 'he'), again: word('nap.b', 'again'), tookB: word('nap.b', 'took'), away: word('nap.b', 'away'),
  third: word('nap.c', 'a'), turkC: word('nap.c', 'turk'), swept2: word('nap.c', 'swept'), clean: word('nap.c', 'clean'),
  napD: word('nap.d', 'napoleon'), say: word('nap.d', 'say'), amused: word('nap.d', 'amused'),
  but: word('doubt.a', 'but'), gearsQ: word('doubt.a', 'gears'), think: word('doubt.a', 'think'), edgar: word('doubt.a', 'edgar'), argued: word('doubt.a', 'argued'), man: word('doubt.a', 'man'), hiding: word('doubt.a', 'hiding'),
  heR: word('twist.a', 'he'), right: word('twist.a', 'right'),
  master: word('twist.b', 'master'), sliding: word('twist.b', 'sliding'), shifting: word('twist.b', 'shifting'), side1: word('twist.b', 'side', 1), side2: word('twist.b', 'side', 2), door: word('twist.b', 'door'), crowd: word('twist.b', 'crowd'), never: word('twist.b', 'never'),
  magnets: word('how.a', 'magnets'), showed: word('how.a', 'showed'), every: word('how.a', 'every'), lever: word('how.a', 'lever'), worked: word('how.a', 'worked'), arm: word('how.a', 'arm'), oneC: word('how.a', 'one'), candleC: word('how.a', 'candle'), tiny: word('how.a', 'tiny'),
  so: word('end.a', 'so'), years: word('end.a', 'years'), famous: word('end.a', 'famous'), thinking: word('end.a', 'thinking'), was: word('end.a', 'was'), really: word('end.a', 'really'), cramped: word('end.a', 'cramped'), player: word('end.a', 'player'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .75); scene.add(hemi);
const coolFill = new THREE.DirectionalLight('#8FA8F0', .5); coolFill.position.set(-10, 6, 8); scene.add(coolFill);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.position.set(16, 11, 4); sun.target.position.set(0, 0, 0); scene.add(sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun);
scene.fog = new THREE.Fog('#E9DCC8', 16, 60);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 7, .6, .6, 1.5); scene.add(keyL); scene.add(keyL.target);

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX, makeShaft });
SETS.bindLights(sun, hemi);
const { turk, crowd, roadA, studyA } = SETS;
VFX.init(scene, cam);

// ================= contact blobs =================
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .75, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
function makeBlob() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); m.rotation.x = -PI / 2; m.userData.noOutline = true; m.renderOrder = 1; return m; }
for (const c of crowd.userData.list) { const b = makeBlob(); b.scale.set(c.hgt * .42, c.hgt * .2, 1); b.position.y = .006; c.add(b); }

// ================= main cast =================
const C = {};
function mk(name, role, h) { const c = card(h); c.hgt = h; c.role = role; c.name = name; c.blob = makeBlob(); scene.add(c.blob); c.ground = 0; C[name] = c; return c; }
mk('nap', 'napoleon', 1.68); mk('emp', 'empress', 1.72); mk('show', 'showman', 1.72); mk('opp', 'court3', 1.7); mk('frank', 'franklin', 1.72); mk('master', 'master', .56);
const FIG = turk.fig, POE = studyA.poe;
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// spots (hall world coords; turk at origin, doors face +Z, figure behind at -Z)
const S = { opp: V(0, 0, .95), nap: V(.05, 0, .95), show: V(.95, 0, .45), emp: V(0, .36, -10.35), showBow: V(.9, 0, -8.2) };
const TOP = turk.TOP, FY0 = turk.FY0;
const boardW = (x = 0, y = 0, z = 0) => turk.board.localToWorld(V(x, y, z));
const figHead = () => V(FIG.position.x, FIG.position.y + FIG.hgt * .76, FIG.position.z);

// ================= 3D mitt (the Turk's hand in board close-ups) =================
const skinM = M('#FFFFFF', { roughness: .55 }), inkM = new THREE.MeshBasicMaterial({ color: '#1B1B1B' });
function makeMitt() {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(.03, 24, 16), skinM); palm.scale.set(1, .86, .8); g.add(palm);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .5, 16), M('#B8352E')); sleeve.rotation.z = PI / 2; sleeve.position.x = -.3; g.add(sleeve);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .03, 16), M('#F2C230', { metalness: .5, roughness: .35 })); cuff.rotation.z = PI / 2; cuff.position.x = -.06; g.add(cuff);
  const mkF = (len) => { const f = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(.0105, len, 6, 12), skinM); m.rotation.z = -PI / 2; m.position.x = len / 2 + .0105; f.add(m); return f; };
  const idx = mkF(.03); idx.position.set(.018, .009, 0); g.add(idx);
  const th = mkF(.02); th.position.set(.018, -.014, .006); g.add(th);
  g.setPinch = (k, open = .55) => { idx.rotation.z = lerp(open, -.18, k); th.rotation.z = lerp(-open * .9, .3, k); };
  g.pinchLocal = V(.066, -.001, .003);
  const hullM = new THREE.MeshBasicMaterial({ color: '#1B1B1B', side: THREE.BackSide });
  for (const m of [palm, idx.children[0], th.children[0], sleeve]) { const h = new THREE.Mesh(m.geometry, hullM); h.scale.setScalar(m === sleeve ? 1.06 : 1.2); h.userData.outline = false; m.add(h); }
  g.visible = false; scene.add(g); return g;
}
const mitt = makeMitt();
// candle the showman holds behind the back door (doors trick)
const handCandle = P.candle({ h: .14, r: .022, seed: 3 }); scene.add(handCandle);
const handCandleL = new THREE.PointLight('#FFB050', 0, 3, 1.3); scene.add(handCandleL);
const glowSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#FFB060', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(glowSpr);

// ================= pieces =================
const PCS = turk.pieces;
const pieceAt = (f, r) => PCS.find(p => p.userData.sq[0] === f && p.userData.sq[1] === r);
const sq = (f, r) => turk.sqPos(f, r);
function arcMove(p, a, b, t, t0, dur, h = .05) { const u = ease(clamp((t - t0) / dur)); p.position.copy(a).lerp(b, u); p.position.y += 4 * h * u * (1 - u); return u; }
const FLOOR_L = -TOP + .004;   // floor in board-local y
function sweep(t, tS, dir = 1, seed = 1) {   // every piece flies off the board (deterministic)
  const d = t - tS; if (d < 0) return;
  PCS.forEach((p, i) => {
    const h = p.userData.home, r1 = hash(i * 3.1 + seed), r2 = hash(i * 7.7 + seed), r3 = hash(i * 1.9 + seed);
    const delay = clamp((dir > 0 ? (h.x + .25) : (.25 - h.x)) / .5) * .09;   // the arm reaches the near file first
    const dd = Math.max(0, d - delay); if (dd <= 0) return;
    const vx = dir * (1.1 + r1 * 1.3), vy = 1.1 + r2 * 1.4, vz = .5 + r3 * 1.6;
    let tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (h.y - FLOOR_L))) / 9.8;     // time to land
    const tt = Math.min(dd, tl);
    p.position.set(h.x + vx * tt, h.y + vy * tt - 4.9 * tt * tt, h.z + vz * tt);
    if (dd > tl) { const sl = Math.min(dd - tl, .4); p.position.x += vx * .25 * (sl - sl * sl / .8); p.position.z += vz * .25 * (sl - sl * sl / .8); p.position.y = FLOOR_L; p.rotation.set(PI / 2, r1 * 6, 0); }
    else p.rotation.set(tt * (8 + r2 * 10), r1 * 3, tt * (6 + r3 * 8) * dir);
  });
}

// ================= grade per location =================
const LOOK = {
  hall: { exposure: 1.02, contrast: 1.12, sat: 1.34, gain: 1.02, gamma: .97, lift: .04, vignette: .26, tint: [.98, .99, 1.01] },
  road: { exposure: .99, contrast: 1.14, sat: 1.36, gain: 1.0, gamma: 1.0, lift: .05, vignette: .24, tint: [1.0, .98, 1.02] },
  study: { exposure: .86, contrast: 1.2, sat: 1.16, gain: 1.04, gamma: .95, lift: .05, vignette: .34, tint: [.84, .93, 1.18] },
  inside: { exposure: 1.1, contrast: 1.14, sat: 1.16, gain: 1.04, gamma: .92, lift: .05, vignette: .3, tint: [1.03, .99, .94] },
};
const BASE = { exposure: 1 };
function setLook(name) {
  const L = LOOK[name]; BASE.exposure = L.exposure; renderer.toneMappingExposure = L.exposure;
  const u = grade.uniforms; u.contrast.value = L.contrast; u.sat.value = L.sat; u.gain.value = L.gain; u.gamma.value = L.gamma; u.lift.value = L.lift; u.vignette.value = L.vignette; u.tint.value.set(...L.tint);
}
function use(set, look = set) { SETS.use(set); setLook(look); }

// ================= state =================
crowd.userData.schedule = [[0, 'idle'], [K.dazzle, 'happy'], [K.andB, 'idle'], [K.won, 'shocked'], [K.before, 'idle'], [K.nothing, 'happy'], [K.toured, 'idle'], [K.swept2 + .05, 'shocked'], [K.amused, 'laugh'], [K.but, 'idle'], [K.crowd, 'happy'], [K.magnets, 'idle'], [K.so, 'clap']];
function reset(t) {
  use('hall'); crowd.setMode(null); SETS.update(t);
  for (const k in C) { const c = C[k]; c.visible = false; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.ground = 0; c.fixedYaw = null; }
  turk.reset(); turk.spinGears(t, .35);
  FIG.position.copy(FIG.userData.base); FIG.rotation.set(0, 0, 0); FIG.scale.set(1, 1, 1); FIG.visible = true;
  FIG.setLook('turk|neutral|idle');
  for (const o of [mitt, handCandle, glowSpr]) o.visible = false; handCandleL.intensity = 0;
  POE.visible = false; roadA.turkCard.visible = roadA.driver.visible = false;
  for (const f of [POE, roadA.turkCard, roadA.driver]) { f.rotation.set(0, 0, 0); f.scale.set(Math.sign(f.scale.x) || 1, 1, 1); }
  keyL.intensity = 0; bloom.strength = .38; bloom.threshold = .95; bloom.radius = .6; coolFill.intensity = .85;
}
const act = (k, t, spec) => {
  C[k].visible = true;
  // the showman never holds one gesture for long: cycle presenting poses every 1.1 s with a small anticipation punch
  if (k === 'show' && spec.pose === 'gesture') { const i = Math.floor((t + .3) / 1.1); spec = { ...spec, pose: ['gesture', 'gesture2', 'hold_out', 'gesture'][i % 4], punch: spec.punch || { t0: i * 1.1 - .3, amp: .045 } }; }
  return CA.act(C[k], t, { role: C[k].role, ...spec });
};
const place = (k, p, ground = null) => { const c = C[k]; c.visible = true; c.position.copy(p); c.ground = ground ?? p.y; };
const figAct = (t, spec) => CA.act(FIG, t, { role: 'turk', blinkMode: 'lite', ...spec });
function post(t, group) {
  cam.updateMatrixWorld();
  for (const k in C) {
    const c = C[k];
    if (!c.visible) { c.blob.visible = false; continue; }
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - c.position.x, cam.position.z - c.position.z);
    c.blob.visible = c.ground < .05; c.blob.position.set(c.position.x, c.ground + .006, c.position.z); c.blob.scale.set(c.hgt * .55, c.hgt * .24, 1); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  for (const f of [FIG, POE, roadA.turkCard, roadA.driver]) if (f.visible) { const v = f.getWorldPosition(V(0, 0, 0)); const pr = f.parent; const py = pr && pr !== scene ? new THREE.Euler().setFromQuaternion(pr.getWorldQuaternion(new THREE.Quaternion())).y : 0; f.rotation.y = Math.atan2(cam.position.x - v.x, cam.position.z - v.z) - py; }
  if (SETS.hall.visible) { for (const m of crowd.userData.list) { const dx = m.position.x - cam.position.x, dz = m.position.z - cam.position.z; const d = Math.hypot(dx, dz); m.visible = d > 1.9; if (m.visible && d < 3.4) { const q = V(m.position.x, m.position.y + m.hgt * .75, m.position.z).project(cam); if (q.z < 1 && Math.abs(q.x) < .9 && q.y > -.62 && q.y < -.12) m.visible = false; } } crowd.face(cam.position); }   // near blurred faces kept out of the caption band
  VFX.update(t, group);
}
function runCam(rig, T, ...layers) { R.run(cam, rig, T, R.handheld(T + 3.1), ...layers); if (core.camHook) core.camHook(cam); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, travel: o.travel ?? null, fx: o.fx || 'interiorWarm', name: o.name || '' }); }
const flashExp = (t, hits, peak = .3) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak })); renderer.toneMappingExposure = BASE.exposure * (1 + 2 * f); };
const HALL_FX = { fog: { color: '#E6D6C0', density: .012, start: 8, max: .3 } };
const headOf = (k, p) => V(p.x, p.y + C[k].hgt * .76, p.z);
function keyOn(p, { from = V(.6, 1.0, .9), k = 5 } = {}) { keyL.intensity = k; keyL.position.copy(p).add(from); keyL.target.position.copy(p); keyL.target.updateMatrixWorld(); }
// hidden player inside (cabinet-local -> world; the cabinet is at the origin)
const MASTER_Y = FY0 + .06;
function masterIn(t, x, spec = {}) { place('master', V(x, MASTER_Y, -.02), MASTER_Y); C.master.scale.x = 1.12; act('master', t, { expr: 'worried', pose: 'idle', blinkMode: 'lite', ...spec }); turk.seat.position.x = x; }

// ================= VFX (word-keyed) =================
const boardC = () => boardW(0, .03, 0);
VFX.speedLines(K.swept - .05, K.swept + .35, { mode: 'radial', center: [.5, .55], strength: .8, group: 'hookTurk' });
VFX.impactBurst(K.swept + .02, V(0, TOP + .08, 0), { scale: .35, sparks: 0, puffs: 7, flash: true, group: 'hookTurk' });
VFX.emphasis(K.swept + .1, V(.5, 1.95, .95), 'shock', { size: .55, dur: .5, group: 'hookTurk' });
VFX.impactBurst(K.dazzle + .02, V(0, 1.5, -.4), { scale: .4, sparks: 26, sparkColor: '#FFF2B0', sparkSpeed: 2.2, puffs: 0, flash: true, group: 'empress' });
VFX.emphasis(K.won + .02, V(.05, 1.68, .95), 'shock', { size: .5, dur: .5, group: 'play' });
VFX.emphasis(K.clockwork, V(-2.2, 1.9, -1.6), 'exclaim', { size: .3, dur: .6, group: 'crowdNod' });
VFX.emphasis(K.clockwork + .3, V(-.9, 1.95, -2.2), 'question', { size: .32, dur: .8, group: 'crowdNod' });   // clue plant: one sceptic
VFX.emphasis(K.illegal + .1, V(.4, 1.9, .95), 'sweat', { size: .22, dur: .8, group: 'cheat1' });
VFX.speedLines(K.swept2 - .05, K.swept2 + .35, { mode: 'radial', center: [.5, .5], strength: .9, group: 'sweep2' });
VFX.impactBurst(K.swept2 + .02, V(0, TOP + .08, 0), { scale: .4, sparks: 0, puffs: 8, flash: true, group: 'sweep2' });
VFX.emphasis(K.swept2 + .1, V(.05, 1.75, .95), 'shock', { size: .6, dur: .5, group: 'sweep2' });
VFX.emphasis(K.think + .02, V(.38, 2.15, -.5), 'question', { size: .3, dur: 1.0, group: 'think' });
VFX.emphasis(K.argued + .05, V(STUDY[0] + .35, 1.55, STUDY[2] - 1.0), 'exclaim', { size: .25, dur: .7, group: 'poe' });
VFX.screenFlash(K.right - .02, { peak: .3, hold: .03, dur: .14, group: 'reveal' });
VFX.emphasis(K.right + .05, V(.32, .78, .05), 'shock', { size: .3, dur: .5, group: 'reveal' });
VFX.emphasis(K.tiny, V(.12, .92, .08), 'sweat', { size: .1, dur: .9, group: 'candleIn' });
VFX.emphasis(K.cramped, V(.13, .9, .1), 'sweat', { size: .11, dur: .9, group: 'cramped' });
const floorDust = VFX.ambient('snow', new THREE.Box3(V(-3, .3, -2), V(3, 4.5, 3)), { n: 160, color: '#FFE8B8', w: .01, v: V(.02, -.02, 0), vr: .02, twinkle: .6, group: 'reveal0' });

// ======================================================================================
// SHOTS
// ======================================================================================
const Q = pieceAt(3, 6);            // ivory queen: Napoleon's cheating piece
const Qh = Q.userData.home.clone();
const Qbad = sq(7, 2);               // an impossible square
const QbadA = sq(4, 3);

// 1) HOOK a: Napoleon smirks and slides his queen somewhere it can't go (OTS from the Turk's side).
{
  const A = fc(S.nap, C.nap.hgt, { size: 'mcu', yaw: PI + .42, x: .5, eyeY: .3, fov: 44, height: 'high' });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: K.machine1 + .2, ease: R.ease.inOutSine });
  shot(0, (T, t) => {
    reset(t);
    place('nap', S.nap); act('nap', t, { talk: TALK, expr: 'smug', pose: t > K.cheated - .25 ? 'point' : 'idle', punch: { t0: K.cheated - .25 }, gaze: 'D', blinkMode: 'lite' });
    arcMove(Q, Qh, Qbad, t, K.cheated - .05, .55, .12);
    runCam(rig, T); post(t, 'hookNap');
    return { focus: t > K.cheated - .35 ? Q.getWorldPosition(V(0, 0, 0)) : headOf('nap', S.nap), fx: HALL_FX };
  }, { cut: true, name: 'hookNap' });
}
// 1b) HOOK b: low angle on the Turk; on "swept" its arm sweeps the board, pieces fly at camera.
{
  const p = V(0, 1.25, -.3);
  const A = R.frameAt(p, { size: 1.5, frac: .85, fov: 70, yaw: .45, dy: -.55, screen: [.5, .42] });
  const B = R.frameAt(p, { size: 1.15, frac: .85, fov: 70, yaw: .3, dy: -.45, screen: [.5, .42] });
  const rig = R.flyTo(A, B, { dur: K.boardH - K.machine1, ease: R.ease.inOutSine, drift: .04 });
  shot(K.machine1 - .05, (T, t) => {
    reset(t);
    Q.position.copy(Qbad);
    figAct(t, { expr: t < K.machine2 ? 'neutral' : 'smug', pose: t < K.swept - .12 ? 'hold' : 'strike', gaze: t < K.swept ? 'D' : '', lean: t > K.swept - .1 ? { deg: -10, t0: K.swept - .1, dur: .12 } : null });
    sweep(t, K.swept, 1, 1);
    place('nap', S.nap); act('nap', t, { expr: t < K.swept ? 'smug' : 'shocked', pose: t < K.swept ? 'idle' : 'cheeks', hop: t > K.swept ? { t0: K.swept + .03, h: .08 } : null, blink: false });
    runCam(rig, T, R.dutch(t, .06, K.swept, .3)); VFX.applyCam(cam, VFX.screenShake(t, [K.swept + .02]), VFX.zoomPunch(t, K.swept + .02, { amount: .08, hold: .2, release: .3 }));
    flashExp(t, [K.swept + .02], .2); post(t, 'hookTurk');
    return { focus: V(0, 1.1, 0).distanceTo(cam.position), fx: HALL_FX };
  }, { cut: true, name: 'hookTurk' });
}
// 2) "Meet the Turk": crane-orbit reveal of the cabinet in the hall; push to the cabinet, tilt up to the figure.
{
  const t0 = K.meet - PRE;
  const A = R.state([3.4, 3.3, 4.6], [0, 1.0, 0], 60);
  const Bc = R.frameAt(V(0, .55, .31), { size: 1.35, frac: .9, fov: 50, yaw: -.35, dy: .25, screen: [.5, .62] });
  const Cf = R.frameAt(V(0, 1.1, -.45), { size: .9, frac: .62, fov: 48, yaw: -.2, dy: -.3, screen: [.5, .36] });
  const rig = R.chain([
    { at: 0, rig: R.flyTo(A, Bc, { dur: K.cabinet - t0 + .2, ease: R.ease.inOutSine, drift: .03 }) },
    { at: K.robed - t0 - .15, rig: R.flyTo(Bc, Cf, { dur: .8, ease: R.ease.inOutSine, drift: .04 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    figAct(t, { expr: t > K.top ? 'smug' : 'neutral', pose: t > K.robed ? 'hips' : 'idle' });
    place('show', S.show); act('show', t, { talk: TALK, expr: 'happy', pose: 'gesture', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'reveal0');
    return { focus: T < K.robed - t0 ? V(0, .6, .3) : figHead(), fx: HALL_FX };
  }, { name: 'reveal' });
}
// 3) "built in 1770 to dazzle Empress Maria Theresa in Vienna": over the Turk toward the throne; sparkles; push to the Empress.
{
  const t0 = K.built - PRE;
  const A = R.state([-1.4, 1.3, 1.9], [0, 1.25, -9.5], 46);
  const B = R.frameAt(V(S.emp.x, S.emp.y + 1.72 * .76, S.emp.z), { size: .42, frac: .45, fov: 30, yaw: -.08, dy: -.1, screen: [.5, .38] });
  const rig = R.chain([
    { at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.06, dur: 1.6, ease: R.ease.inOutSine }) },
    { at: K.empress - t0 - .2, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.06, dur: 1.6, ease: R.ease.inOutSine })(K.empress - t0 - .2), B, { dur: .8, ease: R.ease.inOutSine, drift: .04 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    figAct(t, { expr: 'smug', pose: t > K.dazzle ? 'wave' : 'idle' });
    place('emp', S.emp, S.emp.y); act('emp', t, { expr: t > K.empress - .1 ? 'happy' : 'neutral', pose: t > K.empress ? 'cheeks' : 'idle', hop: t > K.empress ? { t0: K.empress, h: .05 } : null, blinkMode: 'lite' });
    place('show', S.showBow); act('show', t, { talk: TALK, expr: 'happy', pose: 'gesture', lean: { deg: 14, t0: K.built, dur: .3 } });
    runCam(rig, T); post(t, 'empress');
    return { focus: T < K.empress - t0 ? V(0, 1.4, -6).distanceTo(cam.position) : headOf('emp', S.emp), fx: HALL_FX };
  }, { name: 'empress' });
}
// 4) "And it didn't just play chess. It usually won.": two-shot from the side; the Turk moves, the courtier's king topples.
const TQ = pieceAt(3, 1), TQh = TQ.userData.home.clone(), TQto = sq(5, 6);
const OK_ = pieceAt(6, 7);
{
  const t0 = K.andB - PRE;
  const A = R.frameAt(V(0, 1.15, .25), { size: 1.9, frac: .92, fov: 52, yaw: .9, dy: .2, screen: [.5, .5] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 52, scale: 1.15, dur: K.won - t0 + .6, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    const mv = t > K.play - .15 && t < K.play + .5;
    figAct(t, { expr: t > K.won ? 'smug' : 'neutral', pose: mv ? 'strike' : t > K.won ? 'hips' : 'idle', gaze: mv ? 'D' : '' });
    arcMove(TQ, TQh, TQto, t, K.play - .1, .5, .05);
    if (t > K.won - .05) { const u = easeIn(clamp((t - (K.won - .05)) / .22)); OK_.rotation.x = u * PI / 2; OK_.position.y = OK_.userData.home.y + .01 * u; }
    place('opp', S.opp); act('opp', t, { expr: t < K.usually ? 'smug' : t < K.won ? 'worried' : 'shocked', pose: t < K.won ? 'think' : 'cheeks', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'play');
    return { focus: boardC(), fx: HALL_FX };
  }, { name: 'play' });
}
// 5) "its showman opened the doors one by one": the showman swings the three doors open.
const doorK = (t, t0) => easeOut(clamp((t - t0) / .35));
{
  const t0 = K.before - PRE;
  const A = R.frameAt(V(.25, .75, .3), { size: 1.7, frac: .95, fov: 56, yaw: .7, dy: .35, screen: [.5, .55] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 56, scale: 1.22, dur: K.gears - t0, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    turk.openDoor(0, doorK(t, K.opened)); turk.openDoor(1, doorK(t, K.one1)); turk.openDoor(2, doorK(t, K.one2));
    turk.spinGears(t, 1.0);
    figAct(t, { expr: 'smug', pose: 'idle' });
    place('show', V(1.45 - .4 * clamp((t - K.showman) / .8), 0, .55)); act('show', t, { talk: TALK, expr: 'happy', pose: t > K.opened - .15 ? 'gesture' : 'wave', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'doors');
    return { focus: V(-.1, .6, .35), fx: HALL_FX };
  }, { name: 'doors' });
}
// 6) "gears, wheels": close-up into the machinery compartment.
{
  const t0 = K.gears - .05;
  const p = V(-.4, .54, .02);
  const A = R.frameAt(p, { size: .42, frac: .95, fov: 48, yaw: -.35, dy: .05, screen: [.5, .5] });
  const B = R.frameAt(p, { size: .3, frac: .95, fov: 48, yaw: -.15, dy: .02, screen: [.5, .5] });
  const rig = R.flyTo(A, B, { dur: K.candle - t0 + .1, ease: R.ease.inOutSine, drift: .03 });
  shot(t0, (T, t) => {
    reset(t); setLook('inside');
    for (const i of [0, 1, 2]) turk.openDoor(i, 1); turk.spinGears(t, 1.6);
    keyOn(p, { from: V(.3, .6, 1.1), k: 3.5 });
    runCam(rig, T); post(t, 'gears');
    return { focus: p };
  }, { name: 'gears' });
}
// 7) "a candle shining right through": the back door opens, the showman's candle glows through the gears.
{
  const t0 = K.candle - .1;
  const p = V(-.4, .55, .0);
  const A = R.frameAt(p, { size: .55, frac: .95, fov: 50, yaw: -.3, dy: .1, screen: [.5, .52] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 50, scale: 1.12, dur: K.nothing - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t); setLook('inside');
    for (const i of [0, 1, 2]) turk.openDoor(i, 1); turk.spinGears(t, 1.2);
    const kb = easeOut(clamp((t - t0) / .3)); turk.openDoor('back', kb);
    const cp = V(-.36, .5, -.55 - .05 * Math.sin(t * 2)); handCandle.visible = true; handCandle.position.copy(cp);
    const fl = 1 + .08 * Math.sin(t * 23) + .05 * Math.sin(t * 37);
    handCandleL.position.copy(cp).add(V(0, .2, .15)); handCandleL.intensity = 6 * kb * fl;
    glowSpr.visible = true; glowSpr.position.copy(cp).add(V(0, .18, .1)); glowSpr.scale.setScalar(.5 * kb * fl); glowSpr.material.opacity = .8 * kb;
    bloom.strength = .5; bloom.threshold = .75;
    place('show', V(-.4, 0, -.95)); act('show', t, { talk: TALK, expr: 'happy', pose: 'hold', blink: false });
    runCam(rig, T); post(t, 'candle');
    return { focus: p };
  }, { name: 'candle' });
}
// 8) "Nothing in there but clockwork.": the crowd leans in, convinced, over the open cabinet.
{
  const t0 = K.nothing - .02;
  const A = R.state([.6, 1.05, 2.1], [-1.6, 1.25, -1.2], 48);
  const rig = R.push({ from: A.pos, to: [.4, 1.1, 1.7], look: A.look, fov0: 48, fov1: 45, dur: 1.4, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    for (const i of [0, 1, 2]) turk.openDoor(i, 1); turk.spinGears(t, 1.0);
    figAct(t, { expr: 'smug', pose: 'hips' });
    runCam(rig, T); post(t, 'crowdNod');
    return { focus: V(-2.2, 1.4, -1.6), fx: HALL_FX };
  }, { name: 'crowdNod' });
}
// 9) "For decades it toured Europe": the wagon rolls past the signpost (Paris / London / Vienna).
{
  const t0 = K.toured - .75;
  const W0 = V(ROAD[0], 0, ROAD[2] + 2), W1 = V(ROAD[0], 0, ROAD[2] - 9);
  const wpAt = t => W0.clone().lerp(W1, clamp((t - t0) / (K.benjamin - t0 + .2)));
  const rig = T => { const t = t0 + T, w = wpAt(t), k = R.ease.smoother(T / 1.9); return R.state([w.x + 5.2 - 1.2 * k, 1.35 - .2 * k, w.z - 2.2 - 1.5 * k], [w.x - .3, 1.55, w.z - .4], 52); };
  shot(t0, (T, t) => {
    reset(t); use('road');
    const u = clamp((t - t0) / (K.benjamin - t0 + .2)); const wp = W0.clone().lerp(W1, u);
    roadA.wagon.position.set(wp.x - ROAD[0] - .6, 0, wp.z - ROAD[2]); roadA.wagon.rotation.y = PI;
    roadA.wheels.forEach(w => w.rotation.x = -u * 11 / .45);
    roadA.wagon.position.y = .02 * Math.abs(Math.sin(t * 11));
    roadA.turkCard.visible = true; CA.act(roadA.turkCard, t, { role: 'turk', expr: 'smug', pose: 'wave', blinkMode: 'lite' });
    roadA.driver.visible = true; CA.act(roadA.driver, t, { role: 'showman', expr: 'happy', pose: 'hold', blinkMode: 'lite' });
    roadA.turkCard.position.set(.15, 1.18 + .01 * Math.sin(t * 11), -.5); roadA.driver.position.set(.15, 1.05, 1.15);
    runCam(rig, T); post(t, 'road');
    return { focus: wp.clone().add(V(0, 1.2, 0)), fx: { fog: { color: '#CFE0F4', density: .004, start: 25, max: .18, skyFog: 0 }, dof: { farK: .25, maxBlur: 8 } } };
  }, { fx: 'exteriorDay', name: 'road' });
}
// 10) "took on Benjamin Franklin": Franklin at the board, pondering, then delighted.
{
  const t0 = K.benjamin - .1;
  const A = fc(S.opp, 1.72, { size: 'mcu', yaw: -.5, x: .58, fov: 46, eyeY: .34 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.1, dur: 1.4, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    place('frank', S.opp); act('frank', t, { talk: TALK, expr: t > K.franklin + .3 ? 'happy' : 'neutral', pose: 'think', gaze: 'D', blinkMode: 'lite' });
    figAct(t, { expr: 'smug', pose: 'strike', gaze: 'D' });
    runCam(rig, T); post(t, 'franklin');
    return { focus: headOf('frank', S.opp), fx: HALL_FX };
  }, { name: 'franklin' });
}
// 11) "and in 1809, faced Napoleon himself": Napoleon strides up the gallery (low angle), stops and points at the Turk.
{
  const t0 = K.eighteen - .12;
  const from = V(.6, 0, 5.5), to = S.nap;
  const camP = [-1.45, .5, 1.75];
  const napAt = (t) => { const u = clamp((t - (t0 - .2)) / (K.napT - .05 - (t0 - .2))); return from.clone().lerp(to, u); };
  const rig = T => { const t = t0 + T, n = napAt(t); const k = R.ease.smoother(T / (K.himself - t0 + .5)); return R.state([camP[0] + .15 * k, camP[1] + .05 * k, camP[2] + .1 * k], [n.x, 1.25 + .1 * (1 - k), n.z], 60 - 3 * k); };
  shot(t0, (T, t) => {
    reset(t);
    place('nap', from); act('nap', t, { talk: TALK, expr: 'smug', pose: t > K.napT ? 'point' : 'hips', walk: { from: [from.x, from.z], to: [to.x, to.z], t0: t0 - .2, t1: K.napT - .05, face: false }, blinkMode: 'lite' });
    figAct(t, { expr: t > K.himself ? 'smug' : 'neutral', pose: 'idle', gaze: 'R' });
    runCam(rig, T); post(t, 'napEnter');
    return { focus: headOf('nap', C.nap.position), fx: HALL_FX };
  }, { name: 'napEnter' });
}
// 12) "He tried an illegal move.": over the Turk's turban at Napoleon; the queen slides where it can't.
{
  const t0 = K.heA - .1;
  const A = fc(S.nap, C.nap.hgt, { size: 'ms', yaw: PI + .35, x: .58, fov: 50, eyeY: .3, height: 'high' });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 50, scale: 1.12, dur: 1.6, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    place('nap', S.nap); act('nap', t, { talk: TALK, expr: 'smug', pose: t > K.illegal - .25 ? 'point' : 'idle', punch: { t0: K.illegal - .25 }, gaze: t > K.illegal + .3 ? 'L' : 'D', blinkMode: 'lite' });
    arcMove(Q, Qh, QbadA, t, K.illegal - .05, .5, .015);
    figAct(t, { expr: 'neutral', pose: 'idle', gaze: 'D' });
    runCam(rig, T); post(t, 'cheat1');
    return { focus: headOf('nap', S.nap), fx: HALL_FX };
  }, { name: 'cheat1' });
}
// board close-up helper: the Turk's mitt picks the queen and puts it back / takes it away
function boardCU(t0, look = boardW(.05, 0, .05)) {
  const A = R.frameAt(look, { size: .34, frac: .95, fov: 46, yaw: .5, dy: .26, screen: [.5, .56] });
  const B = R.frameAt(look, { size: .28, frac: .95, fov: 46, yaw: .35, dy: .2, screen: [.5, .56] });
  return R.flyTo(A, B, { dur: 1.0, ease: R.ease.fly, drift: .03 });
}
function mittTo(pW, pinch, rotY = -PI / 2 + .3) {   // pinch point at pW, approaching from the Turk's side (-Z)
  mitt.visible = true; mitt.setPinch(pinch); mitt.rotation.set(0, rotY, -.35);
  mitt.updateMatrixWorld(); const off = mitt.pinchLocal.clone().applyEuler(mitt.rotation);
  mitt.position.copy(pW).sub(off);
}
// 13) "The Turk put the piece back.": CU, the mitt plucks the queen off the bad square and sets it home.
{
  const t0 = K.turkA - .08, tGrab = K.put - .02, tSet = K.back + .02;
  const rig = boardCU(t0);
  shot(t0, (T, t) => {
    reset(t); figAct(t, { expr: 'neutral' });
    Q.position.copy(QbadA);
    if (t > tGrab) arcMove(Q, QbadA, Qh, t, tGrab, tSet - tGrab, .06);
    const qW = boardW(Q.position.x, Q.position.y + .05, Q.position.z);
    const kIn = easeOut(clamp((t - t0) / .3)), kOut = easeIn(clamp((t - (tSet + .1)) / .3));
    const pin = t < tGrab ? clamp((t - (tGrab - .15)) / .15) : t < tSet ? 1 : 1 - clamp((t - tSet) / .1);
    mittTo(qW.clone().add(V(0, .08 * (1 - kIn) + .1 * kOut, -.25 * (1 - kIn) - .3 * kOut)), pin);
    keyOn(boardC(), { k: 3 });
    runCam(rig, T); post(t, 'putBack');
    return { focus: boardC() };
  }, { name: 'putBack' });
}
// 14) "He tried again.": Napoleon, eyes narrowed, slides the queen again.
{
  const t0 = K.heB - .08;
  const A = fc(S.nap, C.nap.hgt, { size: 'mcu', yaw: PI - .3, x: .45, fov: 46, eyeY: .32, height: 'high' });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.1, dur: 1.0, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    place('nap', S.nap); act('nap', t, { expr: t > K.again ? 'angry' : 'smug', pose: 'point', shake: { t0: K.again, t1: K.again + .9, amp: .012, hz: 14 }, lean: { deg: -5, t0: K.again, dur: .15 }, punch: { t0: K.again }, gaze: 'D', fx: false, blinkMode: 'lite' });
    arcMove(Q, Qh, QbadA, t, K.again - .1, .4, .015);
    figAct(t, { expr: 'neutral', gaze: 'D' });
    runCam(rig, T); post(t, 'cheat2');
    return { focus: headOf('nap', S.nap), fx: HALL_FX };
  }, { name: 'cheat2' });
}
// 15) "It took his piece away.": CU, the mitt lifts the queen off the board and out of frame.
{
  const t0 = K.tookB - .2, tGrab = K.tookB + .05;
  const rig = boardCU(t0, boardW(.08, 0, .02));
  shot(t0, (T, t) => {
    reset(t); figAct(t, { expr: 'neutral' });
    Q.position.copy(QbadA);
    const lift = easeIn(clamp((t - (tGrab + .12)) / .55));
    if (t > tGrab + .12) Q.position.add(V(-.05 * lift, .45 * lift, -.4 * lift));
    const qW = boardW(Q.position.x, Q.position.y + .05, Q.position.z);
    const kIn = easeOut(clamp((t - t0) / .25));
    mittTo(qW.clone().add(V(0, .08 * (1 - kIn), -.25 * (1 - kIn))), clamp((t - (tGrab - .1)) / .15));
    keyOn(boardC(), { k: 3 });
    runCam(rig, T); post(t, 'takeAway');
    return { focus: boardC() };
  }, { name: 'takeAway' });
}
// 16) "A third time,": Napoleon grabs a bishop with a big grin (push-in).
const NB = pieceAt(2, 5);
{
  const t0 = K.third - .05;
  const A = fc(S.nap, C.nap.hgt, { size: 'mcu', yaw: PI + .3, x: .42, fov: 44, eyeY: .33, height: 'eye' });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 40, scale: 1.12, dur: K.turkC - t0 + .1, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t); Q.visible = false;
    place('nap', S.nap); act('nap', t, { talk: TALK, expr: 'smug', pose: 'point', gaze: 'D', blinkMode: 'lite' });
    arcMove(NB, NB.userData.home, sq(6, 1), t, K.third + .15, .5, .03);
    figAct(t, { expr: 'angry', pose: 'idle', gaze: 'D', fx: false });
    runCam(rig, T); post(t, 'cheat3');
    return { focus: headOf('nap', S.nap), fx: HALL_FX };
  }, { name: 'cheat3' });
}
// 17) "and the Turk swept the whole board clean.": wide side view, the sweep, everyone shocked.
{
  const t0 = K.turkC - .12;
  const A = R.frameAt(V(0, 1.1, .2), { size: 2.6, frac: .95, fov: 60, yaw: -1.2, dy: .05, screen: [.5, .48] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 60, scale: 1.12, dur: 1.6, ease: R.ease.outCubic });
  shot(t0, (T, t) => {
    reset(t); Q.visible = false; NB.position.copy(sq(6, 1)); NB.userData.home = NB.userData.home;   // bishop sits on the bad square until the sweep
    const nbHome = NB.userData.home; NB.userData.home = sq(6, 1); sweep(t, K.swept2, -1, 3); NB.userData.home = nbHome;
    if (t < K.swept2) NB.position.copy(sq(6, 1));
    figAct(t, { expr: t < K.swept2 ? 'angry' : 'smug', pose: t < K.swept2 - .12 ? 'hold' : 'strike', fx: false, lean: t > K.swept2 - .1 ? { deg: 10, t0: K.swept2 - .1, dur: .12 } : null });
    place('nap', S.nap); act('nap', t, { expr: t < K.swept2 ? 'smug' : 'shocked', pose: t < K.swept2 ? 'point' : 'cheeks', hop: t > K.swept2 ? { t0: K.swept2 + .03, h: .1 } : null, blink: false });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [K.swept2 + .02]), VFX.zoomPunch(t, K.swept2 + .02, { amount: .07, hold: .2, release: .3 }));
    flashExp(t, [K.swept2 + .02], .2); post(t, 'sweep2');
    return { focus: V(0, 1.2, .3), fx: HALL_FX };
  }, { cut: true, name: 'sweep2' });
}
// 18) "Napoleon, they say, was amused.": CU Napoleon goes from stunned to laughing; pieces on the floor.
{
  const t0 = K.napD - .1;
  const A = fc(S.nap, C.nap.hgt, { size: 'ms', yaw: -.45, x: .62, fov: 52, eyeY: .33 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.12, dur: 2.2, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t); Q.visible = false; sweep(K.swept2 + 3, K.swept2, -1, 3);
    place('nap', S.nap);
    const laugh = t > K.amused - .05;
    act('nap', t, { expr: laugh ? 'laugh' : t > K.say ? 'neutral' : 'shocked', pose: laugh ? 'laugh' : 'idle', laugh: laugh ? { t0: K.amused - .05 } : null, blinkMode: 'lite' });
    runCam(rig, T); post(t, 'amused');
    return { focus: headOf('nap', S.nap), fx: HALL_FX };
  }, { name: 'amused' });
}
// 19) "But how can gears think?": slow push on the Turk figure's face; question mark.
{
  const t0 = K.but - PRE;
  const A = R.frameAt(V(0, 1.2, -.48), { size: .62, frac: .55, fov: 44, yaw: .25, dy: -.15, screen: [.5, .4] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 44, scale: 1.2, dur: K.edgar - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t); turk.openDoor(0, 1); turk.spinGears(t, .8);
    figAct(t, { expr: 'neutral', pose: 'idle', gaze: t > K.think ? 'U' : '' });
    runCam(rig, T); post(t, 'think');
    return { focus: figHead(), fx: HALL_FX };
  }, { name: 'think' });
}
// 20) "Edgar Allan Poe argued that a man had to be hiding inside.": Poe writing by candlelight, jabs the page.
{
  const t0 = K.edgar - PRE;
  const P0 = V(STUDY[0], 0, STUDY[2] - 1.05);
  const A = fc(P0, 1.7, { size: 'ms', yaw: .45, x: .5, fov: 50, eyeY: .32 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 50, scale: 1.16, dur: K.man - t0 + .2, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t); use('study');
    POE.visible = true; POE.position.set(0, 0, -1.05);
    POE.tint(.8); CA.act(POE, t, { role: 'poe', talk: TALK, expr: t > K.argued ? 'smug' : 'worried', pose: t > K.argued - .1 ? 'point' : 'think', fx: false, blinkMode: 'lite' });
    const fl = 1 + .06 * Math.sin(t * 19) + .04 * Math.sin(t * 31); studyA.lampL.intensity = 3.2 * fl;
    runCam(rig, T); post(t, 'poe');
    return { focus: V(P0.x, 1.3, P0.z), fx: { fog: { color: '#1E2340', density: .01, start: 6, max: .3 } } };
  }, { fx: 'night', name: 'poe' });
}
// 21) "...hiding inside": push down onto Poe's sketch of a man folded inside the box.
{
  const t0 = K.man - .06;
  const pp = studyA.paper.getWorldPosition(V(0, 0, 0));
  const A = R.state([pp.x + .08, pp.y + .62, pp.z + .3], [pp.x, pp.y, pp.z - .02], 40);
  const rig = R.push({ from: A.pos, to: [pp.x + .03, pp.y + .44, pp.z + .14], look: A.look, fov0: 40, fov1: 38, dur: K.heR - t0 + .2, ease: R.ease.inOutSine, roll0: -.06, roll1: .02 });
  shot(t0, (T, t) => {
    reset(t); use('study');
    POE.visible = true; POE.position.set(0, 0, -1.05); POE.tint(.8); CA.act(POE, t, { role: 'poe', expr: 'smug', pose: 'point', fx: false, blink: false });
    studyA.lampL.intensity = 3.2 * (1 + .06 * Math.sin(t * 19));
    runCam(rig, T); post(t, 'sketch');
    return { focus: pp, fx: { fog: { enabled: false } } };
  }, { fx: 'night', name: 'sketch' });
}
// 22) "He was right. A chess master sat in there on a sliding seat,": the front vanishes on "right" -> the hidden player.
{
  const t0 = K.heR - .02;
  const A = R.frameAt(V(.05, .55, .3), { size: 1.4, frac: .95, fov: 48, yaw: .3, dy: .15, screen: [.5, .58] });
  const B = R.frameAt(V(.15, .55, .05), { size: .75, frac: .95, fov: 46, yaw: .2, dy: .05, screen: [.5, .58] });
  const rig = R.chain([
    { at: 0, rig: R.hold({ pos: A.pos, look: A.look, fov: 48, drift: .05 }) },
    { at: K.right - t0 + .15, rig: R.flyTo(A, B, { dur: K.sliding - K.right, ease: R.ease.inOutSine, drift: .03 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    const open = t > K.right - .02;
    turk.cutaway(open); turk.candleG.visible = open; turk.candleL.intensity = open ? 1.5 : 0;
    figAct(t, { expr: open ? 'shocked' : 'smug', pose: 'idle' });
    if (open) masterIn(t, .2 - .3 * ease(clamp((t - K.sliding) / .5)), { expr: t < K.master + .2 ? 'shocked' : 'worried', gaze: t < K.sliding ? '' : 'L' });
    runCam(rig, T); post(t, 'reveal');
    return { focus: V(.1, .55, .05), fx: HALL_FX };
  }, { cut: true, name: 'reveal' });
}
// 23) "shifting side to side as each door opened,": ghost cutaway, doors open in turn, the player slides away from each.
{
  const t0 = K.shifting - .12;
  const A = R.frameAt(V(.0, .58, .2), { size: 1.6, frac: .95, fov: 50, yaw: .55, dy: .45, screen: [.5, .58] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 50, scale: 1.08, dur: 2.2, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    turk.cutaway(true); turk.candleG.visible = true; turk.candleL.intensity = 1.2;
    // door 0 (machinery) opens -> he is right; doors 1+2 open -> he slides left behind the gears
    const k0 = doorK(t, K.shifting), k1 = doorK(t, K.side2 + .05);
    const x = lerp(.25, -.38, ease(clamp((t - K.side2 + .2) / .35)));
    masterIn(t, x, { expr: 'worried', gaze: t < K.side2 ? 'L' : 'R' });
    place('show', V(1.0, 0, .62)); act('show', t, { talk: TALK, expr: 'happy', pose: 'gesture', blinkMode: 'lite' });
    figAct(t, { expr: 'smug', pose: 'idle' });
    // cutaway keeps only the door leaves (swinging), so we see him dodge each opening
    turk.shell.front.visible = true; turk.shell.front.children.forEach(ch => { ch.visible = turk.doors.includes(ch); });
    turk.openDoor(0, k0); turk.openDoor(1, k1); turk.openDoor(2, k1);
    runCam(rig, T); post(t, 'shift');
    return { focus: V(0, .55, .2), fx: HALL_FX };
  }, { name: 'shift' });
}
// 24) "so the crowd never saw him.": the crowd's view: every door open, nothing but clockwork; they applaud.
{
  const t0 = K.crowd - .25;
  const A = R.state([-.5, 1.45, 3.2], [.1, .6, 0], 50);
  const rig = R.push({ from: A.pos, to: [-.35, 1.35, 2.8], look: A.look, fov0: 50, fov1: 48, dur: 1.4, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    for (const i of [0, 1, 2]) turk.openDoor(i, 1); turk.spinGears(t, 1);
    place('show', V(1.0, 0, .62)); act('show', t, { talk: TALK, expr: 'happy', pose: 'gesture', blinkMode: 'lite' });
    figAct(t, { expr: 'smug', pose: 'hips' });
    runCam(rig, T); post(t, 'crowdView');
    return { focus: V(0, .6, .2), fx: HALL_FX };
  }, { name: 'crowdView' });
}
// 25) "Magnets under the board showed him every move,": inside, looking up at the iron discs; they jump as pieces move.
const MAG_SEQ = [[3, 1], [5, 6], [4, 3], [2, 5], [6, 1]];
{
  const t0 = K.magnets - .04;
  const p = V(.0, TOP - .1, 0);
  const A = R.state([.48, .34, .2], [.0, TOP - .07, -.08], 54);
  const B = R.state([.4, .38, .16], [-.04, TOP - .07, -.08], 50);
  const rig = R.flyTo(A, B, { dur: K.lever - t0, ease: R.ease.inOutSine, drift: .02 });
  shot(t0, (T, t) => {
    reset(t); setLook('inside');
    turk.cutaway(true); turk.magnets.visible = true; turk.candleG.visible = true; turk.candleG.position.set(-.5, FY0 + .01, -.18); turk.candleL.position.set(-.5, FY0 + .12, -.18); turk.candleL.intensity = 2.2 * (1 + .06 * Math.sin(t * 21));
    MAG_SEQ.forEach(([f, r], i) => { const tt = K.showed + i * .2; const k = Math.exp(-Math.pow((t - tt - .08) / .1, 2)) + (t > tt + .1 ? .25 : 0) * 0; turk.magnetPull(f, r, clamp(t > tt ? Math.max(k, t < tt + .1 ? 1 : 0) : 0)); });
    masterIn(t, -.32, { expr: 'neutral', gaze: 'U', blinkMode: 'lite' });
    keyOn(p, { from: V(.3, -.2, .3), k: 6 });
    runCam(rig, T); post(t, 'magnets');
    return { focus: p };
  }, { cut: true, name: 'magnets' });
}
// 26) "a lever worked the Turk's arm,": cutaway, the player pushes the lever, the figure's arm moves above.
{
  const t0 = K.lever - .1;
  const A = R.frameAt(V(.15, .72, -.1), { size: .8, frac: .9, fov: 52, yaw: .6, dy: 0, screen: [.5, .45] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 52, scale: 1.08, dur: 1.6, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t);
    turk.cutaway(true); turk.lever.visible = true; turk.candleG.visible = true; turk.candleL.intensity = 1.6;
    const k = ease(clamp((t - K.worked) / .3)) - ease(clamp((t - K.arm - .35) / .3)) * .0;
    turk.setLever(k);
    masterIn(t, .2, { expr: 'neutral', pose: k > .3 ? 'strike' : 'hold', blinkMode: 'lite' });
    figAct(t, { expr: 'smug', pose: k > .5 ? 'strike' : 'idle', gaze: k > .5 ? 'D' : '' });
    runCam(rig, T); post(t, 'lever');
    return { focus: V(.1, .8, -.1), fx: HALL_FX };
  }, { name: 'lever' });
}
// 27) "and one candle lit his tiny hideout.": CU the player's face by candlelight, cramped and sweating.
{
  const t0 = K.oneC - .1;
  const hp = V(.2, MASTER_Y + .56 * .74, -.02);
  const A = R.frameAt(hp, { size: .2, frac: .55, fov: 46, yaw: .55, dy: .02, screen: [.5, .44] });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 46, scale: 1.18, dur: K.so - t0 + .3, ease: R.ease.inOutSine });
  shot(t0, (T, t) => {
    reset(t); setLook('inside');
    turk.cutaway(true); turk.candleG.visible = true; turk.candleL.intensity = 2.6 * (1 + .07 * Math.sin(t * 23) + .04 * Math.sin(t * 37));
    masterIn(t, .2, { expr: t > K.tiny ? 'worried' : 'neutral', gaze: t > K.candleC ? 'R' : '', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'candleIn');
    return { focus: hp };
  }, { name: 'candleIn' });
}
// 28) "So for eighty-four years, the world's most famous thinking machine": the crowd applauds; the Turk taps its head.
{
  const t0 = K.so - PRE;
  const A = R.frameAt(V(0, 1.35, -.3), { size: 1.0, frac: .5, fov: 46, yaw: .15, dy: -.1, screen: [.5, .42] });
  void A; const rig = R.orbit({ center: [0, 1.3, -.3], radius: 3.6, radius1: 2.9, a0: -.65, a1: .3, height: .15, height1: .35, fov: 46, fov1: 44, dur: K.was - t0 + .2, ease: R.ease.move });   // orbit: the one crane/orbit move of the film
  shot(t0, (T, t) => {
    reset(t);
    figAct(t, { expr: t > K.thinking ? 'smug' : 'happy', pose: t > K.thinking - .05 ? 'think' : 'wave' });
    place('show', S.show); act('show', t, { talk: TALK, expr: 'happy', pose: 'gesture', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'famous');
    return { focus: figHead(), fx: HALL_FX };
  }, { name: 'famous' });
}
// 29) "was really just a very cramped chess player.": the reveal again, the player squished below the smug figure; tiny wave.
{
  const t0 = K.was - .03;
  const A = R.frameAt(V(.12, .55, .0), { size: .42, frac: .9, fov: 46, yaw: .35, dy: .05, screen: [.5, .42] });
  const B = R.frameAt(V(.06, .7, -.1), { size: .9, frac: .95, fov: 50, yaw: .3, dy: -.05, screen: [.5, .40] });
  const rig = R.flyTo(A, B, { dur: DUR - t0 + .2, ease: R.ease.inOutSine, drift: .03 });
  shot(t0, (T, t) => {
    reset(t);
    turk.cutaway(true); turk.candleG.visible = true; turk.candleL.intensity = 1.8 * (1 + .06 * Math.sin(t * 21));
    masterIn(t, .14, { expr: t > K.cramped ? 'happy' : 'worried', pose: t > K.cramped ? 'wave' : 'idle', blinkMode: 'lite' });
    C.master.scale.y = 1 - .06 * ease(clamp((t - K.really) / .4)); C.master.scale.x = 1.12 + .1 * ease(clamp((t - K.really) / .4));
    figAct(t, { expr: 'smug', pose: 'hips' });
    runCam(rig, T); post(t, 'cramped');
    return { focus: V(.12, .6, 0), fx: HALL_FX };
  }, { name: 'cramped' });
}

shots.sort((a, b) => a.start - b.start);
// continuous camera: every same-set boundary that is not a deliberate hard cut becomes a camera TRAVEL (no dissolve);
// dissolves only where the location changes (hall <-> road <-> study).
const NO_TRAVEL = new Set(['road', 'franklin', 'poe']);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && !NO_TRAVEL.has(s.name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });   // travel never eats more than ~30 % of a short shot
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
