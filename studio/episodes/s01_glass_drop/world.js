// Short S01 v3 — "The Glass Drop That Survives a Hammer"
// Four locations (sets.js): royal hall (+24-card crowd), Thames exterior (aerial), Royal Society lab (tests, polariscope,
// Hooke), glasshouse (molten drip). Realistic-scale Rupert drops (rupert.js) in macro inserts; card acting (charanim.js);
// camrig framing (wide lenses, eye-line, every shot moves); VFX for impacts; lookfx haze + DoF (page.html).
// EVERY time below is derived from timeline.json word times via word()/wend(): never hardcode seconds.
import * as core from '../../engine3d/core.js';
import { svgForKey, HANDS } from '../../engine3d/cast.js';
import * as CA from '../../engine3d/charanim.js';
import { makeGlassDrop } from '../../engine3d/glass.js';
import * as RD from '../../engine3d/rupert.js';
import * as P from '../../engine3d/props.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import * as TX from '../../engine3d/textures.js';
import { makeShaft } from '../../engine3d/lookfx.js';
import { buildSets, LAB, GLASS, EXT } from './sets.js';

const { THREE, scene, cam, bloom, grade, renderer, envMap, clamp, lerp, prog, ease, easeOut, easeIn, hash, V, M, add, box, cyl, sphere, card, missingCards } = core;
const PI = Math.PI, TAU = PI * 2, DEG = PI / 180;

// optional per-section grades from the grading agent (engine3d/grades.js); silently skipped if absent
let GRADES = null;
try { GRADES = await import('../../engine3d/grades.js'); } catch (e) { GRADES = null; }

// ================= timeline helpers (word-keyed) =================
export const TL = window.TL;
const segOf = (sb) => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const findW = (sb, prefix, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(prefix) && ++k === n) return w; throw new Error(`word not found: ${sb} "${prefix}" #${n}`); };
export const word = (sb, prefix, n = 1) => findW(sb, prefix, n).start;   // start time of the n-th word in scene.beat starting with prefix
export const wend = (sb, prefix, n = 1) => findW(sb, prefix, n).end;
const segStart = sb => segOf(sb).words[0].start, segEnd = sb => { const w = segOf(sb).words; return w[w.length - 1].end; };
const DUR = TL.duration;
const DISS = R.dissolveDur();          // 13 frames
const PRE = .2;                        // dissolve starts 0.2 s before the word (50 % point lands on the word)

// ================= key times =================
const K = {
  hookHammer: word('hook.a', 'hammer'), hookBreak: word('hook.a', 'break'), hookFinger: word('hook.a', 'fingertip'), hookCan: word('hook.a', 'can', 2),
  sixteen: word('arrive.a', 'sixteen'), rupert: word('arrive.a', 'rupert'), handful: word('arrive.a', 'handful'), cousin: word('arrive.a', 'cousin'), brandnew: word('arrive.a', 'brand'),
  courtiers: word('laugh.a', 'courtiers'), snicker: word('laugh.a', 'snicker'), glass: word('laugh.b', 'glass'), breaks: word('laugh.b', 'breaks'),
  king2: word('king.a', 'king'), sends: word('king.a', 'sends'), hammer2: word('king.a', 'hammer'),
  guard: word('swing.a', 'guard'), brings: word('swing.a', 'brings'), down: word('swing.a', 'down'), everything: word('swing.a', 'everything'),
  clang: word('intact.a', 'clang'), not: word('intact.a', 'not'), crack1: word('intact.a', 'crack'),
  again: word('again.a', 'again'), harder: word('again.a', 'harder'), nobody: word('again.a', 'nobody'), laughing: word('again.a', 'laughing'),
  ships: word('sci.a', 'ships'), royal: word('sci.a', 'royal'), society: word('sci.a', 'society'),
  made1: word('tests.a', 'made'), s1661: word('tests.a', 'sixteen'), hammerT: word('tests.a', 'hammer'), one1: word('tests.a', 'one', 1), one2: word('tests.a', 'one', 2), by: word('tests.a', 'by'),
  fat: word('tests.b', 'fat'), wont: word('tests.b', 'won'), why: word('tests.b', 'why'), nobodyB: word('tests.b', 'nobody'),
  yousee: word('dive.a', 'you'), made2: word('dive.a', 'made'),
  molten: word('make.a', 'molten'), dripped: word('make.a', 'dripped'), cold: word('make.a', 'cold'), water: word('make.a', 'water'),
  outside: word('inside.a', 'outside'), freezes: word('inside.a', 'freezes'), shell: word('inside.a', 'shell'), glowing: word('inside.a', 'glowing'), hot: word('inside.a', 'hot'),
  core: word('inside.b', 'core'), cools: word('inside.b', 'cools'), shrinks: word('inside.b', 'shrinks'), pulls: word('inside.b', 'pulls'), inward: word('inside.b', 'inward'),
  squeezing: word('inside.c', 'squeezing'), hard: word('inside.c', 'hard'), cracks: word('inside.c', 'cracks'), grow: word('inside.c', 'grow'),
  robert: word('inside.d', 'robert'), figured: word('inside.d', 'figured'), whole: word('inside.d', 'whole'), drop3: word('inside.d', 'drop'), loaded: word('inside.d', 'loaded'), spring: word('inside.d', 'spring'),
  but: word('tail.a', 'but'), oneW: word('tail.a', 'one'), weak: word('tail.a', 'weak'), tail: word('tail.b', 'tail'),
  snap: word('snap.a', 'snap'), thread: word('snap.a', 'thread'), fingers: word('snap.a', 'fingers'), crack2: word('snap.a', 'crack'), inside: word('snap.a', 'inside'),
  racing: word('boom.a', 'racing'), head: word('boom.a', 'head'), faster: word('boom.a', 'faster'), rifle: word('boom.a', 'rifle'), bullet: word('boom.a', 'bullet'),
  royalH: word('boom.b', 'royal'), turns: word('boom.b', 'turns'), hammerB: word('boom.b', 'hammer'), powder: word('boom.b', 'powder'), pinch: word('boom.b', 'pinch'),
};
// impacts
const HIT = {
  hook: K.hookBreak + .03,
  big: K.clang - .02,
  again: K.harder + .04,
  t1: K.hammerT + .12, t2: K.one1 + .02, t3: K.one2 + .02,
  squeeze: K.hard + .04,
};
const SNAP_T = K.snap + .12;                         // fingers close at "Snap", thread breaks a beat later
const CRACK_T = K.crack2;                             // crack front leaves the broken end
const HEAD_T = K.bullet + .12;                       // front reaches the head as "bullet" lands (crack wins the race)

// ================= world materials (textures.js) =================
const wallSet = TX.stoneWall({ base: '#8C8794', base2: '#A69C90', mortar: '#4A4450', ink: '#2A2230', seed: 11 });
const colSet = TX.stoneWall({ base: '#B5AC9E', base2: '#C8BEAE', mortar: '#6A6058', rows: 6, colsMin: 1, colsMax: 2, cracks: 4, seed: 12, size: 512 });
const floorSet = TX.marbleFloor({ colors: ['#B3A592', '#46323A'], vein: ['#8E7E72', '#2A1C20'] });
const woodSet = TX.woodPlanks({ base: '#6E4A30', base2: '#8A5E3A' });
const wallM = TX.applyTex(M('#fff'), wallSet, { normalScale: .9 });
const floorM = TX.applyTex(M('#fff'), floorSet, { normalScale: .5, envMapIntensity: .8 });
const colM = TX.applyTex(M('#fff'), colSet, { normalScale: .7 });
const woodM = TX.applyTex(M('#fff'), woodSet, { normalScale: .6 });
const ironM = M('#4A4F57', { metalness: .75, roughness: .38 });
const carpetT = core.canvasTex(128, 512, (g, w, h) => {
  g.fillStyle = '#A3202A'; g.fillRect(0, 0, w, h); g.fillStyle = '#E8B53A'; g.fillRect(8, 0, 8, h); g.fillRect(w - 16, 0, 8, h);
  for (let y = 20; y < h; y += 64) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 22, y + 22); g.lineTo(w / 2, y + 44); g.lineTo(w / 2 - 22, y + 22); g.fill(); }
}, [1, 6]);

// ================= HALL =================
const hall = new THREE.Group(); hall.name = 'hall'; scene.add(hall);
scene.background = new THREE.Color('#3a2c26');
scene.fog = new THREE.Fog('#5a4a50', 14, 46);
{
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 40), floorM), hall); floor.rotation.x = -PI / 2; TX.worldUV(floor, 2.4);
  const carpet = add(new THREE.Mesh(new THREE.PlaneGeometry(3, 24), M('#fff', { map: carpetT, roughness: 1 })), hall);
  carpet.rotation.x = -PI / 2; carpet.position.set(0, .01, 0);
  const backWall = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallM), hall); backWall.position.set(0, 6, -14); TX.worldUV(backWall, 2.6);
  const frontWall = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallM), hall); frontWall.position.set(0, 6, 15); frontWall.rotation.y = PI; TX.worldUV(frontWall, 2.6);
  const ceil = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 40), M('#4A3A30', { roughness: 1 })), hall); ceil.rotation.x = PI / 2; ceil.position.y = 11.2;
  for (const sd of [-1, 1]) {
    const sw = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 12), wallM), hall); sw.position.set(sd * 10, 6, 0); sw.rotation.y = -sd * PI / 2; TX.worldUV(sw, 2.6);
    for (let z = -10; z <= 10; z += 5) {
      box(.25, 6.1, .2, M('#5b4030'), sd * 9.9, 5.65, z + 2.5 - .95, .02, hall); box(.25, 6.1, .2, M('#5b4030'), sd * 9.9, 5.65, z + 2.5 + .95, .02, hall);
      const c = cyl(.45, .5, 9, colM, sd * 6.5, 4.5, z, 20, hall); TX.worldUV(c, 2.2);
      box(1.3, .4, 1.3, M('#C9BCA4'), sd * 6.5, .2, z, .04, hall); box(1.3, .4, 1.3, M('#C9BCA4'), sd * 6.5, 8.9, z, .04, hall);
    }
  }
  // throne + dais
  const dais = box(7, .5, 4.5, woodM, 0, .25, -12, .05, hall); TX.worldUV(dais, 1.2);
  box(2.2, .25, 2, M('#A3202A'), 0, .62, -12.2, .05, hall);
  const goldM = M('#E2B13C', { metalness: .6, roughness: .3 });
  box(2.2, 3.6, .4, goldM, 0, 2.3, -12.9, .08, hall);
  box(1.7, 2.8, .2, M('#A3202A'), 0, 2.4, -12.65, .05, hall);
  box(.35, 1.4, 1.6, goldM, -1.05, 1.2, -12.1, .05, hall); box(.35, 1.4, 1.6, goldM, 1.05, 1.2, -12.1, .05, hall);
  for (const x of [-4, 4]) { box(1.6, 4.5, .06, M('#A3202A'), x, 6.5, -13.9, .02, hall); const em = sphere(.4, M('#E8B53A', { metalness: .7, roughness: .3 }), x, 7, -13.8, hall); em.scale.z = .2; }
  for (const z of [-6, 2]) { const pl = new THREE.PointLight('#FFB45A', 16, 14, 1.6); pl.position.set(0, 7, z); hall.add(pl); }
  const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; hall.add(o); return o; };
  const L = PI / 2, Rr = -PI / 2;
  put(P.woodenBeams({ span: 20, count: 7, spacing: 4.5 }), 0, 10.6, 1);
  for (const z of [-6, 2]) put(P.chandelier({ radius: 1.3, drop: 3.1, light: false }), 0, 10.6, z);
  [-10, -5, 0, 5, 10].forEach((z, i) => {
    put(P.banner({ w: .9, h: 2.6, bottom: 'swallow', emblem: i % 2 ? 'fleur' : 'crown', color: i % 2 ? P.PAL.navy : P.PAL.red, seed: i }), -6.0, 7.8, z, L);
    put(P.banner({ w: .9, h: 2.6, bottom: 'swallow', emblem: i % 2 ? 'crown' : 'fleur', color: i % 2 ? P.PAL.red : P.PAL.navy, seed: i + 9 }), 6.0, 7.8, z, Rr);
  });
  for (const z of [-10, -5, 0]) { put(P.wallSconce({ arms: 2 }), -6.0, 2.7, z, L); put(P.wallSconce({ arms: 2 }), 6.0, 2.7, z, Rr); }
  put(P.curtains({ w: 3.0, h: 5.6, color: P.PAL.crimson, gather: .3 }), 0, 7.4, -13.95);
  put(P.leadedWindow({ w: 2.2, h: 2.2, style: 'rose', glow: 1.6 }), 0, 8.4, -14);
  put(P.steps({ count: 2, w: 4.2, rise: .25, run: .35, carpet: '#A3202A', carpetW: 2.2 }), 0, 0, -9.05);
  for (const x of [-2.2, 2.2]) put(P.wallSconce({ arms: 3 }), x, 3.4, -13.95);
  put(P.suitOfArmor({ tabard: P.PAL.red }), -5.2, 0, -12.6); put(P.suitOfArmor({ tabard: P.PAL.navy, weapon: 'sword' }), 5.2, 0, -12.6);
  for (const x of [-3.1, 3.1]) put(P.pottedPlant({ kind: 'topiary', size: .9 }), x, .5, -10.3);
  put(P.tapestry({ w: 2.6, h: 3.2, emblem: 'sun' }), -7.6, 8.4, -13.95); put(P.tapestry({ w: 2.6, h: 3.2, emblem: 'tower', color: P.PAL.crimson, field2: '#7A1820' }), 7.6, 8.4, -13.95);
  put(P.stoneArchway({ w: 1.8, h: 3.2, depth: .5 }), -7.6, 0, -14); put(P.stoneArchway({ w: 1.8, h: 3.2, depth: .5 }), 7.6, 0, -14);
  for (const x of [-7.6, 7.6]) put(P.shieldDecor({ emblem: 'drop', c1: P.PAL.blue, c2: P.PAL.red }), x, 4.7, -13.9);
  put(P.table({ w: 3, d: 1.1, items: true }), -4.4, 0, -7.2, L);
  put(P.rug({ w: 3, d: 4.5 }), -4.0, 0, -3.2);
  put(P.paintingFrame({ w: 1.1, h: 1.4 }), -9.95, 3.6, -5, L); put(P.shieldDecor({ emblem: 'fleur' }), -9.95, 3.8, 0, L);
  put(P.rug({ w: 3, d: 4.5, colors: ['#1F2F5C', '#9E1F2A', '#E3A93A', '#F0DDB0'] }), 4.0, 0, -4.6);
  put(P.table({ w: 1.6, d: .8, cloth: false, items: false, wood: '#5A3A22' }), 5.2, 0, -8.2);
  put(P.scrollPile({ count: 6 }), 5.0, .82, -8.2, .3); put(P.candleCluster({ count: 5, radius: .15, maxH: .3 }), 5.7, .82, -8.3);
  put(P.globe(), 4.3, 0, -6.6);
  put(P.paintingFrame({ subject: 'landscape', w: 1.4, h: 1.0 }), 9.95, 3.6, -5, Rr);
  for (const z of [-7.5, -2.5, 2.5]) put(P.curtains({ w: 2.0, h: 6.0 }), -9.95, 8.9, z, L);
  put(P.suitOfArmor(), -3.0, 0, 10.5); put(P.suitOfArmor(), 3.0, 0, 10.5);
  for (const x of [-3, 3]) put(P.pottedPlant({ kind: 'cypress', size: 1.3 }), x * 1.53, 0, 6.4);
  // volumetric window shafts (lookfx), right-hand windows, along the sun
  const sd = new THREE.Vector3(-14, -12, -4).normalize();
  for (let z = -10; z <= 10; z += 5) hall.add(makeShaft({ from: [9.6, 6.2, z + 2.5], dir: sd.toArray(), length: 13, w0: 1.6, w1: 3.2, color: '#FFD89A', intensity: .2, seed: z }));
}

