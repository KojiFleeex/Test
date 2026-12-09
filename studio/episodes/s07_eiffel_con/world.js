// Short S07 — "The Man Who Sold the Eiffel Tower" (Victor Lustig, Paris 1925)
// New in S07: engine3d/city.js (textured facades, shops, street life), DR.passBehind (camera swings from the face to
// over the shoulder and reveals what the character looks at), render3d --framecheck (badly framed characters).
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
import { buildSets, SALON, GARE, CHI, ALCA, TOWER_X } from './sets.js';

const { THREE, scene, cam, bloom, renderer, clamp, lerp, ease, hash, V, missingCards } = core;
const PI = Math.PI, TAU = PI * 2;

// ================= timeline helpers (word-keyed) =================
export const TL = window.TL;
const segOf = (sb) => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const findW = (sb, prefix, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(prefix) && ++k === n) return w; throw new Error(`word not found: ${sb} "${prefix}" #${n}`); };
const word = (sb, prefix, n = 1) => findW(sb, prefix, n).start;
const segStart = sb => segOf(sb).words[0].start;
const DUR = TL.duration;
const TALK = CA.wordsToTalk(TL.segments.flatMap(g => g.words), 0, DUR);

const K = {
  man: word('hook.a', 'man'), sold: word('hook.a', 'sold'), eiffel0: word('hook.a', 'eiffel'),
  then: segStart('hook.b'), tried0: word('hook.b', 'tried'), again0: word('hook.b', 'again'),
  victor: segStart('set.a'), con: word('set.a', 'con'), count: word('set.a', 'count'),
  read: segStart('set.b'), rusting: word('set.b', 'rusting'), repairs: word('set.b', 'repairs'), fortune: word('set.b', 'fortune'),
  so: segStart('plan.a'), forged: word('plan.a', 'forged'), letterhead: word('plan.a', 'letterhead'), invited: word('plan.a', 'invited'), six: word('plan.a', 'six'), dealers: word('plan.a', 'dealers'), fanciest: word('plan.a', 'fanciest'), hotel: word('plan.a', 'hotel'),
  secret: segStart('plan.b'), tear: word('plan.b', 'tear'), down: word('plan.b', 'down'), scrap: word('plan.b', 'scrap'), seven: word('plan.b', 'seven'), tons: word('plan.b', 'tons'), iron: word('plan.b', 'iron'),
  one: segStart('fish.a'), poisson: word('fish.a', 'poisson'), bit: word('fish.a', 'bit'), yes: word('fish.a', 'yes'), fish: word('fish.a', 'fish'),
  but: segStart('fish.b'), suspicious: word('fish.b', 'suspicious'), confessed: word('fish.b', 'confessed'), bribe1: word('fish.b', 'bribe'),
  that: segStart('fish.c'), real: word('fish.c', 'real'), bribe2: word('fish.c', 'bribe'),
  paid: word('cash.a', 'paid'), cash0: segStart('cash.a'), fled: word('cash.a', 'fled'), vienna: word('cash.a', 'vienna'), suitcase: word('cash.a', 'suitcase'), cash: word('cash.a', 'cash'),
  best: segStart('twist.a'), embarrassed: word('twist.a', 'embarrassed'), police: word('twist.a', 'police'),
  so2: segStart('again.a'), again: word('again.a', 'again'), dealer: word('again.a', 'dealer'), cops: word('again.a', 'cops'), escaped: word('again.a', 'escaped'), america: word('again.a', 'america'),
  there: segStart('capone.a'), capone: word('capone.a', 'capone'), borrowed: word('capone.a', 'borrowed'), fifty: word('capone.a', 'fifty'), returned: word('capone.a', 'returned'), untouched: word('capone.a', 'untouched'), impressed: word('capone.a', 'impressed'), gave: word('capone.a', 'gave'), five: word('capone.a', 'five'),
  counterfeiting: segStart('end.a'), landed: word('end.a', 'landed'), alcatraz: word('end.a', 'alcatraz'),
  andE: segStart('end.b'), eiffel: word('end.b', 'eiffel'), standing: word('end.b', 'standing'), not: word('end.b', 'not'), sale: word('end.b', 'sale'),
};

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFF1DC', '#56648C', .5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE0A8', 2.6);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 160 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#D8E4F0', 120, 700);
const keyL = new THREE.PointLight('#FFD8A0', 0, 9, 1.6); scene.add(keyL);

// ================= sets =================
export const SETS = buildSets({ THREE, scene, core, P, TX });
SETS.bindLights(sun, hemi);
scene.updateMatrixWorld(true);
const { PA, SA, GA, CA: CH, AA } = SETS;
cam.far = 1600; cam.updateProjectionMatrix();
VFX.init(scene, cam);

// contact blobs
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .55, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [PA.lustig, PA.poisson, ...PA.gend, PA.doorman, ...PA.dealers, ...PA.walkers, ...PA.patrons, PA.waiter, ...PA.towerCrowd,
  SA.lustig, ...SA.dealers, SA.forger, ...SA.gend, GA.lustig, GA.porter, ...GA.crowd, CH.capone, ...CH.goons, CH.lustig, AA.lustig, AA.guard];
for (const c of CARDS) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); b.rotation.x = -PI / 2; b.userData.noOutline = true; b.renderOrder = 1; b.scale.set(c.hgt * .5, c.hgt * .22, 1); c.parent.add(b); c.blob = b; c.home = c.position.clone(); c.role0 = c.role; }
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// props carried by cards
const paperTex = core.canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#F2ECDC'; g.fillRect(0, 0, w, h); g.fillStyle = '#1E1E26'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText('LE MATIN', w / 2, 40); g.fillRect(12, 50, w - 24, 3);
  g.fillStyle = '#B8352E'; g.font = 'bold 34px Georgia'; g.fillText('LA TOUR', w / 2, 100); g.fillText('ROUILLE !', w / 2, 140); g.fillStyle = '#555'; for (let k = 0; k < 10; k++) g.fillRect(16 + (k % 2) * 118, 170 + Math.floor(k / 2) * 30, 106, 6);
  g.strokeStyle = '#555'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 300); g.lineTo(108, 350); g.lineTo(148, 350); g.closePath(); g.stroke(); });
const paper = new THREE.Mesh(new THREE.PlaneGeometry(.46, .62), new THREE.MeshStandardMaterial({ map: paperTex, side: THREE.DoubleSide })); paper.userData.noOutline = false; PA.lustig.add(paper);
const caseC = GA.case; const envT = new THREE.Mesh(new THREE.BoxGeometry(.3, .2, .03), new THREE.MeshStandardMaterial({ color: '#F2E6C8' })); SA.poisson.add(envT);

