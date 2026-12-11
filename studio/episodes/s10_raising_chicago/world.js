// Short S10 — "The City That Lifted Itself" (Raising of Chicago, 1856-1861)
// ONE CAMERA, NO CUTS: a single spline flight through one continuous street that holds every beat in story order
// (hotel flash-forward → aerial → mud → sewers → stairs → the Lake Street block → Tremont House → Pullman car → aerial).
// EVERY time below is derived from timeline.json word times via word(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { makeChar3D } from '../../engine3d/char3d.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as TX from '../../engine3d/textures.js';
import { buildSets, G, FN, LAKE, HOTEL, RAILX } from './sets.js';
import { loadPhoto } from '../../engine3d/phototex.js';

const { THREE, scene, cam, bloom, renderer, clamp, lerp, ease, V } = core;
const PI = Math.PI, TAU = PI * 2;

// ================= timeline =================
export const TL = window.TL;
export const OUTLINE = { thickness: 3.0, minAlpha: .65, fadeNear: 10, fadeFar: 110, thinFar: .7, depthK: .025, normalK: .18 };
const segOf = sb => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const word = (sb, p, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(p) && ++k === n) return w.start; throw new Error(`word not found: ${sb} "${p}"`); };
const segStart = sb => segOf(sb).words[0].start;
const DUR = TL.duration;
const K = {
  sixty: word('hook.a', 'sixty'), chicago: word('hook.a', 'chicago'), lifted: word('hook.a', 'lifted'), buildings: word('hook.a', 'buildings'), air: word('hook.a', 'air'), people: word('hook.a', 'people'), inside: word('hook.a', 'inside'),
  city: segStart('set.a'), swamp: word('set.a', 'swamp'), streets: segStart('set.b'), mud: word('set.b', 'mud'), sewage: word('set.b', 'sewage'), drain: word('set.b', 'drain'),
  so: segStart('sewer.a'), pipes: word('sewer.a', 'pipes'), top: word('sewer.a', 'top'), buried: word('sewer.a', 'buried'), tons: word('sewer.a', 'tons'), dirt: word('sewer.a', 'dirt'),
  problem: segStart('stairs.a'), higher: word('stairs.a', 'higher'), doors: word('stairs.a', 'doors'), peopleS: word('stairs.a', 'people'), climbed: word('stairs.a', 'climbed'), stairs: word('stairs.a', 'stairs'), block: word('stairs.a', 'block'),
  so2: segStart('up.a'), up: word('up.a', 'up'), too: word('up.a', 'too'),
  lake: word('lake.a', 'lake'), hundreds: word('lake.a', 'hundreds'), men: word('lake.a', 'men'), thousands: word('lake.a', 'thousands'), jack: word('lake.a', 'jackscrews'), row: word('lake.a', 'row'), shops: word('lake.a', 'shops'),
  whistle: word('lake.b', 'whistle'), every: word('lake.b', 'every'), turn: word('lake.b', 'turn'), again1: word('lake.b', 'again'), again2: word('lake.b', 'again', 2),
  five: word('lake.c', 'five'), days: word('lake.c', 'days'), rose: word('lake.c', 'rose'), four: word('lake.c', 'four'), shops2: word('lake.c', 'shops'), closed: word('lake.c', 'closed'),
  next: segStart('hotel.a'), tremont: word('hotel.a', 'tremont'), giant: word('hotel.a', 'giant'), they: word('hotel.a', 'they'), guests: word('hotel.a', 'guests'), inside2: word('hotel.a', 'inside'),
  supposedly: segStart('hotel.b'), noticed: word('hotel.b', 'noticed'), steps: word('hotel.b', 'steps'), steeper: word('hotel.b', 'steeper'), every2: word('hotel.b', 'every'),
  one: segStart('pull.a'), george: word('pull.a', 'george'), pullman: word('pull.a', 'pullman'), later: word('pull.a', 'later'), rich: word('pull.a', 'rich'), sleeping: word('pull.a', 'sleeping'), cars: word('pull.a', 'cars'),
  end: segStart('end.a'), leave: word('end.a', 'leave'), swamp2: word('end.a', 'swamp'), climbed2: word('end.a', 'climbed'), out: word('end.a', 'out'),
};

