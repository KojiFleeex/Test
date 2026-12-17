// pigeonworld.js - the WORLD / SET of "How A Pigeon Saved 194 Soldiers" (shorts/pigeon/REGIE.md) as an outdoor diorama on a garden table.
// Forest pocket (bowl) with shattered trees, foxhole rims and the Y-TREE, a ridge ring with German helmets, the American battery hill (guns +
// U.S. crate), two forest WING panels standing as a tent over a wooden WALKWAY with a brass band (they fold out flat like book pages),
// the pigeon LOFT with a round entry hole, earth FOUNTAINS (clods + leaf cards + smoke), instanced American soldiers (pocket + column).
// Obeys stories/pigeon_layout.js. Pure function of the voice frame f:  const W = buildPigeonWorld(scene, look, { renderer }); W.update(f)
import * as THREE from "three";
import * as P from "./props.js";
import { buildTabletop } from "./tabletop.js";
import { buildOutdoor } from "./outdoor.js";
import { studioEnv } from "./reflect.js";
import { canvasTex, woodTile, noiseTile, Bag, bagMats } from "./worldkit.js";
import { BOARD, PK, RIDGE, BAT, heightAt, YT, MJ, BK, WR, LOFT, WALK, WING, GUNS, USCRATE, BRANCH, IMPACTS, FIRE, T, K, END, cl, sm, ramp } from "./stories/pigeon_layout.js";
const PI = Math.PI, TAU = PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (i, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
const bump = (f, a, b, c, d) => ramp(f, a, b) * (1 - ramp(f, c, d));
export const LIFT = { a: 161, b: 200 };   // canopy-lift window (voice frames) = the KS shot in stories/pigeon.js
export const OLIVE = "#6b6b3a", OLIVE_D = "#55552e", FELDGRAU = "#5d6670", FELDGRAU_L = "#aab3ba";   // V2: light field grey only in the encirclement top shot (LIFT), V1 colour elsewhere
const LEAF = ["#4f6b2e", "#5d7a32", "#6f8a3a", "#56702c", "#a8952e", "#c0862e", "#8a5a2a", "#7d8f35"];

export function buildPigeonWorld(scene, look, { renderer } = {}) {
  const t0 = performance.now();
  const world = new THREE.Group(); world.name = "pigeonWorld"; scene.add(world);
  const env = renderer ? studioEnv(renderer) : null;
  const C = { world, env, B: new Bag(bagMats()), R: P.rng(1918), ups: [], W: {}, A: {} };
  const { W } = C;
  buildGround(C); buildTrees(C); buildYTree(C); buildBranchTree(C); buildFoxholes(C);
  buildWalkway(C); buildWings(C); buildLoft(C); buildBattery(C); buildGermans(C); buildSoldiers(C); buildFountains(C);
  const BP = C.B.build(world) || {};
  // V2 (ChatGPT 5): the canopy lifts off like a diorama lid for the encirclement top shot, so the ring of helmets reads (cut back = canopy back)
  if (BP.leaf) C.ups.push((f) => { const on = f >= LIFT.a && f < LIFT.b, u = on ? ramp(f, LIFT.a + 1, LIFT.a + 9) : 0; BP.leaf.position.y = 12 * u; BP.leaf.visible = u < 0.6; });   // quick lift, gone before its shadow can smear across the board
  // ------------------------------------------------ miniature: tabletop skirts + garden + golden rim
  const TTop = buildTabletop(scene, { clipRoot: null, heightAt, bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY, resin: [], outdoor: true, pencil: null, pots: [] });
  const OD = buildOutdoor(scene, look, { bounds: [BOARD.x0, BOARD.x1, BOARD.z0, BOARD.z1], tableY: BOARD.tableY });
  const goldM = new THREE.MeshPhysicalMaterial({ color: "#d6a84c", metalness: 0.85, roughness: 0.3, clearcoat: 0.4, emissive: new THREE.Color("#3a2406"), emissiveIntensity: 0.35 });
  if (env) { goldM.envMap = env; goldM.envMapIntensity = 1.2; }
  { const rimG = new THREE.Group(); world.add(rimG); const t = 0.55, h = 0.5, rim = (w, d, x, z) => { const m = new THREE.Mesh(P.rbox(w, h, d, 0.12), goldM);
      const y = Math.max(heightAt(x, z), 0.2) + 0.1; m.position.set(x, y, z); m.castShadow = true; rimG.add(m); };
    for (let x = BOARD.x0; x < BOARD.x1; x += 5) { rim(5.05, t, x + 2.5, BOARD.z0); rim(5.05, t, x + 2.5, BOARD.z1); }
    for (let z = BOARD.z0; z < BOARD.z1; z += 5) { const L = Math.min(5.05, BOARD.z1 - z); rim(t, L, BOARD.x0, z + L / 2); rim(t, L, BOARD.x1, z + L / 2); } }
  const update = (f, t = f / 30) => { for (const u of C.ups) u(f, t); };
  W.world = world; W.heightAt = heightAt; W.od = OD; W.tt = TTop; W.update = update; W.anchors = C.A; W.env = env;
  update(0, 0);
  console.log("[pigeonworld] build ms", Math.round(performance.now() - t0));
  return W;
}

// ---------------------------------------------------------------- ground: displaced forest floor, leaf litter
function buildGround(C) {
  const { world, R } = C;
  const nx = 240, nz = 204, g = new THREE.PlaneGeometry(BOARD.x1 - BOARD.x0, BOARD.z1 - BOARD.z0, nx, nz);
  g.rotateX(-PI / 2); g.translate((BOARD.x0 + BOARD.x1) / 2, 0, (BOARD.z0 + BOARD.z1) / 2);
  const p = g.attributes.position, col = [], c = new THREE.Color(), soil = new THREE.Color("#6b5236"), moss = new THREE.Color("#55642f"), mud = new THREE.Color("#4e3a28"), leafy = new THREE.Color("#8a6a34");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = heightAt(x, z); p.setY(i, y);
    const d = Math.hypot(x - PK.x, (z - PK.z) * 1.12), n1 = hash(Math.floor(x * 0.7), Math.floor(z * 0.7)), n2 = 0.5 + 0.5 * Math.sin(x * 0.37 + Math.sin(z * 0.29) * 2.0);
    c.copy(soil).lerp(moss, 0.55 * n2 * sm((d - 6) / 6)).lerp(leafy, 0.35 * n1 * (1 - sm((d - 9) / 3) * 0.5));
    c.lerp(mud, 0.6 * (1 - sm((d - 4) / 5)));                                     // churned earth in the pocket
    const walk = Math.abs(z - WALK.z) < WALK.w * 0.75 && x > WALK.x0 - 1 && x < WALK.x1 + 1; if (walk) c.lerp(soil, 0.5);
    c.multiplyScalar(0.92 + 0.14 * hash(i % 977, 3)); col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const detail = noiseTile(31, 256, "#d8d0c0", [[400, "60,40,20", 1.5, 5, 0.12, 0.3], [260, "120,140,60", 1, 4, 0.1, 0.25], [160, "200,150,70", 2, 5, 0.1, 0.22]], [26, 22]);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: detail, roughness: 0.96 }));
  m.receiveShadow = true; m.name = "ground"; world.add(m); C.W.ground = m;
  // fallen leaves (instanced cards lying flat, autumn colours, denser at the rims than in the churned pocket)
  const N = 2600, geo = new THREE.PlaneGeometry(0.34, 0.22); geo.rotateX(-PI / 2);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }), N), o = new THREE.Object3D();
  let n = 0; for (let i = 0; i < N * 3 && n < N; i++) { const x = lerp(BOARD.x0 + 1, BOARD.x1 - 1, R()), z = lerp(BOARD.z0 + 1, BOARD.z1 - 1, R()), d = Math.hypot(x - PK.x, (z - PK.z) * 1.12);
    if (d < 5 && R() < 0.75) continue; if (Math.abs(z - WALK.z) < 1.6 && x > WALK.x0 && x < WALK.x1) continue;
    o.position.set(x, heightAt(x, z) + 0.02, z); o.rotation.set((R() - 0.5) * 0.3, R() * TAU, (R() - 0.5) * 0.3); o.scale.setScalar(0.7 + R() * 0.8); o.updateMatrix();
    im.setMatrixAt(n, o.matrix); im.setColorAt(n, c.set(LEAF[Math.floor(R() * LEAF.length)]).multiplyScalar(0.8 + R() * 0.3)); n++; }
  im.count = n; im.receiveShadow = true; world.add(im);
}