// ================= lights =================
const hemi = new THREE.HemisphereLight('#FFE7C4', '#4A4050', .55); scene.add(hemi);
const coolFill = new THREE.DirectionalLight('#8FA0D8', .55); coolFill.position.set(-10, 6, 8); scene.add(coolFill);
const sun = new THREE.DirectionalLight('#FFD58A', 2.4);
sun.position.set(14, 12, 4); sun.target.position.set(0, 0, 0); scene.add(sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 6, .55, .6, 1.5); scene.add(keyL); scene.add(keyL.target);   // macro key light
const rimL = new THREE.PointLight('#BFD8FF', 0, 3, 2); scene.add(rimL);                                       // macro rim / glint light

// ================= SETS (lab, glasshouse, exterior, crowd) =================
export const SETS = buildSets({ THREE, scene, core, P, hall });
const { labA, glA, exA } = SETS;
// duplicates of our main cast inside the sets: hide (scholar extra in the lab, the trough glassblower)
if (labA.extras && labA.extras[2]) labA.extras[2].visible = false;
if (glA.workers && glA.workers[0]) glA.workers[0].visible = false;
// water must be see-through for the quench
if (glA.water) { const wm = glA.water.material; wm.transparent = true; wm.opacity = .55; wm.depthWrite = false; wm.color.set('#5C9BE0'); }
VFX.init(scene, cam);

// ================= contact shadows (soft ellipse decals) =================
const blobTex = core.canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.45, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, color: '#1A1018', opacity: .55, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
function makeBlob() { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blobMat); m.rotation.x = -PI / 2; m.userData.outline = false; m.userData.noOutline = true; m.renderOrder = 1; m.castShadow = m.receiveShadow = false; return m; }
for (const c of SETS.cards) { const b = makeBlob(); const h = c.geometry.parameters.height; b.scale.set(h * .42, h * .2, 1); b.position.y = .006 - c.position.y + (c.userData.base ? c.userData.base.y : 0); c.add(b); }

// ================= MAIN CAST =================
const C = {};
function mk(name, role, h) { const c = card(h); c.hgt = h; c.role = role; c.name = name; c.blob = makeBlob(); scene.add(c.blob); c.ground = 0; C[name] = c; return c; }
mk('prince', 'prince', 1.66); mk('king', 'king', 1.9); mk('guard', 'guard', 1.78); mk('court', 'court1', 1.7);
mk('sci', 'sci', 1.7); mk('fellow', 'court3', 1.68); mk('blower', 'sci2', 1.68);
export function neededCards() { return [...missingCards].map(k => [k, svgForKey(k)]); }

// spots (world)
const HALL = {
  king: V(0, .5, -11.7), rupert: V(.75, 0, -6.3), anvil: V(-.55, 0, -5.1), court: V(-2.35, 0, -4.0), hookRupert: V(.55, 0, -7.7),
};
const T0 = V(LAB[0] + .25, 0, 1.55);      // lab test table (front of the main bench)
const TABLE_TOP = .82, CARD_Z = T0.z - .2;   // scholars stand behind the table: card plane inside its back half

// ================= props =================
// --- hall anvil (iron block on the carpet) with the hero drop
const anvil = P.anvil({ stump: false }); anvil.position.copy(HALL.anvil); hall.add(anvil);
const ANVIL_TOP = .437;
const RDR = .009;   // real bulb radius (1.8 cm bulb, ~10 cm drop)
const mkDrop = (ground, o = {}) => RD.makeRupertDrop(THREE, RDR, { envMap, ground, contactLight: [14, 12, 4], seed: 7, ...o }, makeGlassDrop);
const dropHall = mkDrop('#5A5F68'); dropHall.position.set(HALL.anvil.x - .2, ANVIL_TOP + RDR * .98, HALL.anvil.z + .02); dropHall.rotation.set(0, -.25, -.08); scene.add(dropHall);
const bulbTopHall = () => dropHall.localToWorld(V(0, RDR * 1.0, 0));

// --- hammers (handle along +X from the grip; head long axis along Y; striking face at -Y)
function makeHammer({ L = .82, hl = .24, hw = .1, r = .022, wood = '#7A4E2D', head = '#4E535C' } = {}) {
  const g = new THREE.Group();
  const h = cyl(r * .85, r, L + .12, M(wood, { roughness: .8 }), 0, 0, 0, 10, g); h.rotation.z = -PI / 2; h.position.x = (L + .12) / 2 - .1;
  box(hw * .8, hl, hw, M(head, { metalness: .85, roughness: .32 }), L, 0, 0, .012, g);
  box(hw * .9, hl * .1, hw * 1.08, M('#2E3138', { metalness: .9, roughness: .3 }), L, -hl / 2 + hl * .05, 0, .006, g);
  g.userData.contact = V(L, -hl / 2, 0); g.userData.L = L; g.userData.hl = hl; g.visible = false;
  return g;
}
const bigHammer = makeHammer(); C.guard.add(bigHammer);
const smallHammer = makeHammer({ L: .4, hl: .12, hw: .05, r: .011, wood: '#8A5A33' }); C.sci.add(smallHammer);   // r2: was .27 m (read as a toy)

// --- 3D "mitt" hands for macro inserts (same design language as the cards: white mitt, ink stick arm)
const skinM = M('#FFFFFF', { roughness: .55 }), inkM = new THREE.MeshBasicMaterial({ color: '#1B1B1B' });
function makeMitt() {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.SphereGeometry(.026, 24, 16), skinM); palm.scale.set(1, .86, .8); g.add(palm);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.0098, .0098, .8, 10), inkM); arm.rotation.z = PI / 2; arm.position.x = -.42; g.add(arm);
  const mkF = (len) => { const f = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(.0092, len, 6, 12), skinM); m.rotation.z = -PI / 2; m.position.x = len / 2 + .0092; f.add(m); return f; };
  const idx = mkF(.026); idx.position.set(.016, .008, 0); g.add(idx);
  const th = mkF(.018); th.position.set(.016, -.012, .005); g.add(th);
  g.idx = idx; g.th = th;
  g.setPinch = (k, open = .55) => { idx.rotation.z = lerp(open, -.18, k); th.rotation.z = lerp(-open * .9, .3, k); };   // k=1: tips touch at ~(.058,0)
  g.setPoint = () => { idx.rotation.z = 0; th.rotation.z = 1.1; };
  g.pinchLocal = V(.058, -.001, .003);
  // ink outline hull (cards have ink lines; the 3D mitts get a BackSide black shell)
  const hullM = new THREE.MeshBasicMaterial({ color: '#1B1B1B', side: THREE.BackSide });
  for (const m of [palm, idx.children[0], th.children[0]]) { const h = new THREE.Mesh(m.geometry, hullM); h.scale.setScalar(1.2); h.userData.outline = false; m.add(h); }
  g.visible = false; scene.add(g); return g;
}
const mittL = makeMitt(), mittR = makeMitt();

// --- static glass drops (cheap: glass only) for palms, trays and the box
const dropGeoStatic = RD.rupertGeometry(THREE, RDR);
const staticDrop = (ground = '#7A4E2D') => makeGlassDrop(THREE, RDR, { envMap, ground, contact: false, geometry: dropGeoStatic });
// Rupert's palm (hook) + his handful (arrival)
const palmDrop = staticDrop('#F2F2F2'); C.prince.add(palmDrop); palmDrop.visible = false;
const handful = new THREE.Group(); C.prince.add(handful); handful.visible = false; handful.scale.setScalar(1.8);
[[-.014, .0, .0, .4], [.012, .004, .006, -.5], [-.004, .008, -.008, 1.9], [.016, .01, -.004, 2.6]].forEach(([x, y, z, ry]) => { const d = staticDrop('#F2F2F2'); d.position.set(x, y, z); d.rotation.set(.15, ry, .1); handful.add(d); });

// ================= LAB props (local coords of SETS.lab, origin LAB) =================
const lab = SETS.lab, LX = (p) => V(p.x - LAB[0], p.y - LAB[1], p.z - LAB[2]);
const T0L = LX(T0);
const testTable = P.table({ w: 1.5, d: .75, cloth: false, items: false, wood: '#6B4226' }); testTable.position.copy(T0L); lab.add(testTable);
const BLOCK = V(T0.x + .16, TABLE_TOP, CARD_Z + .02);           // iron test block (world), top at +.05
{ const b = box(.17, .05, .12, ironM, 0, 0, 0, .008, lab); b.position.copy(LX(BLOCK)).add(V(0, .025, 0)); }
const BLOCK_TOP = TABLE_TOP + .05;
const dropLab = mkDrop('#4E535C'); dropLab.position.set(BLOCK.x - .03, BLOCK_TOP + RDR * .98, BLOCK.z); dropLab.rotation.set(0, -.55, -.07); scene.add(dropLab);
const bulbTopLab = () => dropLab.localToWorld(V(0, RDR, 0));
// row of tested drops on a velvet strip (grows during "more made")
const ROWN = 6, row = [];
{ const v = box(.62, .012, .08, M('#A3202A', { roughness: 1 }), 0, 0, 0, .004, lab); v.position.copy(LX(V(T0.x - .2, TABLE_TOP + .006, T0.z + .27)));
  for (let i = 0; i < ROWN; i++) { const d = staticDrop('#A3202A'); d.position.copy(LX(V(T0.x - .47 + i * .1, TABLE_TOP + .012 + RDR, T0.z + .27))); d.rotation.y = .3 + (i % 2) * .4; lab.add(d); row.push(d); } }
