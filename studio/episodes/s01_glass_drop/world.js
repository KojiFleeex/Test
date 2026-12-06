// Short S01 — "The Glass Drop That Survives a Hammer"
// World: royal hall (throne, columns, sun through windows), scholars' bench, glass furnace, x-ray void.
import { THREE, scene, cam, bloom, grade, renderer, envMap, W, H, clamp, lerp, prog, ease, easeOut, easeIn, hash, V, lerpV,
  canvasTex, M, add, box, cyl, sphere, makeParticles, card, billboard, camAt, project, missingCards } from '../../engine3d/core.js';
import { charSVG } from '../../engine3d/cast.js';
import { makeGlassMaterial, makeGlassDrop } from '../../engine3d/glass.js';
import * as P from '../../engine3d/props.js';

export const TL = window.TL;
const seg = (scene_, beat = 'a') => TL.segments.find(s => s.scene === scene_ && s.beat === beat);
const S = (sc, b = 'a') => seg(sc, b).start;
const word = (sc, b, w) => { const x = seg(sc, b).words.find(x => x.w.toLowerCase().replace(/[^a-z]/g, '').startsWith(w)); return x ? x.start : seg(sc, b).start; };

// ================= textures =================
const marble = canvasTex(512, 512, (g, w, h) => {
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = (x + y) % 2 ? '#B8A68A' : '#6A4A30'; g.fillRect(x * w / 4, y * h / 4, w / 4, h / 4);
  }
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(120,100,80,${Math.random() * .12})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - .5) * 80; y += (Math.random() - .5) * 80; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(70,55,40,.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); }
}, [10, 16]);
const stone = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4E3524'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
    const off = r % 2 ? w / 8 : 0; const l = 150 + Math.random() * 30;
    g.fillStyle = `rgb(${l * .95},${l * .78},${l * .55})`; g.fillRect(c * w / 4 + off + 3, r * h / 8 + 3, w / 4 - 6, h / 8 - 6);
  }
}, [6, 3]);
const carpetT = canvasTex(128, 512, (g, w, h) => {
  g.fillStyle = '#A3202A'; g.fillRect(0, 0, w, h); g.fillStyle = '#E8B53A'; g.fillRect(8, 0, 8, h); g.fillRect(w - 16, 0, 8, h);
  for (let y = 20; y < h; y += 64) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 22, y + 22); g.lineTo(w / 2, y + 44); g.lineTo(w / 2 - 22, y + 22); g.fill(); }
}, [1, 6]);
const brick = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5a2f22'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { const off = r % 2 ? 32 : 0; g.fillStyle = `hsl(${12 + Math.random() * 8},45%,${32 + Math.random() * 10}%)`; g.fillRect(c * 64 + off + 2, r * 32 + 2, 60, 28); }
}, [2, 2]);
const woodT = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#7A4E2D'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(40,20,5,${Math.random() * .25})`; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + 5, w * .6, y - 5, w, y); g.stroke(); }
});
const skyT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#101a3c'); gr.addColorStop(.6, '#1c2a5e'); gr.addColorStop(1, '#2c3f80'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });

// ================= hall =================
const hall = new THREE.Group(); scene.add(hall);
const winM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.2, 1.5), toneMapped: false });
scene.background = new THREE.Color('#2a1d14');
scene.fog = new THREE.Fog('#3a2a30', 12, 40);
const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 40), M('#fff', { map: marble, roughness: .35, envMapIntensity: .6 })), hall);
floor.rotation.x = -Math.PI / 2;
const carpet = add(new THREE.Mesh(new THREE.PlaneGeometry(3, 24), M('#fff', { map: carpetT, roughness: 1 })), hall);
carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, .01, 0);
const wallM = M('#fff', { map: stone, roughness: .9 });
const backWall = add(new THREE.Mesh(new THREE.PlaneGeometry(24, 12), wallM), hall); backWall.position.set(0, 6, -14);
for (const sd of [-1, 1]) {
  const sw = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 12), wallM), hall); sw.position.set(sd * 10, 6, 0); sw.rotation.y = -sd * Math.PI / 2;
  // tall windows with warm daylight
  for (let z = -10; z <= 10; z += 5) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 5), winM);
    win.position.set(sd * 9.97, 5.2, z + 2.5); win.rotation.y = -sd * Math.PI / 2; hall.add(win);
    const arch = new THREE.Mesh(new THREE.CircleGeometry(.9, 24, 0, Math.PI), winM);
    arch.position.set(sd * 9.97, 7.7, z + 2.5); arch.rotation.y = -sd * Math.PI / 2; hall.add(arch);
    box(.25, 5.4, .2, M('#5b4030'), sd * 9.9, 5.2, z + 2.5 - .95, .02, hall); box(.25, 5.4, .2, M('#5b4030'), sd * 9.9, 5.2, z + 2.5 + .95, .02, hall);
  }
  // columns
  for (let z = -10; z <= 10; z += 5) {
    cyl(.45, .5, 9, M('#D8CDB8', { roughness: .5 }), sd * 6.5, 4.5, z, 20, hall);
    box(1.3, .4, 1.3, M('#C9BCA4'), sd * 6.5, .2, z, .04, hall); box(1.3, .4, 1.3, M('#C9BCA4'), sd * 6.5, 8.9, z, .04, hall);
  }
}
// god rays from the right windows
const rayM = new THREE.MeshBasicMaterial({ color: '#FFD98A', transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
for (let z = -10; z <= 10; z += 5) {
  const r = new THREE.Mesh(new THREE.CylinderGeometry(.9, 2.2, 14, 16, 1, true), rayM);
  r.position.set(3.6, 2.6, z + 2.5); r.rotation.z = -1.0; hall.add(r);
}
// throne + dais + banners
box(7, .5, 4.5, M('#8E6B4A'), 0, .25, -12, .05, hall);
box(2.2, .25, 2, M('#A3202A'), 0, .62, -12, .05, hall);
box(2.2, 3.6, .4, M('#E2B13C', { metalness: .6, roughness: .3 }), 0, 2.3, -12.9, .08, hall);
box(1.7, 2.8, .2, M('#A3202A'), 0, 2.4, -12.65, .05, hall);
box(.35, 1.4, 1.6, M('#E2B13C', { metalness: .6, roughness: .3 }), -1.05, 1.2, -12.1, .05, hall);
box(.35, 1.4, 1.6, M('#E2B13C', { metalness: .6, roughness: .3 }), 1.05, 1.2, -12.1, .05, hall);
for (const x of [-4, 4]) { box(1.6, 4.5, .06, M('#A3202A'), x, 6.5, -13.9, .02, hall); const em = sphere(.4, M('#E8B53A', { metalness: .7, roughness: .3 }), x, 7, -13.8, hall); em.scale.z = .2; }
// chandelier glows
for (const z of [-6, 2]) { const c = sphere(.25, new THREE.MeshBasicMaterial({ color: '#FFD27A', toneMapped: false }), 0, 7.5, z, hall); const pl = new THREE.PointLight('#FFB45A', 18, 14, 1.6); pl.position.set(0, 7, z); hall.add(pl); }


// ================= set dressing (props.js) =================
{
  const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; hall.add(o); return o; };
  const L = Math.PI / 2, R = -Math.PI / 2;
  put(P.woodenBeams({ span: 20, count: 7, spacing: 4.5 }), 0, 10.6, 1);
  for (const z of [-6, 2]) put(P.chandelier({ radius: 1.3, drop: 3.1, light: false }), 0, 10.6, z);
  [-10, -5, 0, 5, 10].forEach((z, i) => {
    put(P.banner({ w: .9, h: 2.6, bottom: 'swallow', emblem: i % 2 ? 'fleur' : 'crown', color: i % 2 ? P.PAL.navy : P.PAL.red, seed: i }), -6.0, 7.8, z, L);
    put(P.banner({ w: .9, h: 2.6, bottom: 'swallow', emblem: i % 2 ? 'crown' : 'fleur', color: i % 2 ? P.PAL.red : P.PAL.navy, seed: i + 9 }), 6.0, 7.8, z, R);
  });
  for (const z of [-10, -5, 0]) { put(P.wallSconce({ arms: 2 }), -6.0, 2.7, z, L); put(P.wallSconce({ arms: 2 }), 6.0, 2.7, z, R); }
  for (const z of [-10, 10]) { put(P.torch(), -9.95, 3.0, z, L); put(P.torch(), 9.95, 3.0, z, R); }
  // throne end
  put(P.curtains({ w: 3.0, h: 5.6, color: P.PAL.crimson, gather: .3 }), 0, 7.4, -13.95);
  put(P.leadedWindow({ w: 2.2, h: 2.2, style: 'rose', glow: 1.6 }), 0, 8.4, -14);
  put(P.steps({ count: 2, w: 4.2, rise: .25, run: .35, carpet: '#A3202A', carpetW: 2.2 }), 0, 0, -9.05);
  for (const x of [-2.2, 2.2]) put(P.wallSconce({ arms: 3 }), x, 3.4, -13.95);
  put(P.suitOfArmor({ tabard: P.PAL.red }), -5.2, 0, -12.6); put(P.suitOfArmor({ tabard: P.PAL.navy, weapon: 'sword' }), 5.2, 0, -12.6);
  for (const x of [-3.1, 3.1]) put(P.pottedPlant({ kind: 'topiary', size: .9 }), x, .5, -10.3);
  put(P.tapestry({ w: 2.6, h: 3.2, emblem: 'sun' }), -7.6, 8.4, -13.95); put(P.tapestry({ w: 2.6, h: 3.2, emblem: 'tower', color: P.PAL.crimson, field2: '#7A1820' }), 7.6, 8.4, -13.95);
  put(P.stoneArchway({ w: 1.8, h: 3.2, depth: .5 }), -7.6, 0, -14); put(P.stoneArchway({ w: 1.8, h: 3.2, depth: .5 }), 7.6, 0, -14);
  for (const x of [-7.6, 7.6]) put(P.shieldDecor({ emblem: 'drop', c1: P.PAL.blue, c2: P.PAL.red }), x, 4.7, -13.9);
  // left (court) side
  for (const z of [-7.5, -2.5, 2.5]) put(P.curtains({ w: 2.0, h: 6.0 }), -9.95, 8.9, z, L);
  put(P.table({ w: 3, d: 1.1, items: true }), -4.4, 0, -7.2, L);
  put(P.chair({ style: 'bench', len: 2.6 }), -3.55, 0, -7.2, L); put(P.chair({ style: 'bench', len: 2.6 }), -5.25, 0, -7.2, L);
  put(P.rug({ w: 3, d: 4.5 }), -4.0, 0, -3.2);
  put(P.paintingFrame({ w: 1.1, h: 1.4 }), -9.95, 3.6, -5, L); put(P.shieldDecor({ emblem: 'fleur' }), -9.95, 3.8, 0, L);
  put(P.pottedPlant({ kind: 'fern' }), -5.6, 0, -0.6);
  // right side
  put(P.rug({ w: 3, d: 4.5, colors: ['#1F2F5C', '#9E1F2A', '#E3A93A', '#F0DDB0'] }), 4.0, 0, -4.6);
  put(P.table({ w: 1.6, d: .8, cloth: false, items: false, wood: '#5A3A22' }), 5.2, 0, -8.2);
  put(P.scrollPile({ count: 6 }), 5.0, .82, -8.2, .3); put(P.candleCluster({ count: 5, radius: .15, maxH: .3 }), 5.7, .82, -8.3);
  put(P.globe(), 4.3, 0, -6.6); put(P.scrollPile({ mode: 'basket' }), 6.0, 0, -9.3);
  put(P.paintingFrame({ subject: 'landscape', w: 1.4, h: 1.0 }), 9.95, 3.6, -5, R); put(P.pottedPlant({ kind: 'topiary' }), 5.6, 0, -0.6);
  // scholars
  put(P.table({ w: 1.4, d: .7, cloth: false, items: false }), 5.6, 0, 4.5); put(P.alchemySet(), 5.6, .82, 4.5);
  put(P.bookshelf({ w: 1.6, h: 2.3 }), 9.75, 0, 10.0, R); put(P.bookshelf({ seed: 44 }), 9.75, 0, 4.2, R);
  put(P.globe({ seed: 3 }), 8.4, 0, 4.4); put(P.scrollPile({ count: 10 }), 3.5, 0, 5.4, .4);
  put(P.chair({ style: 'stool' }), 5.0, 0, 5.6); put(P.pottedPlant({ kind: 'bush' }), 3.6, 0, 8.9);
  // furnace
  put(P.anvil(), -8.0, 0, 8.9, .4); put(P.toolRack({ w: 1.8 }), -9.95, 1.2, 9.6, L); put(P.firewoodPile({ rows: 4 }), -8.6, 0, 4.5);
  put(P.barrel(), -4.7, 0, 4.6); put(P.barrel({ lying: true, seed: 3 }), -4.4, 0, 3.6, .5);
  put(P.crate(), -8.9, 0, 3.0, .2); put(P.crate({ size: .5, seed: 2 }), -8.9, .7, 3.0, -.3); put(P.torch({ flameH: .3 }), -9.95, 2.8, 5.0, L);
  // front of hall
  put(P.suitOfArmor(), -3.0, 0, 10.5); put(P.suitOfArmor(), 3.0, 0, 10.5);
  for (const x of [-3, 3]) { put(P.crate({ size: .9 }), x, 0, 13.0); put(P.candleCluster({ count: 9 }), x, .9, 13.0); put(P.pottedPlant({ kind: 'cypress', size: 1.3 }), x * 1.53, 0, 12.4); }
}

// ---------- pedestal + glass drop ----------
const pedestal = new THREE.Group(); pedestal.position.set(0, 0, -3); hall.add(pedestal);
box(.9, 1.0, .7, M('#5A3A22', { map: woodT }), 0, .5, 0, .04, pedestal);
box(1.0, .06, .8, M('#2B2B5C'), 0, 1.03, 0, .02, pedestal);
const cushion = box(.5, .1, .4, M('#A3202A', { roughness: 1 }), 0, 1.1, 0, .05, pedestal);

function dropGeo(r = 1) {
  const pts = [];
  for (let a = -90; a <= 55; a += 5) { const t = a * Math.PI / 180; pts.push(new THREE.Vector2(Math.cos(t) * r, Math.sin(t) * r)); }
  const x0 = Math.cos(55 * Math.PI / 180) * r, y0 = Math.sin(55 * Math.PI / 180) * r;
  for (let i = 1; i <= 30; i++) { const k = i / 30; pts.push(new THREE.Vector2(lerp(x0, r * .025, Math.pow(k, .45)), y0 + k * r * 4.2)); }
  pts.push(new THREE.Vector2(0, y0 + r * 4.25));
  return new THREE.LatheGeometry(pts, 48);
}
const glassM = makeGlassMaterial(THREE, { envMap });
function makeDrop(r, ground = '#A3202A') { return makeGlassDrop(THREE, r, { envMap, ground, contactLight: [14, 12, 4] }); }
const dropA = makeDrop(.045); dropA.position.set(-.06, 1.2, 0); dropA.rotation.y = .4; pedestal.add(dropA);

// ---------- hammer (3D) ----------
const hammer = new THREE.Group(); hall.add(hammer);
const handle = cyl(.025, .03, 1.1, M('#6B4226', { map: woodT }), 0, 0, -.55, 12, hammer); handle.rotation.x = Math.PI / 2;
const head = box(.32, .16, .16, M('#5B6068', { metalness: .9, roughness: .35 }), 0, 0, -1.1, .02, hammer);
hammer.position.set(.12, 1.55, -1.95);
hammer.rotation.order = 'YXZ';
function hammerAngle(a, yaw = 0) { hammer.rotation.set(a, yaw, 0); }

// ---------- bench zone (scholars) ----------
const bench = new THREE.Group(); bench.position.set(6.2, 0, 7); hall.add(bench);
box(3.2, .12, 1.3, M('#7A4E2D', { map: woodT }), 0, .92, 0, .02, bench);
for (const [x, z] of [[-1.4, -.5], [1.4, -.5], [-1.4, .5], [1.4, .5]]) box(.12, .9, .12, M('#5A3A22'), x, .45, z, .02, bench);
// screw press
const press = new THREE.Group(); press.position.set(-.6, .98, 0); bench.add(press);
box(.7, .08, .5, M('#4A4F57', { metalness: .8, roughness: .4 }), 0, 0, 0, .02, press);
box(.08, .9, .08, M('#4A4F57', { metalness: .8, roughness: .4 }), -.3, .45, 0, .02, press); box(.08, .9, .08, M('#4A4F57', { metalness: .8, roughness: .4 }), .3, .45, 0, .02, press);
box(.7, .1, .14, M('#4A4F57', { metalness: .8, roughness: .4 }), 0, .9, 0, .02, press);
const screw = cyl(.03, .03, .8, M('#9AA0AA', { metalness: .9, roughness: .3 }), 0, .6, 0, 12, press);
const plate = box(.3, .05, .3, M('#9AA0AA', { metalness: .9, roughness: .3 }), 0, .4, 0, .01, press);
const crank = box(.6, .03, .03, M('#9AA0AA', { metalness: .9, roughness: .3 }), 0, 1.0, 0, .01, press);
const dropB = makeDrop(.045, '#7A4E2D'); dropB.contact.visible = false; dropB.position.set(-.6, 1.03, 0); bench.add(dropB);
const ironBar = box(.7, .05, .05, M('#3A3D44', { metalness: .8, roughness: .5 }), .9, 1.1, .1, .01, bench);
for (const x of [-1.3, 1.2]) {
  cyl(.04, .05, .25, M('#F4F0E0'), x, 1.1, -.45, 12, bench);
  const fl = sphere(.035, new THREE.MeshBasicMaterial({ color: '#FFC35A', toneMapped: false }), x, 1.26, -.45, bench); fl.scale.y = 1.8;
  const pl = new THREE.PointLight('#FFB04A', 2.2, 4, 1.8); pl.position.set(x, 1.4, -.45); bench.add(pl);
}
// bookshelf
box(.4, 2.6, 2.4, M('#5A3A22', { map: woodT }), 3.5, 1.3, -1.6 + 1.6, .03, bench);
['#8E1E1C', '#2F5FB3', '#E8B53A', '#2F6B4F', '#6E4AA8', '#C8302E', '#2B9C9C'].forEach((c, i) => { for (let r = 0; r < 3; r++) box(.25, .32, .1, M(c), 3.35, .5 + r * .8, -.9 + i * .26 + r * .03, .01, bench); });

// ---------- furnace zone ----------
const furn = new THREE.Group(); furn.position.set(-6.4, 0, 7); hall.add(furn);
box(2.2, 2.4, 1.6, M('#fff', { map: brick }), 0, 1.2, -.6, .05, furn);
const mouth = new THREE.Mesh(new THREE.CircleGeometry(.45, 24), new THREE.MeshBasicMaterial({ color: '#FF8A2A', toneMapped: false })); mouth.position.set(0, 1.1, .21); furn.add(mouth);
const furnL = new THREE.PointLight('#FF7A1A', 25, 7, 1.5); furnL.position.set(0, 1.1, .8); furn.add(furnL);
const bucket = cyl(.38, .32, .55, M('#7A4E2D', { map: woodT }), 1.4, .28, .8, 24, furn);
const water = new THREE.Mesh(new THREE.CircleGeometry(.34, 32), M('#3A7BD5', { roughness: .1, metalness: .2, envMapIntensity: 2 })); water.rotation.x = -Math.PI / 2; water.position.set(1.4, .5, .8); furn.add(water);
const rod = cyl(.015, .015, 1.6, M('#555', { metalness: .9 }), 1.0, 1.55, .8, 8, furn); rod.rotation.z = 1.1;
const gobM = new THREE.MeshBasicMaterial({ color: '#FFB347', toneMapped: false });
const gob = sphere(.06, gobM, 1.4, 1.2, .8, furn);
const gobL = new THREE.PointLight('#FF9A3A', 4, 2.5, 1.8); furn.add(gobL);

// ================= x-ray void =================
const voidG = new THREE.Group(); voidG.position.set(0, 100, 0); scene.add(voidG);
const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })); voidG.add(sky);
const xrShellM = makeGlassMaterial(THREE, { tint: '#9FD3FF', ground: '#2A3550', alphaCenter: .08, edgeDark: .6, rimIntensity: 2.2, windowSize: .25, opacity: 1 });
const xr = new THREE.Group(); voidG.add(xr);
const xrShell = new THREE.Mesh(dropGeo(2), xrShellM); xrShell.rotation.z = -Math.PI / 2; xr.add(xrShell);
const coreM = new THREE.MeshBasicMaterial({ color: '#FF8A2A', transparent: true, opacity: .9, toneMapped: false });
const xrCore = new THREE.Mesh(dropGeo(1.55), coreM); xrCore.rotation.z = -Math.PI / 2; xr.add(xrCore);
const xrL = new THREE.PointLight('#FF8A3A', 25, 20, 1.5); xr.add(xrL);
const xrFill = new THREE.PointLight('#8FC8FF', 15, 30, 1.2); xrFill.position.set(-4, 5, 6); voidG.add(xrFill);
// compression arrows (blue, pointing inward)
const arrows = [];
const arrM = new THREE.MeshBasicMaterial({ color: '#4FB3FF', toneMapped: false });
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * Math.PI * 2;
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .7, 8), arrM); shaft.position.y = .55; g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(.15, .3, 12), arrM); tip.rotation.x = Math.PI; tip.position.y = .1; g.add(tip);
  g.dir = a; xr.add(g); arrows.push(g);
}
// spring
const springCurve = new (class extends THREE.Curve { getPoint(t) { const a = t * Math.PI * 2 * 7; return new THREE.Vector3(-1.2 + t * 2.4, Math.cos(a) * .5, Math.sin(a) * .5); } })();
const spring = new THREE.Mesh(new THREE.TubeGeometry(springCurve, 300, .06, 8), new THREE.MeshStandardMaterial({ color: '#FFE08A', emissive: '#FF6A00', emissiveIntensity: 1.2, metalness: .6, roughness: .3 })); xr.add(spring);
const tailRing = new THREE.Mesh(new THREE.TorusGeometry(.35, .06, 12, 48), new THREE.MeshBasicMaterial({ color: '#FF3B3B', toneMapped: false })); tailRing.rotation.y = Math.PI / 2; xr.add(tailRing);
const xrHammer = new THREE.Group(); voidG.add(xrHammer);
cyl(.12, .12, 3, M('#6B4226', { map: woodT }), 0, 1.5, 0, 12, xrHammer); box(1.4, .7, .7, M('#5B6068', { metalness: .9, roughness: .35 }), 0, 3.1, 0, .05, xrHammer);