// ---------------------------------------------------------------- trees (merged): autumn broadleaf + a few firs; shattered trunks in the pocket
function tree(B, R, x, z, s = 1, kind = "broad") {
  const y = heightAt(x, z), H = (5.5 + R() * 3) * s, tr = 0.28 * s;
  if (kind === "fir") { B.cyl("wood", tr * 0.5, tr, H * 0.5, 7, x, y + H * 0.25, z, "#4a3524");
    for (let k = 0; k < 4; k++) { const r = (1.9 - k * 0.38) * s, h = 1.9 * s; B.cyl("leaf", 0.05, r, h, 7, x, y + H * 0.32 + k * 1.05 * s, z, ["#2f4a34", "#36533a", "#2a4230"][k % 3], 0, R() * 3, 0); } return; }
  B.cyl("wood", tr * 0.6, tr, H * 0.62, 7, x, y + H * 0.31, z, ["#5a4433", "#4a3a2c", "#6b5444"][Math.floor(R() * 3)]);
  const col = LEAF[Math.floor(R() * LEAF.length)];
  for (let k = 0; k < 5; k++) { const a = R() * TAU, r = (0.6 + R() * 0.9) * s, cr = (1.2 + R() * 0.9) * s;
    B.geo("leaf", P.G("ico" + 1, () => new THREE.IcosahedronGeometry(1, 1)), x + Math.cos(a) * r, y + H * (0.62 + R() * 0.25), z + Math.sin(a) * r, k % 3 ? col : LEAF[Math.floor(R() * LEAF.length)], R(), R(), 0, cr, cr * 0.85, cr); }
}
function buildTrees(C) {
  const { B, R } = C; const pts = [];
  const free = (x, z) => { const d = Math.hypot(x - PK.x, (z - PK.z) * 1.12);
    if (d < 11.2) return false;                                                    // the pocket stays open (shattered trunks below)
    if (x > WALK.x0 - 3 && x < LOFT.x + 5 && z > WING.zA - 3 && z < WING.zB + 3.5) return false;   // walkway + wings + loft
    if (Math.hypot(x - BAT.x, z - BAT.z) < 6.5) return false;                      // battery top
    if (Math.hypot(x - BRANCH.tree[0], z - BRANCH.tree[1]) < 3.5) return false;
    for (const q of pts) if (Math.hypot(q[0] - x, q[1] - z) < 2.6) return false; return true; };
  for (let i = 0; i < 2400 && pts.length < 150; i++) { const x = lerp(BOARD.x0 + 2, BOARD.x1 - 2, R()), z = lerp(BOARD.z0 + 2, BOARD.z1 - 2, R());
    const d = Math.hypot(x - PK.x, (z - PK.z) * 1.12), dens = Math.abs(d - RIDGE.d) < 4 ? 1 : 0.55; if (R() > dens || !free(x, z)) continue; pts.push([x, z]);
    tree(B, R, x, z, 0.85 + R() * 0.45, R() < 0.2 ? "fir" : "broad"); }
  // shattered trunks + stumps inside the pocket (war forest), never on the main stands
  const keep = [[MJ.x, MJ.z, 3.2], [BK.x, BK.z, 2.6], [YT.x, YT.z, 3], [-12, 7, 2.5], [-15, 18, 2.4]];
  for (let i = 0; i < 16; i++) { const a = R() * TAU, r = 3 + R() * 7.5, x = PK.x + Math.sin(a) * r, z = PK.z + Math.cos(a) * r / 1.12;
    if (keep.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
    const y = heightAt(x, z), h = 1.2 + R() * 3.4, tilt = (R() - 0.5) * 0.25;
    B.cyl("wood", 0.16, 0.26, h, 7, x, y + h / 2, z, "#5a4636", tilt, R() * 3, tilt);
    B.cyl("wood", 0.02, 0.17, 0.5, 5, x, y + h + 0.2, z, "#c9b28a", 0.2, R() * 3, 0.3); }               // splintered bright top
}
function buildYTree(C) {
  const { B, R } = C, x = YT.x, z = YT.z, y = heightAt(x, z);
  B.rod("wood", [x, y - 0.2, z], [x, y + 2.7, z], 0.42, "#5e4836", 9); B.sph("wood", 0.5, x, y + 0.05, z, "#5e4836", 1.3, 0.4, 1.3, 9);
  const arms = [[-1.9, 6.6, 0.3], [1.7, 7.0, -0.4]];
  for (const [ax, ay, az] of arms) { B.rod("wood", [x, y + 2.5, z], [x + ax, y + ay, z + az], 0.26, "#5e4836", 8);
    for (let k = 0; k < 4; k++) { const cr = 1.2 + R() * 0.6; B.geo("leaf", P.G("ico1", () => new THREE.IcosahedronGeometry(1, 1)), x + ax * 1.05 + (R() - 0.5) * 1.6, y + ay + 0.4 + R() * 1.0, z + az + (R() - 0.5) * 1.6, ["#6f8a3a", "#a8952e", "#7d8f35", "#c0862e"][k], R(), R(), 0, cr, cr * 0.8, cr); } }
  C.A.ytree = [x, y, z]; C.A.ytreeTop = [x, y + 6.5, z];
}
function buildBranchTree(C) {
  const { B, R } = C, [x, z] = BRANCH.tree, y = heightAt(x, z), tip = BRANCH.tip;
  B.rod("wood", [x, y, z], [x, y + 8.5, z], 0.36, "#5a4433", 8);
  B.rod("wood", [x, y + 5.0, z], [tip[0], tip[1], tip[2]], 0.13, "#5a4433", 6);
  for (let k = 0; k < 6; k++) { const cr = 1.4 + R() * 0.7; B.geo("leaf", P.G("ico1", () => new THREE.IcosahedronGeometry(1, 1)), x + (R() - 0.5) * 2.4, y + 8 + R() * 1.6, z + (R() - 0.5) * 2.4, LEAF[k], R(), R(), 0, cr, cr * 0.85, cr); }
  for (let k = 0; k < 3; k++) { const cr = 0.55 + R() * 0.25; B.geo("leaf", P.G("ico1", () => new THREE.IcosahedronGeometry(1, 1)), tip[0] + (R() - 0.6) * 0.8, tip[1] + 0.1 + R() * 0.3, tip[2] + (R() - 0.5) * 0.8, ["#6f8a3a", "#a8952e", "#5d7a32"][k], R(), R(), 0, cr, cr * 0.7, cr); }
  C.A.branchTip = tip;
}
// low earth parapets around foxholes (the soldiers' positions read as dug in)
function buildFoxholes(C) {
  const { B, R } = C;
  const rimAt = (x, z, r) => { const y = heightAt(x, z); for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU + R() * 0.3; B.sph("matte", 0.42, x + Math.cos(a) * r, y + 0.05, z + Math.sin(a) * r, "#5c4530", 1.1, 0.42, 0.9, 7); } };
  rimAt(-14.9, 18.0, 1.3); rimAt(-12.4, 14.4, 1.2); rimAt(-9.5, 17.2, 1.1); rimAt(-18.6, 14.8, 1.1); rimAt(-11.0, 20.6, 1.1);
  C.A.foxRetter = [-14.9, heightAt(-14.9, 18.0), 18.0];
}