// ================= lights: low golden afternoon sun from the south-west, cool sky fill =================
const hemi = new THREE.HemisphereLight('#C8DCFF', '#9A7858', 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE4BC', 3.7); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sun.shadow.radius = 3; scene.add(sun); scene.add(sun.target);
const bounce = new THREE.DirectionalLight('#FFB880', .35); scene.add(bounce); scene.add(bounce.target);   // warm street bounce from the opposite side
scene.fog = new THREE.Fog('#C4D4E8', 420, 2600); cam.far = 2600; cam.updateProjectionMatrix();
// per-beat looks: bright hook → grey-green swamp/mud → warm work → crisp bright block → golden hotel → bright finale
const LOOKS = [[0, { c: 1.06, s: 1.04, e: 1.06, tint: [1.02, 1.0, .98], sun: 1, fog: '#C4D4E8' }], [6.4, { c: 1.06, s: 1.04, e: 1.02, tint: [.98, 1.02, 1.0], sun: .9, fog: '#BCCCDC' }],
  [11.5, { c: 1.06, s: 1.04, e: 1.04, tint: [1.03, 1.0, .97], sun: 1, fog: '#C4D4E8' }], [17.6, { c: 1.06, s: 1.04, e: 1.02, tint: [.98, 1.0, 1.04], sun: .95, fog: '#C0D0E4' }],
  [23.4, { c: 1.06, s: 1.04, e: 1.06, tint: [1.02, 1.0, .98], sun: 1.05, fog: '#C4D4E8' }], [39.4, { c: 1.06, s: 1.04, e: 1.05, tint: [1.04, 1.0, .96], sun: 1, fog: '#C8D6E8' }],
  [53.0, { c: 1.06, s: 1.04, e: 1.07, tint: [1.04, 1.0, .96], sun: 1.05, fog: '#C4D4E8' }]];
function MOODK(t) { let i = 0; while (i < LOOKS.length - 1 && t >= LOOKS[i + 1][0]) i++; const a = LOOKS[i][1], b = LOOKS[Math.min(i + 1, LOOKS.length - 1)][1], t1 = LOOKS[Math.min(i + 1, LOOKS.length - 1)][0];
  const k = i === LOOKS.length - 1 ? 0 : ease(clamp((t - (t1 - .8)) / .8)); const m = (x, y) => lerp(x, y, k);
  return { c: m(a.c, b.c), s: m(a.s, b.s), e: m(a.e, b.e), tint: a.tint.map((v, j) => m(v, b.tint[j])), sun: m(a.sun, b.sun), fog: k < .5 ? a.fog : b.fog }; }
function grade(t) { const g = MOODK(t), u = core.grade.uniforms; renderer.toneMappingExposure = g.e; u.contrast.value = g.c; u.sat.value = g.s; u.gain.value = 1; u.lift.value = 0; u.vignette.value = .22; u.tint.value.set(...g.tint); }

// ================= sets + cast =================
// REALISM (S10 v14): real CC0 photo textures for the whole world; only the characters stay toon low-poly with ink lines
const PT = await loadPhoto(THREE, ['muddy_tracks', 'brown_mud_leaves_01', 'old_wood_floor', 'brown_planks_07', 'dark_wooden_planks', 'brick_wall_001', 'damaged_plaster', 'stone_wall', 'large_sandstone_blocks', 'roof_slates_02', 'tarred_gravel', 'sparse_grass', 'gravel_floor', 'coast_sand_01', 'mud_forest', 'leafy_grass']);
const SETS = buildSets({ THREE, scene, core, TX, PT });
SETS.city.traverse(o => { if (o.isMesh || o.isInstancedMesh || o.isSprite) { o.userData.noOutline = true; for (const m of [].concat(o.material)) if (m) m.userData.noToon = true; } });
// image-based light from OUR sky (blue zenith, warm horizon) instead of the grey studio room: water, glass and wet mud reflect the real sky
// REAL SKY: CC0 Poly Haven HDRI (kloofendal_48d_partly_cloudy_puresky) = background + image-based light for the whole world
const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js');
const HDR = await new RGBELoader().loadAsync('../assets/hdri/sky_partly_cloudy_2k.hdr'); HDR.mapping = THREE.EquirectangularReflectionMapping;
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(HDR).texture; scene.environmentIntensity = .7; scene.background = HDR; scene.backgroundIntensity = .55; scene.backgroundRotation = new THREE.Euler(0, 1.2, 0); scene.environmentRotation = new THREE.Euler(0, 1.2, 0);
  SETS.SKY.visible = false; (SETS.CLOUDS || []).forEach(c => c.visible = false); }
cam.near = .15; cam.updateProjectionMatrix();
VFX.init(scene, cam);
const C3 = makeChar3D(THREE, core);
const SHIRTS = ['#E8E2D2', '#8AA0C0', '#B8483A', '#C8B890', '#7A8A6A', '#D8C8A8', '#9A6A4A', '#5A6A8A'];
const WORK = Array.from({ length: 16 }, (_, i) => C3.person({ name: 'w' + i, hat: i % 3 ? 'cap' : 'bowler', hatCol: ['#3A3430', '#5A4A3A', '#2A2A30'][i % 3], band: '#1A1410', shirt: SHIRTS[i % 8], pants: ['#4A3A2A', '#3A3A44', '#5A4A38'][i % 3], boots: '#2A1E16',
  mustache: i % 4 === 0 ? 'big' : i % 3 === 0, beard: i % 5 === 2, hair: ['#3A2A1A', '#8A5A2A', '#1A1410', '#B8803A'][i % 4], skin: ['#F1C39A', '#E8B48A', '#D8A07A', '#F2CCA8'][i % 4], seed: 10 + i, h: 1.62 + (i % 4) * .07, belly: i % 6 === 1 ? .7 : 0, girth: i % 5 === 3 ? 1.15 : 1 }));
const GENT = Array.from({ length: 7 }, (_, i) => C3.person({ name: 'g' + i, hat: i % 3 === 2 ? 'bowler' : 'top', hatCol: ['#1E1A1A', '#3A2E28', '#2A2430'][i % 3], band: '#0E0C0C', shirt: ['#2A2A3A', '#3A2E26', '#1E2A22', '#4A3A44'][i % 4], pants: ['#3A3A40', '#5A5048', '#2A2A2E'][i % 3], boots: '#1A1410',
  mustache: i % 2 ? 'big' : false, beard: i % 3 === 0, hair: ['#5A3A1A', '#2A1E14', '#9A8A7A'][i % 3], seed: 40 + i, h: 1.7 + (i % 3) * .06, belly: i % 3 === 1 ? .9 : .2 }));
