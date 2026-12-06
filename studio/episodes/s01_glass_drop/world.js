// Short S01 — "The Glass Drop That Survives a Hammer"
// World: royal hall (throne, columns, sun through windows), scholars' bench, glass furnace, x-ray void.
import { THREE, scene, cam, bloom, grade, renderer, envMap, W, H, clamp, lerp, prog, ease, easeOut, easeIn, hash, V, lerpV,
  canvasTex, M, add, box, cyl, sphere, makeParticles, card, billboard, camAt, project, missingCards } from '../../engine3d/core.js';
import { charSVG } from '../../engine3d/cast.js';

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
const glassM = new THREE.MeshPhysicalMaterial({ color: '#7FC4E8', metalness: 0, roughness: .08, transparent: true, opacity: .55, envMap, envMapIntensity: .35, clearcoat: .4, clearcoatRoughness: .1, ior: 1.5, specularIntensity: .5, side: THREE.FrontSide, depthWrite: false });
function makeDrop(r) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(dropGeo(r), glassM); body.rotation.z = -Math.PI / 2; g.add(body);
  g.body = body; return g;
}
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
const dropB = makeDrop(.045); dropB.position.set(-.6, 1.03, 0); bench.add(dropB);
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
const xrShellM = new THREE.MeshPhysicalMaterial({ color: '#9FD3FF', roughness: .1, transparent: true, opacity: .28, envMap, envMapIntensity: .3, clearcoat: .3, side: THREE.FrontSide, depthWrite: false });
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
for (const k in placements) { C[k] = card(k === 'king' ? 1.9 : 1.7); C[k].position.set(...placements[k]); C[k].role = roleOf[k] || k; C[k].home = V(...placements[k]); }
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
  motes.visible = true;
  motes.update(i => { const ph = (t * .03 + hash(i)) % 1; return [(hash(i + 1) - .5) * 16, .3 + hash(i + 2) * 6 + Math.sin(t * .5 + i) * .1, -12 + ph * 24]; });
  flashL.intensity = 0; keyL.intensity = 0; bloom.strength = BLOOM; bloom.threshold = 1.05; bloom.radius = .3;
  dropA.visible = true; dropB.visible = true; dropB.position.set(-.6, 1.03, 0); dropB.rotation.set(0, 0, 0); dropB.scale.setScalar(1);
  press.visible = true; plate.position.y = .4; crank.rotation.y = 0; screw.position.y = .6; ironBar.position.set(.9, 1.1, .1); ironBar.rotation.set(0, 0, 0);
  gob.visible = true; gob.scale.set(1, 1, 1); gob.position.set(1.4, 1.2, .8); gobL.position.copy(gob.position); gobL.intensity = 4;
  for (const a of arrows) a.visible = false; spring.visible = false; tailRing.visible = false; xrHammer.visible = false;
  xr.scale.setScalar(1); xr.position.set(0, 0, 0); xr.rotation.set(0, 0, 0); xrCore.scale.setScalar(1); coreM.color.set('#FF8A2A'); xrShellM.opacity = .28; xrL.intensity = 25;
  renderer.toneMappingExposure = GR.exposure; const gu = grade.uniforms; gu.contrast.value = GR.contrast; gu.sat.value = GR.sat; gu.gain.value = GR.gain; gu.gamma.value = GR.gamma; gu.vignette.value = GR.vignette; gu.tint.value.set(...GR.tint); scene.fog.near = 18; scene.fog.far = 46;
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