// ================= state =================
const PCARS = PA.cars, pcarHome = PCARS.map(c => c.position.clone());
let curSet = '';
function use(set) { curSet = set; SETS.use(set); }
function reset(t, set) {
  use(set); SETS.update(t);
  for (const c of CARDS) { c.visible = false; c.position.copy(c.home); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.fixedYaw = null; c.role = c.role0; c.userData.noBlob = false; }
  keyL.intensity = 0; bloom.strength = .4; bloom.threshold = .95; bloom.radius = .6;
  paper.visible = false; caseC.visible = false; envT.visible = false;
  SA.model.visible = true; SA.scrap.visible = false; SA.stamp.position.y = .86;
  CH.money.visible = true; CH.money.position.set(.95, .93, -1.85); CH.reward.visible = false;
  GA.train.position.x = 0; GA.steam.forEach(p => p.position.y = -50);
  PCARS.forEach((c, i) => { c.position.copy(pcarHome[i]); c.visible = true; });
  if (set === 'paris' || set === 'parisDusk') { streetLife(t); }
  if (set === 'gare') steam(t, GA.train.position.x);
  if (set === 'chi') smoke(t);
}
const act = (c, t, spec) => { c.visible = true; return CA.act(c, t, { role: c.role, ...spec }); };
function post(t, group) {
  cam.updateMatrixWorld();
  for (const c of CARDS) {
    if (!c.visible) { c.blob.visible = false; continue; }
    const w = c.getWorldPosition(V(0, 0, 0));
    if (w.distanceTo(cam.position) < 1.0) { c.visible = false; c.blob.visible = false; continue; }   // never a giant face in the lens
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - w.x, cam.position.z - w.z) - (c.parent.rotation?.y || 0);
    c.blob.visible = !c.userData.noBlob; c.blob.position.set(c.position.x, c.position.y + .03, c.position.z); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  VFX.update(t, group);
}
// keep = subjects that must stay well framed (DR.keepInFrame), ko = its options
function runCam(rig, T, keep = null, ko = {}) { R.run(cam, rig, T, R.handheld(T + 3.1)); if (keep) DR.keepInFrame(cam, keep, ko); if (core.camHook) core.camHook(cam); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const dollyS = (st, scale, dur) => R.dolly({ from: st.pos, look: st.look, fov0: st.fov, scale, dur });
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, travel: o.travel ?? null, travelBack: o.travelBack, travelArc: o.travelArc, fx: o.fx || 'exteriorDay', name: o.name || '' }); }
const W = (set, x, y, z) => V(set[0] + x, set[1] + y, set[2] + z);
const wp = c => c.getWorldPosition(V(0, 0, 0));
const headOf = c => { const w = wp(c); return V(w.x, w.y + c.hgt * .78, w.z); };
const OUT_FX = (col, d = .0025) => ({ fog: { color: col, density: d, start: 40, max: .3, skyFog: .08 }, dof: { farK: .2, maxBlur: 7 } });
const PARIS_FX = OUT_FX('#D8E4F0'), DUSK_FX = OUT_FX('#F0B890', .003), GARE_FX = OUT_FX('#D8DCE0', .004), ALCA_FX = OUT_FX('#C88A8A', .002);
const IN_FX = { dof: { farK: .3, maxBlur: 8 } };
const TOWER = V(TOWER_X, 0, 0);

// ================= street life (deterministic in t) =================
function streetLife(t) {
  PA.walkers.forEach(c => { const u = c.userData, x = ((u.ph + u.v * u.dir * t) % 196 + 196) % 196 - 98, x2 = x - u.dir * u.v * .05;
    if (Math.abs(x - 34) < 3 && u.lane < 0) return;   // keep the hotel steps clear
    act(c, t, { walk: { from: [x2, u.lane], to: [x, u.lane], t0: t - .05, t1: t, cadence: 1.9 + u.v * .3 }, expr: ['happy', 'neutral', 'smug'][Math.floor(u.ph) % 3], blinkMode: 'lite', lod: true }); });
  PCARS.forEach((c, i) => { const dir = i % 2 ? -1 : 1, v = 7 + i, x = ((pcarHome[i].x + dir * v * t) % 220 + 330) % 220 - 110; c.position.x = x; c.userData.wheels.forEach(w => w.rotation.z = -dir * x / w.userData.r); });
  DR.crowdAct(act, PA.patrons, t, { expr: ['happy', 'laugh', 'smug'] });
  act(PA.waiter, t, { expr: 'happy', pose: 'hold' });
}
const parkCar = (c, x, z, dir = 1) => { c.position.set(x, 0, z); c.rotation.y = dir > 0 ? 0 : PI; };
function steam(t, trainX) {
  const ch = V(28.2 + trainX, 4.4, -2.7);
  GA.steam.forEach((p, i) => { const per = 2.4, a = ((t + i * per / GA.steam.length) % per) / per; p.position.set(ch.x - a * 5 - Math.sin(i) * .6, ch.y + a * 7, ch.z + Math.cos(i * 1.7) * a * 1.2); p.scale.setScalar(.5 + a * 2.6); p.material.opacity = .85 * (1 - a); });
}
function smoke(t) { CH.smoke.forEach((p, i) => { const a = ((t * .35 + i / CH.smoke.length) % 1); p.position.set(CHI[0] + .5 + Math.sin(t + i) * .1 * a + .05, 1.55 + a * 1.6, CHI[2] - 2.95 + a * .2); p.scale.setScalar(1 + a * 3); p.material.opacity = .35 * (1 - a); }); }