const FORE = C3.person({ name: 'foreman', hat: 'bowler', hatCol: '#2A2420', shirt: '#E8E2D2', pants: '#3A3A44', mustache: 'big', hair: '#3A2A1A', seed: 71, h: 1.8, belly: .8, girth: 1.1 });
const GUEST = C3.person({ name: 'guest', hat: 'none', shirt: '#6A2A3A', pants: '#2A2A30', mustache: 'big', hair: '#C8C0B0', brows: '#C8C0B0', seed: 72, h: 1.72, belly: 1 });
const PULLY = C3.person({ name: 'pullmanYoung', hat: 'bowler', hatCol: '#3A2E26', shirt: '#C8B890', pants: '#4A3A2A', beard: true, hair: '#5A3A1A', seed: 73, h: 1.78 });
const PULLO = C3.person({ name: 'pullmanOld', hat: 'top', hatCol: '#141012', band: '#2A1A1A', shirt: '#1E1A22', pants: '#2A2A2E', beard: true, hair: '#7A6A5A', medal: true, seed: 74, h: 1.78, belly: 1 });
const KEEP = C3.person({ name: 'shopkeeper', hat: 'none', shirt: '#F2EEE2', pants: '#3A3A44', mustache: true, hair: '#2A1E14', seed: 75, h: 1.66, belly: .9 });
const STUCK = GENT[0];
const LADY = Array.from({ length: 6 }, (_, i) => C3.person({ name: 'lady' + i, dress: ['#6A2A4A', '#2A4A6A', '#7A5A2A', '#5A2A3A', '#8A3A2A', '#5A4A6A'][i], apron: i % 3 === 2 ? '#F2EEE6' : null, shirt: ['#E8D8C8', '#D8C8B8', '#F2E6D8'][i % 3], hat: 'bonnet', hatCol: ['#F2E6CC', '#D8C0A0', '#E8E0F0'][i % 3], band: ['#C83A4A', '#3A6AC8', '#4A8A4A'][i % 3], hair: ['#5A3A1A', '#2A1E14', '#B8803A', '#8A5A2A'][i % 4], seed: 90 + i, h: 1.6 + (i % 3) * .05, belly: 0, girth: .95 }));
const DOOR = C3.person({ name: 'doorman', hat: 'top', hatCol: '#3A2A20', band: '#C9A24A', shirt: '#2A3A5A', pants: '#2A2A30', mustache: 'big', seed: 99, h: 1.85, belly: .6 });
const ALL = [...WORK, ...GENT, ...LADY, FORE, GUEST, PULLY, PULLO, KEEP, DOOR]; ALL.forEach(p => scene.add(p));
// hand props
const prop = (geo, col, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: .5, ...o })); m.castShadow = true; return m; };
const cup = prop(new THREE.CylinderGeometry(.05, .04, .08, 10), '#F2EEE6'); GUEST.userData.rig.armR.wr.add(cup); cup.position.set(0, -.14, .07);
const whistle = prop(new THREE.CylinderGeometry(.018, .018, .09, 8), '#C9A24A', { metalness: .8, roughness: .3 }); FORE.userData.rig.armR.wr.add(whistle); whistle.position.set(0, -.12, .05); whistle.rotation.x = PI / 2;
const shovel = new THREE.Group(); { const h = prop(new THREE.CylinderGeometry(.02, .02, 1.2, 6), '#7A5A3A'); h.position.y = -.5; shovel.add(h); const b = prop(new THREE.BoxGeometry(.24, .3, .03), '#5A5A60', { metalness: .6 }); b.position.y = -1.15; shovel.add(b); } WORK[1].userData.rig.armR.wr.add(shovel);
const cane = prop(new THREE.CylinderGeometry(.015, .015, .9, 6), '#1A1410'); PULLO.userData.rig.armL.wr.add(cane); cane.position.set(0, -.45, .05);

// ================= state helpers =================
const act = (c, t, spec) => { c.visible = true; C3.act(c, t, { talk: null, ...spec }); };
function hideAll() { for (const c of ALL) { c.visible = false; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); } }
// walk a person along a 3D polyline (x,y,z) between t0..t1 (arc-length param), legs from march, faces the path
function pathWalk(c, t, pts, t0, t1, spec = {}) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; }
  let s = clamp((t - t0) / (t1 - t0)) * tot, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
  const a = pts[i], b = pts[i + 1], u = L[i] ? clamp(s / L[i]) : 1, moving = t > t0 && t < t1;
  act(c, t, { march: moving ? { cadence: 1.9 } : null, face: Math.atan2(b[0] - a[0], b[2] - a[2]), armSwing: moving, ...spec, y: lerp(a[1], b[1], u) });
  c.position.x = lerp(a[0], b[0], u); c.position.z = lerp(a[2], b[2], u);
}

// ================= the physics of the story (pure functions of t) =================
const B0 = .7;   // the block already stands on its first cribbing when the story arrives
const step = (t, t0, d = .25) => ease(clamp((t - t0) / d));
const LIFT = t => .045 * (step(t, K.turn) + step(t, K.again1) + step(t, K.again2)) + (G - .135) * ease(clamp((t - K.five - .1) / (K.shops2 - K.five - .3)));   // the Lake block
const HOTELH = t => t < K.city ? .7 + 1.1 * ease(clamp((t - K.lifted + .8) / (K.inside - K.lifted + 1.2))) :                                                           // hook flash-forward
  t < K.giant ? 0 : 1.8 * clamp(Math.floor(clamp((t - K.giant) / (K.steeper - K.giant)) * 6 + .999) / 6 * .5 + .5 * ease(clamp((t - K.giant) / (K.steeper - K.giant))));
const FILL = t => .02 + (G - .02) * ease(clamp((t - K.buried) / (K.dirt + .45 - K.buried)));
const DAYU = t => clamp((t - K.five) / (K.shops2 - K.five));   // time-lapse: 0..1 over "in five days … shops"