// ---------------------------------------------------------------- walkway with brass band (revealed by the wings)
function buildWalkway(C) {
  const { B } = C, y = WALK.y;
  for (let x = WALK.x0; x < WALK.x1; x += 0.62) B.box("wood", 0.56, 0.14, WALK.w, x + 0.28, y, WALK.z, ["#b98a5a", "#a87a4c", "#c49564"][Math.round(x * 3) % 3], 0, (hash(x) - 0.5) * 0.04, 0, 0.03);
  for (const s of [-1, 1]) B.box("wood", WALK.x1 - WALK.x0, 0.16, 0.16, (WALK.x0 + WALK.x1) / 2, y + 0.04, WALK.z + s * (WALK.w / 2 - 0.08), "#7a5434", 0, 0, 0, 0.04);
  B.box("brass", WALK.x1 - WALK.x0, 0.05, 0.22, (WALK.x0 + WALK.x1) / 2, y + 0.095, WALK.z, "#d8a94a", 0, 0, 0, 0.02);
  for (let x = WALK.x0 + 1.5; x < WALK.x1; x += 3.1) B.cyl("brass", 0.07, 0.07, 0.04, 10, x, y + 0.13, WALK.z, "#e6bb5a");   // rivets on the band
}

// ---------------------------------------------------------------- two forest wings = tent over the walkway, fold out like book pages
function forestPaint() {
  return canvasTex(1024, 256, (x, w, h) => { const r = P.rng(77);
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9bbfa0"); gr.addColorStop(1, "#5d7048"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const tx = r() * w, th = h * (0.45 + r() * 0.5); x.fillStyle = `rgb(${70 + r() * 20},${52 + r() * 14},${38})`; x.fillRect(tx - 3, h - th * 0.55, 6, th * 0.55);
      x.fillStyle = ["#4f6b2e", "#5d7a32", "#6f8a3a", "#a8952e", "#c0862e", "#3f5a2c"][Math.floor(r() * 6)]; x.beginPath(); x.ellipse(tx, h - th * 0.6, 18 + r() * 24, 26 + r() * 30, 0, 0, TAU); x.fill(); }
    x.fillStyle = "rgba(60,45,30,0.6)"; x.fillRect(0, h - 10, w, 10); });
}
function floorPaint() {
  return canvasTex(1024, 256, (x, w, h) => { const r = P.rng(78); x.fillStyle = "#7a6342"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "50,40,25" : "170,140,70"},${0.08 + r() * 0.18})`; x.beginPath(); x.ellipse(r() * w, r() * h, 3 + r() * 8, 2 + r() * 4, r() * 3, 0, TAU); x.fill(); }
    for (let i = 0; i < 240; i++) { x.fillStyle = ["#a8952e", "#c0862e", "#8a5a2a", "#6f8a3a"][i % 4]; x.save(); x.translate(r() * w, r() * h); x.rotate(r() * 3); x.fillRect(-5, -3, 10, 6); x.restore(); } });
}
function buildWings(C) {
  const { world, W } = C, len = WING.x1 - WING.x0, L = WING.L, half = (WING.zB - WING.zA) / 2, th0 = Math.asin(Math.min(0.98, half / L));
  const outM = new THREE.MeshStandardMaterial({ map: forestPaint(), roughness: 0.85 }), inM = new THREE.MeshStandardMaterial({ map: floorPaint(), roughness: 0.92 });
  const edgeM = new THREE.MeshStandardMaterial({ map: woodTile(9, "#a87a4c"), roughness: 0.7 }), hingeM = new THREE.MeshStandardMaterial({ color: "#d8a94a", roughness: 0.3, metalness: 0.9 });
  if (C.env) { hingeM.envMap = C.env; }
  const mk = (z, sgn) => { const piv = new THREE.Group(); piv.position.set((WING.x0 + WING.x1) / 2, 0.08, z); world.add(piv);
    // box faces: +x,-x,+y,-y,+z,-z ; the inner face looks toward the walkway (sgn = +1 for A: +z)
    const mats = [edgeM, edgeM, edgeM, edgeM, sgn > 0 ? inM : outM, sgn > 0 ? outM : inM];
    const b = new THREE.Mesh(new THREE.BoxGeometry(len, L, 0.14), mats); b.position.y = L / 2; b.castShadow = b.receiveShadow = true; piv.add(b);
    // cut-out tree silhouettes standing on the top edge (theatre flat): only on the OUTER side, fold down with the panel
    const R = P.rng(sgn > 0 ? 5 : 6);
    for (let i = 0; i < 9; i++) { const tx = -len / 2 + 1.2 + i * (len - 2.4) / 8 + (R() - 0.5) * 0.8, s = 0.8 + R() * 0.5;
      const cr = new THREE.Mesh(P.G("icoW", () => new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshStandardMaterial({ color: LEAF[(i * 3) % LEAF.length], roughness: 0.8, flatShading: true }));
      cr.scale.set(1.3 * s, 1.1 * s, 0.35); cr.position.set(tx, L + 0.7 * s, -sgn * 0.12); cr.castShadow = true; piv.add(cr);
      const tk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.0, 6), edgeM); tk.position.set(tx, L + 0.1, -sgn * 0.12); piv.add(tk); }
    for (const hx of [-len / 2 + 1, 0, len / 2 - 1]) { const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 12), hingeM); hg.rotation.z = PI / 2; hg.position.set(hx, 0.04, 0); piv.add(hg); }
    return piv; };
  const A = mk(WING.zA, +1), Bw = mk(WING.zB, -1);
  W.wings = { A, B: Bw, th0 };
  C.ups.push((f) => { const kA = wingK(f, 0), kB = wingK(f, 7);
    A.rotation.x = lerp(th0, -PI / 2 + 0.02, kA); Bw.rotation.x = -lerp(th0, -PI / 2 + 0.02, kB); });
}
// fold: anticipation (lifts 3 deg), then falls with a small bounce on the table
export function wingK(f, delay = 0) {
  const u = f - T.wings0 - delay; if (u <= 0) return 0; if (f >= END - 4) return 0;
  const a = Math.min(1, u / 30), fall = a < 1 ? a * a * (3 - 2 * a) : 1;
  const bounce = u > 30 ? 0.035 * Math.exp(-(u - 30) * 0.25) * Math.sin((u - 30) * 0.9) : 0;
  return Math.min(1, fall - (u < 6 ? 0.04 * Math.sin((u / 6) * PI) : 0)) - bounce;
}

// ---------------------------------------------------------------- pigeon loft (round entry hole in the west wall), birds on the roof
function buildLoft(C) {
  const { world, B, W, ups } = C, L = LOFT, x0 = L.x - L.wx / 2, y0 = heightAt(L.x, L.z) - 0.1;
  const wallM = new THREE.MeshStandardMaterial({ map: woodTile(21, "#d7c3a0", "80,58,34", 256, 256, [2, 1]), roughness: 0.8 });
  // west wall with a round hole (shape + hole, extruded)
  const sh = new THREE.Shape(); sh.moveTo(-L.wz / 2, 0); sh.lineTo(L.wz / 2, 0); sh.lineTo(L.wz / 2, L.h); sh.lineTo(0, L.h + 1.6); sh.lineTo(-L.wz / 2, L.h); sh.lineTo(-L.wz / 2, 0);
  const hole = new THREE.Path(); hole.absarc(0, L.holeY, L.holeR, 0, TAU, true); sh.holes.push(hole);
  const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }); wg.rotateY(-PI / 2);
  const ww = new THREE.Mesh(wg, wallM); ww.position.set(x0, y0, L.z); ww.castShadow = ww.receiveShadow = true; world.add(ww);
  // the other walls + floor (merged), dark interior behind the hole
  B.box("wood", 0.2, L.h, L.wz, x0 + L.wx, y0 + L.h / 2, L.z, "#d2bd98"); B.box("wood", L.wx, L.h, 0.2, L.x, y0 + L.h / 2, L.z - L.wz / 2, "#cdb892"); B.box("wood", L.wx, L.h, 0.2, L.x, y0 + L.h / 2, L.z + L.wz / 2, "#d7c3a0");
  B.box("matte", 0.1, 1.6, 1.6, x0 + 0.5, y0 + L.holeY, L.z, "#1a1410");
  for (const s of [-1, 1]) B.box("paint", L.wx + 0.8, 0.14, Math.hypot(L.wz / 2 + 0.4, 1.6) + 0.2, L.x, y0 + L.h + 0.8, L.z + s * (L.wz / 4 + 0.1), "#7a3a2a", s * Math.atan2(1.6, L.wz / 2), 0, 0, 0.05);   // roof
  B.box("paint", 0.18, 0.18, L.wz + 0.3, x0 - 0.05, y0 + L.h, L.z, "#f2ede2"); B.box("paint", 0.18, 0.18, L.wz + 0.3, x0 + L.wx + 0.05, y0 + L.h, L.z, "#f2ede2");
  B.box("wood", 1.3, 0.1, 1.2, x0 - 0.62, y0 + L.holeY - L.holeR - 0.06, L.z, "#b98a5a", 0, 0, 0, 0.03);   // landing board
  B.box("stone", L.wx + 0.6, 0.3, L.wz + 0.6, L.x, y0 + 0.05, L.z, "#8f877a");
  B.box("wood", 0.12, 2.6, 0.12, x0 - 3.2, y0 + 1.3, L.z + 3.4, "#6b5444"); B.box("wood", 0.12, 2.6, 0.12, x0 - 3.2, y0 + 1.3, L.z - 3.4, "#6b5444");   // fence posts
  C.A.loftHole = [x0 - 0.02, y0 + L.holeY, L.z]; C.A.landing = [x0 - 0.62, y0 + L.holeY - L.holeR, L.z]; C.A.loftWallX = x0;
  // three pigeons on the roof ridge nod (background life)
  const roofBirds = []; for (let i = 0; i < 3; i++) { const g = miniPigeon(["#8c939c", "#a2a8b0", "#6f757e"][i]); g.position.set(L.x + 0.2, y0 + L.h + 1.62, L.z - 1.4 + i * 1.3); g.rotation.y = i % 2 ? PI / 2 : -PI / 2.4; world.add(g); roofBirds.push(g); }
  ups.push((f) => roofBirds.forEach((g, i) => { const k = Math.max(0, Math.sin(f * 0.11 + i * 2.1)); g.userData.head.position.x = 0.12 + 0.05 * k ** 4; g.userData.head.position.y = 0.2 - 0.04 * k ** 4; }));
}
export function miniPigeon(col = "#8c939c") {
  const g = new THREE.Group(), m = P.M(col, 0.7), neck = P.M("#2f7a76", 0.45, 0.2);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), m); b.scale.set(1.35, 0.85, 0.9); b.position.y = 0.12; g.add(b);
  const h = new THREE.Group(); h.position.set(0.12, 0.2, 0); g.add(h); g.userData.head = h;
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), m); hd.position.set(0.08, 0.08, 0); h.add(hd);
  const nk = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), neck); nk.scale.set(0.8, 1, 0.9); h.add(nk);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.08, 6), P.M("#2a2422", 0.5)); bk.rotation.z = -PI / 2; bk.position.set(0.19, 0.07, 0); h.add(bk);
  P.shadowAll(g); return g;
}

// ---------------------------------------------------------------- the American battery (back right hill): two guns, U.S. crate, smoke, flash
function usTex() {
  return canvasTex(256, 192, (x, w, h) => { x.fillStyle = "#b08a58"; x.fillRect(0, 0, w, h); const r = P.rng(4);
    for (let i = 0; i < 5; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "60,40,20" : "230,200,150"},0.12)`; x.fillRect(0, (i * h) / 5, w, h / 5 - 3); x.fillStyle = "rgba(50,30,15,0.6)"; x.fillRect(0, (i * h) / 5 - 2, w, 3); }
    x.fillStyle = "#2a2a20"; x.font = "bold 92px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("U.S.", w / 2, h / 2 + 6); });
}
function buildBattery(C) {
  const { world, B, W, ups, env } = C;
  const gunM = P.M(OLIVE, 0.55, 0.35); if (env) { gunM.envMap = env; gunM.envMapIntensity = 0.6; }
  const yaw = (g) => Math.atan2(PK.x - g.x, PK.z - g.z);
  const guns = GUNS.map((g, i) => { const y = heightAt(g.x, g.z), grp = new THREE.Group(); grp.position.set(g.x, y, g.z); grp.rotation.y = yaw(g); world.add(grp);
    for (const sx of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(sx * 0.85, 0.75, 0); grp.add(wg);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.07, 8, 28), P.M("#4a3a2c", 0.7)); rim.rotation.y = PI / 2; wg.add(rim);
      for (let k = 0; k < 10; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.36, 0.05), P.M("#6b5444", 0.7)); sp.rotation.x = (k / 10) * PI; wg.add(sp); }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12), gunM); hub.rotation.z = PI / 2; wg.add(hub); }
    const trail = new THREE.Mesh(P.rbox(0.36, 0.3, 3.2, 0.06), gunM); trail.position.set(0, 0.45, -1.5); trail.rotation.x = 0.22; grp.add(trail);
    const shield = new THREE.Mesh(P.rbox(1.9, 1.2, 0.08, 0.03), gunM); shield.position.set(0, 1.25, 0.25); grp.add(shield);
    const cradle = new THREE.Group(); cradle.position.set(0, 1.0, 0.0); cradle.rotation.x = -0.32; grp.add(cradle);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 2.8, 14), gunM); barrel.rotation.x = PI / 2; barrel.position.z = 1.2; cradle.add(barrel);
    const muzzle = new THREE.Object3D(); muzzle.position.z = 2.62; cradle.add(muzzle);
    const flash = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 10, 1, true), new THREE.MeshBasicMaterial({ color: "#ffd27a", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    flash.rotation.x = PI / 2; flash.position.z = 3.25; cradle.add(flash);
    P.shadowAll(grp); flash.castShadow = false;
    return { grp, cradle, barrel, muzzle, flash }; });
  // U.S. crate (the reveal: it is OUR artillery) + shells + sandbags
  const cr = new THREE.Mesh(P.rbox(1.6, 1.1, 1.1, 0.05), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial({ map: i === 4 || i === 0 ? usTex() : woodTile(7, "#b08a58"), roughness: 0.8 })));
  const cy = heightAt(USCRATE.x, USCRATE.z); cr.position.set(USCRATE.x, cy + 0.55, USCRATE.z); cr.rotation.y = yaw(GUNS[0]) * 0.6 - 0.3; cr.castShadow = cr.receiveShadow = true; world.add(cr);
  for (let i = 0; i < 5; i++) B.cyl("brass", 0.11, 0.11, 0.6, 10, USCRATE.x - 1.2 + i * 0.25, cy + 0.3, USCRATE.z + 0.9, "#c9a23a");
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 1.3 + 2.2, r = 4.2; B.sph("canvas", 0.42, BAT.x + Math.cos(a) * r, heightAt(BAT.x + Math.cos(a) * r, BAT.z + Math.sin(a) * r) + 0.2, BAT.z + Math.sin(a) * r, "#b8a77a", 1.4, 0.55, 0.9, 8); }
  W.guns = guns; W.usCrate = cr; C.A.usCrate = [USCRATE.x, cy + 1.1, USCRATE.z];
  // smoke puffs (shared pool for the two guns)
  const smokeM = new THREE.MeshStandardMaterial({ color: "#d8d4cc", roughness: 1, transparent: true, opacity: 0.6, depthWrite: false });
  const puffs = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(P.G("puff", () => new THREE.IcosahedronGeometry(1, 1)), smokeM.clone()); m.visible = false; world.add(m); return m; });
  ups.push((f) => {
    guns.forEach((g, gi) => { let rec = 0, fl = 0; for (const F of FIRE) { const u = f - F - gi * 6; if (u >= 0 && u < 24) { rec = Math.max(rec, Math.exp(-u * 0.25) * (u < 2 ? u / 2 : 1)); if (u < 4) fl = Math.max(fl, 1 - u / 4); } }
      g.barrel.position.z = 1.2 - 0.55 * rec; g.grp.position.y = heightAt(GUNS[gi].x, GUNS[gi].z) + 0.04 * rec; g.flash.material.opacity = fl * 0.95; g.flash.scale.setScalar(0.6 + fl * 0.8); });
    let pi = 0; for (const F of FIRE) for (let gi = 0; gi < 2; gi++) { const u = f - F - gi * 6; for (let k = 0; k < 5 && pi < puffs.length; k++, pi++) { const m = puffs[pi];
      if (u < 0 || u > 70) { m.visible = false; continue; } guns[gi].muzzle.updateWorldMatrix(true, false); const mp = guns[gi].muzzle.getWorldPosition(V());
      const dir = V(Math.sin(guns[gi].grp.rotation.y), 0.3, Math.cos(guns[gi].grp.rotation.y)), s = 0.5 * (0.5 + k * 0.25) * (0.3 + 1.6 * sm(u / 40));
      m.visible = true; m.position.copy(mp).addScaledVector(dir, (0.3 + k * 0.3) * sm(u / 25)).add(V(0.15 * k, 1.2 * u / 70 * (1 + k * 0.3), 0)); m.scale.setScalar(s); m.material.opacity = 0.55 * (1 - sm((u - 20) / 50)); } }
    for (; pi < puffs.length; pi++) puffs[pi].visible = false;
  });
}