// royal box with seal, hinged lid, drops on velvet
const sealT = core.canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#9E1B22'; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill(); g.strokeStyle = '#5E0E12'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#E8B53A'; g.beginPath(); g.moveTo(34, 80); g.lineTo(30, 44); g.lineTo(46, 60); g.lineTo(64, 36); g.lineTo(82, 60); g.lineTo(98, 44); g.lineTo(94, 80); g.closePath(); g.fill(); g.fillRect(34, 82, 60, 10); });
const royalBox = new THREE.Group(); royalBox.position.copy(LX(V(T0.x - .02, TABLE_TOP, T0.z + .16))); royalBox.rotation.y = .15; lab.add(royalBox);
const rbW = .34, rbH = .11, rbD = .22, boxWood = M('#8A5A33', { roughness: .8 });
box(rbW, .012, rbD, boxWood, 0, .006, 0, .003, royalBox);
for (const s of [-1, 1]) { box(rbW, rbH, .012, boxWood, 0, rbH / 2, s * (rbD / 2 - .006), .003, royalBox); box(.012, rbH, rbD, boxWood, s * (rbW / 2 - .006), rbH / 2, 0, .003, royalBox); }
box(rbW - .03, .02, rbD - .03, M('#2B2B6C', { roughness: 1 }), 0, .03, 0, .004, royalBox);
for (let i = 0; i < 3; i++) { const d = staticDrop('#2B2B6C'); d.position.set(-.08 + i * .07, .04 + RDR, -.03 + (i % 2) * .05); d.rotation.y = .4 + i; royalBox.add(d); }
const lidPivot = new THREE.Group(); lidPivot.position.set(0, rbH, -rbD / 2); royalBox.add(lidPivot);
box(rbW + .01, .018, rbD + .01, boxWood, 0, .009, rbD / 2, .004, lidPivot);
{ const s = new THREE.Mesh(new THREE.CircleGeometry(.032, 24), new THREE.MeshStandardMaterial({ map: sealT, roughness: .5 })); s.position.set(0, rbH * .55, rbD / 2 + .002); royalBox.add(s); }
// ledger "1661" + quill + inkpot + candle
const ledgerT = core.canvasTex(512, 360, (g, w, h) => {
  g.fillStyle = '#EFE3C4'; g.fillRect(0, 0, w, h); g.fillStyle = '#E2D3AE'; g.fillRect(w / 2 - 3, 0, 6, h);
  g.fillStyle = '#2A1E14'; g.font = 'italic 700 64px Georgia, serif'; g.fillText('Anno', 40, 92); g.font = 'italic 800 96px Georgia, serif'; g.fillText('1661', 40, 190);
  g.strokeStyle = 'rgba(42,30,20,.6)'; g.lineWidth = 3; for (let y = 230; y < h - 20; y += 30) { g.beginPath(); g.moveTo(40, y); g.lineTo(220 - (y % 60), y); g.stroke(); }
  g.font = 'italic 600 34px Georgia, serif'; for (let i = 0; i < 8; i++) g.fillText(`${['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii'][i]}.  whole`, 290, 60 + i * 38);
});
const LEDGER = V(T0.x + .5, TABLE_TOP + .014, T0.z + .1);
{ const lg = new THREE.Group(); lg.position.copy(LX(LEDGER)); lg.rotation.y = -.35; lab.add(lg);
  box(.4, .022, .28, M('#6E1E1C'), 0, -.006, 0, .004, lg);
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(.38, .26), new THREE.MeshStandardMaterial({ map: ledgerT, roughness: .9 })); pg.rotation.x = -PI / 2; pg.position.y = .007; lg.add(pg);
  const ink = cyl(.025, .03, .05, M('#1E1E28', { roughness: .2 }), .26, .02, -.06, 16, lg);
  const q = new THREE.Mesh(new THREE.ConeGeometry(.012, .26, 8), M('#F4F1EA', { roughness: .8 })); q.position.set(.25, .12, -.06); q.rotation.z = -.35; lg.add(q);
  }
// polariscope (crossed polarisers on a brass stand): photoelastic view of a drop, in the lab
const POL = V(LAB[0] - 2.05, 1.5, 1.25);
const polar = new THREE.Group(); polar.position.copy(LX(POL)); lab.add(polar);
const brass = M('#C9A24A', { metalness: .8, roughness: .3 });
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(.31, .03, 14, 64), brass); polar.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(.31, .02, 10, 64), brass); ring2.position.z = -.09; polar.add(ring2);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.325, .325, .09, 48, 1, true), M('#3A2A1A', { side: THREE.DoubleSide })); tube.rotation.x = PI / 2; tube.position.z = -.045; polar.add(tube);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.31, 48), new THREE.MeshBasicMaterial({ color: '#05080D' })); disc.position.z = -.088; polar.add(disc);
  cyl(.03, .035, 1.05, brass, 0, -.31 - .52, -.045, 12, polar);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; const l = cyl(.015, .015, .5, M('#5A3A22'), Math.cos(a) * .15, -1.32, -.045 + Math.sin(a) * .15, 6, polar); l.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35); }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.2, .04, .12), brass); plate.position.set(0, -.36, -.045); polar.add(plate);
}
const stress = RD.makeStressDrop(THREE, 2); stress.scale.setScalar(.0188); stress.rotation.z = PI / 2; stress.position.set(0, -.2, -.05); polar.add(stress);
const SR = 2;   // stress drop local units
// compression arrows (point inward at the skin) + spring glyph, in stress-drop local coords (tail along +X)
const arrowM = new THREE.MeshBasicMaterial({ color: '#FF6A55', toneMapped: false }), arrows = [];
{ const spots = []; for (let i = 0; i < 9; i++) { const a = (40 + i * 35) * DEG; spots.push([Math.cos(a) * SR, Math.sin(a) * SR, a]); }
  for (const x of [3.4, 6.2, 9.4]) for (const s of [-1, 1]) spots.push([x, s * SR * (x < 4 ? .55 : x < 7 ? .32 : .2), s * PI / 2]);
  for (const [x, y, a] of spots) { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.1, 8), arrowM); sh.position.y = 1.0; g.add(sh);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.32, .55, 12), arrowM); tip.rotation.x = PI; tip.position.y = .3; g.add(tip);
    g.position.set(x, y, .5); g.rotation.z = a - PI / 2; g.userData.base = [x, y, a]; g.userData.outline = false; stress.add(g); arrows.push(g); } }
const springCurve = new (class extends THREE.Curve { getPoint(t) { const a = t * TAU * 6; return new THREE.Vector3(-1.25 + t * 2.5, Math.cos(a) * .62, Math.sin(a) * .62); } })();
const spring = new THREE.Mesh(new THREE.TubeGeometry(springCurve, 240, .085, 8), new THREE.MeshStandardMaterial({ color: '#FFE08A', emissive: '#FF8A20', emissiveIntensity: 1.1, metalness: .5, roughness: .3 }));
spring.position.z = .2; stress.add(spring);
// red pulse ring for "the tail" (on the lab drop's tail tip)
const tailRing = new THREE.Mesh(new THREE.TorusGeometry(.007, .0012, 8, 40), new THREE.MeshBasicMaterial({ color: '#FF3B30', toneMapped: false, transparent: true })); tailRing.userData.outline = false; scene.add(tailRing);
// "You see" glow (bulb heating up into the furnace match)
const glowSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#FF9A3A', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(glowSpr);

// ================= GLASSHOUSE: molten drip into the trough =================
const DRIP_FALL = .32, DRIP_ROD = .95;
const drip = RD.makeMoltenDrip(THREE, { r: RDR, fall: DRIP_FALL, rodLen: DRIP_ROD, rodTilt: 1.62 });
SETS.glass.add(drip);
const TROUGH_W = (() => { glA.trough.updateMatrixWorld(true); return glA.trough.localToWorld(V(.3, .86, -.02)); })();
const DRIP_W = TROUGH_W.clone().add(V(0, DRIP_FALL, 0));
drip.position.copy(DRIP_W).sub(V(...GLASS));
const T_DRIP0 = K.water - drip.tWater;          // drip clock: hits the water exactly on "water"
// glassmaker holds the far rod end (card plane = drip plane)
const ROD_END = DRIP_W.clone().add(V(-Math.sin(1.62) * DRIP_ROD, Math.cos(1.62) * DRIP_ROD, 0));
const steamFX = VFX.steamPuffs(K.water + .05, K.shell, TROUGH_W.clone().add(V(0, .03, 0)), { mode: 'wisp', width: .12, size: .1, period: .22, life: .8, group: 'drip' });
const splashFX = VFX.splash(K.water, TROUGH_W.clone(), { scale: .28, drops: 26, group: 'drip' });

