// W07 "What If You Doubled in Size Every Night?" — assembler. PHASE 1: asset + set look-book (contact sheet).
// Sets live at separate origins and are shown one at a time; look.js lights every frame from an HDRI plate.
import * as core from '../../engine3d/core.js';
import * as R from '../../engine3d/camrig.js';
import * as LD from '../../engine3d/lookdev.js';
import buildLook from './look.js';
import buildZed from './chars/zed.js';
import buildCity from './sets/city.js';
import buildMachines from './sets/machines.js';
import buildHouse from './sets/house.js';
import extendDowntown from './sets/downtown.js';
import buildHarbour from './sets/harbour.js';
import buildPlaces from './sets/places.js';
import { WBK } from './chars/zed_model.js';
import buildMom from './chars/mom.js'; import buildPete from './chars/pete.js'; import buildBrock from './chars/brock.js'; import buildBiscuit from './chars/biscuit.js';
import buildCrowd from './chars/crowd.js'; import buildVex from './chars/vex.js'; import buildCommander from './chars/commander.js'; import buildAnchor from './chars/anchor.js';
export const TL = window.TL;
const { THREE, scene, cam } = core;
const ctx = { core, R, DUR: TL.duration };
const Q = new URLSearchParams(location.search);

// ---------- look ----------
const fog = (color, density, start, max, sunColor = '#000000', o = {}) => ({ fog: Object.assign({ color, density, falloff: .012, start, max, skyFog: 0, sunColor, sunPow: 8 }, o.fog || {}), dof: Object.assign({ farK: .18, nearK: 1, maxBlur: 7 }, o.dof || {}), vignette: { enabled: true, amount: o.vig ?? .14 } });
export const LOOK = {
  outline: { thickness: 3.4, splitWorld: true, worldK: .45, worldThick: .5, lumaAmt: 0, fadeNear: 10, fadeFar: 90, minAlpha: .35, thinFar: .7,
    aoAmt: Q.has('noao') ? 0 : .9, aoRadius: .6, aoBias: .12, aoCharK: .25 },
  toon: false,
  presets: {
    w7Day: fog('#a3c3e8', .0018, 35, .32, '#3a3226'),
    w7Morning: fog('#b8cce6', .0022, 30, .35, '#4a3a26'),
    w7Golden: fog('#d39a6e', .004, 25, .45, '#7a4a1c', { fog: { sunPow: 10 } }),
    w7Sunset: fog('#c07a8a', .0045, 25, .5, '#a0521c', { fog: { sunPow: 12 }, vig: .18 }),
    w7SunsetFar: fog('#d9844e', .0009, 80, .26, '#7a3810', { fog: { sunPow: 14 }, dof: { farK: .05, nearK: .6, maxBlur: 4 }, vig: .2 }),
    w7GoldenFar: fog('#d8a070', .0010, 60, .32, '#8a5a1c', { fog: { sunPow: 10 }, dof: { farK: .06, nearK: .6, maxBlur: 4 } }),
    w7DuskFar: fog('#8a6a9a', .0012, 60, .3, '#a0502a', { fog: { sunPow: 12 }, dof: { farK: .06, nearK: .8, maxBlur: 4 }, vig: .2 }),
    w7Sky: fog('#f0c8b0', .00012, 300, .2, '#a0602a', { fog: { sunPow: 10 }, dof: { farK: .02, nearK: .3, maxBlur: 2 } }),
    w7Dusk: fog('#6a5a9a', .005, 20, .5, '#7a3a2a', { vig: .2 }),
    w7Dawn: fog('#e0b49a', .004, 25, .45, '#8a5a2a', { fog: { sunPow: 10 } }),
    w7Night: fog('#1c2540', .007, 15, .55, '#000000', { vig: .2 }),
    w7Interior: fog('#ffe8d0', .0, 50, .0, '#000000', { dof: { farK: .5, nearK: 1.2, maxBlur: 9 }, vig: .18 }),
    w7Control: fog('#120a28', .02, 6, .35, '#000000', { dof: { farK: .45, nearK: 1.2, maxBlur: 10 }, vig: .24 }),
  },
};
export async function afterSetup({ outline }) { LD.toneMap(core, 'aces'); window.OUTLINE = outline; }