// ---------------------------------------------------------------- German helmets + shoulders on the ridge ring (faceless), muzzle flashes
function stahlhelm() {
  const pts = [[0.0, 0.42], [0.18, 0.41], [0.3, 0.36], [0.36, 0.26], [0.38, 0.14], [0.43, 0.05], [0.47, 0.0]].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 18);
}
function buildGermans(C) {
  const { world, ups, R } = C, N = 34, list = [];
  const helmG = stahlhelm(), shG = P.rbox(0.95, 0.42, 0.5, 0.15);
  const hm = new THREE.InstancedMesh(helmG, P.M(FELDGRAU, 0.55, 0.15), N), sm2 = new THREE.InstancedMesh(shG, P.M("#6e7366", 0.85), N);
  hm.castShadow = sm2.castShadow = true; world.add(hm); world.add(sm2);
  for (let i = 0; i < N; i++) { const a = (i / N) * TAU + (R() - 0.5) * 0.08, front = Math.cos(a) > 0.55;   // a = 0 -> +z (camera side)
    if (front && i % 2) continue;
    const d = RIDGE.d - 0.9 + R() * 0.6, x = PK.x + Math.sin(a) * d, z = PK.z + Math.cos(a) * d / 1.12;
    // closing order: the back gap (a ~ PI, where the scout climbs) closes last
    const gap = Math.abs(((a - PI + PI) % TAU) - PI), appear = lerp(T.ringClose1 - 4, T.ringClose0, cl(gap / 2.4)) + (front ? -30 : 0);
    list.push({ x, z, y: heightAt(x, z), yaw: Math.atan2(PK.x - x, PK.z - z), appear, ph: R() * 6, a }); }
  const o = new THREE.Object3D();
  const flashM = new THREE.MeshBasicMaterial({ color: "#ffe08a", transparent: true, opacity: 0, depthWrite: false });
  const flashes = list.filter((_, i) => i % 3 === 0).map((g) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), flashM.clone()); m.position.set(g.x + Math.sin(g.yaw) * 0.7, g.y + 0.75, g.z + Math.cos(g.yaw) * 0.7); world.add(m); return m; });
  C.W.germans = list;
  ups.push((f) => { const lit = f >= LIFT.a && f < LIFT.b; hm.material.color.set(lit ? FELDGRAU_L : FELDGRAU); sm2.material.color.set(lit ? "#8c9488" : "#6e7366");
    list.forEach((g, i) => { const bob = 0.05 * Math.sin(f * 0.07 + g.ph) + 0.08 * Math.max(0, Math.sin(f * 0.031 + g.ph)) ** 6;
      const k = f < g.appear - 8 ? lerp(0.55, 0.12, ramp(f, 4, 14)) : ramp(f, g.appear - 8, g.appear + 4), y = g.y - 0.95 + 0.95 * k + bob;
      o.position.set(g.x, y + 0.42, g.z); o.rotation.set(0, g.yaw + 0.15 * Math.sin(f * 0.02 + g.ph), 0); o.scale.setScalar(f >= LIFT.a && f < LIFT.b ? 1.9 : 1); o.updateMatrix(); hm.setMatrixAt(i, o.matrix);
      o.position.set(g.x, y + 0.05, g.z); o.updateMatrix(); sm2.setMatrixAt(i, o.matrix); });
    hm.instanceMatrix.needsUpdate = true; sm2.instanceMatrix.needsUpdate = true;
    flashes.forEach((m, j) => { const F = T.fireRidge + j * 3 % 14 + (j % 4) * 4, u = f - F; m.material.opacity = u >= 0 && u < 3 ? 1 - u / 3 : 0; m.scale.setScalar(1 + (u >= 0 && u < 3 ? 0.8 : 0)); });
  });
}