// ================= VFX (word-keyed, group = shot name) =================
const towerTop = V(TOWER_X, 150, 0);
VFX.label(K.sold, V(TOWER_X, 95, 0), 'SOLD!', { ss: 10, size: 1.1, dur: 1.6, color: '#FF4A3A', group: 'hook1' });
VFX.ringPulse(K.sold, V(TOWER_X, 80, 0), { size: 60, color: '#FFE14A', group: 'hook1' });
VFX.label(K.again0, V(8.2, 2.35, -8.8), 'SOLD ×2', { ss: 10, size: .8, dur: 1.2, color: '#FF4A3A', group: 'hook2' });
VFX.emphasis(K.tried0, V(8.5, 2.2, -8.6), 'question', { size: .3, dur: .9, group: 'hook2' });
VFX.label(K.victor + .1, V(-1, 2.6, -8.8), 'VICTOR LUSTIG', { ss: 10, size: .8, dur: 1.4, color: '#FFFFFF', group: 'count' });
VFX.label(K.count, V(-2, 2.6, -8.8), '"COUNT"', { ss: 10, size: .7, dur: 1.0, color: '#FFE14A', group: 'count' });
VFX.emphasis(K.con, V(-1.5, 2.3, -8.6), 'exclaim', { size: .3, dur: .7, group: 'count' });
VFX.label(K.rusting, V(TOWER_X, 70, 0), 'RUST!', { ss: 10, size: .9, dur: 1.2, color: '#FF8A3A', group: 'news' });
for (let i = 0; i < 4; i++) VFX.iconPop(K.fortune + i * .1, V(-13.5 + i * .3, 2.2 + i * .08, -8.2), 'coin', { size: .28, dur: .9, rise: 1.0, spin: 4, group: 'news' });
VFX.label(K.fortune + .1, V(-14, 2.9, -8.4), '₣₣₣', { ss: 10, size: .6, dur: 1.1, color: '#FFE14A', group: 'news' });
VFX.label(K.forged + .05, W(SALON, 6.3, 1.25, -4.4), 'OFFICIEL', { ss: 10, size: .5, dur: .9, color: '#FF4A3A', group: 'forge' });
VFX.impactBurst(K.forged + .05, W(SALON, 6.7, .9, -4.5), { scale: .25, sparks: 6, puffs: 2, group: 'forge' });
VFX.impactBurst(K.letterhead + .05, W(SALON, 6.7, .9, -4.5), { scale: .22, sparks: 5, puffs: 2, group: 'forge' });
for (let i = 0; i < 6; i++) VFX.iconPop(K.invited + i * .1, W(SALON, 5.7 + (i % 3) * .35, 1.2 + i * .08, -4.2), 'letter', { size: .3, dur: 1.2, rise: 1.4, spin: 2, group: 'forge' });
VFX.label(K.six, W(SALON, 6.2, 2.6, -4.4), '', { ss: 10, count: [0, 6], suffix: ' DEALERS', size: .7, dur: 1.2, countDur: .5, group: 'forge' });
VFX.ringPulse(K.hotel, V(34, 6.5, -8.6), { size: 8, color: '#FFE14A', group: 'hotel' });
VFX.label(K.fanciest + .2, V(34, 10.5, -8.6), '★★★★★', { ss: 10, size: .8, dur: 1.4, color: '#FFE14A', group: 'hotel' });
VFX.emphasis(K.secret + .1, W(SALON, -3.6, 2.2, 0), 'exclaim', { size: .3, dur: .8, group: 'meet' });
VFX.impactBurst(K.down, W(SALON, .4, 1.1, 0), { scale: .4, sparks: 10, puffs: 4, group: 'meet' });
VFX.label(K.scrap + .05, W(SALON, .4, 2.0, 0), 'SCRAP', { ss: 10, size: .6, dur: 1.0, color: '#FFFFFF', group: 'meet' });
VFX.label(K.seven, W(SALON, .4, 2.2, -.5), '', { ss: 10, count: [0, 7000], suffix: ' TONS', size: .8, dur: 1.8, countDur: .8, color: '#FFE14A', group: 'tons' });
for (let i = 0; i < 6; i++) VFX.iconPop(K.iron + i * .08, W(SALON, -1.5 + i * .6, 2.0, -1.5), 'coin', { size: .25, dur: .9, rise: .9, spin: 4, group: 'tons' });
VFX.iconPop(K.fish, W(SALON, .2, 2.4, -1.6), 'fish', { size: .45, dur: 1.4, spin: 1, group: 'fish1' });
VFX.label(K.yes + .05, W(SALON, .2, 2.95, -1.6), 'POISSON = FISH', { ss: 10, size: .6, dur: 1.4, color: '#5AB8FF', group: 'fish1' });
VFX.emphasis(K.bit, W(SALON, .5, 2.1, -1.6), 'exclaim', { size: .3, dur: .7, group: 'fish1' });
VFX.emphasis(K.suspicious, W(SALON, .5, 2.15, -1.6), 'question', { size: .32, dur: .9, group: 'fish2' });
VFX.iconPop(K.bribe1, W(SALON, -.55, 1.35, -.9), 'coin', { size: .3, dur: 1.0, spin: 3, group: 'fish2' });
VFX.label(K.bribe1 + .05, W(SALON, -.4, 2.5, -1.1), 'BRIBE?', { ss: 10, size: .55, dur: 1.0, color: '#FFE14A', group: 'fish2' });
VFX.iconPop(K.real, W(SALON, -.2, 2.3, -1.4), 'check', { size: .4, dur: .9, group: 'fish3' });
for (let i = 0; i < 5; i++) VFX.iconPop(K.bribe2 + i * .08, W(SALON, -.3 + i * .15, 1.4, -1.2), 'money', { size: .26, dur: .9, rise: 1.0, spin: 2, group: 'fish3' });
VFX.label(K.vienna, W(GARE, 14, 5.6, -2.7), '→ VIENNA', { ss: 10, size: .8, dur: 1.3, color: '#FFFFFF', group: 'train' });
VFX.label(K.cash0 + .1, W(GARE, 0, 3.2, 1.6), 'PAID!', { ss: 10, size: .6, dur: .9, color: '#FFE14A', group: 'train' });
VFX.emphasis(K.embarrassed, V(31.5, 2.2, 8.2), 'sweat', { size: .25, dur: 1.0, group: 'police' });
VFX.emphasis(K.police, V(33.4, 2.5, 9.5), 'exclaim', { size: .3, dur: .8, group: 'police' });
VFX.label(K.again + .05, W(SALON, -3.8, 2.55, 0), 'AGAIN!', { ss: 10, size: .8, dur: 1.2, color: '#FF4A3A', group: 'back' });
VFX.emphasis(K.cops, V(33, 2.5, 4), 'exclaim', { size: .35, dur: .8, group: 'cops' });
VFX.iconPop(K.america, V(48, 3.2, -4.4), 'ship', { size: .7, dur: 1.4, group: 'escape' });
VFX.label(K.america + .1, V(48, 4.4, -4.4), 'AMERICA', { ss: 10, size: .7, dur: 1.3, color: '#FFFFFF', group: 'escape' });
VFX.label(K.capone, W(CHI, .1, 2.45, -3.2), 'AL CAPONE', { ss: 10, size: .7, dur: 1.3, color: '#FFFFFF', group: 'capone1' });
VFX.label(K.fifty, W(CHI, .95, 1.75, -1.85), '', { ss: 10, count: [0, 50000], prefix: '$', size: .7, dur: 1.5, countDur: .7, color: '#7CFF6A', group: 'capone1' });
VFX.iconPop(K.untouched, W(CHI, .2, 1.5, -1.9), 'check', { size: .35, dur: .8, group: 'capone2' });
VFX.label(K.five, W(CHI, -.4, 1.7, -1.6), '$5,000', { ss: 10, size: .7, dur: 1.3, color: '#7CFF6A', group: 'capone2' });
for (let i = 0; i < 4; i++) VFX.iconPop(K.gave + i * .1, W(CHI, -.6 + i * .2, 1.3, -1.5), 'money', { size: .24, dur: .9, rise: .8, spin: 2, group: 'capone2' });
VFX.emphasis(K.impressed, W(CHI, .4, 2.3, -3.2), 'stars', { size: .35, dur: 1.0, group: 'capone2' });
VFX.iconPop(K.counterfeiting + .05, W(ALCA, 120.6, 1.5, .6), 'money', { size: .3, dur: 1.0, group: 'cell' });
VFX.iconPop(K.counterfeiting + .3, W(ALCA, 120.6, 1.5, .6), 'cross', { size: .3, dur: .9, group: 'cell' });
VFX.label(K.alcatraz, W(ALCA, 0, 30, 0), 'ALCATRAZ', { ss: 10, size: .9, dur: 1.4, color: '#FFFFFF', group: 'alca' });
VFX.confetti(K.standing, V(TOWER_X + 20, 40, 0), { n: 40, group: 'end1' });
VFX.label(K.not, V(TOWER_X, 92, 0), 'NOT FOR SALE', { ss: 10, size: 1.0, dur: 2.4, color: '#FF4A3A', group: 'end2' });
VFX.iconPop(K.sale, V(TOWER_X, 120, 0), 'cross', { size: 14, dur: 1.6, group: 'end2' });