// 0 HOOK: extreme close-up of the drop, hammer slams down, nothing happens
const hitHook = word('hook', 'a', 'hammer') + .15;
shot(0, (T, t) => {
  reset(t);
  const p = dropAPos();
  const a = .9 + T * .15, dd = (t < hitHook ? .5 - T * .03 : .5 + easeOut(prog(t, hitHook, .5)) * .45);
  hideCourt();
  camAt(V(p.x + Math.sin(a) * dd, p.y + .1, p.z + Math.cos(a) * dd), p.clone().add(V(.04, .03, 0)), 34);
  keyL.intensity = 6; keyL.position.set(p.x + .6, p.y + .8, p.z + .5); keyL.target.position.copy(p);
  hammer.visible = true;
  const k = prog(t, hitHook - .45, .45);
  hammerAngle(lerp(1.6, -.36, easeIn(k)), Math.PI);
  hammer.position.set(p.x, p.y + .05 + .385, p.z - 1.03);
  if (t > hitHook) {
    hammerAngle(-.36 + Math.sin((t - hitHook) * 30) * .06 * Math.exp(-(t - hitHook) * 8), Math.PI);
    burst(sparks, t, hitHook, p.clone().add(V(0, .05, 0)), 120, .9, 1.2, .6);
    flashL.position.copy(p).add(V(0, .1, .1)); flashL.intensity = 30 * Math.exp(-(t - hitHook) * 12);
    if (t - hitHook < .25) shakeCam(.02, t);
  }
});
// 1 ARRIVE: flying down the carpet toward the throne
shot(S('arrive'), (T, t) => {
  reset(t);
  const k = ease(prog(T, 0, 4.3));
  camAt(V(Math.sin(T * .3) * .4, lerp(4.2, 2.2, k), lerp(12, 1.5, k)), V(0, lerp(1.2, 1.6, k), -10), 44);
  C.prince.position.set(0, bob(t, 1, 6), lerp(3, -5.5, prog(T, 0, 4.3)));
  look('prince', 'smug', 'carry');
  look('king', 'neutral'); C.guard.visible = false;
  for (const k2 of ['court1', 'court2', 'court3', 'court4', 'court5']) look(k2, 'neutral');
});
// 2 LAUGH a: courtiers burst out laughing
shot(S('laugh'), (T, t) => {
  reset(t);
  C.guard.visible = false;
  camAt(V(-.6 + T * .1, 1.55, 1.4 - T * .2), V(-1.9, 1.25, -3.6), 40);
  for (const k2 of ['court1', 'court2', 'court3', 'court4', 'court5']) { look(k2, 'laugh', 'laugh'); C[k2].position.y = bob(t + hash(k2.length), 1.4, 11); C[k2].rotation.z = Math.sin(t * 9 + k2.length) * .04; }
});
// 2b LAUGH b: the king laughs too (close)
shot(S('laugh', 'b'), (T, t) => {
  reset(t);
  camAt(V(.25, 2.45 - T * .05, -8.6 - T * .15), V(0, 2.05, -12), 36);
  look('king', 'laugh', 'laugh'); C.king.position.y = .5 + bob(t, 1.2, 10);
});
// 3 KING orders a hammer: guard marches in with the 3D hammer on shoulder
shot(S('king'), (T, t) => {
  reset(t);
  const p = dropAPos();
  camAt(V(2.6 - T * .12, 1.5, 1.4 - T * .1), V(.4, 1.15, -2.6), 42);
  const k = easeOut(prog(T, .3, 1.4));
  C.guard.position.set(lerp(2.4, .2, k), bob(t, 1, 7) * (k < 1 ? 1 : 0), -1.7);
  look('guard', 'smug', 'carry');
  hammer.visible = true; hammer.position.set(C.guard.position.x + .05, 1.45, -1.75); hammerAngle(1.2);
  look('court4', 'smug'); look('court5', 'smug');
});
// 4 SWING
const hitSwing = word('swing', 'a', 'swung') + .2;
shot(S('swing'), (T, t) => {
  reset(t);
  const p = dropAPos();
  camAt(V(2.7, 1.15, -1.9 + (t - S('swing')) * .05), V(.1, 1.35, -2.3), 54, .06);
  look('guard', 'angry', t < hitSwing ? 'raise' : 'strike');
  hammer.visible = true; hammer.position.set(.12, 1.55, -1.95);
  hammerAngle(t < hitSwing ? lerp(1.8, -.36, easeIn(prog(t, hitSwing - .3, .3))) : -.36);
  if (t > hitSwing) { burst(sparks, t, hitSwing, p, 160, 1.4, 1.4, .7); flashL.position.copy(p).add(V(0, .15, .15)); flashL.intensity = 40 * Math.exp(-(t - hitSwing) * 10); if (t - hitSwing < .3) shakeCam(.05, t); }
}, true);
// 5 INTACT: macro on the unharmed drop, courtiers' jaws drop behind
shot(S('intact'), (T, t) => {
  reset(t);
  const p = dropAPos();
  camAt(V(p.x - .28 + T * .03, p.y + .06, p.z + .2), p, 30);
  keyL.intensity = 8; keyL.position.set(p.x - .4, p.y + .6, p.z + .6); keyL.target.position.copy(p);
  C.guard.visible = false; hideCourt();
});
// 6 AGAIN: two more hits on "again", wider shot, guard sweating
shot(S('again'), (T, t) => {
  reset(t);
  const p = dropAPos();
  const hits = seg('again').words.filter(w => w.w.toLowerCase().startsWith('again')).map(w => w.start + .1);
  camAt(V(-1.7 + T * .15, 1.6, -1.2), V(0, 1.15, -3), 42);
  let ang = 1.6, last = -9;
  for (const h of hits) { if (t > h - .25) { ang = t < h ? lerp(1.6, -.36, easeIn(prog(t, h - .25, .25))) : -.36 + Math.min(1, (t - h) * 2) * 1.9; last = t > h ? h : last; } }
  hammer.visible = true; hammer.position.set(.12, 1.55, -1.95); hammerAngle(Math.min(1.6, ang));
  look('guard', 'worried', ang > .5 ? 'raise' : 'strike');
  if (last > 0 && t - last < .7) { burst(sparks, t, last, p, 140, 1.2, 1.4, .6); flashL.position.copy(p).add(V(0, .1, .2)); flashL.intensity = 30 * Math.exp(-(t - last) * 10); if (t - last < .2) shakeCam(.04, t); }
  for (const k2 of ['court1', 'court2', 'court3']) look(k2, 'shocked');
});
// 7 SCIENTISTS furious (close-up, steam)
shot(S('sci'), (T, t) => {
  reset(t);
  camAt(V(7.4 - T * .05, 1.6, 8.6 - T * .25), V(6.5, 1.35, 6.2), 40);
  look('sci', 'angry', 'hips'); look('sci2', 'angry', 'shrug');
  C.sci.position.y = Math.abs(Math.sin(t * 14)) * .02; C.sci2.position.y = Math.abs(Math.sin(t * 13 + 1)) * .02;
});
// 8 TESTS: press / drop / iron (cut on the words)
const tPress = word('tests', 'a', 'press') - .1, tDrop = word('tests', 'a', 'dropped') - .1, tIron = word('tests', 'a', 'iron') - .2;
shot(S('tests'), (T, t) => {
  reset(t);
  const b = wpos(bench);
  camAt(V(b.x - .3, 1.45, b.z + .9 - T * .1), V(b.x - .6, 1.12, b.z), 34);
  const k = ease(prog(t, tPress - .4, .9));
  plate.position.y = lerp(.4, .09, k); screw.position.y = lerp(.6, .29, k); crank.position.y = lerp(1.0, .69, k); crank.rotation.y = k * 9;
  look('sci', 'angry', 'hold');
}, true);
shot(tDrop, (T, t) => {
  reset(t);
  const b = wpos(bench);
  dropB.visible = false;
  // drop falls from bench height to the marble floor and bounces
  const g = 9.8, y0 = 1.6, tt = T - .15;
  let y = y0; if (tt > 0) { const tf = Math.sqrt(2 * (y0 - .02) / g); if (tt < tf) y = y0 - .5 * g * tt * tt; else { const tb = tt - tf; y = .02 + Math.max(0, 1.4 * tb - .5 * g * tb * tb); } }
  dropA.visible = true;
  const p0 = V(b.x - 1.9, y, b.z + .6);
  const tmp = dropA.parent; scene.attach(dropA); dropA.position.copy(p0); dropA.rotation.set(0, t * 4, t * 2);
  camAt(V(p0.x + .6, .35, p0.z + .9), V(p0.x, .3, p0.z), 40);
  if (tt > .52 && tt < 1.2) { burst(sparks, t, tDrop + .15 + .52, V(p0.x, .03, p0.z), 50, .6, 1.0, .4); }
  shots._restoreA = () => { tmp.attach(dropA); dropA.position.set(-.06, 1.2, 0); dropA.rotation.set(0, .4, 0); };
}, true);
shot(tIron, (T, t) => {
  reset(t);
  const b = wpos(bench), p = wpos(dropB);
  camAt(V(p.x + .25, p.y + .25, p.z + .55), p, 34);
  const hitT = tIron + .3;
  ironBar.position.set(.9 - 1.5 + .4, 1.1 + (t < hitT ? lerp(.5, .02, easeIn(prog(t, hitT - .25, .25))) : .02), .0);
  ironBar.rotation.z = t < hitT ? .6 : .1;
  ironBar.position.x = -.4; ironBar.position.z = 0;
  if (t > hitT) { burst(sparks, t, hitT, p, 120, 1.0, 1.3, .6); flashL.position.copy(p).add(V(0, .1, .1)); flashL.intensity = 25 * Math.exp(-(t - hitT) * 10); if (t - hitT < .2) shakeCam(.02, t); }
  look('sci', 'angry', 'strike');
}, true);
// 9 TESTS b: drop didn't care
shot(S('tests', 'b'), (T, t) => {
  reset(t);
  const p = wpos(dropB);
  camAt(V(p.x + .9 - T * .25, p.y + .45 - T * .08, p.z + 1.4 - T * .35), p, 36);
  look('sci', 'worried', 'shrug'); look('sci2', 'worried', 'idle');
});
// 10 DIVE into the glass
shot(S('dive'), (T, t) => {
  reset(t);
  const p = dropAPos();
  const k = easeIn(prog(T, 0, 1.15));
  hideCourt();
  camAt(lerpV(V(p.x + .3, p.y + .1, p.z + .35), V(p.x + .07, p.y + .015, p.z + .07), k), p, lerp(34, 22, k));
  keyL.intensity = 8; keyL.position.set(p.x + .3, p.y + .6, p.z + .5); keyL.target.position.copy(p);
  C.guard.visible = false;
  bloom.strength = BLOOM + k * .25;
});
// 11 MAKE: molten glass drips into cold water
const tDrip = word('make', 'a', 'dripping') + .2, tWater = word('make', 'a', 'water');
shot(S('make'), (T, t) => {
  reset(t);
  const f = wpos(furn);
  camAt(V(f.x + 2.6 + T * .06, 1.35, f.z + 3.0 - T * .15), V(f.x + 1.1, .8, f.z + .6), 40);
  // gob stretches then falls
  const st = prog(t, tDrip - .6, .6);
  gob.scale.set(1 - st * .3, 1 + st * 1.5, 1 - st * .3);
  let gy = 1.2 - st * .08;
  if (t > tDrip) { const d = t - tDrip; gy = 1.12 - 4.9 * d * d; }
  const hitW = tDrip + Math.sqrt((1.12 - .5) / 4.9);
  gob.position.y = Math.max(.5, gy); gob.visible = t < hitW;
  gobL.position.copy(gob.position); gobL.intensity = t < hitW ? 5 : 3 * Math.exp(-(t - hitW) * 3);
  if (t > hitW) {
    steam.visible = true;
    const w0 = wpos(water);
    steam.update(i => { const d = t - hitW - hash(i) * .5; if (d < 0) return null; return [w0.x + (hash(i + 1) - .5) * .5 * (1 + d), w0.y + d * (.4 + hash(i + 2) * .8), w0.z + (hash(i + 3) - .5) * .5 * (1 + d)]; });
  }
  furnL.intensity = 25 + Math.sin(t * 17) * 3;
});
// 12–15 INSIDE (x-ray void)
const tShrink = S('inside', 'b'), tSqueeze = S('inside', 'c'), tSpring = S('inside', 'd');
const tCrackNot = word('inside', 'c', 'nothing');
shot(S('inside'), (T, t) => {
  reset(t);
  hall.visible = false; voidG.visible = true; motes.visible = false;
  const vp = V(0, 100, 0);
  const a = -.5 + (t - S('inside')) * .06;
  const dist = 11.5 - (t - S('inside')) * .08;
  camAt(V(Math.sin(a) * dist + 1.5, 100 + 1.5, Math.cos(a) * dist), V(1.6, 100, 0), 42);
  // shell freezes (orange -> icy blue from outside)
  const fr = prog(t, S('inside') + .3, 1.6);
  xrShellM.color.set('#FFB070').lerp(new THREE.Color('#9FD3FF'), fr);
  xrShellM.opacity = .28 + .1 * fr;
  // core shrinks & cools
  const sk = ease(prog(t, tShrink + 1.6, 1.8));
  xrCore.scale.setScalar(1 - .12 * sk);
  coreM.color.set('#FFB347').lerp(new THREE.Color('#FF3B1F'), sk);
  // compression arrows
  if (t > tSqueeze) {
    const ak = easeOut(prog(t, tSqueeze, .5));
    arrows.forEach((g, i) => {
      g.visible = true;
      const pump = Math.sin(t * 6 + i) * .08;
      const r = 2.9 + (1 - ak) * 2 + pump;
      g.position.set(Math.cos(g.dir) * r * .9 - .2, Math.sin(g.dir) * r, 0);
      g.rotation.set(0, 0, g.dir - Math.PI / 2);
      g.scale.setScalar(ak);
    });
  }
  // hammer bounces off the shell
  if (t > tCrackNot - .5 && t < tSpring) {
    xrHammer.visible = true;
    const hk = prog(t, tCrackNot - .5, .4);
    const ang = t < tCrackNot - .1 ? lerp(1.2, 0, easeIn(hk)) : Math.min(1.2, (t - (tCrackNot - .1)) * 3);
    xrHammer.position.set(-1.2, 100 + 2.0, 0); xrHammer.rotation.set(0, 0, ang + .25);
    if (t > tCrackNot - .1) { burst(sparks, t, tCrackNot - .1, V(-2.1, 100 + 1.3, 0), 160, 4, 4, .7); if (t - tCrackNot < .2) shakeCam(.08, t); }
  }
  // spring (loaded energy)
  if (t > tSpring) {
    spring.visible = true;
    const tremble = Math.sin(t * 60) * .015;
    spring.scale.set(.7 + Math.sin(t * 3) * .05, 1, 1); spring.position.set(-.2 + tremble, tremble, 0);
    xr.position.x = tremble * 2; xrL.intensity = 25 + Math.sin(t * 20) * 8;
    coreM.color.set('#FF3B1F');
  }
});
// 16 TAIL: camera slides to the weak spot
shot(S('tail'), (T, t) => {
  reset(t);
  hall.visible = false; voidG.visible = true; motes.visible = false;
  xrShellM.color.set('#9FD3FF'); xrShellM.opacity = .38; xrCore.scale.setScalar(.88); coreM.color.set('#FF3B1F');
  const k = ease(prog(T, 0, 1.6));
  camAt(V(lerp(2, 7.5, k), 100 + lerp(2.5, 1.2, k), lerp(8, 3.2, k)), V(lerp(1.5, 8, k), 100, 0), 40);
  tailRing.visible = t > S('tail', 'b');
  tailRing.position.set(8.2, 0, 0); tailRing.scale.setScalar(1 + Math.sin(t * 10) * .12);
  bloom.strength = .3;
});
// 17 SNAP: scientist holds the drop, pliers on the tail
const tSnap = word('snap', 'a', 'snapped') + .15;
shot(S('snap'), (T, t) => {
  reset(t);
  const b = wpos(bench);
  const p = V(b.x - .35, 1.15, b.z + .35);
  dropB.visible = true; scene.attach(dropB); dropB.position.copy(p); dropB.rotation.set(0, .3, .15);
  const k = ease(prog(T, 0, 4.4));
  press.visible = false;
  camAt(V(p.x + lerp(.8, .28, k), p.y + lerp(.25, .08, k), p.z + lerp(1.4, .55, k)), p.clone().add(V(-.06, lerp(.18, .04, k), 0)), lerp(40, 32, k));
  look('sci', t > tSnap ? 'shocked' : 'neutral', 'hold'); C.sci.position.set(p.x - .55, 0, p.z - 1.0);
  look('sci2', 'worried'); look('court1', 'neutral');
  keyL.intensity = 6; keyL.position.set(p.x + .5, p.y + .8, p.z + .6); keyL.target.position.copy(p);
  if (t > tSnap) {
    tailTip.visible = true; const d = t - tSnap;
    const tip = dropB.localToWorld(V(.19, 0, 0)); tailTip.position.set(tip.x + d * .1, tip.y - 4.9 * d * d, tip.z); tailTip.rotation.z = d * 8;
  }
  shots._restoreB = () => { bench.attach(dropB); };
});
// 18 BOOM: crack front races to the bulb, drop explodes into dust
const tBoom = S('boom') + .25;
shot(S('boom'), (T, t) => {
  reset(t);
  const b = wpos(bench);
  const p = V(b.x - .35, 1.15, b.z + .35);
  scene.attach(dropB); dropB.position.copy(p); dropB.rotation.set(0, .3, .15);
  press.visible = false;
  camAt(V(p.x + .4, p.y + .1, p.z + .7), p.clone().add(V(.05, .06, 0)), 32);
  look('sci', 'shocked', 'hold'); C.sci.position.set(p.x - .55, 0, p.z - 1.0);
  // slow-motion crack front (white) from tail to bulb
  const ck = prog(t, S('boom'), .3);
  if (t < tBoom) {
    crack.visible = true; dropB.add(crack); crack.position.set(0, 0, 0);
    crackM.clippingPlanes[0].normal.set(1, 0, 0);
    const xTail = .19, xBulb = -.05;
    const xw = lerp(xTail, xBulb, ease(ck));
    const pw = dropB.localToWorld(V(xw, 0, 0));
    const nrm = V(1, 0, 0).applyQuaternion(dropB.getWorldQuaternion(new THREE.Quaternion()));
    crackM.clippingPlanes[0].setFromNormalAndCoplanarPoint(nrm, pw);
    flashL.position.copy(pw); flashL.intensity = 4;
  } else {
    dropB.visible = false;
    const d = t - tBoom;
    shards.visible = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 700; i++) {
      const a = hash(i) * Math.PI * 2, bb = (hash(i + 1) - .5) * Math.PI, v = .3 + hash(i + 2) * .9;
      const dir = V(Math.cos(a) * Math.cos(bb), Math.sin(bb), Math.sin(a) * Math.cos(bb));
      const pos = p.clone().add(V(hash(i + 3) * .2 - .05, 0, 0)).addScaledVector(dir, v * d).add(V(0, -2 * d * d, 0));
      q.setFromEuler(new THREE.Euler(d * 20 * hash(i + 4), d * 15 * hash(i + 5), 0)); sc.setScalar(.5 + hash(i + 6) * 1.5);
      m4.compose(pos, q, sc); shards.setMatrixAt(i, m4);
    }
    shards.instanceMatrix.needsUpdate = true;
    burst(dust, t, tBoom, p, 700, .5, .3, 3, 1);
    flashL.position.copy(p); flashL.intensity = 15 * Math.exp(-d * 6);
    bloom.strength = BLOOM + .25 * Math.exp(-d * 4);
    if (d < .35) shakeCam(.02, t);
  }
  shots._restoreB = () => { bench.attach(dropB); };
}, true);
// 19 FASTER THAN A BULLET: slow-motion, bullet loses the race against the shards
shot(S('boom', 'b'), (T, t) => {
  reset(t);
  const b = wpos(bench);
  const p = V(b.x - .35, 1.15, b.z + .35);
  dropB.visible = false;
  const d = (t - tBoom) * .25 + .55; // slow-mo continuation
  shards.visible = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < 700; i++) {
    const a = hash(i) * Math.PI * 2, bb = (hash(i + 1) - .5) * Math.PI, v = .3 + hash(i + 2) * .9;
    const dir = V(Math.cos(a) * Math.cos(bb), Math.sin(bb), Math.sin(a) * Math.cos(bb));
    const pos = p.clone().addScaledVector(dir, v * d);
    q.setFromEuler(new THREE.Euler(d * 20 * hash(i + 4), d * 15 * hash(i + 5), 0)); sc.setScalar(.5 + hash(i + 6) * 1.5);
    m4.compose(pos, q, sc); shards.setMatrixAt(i, m4);
  }
  shards.instanceMatrix.needsUpdate = true;
  dust.visible = true; burst(dust, tBoom + d, tBoom, p, 700, .5, .0, 3, 1);
  bullet.visible = true; bullet.position.set(p.x - .36 + T * .14, p.y + .1, p.z + .2); bullet.rotation.set(T * 6, 0, 0);
  press.visible = false;
  camAt(V(p.x - .2 + T * .08, p.y + .15, p.z + .9), V(p.x - .2 + T * .1, p.y + .08, p.z), 34, -.05);
  bloom.strength = .3; flashL.position.copy(p); flashL.intensity = 6;
  look('sci', 'shocked', 'shrug'); C.sci.position.set(p.x - .55, 0, p.z - 1.0);
});

for (const s of shots) { const f = s.fn; s.fn = (T, t) => { f(T, t); for (const k in C) if (C[k].visible) billboard(C[k]); }; }
export const SHOTS = shots;