// ---------------------------------------------------------------- American soldiers (instanced): pocket positions (duck at impacts) + exit column
function brodieGeo() {
  const pts = [[0.0, 0.2], [0.14, 0.19], [0.24, 0.14], [0.29, 0.06], [0.3, 0.02], [0.44, 0.0], [0.46, -0.02]].reverse().map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 18);
}
export const BRODIE = brodieGeo;
function buildSoldiers(C) {
  const { world, ups, R, W } = C, homes = [];
  const avoid = [[MJ.x, MJ.z, 2.6], [BK.x, BK.z, 2.2], [YT.x, YT.z, 2.2], [-14.9, 18.0, 2.2], [-12.4, 14.4, 1.6], [-12, 6.5, 2.0], [WR.x, WR.z, 1.6]];
  for (let i = 0; i < 400 && homes.length < 38; i++) { const a = R() * TAU, r = 2.5 + R() * 7.2, x = PK.x + Math.sin(a) * r, z = PK.z + Math.cos(a) * r / 1.12;
    if (avoid.some(([ax, az, ar]) => Math.hypot(x - ax, z - az) < ar)) continue; if (homes.some((h) => Math.hypot(h.x - x, h.z - z) < 1.25)) continue;
    homes.push({ x, z, y: heightAt(x, z), yaw: Math.atan2(x - PK.x, z - PK.z) + (R() - 0.5) * 1.2, ph: R() * 6, d0: Math.hypot(x + 21.5, z - 15) }); }
  const NC = 26, N = homes.length + NC;
  const parts = { base: [new THREE.CylinderGeometry(0.4, 0.44, 0.12, 20), P.M("#6a5a40", 0.35, 0.05)], body: [new THREE.CapsuleGeometry(0.2, 0.75, 4, 10), P.M(OLIVE, 0.8)],
    head: [new THREE.SphereGeometry(0.33, 18, 12), P.M("#f2efe8", 0.6)], helm: [brodieGeo(), P.M(OLIVE_D, 0.55, 0.1)], rifle: [P.rbox(0.07, 1.4, 0.1, 0.02), P.M("#4a3a2a", 0.6)] };
  const IM = {}; for (const [k, [g, m]] of Object.entries(parts)) { IM[k] = new THREE.InstancedMesh(g, m, N); IM[k].castShadow = true; IM[k].receiveShadow = true; world.add(IM[k]); }
  const o = new THREE.Object3D(), M0 = new THREE.Matrix4(), M1 = new THREE.Matrix4();
  // exit column path (pocket mouth -> front right), arclength sampled
  const PATH = [[-11.5, 15.5], [-8.6, 20.5], [-5.2, 25.0], [-1.0, 29.5], [3.5, 33.0], [8.0, 36.5]];
  const seg = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), LT = seg.reduce((a, b) => a + b, 0);
  const at = (s) => { s = cl(s, 0, LT); for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = s / seg[i], a = PATH[i], b = PATH[i + 1]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[0] - a[0], b[1] - a[1])]; } s -= seg[i]; } };
  W.columnAt = at; W.columnLen = LT; C.A.column = PATH;
  // duck amount of a pocket soldier at frame f (staggered by distance to the impact)
  const duckOf = (h, f) => { let k = 0;
    for (const [F, x, z] of IMPACTS) { const d = Math.hypot(h.x - x, h.z - z), u = f - F - d * 0.6; if (u > -2 && u < 60) k = Math.max(k, ramp(u, -2, 3) * (1 - ramp(u, 26, 50))); }
    if (f < 160) k = Math.max(k, ramp(f, 8 + h.d0 * 1.2, 14 + h.d0 * 1.2) * (1 - ramp(f, 120, 150)));      // the hook wave: rows disappear one after another
    if (f >= T.fireRidge - 4 && f < T.stopped) k = Math.max(k, 0.45);                                       // stay low while the Germans fire / until silence
    if (f >= T.stopped && f < T.helmetUp + 40) k = Math.max(k, 0.8 * (1 - ramp(f, T.helmetUp + 6, T.helmetUp + 40)));   // after the silence: heads come up only after the helmet test
    return k; };
  W.duckOf = duckOf;
  const put = (i, x, y, z, yaw, duck, walk, f, ph, rifle) => {
    const bob = walk ? Math.abs(Math.sin(f * 0.26 + ph)) * 0.08 : 0, sq = 1 - 0.42 * duck, lean = 0.35 * duck + (walk ? 0.08 : 0);
    o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(1, 1, 1); o.updateMatrix(); M0.copy(o.matrix);
    const set = (k, lx, ly, lz, rx = 0, rz = 0, s = 1) => { o.position.set(lx, ly, lz); o.rotation.set(rx, 0, rz); o.scale.setScalar(s); o.updateMatrix(); M1.multiplyMatrices(M0, o.matrix); IM[k].setMatrixAt(i, M1); };
    set("base", 0, 0.06, 0); const top = 0.12 + bob;
    o.position.set(0, top, 0); o.rotation.set(lean, 0, walk ? 0.05 * Math.sin(f * 0.26 + ph) : 0); o.scale.set(1, sq, 1); o.updateMatrix(); M0.multiply(o.matrix);
    set("body", 0, 0.58, 0); set("head", 0, 1.38 - 0.1 * duck, 0.05); set("helm", 0, 1.6 - 0.1 * duck, 0.05, -0.08);
    if (rifle) set("rifle", 0.24, 1.15, -0.12, 0.35, -0.25); else set("rifle", 0, -50, 0);
  };
  ups.push((f) => {
    homes.forEach((h, i) => put(i, h.x, h.y, h.z, h.yaw + 0.25 * Math.sin(f * 0.013 + h.ph) * (f > T.stopped ? 0 : 1), duckOf(h, f), false, f, h.ph, i % 3 === 0));
    for (let j = 0; j < NC; j++) { const i = homes.length + j, s = (f - T.column) * 0.075 - j * 1.55;
      if (f < T.column || s < 0 || f >= END - 2) { o.position.set(0, -60, 0); o.updateMatrix(); for (const k in IM) IM[k].setMatrixAt(i, o.matrix); continue; }
      const [x, z, yaw] = at(s), side = (j % 2 ? 0.55 : -0.55); const xx = x + Math.cos(yaw) * side, zz = z - Math.sin(yaw) * side;
      put(i, xx, heightAt(xx, zz), zz, yaw, 0, s < LT - 0.1, f, j * 1.7, true); }
    for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; });
  W.soldiers = IM;
}