// ======================================================================================
// SHOTS
// ======================================================================================
const lane = -8.8;
const lustigHook = t => V(lerp(12.5, 8.8, clamp(t / (K.then + .2))), 0, lane);

// 1) "In 1925, a man sold the Eiffel Tower." — Lustig strolls toward us; the camera swings round behind him: the TOWER.
shot(0, (T, t) => {
  reset(t, 'paris'); const p = lustigHook(t), q = lustigHook(t - .05);
  act(PA.lustig, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, cadence: 1.8 }, expr: t < K.sold ? 'smug' : 'proud', pose: t < K.sold ? 'idle' : 'gesture' });
  const rig = DR.passBehind(lustigHook, V(TOWER_X, 12, 0), 0, { r: 2.6, h: 1.45, h1: 1.55, lookMix: .85, side: 1, a0: .25, dur: K.sold + .25, fov: 42, fov1: 52, shoulder: .3 });
  runCam(rig, T, [PA.lustig], { x: [.06, .94], y: [.06, .78], maxFov: 60, extra: [V(TOWER_X, 140, 0)], extraW: (t - K.sold + .7) / .8 }); post(t, 'hook1'); return { focus: T < K.sold ? 3 : 60, fx: PARIS_FX };
}, { name: 'hook1', cut: true });

// 2) "Then he tried to sell it again." — MCU, the tower over his shoulder, smug wink, "SOLD x2".
shot(K.then - .12, (T, t) => {
  reset(t, 'paris'); act(PA.lustig, t, { expr: t < K.again0 ? 'smug' : 'excited', pose: t < K.tried0 ? 'idle' : t < K.again0 ? 'think' : 'raise', hop: { t0: K.again0, h: .05 }, gaze: 'R', blinkAt: [K.tried0 + .2] });
  PA.lustig.position.set(8.8, 0, lane);
  const rig = dollyS(fc(V(8.8, 0, lane), 1.78, { size: 'ms', yaw: PI / 2 + .35, eyeY: .32 }), 1.35, 2.2);
  runCam(rig, T, [PA.lustig]); post(t, 'hook2'); return { focus: 2.5, fx: PARIS_FX };
}, { name: 'hook2', cut: true });

// 3) "Victor Lustig was a con man who called himself a count." — follow him along the busy boulevard.
const lustigCount = t => V(lerp(2.5, -4.5, clamp((t - K.victor + .2) / 3.2)), 0, lane);
shot(K.victor - .15, (T, t) => {
  reset(t, 'paris'); const p = lustigCount(t), q = lustigCount(t - .05);
  act(PA.lustig, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, cadence: 2.0 }, expr: t < K.count ? 'smug' : 'proud', pose: t > K.count ? 'wave' : 'idle' });
  const rig = DR.follow(lustigCount, K.victor - .15, { offset: [-3.6, 1.6, 4.6], offset1: [-2.2, 1.75, 4.9], look: [0, 1.3, 0], fov: 44, dur: 3 });
  runCam(rig, T, [PA.lustig]); post(t, 'count'); return { focus: 4, fx: PARIS_FX };
}, { name: 'count' });

// 4) "He'd read that the tower was rusting, and repairs would cost a fortune." — café table, newspaper; the camera
//    swings from his face to over his shoulder: down the boulevard stands the (rusting) tower.
const cafeP = V(-13.97, 0, -8.75);
shot(K.read - .12, (T, t) => {
  reset(t, 'paris'); PA.lustig.position.copy(cafeP); paper.visible = true;
  const pose = 'hold'; const [hx, hy] = CA.handLocal(pose, 'r', PA.lustig.hgt); paper.position.set(hx - .12, hy + .05, .06); paper.rotation.set(0, 0, -.08);
  act(PA.lustig, t, { expr: t < K.rusting ? 'neutral' : t < K.fortune ? 'surprised' : 'excited', pose, gaze: 'D', hop: { t0: K.fortune, h: .04 } });
  const rig = DR.passBehind(cafeP, V(TOWER_X, 50, 0), K.read - .12, { r: 2.4, h: 1.3, h1: 1.65, side: 1, a0: .3, dur: K.rusting - K.read + .5, fov: 40, fov1: 44, lookH: 1.25, shoulder: .7 });
  runCam(rig, T, [PA.lustig], { x: [.05, .95], y: [.06, .78], maxFov: 60, extra: [V(TOWER_X, 140, 0)], extraW: (t - K.rusting + .7) / .8 }); post(t, 'news'); return { focus: T < 1.4 ? 2.4 : 50, fx: PARIS_FX };
}, { name: 'news' });