// ---------- build ----------
const [L, city, M, house, harbour] = await Promise.all([buildLook(ctx, LD), buildCity(ctx, LD), buildMachines(ctx, LD), buildHouse(ctx, LD), buildHarbour(ctx, LD)]);
const dt = await extendDowntown(city, ctx, LD);
const PL = await buildPlaces(ctx, LD); const { bedroom, control, park, coast, sky } = PL;
L.setWB(WBK);
const zed = buildZed(ctx);
LD.charLook(zed.root, { rimPow: 3, skip: m => (m.customProgramCacheKey ? String(m.customProgramCacheKey()) : '').startsWith('zedCelFlat') });
// neutral look-dev stage (asset turntable): big PBR asphalt yard far from the sets
const stage = (() => { const group = new THREE.Group(); group.position.set(0, 0, 5000); scene.add(group);
  const TX = new URL('../../assets/cc0/tex', import.meta.url).href;
  const g = new THREE.Mesh(LD.worldUV(new THREE.PlaneGeometry(800, 800).rotateX(-Math.PI / 2), 6), LD.pbr(TX, 'asphalt_02', { repeat: [1, 1] })); g.receiveShadow = true; group.add(g);
  return { group }; })();
const SETS = { city, stage, house, harbour, bedroom, control, park, coast, sky };
const CH = { zed, mom: buildMom(ctx), pete: buildPete(ctx), brock: buildBrock(ctx), biscuit: buildBiscuit(ctx), crowd: buildCrowd(ctx), vex: buildVex(ctx), commander: buildCommander(ctx), anchor: buildAnchor(ctx) };
for (const k in CH) if (k !== 'zed') LD.charLook(CH[k].root, { rimPow: 3 });
function use(k) { for (const s in SETS) SETS[s].group.visible = s === k; harbour.water.mesh.visible = k === 'harbour'; coast.water.mesh.visible = k === 'coast'; for (const c in CH) CH[c].root.visible = false; M.hideAll(); L.reset(); }
const setCam = (pos, at, fov) => { cam.position.set(...pos); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...at); cam.updateMatrixWorld(); L.frame(cam); };
const face = (p, c) => Math.atan2(c[0] - p[0], c[2] - p[2]);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- look-book frames (1 s each) ----------
const STG = V3(0, 0, 5000), sp = (x, z) => [x, 0, 5000 + z];
const HW = p => house.W(p).toArray();
const BW = p => harbour.W(p).toArray();
const rnd = (i) => core.hash(i);
// fight-damage scatter around a point (world): debris chunks, dust puffs, crack decals
const damage = (c, R, n, seed = 0) => ({ deb: [...Array(n)].map((_, i) => ({ p: [c[0] + (rnd(i + seed) - .5) * R * 2, .25 + rnd(i * 3 + seed) * .3, c[2] + (rnd(i * 7 + seed) - .5) * R * 2], s: .3 + rnd(i * 5 + seed) * 1.2, r: i })),
  dust: [...Array(Math.min(40, n))].map((_, i) => ({ p: [c[0] + (rnd(i * 2 + seed) - .5) * R * 1.6, 1 + rnd(i * 4) * R * .35, c[2] + (rnd(i * 6 + seed) - .5) * R * 1.6], s: R * (.25 + rnd(i * 8) * .35), a: .55, col: '#c9b9a2', r: i })) });