// ================= SNAP / RACE (hall, "your" hands) =================
const SNAP_P = V(.35, 1.22, -5.2);                                    // bulb centre (world)
const dropFull = mkDrop('#6A4A40', { bend: 0, curl: 0, seed: 9 }); dropFull.position.copy(SNAP_P); dropFull.rotation.z = PI / 2; scene.add(dropFull);   // vertical: tail UP (portrait frame)
const BROKEN_TAIL = 6.0;
const dropBroken = mkDrop('#6A4A40', { bend: 0, curl: 0, tail: BROKEN_TAIL, tip: .1, seed: 11, crackDur: .3 }); dropBroken.position.copy(SNAP_P); dropBroken.rotation.z = PI / 2; scene.add(dropBroken);
const BREAK_X = RDR * 1.1 + BROKEN_TAIL * RDR * .985;                    // break point along the tail (world +Y: drop stands vertical)
const BRK = SNAP_P.clone().add(V(0, BREAK_X, 0));
const tailPiece = new THREE.Mesh(new THREE.CylinderGeometry(RDR * .028, RDR * .11, (9 - BROKEN_TAIL) * RDR, 8), dropFull.glass ? dropFull.glass.material : M('#fff'));
tailPiece.userData.outline = false; scene.add(tailPiece);
const bullet = new THREE.Group(); scene.add(bullet);
{ const cu = M('#C07A3A', { metalness: 1, roughness: .25 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.0039, .0039, .016, 20), cu); b.rotation.z = PI / 2; b.position.x = .008; bullet.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(.0039, .015, 20), cu); n.rotation.z = PI / 2; n.position.x = -.0075; bullet.add(n);
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(.11, .007), new THREE.MeshBasicMaterial({ map: core.canvasTex(256, 16, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  tr.position.x = .07; tr.userData.outline = false; bullet.add(tr); }

// ================= rig + guard math =================
const GY = .2;                                   // fixed yaw of the guard card in every strike shot
const AY = 0;                                    // fixed yaw of the lab scholar card (hammer tests)
// contact point of a parented hammer in card-local coords for a pose + angle
function contactLocal(hm, pose, H, a) { const [hx, hy] = CA.handLocal(pose, 'r', H, .5, .03); const L = hm.userData.L, hl = hm.userData.hl; return V(hx + L * Math.cos(a) + hl / 2 * Math.sin(a), hy + L * Math.sin(a) - hl / 2 * Math.cos(a), .03); }
function solveAngle(hm, pose, H, yTarget) { let lo = -1.2, hi = .9; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (contactLocal(hm, pose, H, m).y > yTarget) hi = m; else lo = m; } return (lo + hi) / 2; }
function solveCardPos(hm, pose, H, yaw, a, target) { const c = contactLocal(hm, pose, H, a); const x = c.x * Math.cos(yaw) + c.z * Math.sin(yaw), z = -c.x * Math.sin(yaw) + c.z * Math.cos(yaw); return V(target.x - x, 0, target.z - z); }
dropHall.updateMatrixWorld(true); dropLab.updateMatrixWorld(true);
const HIT_HALL = bulbTopHall(), HIT_LAB = bulbTopLab().add(V(-.004, 0, 0));
const A_BIG = solveAngle(bigHammer, 'swing_down', C.guard.hgt, HIT_HALL.y);
const GUARD_POS = solveCardPos(bigHammer, 'swing_down', C.guard.hgt, GY, A_BIG, HIT_HALL);
const A_SMALL = solveAngle(smallHammer, 'pinch', C.sci.hgt, HIT_LAB.y);
const SCI_POS = solveCardPos(smallHammer, 'pinch', C.sci.hgt, AY, A_SMALL, HIT_LAB);
// hammer animation: { pose, angle, k } for a swing that lands at tHit; `ready` = when the raise starts
function swingState(t, tHit, { wind = .2, up = 1.75, aHit = A_BIG, ready = -1e9, rest = null, poseUp = 'swing_up', poseDown = 'swing_down', bounce = .42 } = {}) {
  if (t < ready) return { pose: 'carry', angle: 2.1, phase: 'carry' };
  if (t < tHit - wind) { const k = ease(clamp((t - ready) / .3)); return { pose: poseUp, angle: lerp(2.3, up, k) + .05 * Math.sin(t * 7), phase: 'up' }; }
  if (t < tHit) { const k = easeIn(clamp((t - (tHit - wind)) / wind)); return { pose: k < .45 ? poseUp : poseDown, angle: lerp(up, aHit, k), phase: 'swing', k }; }
  const d = t - tHit;
  let a = aHit + bounce * Math.abs(Math.sin(Math.min(d, .5) * PI / .25)) * Math.exp(-d * 6);   // two rebounds off the glass
  if (rest != null && d > .28) a = lerp(a, rest, ease(clamp((d - .28) / .35)));
  return { pose: poseDown, angle: a, phase: 'after' };
}
function placeHammer(hm, cardObj, st) { const [hx, hy] = CA.handLocal(st.pose, 'r', cardObj.hgt, .5, .03); hm.position.set(hx, hy, .035); hm.rotation.set(0, 0, st.angle); hm.visible = true; }

// ================= state =================
const crowd = SETS.crowd;
crowd.userData.schedule = [[0, 'idle'], [K.snicker, 'laugh'], [K.sends, 'idle'], [HIT.big + .06, 'shocked']];
const BASE = { exposure: 1.0 };
const LOOK = {   // per-location grade (display-referred) — tuned with numpy on stills
  hall: { exposure: 1.05, contrast: 1.12, sat: 1.05, gain: 1.02, gamma: .96, lift: .07, vignette: .14, tint: [1.0, .99, .97] },
  lab: { exposure: 1.1, contrast: 1.1, sat: 1.0, gain: 1.02, gamma: .95, lift: .07, vignette: .14, tint: [1.0, .99, .96] },
  glass: { exposure: 1.15, contrast: 1.1, sat: .95, gain: 1.04, gamma: .92, lift: .08, vignette: .12, tint: [1.0, .98, .97] },
  ext: { exposure: 1.0, contrast: 1.08, sat: .95, gain: 1.0, gamma: 1.0, lift: .05, vignette: .1, tint: [1.0, .99, 1.0] },
  polar: { exposure: 1.1, contrast: 1.08, sat: 1.05, gain: 1.03, gamma: .95, lift: .07, vignette: .12, tint: [1.0, 1.0, 1.0] },
};
let curLook = 'hall';
// grades.js section presets, with section bounds keyed to word cues (not seconds)
const SECTIONS = [['hook', 0, K.sixteen - PRE], ['conflict', K.sixteen - PRE, K.yousee - PRE], ['explain', K.yousee - PRE, K.but - PRE], ['payoff', K.but - PRE, 1e9]];
// per-location trims on top of the section grade (measured with numpy on stills): e = exposure x, s = sat x, t = tint x
const LOCX = {
  hall: { e: 1.14, s: .95, t: [.98, 1, 1.02] }, 'payoff.hall': { e: 1.06, s: .8, t: [.94, 1, 1.07] },
  lab: { e: 1.0, s: 1, t: [1, 1, 1] }, 'explain.lab': { e: .86, s: 1, t: [.98, 1, 1.02] },
  glass: { e: .9, s: .9, t: [.93, 1, 1.07] }, ext: { e: .85, s: 1, t: [1.1, 1, .88] }, polar: { e: 1.0, s: 1, t: [1, 1, 1] },
};
let curT = 0;
function setLook(name) {
  curLook = name; let L = LOOK[name];
  if (GRADES && GRADES.gradeAt) {
    const G = GRADES.gradeAt(curT, SECTIONS, .01), sec = (SECTIONS.find(([, a, b]) => curT >= a && curT < b) || SECTIONS[0])[0];
    const X = LOCX[sec + '.' + name] || LOCX[name] || { e: 1, s: 1, t: [1, 1, 1] };
    L = { ...G, exposure: G.exposure * X.e, sat: G.sat * X.s * 1.1, tint: G.tint.map((v, i) => v * X.t[i]) };
  }
  BASE.exposure = L.exposure; renderer.toneMappingExposure = L.exposure;
  const u = grade.uniforms; u.contrast.value = L.contrast; u.sat.value = L.sat; u.gain.value = L.gain; u.gamma.value = L.gamma; u.lift.value = L.lift; u.vignette.value = L.vignette; u.tint.value.set(...L.tint);
}
function use(set) { SETS.use(set); setLook(set === 'void' ? 'polar' : set); }
const allProps = [bigHammer, smallHammer, mittL, mittR, palmDrop, handful, tailRing, glowSpr, dropFull, dropBroken, tailPiece, bullet];
const lateProps = [];   // props created further down (payoff), hidden in reset()
function reset(t) {
  curT = t; use('hall'); crowd.setMode(null);
  P.updateProps(hall, t); SETS.update(t);
  if (labA.extras && labA.extras[2]) labA.extras[2].visible = false;
  if (glA.workers && glA.workers[0]) glA.workers[0].visible = false;
  for (const k in C) { const c = C[k]; c.visible = false; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.ground = 0; c.fixedYaw = null; }
  mittL.scale.setScalar(1); mittR.scale.setScalar(1);
  for (const o of allProps) o.visible = false; for (const o of lateProps) o.visible = false;
  dropHall.visible = true; dropHall.explode(-1); dropLab.visible = true; dropLab.explode(-1);
  dropFull.explode(-1); dropBroken.explode(-1);
  row.forEach(d => d.visible = true); lidPivot.rotation.x = 0; royalBox.visible = false;
  stress.visible = true; stress.set({ heat: 0, stress: 1, crack: 0, opacity: 1 }); arrows.forEach(a => a.visible = false); spring.visible = false;
  drip.update(0); drip.visible = false;
  keyL.intensity = 0; rimL.intensity = 0; bloom.strength = .22; bloom.threshold = .9; bloom.radius = .4;
  coolFill.intensity = .55;
}
const act = (k, t, spec) => { C[k].visible = true; return CA.act(C[k], t, { role: C[k].role, ...spec }); };
const place = (k, p, ground = null) => { const c = C[k]; c.visible = true; c.position.copy(p); c.ground = ground ?? p.y; };
// after camera: billboard (or fixed yaw) + contact blobs + crowd facing + vfx
function post(t, group, { faceCrowd = true } = {}) {
  cam.updateMatrixWorld();
  for (const k in C) {
    const c = C[k];
    if (!c.visible) { c.blob.visible = false; continue; }
    c.rotation.y = c.fixedYaw != null ? c.fixedYaw : Math.atan2(cam.position.x - c.position.x, cam.position.z - c.position.z);
    const air = Math.max(0, c.position.y - c.ground), s = c.hgt * (1 - Math.min(.5, air * 2.5));
    c.blob.visible = true; c.blob.position.set(c.position.x, c.ground + .006, c.position.z); c.blob.scale.set(s * .44, s * .2, 1); c.blob.rotation.set(-PI / 2, 0, c.rotation.y);
  }
  if (faceCrowd && hall.visible) crowd.face(cam.position);
  VFX.update(t, group);
}
function runCam(rig, T, ...layers) { R.run(cam, rig, T, R.handheld(T + 3.1), ...layers); }
const fc = (p, h, o) => R.frameChar({ pos: p, height: h }, o);
const stVec = s => V(s.pos[0], s.pos[1], s.pos[2]);
const shots = [];
function shot(start, fn, o = {}) { shots.push({ start, fn, cut: !!o.cut, fx: o.fx || 'interiorWarm', name: o.name || '' }); }
const flashExp = (t, hits, peak = .3) => { let f = 0; for (const h of hits) f = Math.max(f, R.flash(t, h, { peak })); renderer.toneMappingExposure = BASE.exposure * (1 + 2 * f); };

// ================= macro key light helper =================
function keyOn(p, { from = V(.5, .9, .6), k = 6, rim = 0 } = {}) {
  keyL.intensity = k; keyL.position.copy(p).add(from); keyL.target.position.copy(p); keyL.target.updateMatrixWorld();
  if (rim) { rimL.intensity = rim; rimL.position.copy(p).add(V(-.25, .2, -.35)); }
}
const headOf = (k, p) => V(p.x, p.y + C[k].hgt * .82, p.z);

// ================= VFX (absolute word-keyed times; group = shot) =================
// hook hit
VFX.impactBurst(HIT.hook, HIT_HALL.clone(), { scale: .32, sparks: 0, puffs: 6, flash: true, group: 'hook' });
VFX.emphasis(HIT.hook, HIT_HALL.clone().add(V(0, .12, 0)), 'shock', { size: .5, dur: .4, group: 'hook' });
VFX.speedLines(HIT.hook - .14, HIT.hook + .06, { mode: 'radial', center: [.5, .55], strength: .7, group: 'hook' });
// king glint on "brand-new"
const crownP = V(HALL.king.x, HALL.king.y + 1.9 * .97, HALL.king.z + .05);
VFX.impactBurst(K.brandnew + .05, crownP, { scale: .2, sparks: 8, sparkColor: '#FFF2B0', sparkSpeed: 1.5, puffs: 0, flash: true, group: 'king' });
// guard steam / sweat / big hit
VFX.steamPuffs(K.brings, K.down + .3, headOf('guard', GUARD_POS).add(V(0, .3, .05)), { group: 'enter' });
VFX.steamPuffs(K.down - .3, HIT.big, headOf('guard', GUARD_POS).add(V(0, .3, .05)), { group: 'strike' });
VFX.emphasis(K.everything, headOf('guard', GUARD_POS).add(V(.3, .12, .1)), 'sweat', { size: .28, dur: .9, group: 'strike' });
VFX.speedLines(HIT.big - .2, HIT.big + .08, { mode: 'radial', center: [.5, .5], strength: .9, group: 'strike' });
VFX.impactBurst(HIT.big, HIT_HALL.clone(), { scale: .5, sparks: 0, puffs: 8, flash: true, group: 'strike' });
VFX.emphasis(HIT.big, HIT_HALL.clone().add(V(0, .2, 0)), 'shock', { size: .9, dur: .5, group: 'strike' });
VFX.screenFlash(HIT.big, { peak: .35, hold: .05, dur: .15, group: 'strike' });
// intact glint + second hit
VFX.impactBurst(K.crack1 - .05, HIT_HALL.clone().add(V(.004, .002, .006)), { scale: .05, sparks: 0, puffs: 0, flash: true, flashColor: '#FFFFFF', group: 'again' });
VFX.impactBurst(HIT.again, HIT_HALL.clone(), { scale: .3, sparks: 0, puffs: 6, flash: true, group: 'again' });
VFX.emphasis(HIT.again, HIT_HALL.clone().add(V(0, .1, 0)), 'shock', { size: .45, dur: .4, group: 'again' });
// court shock
VFX.emphasis(K.nobody + .03, headOf('court', HALL.court).add(V(0, .25, 0)), 'shock', { size: .9, dur: .5, group: 'nobody' });
VFX.emphasis(K.nobody + .25, headOf('king', HALL.king).add(V(.35, .2, 0)), 'sweat', { size: .3, dur: .9, group: 'nobody' });
// lab
VFX.emphasis(K.society + .05, V(T0.x - .2, 1.85, CARD_Z), 'exclaim', { size: .32, dur: .6, group: 'box' });
for (const h of [HIT.t1, HIT.t2, HIT.t3]) VFX.impactBurst(h, HIT_LAB.clone(), { scale: .1, sparks: 0, puffs: 3, flash: true, group: 'tests' });
VFX.emphasis(K.why + .02, V(T0.x, 2.0, CARD_Z), 'question', { size: .35, dur: .9, group: 'puzzle' });
VFX.impactBurst(HIT.squeeze, HIT_LAB.clone(), { scale: .08, sparks: 0, puffs: 3, flash: true, group: 'squeeze' });
VFX.emphasis(HIT.squeeze, HIT_LAB.clone().add(V(0, .03, 0)), 'shock', { size: .12, dur: .4, group: 'squeeze' });
VFX.emphasis(K.figured, V(POL.x - .62, 2.05, POL.z + .1), 'exclaim', { size: .3, dur: .6, group: 'hooke' });
// race / burst / end
const powderBoxG = new THREE.Box3(V(GUARD_POS.x - 1.2, .4, GUARD_POS.z - .4), V(GUARD_POS.x + 1.6, 2.4, GUARD_POS.z + 2.2));
VFX.ambient('snow', powderBoxG, { n: 220, color: '#F6FBFF', w: .006, v: V(.06, -.06, 0), vr: .05, twinkle: .7, group: 'guardEnd' });
const powderBoxK = new THREE.Box3(V(HALL.king.x - 1.2, .8, HALL.king.z + .2), V(HALL.king.x + 1.2, 2.8, HALL.king.z + 2.2));
VFX.ambient('snow', powderBoxK, { n: 200, color: '#F6FBFF', w: .006, v: V(.05, -.06, 0), vr: .05, twinkle: .7, group: 'kingEnd' });
VFX.emphasis(K.pinch + .03, headOf('king', HALL.king).add(V(0, .3, 0)), 'shock', { size: 1.1, dur: .5, group: 'kingEnd' });

// ======================================================================================
// SHOTS (25). start = word time (cut) or word - PRE (dissolve, 13-frame smootherstep).
// ======================================================================================

// 1) HOOK: Rupert presents the drop on his palm to the King (character + object + action on frame 1), push to the palm.
{
  const pR = HALL.hookRupert, H = C.prince.hgt;
  const A = fc(pR, H, { size: 'ms', yaw: .5, x: .6 });
  const yawA = Math.atan2(A.pos[0] - pR.x, A.pos[2] - pR.z);
  const [hx, hy] = CA.handLocal('hold_out', 'r', H);
  const palmW = V(pR.x + hx * Math.cos(yawA) + .04 * Math.sin(yawA), hy + .035, pR.z - hx * Math.sin(yawA) + .04 * Math.cos(yawA));
  const B = R.frameAt(palmW, { size: .13, frac: .8, fov: 60, yaw: yawA - .1, dy: .07, screen: [.5, .5] });
  const rig = R.flyTo(A, B, { dur: K.hookHammer - .1, ease: R.ease.inOutSine, drift: .05 });
  shot(0, (T, t) => {
    reset(t);
    place('prince', pR); C.prince.fixedYaw = yawA; act('prince', t, { expr: 'smug', pose: 'hold_out', blinkMode: 'lite' });
    palmDrop.visible = true; palmDrop.scale.setScalar(2.2); palmDrop.position.set(hx - .01, hy + .036 + .012, .05); palmDrop.rotation.set(0, .25, 1.35);   // cartoon-scaled, tail up
    place('king', HALL.king); act('king', t, { expr: 'neutral', pose: 'idle', gaze: 'D', lean: { deg: 5, t0: .5, dur: .6 }, blinkMode: 'lite' });
    runCam(rig, T); post(t, 'hook0');
    keyOn(palmW, { k: 4, rim: 2 });
    return { focus: palmW };
  }, { cut: true, name: 'hook' });
}
// 2) HOOK HIT: guard brings the hammer down on the drop (iron block) ON "break"; bounce; fly into the macro; a fingertip hovers on "fingertip".
{
  const t0 = K.hookHammer, H = C.guard.hgt;
  const mid = HIT_HALL.clone().lerp(V(GUARD_POS.x, 1.15, GUARD_POS.z), .5);
  const A = R.frameAt(mid, { size: 2.3, frac: .95, fov: 74, yaw: GY + .45, dy: -.15, screen: [.5, .48] });
  const B = R.frameAt(HIT_HALL.clone().add(V(.055, -.006, 0)), { size: .2, frac: .62, fov: 55, yaw: GY + .3, dy: .12, screen: [.5, .52] });
  const rig = R.chain([
    { at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.12, dur: 1.0, ...R.leadIn() }) },
    { at: HIT.hook - t0 + .28, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.12, dur: 1.0, ...R.leadIn() })(HIT.hook - t0 + .28), B, { dur: .42, ease: R.ease.fly, drift: .06 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    place('guard', GUARD_POS); C.guard.fixedYaw = GY;
    const st = swingState(t, HIT.hook, { wind: .2, rest: 1.9 });
    act('guard', t, { expr: t < HIT.hook ? 'angry' : 'shocked', pose: st.pose, blinkMode: 'lite' }); placeHammer(bigHammer, C.guard, st);
    place('prince', HALL.rupert); act('prince', t, { expr: 'smug', pose: 'hips', blink: false });
    // r2: a big cartoon fingertip comes down from the upper right, hovers over the tail on "fingertip", taps the tail tip on "can".
    if (t > K.hookFinger - .2) {
      const tip = dropHall.tailTip(); const k = easeOut(clamp((t - (K.hookFinger - .2)) / .4));
      const tap = Math.exp(-Math.pow((t - (K.hookCan + .06)) / .09, 2));      // quick press on "can"
      const th = -PI / 2 - .6, ms = .8; mittR.visible = true; mittR.setPoint(); mittR.scale.setScalar(ms); mittR.rotation.set(0, 0, th);
      const f = V(.062, .008, 0).multiplyScalar(ms).applyAxisAngle(V(0, 0, 1), th);   // index tip offset
      const hover = .028 * (1 - tap) + .004 + .002 * Math.sin(t * 9) * (1 - tap);
      mittR.position.copy(tip).add(V(-.006, hover + RDR * .1, .004)).sub(f).add(V(.12 * (1 - k), .14 * (1 - k), 0));
    }
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [HIT.hook]), VFX.zoomPunch(t, HIT.hook, { amount: .12, hold: .15, release: .2 }));
    flashExp(t, [HIT.hook]); post(t, 'hook');
    keyOn(HIT_HALL, { k: t > K.hookFinger - .2 ? 3 : 5, rim: 2.5 });
    return { focus: T < HIT.hook - t0 + .3 ? HIT_HALL.distanceTo(cam.position) : HIT_HALL };
  }, { cut: true, name: 'hookHit' });
}
// 3) EXTERIOR aerial on "sixteen sixty": Thames + Whitehall at golden hour.
{
  const c0 = SETS.CAMS.extEstablish, c1 = SETS.CAMS.extEstablishEnd;
  const A = R.state(c0.pos, c0.look, 80), B = R.state(c1.pos, c1.look, 74);
  const rig = R.flyTo(A, B, { dur: 1.9, ease: R.ease.inOutSine, drift: .05, ...R.leadIn(.4) });
  shot(K.sixteen - PRE, (T, t) => { reset(t); use('ext'); runCam(rig, T); post(t, 'ext'); return { fx: { fog: { density: .004, max: .25 } } }; }, { fx: 'exteriorDay', name: 'ext' });
}
// 4) HALL: crane down onto Rupert walking up the carpet; fly into his open palm on "handful".
{
  const t0 = K.rupert - PRE, tw1 = K.handful - .05, H = C.prince.hgt;
  const zA = -2.3, pEnd = HALL.rupert;
  const A = R.state([3.2, 4.4, -.2], [.6, 1.0, -5.2], 80);
  const Bm = fc(pEnd, H, { size: 'ms', yaw: .6, x: .45, fov: 74 });
  const yawB = Math.atan2(Bm.pos[0] - pEnd.x, Bm.pos[2] - pEnd.z);
  const [hx, hy] = CA.handLocal('hold_out', 'r', H);
  const palmW = V(pEnd.x + hx * Math.cos(yawB), hy + .04, pEnd.z - hx * Math.sin(yawB));
  const Cp = R.frameAt(palmW, { size: .22, frac: .8, fov: 58, yaw: yawB - .25, dy: .16, screen: [.5, .52] });
  const rig = R.chain([
    { at: 0, rig: R.flyTo(A, Bm, { dur: tw1 - t0 + .1, ease: R.ease.inOutSine, drift: .04 }) },
    { at: K.handful - t0 - .08, rig: R.flyTo(Bm, Cp, { dur: .5, ease: R.ease.fly, drift: .06 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    place('prince', V(pEnd.x, 0, zA)); C.prince.fixedYaw = yawB;
    act('prince', t, { expr: 'happy', pose: 'hold_out', walk: { from: [pEnd.x, zA], to: [pEnd.x, pEnd.z], t0: t0 - .3, t1: tw1, face: false }, blinkMode: 'lite' });
    handful.visible = true; handful.position.set(hx, hy + .038, .04);
    place('king', HALL.king); act('king', t, { expr: 'happy', pose: 'idle', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'walk');
    if (T > K.handful - t0 - .2) keyOn(palmW, { k: 4, rim: 2 });
    return T > K.handful - t0 ? { focus: palmW } : { focus: C.prince.position.clone().add(V(0, 1.2, 0)) };
  }, { name: 'walk' });
}
// 5) KING on the throne (low angle, push), "his cousin, England's brand-new king" + crown glint.
{
  const t0 = K.cousin - PRE, H = C.king.hgt;
  const A = fc(HALL.king, H, { size: 'ms', height: 'low', yaw: -1.0, fov: 80, x: .58 });
  const B = fc(HALL.king, H, { size: .38, height: 'chest', yaw: -.55, fov: 74, x: .55 });
  const rig = R.flyTo(A, B, { dur: K.courtiers - t0 + .3, ease: R.ease.inOutSine, drift: .06 });
  shot(t0, (T, t) => {
    reset(t);
    place('king', HALL.king); act('king', t, { expr: t < K.brandnew ? 'happy' : 'smug', pose: t < K.brandnew ? 'idle' : 'hips', blinkAt: [K.brandnew] });
    place('prince', HALL.rupert); act('prince', t, { expr: 'happy', pose: 'hold_out', blink: false });
    handful.visible = true; { const [hx, hy] = CA.handLocal('hold_out', 'r', C.prince.hgt); handful.position.set(hx, hy + .038, .04); }
    runCam(rig, T); post(t, 'king');
  }, { name: 'king' });
}
// 6) COURTIERS snicker (crowd FG, Rupert small in BG); expression flips on "snicker".
{
  const t0 = K.courtiers;
  const A = R.state([4.9, 1.5, .4], [1.2, 1.15, -6.0], 76), B = R.state([4.3, 1.42, -.3], [.9, 1.15, -6.2], 72);
  const rig = R.flyTo(A, B, { dur: K.glass - t0 + .3, ease: R.ease.inOutSine, drift: .06 });
  shot(t0, (T, t) => {
    reset(t);
    place('court', HALL.court); act('court', t, { expr: t < K.snicker ? 'smug' : 'laugh', pose: t < K.snicker ? 'hips' : 'laugh', laugh: t >= K.snicker ? { t0: K.snicker } : false, hop: { t0: K.snicker - .05, h: .07 }, blink: false });
    place('prince', HALL.rupert); act('prince', t, { expr: t < K.snicker ? 'happy' : 'worried', pose: 'hold_out', lean: { deg: 6, t0: K.snicker, dur: .25 }, shake: { t0: K.snicker + .1, t1: K.glass, amp: .008 }, blink: false });
    handful.visible = true; { const [hx, hy] = CA.handLocal('hold_out', 'r', C.prince.hgt); handful.position.set(hx, hy + .038, .04); }
    place('king', HALL.king); act('king', t, { expr: t < K.snicker ? 'neutral' : 'laugh', pose: t < K.snicker ? 'idle' : 'laugh', laugh: t >= K.snicker ? { t0: K.snicker } : false, blink: false });
    runCam(rig, T); post(t, 'laugh');
  }, { cut: true, name: 'laugh' });
}
// 7) "Glass breaks." — the courtier says it (MCU, talks); rack to the King who points on "King".
{
  const t0 = K.glass, H = C.court.hgt;
  const A = fc(HALL.court, H, { size: 'mcu', yaw: .45, x: .33, fov: 72 });
  const kingFace = headOf('king', HALL.king).add(V(0, -.15, 0));
  const B = R.state(R.mix(A, A, 0).pos.map((v, i) => v + [.25, .05, -.35][i]), kingFace.toArray(), 60);
  const rig = R.chain([
    { at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.1, dur: 1.2, ...R.leadIn() }) },
    { at: K.king2 - t0 - .15, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.1, dur: 1.2, ...R.leadIn() })(K.king2 - t0 - .15), B, { dur: .6, ease: R.ease.move, drift: .07 }) },
  ]);
  const talk = [[K.glass, wend('laugh.b', 'breaks')]];
  shot(t0, (T, t) => {
    reset(t);
    place('court', HALL.court); act('court', t, { expr: 'smug', pose: t < K.breaks ? 'hips' : 'point', talk, blinkMode: 'lite' });
    place('king', HALL.king); act('king', t, { expr: t < K.king2 ? 'laugh' : 'smug', pose: t < K.king2 ? 'laugh' : 'point', laugh: t < K.king2 ? true : false, lean: t >= K.king2 ? { deg: -6, t0: K.king2, dur: .25 } : null, blink: false });
    place('prince', HALL.rupert); act('prince', t, { expr: 'worried', pose: 'hold_out', blink: false });
    runCam(rig, T); post(t, 'glass');
    const dC = cam.position.distanceTo(headOf('court', HALL.court)), dK = cam.position.distanceTo(kingFace);
    return { focus: lerp(dC, dK, ease(clamp((t - K.king2 + .05) / .35))) };
  }, { cut: true, name: 'glassBreaks' });
}
// 8) GUARD strides in with the hammer on his shoulder (low angle), raises it on "brings".
{
  const t0 = K.hammer2, from = [GUARD_POS.x + 2.3, GUARD_POS.z + .7], tw1 = K.brings - .1;
  const A = R.state([GUARD_POS.x + 1.5, .5, GUARD_POS.z + 2.3], [GUARD_POS.x + 1.9, 1.45, GUARD_POS.z + .3], 80);
  const B = R.state([GUARD_POS.x + .7, .55, GUARD_POS.z + 2.3], [GUARD_POS.x + .25, 1.6, GUARD_POS.z], 76);
  const rig = R.flyTo(A, B, { dur: K.down - t0, ease: R.ease.inOutSine, drift: .06, ...R.leadIn() });
  shot(t0, (T, t) => {
    reset(t);
    place('guard', V(from[0], 0, from[1]));
    const st = swingState(t, HIT.big, { ready: K.brings });
    act('guard', t, { expr: 'angry', pose: st.pose, walk: { from, to: [GUARD_POS.x, GUARD_POS.z], t0: t0 - .3, t1: tw1, face: false }, blinkMode: 'lite' });
    placeHammer(bigHammer, C.guard, st);
    place('prince', HALL.rupert); act('prince', t, { expr: 'worried', pose: 'hold_out', blink: false });
    runCam(rig, T); post(t, 'enter');
    return { focus: C.guard.position.clone().add(V(0, 1.3, 0)) };
  }, { cut: true, name: 'guardEnter' });
}
// 9) THE BIG SWING: anticipation through "everything he's got", contact on "Clang" (bounce, glint, shake, zoom punch).
{
  const t0 = K.down;
  const mid = HIT_HALL.clone().lerp(V(GUARD_POS.x, 1.3, GUARD_POS.z), .5);
  const A = R.frameAt(mid, { size: 2.5, frac: .95, fov: 78, yaw: GY + .55, dy: -.55, screen: [.5, .44] });
  const rig = R.orbit({ center: mid.toArray(), radius: Math.hypot(A.pos[0] - mid.x, A.pos[2] - mid.z), height: A.pos[1] - mid.y, a0: GY + .62, a1: GY + .42, lookOffset: [0, A.look[1] - mid.y, 0], fov: 78, fov1: 72, dur: K.not - t0, ease: R.ease.inOutSine, drift: .07 });
  shot(t0, (T, t) => {
    reset(t);
    place('guard', GUARD_POS); C.guard.fixedYaw = GY;
    const st = swingState(t, HIT.big, { wind: .2, up: 1.8 });
    act('guard', t, { expr: t < HIT.big ? 'angry' : 'shocked', pose: st.pose, shake: { t0: t0, t1: HIT.big - .22, amp: .006 }, blinkMode: 'lite' });
    placeHammer(bigHammer, C.guard, st);
    place('prince', HALL.rupert); act('prince', t, { expr: t < HIT.big ? 'worried' : 'smug', pose: 'hips', blink: false });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [{ t: HIT.big, amp: 1.3 }]), VFX.zoomPunch(t, HIT.big, { amount: .18, hold: .25, release: .3 }));
    flashExp(t, [HIT.big], .35); post(t, 'strike');
    keyOn(HIT_HALL, { k: 4, rim: 2 });
  }, { cut: true, name: 'strike' });
}
// 10) "Not a crack." low macro, intact drop glints, court shocked in BG; crane up high as the hammer comes again on "harder".
{
  const t0 = K.not, bulb = HIT_HALL.clone().add(V(.01, -.008, 0));
  const B0 = R.frameAt(bulb, { size: .17, frac: .55, fov: 56, yaw: GY + .4, dy: .045, screen: [.5, .6] });
  const B1 = R.frameAt(bulb.clone().add(V(-.12, 0, 0)), { size: 1.0, frac: .9, fov: 70, yaw: GY + .3, dy: .78, screen: [.5, .55] });
  const rig = R.chain([
    { at: 0, rig: R.dolly({ from: B0.pos, look: B0.look, fov0: B0.fov, scale: 1.15, dur: K.again - t0, ...R.leadIn() }) },
    { at: K.again - t0 - .25, rig: R.flyTo(R.dolly({ from: B0.pos, look: B0.look, fov0: B0.fov, scale: 1.15, dur: K.again - t0, ...R.leadIn() })(K.again - t0 - .25), B1, { dur: .55, ease: R.ease.fly, drift: .05 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    place('guard', GUARD_POS); C.guard.fixedYaw = GY;
    const st = t < HIT.again - .5 ? { pose: t < t0 + .2 ? 'swing_down' : 'swing_up', angle: lerp(.35, 1.7, ease(clamp((t - t0) / .35))) } : swingState(t, HIT.again, { wind: .17, up: 1.7, ready: HIT.again - .48 });
    act('guard', t, { expr: t < HIT.again ? 'angry' : 'shocked', pose: st.pose, blinkMode: 'lite' }); placeHammer(bigHammer, C.guard, st);
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [HIT.again]), VFX.zoomPunch(t, HIT.again, { amount: .1, hold: .15, release: .25 }));
    flashExp(t, [HIT.again], .25); post(t, 'again');
    keyOn(bulb, { k: 2.5, rim: 1.5 });
    return { focus: t < K.again ? bulb : HIT_HALL.distanceTo(cam.position) };
  }, { cut: true, name: 'again' });
}
// 11) "now nobody's laughing": courtier hops in shock (FG), King leans forward (BG), whip out to the lab.
{
  const t0 = K.nobody, H = C.court.hgt, t1 = K.ships - PRE;
  const A = fc(HALL.court, H, { size: 'ms', yaw: .5, x: .32, fov: 74 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 74, fov1: 68, scale: 1.18, dur: t1 - t0 + .3, ease: R.ease.inOutSine, drift: .06 });
  shot(t0, (T, t) => {
    reset(t);
    place('court', HALL.court); act('court', t, { expr: 'shocked', pose: 'cheeks', hop: { t0: t0 + .02 }, blinkMode: 'lite' });
    place('king', HALL.king); act('king', t, { expr: 'shocked', pose: 'idle', lean: { deg: -9, t0: t0 + .2, dur: .3 }, blinkMode: 'lite' });
    place('prince', HALL.rupert); act('prince', t, { expr: 'smug', pose: 'hips', blink: false });
    place('guard', GUARD_POS); C.guard.fixedYaw = GY; act('guard', t, { expr: 'worried', pose: 'swing_down', blink: false }); placeHammer(bigHammer, C.guard, { pose: 'swing_down', angle: -.8 });
    runCam(rig, T, R.whip(T, { at: t1 - t0 + .35, dur: .35, yaw: -.6, mode: 'out' })); post(t, 'nobody');
  }, { cut: true, name: 'nobody' });
}
// 12) LAB (whip in): the royal box is set on the Royal Society's table, lid opens on "Royal", scholars lean in.
{
  const t0 = K.ships - PRE;
  const A = R.state([T0.x + 1.1, 2.15, T0.z + 3.7], [T0.x - .3, 1.0, T0.z - .4], 80);
  const B = R.state([T0.x - .05, 1.55, T0.z + 1.75], [T0.x - .45, .98, T0.z - .1], 70);
  const rig = R.flyTo(A, B, { dur: K.s1661 - t0, ease: R.ease.inOutSine, drift: .05 });
  shot(t0, (T, t) => {
    reset(t); use('lab');
    royalBox.visible = true; const kd = clamp((T - .1) / .25); royalBox.position.y = TABLE_TOP + .12 * (1 - easeIn(kd)); royalBox.scale.set(1, 1 - .12 * Math.exp(-(T - .35) * 18) * (T > .35 ? 1 : 0), 1);
    lidPivot.rotation.x = -1.95 * R.ease.outCubic(clamp((t - K.royal + .05) / .4));
    place('sci', SCI_POS); act('sci', t, { expr: t < K.royal ? 'neutral' : 'happy', pose: 'idle', lean: { deg: -8, t0: K.society - .2, dur: .3 }, gaze: 'D', blinkAt: [K.royal] });
    place('fellow', V(BLOCK.x + .55, 0, CARD_Z)); act('fellow', t, { expr: t < K.royal ? 'neutral' : 'happy', pose: 'hips', lean: { deg: 7, t0: K.society - .1, dur: .3 }, gaze: 'D' });
    runCam(rig, T, R.whip(T, { at: 0, dur: .35, yaw: -.6, mode: 'in' })); post(t, 'box');
    return { focus: V(T0.x - .4, 1.0, T0.z) };
  }, { name: 'box' });
}
// 13) "more made in 1661": ledger FG, the row of drops grows; pan to the scholar hammering them "one by one".
const tapHits = [HIT.t1, HIT.t2, HIT.t3];
const U_SMALL = 1.05;
function tapAngle(t) {
  for (const h of tapHits) { const d = t - h; if (d >= -.13 && d < 0) return lerp(U_SMALL, A_SMALL, easeIn((d + .13) / .13)); }
  let best = null; for (const h of tapHits) { const d = t - h; if (d >= 0 && d < .34) best = d; }
  if (best == null) return U_SMALL;
  const b = A_SMALL + .28 * Math.abs(Math.sin(Math.min(best, .22) * PI / .11)) * Math.exp(-best * 9);
  return lerp(b, U_SMALL, ease(clamp((best - .12) / .2)));
}
{
  const t0 = K.s1661 - PRE;
  const A = R.frameAt(LEDGER.clone().add(V(-.05, 0, 0)), { size: .5, frac: .9, fov: 66, yaw: .3, dy: .34, screen: [.5, .64] });
  const B = R.frameAt(V(BLOCK.x - .12, 1.08, BLOCK.z), { size: 1.3, frac: .95, fov: 70, yaw: .22, dy: .22, screen: [.52, .42] });
  const rig = R.chain([
    { at: 0, rig: R.push({ from: A.pos, to: A.pos.map((v, i) => v + [-.15, 0, -.06][i]), look: A.look, lookTo: A.look.map((v, i) => v + [-.2, 0, 0][i]), fov0: A.fov, dur: 1.6, ease: R.ease.inOutSine, drift: .05 }) },
    { at: K.hammerT - t0 - .4, rig: R.flyTo(R.push({ from: A.pos, to: A.pos.map((v, i) => v + [-.15, 0, -.06][i]), look: A.look, lookTo: A.look.map((v, i) => v + [-.2, 0, 0][i]), fov0: A.fov, dur: 1.6, ease: R.ease.inOutSine, drift: .05 })(K.hammerT - t0 - .4), B, { dur: .5, ease: R.ease.fly, drift: .07 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t); use('lab');
    const n = clamp(2 + Math.floor((t - t0) / Math.max(.2, (K.hammerT - t0) / 4.5)), 2, ROWN); row.forEach((d, i) => d.visible = i < n);
    place('sci', SCI_POS); C.sci.fixedYaw = AY; act('sci', t, { expr: 'smug', pose: 'pinch', blinkMode: 'lite' });
    placeHammer(smallHammer, C.sci, { pose: 'pinch', angle: tapAngle(t) });
    place('fellow', V(BLOCK.x + .55, 0, CARD_Z)); act('fellow', t, { expr: 'neutral', pose: 'think', blinkMode: 'lite' });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, tapHits.map(h => ({ t: h, amp: .35 }))), VFX.zoomPunch(t, HIT.t3, { amount: .08, hold: .2, release: .3 }));
    post(t, 'tests'); keyOn(HIT_LAB, { k: 3, rim: 1.5 });
    return T < K.hammerT - t0 - .3 ? { focus: LEDGER } : null;
  }, { name: 'tests' });
}
// 14) "The fat ends won't break, and nobody can say why." two puzzled scholars, the drop between them in FG.
{
  const t0 = K.fat - PRE;
  const mid = V(BLOCK.x - .05, 1.22, CARD_Z);
  const A = R.frameAt(mid, { size: 1.9, frac: .95, fov: 72, yaw: -.18, dy: -.1, screen: [.5, .36] });
  const B = R.frameAt(mid, { size: 1.55, frac: .95, fov: 70, yaw: .12, dy: -.05, screen: [.5, .36] });
  const rig = R.flyTo(A, B, { dur: K.yousee - t0, ease: R.ease.inOutSine, drift: .06 });
  shot(t0, (T, t) => {
    reset(t); use('lab');
    place('sci', SCI_POS); act('sci', t, { expr: t < K.wont ? 'neutral' : 'worried', pose: t < K.why ? 'think' : 'shrug', hop: { t0: K.why, h: .05 }, blinkAt: [K.wont] });
    place('fellow', V(BLOCK.x + .55, 0, CARD_Z)); act('fellow', t, { expr: t < K.nobodyB ? 'smug' : 'worried', pose: t < K.why ? 'hips' : 'shrug', blinkAt: [K.nobodyB] });
    runCam(rig, T); post(t, 'puzzle');
    keyOn(HIT_LAB, { k: 2.5, rim: 1.5 });
  }, { name: 'puzzle' });
}
// 15) "You see, it's all in how they're made." accelerating push into the drop; the bulb glows orange (match to the furnace).
{
  const t0 = K.yousee - PRE, t1 = K.made2 - PRE;
  const bulb = dropLab.position.clone();
  const A = R.frameAt(bulb, { size: .2, frac: .6, fov: 58, yaw: .45, dy: .05, screen: [.5, .5] });
  const rig = R.pushThrough({ mode: 'out', from: A, through: bulb.toArray(), at: t1 - t0 + .3, dur: 1.0, overshoot: .01, fovKick: 10, drift: .08 });
  shot(t0, (T, t) => {
    reset(t); use('lab');
    place('sci', SCI_POS); act('sci', t, { expr: 'worried', pose: 'think', blink: false });
    place('fellow', V(BLOCK.x + .55, 0, CARD_Z)); act('fellow', t, { expr: 'worried', pose: 'shrug', blink: false });
    const g = ease(clamp((t - (K.made2 - .9)) / .9));
    glowSpr.visible = g > 0; glowSpr.position.copy(bulb); glowSpr.scale.setScalar(.01 + .1 * g); glowSpr.material.opacity = g;
    runCam(rig, T); post(t, 'dive'); keyOn(bulb, { k: 4, rim: 2 });
    return { focus: bulb };
  }, { name: 'dive' });
}
// 16) GLASSHOUSE: from the furnace mouth, pull out to the glassmaker lifting a glowing gob on his rod over the trough.
const HAND_PINCH = CA.handLocal('pinch', 'r', C.blower.hgt);
const BLOWER_POS = V(ROD_END.x - HAND_PINCH[0], 0, DRIP_W.z - .03);
{
  const t0 = K.made2 - PRE;
  const mouth = SETS.anchors.glassFurnaceMouth.clone();
  const A = R.state(mouth.clone().add(V(.15, .05, .55)).toArray(), mouth.toArray(), 64);
  const B = R.frameAt(V(DRIP_W.x - .55, 1.15, DRIP_W.z), { size: 1.7, frac: .95, fov: 74, yaw: .5, dy: .3, screen: [.5, .45] });
  const rig = R.flyTo(A, B, { dur: K.dripped - t0 + .2, ease: R.ease.move, drift: .05 });
  shot(t0, (T, t) => {
    reset(t); use('glass');
    drip.visible = true; drip.update(Math.max(0, t - T_DRIP0 - .3) * .3);
    place('blower', BLOWER_POS); C.blower.fixedYaw = 0; act('blower', t, { expr: 'happy', pose: 'pinch', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'glass');
  }, { name: 'furnace' });
}
// 17) DRIP macro: the gob stretches, the thread snaps, the drop falls into the cold water ON "water" (splash, steam), the skin freezes.
{
  const t0 = K.dripped;
  const A = R.frameAt(DRIP_W.clone().add(V(0, -.04, 0)), { size: .2, frac: .75, fov: 60, yaw: .35, dy: .02, screen: [.5, .42] });
  const B = R.frameAt(TROUGH_W.clone().add(V(0, -.01, 0)), { size: .2, frac: .7, fov: 58, yaw: .35, dy: .13, screen: [.5, .5] });
  const rig = R.chain([
    { at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.1, dur: 1.2, ...R.leadIn() }) },
    { at: K.water - t0 - .3, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.1, dur: 1.2, ...R.leadIn() })(K.water - t0 - .3), B, { dur: .45, ease: R.ease.fly, drift: .08 }) },
  ]);
  shot(t0, (T, t) => {
    reset(t); use('glass');
    drip.visible = true; drip.update(t - T_DRIP0);
    place('blower', BLOWER_POS); C.blower.fixedYaw = 0; act('blower', t, { expr: t < K.water ? 'happy' : 'smug', pose: 'pinch', blink: false });
    runCam(rig, T); post(t, 'drip');
    return { focus: t < K.water - .1 ? DRIP_W.clone().add(V(0, -.05, 0)) : TROUGH_W };
  }, { cut: true, name: 'drip' });
}
// 18) POLARISCOPE (lab): "hard shell ... still glowing hot" -> "core cools, shrinks, pulls the shell inward" (fringes + inward arrows).
const POL_C = POL.clone().add(V(0, -.0, -.05));
function stressAt(t) {
  const heat = t < K.shell ? .95 : t < K.cools ? lerp(.95, .5, ease(clamp((t - K.shell) / .35))) : lerp(.5, 0, ease(clamp((t - K.cools) / (K.inward - K.cools))));
  const str = t < K.cools ? 0 : ease(clamp((t - K.cools) / (K.inward - K.cools + .2)));
  stress.set({ heat, stress: str, crack: 0, opacity: 1 });
}
function arrowsAt(t, t0, amp = 1) {
  const k = ease(clamp((t - t0) / .25)); arrows.forEach((g, i) => { g.visible = k > 0; const [x, y, a] = g.userData.base; const pull = (.6 + .35 * Math.sin(t * 9 + i)) * amp; g.position.set(x + Math.cos(a) * (1.9 + pull) * k, y + Math.sin(a) * (1.9 + pull) * k, .5); g.scale.setScalar(k); });
}
const HOOKE_POS = V(POL.x - .66, 0, POL.z + .1);
{
  const t0 = K.shell - PRE, t1 = K.squeezing - PRE;
  const A = R.frameAt(POL_C, { size: .4, frac: .95, fov: 62, yaw: .05, dy: 0, screen: [.5, .47] });
  const B = R.frameAt(POL_C.clone().add(V(-.22, -.05, 0)), { size: 1.05, frac: .95, fov: 72, yaw: .35, dy: .05, screen: [.5, .42] });
  const Cc = R.frameAt(POL_C, { size: .46, frac: .95, fov: 64, yaw: .12, dy: 0, screen: [.5, .47] });
  const rig = R.chain([
    { at: 0, rig: R.flyTo(A, B, { dur: K.core - t0, ease: R.ease.inOutSine, drift: -.03 }) },
    { at: K.core - t0, rig: R.flyTo(B, Cc, { dur: t1 - K.core + .3, ease: R.ease.inOutSine, drift: .06 }), blend: .3 },
  ]);
  shot(t0, (T, t) => {
    reset(t); use('lab');
    stressAt(t); arrowsAt(t, K.inward - .1);
    place('sci', HOOKE_POS); act('sci', t, { expr: t < K.cools ? 'happy' : 'smug', pose: 'point', blinkMode: 'lite' });
    runCam(rig, T); post(t, 'polar');
    return { focus: POL_C };
  }, { name: 'polar' });
}
// 19) "squeezing the surface so hard that cracks can't grow": low lab macro, the scholar's hammer bounces off the head.
{
  const t0 = K.squeezing - PRE, bulb = dropLab.position.clone();
  const A = R.frameAt(bulb, { size: .3, frac: .7, fov: 58, yaw: .6, dy: .03, screen: [.48, .55] });
  const rig = R.orbit({ center: bulb.toArray(), radius: Math.hypot(A.pos[0] - bulb.x, A.pos[2] - bulb.z), height: A.pos[1] - bulb.y, a0: .62, a1: .3, lookOffset: [0, A.look[1] - bulb.y, 0], fov: 58, fov1: 54, dur: K.robert - t0, ease: R.ease.inOutSine, drift: .07 });
  shot(t0, (T, t) => {
    reset(t); use('lab');
    place('sci', SCI_POS); C.sci.fixedYaw = AY; act('sci', t, { expr: t < HIT.squeeze ? 'smug' : 'happy', pose: 'pinch', blinkMode: 'lite' });
    const d = t - HIT.squeeze;
    const ang = d < -.15 ? U_SMALL : d < 0 ? lerp(U_SMALL, A_SMALL, easeIn((d + .15) / .15)) : lerp(A_SMALL + .32 * Math.abs(Math.sin(Math.min(d, .24) * PI / .12)) * Math.exp(-d * 8), U_SMALL, ease(clamp((d - .3) / .4)));
    placeHammer(smallHammer, C.sci, { pose: 'pinch', angle: ang });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [{ t: HIT.squeeze, amp: .6 }]));
    flashExp(t, [HIT.squeeze], .2); post(t, 'squeeze'); keyOn(bulb, { k: 5, rim: 3 });
    return { focus: bulb };
  }, { name: 'squeeze' });
}
// 20) ROBERT HOOKE at the polariscope figures it out; push through the lens: the drop is loaded like a spring.
{
  const t0 = K.robert - PRE, t1 = K.oneW - PRE, H = C.sci.hgt;
  const A = fc(HOOKE_POS, H, { size: 'mcu', yaw: .35, x: .42, fov: 72 });
  const B = R.frameAt(POL_C, { size: .62, frac: .95, fov: 64, yaw: .12, dy: 0, screen: [.5, .47] });
  const Cc = R.frameAt(POL_C.clone().add(V(0, -.03, 0)), { size: .42, frac: .95, fov: 62, yaw: .05, dy: 0, screen: [.5, .47] });
  const rig = R.chain([
    { at: 0, rig: R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.15, dur: K.whole - t0, ease: R.ease.inOutSine, drift: .06 }) },
    { at: K.whole - t0 - .45, rig: R.flyTo(R.dolly({ from: A.pos, look: A.look, fov0: A.fov, scale: 1.15, dur: K.whole - t0, ease: R.ease.inOutSine, drift: .06 })(K.whole - t0 - .45), B, { dur: .6, ease: R.ease.fly, drift: .05 }) },
    { at: K.whole - t0 + .15, rig: R.flyTo(B, Cc, { dur: t1 - K.whole + .2, ease: R.ease.inOutSine, drift: .06 }), blend: .2 },
  ]);
  shot(t0, (T, t) => {
    reset(t); use('lab');
    stress.set({ heat: 0, stress: 1, crack: 0 });
    spring.visible = t > K.whole - .1;
    const tr = t > K.loaded ? 1 : 0; spring.scale.set(1 - .12 * ease(clamp((t - K.spring) / .25)) + .03 * Math.sin(t * 60) * tr, 1 + .02 * Math.sin(t * 47) * tr, 1);
    spring.position.y = .03 * Math.sin(t * 71) * tr;
    place('sci', HOOKE_POS); act('sci', t, { expr: t < K.figured ? 'neutral' : 'happy', pose: t < K.figured ? 'think' : 'point', blinkAt: [K.figured], hop: { t0: K.figured, h: .04 } });
    runCam(rig, T); post(t, 'hooke');
    return t < K.whole - .2 ? null : { focus: POL_C };
  }, { name: 'hooke' });
}
// ======================================================================================
// PAYOFF (finalqa rework): every beat gets its own readable picture.
//  21 weak spot (macro, head -> tail tip, red ring)        22 SNAP macro insert (fingers pinch + flick the tail off)
//  23 X-RAY RACE: photoelastic drop, the crack FRONT races a rifle bullet tail -> head and wins (bullet ~0.53x speed)
//  24 BURST macro: the real drop turns to powder in the fingers   25 guard + useless hammer ("royal hammer")
//  26 POWDER macro: fingers open, powder pours/drifts ("turns to powder")   27 HARD CUT on "pinch": shocked King, powder drifting
// ======================================================================================
const MACRO_DOF = { dof: { farK: .65, nearK: .3, maxBlur: 30 } };
const crackTc = (t) => t < CRACK_T ? -1 : t < HEAD_T ? dropBroken.crackDur * Math.pow(clamp((t - CRACK_T) / (HEAD_T - CRACK_T)), 1.35) : dropBroken.crackDur + (t - HEAD_T) * .55;
// r2: the left hand holds the drop from BELOW (finger + thumb either side of the bulb's lower half), so the bulb, the tail and
//     the break all stay visible above the fingers (v3 had the mitt beside the bulb, covering it).
function holdL(k, tilt = 0) {
  const ms = .62; mittL.visible = true; mittL.scale.setScalar(ms); mittL.setPinch(k); mittL.rotation.set(0, 0, PI / 2 + tilt);
  const pl = mittL.pinchLocal.clone().multiplyScalar(ms).applyAxisAngle(V(0, 0, 1), PI / 2 + tilt);
  mittL.position.copy(SNAP_P).add(V(0, -RDR * .55, -.004)).sub(pl);
}
// 21) "But it has one weak spot. The tail." macro travel from the head along the tail; red pulse ring on the tip.
{
  const t0 = K.oneW - PRE;
  dropFull.updateMatrixWorld(true); const tip = dropFull.tailTip().clone(), bulb = SNAP_P.clone();
  const A = R.frameAt(bulb.clone().lerp(tip, .3), { size: .15, frac: .95, fov: 55, yaw: .4, dy: .02, screen: [.5, .4] });
  const B = R.frameAt(bulb.clone().lerp(tip, .5), { size: .13, frac: .95, fov: 55, yaw: -.15, dy: .01, screen: [.5, .4] });
  const rig = R.flyTo(A, B, { dur: K.tail - t0 + .15, ease: R.ease.inOutSine, drift: .08, ...R.leadIn() });
  shot(t0, (T, t) => {
    reset(t);
    dropHall.visible = false; dropFull.visible = true;
    holdL(.3);
    place('king', HALL.king); act('king', t, { expr: 'neutral', pose: 'idle', gaze: 'D', blinkMode: 'lite' });
    renderer.toneMappingExposure = BASE.exposure * lerp(1, .88, ease(clamp((t - K.weak) / .6)));
    if (t > K.tail - .1) { const k = (t - K.tail + .1) % .55 / .55; tailRing.visible = true; tailRing.position.set(SNAP_P.x, tip.y - .002, SNAP_P.z); tailRing.rotation.set(0, 0, 0); tailRing.scale.setScalar(.8 + 1.8 * k); tailRing.material.opacity = 1 - k; }
    runCam(rig, T); post(t, 'weak'); keyOn(tip.clone().lerp(bulb, .5), { k: 5, rim: 3 });
    return { focus: t < K.tail - .3 ? bulb.clone().lerp(tip, ease(clamp((t - t0) / (K.tail - t0)))) : tip, fx: MACRO_DOF };
  }, { name: 'weak' });
}
// 22) SNAP macro insert: right fingers close on the thin thread ON "Snap", flick -> the tail breaks off and flies away.
const MS = .62;   // macro mitt scale (smaller hands read as fingers, not marshmallows)
function handsAt(t, broken) {
  // left mitt grips the bulb from the side; right mitt comes down from above and pinches the thread at BRK, then flicks it off
  holdL(.3);
  const kClose = ease(clamp((t - (K.snap - .16)) / .2));
  const away = ease(clamp((t - SNAP_T - .22) / .3)), kink = ease(clamp((t - SNAP_T) / .06));   // break: visible gap + kink held ~7 frames, then the flick
  mittR.visible = true; mittR.scale.setScalar(MS); mittR.setPinch(kClose); mittR.rotation.set(0, 0, -PI / 2 - .7 * away);
  mittR.position.copy(BRK).add(V(.001 + .05 * away + .0012 * kink, .058 * MS + .02 * (1 - kClose) + .025 * away + .0025 * kink, -.003));
  if (broken) {
    mittR.updateMatrixWorld(true); const P = mittR.localToWorld(mittR.pinchLocal.clone()), f = -.22 * kink - .7 * away, len = (9 - BROKEN_TAIL) * RDR;
    tailPiece.visible = true; tailPiece.rotation.set(0, 0, f); tailPiece.position.copy(P).add(V(-Math.sin(f) * (len / 2 - .003), Math.cos(f) * (len / 2 - .003), 0));
  }
}
VFX.impactBurst(SNAP_T, BRK.clone(), { scale: .03, sparks: 10, sparkColor: '#FFFFFF', sparkSpeed: 1.2, puffs: 0, flash: true, flashColor: '#FFFFFF', group: 'snap' });
VFX.emphasis(SNAP_T + .02, BRK.clone().add(V(-.008, 0, .004)), 'shock', { size: .016, dur: .35, group: 'snap' });
{
  const t0 = K.snap - .04, brk = BRK.clone();
  const A = R.frameAt(SNAP_P.clone().lerp(brk, .62), { size: .15, frac: .95, fov: 55, yaw: .3, dy: .012, screen: [.5, .4] });
  const B = R.frameAt(SNAP_P.clone().lerp(brk, .6), { size: .13, frac: .95, fov: 55, yaw: .12, dy: .006, screen: [.5, .4] });
  const Cc = R.frameAt(SNAP_P.clone().lerp(brk, .45), { size: .12, frac: .95, fov: 55, yaw: -.1, dy: .01, screen: [.5, .4] });
  const rig = R.chain([
    { at: 0, rig: R.flyTo(A, B, { dur: SNAP_T - t0 + .35, ease: R.ease.inOutSine, drift: .06, ...R.leadIn() }) },
    { at: SNAP_T - t0 + .45, rig: R.flyTo(B, Cc, { dur: K.crack2 - SNAP_T, ease: R.ease.inOutSine, drift: .05 }), blend: .3 },
  ]);
  shot(t0, (T, t) => {
    reset(t);
    dropHall.visible = false;
    const broken = t >= SNAP_T;
    dropFull.visible = !broken; dropBroken.visible = broken;
    handsAt(t, broken);
    place('king', HALL.king); act('king', t, { expr: t < SNAP_T + .3 ? 'neutral' : 'worried', pose: 'idle', blink: false });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [{ t: SNAP_T, amp: .7 }]), VFX.zoomPunch(t, SNAP_T, { amount: .08, hold: .1, release: .25 }));
    flashExp(t, [SNAP_T], .2); post(t, 'snap');
    keyOn(brk, { k: 6, rim: 3 });
    return { focus: brk, fx: { dof: { farK: .65, nearK: 0, maxBlur: 30 } } };
  }, { cut: true, name: 'snap' });
}
// 23) X-RAY RACE (photoelastic cutaway, dissolve on "crack"): the crack creeps into the tension at the broken end, then on
//     "racing" the FRONT runs to the head; a rifle bullet starts level with it and falls behind (front ~1.7 km/s vs ~0.9 km/s).
const XR_P = V(0, 31.2, -60);                     // (legacy) isolated space, unused now
const XR_S = .0188, XR_O = POL.clone().add(V(0, -.2, -.045));                   // r2: race happens INSIDE the lab polariscope (same scale/place as the stress drop)
const xr = RD.makeStressDrop(THREE, 2, { tail: 6.2, bend: 0, curl: 0 }); xr.scale.setScalar(XR_S); xr.position.copy(XR_O); xr.rotation.z = PI / 2; scene.add(xr); xr.visible = false;
const XR_Y0 = -2, XR_Y1 = 2 * (.758 + 6.2 + .03), XR_SH = 2 * .758;            // stress-drop profile (units): bulb bottom, broken end, shoulder
const XR_HEAD = XR_O.y + XR_S * XR_Y0, XR_TAIL = XR_O.y + XR_S * XR_Y1;
const C_HEAD = 1 - (XR_SH - XR_Y0) / (XR_Y1 - XR_Y0);                          // crack param when the front reaches the head
lateProps.push(xr);
const frontGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#DFF2FF', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(frontGlow); frontGlow.visible = false;
const bigBullet = new THREE.Group(); bigBullet.scale.setScalar(1.5); scene.add(bigBullet); bigBullet.visible = false; lateProps.push(frontGlow, bigBullet);
{ const cu = M('#C8843E', { metalness: .9, roughness: .28 }), L = .05, rr = .0075;
  const b = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, L, 24), cu); b.rotation.z = PI / 2; b.position.x = L / 2; bigBullet.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(rr, .028, 24), cu); n.rotation.z = PI / 2; n.position.x = -.014; bigBullet.add(n);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(rr * 1.05, rr * 1.05, .004, 24), M('#8A5426', { metalness: .9, roughness: .4 })); ring.rotation.z = PI / 2; ring.position.x = L * .75; bigBullet.add(ring);
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(.22, .012), new THREE.MeshBasicMaterial({ map: core.canvasTex(256, 16, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,240,210,.85)'); gr.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  tr.position.x = L + .11; tr.userData.outline = false; bigBullet.add(tr); }
const BUL_X = XR_O.x + .04;            // bullet falls level with the race, beside the tail (polariscope is vertical: tail up)
const T_RACE = K.racing, CREEP = .07;            // crack param when the race starts (front just inside the broken end)
const xrCrack = (t) => t < K.crack2 + .1 ? 0 : t < T_RACE ? CREEP * ease(clamp((t - K.crack2 - .1) / (T_RACE - K.crack2 - .1))) : t < HEAD_T ? lerp(CREEP, C_HEAD, Math.pow(clamp((t - T_RACE) / (HEAD_T - T_RACE)), 1.1)) : Math.min(1, C_HEAD + (t - HEAD_T) * 1.2);
const xrFrontY = (t) => XR_O.y + XR_S * (XR_Y0 + (1 - xrCrack(t)) * (XR_Y1 - XR_Y0));
const XR_RUN = XR_S * (XR_Y1 - XR_SH);                                         // distance the front runs (broken end -> head)
const bulletY = (t) => XR_TAIL + .01 - .53 * XR_RUN * (t - T_RACE) / (HEAD_T - T_RACE);   // level at the start, ~0.53x the front's speed
VFX.speedLines(T_RACE, HEAD_T + .12, { mode: 'linear', angle: PI / 2, strength: .45, speed: 2.5, group: 'race' });
VFX.emphasis(HEAD_T + .02, V(HOOKE_POS.x, 2.05, HOOKE_POS.z), 'shock', { size: .35, dur: .45, group: 'race' });
{
  const t0 = K.crack2 - PRE, mid = V(XR_O.x, (XR_HEAD + XR_TAIL) / 2, XR_O.z);
  const W0 = R.frameAt(POL_C, { size: .7, frac: .95, fov: 62, yaw: .12, dy: .02, screen: [.5, .47] });   // r2: open on the whole polariscope (in-world), push into the broken end
  const A = R.frameAt(V(XR_O.x, XR_TAIL - .05, XR_O.z), { size: .2, frac: .95, fov: 58, yaw: .05, dy: .01, screen: [.5, .42] });
  const B = R.frameAt(POL_C, { size: .72, frac: .95, fov: 64, yaw: .18, dy: .02, screen: [.52, .47] });
  const Cc = R.frameAt(POL_C.clone().add(V(-.06, -.04, 0)), { size: .66, frac: .95, fov: 64, yaw: .3, dy: .03, screen: [.5, .47] });
  const rig = R.chain([
    { at: 0, rig: R.flyTo(W0, A, { dur: T_RACE - t0 - .2, ease: R.ease.inOutSine, drift: .05, ...R.leadIn() }) },
    { at: T_RACE - t0 - .3, rig: R.flyTo(A, B, { dur: .55, ease: R.ease.move, drift: .04 }), blend: .15 },
    { at: T_RACE - t0 + .3, rig: R.flyTo(B, Cc, { dur: HEAD_T - T_RACE + .4, ease: R.ease.inOutSine, drift: .05 }), blend: .2 },
  ]);
  shot(t0, (T, t) => {
    reset(t); use('lab');
    stress.visible = false; xr.visible = true;
    const c = xrCrack(t); xr.set({ heat: 0, stress: 1, crack: c, opacity: 1 });
    if (c > 0 && c < 1) { const fy = xrFrontY(t); frontGlow.visible = true; frontGlow.position.set(XR_O.x, fy, XR_O.z + .02); const fl = t < T_RACE ? .6 + .4 * Math.sin(t * 50) : 1; frontGlow.scale.setScalar((t < T_RACE ? .03 : .06) * fl); frontGlow.material.opacity = fl; }
    if (t > T_RACE - .05) { bigBullet.visible = true; bigBullet.position.set(BUL_X, bulletY(t), XR_O.z + .015); bigBullet.rotation.set(0, 0, PI / 2); }
    place('sci', HOOKE_POS); act('sci', t, { expr: t < HEAD_T ? 'worried' : 'shocked', pose: t < HEAD_T ? 'point' : 'cheeks', blinkMode: 'lite' });
    runCam(rig, T, R.dutch(t, -.07, T_RACE, .4)); VFX.applyCam(cam, VFX.screenShake(t, [{ t: HEAD_T, amp: .8 }]));
    bloom.strength = .3; bloom.threshold = .85;
    post(t, 'race');
    return { focus: t < T_RACE ? V(XR_O.x, XR_TAIL - .05, XR_O.z) : POL_C };
  }, { name: 'xray' });
}
// 24) BURST macro (hard cut on the head hit): the real drop in your fingers bursts into powder, camera pulls back.
VFX.impactBurst(HEAD_T + .1, SNAP_P.clone(), { scale: .04, sparks: 16, sparkColor: '#FFFFFF', sparkSpeed: .8, puffs: 0, puffColor: '#F4F7FF', puffShade: '#C9D3E6', flash: false, flashColor: '#EAF4FF', group: 'burst' });
{
  const t0 = HEAD_T + .04;
  const A = R.frameAt(SNAP_P.clone().add(V(0, .01, 0)), { size: .085, frac: .95, fov: 55, yaw: .25, dy: .01, screen: [.5, .5] });
  const B = R.frameAt(SNAP_P.clone().add(V(0, .02, 0)), { size: .13, frac: .95, fov: 58, yaw: .4, dy: .025, screen: [.5, .52] });
  const rig = R.flyTo(A, B, { dur: K.royalH - t0, ease: R.ease.outCubic, drift: -.04 });
  shot(t0, (T, t) => {
    reset(t);
    dropHall.visible = false; dropBroken.visible = true;
    handsAt(SNAP_T + 1, true); tailPiece.visible = false; mittR.visible = false;
    dropBroken.explode(crackTc(t));
    holdL(lerp(.3, .5, ease(clamp((t - HEAD_T) / .2))));
    place('king', HALL.king); act('king', t, { expr: t < HEAD_T + .2 ? 'worried' : 'shocked', pose: 'idle', blink: false });
    runCam(rig, T); VFX.applyCam(cam, VFX.screenShake(t, [{ t: HEAD_T, amp: 1.0 }]), VFX.zoomPunch(t, HEAD_T, { amount: .1, hold: .1, release: .3 }));
    flashExp(t, [HEAD_T + .1], .1); bloom.strength = .22 + .08 * Math.exp(-Math.max(0, t - HEAD_T) * 5) * (t > HEAD_T ? 1 : 0);
    post(t, 'burst'); keyOn(SNAP_P, { k: 6, rim: 3 });
    return { focus: SNAP_P, fx: MACRO_DOF };
  }, { cut: true, name: 'burst' });
}
// 25) "...that beat a royal hammer": the guard stares at his useless hammer, powder drifting past.
{
  const t0 = K.royalH - .1, H = C.guard.hgt;
  const A = fc(GUARD_POS, H, { size: 'ms', yaw: GY + .25, x: .45, fov: 74, height: 'chest' });
  const B = fc(GUARD_POS, H, { size: .36, yaw: GY + .1, x: .42, fov: 72, eyeY: .26 });
  const rig = R.flyTo(A, B, { dur: K.turns - t0 + .4, ease: R.ease.inOutSine, drift: .07, ...R.leadIn() });
  shot(t0, (T, t) => {
    reset(t);
    place('guard', GUARD_POS); C.guard.fixedYaw = null;
    act('guard', t, { expr: 'shocked', pose: 'swing_down', blinkAt: [K.hammerB + .05] });
    placeHammer(bigHammer, C.guard, { pose: 'swing_down', angle: 1.0 - .4 * ease(clamp((t - K.hammerB) / .35)) });   // holds it up, staring; droops on "hammer"
    place('court', HALL.court); act('court', t, { expr: 'shocked', pose: 'cheeks', blink: false });
    runCam(rig, T); post(t, 'guardEnd');
    return { focus: headOf('guard', GUARD_POS) };
  }, { cut: true, name: 'guardEnd' });
}
// 26) "turns to powder": macro, the fingers open and the powder pours out and drifts in the light; tilt down with it.
const powderFall = VFX.ambient('snow', new THREE.Box3(V(SNAP_P.x - .03, SNAP_P.y - .16, SNAP_P.z - .02), V(SNAP_P.x + .03, SNAP_P.y - .005, SNAP_P.z + .02)), { n: 420, color: '#F6FBFF', w: .0014, v: V(.004, -.06, 0), vr: .012, twinkle: .8, shape: 2, additive: true, opacity: .9, group: 'pour' });
{
  const t0 = K.turns - .05;
  const A = R.frameAt(SNAP_P.clone().add(V(.01, -.01, 0)), { size: .1, frac: .95, fov: 58, yaw: .35, dy: .02, screen: [.5, .45] });
  const B = R.frameAt(SNAP_P.clone().add(V(.012, -.05, 0)), { size: .13, frac: .95, fov: 60, yaw: .15, dy: .0, screen: [.5, .4] });
  const rig = R.flyTo(A, B, { dur: K.pinch - t0 + .3, ease: R.ease.inOutSine, drift: .05, ...R.leadIn() });
  shot(t0, (T, t) => {
    reset(t);
    dropHall.visible = false; dropBroken.visible = true;
    handsAt(SNAP_T + 1, true); tailPiece.visible = false; mittR.visible = false;
    dropBroken.explode(crackTc(t));
    const op = ease(clamp((t - t0 - .05) / .35)); holdL(lerp(.5, -.4, op), -.8 * op);
    place('king', HALL.king); act('king', t, { expr: 'shocked', pose: 'cheeks', blink: false });
    runCam(rig, T); post(t, 'pour'); keyOn(SNAP_P, { k: 6, rim: 3 });
    return { focus: SNAP_P.clone().add(V(0, -.03, 0)), fx: MACRO_DOF };
  }, { cut: true, name: 'pour' });
}
// 27) HARD CUT on "pinch": the shocked King (hop, shock lines), powder drifting, camera still pushing.
{
  const t0 = K.pinch, H = C.king.hgt;
  const A = fc(HALL.king, H, { size: 'ms', yaw: .95, fov: 76, x: .42, eyeY: .4 });
  const rig = R.dolly({ from: A.pos, look: A.look, fov0: 72, scale: 1.1, dur: DUR - t0 + .5, ease: R.ease.outCubic, drift: .08, roll: .03, ...R.leadIn(.15) });
  shot(t0, (T, t) => {
    reset(t);
    place('king', HALL.king); act('king', t, { expr: 'shocked', pose: 'cheeks', hop: { t0: t0 + .02, h: .08 }, blink: false });
    runCam(rig, T, R.dutch(t, .1, t0, .5)); post(t, 'kingEnd');
  }, { cut: true, name: 'kingEnd' });
}

shots.sort((a, b) => a.start - b.start);
export const SHOTS = shots;
window.SHOTLIST = shots.map(s => ({ start: +s.start.toFixed(3), cut: s.cut, name: s.name }));