// 5) "So he forged government letterhead and invited six scrap-metal dealers" — the forger's desk: STAMP, letters fly.
const stampY = t => { let y = .86; for (const k of [K.forged, K.letterhead]) { const d = t - k; if (d > -.3 && d < 0) y = .86 + .2 * (1 + d / .3) ** .5 * (-d / .3) * 2.5; } return Math.min(1.12, y); };
shot(K.so - .12, (T, t) => {
  reset(t, 'salon'); SA.forger.position.set(6.2, 0, -5.45);
  SA.stamp.position.y = stampY(t);
  act(SA.forger, t, { expr: t < K.invited ? 'determined' : 'smug', pose: t < K.invited ? 'hold' : 'gesture', hop: { t0: K.forged, h: .02 }, gaze: t < K.invited ? 'D' : '' });
  keyL.position.copy(W(SALON, 5.4, 1.6, -4.4)); keyL.intensity = 2.5;
  const rig = R.chain([{ at: 0, rig: DR.arcMove({ pos: W(SALON, 6.9, 1.35, -3.6).toArray(), look: W(SALON, 6.6, .9, -4.5).toArray(), fov: 34 }, { pos: W(SALON, 5.2, 1.75, -1.9).toArray(), look: W(SALON, 6.2, 1.25, -4.8).toArray(), fov: 40 }, { arc: -.6, rise: .3, dur: K.six - K.so + .3 }) }]);
  runCam(rig, T, [SA.forger], { y: [.06, .72], feet: false }); post(t, 'forge'); return { focus: 2.2, fx: IN_FX };
}, { name: 'forge', fx: 'interiorWarm', cut: true });

// 6) "...to the fanciest hotel in Paris." — crane up the grand hotel; the dealers arrive on the red carpet.
const arrive = (i, t) => { const t0 = K.fanciest - .4 + i * .18; const u = clamp((t - t0) / 2.2); return V(lerp(40 + i * .9, 33.6 + (i % 2) * .8, u), 0, lerp(-5.2, -8.6, u)); };
shot(K.fanciest - .15, (T, t) => {
  reset(t, 'paris'); parkCar(PCARS[0], 42, -3.8); PCARS[0].userData.wheels.forEach(w => w.rotation.z = 0);
  PA.dealers.forEach((c, i) => { const p = arrive(i, t), q = arrive(i, t - .05); act(c, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, cadence: 2.1 }, expr: ['excited', 'smug', 'happy'][i % 3], lod: true }); });
  act(PA.doorman, t, { expr: 'happy', pose: 'gesture', lean: { deg: -10, t0: K.hotel, dur: .3 } });
  const rig = DR.arcMove({ pos: [47, 1.8, 2.5], look: [37, 2.0, -7.5], fov: 46 }, { pos: [45, 8.5, 12], look: [34, 6.5, -9.5], fov: 50 }, { arc: 2, rise: 1, dur: 3 });
  runCam(rig, T, [...PA.dealers, PA.doorman], { x: [.06, .94], y: [.1, .7] }); post(t, 'hotel'); return { focus: 10, fx: PARIS_FX };
}, { name: 'hotel', cut: true });

// 7) "The secret: the city would tear the tower down and sell it for scrap." — revolve round the meeting table;
//    the model tower collapses into scrap.
const dealerAct = (t, o = {}) => SA.dealers.forEach((c, i) => act(c, t, { expr: (o.expr || ['suspicious', 'neutral', 'smug'])[i % (o.expr?.length || 3)], pose: o.pose ? o.pose[i % o.pose.length] : (i % 2 ? 'hips' : 'idle'), lean: o.lean ? { deg: (c.position.x > SA.model.position.x ? 1 : -1) * o.lean, t0: o.leanT ?? 0, dur: .3 } : null, hop: o.hop != null ? { t0: o.hop + i * .07, h: .05 } : null, lod: true }));
shot(K.secret - .12, (T, t) => {
  reset(t, 'salon'); const fallen = t > K.down;
  SA.model.visible = !fallen; SA.scrap.visible = fallen;
  if (!fallen && t > K.tear - .1) { SA.model.rotation.z = Math.sin((t - K.tear) * 40) * .05; } else SA.model.rotation.z = 0;
  act(SA.lustig, t, { expr: t < K.tear ? 'suspicious' : 'excited', pose: t < K.tear ? 'pinch' : t < K.scrap ? 'point' : 'gesture', talk: TALK, pump: { hz: 1.4 } });
  dealerAct(t, { expr: t < K.down ? ['suspicious', 'surprised', 'neutral'] : ['shocked', 'excited', 'surprised'], lean: 7, leanT: K.secret + .3, hop: K.down + .05 });
  const rig = DR.revolve(W(SALON, 0, 0, -.8), { r: 5.4, r1: 4.4, h: 2.3, h1: 1.9, a0: .55, a1: 1.05, fov: 44, dur: 3.6, lookY: 1.15 });
  runCam(rig, T, [SA.lustig, ...SA.dealers], { x: [.05, .95] }); post(t, 'meet'); return { focus: 6, fx: IN_FX };
}, { name: 'meet', fx: 'interiorWarm', cut: true });

// 8) "Seven thousand tons of iron." — across the table: dealers light up, the count climbs.
shot(K.seven - .15, (T, t) => {
  reset(t, 'salon'); SA.model.visible = false; SA.scrap.visible = true;
  act(SA.lustig, t, { expr: 'smug', pose: 'hips' });
  dealerAct(t, { expr: ['excited', 'excited', 'laugh'], pose: ['raise', 'clap', 'fists'], hop: K.tons });
  SA.dealers.forEach(() => {});
  const rig = DR.arcMove({ pos: W(SALON, 1.8, 1.4, 3.6).toArray(), look: W(SALON, .2, 1.3, -1.4).toArray(), fov: 46 }, { pos: W(SALON, -1.2, 1.6, 3.2).toArray(), look: W(SALON, .4, 1.35, -1.4).toArray(), fov: 42 }, { arc: .8, rise: .2, dur: 2.2 });
  runCam(rig, T, SA.dealers.slice(0, 3)); post(t, 'tons'); return { focus: 4.6, fx: IN_FX };
}, { name: 'tons', fx: 'interiorWarm' });