function world(t) {
  const S = SETS;
  // Lake block + its jacks, cribbing, bridges
  const lf = LIFT(t);
  S.BLOCK.forEach(b => b.position.y = B0 + lf); S.NEEDLE.position.y = B0 + lf - .11;
  const turns = t < K.turn ? 0 : (step(t, K.turn, .35) + step(t, K.again1, .35) + step(t, K.again2, .35) + 10 * DAYU(t));
  S.JACKS.forEach((j, i) => { const head = B0 + lf - .27; j.head.position.y = head; j.scr.scale.y = Math.max(.05, head - .65); j.scr.position.y = .7 + (head - .7) / 2; j.head.rotation.y = turns * PI / 2 + i * .7; });
  S.CRIB.forEach(c => c.children.forEach(b => b.visible = b.userData.k * .2 < B0 + lf - .1));
  S.BRIDGES.forEach(b => b.rotation.x = Math.atan2(B0 + lf - .2, 2.1));
  // hotel + steps + jacks
  const hh = HOTELH(t); S.hotel.position.y = .6 + hh; S.hotel.updateMatrixWorld(true); S.HCRIB.forEach(c => c.children.forEach(b => b.visible = b.userData.k * .2 < .5 + hh)); S.STEPS.scale.y = .4 + hh;
  S.HJACKS.forEach(j => { const top = .6 + hh; j.scr.scale.y = Math.max(.05, top - .4); j.scr.position.y = .4 + (top - .4) / 2; });
  // sewer fill + pipes (one pipe still rolling into place) + carts tipping
  const f = FILL(t); S.FILL.scale.y = f; S.FILL.position.y = f / 2; S.FILL.visible = f > .03;
  const roll = clamp((t - K.so + .3) / (K.top - K.so)); const P = S.PIPES[S.PIPES.length - 1]; P.position.set(22 + 6 * (1 - ease(roll)), .62, -.4 + 3.5 * (1 - ease(roll))); P.rotation.set(0, 0, PI / 2); P.rotation.x = -(1 - ease(roll)) * 6;
  S.CARTS.forEach((c, i) => { const x = 2 + i * 7.5, k = step(t, K.tons - .2 + i * .25, .35); c.position.set(x, 0, -3.4); c.rotation.y = PI / 2 + .15; c.userData.bed.rotation.x = -k * .75; c.userData.dirt.visible = k < .8; c.position.y = t > K.dirt ? f - .02 : 0; });
  // day-cycle time-lapse
  const u = DAYU(t), ang = -.6 + (t > K.five && t < K.shops2 + .3 ? u * TAU * 1.0 : 0);
  return { lf, hh, f, u, ang };
}

// ================= labels / FX =================
const L = (t0, p, text, o = {}) => VFX.label(t0, p, text, { ss: 10, size: 1.0, dur: 1.2, color: '#FFE14A', ...o });
L(K.sixty - .1, V(120, 9.5, -6), 'CHICAGO, 1860', { size: 1.25, dur: 2.2, color: '#FFFFFF' });
L(K.swamp - .1, V(-95, 6, 0), 'SWAMP', { size: 1.4, dur: 1.4, color: '#FFFFFF' });
L(K.mud - .05, V(-37, 3.0, 1), 'MUD', { size: 1.1, dur: 1.0, color: '#C89A58' });
L(K.pipes - .05, V(7, 2.6, -5.5), 'NEW SEWERS', { size: .95, dur: 1.4 });
L(K.higher - .05, V(33, 3.6, -6), 'STREET +4 FT', { size: .95, dur: 1.5 });
L(K.hundreds, V(72, 6.5, -6), '', { count: [0, 600], suffix: ' MEN', size: 1.0, dur: 1.2, countDur: .5 });
L(K.thousands, V(72, 5.2, -6), '', { count: [0, 6000], suffix: ' JACKSCREWS', size: .9, dur: 1.6, countDur: .6 });
L(K.whistle - .05, V(77.9, 3.2, -5.9), 'FWEEET!', { size: .9, dur: .7, color: '#FFFFFF', tilt: -.08 });
for (const [k, d] of [[K.turn, '1/4 TURN'], [K.again1, 'AGAIN'], [K.again2, 'AGAIN!']]) L(k + .02, V(74.3, k === K.turn ? 3.6 : 7.5, -7.6), d, { size: .8, dur: .45, color: '#FFFFFF', tilt: .06 });
for (let d = 1; d <= 5; d++) L(K.five + (d - 1) * (K.shops2 - K.five) / 5, V(57, 10.5, -7.6), 'DAY ' + d, { size: 1.0, dur: (K.shops2 - K.five) / 5, color: '#FFFFFF' });
L(K.shops2 - .35, V(57, 8.6, -7.4), '+4 FT 8 IN', { size: 1.05, dur: 1.4 });
L(K.closed - .1, V(86, 3.4, -7), 'OPEN', { size: .9, dur: 1.0, color: '#7AE07A' });
L(K.inside2 - .3, V(124, 7.6, -7), 'STILL INSIDE', { size: .9, dur: 1.2 });
L(K.steeper - .1, V(120, 3.6, -5.5), 'STEEPER…', { size: .9, dur: 1.2, color: '#FFFFFF' });
L(K.george - .05, V(128.6, 3.3, -6), 'GEORGE PULLMAN', { size: .9, dur: K.later - K.george - .1 });
L(K.end - .05, V(70, 22, -10), 'THE RAISING OF CHICAGO', { size: 1.4, dur: 3.0, color: '#FFFFFF' });
VFX.emphasis(K.whistle, V(77.9, 2.3, -5.9), 'shock', { size: .35, dur: .5 });
VFX.emphasis(K.inside + .05, V(124, 9.3, -7.5), 'stars', { size: .3, dur: .6 });
VFX.emphasis(K.noticed, V(124, 3.0, -6.2), 'shock', { size: .3, dur: .5 });
for (let i = 0; i < 3; i++) VFX.cartoonSmoke(K.tons - .05 + i * .25, V(2 + i * 7.5, .6, -2.0), { n: 6, size: .2, spread: 1.6, dur: .3, life: .9, fill: '#C8A880', shade: '#8A6A48' });
VFX.cartoonSmoke(K.top - .1, V(22, .2, -.4), { n: 4, size: .18, spread: 1, dur: .2, life: .7, fill: '#C8A880', shade: '#8A6A48' });
SETS.SMOKE.forEach((p, i) => { if (i < 26) VFX.steamPuffs(0, DUR, p, { mode: 'head', width: .6, size: .55, period: .55 + (i % 3) * .1, life: 2.6, fill: '#D8D2CC', shade: '#9A928C', ink: '#4A4440' }); });
VFX.ambient('motes', new THREE.Box3(V(-80, 0, -12), V(214, 8, 12)), { n: 600, opacity: .35 });