// ---------------------------------------------------------------- earth fountains: clods + leaf cards + smoke puffs (pool of 4)
function buildFountains(C) {
  const { world, ups, W } = C, NS = 4, NCL = 40, NLF = 26, NSM = 7;
  const clodM = P.M("#4a3626", 0.95), leafM = new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide }), smM = new THREE.MeshStandardMaterial({ color: "#a59a88", roughness: 1, transparent: true, opacity: 0.5, depthWrite: false });
  const clods = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), clodM, NS * NCL), leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 0.2), leafM, NS * NLF);
  clods.castShadow = true; world.add(clods); world.add(leaves);
  const smokes = Array.from({ length: NS * NSM }, () => { const m = new THREE.Mesh(P.G("puff", () => new THREE.IcosahedronGeometry(1, 1)), smM.clone()); m.visible = false; world.add(m); return m; });
  const col = new THREE.Color(); for (let i = 0; i < NS * NLF; i++) leaves.setColorAt(i, col.set(LEAF[i % LEAF.length]));
  const o = new THREE.Object3D(), G = 0.018;
  W.fountainAt = (f) => { for (const I of IMPACTS) { const u = f - I[0]; if (u >= 0 && u < 40) return I; } return null; };
  ups.push((f) => {
    const slot = Array(NS).fill(null); IMPACTS.forEach((I, n) => { const u = f - I[0]; if (u >= 0 && u < 140) slot[n % NS] = [I, u, n]; });
    for (let s = 0; s < NS; s++) { const S = slot[s];
      for (let k = 0; k < NCL; k++) { const i = s * NCL + k; if (!S) { o.position.set(0, -60, 0); o.updateMatrix(); clods.setMatrixAt(i, o.matrix); continue; }
        const [[, x, z, size], u, n] = S, h1 = hash(k, n), h2 = hash(k + 31, n), h3 = hash(k + 77, n), a = h1 * TAU, sp = (0.05 + 0.13 * h2) * size, vy = (0.2 + 0.32 * h3) * size;
        const y0 = heightAt(x, z), tt = Math.min(u, 90); let px = x + Math.cos(a) * sp * tt, pz = z + Math.sin(a) * sp * tt, py = y0 + 0.1 + vy * tt - 0.5 * G * tt * tt;
        const gy = heightAt(px, pz); if (py < gy) { const tl = (vy + Math.sqrt(vy * vy + 2 * G * 0.1)) / G; px = x + Math.cos(a) * sp * tl; pz = z + Math.sin(a) * sp * tl; py = heightAt(px, pz) + 0.05; }
        o.position.set(px, py, pz); o.rotation.set(u * 0.2 * h1, u * 0.15 * h2, 0); o.scale.setScalar((0.6 + 1.4 * h3) * size * (u > 110 ? 1 - (u - 110) / 30 : 1)); o.updateMatrix(); clods.setMatrixAt(i, o.matrix); }
      for (let k = 0; k < NLF; k++) { const i = s * NLF + k; if (!S) { o.position.set(0, -60, 0); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); continue; }
        const [[, x, z, size], u, n] = S, h1 = hash(k + 5, n + 9), h2 = hash(k + 13, n + 2), a = h1 * TAU, up = 3.5 + 3.5 * h2, rise = sm(u / 12);
        const fall = Math.max(0, u - 12) * (0.045 + 0.02 * h1), y = heightAt(x, z) + Math.max(0.03, up * rise * size - fall), r = (1 + 2.2 * h2) * size * sm(u / 20) + 0.25 * Math.sin(u * 0.09 + k);
        o.position.set(x + Math.cos(a) * r, y, z + Math.sin(a) * r); o.rotation.set(Math.sin(u * 0.12 + k) * 1.2, u * 0.05 + k, Math.cos(u * 0.1 + k) * 0.9); o.scale.setScalar(y <= heightAt(x, z) + 0.04 ? 0.8 : 1); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); }
      for (let k = 0; k < NSM; k++) { const m = smokes[s * NSM + k]; if (!S || S[1] > 110) { m.visible = false; continue; }
        const [[, x, z, size], u] = S, a = (k / NSM) * TAU, r = 0.6 * size * sm(u / 14) + 0.02 * u;
        m.visible = true; m.position.set(x + Math.cos(a) * r + 0.012 * u, heightAt(x, z) + (0.5 + k * 0.28) * size * sm(u / 10) + 0.012 * u, z + Math.sin(a) * r);
        m.scale.setScalar((0.5 + 0.12 * k) * size * (0.4 + 1.2 * sm(u / 30))); m.material.opacity = 0.62 * (1 - sm((u - 18) / 90)); m.material.color.set(u < 3 ? "#e8d2a8" : "#a59a88"); } }
    clods.instanceMatrix.needsUpdate = true; leaves.instanceMatrix.needsUpdate = true; });
}