// 9) "One dealer, André Poisson, bit. Yes, his name means fish." — from Lustig's face round behind him: POISSON.
const lusS = () => W(SALON, -3.9, 0, 0), poisS = () => W(SALON, .2, 1.45, -1.6);
shot(K.one - .12, (T, t) => {
  reset(t, 'salon'); SA.model.visible = false; SA.scrap.visible = true;
  act(SA.lustig, t, { expr: t < K.bit ? 'suspicious' : 'smug', pose: t < K.poisson ? 'idle' : 'point', gaze: 'R' });
  SA.dealers.forEach((c, i) => { if (c === SA.poisson) act(c, t, { expr: t < K.bit ? 'neutral' : t < K.fish ? 'excited' : 'happy', pose: t < K.bit ? 'idle' : 'raise', pump: { hz: 1.8 }, hop: { t0: K.bit, h: .08 } }); else act(c, t, { expr: t < K.fish ? 'neutral' : 'laugh', pose: 'idle', lod: true, gaze: 'L' }); });
  const rig = DR.passBehind(lusS, poisS, K.one - .12, { r: 2.4, h: 1.5, h1: 1.75, side: -1, a0: .3, dur: K.bit - K.one + .4, fov: 40, fov1: 36, lookH: 1.35, shoulder: .55 });
  runCam(rig, T, [SA.lustig], { x: [.04, .96], y: [.08, .7], extra: [SA.poisson], extraW: (t - K.poisson + .3) / .8 }); post(t, 'fish1'); return { focus: T < 1 ? 2.4 : 4.6, fx: IN_FX };
}, { name: 'fish1', fx: 'interiorWarm', cut: true });

// 10) "But he got suspicious, so Lustig confessed: a poorly paid official could really use a bribe." — two-shot.
shot(K.but - .12, (T, t) => {
  reset(t, 'salon'); SA.model.visible = false; SA.scrap.visible = true; SA.lustig.position.copy(V(-1.05, 0, -1.15));
  act(SA.poisson, t, { expr: t < K.confessed ? 'suspicious' : t < K.bribe1 ? 'neutral' : 'surprised', pose: t < K.confessed ? 'hips' : 'idle', gaze: 'L', lean: { deg: 6, t0: K.suspicious, dur: .3 } });
  act(SA.lustig, t, { expr: t < K.confessed ? 'worried' : t < K.bribe1 ? 'sad' : 'smug', pose: t < K.bribe1 ? 'gesture2' : 'hold_out', lean: { deg: -9, t0: K.confessed, dur: .3 }, talk: [[K.confessed, K.bribe1 + .4]], gaze: 'R' });
  SA.dealers.forEach(c => { if (c !== SA.poisson && c.position.z < 0) act(c, t, { expr: 'neutral', pose: 'idle', lod: true, gaze: 'L' }); });
  const rig = DR.arcMove({ pos: W(SALON, .3, 1.55, 3.6).toArray(), look: W(SALON, -.4, 1.35, -1.4).toArray(), fov: 36 }, { pos: W(SALON, -1.6, 1.55, 3.0).toArray(), look: W(SALON, -.4, 1.4, -1.4).toArray(), fov: 32 }, { arc: -.5, rise: .1, dur: 3.4 });
  runCam(rig, T, [SA.lustig, SA.poisson]); post(t, 'fish2'); return { focus: 3.2, fx: IN_FX };
}, { name: 'fish2', fx: 'interiorWarm', cut: true });

// 11) "That did it. Only a real official would ask for a bribe!" — Poisson laughs and hands over the envelope.
shot(K.that - .12, (T, t) => {
  reset(t, 'salon'); SA.model.visible = false; SA.scrap.visible = true; SA.lustig.position.copy(V(-1.05, 0, -1.15));
  const give = t > K.bribe2 - .2; envT.visible = true; const [hx, hy] = CA.handLocal(give ? 'hold_out' : 'idle', 'l', SA.poisson.hgt); envT.position.set(hx, hy, .05);
  act(SA.poisson, t, { expr: t < K.real ? 'laugh' : 'happy', pose: give ? 'hold_out' : 'laugh', laugh: { t0: K.that, t1: K.real } });
  act(SA.lustig, t, { expr: t < K.bribe2 ? 'proud' : 'excited', pose: give ? 'hold_out' : 'hips', gaze: 'R' });
  SA.dealers.forEach(c => { if (c !== SA.poisson && c.position.z < 0) act(c, t, { expr: 'happy', pose: 'clap', pump: { hz: 2.2 }, lod: true }); });
  const rig = dollyS({ pos: W(SALON, 1.2, 1.6, 2.6).toArray(), look: W(SALON, -.4, 1.35, -1.4).toArray(), fov: 38 }, 1.25, 2.4);
  runCam(rig, T, [SA.lustig, SA.poisson]); post(t, 'fish3'); return { focus: 3.2, fx: IN_FX };
}, { name: 'fish3', fx: 'interiorWarm', cut: true });

// 12) "Poisson paid, and Lustig fled to Vienna with a suitcase of cash." — the station: he hurries to the train.
const lusG = t => W(GARE, lerp(-7, 5.5, clamp((t - K.cash0) / 2.6)), .9, 1.7);
shot(K.cash0 - .12, (T, t) => {
  reset(t, 'gare'); const p = lusG(t).sub(V(...GARE)), q = lusG(t - .05).sub(V(...GARE));
  act(GA.lustig, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, cadence: 2.8, run: t > K.fled }, expr: t < K.vienna ? 'smug' : 'excited', pose: 'idle' }); GA.lustig.position.y = .9;
  caseC.visible = true; const hw = CA.handWorld(THREE, GA.lustig, 'idle', 'r'); caseC.position.copy(hw.sub(V(...GARE))).add(V(0, -.22, .05));
  act(GA.porter, t, { expr: 'surprised', pose: 'wave', gaze: 'L' }); GA.porter.position.y = .9;
  DR.crowdAct(act, GA.crowd, t, { expr: ['neutral', 'happy', 'smug'] });
  const tx = Math.max(0, t - K.suitcase) ** 2 * .6; GA.train.position.x = tx; GA.wheels.forEach(w => w.rotation.y = tx * 2); steam(t, tx);
  const rig = DR.follow(lusG, K.cash0 - .12, { offset: [3.4, 1.1, 4.6], offset1: [-1.5, 1.4, 5.2], look: [0, 1.3, 0], fov: 44, dur: 3 });
  runCam(rig, T, [GA.lustig]); post(t, 'train'); return { focus: 5, fx: GARE_FX };
}, { name: 'train', fx: 'exteriorDay', cut: true });