// ================= ONE CAMERA =================
// keys: [t, pos, look, fov]; centripetal Catmull-Rom, eased ends; the camera never cuts.
function camPath(keys) {
  const P = new THREE.CatmullRomCurve3(keys.map(k => V(...k[1])), false, 'centripetal'), Lk = new THREE.CatmullRomCurve3(keys.map(k => V(...k[2])), false, 'centripetal'), n = keys.length - 1;
  return t => { let i = 0; while (i < n - 1 && t >= keys[i + 1][0]) i++; let u = clamp((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    const sm = u * u * (3 - 2 * u); u = i === 0 ? 2 * u * u - u * u * u : i === n - 1 ? u + u * u - u * u * u : lerp(u, sm, .35);   // mild per-key ease so each beat "settles"
    const f = (i + u) / n; return { p: P.getPoint(f), l: Lk.getPoint(f), fov: lerp(keys[i][3], keys[i + 1][3], u) }; };
}
const H0 = (HOTEL[0] + HOTEL[1]) / 2;
const CAM = camPath([
  [0, [H0 - 4, 2.2, 4.5], [H0 + 1, 3.0, FN], 56],
  [K.lifted, [H0 - 3, 1.8, 2.5], [H0 - 7, .9, FN], 50],
  [K.air, [H0 + 8, 6.4, -2.5], [H0 + 4, 7.6, FN], 40],
  [K.inside, [H0 + 8.5, 7.2, -3.2], [H0 + 4, 7.7, FN], 38],
  [K.inside + 1.4, [H0 + 4, 14, -1], [H0 - 16, 7, -4], 46],
  [K.city + .8, [115, 20, 1], [-100, 0, -4], 46],
  [K.swamp, [88, 32, 2], [-100, 0, -4], 42],
  [K.streets, [52, 36, 2], [-90, 0, -3], 42],
  [K.mud - .6, [6, 26, 3], [-40, 0, -1.5], 46],
  [K.mud, [-18, 13, 4.4], [-34, .8, -1.4], 46],
  [K.mud + .9, [-31, 4, 4.5], [-33.2, .7, -1.4], 46],
  [K.sewage + .3, [-33, 1.6, 3.6], [-33.2, .7, -1.4], 42],
  [K.drain, [-33, 1.2, 2.8], [-33.2, .6, -1.4], 36],
  [K.so + .8, [-24, 3.4, 3.8], [-12, .6, -6], 46],
  [K.pipes + .3, [-13, 1.6, 3.0], [6, .6, -.4], 40],
  [K.buried, [0, 2.2, 2.8], [14, .6, -1.2], 44],
  [K.dirt, [12, 5, 4.2], [16, .6, -2.5], 52],
  [K.higher + .3, [34, 4.2, 0], [36, 1.2, -8.3], 44],
  [K.climbed, [38, 3.6, -1.5], [44, 1.2, -8.3], 44],
  [K.stairs, [40, 2.8, -2.5], [56, 2.5, -8], 44],
  [K.up, [50, 6, 3], [72, 5, -8.5], 52],
  [K.men, [66, 3, 5.5], [74, 2, -8.5], 50],
  [K.jack + .2, [69, 1.2, -3.6], [73, .9, -8], 44],
  [K.whistle, [75.6, 1.8, -3.2], [77.9, 1.9, -5.9], 40],
  [K.turn, [73, 1.3, -5.2], [74.5, .9, -7.8], 42],
  [K.again2, [80, 2.6, 1.5], [78, 1.6, -8.2], 50],
  [K.rose, [90, 3.4, 5.0], [86, 2.6, -8.5], 60],
  [K.shops2, [86, 3.2, 5.5], [84, 2.6, -8.5], 60],
  [K.closed - .2, [92, 3.2, 1.5], [90, 2.2, -8], 50],
  [K.next + .8, [99, 4.6, 3], [104, 5, FN], 56],
  [K.tremont + .7, [108, 7, 5.0], [H0, 9, FN], 62],
  [K.they, [H0 - 2, 1.6, 1.5], [H0, 1.6, FN], 50],
  [K.inside2, [H0 + 2, 6.5, -1], [H0 + 4, 7.7, FN], 40],
  [K.steps, [H0, 1.4, -1.5], [H0, 1.8, FN + .4], 44],
  [K.every2, [H0, 1.2, -2.4], [H0, 2.2, FN + .4], 40],
  [K.one + .4, [H0 + 4, 2.1, -.6], [H0 + 8.5, 1.5, -5.2], 46],
  [K.george, [127.4, 1.7, -2.9], [128.6, 1.6, -6.1], 42],
  [K.pullman + .3, [127.2, 1.75, -2.7], [128.6, 1.6, -6.1], 42],
  [K.later, [130, 4.6, -.6], [150, 2, -14], 44],
  [K.sleeping, [142, 3.4, -3.5], [160, 2, -15.4], 40],
  [K.cars, [143, 3.2, -4.5], [160, 2, -15.4], 40],
  [K.leave, [150, 8, -1], [152, 2, -15], 48],
  [K.climbed2, [160, 28, 12], [120, 4, -12], 50],
  [DUR, [175, 50, 14], [40, 0, -4], 50],
]);

// ================= the one shot =================
let LOOK = V(0, 0, 0);
const shots = [{ start: 0, cut: true, fx: 'exteriorDay', name: 'one', fn: (T, t) => {
  hideAll(); grade(t); SETS.update(t);
  const W = world(t);
  // camera
  const c = (() => { const acc = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 0 }; let ws = 0; for (let k = -6; k <= 6; k++) { const dt = k * .075, wgt = Math.exp(-(dt * dt) / (2 * .22 * .22)), s = CAM(clamp(t + dt, 0, DUR)); acc.p.addScaledVector(s.p, wgt); acc.l.addScaledVector(s.l, wgt); acc.fov += s.fov * wgt; ws += wgt; }
    acc.p.multiplyScalar(1 / ws); acc.l.multiplyScalar(1 / ws); acc.fov /= ws; return acc; })(); LOOK.copy(c.l);
  R.run(cam, () => R.state(c.p.toArray(), c.l.toArray(), c.fov), t, R.handheld(t + 3.1, R.DEFAULTS.handheld.amp * .6));
  // sun follows what we look at; shadow frustum grows with the shot size; time-lapse sweeps it once round the sky
  const dist = cam.position.distanceTo(LOOK), half = clamp(dist * .75, 14, 120);
  const a2 = W.ang + .6, off = V(Math.cos(a2) * 56, 46, 24 + Math.sin(a2) * 26);   // sun from the south-east, raking down the street axis
  sun.position.copy(LOOK).add(off); sun.target.position.copy(LOOK); sun.target.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 260 }); sun.shadow.camera.updateProjectionMatrix();
  bounce.position.copy(LOOK).add(V(-off.x, 8, -off.z)); bounce.target.position.copy(LOOK); bounce.target.updateMatrixWorld();
  const night = W.u > 0 && W.u < 1 ? Math.pow(Math.max(0, -Math.cos(W.u * 5 * TAU)), 2) * .0 + .22 * Math.max(0, Math.sin(W.u * 5 * TAU)) : 0;
  sun.intensity = 3.7 * (1 - night) * MOODK(t).sun; hemi.intensity = 1.0 * (1 - night * .6); bloom.strength = .14; bloom.threshold = .96;
  cast(t, W);
  VFX.update(t, null);
  const focus = clamp(dist, 3, 60);
  return { focus, fx: { fog: { color: MOODK(t).fog, density: dist > 25 ? .0003 : .0006, start: 80, max: .16, skyFog: 0, sunColor: '#3A2A1A', sunPow: 8 }, dof: { farK: dist > 25 ? .05 : .28, nearK: 1.0, maxBlur: dist > 25 ? 3 : 8 } } };
} }];