// ================= particles =================
const sparks = makeParticles(160, { color: '#FFC861', size: .03 });
const steam = makeParticles(160, { color: '#FFFFFF', size: .07, additive: false, opacity: .3 });
const dust = makeParticles(700, { color: '#CFE8FF', size: .006, opacity: .7 });
const motes = makeParticles(300, { color: '#FFE2A0', size: .03, opacity: .6 });
const shardGeo = new THREE.TetrahedronGeometry(.011);
const shardM = new THREE.MeshPhysicalMaterial({ color: '#E6F4FF', roughness: .05, metalness: 0, envMap, envMapIntensity: 3, transparent: true, opacity: .85 });
const shards = new THREE.InstancedMesh(shardGeo, shardM, 700); shards.frustumCulled = false; scene.add(shards); shards.visible = false;
const flashL = new THREE.PointLight('#DDF0FF', 0, 3, 2); scene.add(flashL);
const crackM = new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 1, toneMapped: false, clippingPlanes: [new THREE.Plane(new THREE.Vector3(1, 0, 0), 0)] });
const crack = new THREE.Mesh(dropGeo(.0455), crackM); crack.rotation.z = -Math.PI / 2; crack.visible = false;
const tailTip = new THREE.Mesh(new THREE.CylinderGeometry(.002, .004, .05, 8), glassM); scene.add(tailTip); tailTip.visible = false;
const bullet = new THREE.Group(); scene.add(bullet); bullet.visible = false;
cyl(.012, .012, .05, M('#C9A04A', { metalness: 1, roughness: .25 }), 0, 0, 0, 16, bullet).rotation.z = Math.PI / 2;
const bt = new THREE.Mesh(new THREE.ConeGeometry(.012, .03, 16), M('#B87333', { metalness: 1, roughness: .25 })); bt.rotation.z = -Math.PI / 2; bt.position.x = .04; bullet.add(bt);