// 13) "The best part? Poisson was too embarrassed to tell the police." — round behind Poisson: the police door.
const poisP = t => V(lerp(26.5, 31, clamp((t - K.best + .1) / 1.6)) - Math.max(0, t - K.police - .3) * 1.3, 0, 8.3);
shot(K.best - .12, (T, t) => {
  reset(t, 'paris'); PA.poisson.position.copy(poisP(t)); const q = poisP(t - .05), p = poisP(t);
  const moving = p.distanceTo(q) > .005;
  act(PA.poisson, t, { walk: moving ? { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, cadence: 2 } : null, expr: t < K.embarrassed ? 'determined' : 'scared', pose: t < K.embarrassed ? 'idle' : 'cheeks', shake: { t0: K.embarrassed, t1: K.embarrassed + .5, amp: .01 } });
  PA.poisson.position.x = p.x; PA.poisson.position.z = p.z;
  PA.gend.forEach((c, i) => { c.position.set(32.2 + i * 1.5, 0, 9.6 - (i % 2) * .4); act(c, t, { expr: t < K.police ? 'neutral' : 'suspicious', pose: i % 2 ? 'hips' : 'idle', gaze: 'L' }); });
  const rig = DR.passBehind(poisP, V(33.5, 1.8, 10.4), K.best - .12, { r: 2.6, h: 1.45, h1: 1.7, side: 1, a0: .3, dur: K.embarrassed - K.best + .3, fov: 42, fov1: 44, lookH: 1.3, shoulder: .6 });
  runCam(rig, T, [PA.poisson], { x: [.08, .92] }); post(t, 'police'); return { focus: 4, fx: PARIS_FX };
}, { name: 'police', cut: true });

// 14) "So Lustig came back and tried it again!" — the same salon, NEW dealers (other faces), "AGAIN!"; one slips out.
const newRoles = ['gent', 'gent2', 'artist', 'dealer4', 'dealer2', 'dealer5'];
const slip = t => W(SALON, lerp(3.9, 8, clamp((t - K.dealer + .2) / 1.4)), 0, lerp(.1, 5.5, clamp((t - K.dealer + .2) / 1.4)));
shot(K.so2 - .12, (T, t) => {
  reset(t, 'salon'); SA.model.visible = true; SA.scrap.visible = false;
  SA.dealers.forEach((c, i) => { c.role = newRoles[i]; if (i === 5) { const p = slip(t).sub(V(...SALON)), q = slip(t - .05).sub(V(...SALON)); act(c, t, { walk: t > K.dealer - .2 ? { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, cadence: 2.6 } : null, expr: t < K.dealer ? 'suspicious' : 'determined', pose: 'idle' }); if (t > K.dealer - .2) { c.position.x = p.x; c.position.z = p.z; } }
    else act(c, t, { expr: ['excited', 'happy', 'smug'][i % 3], pose: i % 2 ? 'clap' : 'idle', pump: { hz: 2 }, lod: true }); });
  act(SA.lustig, t, { expr: t < K.again ? 'smug' : 'excited', pose: t < K.again ? 'gesture' : 'raise', hop: { t0: K.again, h: .06 }, talk: [[K.so2, K.again + .5]] });
  const rig = DR.revolve(W(SALON, 0, 0, 0), { r: 6.4, r1: 7.4, h: 2.4, h1: 2.9, a0: -.9, a1: -.3, fov: 46, dur: 3.2, lookY: 1.1 });
  runCam(rig, T, [SA.lustig, ...SA.dealers], { x: [.05, .95] }); post(t, 'back'); return { focus: 6, fx: IN_FX };
}, { name: 'back', fx: 'interiorWarm', cut: true });

// 15) "This time a dealer went to the cops," — gendarmes burst out and run across the boulevard (follow).
const copP = (i, t) => V(33 + (i - 1) * 1.3 + Math.sin(i * 2) * .3, 0, lerp(8.6, -4.5, clamp((t - K.cops + .1) / 1.8)));
shot(K.dealer + .45, (T, t) => {
  reset(t, 'paris'); PCARS.forEach(c => c.position.x += 60);
  PA.gend.forEach((c, i) => { const p = copP(i, t), q = copP(i, t - .05); act(c, t, { walk: { from: [q.x, q.z], to: [p.x, p.z], t0: t - .05, t1: t, run: true, cadence: 3.4 }, expr: 'determined', pose: i === 1 ? 'point' : 'idle' }); c.position.x = p.x; c.position.z = p.z; });
  const rig = DR.follow(t2 => copP(1, t2), K.dealer + .45, { offset: [-4.2, 1.6, -3.8], offset1: [-5.2, 2.2, -1.6], look: [0, 1.2, 0], fov: 46, dur: 2.2 });
  runCam(rig, T, PA.gend); post(t, 'cops'); return { focus: 5, fx: PARIS_FX };
}, { name: 'cops', cut: true });

// 16) "...and Lustig escaped to America." — he dashes from the hotel into a waiting car; follow the car east.
const carE = t => { const u = Math.max(0, t - K.escaped - .5); return V(39 + u * u * 4.5, 0, -3.8); };
shot(K.escaped - .15, (T, t) => {
  reset(t, 'paris'); const car = PCARS[1]; parkCar(car, carE(t).x, -3.8, 1); car.userData.wheels.forEach(w => w.rotation.z = -car.position.x / w.userData.r);
  PCARS.forEach(c => { if (c !== car) c.position.x -= 80; });
  const u = clamp((t - K.escaped + .15) / .8), inCar = u >= 1;
  if (!inCar) { const p = V(lerp(34, 38.2, u), 0, lerp(-8.2, -4.9, u)); act(PA.lustig, t, { walk: { from: [p.x - .1, p.z - .08], to: [p.x, p.z], t0: t - .05, t1: t, run: true, cadence: 3.6 }, expr: 'excited', pose: 'idle' }); PA.lustig.position.copy(p); }
  else { act(PA.lustig, t, { expr: 'excited', pose: 'wave' }); PA.lustig.position.copy(car.position).add(V(-.55, .25, -.1)); PA.lustig.userData.noBlob = true; }
  act(PA.doorman, t, { expr: 'shocked', pose: 'cheeks' });
  const rig = DR.follow(carE, K.escaped - .15, { offset: [-6.5, 2.2, -2.4], offset1: [-9, 2.8, -1.8], look: [0, 1.2, 0], fov: 44, lead: .3, dur: 2.4 });
  runCam(rig, T, [PA.lustig]); post(t, 'escape'); return { focus: 8, fx: PARIS_FX };
}, { name: 'escape' });

// 17) "There he even conned Al Capone: borrowed fifty thousand dollars," — round behind Lustig: CAPONE at his desk.
const lusC = () => W(CHI, .4, 0, .9), capC = () => W(CHI, .1, 1.35, -3.2);
shot(K.there - .12, (T, t) => {
  reset(t, 'chi'); keyL.position.copy(CH.lampP.clone().add(V(...CHI))); keyL.intensity = 4;
  act(CH.lustig, t, { expr: t < K.borrowed ? 'smug' : 'proud', pose: t < K.borrowed ? 'idle' : 'gesture', gaze: 'U' });
  act(CH.capone, t, { expr: t < K.fifty ? 'suspicious' : 'smug', pose: t < K.fifty ? 'hips' : 'hold_out', gaze: 'D' });
  CH.goons.forEach((c, i) => act(c, t, { expr: 'determined', pose: 'hips' }));
  const rig = DR.passBehind(lusC, capC, K.there - .12, { r: 2.3, h: 1.5, h1: 1.75, side: 1, a0: .35, dur: K.capone - K.there + .5, fov: 40, fov1: 42, lookH: 1.35, shoulder: .5 });
  runCam(rig, T, [CH.lustig], { x: [.04, .96], y: [.08, .72], extra: [CH.capone], extraW: (t - K.capone + .5) / .8 }); post(t, 'capone1'); return { focus: T < 1 ? 2.3 : 4.2, fx: IN_FX };
}, { name: 'capone1', fx: 'night', cut: true });