// ================= the cast, section by section (only near the camera) =================
const near = (t, a, b) => t > a - .8 && t < b + .8;
function cast(t, W) {
  const lf = W.lf, hh = W.hh;
  // --- HOTEL (hook + hotel beat): crowd watching, jack crew, the guest on the balcony, steps, young Pullman
  if (t < K.city + .4 || near(t, K.next, K.cars)) {
    const bal = SETS.hotel.localToWorld(V(4, 4.47, .55));
    GUEST.position.copy(bal); act(GUEST, t, { pose: [[0, 'hold'], [K.inside - .5, 'wave'], [K.city, 'hold'], [K.inside2 - .5, 'wave'], [K.inside2 + .5, 'hold']], expr: [[0, 'happy'], [K.inside - .3, 'laugh'], [K.city, 'happy'], [K.inside2 - .3, 'laugh']], face: .05, y: bal.y, look: cam.position });
    // at "supposedly…" the guest is (also) at the front door looking down the ever-taller steps
    if (t > K.supposedly - .3 && t < K.pullman) { GUEST.position.set(H0 - .3, 0, FN + .4); act(GUEST, t, { pose: [[0, 'hold'], [K.noticed, 'think'], [K.steeper, 'cheeks']], expr: [[0, 'neutral'], [K.noticed, 'confused'], [K.steeper, 'shocked']], face: 0, y: .6 + hh, gaze: 'D', hop: K.steeper }); }
    for (let i = 0; i < 8; i++) { if ((t < K.city && i < 3) || (t > K.supposedly - .4 && t < K.pullman + .5 && i < 4) || (t > K.next && i < 2) || (t > K.one - .6 && (i === 5 || i === 7))) continue; const w = WORK[i], x = HOTEL[0] + 2 + i * 3.8 + (i > 3 ? 2.6 : 0); w.position.set(x, 0, FN + 2.5); act(w, t, { pose: 'reach', expr: i % 3 ? 'determined' : 'grit', face: PI, legs: 'crouch', y: .2 }); w.rotation.x = .05 * Math.sin(t * 6 + i); }
    if (t < K.city) [[GENT[1], H0 - 6.4, -4.6, 2.4], [LADY[0], H0 - 4.6, -4.2, 3.0], [GENT[2], H0 + 6.5, -3.4, -2.7]].forEach(([c, x, z, f], k) => { c.position.set(x, 0, z); act(c, t, { pose: k === 1 ? 'cheeks' : 'pointUp', expr: k === 1 ? 'shocked' : 'excited', face: f, y: .1, look: V(H0 + 4, 7.5, FN) }); });
    for (let i = 3; i < 6; i++) { const g = GENT[i]; g.position.set(H0 - 10 + i * 4.2, 0, 5.8 + (i % 2) * 1.1); act(g, t, { pose: i % 2 ? 'cheeks' : 'pointUp', expr: i % 2 ? 'shocked' : 'excited', face: PI + (i - 3) * .12, y: .2, look: V(H0, 6, FN) }); }
    if (t > K.one - .5 && t < K.cars) [[WORK[4], 125.6, -6.0, .6], [WORK[6], 131.4, -6.2, -.5], [WORK[7], 133.0, -5.6, -.9]].filter(([c]) => !(c === WORK[7] && t > K.pullman)).forEach(([c, x, z, f], k) => { c.position.set(x, 0, z); act(c, t, { pose: k === 1 ? 'cheer' : 'hips', expr: k === 1 ? 'laugh' : 'proud', face: f, y: .2, look: PULLY.position.clone().setY(1.6) }); });
    if (t > K.next && t < K.supposedly - .4) { const dp = SETS.hotel.localToWorld(V(-1.9, 0, .6)); DOOR.position.set(dp.x, 0, dp.z); act(DOOR, t, { pose: [[0, 'hold'], [K.guests, 'raise']], expr: [[0, 'proud'], [K.guests, 'happy']], face: .2, y: dp.y }); }
    if (t > K.next) { PULLY.position.set(H0 + 8.6, 0, FN + 2.4); act(PULLY, t, { pose: [[0, 'hips'], [K.pullman - .1, 'point'], [K.later, 'hips']], expr: [[0, 'proud'], [K.pullman, 'smug']], face: -.35, y: .2, look: cam.position, hop: K.pullman - .1 }); }
  }
  // --- MUD: stuck gent sinking, worker pushing the wagon
  if (near(t, K.city + 1.2, K.so + .5)) {
    STUCK.position.set(-33.2, 0, -1.4); act(STUCK, t, { y: -.8, pose: [[0, 'flail'], [K.drain - .4, 'facepalm']], expr: [[0, 'worried'], [K.mud, 'scared'], [K.drain - .4, 'exhausted']], face: .7 });
    const w = WORK[0]; w.position.set(-37.4, 0, 3.4); act(w, t, { pose: 'reach', legs: 'wide', expr: 'grit', face: PI + .25, shake: { t0: 0, t1: 1e9, amp: .006 }, y: -.2 });
    const g1 = GENT[1]; pathWalk(g1, t, [[-22, -.38, -1.6], [-29, -.38, -3.2]], K.city + 1, K.so + .8, { expr: 'exhausted', pose: 'hold' }); g1.position.y = -.38;
    const w3 = WORK[11]; w3.position.set(-21, 0, 2.6); act(w3, t, { pose: 'carry', expr: 'grit', face: -PI / 2, march: { cadence: 1.2 }, y: -.3 });
    const w2 = WORK[2]; w2.position.set(-40.5, 0, -1.4); act(w2, t, { pose: 'shrug', expr: 'confused', face: .9, y: -.15 });
  }
  // --- SEWER: crew rolling the last pipe, shovelling, tipping carts
  if (near(t, K.so, K.problem)) {
    const roll = clamp((t - K.so + .3) / (K.top - K.so)), px = 22 + 6 * (1 - ease(roll));
    for (let i = 0; i < 2; i++) { const w = WORK[3 + i]; w.position.set(px - .6 + i * 1.2, 0, -.4 + 3.5 * (1 - ease(roll)) - 1.2); act(w, t, { pose: 'reach', legs: 'crouch', expr: 'grit', face: PI, y: FILL(t) - .02, march: roll < 1 ? { cadence: 1.6 } : null }); }
    for (let i = 0; i < 3; i++) { const w = WORK[5 + i]; w.position.set(2 + i * 7.5 - 1.6, 0, -3.9); act(w, t, { pose: [[0, 'hold'], [K.tons - .2 + i * .25, 'raise']], expr: [[0, 'determined'], [K.tons + i * .25, 'happy']], face: PI / 2, y: FILL(t) - .02 }); }
    const s = WORK[1]; s.position.set(-4, 0, -2.6); act(s, t, { pose: 'carry', expr: 'grit', face: PI + .4, y: FILL(t) - .02, recoil: [K.pipes, K.pipes + .2, K.top, K.top + .2, K.buried, K.buried + .2] });
    const g = GENT[2]; g.position.set(9, 0, -6.6); act(g, t, { pose: [[0, 'idle'], [K.buried, 'cheeks']], expr: [[0, 'neutral'], [K.buried, 'surprised']], face: PI * .1, y: .35, look: V(10, .5, 0) });
  }
  // --- STAIRS: people trudging down to doors that are now below the street, and back up
  if (near(t, K.problem - .5, K.so2 + .6)) {
    const who = [GENT[3], GENT[4], WORK[8], GENT[5], WORK[9], GENT[6]];
    const st = [[29, -1], [37.5, -1], [46, -1], [29, 1], [37.5, 1], [46, 1]];
    who.forEach((c, i) => { const [x, s] = st[i], z = s * 7.5, down = i % 2 === 0, t0 = K.problem + .2 + i * .55, t1 = t0 + 3.8;
      const pts = [[x - 3.5, G, s * 5.7], [x - .3, G, s * 5.9], [x + .1, G, z], [x + 2.5, 0, z], [x + 3.4, 0, s * 8.3]];
      pathWalk(c, t, down ? pts : pts.slice().reverse(), t0, t1, { expr: down ? 'worried' : 'exhausted', pose: down ? 'idle' : 'idle', talk: null });
      if (i === 2 && t > K.climbed) act(c, t, { expr: 'exhausted', y: c.position.y, face: c.rotation.y, laugh: null, shake: { t0: K.climbed, t1: K.climbed + .4, amp: .01 } });
    });
    const k = WORK[10]; k.position.set(33.6, 0, FN + .5); act(k, t, { pose: [[0, 'idle'], [K.doors - .2, 'pointUp']], expr: [[0, 'neutral'], [K.doors - .2, 'confused']], face: 0, look: V(33.6, 2.5, -3) });
  }
  // --- LAKE BLOCK: jack crew in the trench, foreman, spectators on the raised walk, shopkeeper + customers
  if (near(t, K.so2, K.next + .5)) {
    const jx = SETS.JACKS.map(j => j.x);
    for (let i = 0; i < 14; i++) { const w = WORK[i]; const x = jx[2 + i * 2] ?? (LAKE[0] + 2 + i * 3); w.position.set(x + .62, 0, FN + .75);
      const turnK = [K.turn, K.again1, K.again2]; const push = turnK.some(k => t > k - .1 && t < k + .35) || (t > K.five && t < K.shops2);
      act(w, t, { pose: push ? 'reach' : 'hold', expr: t > K.four ? (i % 3 ? 'happy' : 'proud') : (push ? 'grit' : 'determined'), face: -PI / 2 + .35, legs: 'wide', lean: push ? { deg: 12, t0: 0, dur: .1 } : null, march: t > K.five && t < K.shops2 ? { cadence: 3 } : null, y: .2 });
      w.position.x = x + .62 + (push ? .08 * Math.sin((t - K.turn) * 9 + i) : 0); }
    FORE.position.set(77.9, 0, -5.9); act(FORE, t, { pose: [[0, 'hips'], [K.whistle - .25, 'raise'], [K.every + .2, 'point'], [K.again2 + .4, 'hips'], [K.four, 'cheer']], expr: [[0, 'proud'], [K.whistle - .2, 'excited'], [K.every, 'determined'], [K.four, 'laugh']], face: .5, y: .2, hop: K.whistle - .2, talk: null, look: t > K.whistle + .5 && t < K.five ? V(70, .9, -8) : null });
    for (let i = 0; i < 4; i++) { const g = GENT[1 + i]; g.position.set(62 + i * 6.5, 0, 5.7 + (i % 2) * .5); act(g, t, { pose: i % 2 ? 'think' : 'idle', expr: t > K.four ? 'excited' : 'confused', face: PI, y: .2, look: V(g.position.x, 2 + lf, -9), hop: K.four + i * .1 }); }
    KEEP.position.set(86, 0, FN + .3); act(KEEP, t, { pose: [[0, 'hips'], [K.shops2 - .2, 'wave']], expr: [[0, 'smug'], [K.shops2 - .2, 'happy']], face: 0, y: B0 + lf, look: cam.position });
    const cust = GENT[6]; pathWalk(cust, t, [[82, .2, -4.6], [86, .2, -6.3], [86, B0 + lf, -8.3]], K.shops2 - 1.2, K.closed + .4, { expr: 'happy' });
  }
  // --- FINALE: the raised city is busy again (everyone strolls the sidewalks)
  if (t > K.end + .6) { const pool = [...WORK, ...GENT.slice(1)]; pool.forEach((c, i) => { const side = i % 2 ? 1 : -1, x0 = 96 + (i * 37 % 48), dir = i % 3 ? 1 : -1; c.position.set(x0 + dir * (t - K.end) * 1.2, 0, side * (6.2 + (i % 3) * .5)); act(c, t, { march: { cadence: 1.8 }, face: dir > 0 ? PI / 2 : -PI / 2, expr: 'happy', armSwing: true, y: .2 }); }); }
  // --- traffic: buggies and wagons on the back streets + the east end of Lake Street (wheels + trotting legs)
  SETS.CARTS2.forEach((cg, i) => { const lane = i < 5 ? [-60, 135, -30 + (i % 2 ? 1.8 : -1.8), .08] : i < 10 ? [-60, 135, 30 + (i % 2 ? 1.8 : -1.8), .08] : [142, 212, 3.0, .1];
    const dir = i % 2 ? 1 : -1, v = 3.2 + (i % 4) * .5, L = lane[1] - lane[0], d = (i * 37.3 + v * t) % L, x = dir > 0 ? lane[0] + d : lane[1] - d;
    cg.position.set(x, lane[3], lane[2]); cg.rotation.y = dir > 0 ? PI / 2 : -PI / 2; const dist = v * t + i * 3;
    cg.userData.legs.forEach((lg, k) => lg.rotation.x = .55 * Math.sin(dist * 2.4 + (k === 0 || k === 3 ? 0 : PI))); cg.userData.wheels.forEach((w, k) => w.rotation.x = dist / (k < 2 ? .62 : .5)); });
  SETS.HORSES.forEach(h => { h.userData.legs.forEach((lg, k) => lg.rotation.x = .25 * Math.sin(t * 5 + k)); h.rotation.z = .06 + .03 * Math.sin(t * 2.3); });
  // --- ladies: shoppers on the walks near the camera's current beat (hotel crowd, stairs, block, finale)
  LADY.forEach((c, i) => { let p = null;
    if (t < K.city + .4 || near(t, K.next, K.cars)) p = [H0 - 12 + i * 4.8, 6.4 + (i % 2) * .6, PI + (i - 2.5) * .15, .2];
    else if (near(t, K.so2, K.next + .5)) p = [60 + i * 6.8, 6.0 + (i % 2) * .6, PI, .2];
    else if (near(t, K.problem - .5, K.so2 + .6) && i < 3) p = [28 + i * 8, 5.8, PI, G];
    else if (near(t, K.city + 1.2, K.so + .5) && i < 2) p = [-44 + i * 22, 6.6, PI / 2, .35];
    if (!p) return; c.position.set(p[0], 0, p[1]); act(c, t, { pose: [[0, i % 2 ? 'hips' : 'idle'], [K.four, 'cheer'], [K.inside2 - .3, 'cheeks'], [K.inside2 + .6, 'idle']], expr: t > K.four && t < K.next ? 'laugh' : (i % 3 ? 'happy' : 'surprised'), face: p[2], y: p[3], look: near(t, K.next, K.cars) ? V(H0, 6, FN) : null }); });
  if (near(t, K.rich - .4, DUR)) [[LADY[3], 152, -12.4, 1.2], [GENT[3], 155, -12.0, 2.0], [LADY[4], 166, -12.5, -1.4], [GENT[4], 169, -11.9, -2.2], [LADY[5], 171, -12.3, 2.4]].forEach(([c, x, z, f], k) => { c.position.set(x, 0, z); act(c, t, { pose: k % 2 ? 'wave' : 'hips', expr: 'happy', face: f, y: .55 }); });
  // --- RAIL: older, richer Pullman by his sleeping car
  if (near(t, K.rich - .4, DUR)) {
    PULLO.position.set(RAILX - 3.5, 0, -12.6); act(PULLO, t, { pose: [[0, 'hips'], [K.cars - .25, 'point'], [K.end, 'hips']], expr: [[0, 'smug'], [K.cars, 'proud']], face: .35, y: .3, look: cam.position, hop: K.cars - .25 });
  }
}

export const SHOTS = shots;
// ground-truth ambient occlusion: contact shadows under eaves, awnings, in doorways and around feet (less "floaty", less cheap)
export async function setupPost(core) {
  const { GTAOPass } = await import('three/addons/postprocessing/GTAOPass.js');
  const ao = new GTAOPass(core.scene, core.cam, 1080, 1920); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = .85;
  ao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.4, thickness: 1.5, scale: 1.0, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  core.composer.insertPass(ao, 1);
}
export function neededCards() { return []; }
window.SHOTLIST = shots.map(s => ({ start: 0, cut: true, name: s.name }));