const BOOK = [
  ['house morning', 'w7Morning', (T, t) => { use('house'); house.set({}); L.mood('morning', { tgt: house.W([0, 0, 2]), r: 22, az: 150, el: 35 });
    setCam(HW([9, 1.7, 22]), HW([-.5, 3, 0]), 42); return { focus: house.W([0, 2, 1]) }; }],
  ['house day1 roof hat', 'w7Morning', (T, t) => { use('house'); const H = house.anchors.roofHole; house.set({ roofHole: { x: H[0], z: H[2], r: 1.3 } }); L.mood('morning', { tgt: house.W([0, 0, 0]), r: 18, az: 20, el: 40 });
    const zp = [H[0], house.anchors.atticY, H[2]]; CH.zed.pose({ pos: HW(zp), rotY: .25, scale: 3.5 / 1.55, pose: 'stand', expr: 'happy' }, t);
    CH.mom.pose({ pos: HW([3, 0, 6]), rotY: 2.8, pose: 'stand' }, t); CH.brock.pose({ pos: HW([-3.5, 0, 9.0]), rotY: 2.9, pose: 'flex' }, t);
    setCam(HW([2.5, 1.4, 14]), HW([-.8, 4, -1]), 44); return { focus: house.W([H[0], 5.8, H[2]]) }; }],
  ['house day2 7m', 'w7Morning', (T, t) => { use('house'); house.set({ roofHole: { x: -1.6, z: -2.2, r: 1.3 } }); L.mood('morning', { tgt: house.W([0, 0, 0]), r: 22, az: 140, el: 30 });
    CH.zed.pose({ pos: HW([8.5, 0, 3]), rotY: -.3, scale: 7 / 1.55, pose: 'stand', expr: 'neutral' }, t); L.contact(0, HW([8.5, 0, 3]), 4.5, 0, .5);
    CH.pete.pose({ pos: HW([6.2, 0, 6.5]), rotY: .6, pose: 'carry' }, t);
    setCam(HW([-4, .9, 20]), HW([3.5, 4.2, 1]), 46); return { focus: house.W([7, 4, 3]) }; }],
  ['cast lineup', 'w7Golden', (T, t) => { use('stage'); L.mood('golden', { tgt: STG, r: 8, az: 60 });
    const look = [0, 2.2, 14];
    const row = [['vex', -3.0, { pose: 'present', expr: 'smug' }], ['commander', -1.8, { pose: 'megaphone' }], ['anchor', -.7, { pose: 'report' }], ['zed', .5, { pose: 'stand' }], ['mom', 1.6, { pose: 'stand' }], ['pete', 2.6, { pose: 'carry' }], ['brock', 3.6, { pose: 'flex' }]];
    for (const [k, x, o] of row) { CH[k].pose(Object.assign({ pos: sp(x, 0), rotY: face([x, 0, 0], look) }, o), t); L.contact(0, [x, 0, 5000], 0); }
    CH.biscuit.pose({ pos: sp(1.1, .7), rotY: .3, pose: 'sit' }, t); L.contact(0, sp(.5, 0), 1.1, 0, .5);
    setCam([0, 1.5, 5009.5], [.2, 1.05, 5000], 30); return { focus: V3(0, 1.2, 5000) }; }],
  ['soldiers + crowd', 'w7Day', (T, t) => { use('stage'); L.mood('day', { tgt: STG, r: 10, az: 40, el: 50 });
    const ppl = CH.crowd.grid(18, { origin: sp(-3, -2), cols: 6, dx: 1.1, dz: 1.3, state: 'stand', rotY: 0 }).map(o => Object.assign(o, { hat: 'helmet', variant: 0, colors: { shirt: '#5b6a3a', pants: '#4a5530', shoe: '#1e1a18' } }));
    const civ = CH.crowd.grid(12, { origin: sp(4, -1), cols: 4, dx: 1.0, dz: 1.2, seed: 3 }).map((o, i) => Object.assign(o, { state: i % 3 ? 'cheer' : 'run' }));
    CH.crowd.pose({ people: [...ppl, ...civ] }, t); CH.commander.pose({ pos: sp(-3, 2.2), rotY: .2, pose: 'point' }, t);
    setCam([1, 2.4, 5012], [0.5, .9, 5000], 40); return { focus: V3(0, 1, 5001) }; }],
  ['titan 30m steel', 'w7Sunset', (T, t) => { use('stage'); const o = V3(0, 0, 5000); L.mood('sunset', { tgt: o, r: 30, az: -30 });
    M.titan.pose({ pos: [-12, 0, 5000], rotY: .5, pose: 'stand', crack: .3 }, t);
    M.titan.pose({ pos: [-12, 0, 5000], rotY: .5, pose: 'stand', crack: .3 }, t);
    setCam([10, 3, 5058], [-6, 15, 5000], 50); return { focus: V3(-12, 15, 5000) }; }],
  ['titan 60m buckle', 'w7Sunset', (T, t) => { use('stage'); const o = V3(0, 0, 5000); L.mood('sunset', { tgt: o, r: 50, az: -30 });
    M.titan.pose({ pos: [0, 0, 5000], rotY: .5, scale: 2, paint: 'gold', buckleL: .8, buckleR: .9, crack: 1, creak: 1 }, t);
    setCam([30, 6, 5130], [0, 25, 5000], 50); return { focus: V3(0, 25, 5000) }; }],
  ['heli+net+tank+van', 'w7Day', (T, t) => { use('stage'); L.mood('day', { tgt: V3(0, 0, 5000), r: 30, az: 15, el: 55 });
    const a = M.heli(0).pose({ pos: [-14, 22, 4998], rotY: Math.PI / 2 }, t).hook, b = M.heli(1).pose({ pos: [14, 24, 5002], rotY: -Math.PI / 2 }, t).hook;
    M.net.pose({ a: a.clone().add(V3(0, -6, 0)), b: b.clone().add(V3(0, -6, 0)), ha: a, hb: b, sag: 5, w: 14 }, t);
    M.tank.pose({ pos: [-7, 0, 5004], rotY: .6 }, t); M.van.pose({ pos: [7, 0, 5000], rotY: -.3, doors: .6 }, t); M.pod.pose({ pos: [1, 1.6, 5010], rotY: .4, tape: 1 }, t);
    setCam([0, 5, 5038], [0, 9, 5000], 55); return {}; }],
  ['downtown fight 14m', 'w7GoldenFar', (T, t) => { use('city'); dt.boardsAll('vex'); const z = [24, 0, 1.5]; const D = damage(z, 9, 120, 3); dt.debris(D.deb); dt.dust(D.dust);
    dt.cracks([{ x: 24, z: 1, s: 9, rot: .3 }, { x: 14, z: -2, s: 6, rot: 1.2 }, { x: 32, z: 3, s: 7, rot: 2 }]); dt.bridge.set({ tilt: 0 });
    L.mood('golden', { tgt: V3(...z), r: 40, az: -160, el: 14 }); L.rays({ on: true, p: [60, 40, -4], len: 70, w: 30, n: 5, a: .22, t: T });
    CH.zed.pose({ pos: z, rotY: -1.3, scale: 14 / 1.55, pose: 'stand', expr: 'neutral' }, t); L.contact(0, z, 9, 0, .5);
    CH.crowd.pose({ people: CH.crowd.grid(14, { origin: [-6, .15, 7.5], cols: 7, dx: 1.4, dz: 1.2, seed: 5 }).map((o, i) => Object.assign(o, { state: 'run', rotY: -1.57 })) }, t);
    setCam([-16, 1.7, -1.5], [20, 10, 0], 52); return { focus: V3(...z) }; }],
  ['downtown 28m + bridge', 'w7GoldenFar', (T, t) => { use('city'); dt.boardsAll('face'); const z = [158, 0, 1]; dt.debris([]); dt.dust([]); dt.cracks([{ x: 158, z: 1, s: 16, rot: .2 }]); dt.bridge.set({ tilt: .5, crack: 1 });
    L.mood('golden', { tgt: V3(110, 0, 0), r: 70, az: 170, el: 12 });
    CH.zed.pose({ pos: z, rotY: -1.57, scale: 28 / 1.55, pose: 'stand', expr: 'neutral' }, t); L.contact(0, z, 16, 0, .45);
    setCam([68, 1.7, -1.5], [130, 17, 0], 50); return { focus: V3(122, 10, 0) }; }],
  ['harbour sunset S01', 'w7SunsetFar', (T, t) => { use('harbour'); harbour.set({}); const zp = BW([62, -9, 72]), tp = BW([-18, 0, 30]);
    L.mood('sunset', { tgt: harbour.W([20, 0, 50]), r: 90, az: 72, el: 6, bg: .62, env: .85, exp: .9, bloomS: .14, sat: 1.32, tint: [1.08, .97, .9] });
    CH.zed.pose({ pos: zp, rotY: face(zp, BW([-20, 0, -30])), scale: 56 / 1.55, pose: 'stand', expr: 'determined' }, t); harbour.bodies([{ x: zp[0], z: zp[2], r: 9 }]); harbour.rings([{ x: zp[0], z: zp[2], t0: T - 3, speed: 10 }]);
    M.titan.pose({ pos: tp, rotY: face(tp, zp), scale: 2, pose: 'run', phase: T * 1.5, lean: .3 }, t);
    L.rays({ on: true, p: BW([30, 70, 160]), len: 160, w: 70, n: 6, a: .18, t: T });
    setCam(BW([8, 3.5, -105]), BW([20, 28, 50]), 50); harbour.update(T, cam); return { focus: V3(...tp) }; }],
  ['harbour docks wide', 'w7SunsetFar', (T, t) => { use('harbour'); harbour.set({}); L.mood('sunset', { tgt: V3(1460, 0, 0), r: 120, az: 40, el: 9, bg: .62, env: .85, exp: .9, bloomS: .14, sat: 1.32, tint: [1.08, .97, .9] });
    L.rays({ on: true, p: BW([60, 60, -40]), len: 120, w: 60, n: 5, a: .2, t: T });
    setCam(BW([70, 10, -160]), BW([-30, 12, 40]), 50); harbour.update(T, cam); return { focus: harbour.W([-20, 0, 20]) }; }],
  ['brock rooftop', 'w7Golden', (T, t) => { use('harbour'); harbour.set({}); const r = harbour.anchors.roof; L.mood('golden', { tgt: harbour.W(r), r: 14, az: 120, el: 16 });
    const bp = BW([r[0] - 2, r[1] + .1, r[2] + 1]), cp = BW([r[0] + 6.5, r[1] + 1.5, r[2] - 1]); CH.brock.pose({ pos: bp, rotY: face(bp, cp) - .3, pose: 'flex' }, t); L.contact(0, bp, .9);
    setCam(cp, BW([r[0] - 2.4, r[1] + 1.3, r[2] + 1.6]), 40); return { focus: V3(...bp) }; }],
  ['vex+cmdr recheck', 'w7Golden', (T, t) => { use('stage'); L.mood('golden', { tgt: STG, r: 6, az: 60 });
    CH.vex.pose({ pos: sp(-.7, 0), rotY: .3, pose: 'gloat', expr: 'smug' }, t); CH.commander.pose({ pos: sp(.9, 0), rotY: -.3, pose: 'megaphone' }, t); L.contact(0, sp(-.7, 0), .9); L.contact(1, sp(.9, 0), .9);
    setCam([0, 1.5, 5005.5], [0, 1.2, 5000], 32); return { focus: V3(0, 1.3, 5000) }; }],
  ['bedroom day0 S03', 'w7Interior', (T, t) => { use('bedroom'); bedroom.set({ clock: '07:00' }); const A = bedroom.anchors, RW = p => bedroom.W(p).toArray();
    L.mood('interior', { tgt: bedroom.W([0, 1, 0]), r: 5, keyDir: [.25, .5, 1], keyI: 4.2 }); L.lamps([{ p: RW([.3, 2.2, 1.2]), col: '#ffe6c8', I: 6, d: 8 }]);
    L.rays({ on: true, p: RW([.65, 2.3, -2.4]), dir: [-.25, -.5, -1], len: 3.2, w: 1.2, n: 4, a: .22, col: '#fff0c8', t: T }); L.dust({ on: true, c: RW([.4, .6, -1.1]), r: 1.2, n: 160, size: .012, col: '#fff0d0', a: .6, t: T });
    const zp = RW([-1.9, 0, .2]); CH.zed.pose({ pos: zp, rotY: face(zp, RW([1.6, 0, 1.9])) - .5, pose: 'stand', expr: 'happy' }, t); L.contact(0, zp, .7);
    setCam(RW([1.6, 1.25, 1.9]), RW([-1.8, 1.05, .1]), 48); return { focus: bedroom.W([-1.9, 1.2, .2]) }; }],
  ['bedroom night S05', 'w7Night', (T, t) => { use('bedroom'); bedroom.set({ night: true, lamp: true, clock: '23:59' }); const RW = p => bedroom.W(p).toArray();
    L.mood('moon', { tgt: bedroom.W([0, 1, 0]), r: 5, keyDir: [.2, .45, 1], keyI: .9, bg: 0, env: .18, hemi: .04, amb: .03, sky: .08, exp: .95 }); L.lamps([{ p: RW([.28, .95, -1.6]), col: '#ffa050', I: 2.2, d: 4 }]);
    L.rays({ on: true, p: RW([.65, 2.3, -2.4]), dir: [-.2, -.45, -1], len: 3.2, w: 1.3, n: 4, a: .16, col: '#9ab8ff', t: T });
    CH.zed.pose({ pos: RW([1.4, .55, -.3]), rotY: Math.PI, pose: 'stand', expr: 'neutral' }, t); CH.zed.root.visible = false;
    setCam(RW([-.6, 1.05, .2]), RW([.45, .65, -1.7]), 40); return { focus: bedroom.W([.45, .65, -1.7]) }; }],
  ['control room S09', 'w7Control', (T, t) => { use('control'); control.update(T); const CW = p => control.W(p).toArray();
    L.mood('control', { tgt: control.W([0, 0, 0]), r: 12 }); L.lamps(control.vatGlow.map(v => ({ p: v.p, col: v.col, I: 30, d: 12 })).concat([{ p: CW([0, 4, -7]), col: '#5ff4ff', I: 40, d: 16 }, { p: CW([0, 3, 6]), col: '#ff3ad0', I: 20, d: 10 }]));
    L.dust({ on: true, c: CW([0, 0, 0]), r: 7, n: 250, size: .03, col: '#c8a0ff', a: .5, t: T });
    control.set({ chairRot: Math.PI }); CH.vex.pose({ pos: CW([0, 0, 2.1]), rotY: Math.PI, pose: 'sit', expr: 'smug' }, t);
    setCam(CW([3.2, 2.1, 6.5]), CW([-.5, 2.4, -3]), 46); return { focus: control.W([0, 1.6, 2]) }; }],
  ['park hilltop night', 'w7DuskFar', (T, t) => { use('park'); park.set({ night: true }); const A = park.anchors, PW = p => park.W(p).toArray();
    L.mood('dusk', { tgt: park.W(A.top), r: 16, az: 125, el: 10 }); L.lamps([{ p: PW([A.lantern[0], A.lantern[1] + .15, A.lantern[2]]), col: '#ffb050', I: 4, d: 6 }]);
    CH.mom.pose({ pos: PW(A.chair), rotY: Math.PI + .3, pose: 'sit' }, t); CH.biscuit.pose({ pos: PW([A.chair[0] - .9, A.chair[1], A.chair[2] - .5]), rotY: 2.6, pose: 'sit' }, t);
    const zp = PW([40, 0, -250]); zp[1] = park.H(40, -250) - 2; CH.zed.pose({ pos: zp, rotY: .3, scale: 112 / 1.55, pose: 'stand', expr: 'happy' }, t);
    setCam(PW([-2, A.chair[1] + 1.3, 7]), PW([25, 35, -200]), 50); return { focus: park.W(A.chair) }; }],
  ['coast 112m island', 'w7GoldenFar', (T, t) => { use('coast'); const CW = p => coast.W(p).toArray(); const zp = CW([160, -.3 - 30, 40]);
    coast.set({ boat: { p: [60, -.2, -10], ry: 2.6 }, paddle: { p: [25, -.2, 12], ry: .5 }, whale: { p: [210, -1.5, -40], ry: .8, rz: .1 }, buoys: [{ p: [40, -.4, 30] }, { p: [70, -.4, -30] }] });
    L.mood('golden', { tgt: coast.W([60, 0, 0]), r: 120, az: 200, el: 14, sat: 1.25 });
    CH.zed.pose({ pos: zp, rotY: -1.9, scale: 112 / 1.55, pose: 'stand', expr: 'happy' }, t); coast.bodies([{ x: zp[0], z: zp[2], r: 26 }]); coast.rings([{ x: zp[0], z: zp[2], t0: T - 6, speed: 9 }, { x: zp[0], z: zp[2], t0: T - 14, speed: 9 }]);
    setCam(CW([20, 9, -40]), CW([140, 35, 30]), 50); coast.update(T, cam); return { focus: V3(...zp) }; }],
  ['sky day8 tease', 'w7Sky', (T, t) => { use('sky'); sky.set({ stars: 0, under: '#6a5a8a', col: '#ffc89a', shade: '#6a5a9a' }); const SW = p => sky.W(p).toArray();
    L.mood('dawn', { tgt: sky.W([0, 300, 0]), r: 200, az: 10, el: 4, sat: 1.4, tint: [1.06, .97, .95], exp: 1.0 });
    CH.zed.pose({ pos: SW([0, 0, 0]), rotY: .3, scale: 448 / 1.55, pose: 'stand', expr: 'happy' }, t);
    setCam(SW([150, 338, 360]), SW([0, 362, 0]), 46); sky.update(T, cam); return { focus: sky.W([0, 400, 0]) }; }],
];
export const SHOTS = BOOK.map(([name, fx, fn], i) => ({ start: i, name, cut: true, fx, fn }));
TL.duration = BOOK.length;
window.SHOTLIST = SHOTS.map(s => ({ start: s.start, name: s.name }));
export function neededCards() { return []; }