// 18) "...then returned it untouched. Capone was so impressed, he gave him five thousand." — money back, reward.
shot(K.returned - .15, (T, t) => {
  reset(t, 'chi'); keyL.position.copy(CH.lampP.clone().add(V(...CHI))); keyL.intensity = 4;
  const u = clamp((t - K.returned) / .6); CH.money.position.set(lerp(.5, .95, u), .93, lerp(-1.3, -1.85, u));
  CH.reward.visible = t > K.gave;
  act(CH.lustig, t, { expr: t < K.impressed ? 'proud' : 'excited', pose: t < K.untouched ? 'hold_out' : 'hips' });
  act(CH.capone, t, { expr: t < K.untouched ? 'suspicious' : t < K.impressed ? 'surprised' : 'laugh', pose: t < K.gave ? 'idle' : 'hold_out', hop: { t0: K.impressed, h: .05 } });
  CH.goons.forEach((c, i) => act(c, t, { expr: t < K.impressed ? 'determined' : 'laugh', pose: t < K.impressed ? 'hips' : 'clap', pump: { hz: 2.2 } }));
  const rig = DR.revolve(W(CHI, .2, 0, -1.2), { r: 4.6, r1: 3.8, h: 1.9, h1: 1.7, a0: -.7, a1: .1, fov: 44, dur: 3.6, lookY: 1.25 });
  runCam(rig, T, [CH.capone, CH.lustig, ...CH.goons], { x: [.05, .95] }); post(t, 'capone2'); return { focus: 4, fx: IN_FX };
}, { name: 'capone2', fx: 'night' });

// 19) "Counterfeiting finally landed him..." — behind bars, the camera eases back through them.
shot(K.counterfeiting - .12, (T, t) => {
  reset(t, 'alca');
  act(AA.lustig, t, { expr: t < K.landed ? 'smug' : 'worried', pose: t < K.landed ? 'hold' : 'shrug', gaze: 'D' });
  const c0 = W(ALCA, 120.2, 0, .2);
  const rig = dollyS({ pos: c0.clone().add(V(.25, 1.45, 3.0)).toArray(), look: c0.clone().add(V(0, 1.3, 0)).toArray(), fov: 38 }, 1.3, 2.2);
  runCam(rig, T, [AA.lustig]); post(t, 'cell'); return { focus: 2.6, fx: IN_FX };
}, { name: 'cell', fx: 'interiorWarm', cut: true });

// 20) "...on Alcatraz." — the island at dusk, lighthouse sweeping.
shot(K.alcatraz - .12, (T, t) => {
  reset(t, 'alca');
  const rig = DR.revolve(W(ALCA, 0, 8, 0), { r: 95, r1: 80, h: 22, h1: 30, a0: 2.3, a1: 2.6, fov: 40, dur: 2.4, lookY: 6 });
  runCam(rig, T); post(t, 'alca'); return { focus: 85, fx: ALCA_FX };
}, { name: 'alca', cut: true });

// 21) "And the Eiffel Tower? Still standing." — sunset at the tower: round behind a boy, the tower glows.
const boy = PA.towerCrowd[3], boyP = V(TOWER_X + 64, 0, 4);
shot(K.eiffel - .15, (T, t) => {
  reset(t, 'parisDusk'); boy.position.copy(boyP);
  act(boy, t, { expr: t < K.standing ? 'surprised' : 'excited', pose: t < K.standing ? 'idle' : 'raise', hop: { t0: K.standing, h: .06 }, gaze: 'U' });
  DR.crowdAct(act, PA.towerCrowd.filter(c => c !== boy), t, { expr: ['happy', 'excited', 'smug'], hopAt: K.standing });
  const rig = DR.passBehind(boyP, V(TOWER_X, 60, 0), K.eiffel - .15, { r: 2.4, h: 1.2, h1: 1.5, side: -1, a0: .3, dur: K.standing - K.eiffel + .4, fov: 44, fov1: 52, lookH: 1.0, shoulder: .6 });
  runCam(rig, T, [boy], { x: [.05, .95], y: [.06, .78], maxFov: 60, extra: [V(TOWER_X, 140, 0)], extraW: (t - K.standing + .7) / .8 }); post(t, 'end1'); return { focus: T < 1 ? 2.4 : 70, fx: DUSK_FX };
}, { name: 'end1', fx: 'exteriorDay', cut: true });

// 22) "Still not for sale." — crane high around the tower: NOT FOR SALE.
shot(K.not - .2, (T, t) => {
  reset(t, 'parisDusk');
  DR.crowdAct(act, PA.towerCrowd, t, { expr: ['laugh', 'excited', 'happy'], cheer: t > K.sale });
  const rig = DR.revolve(V(TOWER_X, 0, 0), { r: 150, r1: 175, h: 30, h1: 70, a0: 1.7, a1: 2.15, fov: 46, dur: DUR - K.not + .2, lookY: 70 });
  runCam(rig, T); post(t, 'end2'); return { focus: 150, fx: DUSK_FX };
}, { name: 'end2' });

shots.sort((a, b) => a.start - b.start);
const SETOF = n => ({ hook1: 'p', hook2: 'p', count: 'p', news: 'p', hotel: 'p', police: 'p', cops: 'p', escape: 'p', forge: 's', meet: 's', tons: 's', fish1: 's', fish2: 's', fish3: 's', back: 's', train: 'g', capone1: 'c', capone2: 'c', cell: 'a', alca: 'a2', end1: 'd', end2: 'd' }[n]);
shots.forEach((s, i) => { if (i > 0 && !s.cut && s.travel == null && SETOF(s.name) === SETOF(shots[i - 1].name)) {
  const prevDur = s.start - shots[i - 1].start, curDur = (shots[i + 1]?.start ?? DUR) - s.start, g = Math.min(prevDur, curDur);
  s.travel = g < 1.3 ? .4 : Math.min(.7, Math.max(.35, .3 * g)); } });
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, travel: s.travel, name: s.name }));