// ================= lights =================
scene.add(new THREE.HemisphereLight('#FFE7C4', '#2A2230', .3));
const coolFill = new THREE.DirectionalLight('#6f86c9', .5); coolFill.position.set(-10, 6, 8); scene.add(coolFill);
const sun = new THREE.DirectionalLight('#FFD58A', 2.4);
sun.position.set(14, 12, 4); sun.target.position.set(0, 0, 0); scene.add(sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
scene.add(sun);
const keyL = new THREE.SpotLight('#FFF1D6', 0, 6, .5, .6, 1.5); scene.add(keyL); scene.add(keyL.target);

// ================= cast =================
const C = {};
const placements = {
  king: [0, .5, -12], prince: [0, 0, 2], guard: [.2, 0, -1.7], sci: [6.0, 0, 6.2], sci2: [7.0, 0, 6.3],
  court1: [-1.9, 0, -4.2], court2: [-2.7, 0, -3.3], court3: [-1.9, 0, -2.3], court4: [1.9, 0, -4.2], court5: [2.7, 0, -3.2],
};
const roleOf = { court4: 'court3', court5: 'court2' };
for (const k in placements) { C[k] = card(k === 'king' ? 1.9 : 1.7); C[k].hgt = k === 'king' ? 1.9 : 1.7; C[k].position.set(...placements[k]); C[k].role = roleOf[k] || k; C[k].home = V(...placements[k]); }
function look(k, expr, pose = 'idle') { C[k].setLook(`${C[k].role}|${expr}|${pose}`); }
export function neededCards() { return [...missingCards].map(k => { const [r, e, p] = k.split('|'); return [k, charSVG(r, e, p)]; }); }
export { charSVG };

// ================= state reset =================
function reset(t) {
  if (shots._restoreA) { shots._restoreA(); shots._restoreA = null; }
  if (shots._restoreB) { shots._restoreB(); shots._restoreB = null; }
  hall.visible = true; voidG.visible = false;
  for (const k in C) { C[k].visible = true; C[k].position.copy(C[k].home); C[k].rotation.set(0, 0, 0); C[k].scale.setScalar(1); look(k, 'neutral'); }
  hammer.visible = false; sparks.visible = steam.visible = dust.visible = false; shards.visible = false; crack.visible = false; tailTip.visible = false; bullet.visible = false;
  motes.visible = true; P.updateProps(hall, t); pliers.visible = false;
  motes.update(i => { const ph = (t * .03 + hash(i)) % 1; return [(hash(i + 1) - .5) * 16, .3 + hash(i + 2) * 6 + Math.sin(t * .5 + i) * .1, -12 + ph * 24]; });
  flashL.intensity = 0; keyL.intensity = 0; bloom.strength = BLOOM; bloom.threshold = 1.05; bloom.radius = .3;
  dropA.visible = true; dropB.visible = true; dropB.position.set(-.6, 1.03, 0); dropB.rotation.set(0, 0, 0); dropB.scale.setScalar(1);
  press.visible = true; plate.position.y = .4; crank.rotation.y = 0; screw.position.y = .6; ironBar.position.set(.9, 1.1, .1); ironBar.rotation.set(0, 0, 0);
  gob.visible = true; gob.scale.set(1, 1, 1); gob.position.set(1.4, 1.2, .8); gobL.position.copy(gob.position); gobL.intensity = 4;
  for (const a of arrows) a.visible = false; spring.visible = false; tailRing.visible = false; xrHammer.visible = false;
  xr.scale.setScalar(1); xr.position.set(0, 0, 0); xr.rotation.set(0, 0, 0); xrCore.scale.setScalar(1); coreM.color.set('#FF8A2A'); xrShellM.opacity = 1; xrL.intensity = 25;
  renderer.toneMappingExposure = GR.exposure; const gu = grade.uniforms; gu.contrast.value = GR.contrast; gu.sat.value = GR.sat; gu.gain.value = GR.gain; gu.gamma.value = GR.gamma; gu.vignette.value = GR.vignette; gu.tint.value.set(...GR.tint); scene.fog.near = 12; scene.fog.far = 40;
}
const BLOOM = .2;
export const GR = { exposure: .8, contrast: 1.4, sat: 1.25, gain: 1.04, gamma: 1.08, vignette: .45, tint: [1.0, 1.0, 1.0] };
const hideCourt = () => { for (const k of ['court1', 'court2', 'court3', 'court4', 'court5', 'guard']) C[k].visible = false; };
const bob = (t, s = 1, f = 9) => Math.abs(Math.sin(t * f)) * .04 * s;
function wpos(obj) { return obj.getWorldPosition(new THREE.Vector3()); }
function shakeCam(amount, t) { cam.position.x += (hash(t * 91) - .5) * amount; cam.position.y += (hash(t * 57 + 3) - .5) * amount; }
function burst(p, t, t0, origin, n, speed, grav, life, spread = 1) {
  p.visible = true;
  p.update(i => {
    if (i >= n) return null;
    const dt = t - t0 - hash(i + 7) * .05; if (dt < 0 || dt > life) return null;
    const a = hash(i) * Math.PI * 2, b = (hash(i + 3) - .3) * Math.PI * spread, v = speed * (.4 + hash(i + 5));
    return [origin.x + Math.cos(a) * Math.cos(b) * v * dt, origin.y + Math.sin(b) * v * dt - grav * dt * dt, origin.z + Math.sin(a) * Math.cos(b) * v * dt];
  });
}
const dropAPos = () => wpos(dropA);

// ================= shots =================
const shots = [];
const shot = (start, fn, cut = false) => shots.push({ start, fn, cut });
const ASP = W / H, TAN = f => Math.tan(f * Math.PI / 360);
// frame a character face like the references: head = w of frame width, eyes at `eye` of frame height from top
function faceCam(k, { w = .45, eye = .3, fov = 32, yaw = 0, pitch = .05, dx = 0 } = {}) {
  const c = C[k], h = c.hgt * c.scale.y;
  const head = c.position.clone().add(V(0, h * .744, 0)), hw = h * .324;
  const d = hw / (w * 2 * TAN(fov) * ASP);
  const frameH = 2 * d * TAN(fov);
  const lk = head.clone().add(V(dx, -(.5 - eye) * frameH, 0));
  return { pos: V(head.x + Math.sin(yaw) * d, lk.y + Math.sin(pitch) * d, head.z + Math.cos(yaw) * d), look: lk, fov };
}
// frame an object of size `size` (m) to `frac` of frame width
function objCam(p, size, frac, { fov = 32, yaw = 0, pitch = .15, up = 0 } = {}) {
  const d = size / (frac * 2 * TAN(fov) * ASP);
  return { pos: V(p.x + Math.sin(yaw) * Math.cos(pitch) * d, p.y + Math.sin(pitch) * d, p.z + Math.cos(yaw) * Math.cos(pitch) * d), look: p.clone().add(V(0, up, 0)), fov };
}
const go = (c, roll = 0) => camAt(c.pos, c.look, c.fov, roll);
const mixCam = (a, b, k) => ({ pos: lerpV(a.pos, b.pos, k), look: lerpV(a.look, b.look, k), fov: lerp(a.fov, b.fov, k) });
const push = (c, k) => ({ pos: lerpV(c.pos, c.look, k), look: c.look, fov: c.fov }); // dolly toward target by fraction k
const drift = (t, a = .01) => V(Math.sin(t * .7) * a, Math.sin(t * .9 + 1) * a * .6, 0); // gentle handheld
const DROP_TAIL = .045 * 4.25;

// ---------------- HOOK ----------------
const hitHook = word('hook', 'a', 'hammer') + .15;
function hammerSwing(t, hit, wind = .35) { // angle: raised 1.7 -> strike -.36, small bounce after hit
  if (t < hit - wind) return 1.7;
  if (t < hit) return lerp(1.7, -.36, easeIn(prog(t, hit - wind, wind)));
  return -.36 + Math.sin((t - hit) * 30) * .05 * Math.exp(-(t - hit) * 8);
}
function hitFX(t, hit, p, n = 140, speed = 1.2) {
  if (t < hit) return;
  burst(sparks, t, hit, p.clone().add(V(0, .04, 0)), n, speed, 1.3, .6);
  flashL.position.copy(p).add(V(0, .12, .15)); flashL.intensity = 6 * Math.exp(-(t - hit) * 12);
  if (t - hit < .22) shakeCam(.025, t);
}
shot(0, (T, t) => { // drop macro, guard + raised hammer behind it
  reset(t); const p = dropAPos();
  hammer.visible = true; hammerAngle(1.7); look('guard', 'angry', 'raise');
  for (const k of ['court1', 'court2', 'court3']) C[k].visible = false;
  const a = -.35 + T * .12;
  const c = objCam(p.clone().add(V(.06, 0, 0)), .26, .62, { fov: 30, yaw: Math.PI + a, pitch: .12 });
  go(push(c, T * .05));
  keyL.intensity = 5; keyL.position.set(p.x + .5, p.y + .9, p.z - .4); keyL.target.position.copy(p);
});
shot(1.75, (T, t) => { // tilt up to the furious guard winding up
  reset(t); hammer.visible = true; hammerAngle(lerp(1.5, 1.85, prog(T, 0, .9)));
  look('guard', 'angry', 'raise');
  const c = faceCam('guard', { w: .42, eye: .36, fov: 34, yaw: -.5 + T * .15, pitch: -.1 });
  go(push(c, T * .08));
});
shot(hitHook - .2, (T, t) => { // side close-up: the hit
  reset(t); const p = dropAPos();
  hammer.visible = true; hammerAngle(hammerSwing(t, hitHook, .2)); look('guard', 'angry', 'strike');
  for (const k of ['court1', 'court2', 'court3']) C[k].visible = false;
  const c = objCam(p.clone().add(V(.03, .1, 0)), .5, .8, { fov: 34, yaw: 1.45 - T * .1, pitch: .1 });
  go(push(c, T * .06)); hitFX(t, hitHook, p);
  keyL.intensity = 5; keyL.position.set(p.x + .6, p.y + .8, p.z + .4); keyL.target.position.copy(p);
}, true);

// ---------------- ARRIVE ----------------
shot(S('arrive'), (T, t) => { // aerial crane down through the chandelier into the hall
  reset(t); C.guard.visible = false;
  const k = ease(prog(T, 0, 1.7));
  camAt(V(lerp(1.5, .6, k), lerp(9, 3.2, k), lerp(9, 5, k)), V(0, lerp(1, 1.6, k), -9), 46, lerp(.08, 0, k));
  C.prince.position.set(0, bob(t, 1, 6), lerp(3, 1.2, prog(T, 0, 1.7))); look('prince', 'smug', 'carry');
});
shot(S('arrive') + 1.65, (T, t) => { // over-the-shoulder walk to the king
  reset(t); C.guard.visible = false;
  const pz = lerp(1.2, -5, prog(t, S('arrive') + 1.65, 2.6));
  C.prince.position.set(0, bob(t, 1, 6), pz); look('prince', 'smug', 'carry');
  for (const k of ['court1', 'court3', 'court4']) look(k, 'smug');
  camAt(V(.75, 1.75, pz + 2.3), V(-.1, 1.35, pz - 6), 40);
});

// ---------------- LAUGH ----------------
shot(S('laugh'), (T, t) => {
  reset(t); C.guard.visible = false;
  for (const k of ['court1', 'court2', 'court3', 'court4', 'court5']) { look(k, 'laugh', 'laugh'); C[k].position.y = bob(t + C[k].home.x, 1.4, 11); C[k].rotation.z = Math.sin(t * 9 + C[k].home.x) * .05; }
  C.prince.position.set(0, 0, -5.2); look('prince', 'worried', 'carry');
  camAt(V(-.2 + T * .12, 1.5, -.6 - T * .3), V(-2.0, 1.15, -3.4), 42);
});
shot(S('laugh', 'b'), (T, t) => {
  reset(t); look('king', 'laugh', 'laugh'); C.king.position.y = .5 + bob(t, 1.2, 10);
  const c = faceCam('king', { w: .42, eye: .32, fov: 34, yaw: .15 - T * .1 });
  go(push(c, T * .12));
});

// ---------------- KING / SWING ----------------
shot(S('king'), (T, t) => {
  reset(t); look('king', 'smug', 'point');
  const c = faceCam('king', { w: .38, eye: .3, fov: 34, yaw: -.2 + T * .08 });
  go(push(c, T * .1));
});
shot(S('king') + 1.1, (T, t) => { // guard pops into frame, hammer on shoulder in foreground
  reset(t);
  const k = easeOut(prog(T, 0, .6));
  C.guard.position.set(lerp(1.6, .2, k), 0, -1.7); look('guard', 'smug', 'carry');
  hammer.visible = true; hammer.position.set(C.guard.position.x - .05, 1.5, -1.75); hammerAngle(1.25);
  for (const k2 of ['court4', 'court5']) look(k2, 'smug');
  camAt(V(1.3 - T * .1, 1.45, 1.2 - T * .2), V(.1, 1.15, -2.6), 40);
  hammer.position.x += 0; // keep
});
const hitSwing = word('swing', 'a', 'swung') + .2;
shot(S('swing'), (T, t) => { // low angle wind-up
  reset(t); const p = dropAPos();
  look('guard', 'angry', 'raise'); hammer.visible = true; hammerAngle(hammerSwing(t, hitSwing, .3));
  const c = faceCam('guard', { w: .3, eye: .42, fov: 40, yaw: .9, pitch: -.35, dx: -.35 });
  go(push(c, T * .1), .06);
});
shot(hitSwing - .05, (T, t) => {
  reset(t); const p = dropAPos();
  look('guard', 'angry', 'strike'); hammer.visible = true; hammerAngle(hammerSwing(t, hitSwing, .3));
  const c = objCam(p.clone().add(V(0, .12, 0)), .6, .75, { fov: 36, yaw: 1.2 + T * .1, pitch: .12 });
  go(push(c, T * .05)); hitFX(t, hitSwing, p, 160, 1.4);
}, true);

// ---------------- INTACT ----------------
shot(S('intact'), (T, t) => { // orbit the unharmed drop
  reset(t); const p = dropAPos(); C.guard.visible = false;
  for (const k of ['court1', 'court2', 'court3']) look(k, 'shocked');
  const c = objCam(p.clone().add(V(.06, 0, 0)), .3, .6, { fov: 30, yaw: .5 + T * .35, pitch: .3 });
  go(c);
  keyL.intensity = 6; keyL.position.set(p.x - .4, p.y + .7, p.z + .6); keyL.target.position.copy(p);
});
shot(S('intact') + .95, (T, t) => { // pull back: drop in front, shocked court behind
  reset(t); const p = dropAPos(); C.guard.visible = false;
  for (const k of ['court1', 'court2', 'court3', 'court4', 'court5']) look(k, 'shocked');
  const k = easeOut(prog(T, 0, .9));
  camAt(V(p.x + .55 + k * .2, p.y + .12, p.z + lerp(.45, .9, k)), V(p.x - .6, p.y + .1, p.z - .9), 38);
});

// ---------------- AGAIN ----------------
const hitsAgain = seg('again').words.filter(w => w.w.toLowerCase().startsWith('again')).map(w => w.start + .1);
shot(S('again'), (T, t) => { // top-down hit 1
  reset(t); const p = dropAPos();
  hammer.visible = true; hammerAngle(hammerSwing(t, hitsAgain[0], .25)); look('guard', 'angry', t < hitsAgain[0] ? 'raise' : 'strike');
  camAt(V(p.x + .35, p.y + 1.6 - T * .15, p.z + .35), p, 40, T * .1);
  hitFX(t, hitsAgain[0], p);
});
shot((hitsAgain[1] || S('again') + 1.2) - .35, (T, t) => { // sweating guard, hit 2
  reset(t); const p = dropAPos(); const h2 = hitsAgain[1] || S('again') + 1.2;
  hammer.visible = true; hammerAngle(hammerSwing(t, h2, .25)); look('guard', 'worried', t < h2 ? 'raise' : 'strike');
  const c = faceCam('guard', { w: .36, eye: .32, fov: 36, yaw: -.7, dx: -.15 });
  go(push(c, T * .1)); hitFX(t, h2, p);
}, true);

// ---------------- SCIENTISTS ----------------
shot(S('sci'), (T, t) => {
  reset(t);
  look('sci', 'angry', 'hips'); look('sci2', 'angry', 'shrug');
  C.sci.position.y = Math.abs(Math.sin(t * 14)) * .02; C.sci2.position.y = Math.abs(Math.sin(t * 13 + 1)) * .02;
  const k = easeOut(prog(T, 0, .35)); // whip-pan in
  const mid = V(6.5, 1.0, 6.25);
  camAt(V(6.5 + lerp(-2.5, 0, k) + T * .05, 1.5, 10.6 - T * .25), mid.clone().add(V(lerp(-3, 0, k), .1, 0)), 42);
  steam.visible = true;
  steam.update(i => { if (i > 80) return null; const who = i % 2 ? C.sci : C.sci2; const d = ((t * .9 + hash(i)) % 1); const sd = hash(i + 4) > .5 ? 1 : -1;
    return [who.position.x + sd * (.3 + d * .35), 1.55 + d * .5, who.position.z + .05]; });
});

// ---------------- TESTS ----------------
const tPress = word('tests', 'a', 'press') - .1, tDrop = word('tests', 'a', 'dropped') - .1, tIron = word('tests', 'a', 'iron') - .2;
shot(S('tests'), (T, t) => { // press tilt-down
  reset(t); const b = wpos(bench);
  const k = ease(prog(t, tPress - .4, .9));
  plate.position.y = lerp(.4, .09, k); screw.position.y = lerp(.6, .29, k); crank.position.y = lerp(1.0, .69, k); crank.rotation.y = k * 9;
  const pp = V(b.x - .6, 1.25, b.z);
  camAt(V(pp.x + .45, lerp(2.1, 1.55, ease(prog(T, 0, 1.2))), pp.z + 1.1), V(pp.x, lerp(1.6, 1.12, ease(prog(T, 0, 1.2))), pp.z), 38);
  look('sci', 'angry', 'hold');
}, true);
shot(tDrop, (T, t) => { // high angle: follow the drop falling to the floor
  reset(t); const b = wpos(bench);
  dropB.visible = false;
  const g = 9.8, y0 = 1.5, tt = T - .1;
  let y = y0; if (tt > 0) { const tf = Math.sqrt(2 * (y0 - .03) / g); if (tt < tf) y = y0 - .5 * g * tt * tt; else { const tb = tt - tf; y = .03 + Math.max(0, 1.2 * tb - .5 * g * tb * tb); } }
  const tmp = dropA.parent; scene.attach(dropA);
  const p0 = V(b.x - 1.9, y, b.z + .6); dropA.position.copy(p0); dropA.contact.visible = false; dropA.rotation.set(0, t * 3, Math.min(tt, .5) * 3);
  shots._restoreA = () => { tmp.attach(dropA); dropA.position.set(-.06, 1.2, 0); dropA.rotation.set(0, .4, 0); dropA.contact.visible = true; };
  C.sci.position.set(p0.x - .5, 0, p0.z - .6); look('sci', 'angry', 'strike');
  camAt(V(p0.x + .6, Math.max(.9, y + .9), p0.z + 1.0), V(p0.x, Math.max(.1, y - .1), p0.z), 42);
  if (tt > .52) burst(sparks, t, tDrop + .1 + .52, V(p0.x, .04, p0.z), 50, .6, 1.0, .4);
}, true);
shot(tIron, (T, t) => { // iron strike close-up
  reset(t); const p = wpos(dropB);
  const hitT = tIron + .3;
  ironBar.position.set(-.45, 1.1 + (t < hitT ? lerp(.45, .02, easeIn(prog(t, hitT - .25, .25))) : .02), 0); ironBar.rotation.z = t < hitT ? .6 : .1;
  const c = objCam(p.clone().add(V(.05, .08, 0)), .55, .8, { fov: 36, yaw: .35 + T * .1, pitch: .25 });
  go(c); hitFX(t, hitT, p, 120, 1.0);
  look('sci', 'angry', 'strike');
}, true);
shot(S('tests', 'b'), (T, t) => { // gleaming drop in front, worried scientists behind
  reset(t); const p = wpos(dropB);
  look('sci', 'worried', 'shrug'); look('sci2', 'worried', 'idle');
  const k = ease(prog(T, 0, 1.4));
  press.visible = false;
  camAt(V(p.x + .5, p.y + .25 + k * .1, p.z + lerp(2.2, 2.8, k)), V(p.x + .45, p.y + .3, p.z - .8), 44);
  keyL.intensity = 4; keyL.position.set(p.x + .3, p.y + .6, p.z + .5); keyL.target.position.copy(p);
});

// ---------------- DIVE + MAKE ----------------
shot(S('dive'), (T, t) => {
  reset(t); const p = dropAPos(); hideCourt();
  const k = easeIn(prog(T, 0, 1.15));
  const c = objCam(p.clone().add(V(-.02, 0, 0)), .2, .55, { fov: 32, yaw: .6, pitch: .15 });
  go(push(c, k * .85));
  keyL.intensity = 6; keyL.position.set(p.x + .3, p.y + .6, p.z + .5); keyL.target.position.copy(p);
  bloom.strength = BLOOM + k * .2;
});
const tDrip = word('make', 'a', 'dripping') + .2;
shot(S('make'), (T, t) => { // wide furnace with the glassmaker
  reset(t); const f = wpos(furn);
  C.sci2.position.set(f.x + .4, 0, f.z + 1.1); look('sci2', 'smug', 'hold');
  camAt(V(f.x + 2.6 - T * .15, 1.6, f.z + 4.2 - T * .25), V(f.x + .7, 1.0, f.z + .4), 40);
  furnL.intensity = 25 + Math.sin(t * 17) * 3;
});
shot(tDrip - .55, (T, t) => { // tilt down with the gob into the water
  reset(t); const f = wpos(furn);
  C.sci2.position.set(f.x + .4, 0, f.z + 1.1); look('sci2', 'smug', 'hold');
  const st = prog(t, tDrip - .6, .6);
  gob.scale.set(1 - st * .3, 1 + st * 1.5, 1 - st * .3);
  let gy = 1.2 - st * .08; if (t > tDrip) { const d = t - tDrip; gy = 1.12 - 4.9 * d * d; }
  const hitW = tDrip + Math.sqrt((1.12 - .5) / 4.9);
  gob.position.y = Math.max(.5, gy); gob.visible = t < hitW;
  gobL.position.copy(gob.position); gobL.intensity = t < hitW ? 5 : 3 * Math.exp(-(t - hitW) * 3);
  const w0 = wpos(water);
  const gw = wpos(gob);
  camAt(V(w0.x + .6, Math.max(.95, gw.y + .35), w0.z + 1.3), V(w0.x, Math.max(.45, gw.y - .1), w0.z), 40);
  if (t > hitW) {
    steam.visible = true;
    steam.update(i => { const d = t - hitW - hash(i) * .5; if (d < 0) return null; return [w0.x + (hash(i + 1) - .5) * .4 * (1 + d), w0.y + d * (.4 + hash(i + 2) * .8), w0.z + (hash(i + 3) - .5) * .4 * (1 + d)]; });
    burst(sparks, t, hitW, w0, 40, .7, 2.5, .5);
  }
  furnL.intensity = 25 + Math.sin(t * 17) * 3;
});

// ---------------- INSIDE (x-ray, drop vertical, tail up) ----------------
const tShrink = S('inside', 'b'), tSqueeze = S('inside', 'c'), tSpring = S('inside', 'd');
const tCrackNot = word('inside', 'c', 'nothing');
const VP = V(0, 100, 0);
function xray(t, { freeze = 1, shrink = 0, arrowsOn = false, springOn = false } = {}) {
  hall.visible = false; voidG.visible = true; motes.visible = false; for (const k in C) C[k].visible = false;
  xr.rotation.z = Math.PI / 2;
  xrShellM.color.set('#FFB070').lerp(new THREE.Color('#9FD3FF'), freeze); xrShellM.opacity = 1;
  xrCore.scale.setScalar(1 - .12 * shrink); coreM.color.set('#FFB347').lerp(new THREE.Color('#FF3B1F'), shrink);
  if (arrowsOn) arrows.forEach((g, i) => {
    const ak = arrowsOn === true ? 1 : arrowsOn; g.visible = true;
    const r = 2.9 + (1 - ak) * 2 + Math.sin(t * 6 + i) * .08;
    g.position.set(Math.cos(g.dir) * r * .9 - .2, Math.sin(g.dir) * r, 0); g.rotation.set(0, 0, g.dir - Math.PI / 2); g.scale.setScalar(Math.max(.01, ak));
  });
  if (springOn) { spring.visible = true; const tr = Math.sin(t * 60) * .015; spring.scale.set(.7 + Math.sin(t * 3) * .05, 1, 1); spring.position.set(-.2 + tr, tr, 0); xrL.intensity = 25 + Math.sin(t * 20) * 8; }
}
// whole drop, shell freezing
shot(S('inside'), (T, t) => {
  reset(t); xray(t, { freeze: prog(t, S('inside') + .2, 1.6) });
  const a = -.4 + T * .1;
  camAt(V(Math.sin(a) * 17, 100 + 4.5, Math.cos(a) * 17), V(0, 100 + 3.6, 0), 40);
});
shot(S('inside') + 1.7, (T, t) => { // bulb close, crust thickening, from above
  reset(t); xray(t, { freeze: 1 });
  camAt(V(3.5 - T * .3, 100 + 6 - T * .4, 6.5), V(0, 100 + .3, 0), 40, -.05);
});
shot(tShrink, (T, t) => { // core shrinking (side, push in)
  reset(t); xray(t, { shrink: ease(prog(t, tShrink + 1.0, 2.2)) });
  camAt(V(-1 + T * .3, 100 + 1.0, lerp(12, 9.5, ease(prog(T, 0, 1.9)))), V(0, 100 + .6, 0), 40);
});
shot(tShrink + 1.9, (T, t) => { // low orbit, core turning red
  reset(t); xray(t, { shrink: ease(prog(t, tShrink + 1.0, 2.2)) });
  const a = .9 - T * .25;
  camAt(V(Math.sin(a) * 9, 100 - 2.5 + T * .3, Math.cos(a) * 9), V(0, 100 + .5, 0), 40);
});
shot(tSqueeze, (T, t) => { // arrows squeezing
  reset(t); xray(t, { shrink: 1, arrowsOn: easeOut(prog(t, tSqueeze, .5)) });
  const a = -.3 + T * .12;
  camAt(V(Math.sin(a) * 13, 100 + 1.5, Math.cos(a) * 13), V(0, 100 + .4, 0), 40);
});
shot(tCrackNot - .7, (T, t) => { // giant hammer bounces off
  reset(t); xray(t, { shrink: 1, arrowsOn: true });
  xrHammer.visible = true;
  const h = tCrackNot - .1;
  const ang = t < h ? lerp(-Math.PI / 2 + 1.3, -Math.PI / 2, easeIn(prog(t, h - .45, .45))) : -Math.PI / 2 + Math.min(1.3, (t - h) * 3.5);
  xrHammer.position.set(-5.6, 100 + .2, 0); xrHammer.rotation.set(0, 0, ang);
  camAt(V(-1.5 + T * .2, 100 + 1.6, 14 - T * .3), V(-1.6, 100 + .6, 0), 40);
  if (t > h) { burst(sparks, t, h, V(-2.3, 100 + .2, 0), 160, 4, 4, .7); if (t - h < .2) shakeCam(.1, t); }
}, true);
shot(tSpring, (T, t) => { // spring macro, loaded
  reset(t); xray(t, { shrink: 1, springOn: true });
  camAt(V(1.6 - T * .2, 100 + 1.8, 5.2 - T * .3), V(0, 100, 0), 40, .05);
});
shot(tSpring + 1.55, (T, t) => { // worried scientist reaction (back in the hall)
  reset(t); look('sci', 'worried', 'idle');
  const c = faceCam('sci', { w: .42, eye: .3, fov: 34, yaw: .3 - T * .1 });
  go(push(c, T * .1));
});

// ---------------- TAIL ----------------
shot(S('tail'), (T, t) => { // dolly up the drop to the tail
  reset(t); xray(t, { shrink: 1 });
  const k = ease(prog(T, 0, 1.6));
  camAt(V(2.5, 100 + lerp(.5, 7.2, k), 7), V(0, 100 + lerp(1, 8.2, k), 0), 40);
});
shot(S('tail', 'b') - .1, (T, t) => { // ECU on the tail tip with the red ring
  reset(t); xray(t, { shrink: 1 });
  tailRing.visible = true; tailRing.position.set(8.2, 0, 0); tailRing.scale.setScalar(1.6 + Math.sin(t * 10) * .15);
  camAt(V(1.3 - T * .2, 100 + 10.2, 3.0 - T * .3), V(0, 100 + 8.0, 0), 40);
  bloom.strength = .3;
});

// ---------------- SNAP ----------------
const tSnap = word('snap', 'a', 'snapped') + .15;
const pliers = new THREE.Group(); scene.add(pliers); pliers.visible = false;
for (const sd of [-1, 1]) { const j = box(.012, .006, .14, M('#3A3D44', { metalness: .8, roughness: .4 }), 0, sd * .006, -.06, .002, pliers); j.rotation.x = sd * .12; box(.014, .012, .09, M('#B3262B'), 0, sd * .016, -.17, .004, pliers).rotation.x = sd * .3; }
function holdDrop(b) {
  const p = V(b.x - .35, 1.2, b.z + .35);
  scene.attach(dropB); dropB.position.copy(p); dropB.rotation.set(0, .2, .25);
  shots._restoreB = () => { bench.attach(dropB); };
  press.visible = false;
  C.sci.position.set(p.x - .15, 0, p.z - 1.3);
  return p;
}
shot(S('snap'), (T, t) => { // MCU: scientist holds the drop at eye level
  reset(t); const p = holdDrop(wpos(bench));
  look('sci', 'smug', 'hold'); look('sci2', 'worried');
  const c = faceCam('sci', { w: .4, eye: .28, fov: 34, yaw: .45 - T * .08, dx: .05 });
  go(push(c, T * .08));
  keyL.intensity = 4; keyL.position.set(p.x + .5, p.y + .8, p.z + .6); keyL.target.position.copy(p);
});
shot(tSnap - .9, (T, t) => { // pliers insert, snap
  reset(t); const p = holdDrop(wpos(bench));
  look('sci', t > tSnap ? 'shocked' : 'neutral', 'hold');
  const tip = dropB.localToWorld(V(DROP_TAIL - .02, 0, 0));
  pliers.visible = true; pliers.position.copy(tip).add(V(0, 0, .01)); pliers.rotation.set(0, .2, t > tSnap ? .5 : lerp(.0, .1, prog(t, tSnap - .3, .3)));
  if (t > tSnap) { tailTip.visible = true; const d = t - tSnap; tailTip.position.set(tip.x + .02 + d * .1, tip.y - 4.9 * d * d, tip.z); tailTip.rotation.z = d * 8; burst(sparks, t, tSnap, tip, 30, .3, .5, .3); }
  const c = objCam(p.clone().add(V(.08, .02, 0)), .3, .8, { fov: 32, yaw: .25 + T * .05, pitch: .12 });
  go(push(c, T * .05));
  keyL.intensity = 5; keyL.position.set(p.x + .5, p.y + .8, p.z + .6); keyL.target.position.copy(p);
});

// ---------------- BOOM ----------------
const tBoom = S('boom') + .25;
function shardsAt(p, d, slow = 1) {
  shards.visible = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
  for (let i = 0; i < 700; i++) {
    const a = hash(i) * Math.PI * 2, bb = (hash(i + 1) - .5) * Math.PI, v = .3 + hash(i + 2) * .9;
    const dir = V(Math.cos(a) * Math.cos(bb), Math.sin(bb), Math.sin(a) * Math.cos(bb));
    const pos = p.clone().add(V(hash(i + 3) * .2 - .05, 0, 0)).addScaledVector(dir, v * d).add(V(0, -2 * d * d * slow, 0));
    q.setFromEuler(new THREE.Euler(d * 20 * hash(i + 4), d * 15 * hash(i + 5), 0)); sc.setScalar(.5 + hash(i + 6) * 1.5);
    m4.compose(pos, q, sc); shards.setMatrixAt(i, m4);
  }
  shards.instanceMatrix.needsUpdate = true;
}
shot(S('boom'), (T, t) => { // crack front races to the bulb, then explosion with shocked face
  reset(t); const p = holdDrop(wpos(bench));
  look('sci', 'shocked', 'hold');
  const c = objCam(p.clone().add(V(.06, .06, 0)), .45, .75, { fov: 34, yaw: .3, pitch: .1 });
  go(push(c, T * .04));
  if (t < tBoom) {
    crack.visible = true; dropB.add(crack);
    const xw = lerp(DROP_TAIL, -.05, ease(prog(t, S('boom'), .25)));
    const pw = dropB.localToWorld(V(xw, 0, 0));
    const nrm = V(1, 0, 0).applyQuaternion(dropB.getWorldQuaternion(new THREE.Quaternion()));
    crackM.clippingPlanes[0].setFromNormalAndCoplanarPoint(nrm, pw);
    flashL.position.copy(pw).add(V(0, .08, .1)); flashL.intensity = 1.5;
  } else {
    dropB.visible = false; const d = t - tBoom;
    shardsAt(p, d); burst(dust, t, tBoom, p, 700, .5, .3, 3, 1);
    flashL.position.copy(p).add(V(0, .1, .15)); flashL.intensity = 6 * Math.exp(-d * 6);
    bloom.strength = BLOOM + .25 * Math.exp(-d * 4);
    if (d < .35) shakeCam(.02, t);
  }
}, true);
shot(S('boom', 'b'), (T, t) => { // slow-motion race: shards beat the bullet
  reset(t); const p = holdDrop(wpos(bench)); dropB.visible = false;
  const d = (t - tBoom) * .25 + .55;
  shardsAt(p, d, 0); dust.visible = true; burst(dust, tBoom + d, tBoom, p, 700, .5, 0, 3, 1);
  bullet.visible = true; bullet.position.set(p.x - .36 + T * .14, p.y + .1, p.z + .2); bullet.rotation.set(T * 6, 0, 0);
  look('sci', 'shocked', 'shrug');
  camAt(V(p.x - .2 + T * .08, p.y + .15, p.z + .9), V(p.x - .2 + T * .1, p.y + .08, p.z), 34, -.05);
  flashL.position.copy(p).add(V(0, .1, .2)); flashL.intensity = 2;
});
shot(seg('boom', 'b').end + .05, (T, t) => { // hard cut: the king, shocked (callback to his laugh)
  reset(t); look('king', 'shocked', 'shrug');
  const c = faceCam('king', { w: .5, eye: .3, fov: 34, yaw: -.1 });
  go(push(c, .1 + T * .2));
  motes.visible = true;
}, true);

for (const s of shots) { const f = s.fn; s.fn = (T, t) => { f(T, t); for (const k in C) if (C[k].visible) billboard(C[k]); }; }
shots.sort((a, b) => a.start - b.start);
export const SHOTS = shots;
