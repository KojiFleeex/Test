// city.js - Victorian city kit for v2 stories: low arched iron bridge, long Gothic parliament-style range with a
// big square tower and a central spire, double-decker bus, triple-lantern lamp standards, park swing set,
// embankment wall. All bevelled + instanced (Pool), shadows on. Built for "Pocket Change" (2026-12-12).
import * as THREE from "three";
import { M, MAT, Pool, rbox, rng, shadowAll, tint, lantern } from "./props.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const mesh = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };

/** lamp standard with 3 lanterns. userData.lights = local lamp positions */
export function lampStandard({ h = 4.2, color = "#2f5a3e", n = 3 } = {}) {
  const g = new THREE.Group(), pm = M(color, 0.45, 0.4);
  mesh(g, new THREE.CylinderGeometry(0.22, 0.3, 0.6, 10), pm, 0, 0.3, 0);
  mesh(g, new THREE.CylinderGeometry(0.07, 0.11, h, 10), pm, 0, h / 2, 0);
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + (n === 1 ? 0 : PI / 2), r = n === 1 ? 0 : 0.42;
    if (r) mesh(g, rbox(r * 2, 0.05, 0.05, 0.01), pm, Math.sin(a) * r / 2, h - 0.15, Math.cos(a) * r / 2, 0, a + PI / 2, 0);
    const l = lantern({ size: 1.6 }); l.position.set(Math.sin(a) * r, h - 0.2, Math.cos(a) * r); g.add(l); pts.push(V(Math.sin(a) * r, h + 0.1, Math.cos(a) * r)); }
  mesh(g, new THREE.SphereGeometry(0.09, 8, 6), MAT.brass(), 0, h + 0.75, 0);
  g.userData.lights = pts;
  return shadowAll(g);
}

/** low elliptical-arch iron bridge along +Z from z0 to z1, deck top at deckY, water at waterY. */
export function bridge({ z0 = 18, z1 = 200, width = 16, deckY = 1.0, waterY = -3.6, spans = 7, iron = "#3f7a52", stone = "#cfc6b4", seed = 11 } = {}) {
  const g = new THREE.Group(); g.name = "bridge";
  const R = rng(seed), pool = new Pool(), L = z1 - z0, span = L / spans;
  const ironM = M(iron, 0.42, 0.45), stoneM = M("#ffffff", 0.88), road = M("#3a3b40", 0.92), walk = M("#b9b2a4", 0.85);
  // deck + road + pavements + kerbs
  pool.add(rbox(width, 0.6, L, 0.05), ironM, V(0, deckY - 0.35, z0 + L / 2));
  pool.add(rbox(width - 4.4, 0.06, L, 0.01), road, V(0, deckY + 0.0, z0 + L / 2));
  for (const s of [-1, 1]) { pool.add(rbox(2.1, 0.2, L, 0.03), walk, V(s * (width / 2 - 1.05), deckY + 0.07, z0 + L / 2)); pool.add(rbox(0.25, 0.22, L, 0.03), M("#8d877c", 0.9), V(s * (width / 2 - 2.2), deckY + 0.08, z0 + L / 2)); }
  // centre line dashes
  for (let z = z0 + 2; z < z1; z += 6) pool.add(rbox(0.15, 0.02, 2.4, 0.005), M("#e9e2c8", 0.7), V(0, deckY + 0.04, z));
  // parapet: gothic iron balustrade (posts + rails) on both sides
  for (const s of [-1, 1]) {
    pool.add(rbox(0.22, 0.12, L, 0.03), ironM, V(s * (width / 2 - 0.1), deckY + 1.05, z0 + L / 2));
    pool.add(rbox(0.18, 0.08, L, 0.02), ironM, V(s * (width / 2 - 0.1), deckY + 0.3, z0 + L / 2));
    for (let z = z0 + 0.3; z < z1; z += 0.45) pool.add(rbox(0.06, 0.75, 0.06, 0.01), ironM, V(s * (width / 2 - 0.1), deckY + 0.68, z));
    for (let z = z0; z <= z1 + 0.1; z += span / 2) pool.add(rbox(0.5, 1.4, 0.5, 0.06), ironM, V(s * (width / 2 - 0.1), deckY + 0.8, z));
  }
  // piers (stone with pointed cutwaters) + green iron arch ribs (4 across)
  for (let k = 0; k <= spans; k++) {
    const z = z0 + k * span, end = k === 0 || k === spans, w = end ? 6 : 3.2;
    pool.add(rbox(width + 1.2, deckY - waterY + 2.4, w, 0.12), stoneM, V(0, (deckY + waterY - 2.4) / 2 - 0.3, z), null, null, tint(stone, R, 0.06));
    if (!end) for (const s of [-1, 1]) pool.add(new THREE.ConeGeometry(1.9, deckY - waterY + 1.6, 4), stoneM, V(s * (width / 2 + 1.0), (deckY + waterY) / 2 - 0.6, z), { y: PI / 4, z: 0 }, V(0.9, 1, 0.9), tint(stone, R, 0.06));
  }
  const rise = deckY - waterY - 1.0;   // elliptical rib: springs from the piers near the water, crown just under the deck
  const ribG = (() => { const pts = []; for (let i = 0; i <= 24; i++) { const u = (i / 24) * 2 - 1; pts.push(V(0, -rise + rise * Math.sqrt(Math.max(0, 1 - u * u)), u * (span - 3.0) / 2)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.32, 8, false); })();
  for (let k = 0; k < spans; k++) for (const x of [-width / 2 + 1.2, -width / 6, width / 6, width / 2 - 1.2]) pool.add(ribG, ironM, V(x, deckY - 0.5, z0 + (k + 0.5) * span));
  // spandrel discs (decorative) on the outer ribs
  const disc = new THREE.TorusGeometry(0.55, 0.09, 6, 18);
  for (let k = 0; k < spans; k++) for (const s of [-1, 1]) for (const dz of [-0.3, 0.3]) pool.add(disc, ironM, V(s * (width / 2 - 0.2), deckY - 1.05, z0 + (k + 0.5 + dz * 0.8) * span), { y: PI / 2 });
  pool.build(g);
  // lamp standards every half span
  const lamps = [];
  for (let z = z0 + span / 2; z < z1; z += span) for (const s of [-1, 1]) { const l = lampStandard({ h: 4.4, color: iron }); l.position.set(s * (width / 2 - 0.1), deckY + 1.5, z); g.add(l); lamps.push(l); }
  g.userData = { lamps, deckY, width, z0, z1 };
  return shadowAll(g);
}

/** Gothic range along -X from x0 (length L), depth D, height H; big square tower at the far end, central spire. */
export function parliament({ x0 = -12, L = 170, D = 28, H = 21, z = 0, stone = "#d6c296", roof = "#4a5566", seed = 31 } = {}) {
  const g = new THREE.Group(); g.name = "parliament";
  const R = rng(seed), pool = new Pool(), st = M("#ffffff", 0.88), dark = M("#26313f", 0.3, 0.3), roofM = M(roof, 0.55, 0.15), gold = M("#d9a84a", 0.3, 1.0);
  const c = (h) => tint(stone, R, h);
  const xc = x0 - L / 2;
  pool.add(rbox(L, H, D, 0.1), st, V(xc, H / 2, z), null, null, c(0.03));
  pool.add(rbox(L + 1, 0.8, D + 1, 0.05), st, V(xc, H + 0.3, z), null, null, c(0.02));
  // facade bays on the river side (+Z) and street side (-Z)
  for (const side of [1, -1]) {
    const fz = z + side * (D / 2 + 0.15);
    for (let x = x0 - 2; x > x0 - L + 1; x -= 4.2) {
      pool.add(rbox(0.6, H + 2.6, 0.6, 0.06), st, V(x, (H + 2.6) / 2, fz), null, null, c(0.05));   // buttress rib
      pool.add(new THREE.ConeGeometry(0.42, 2.2, 4), gold, V(x, H + 3.5, fz), { y: PI / 4 });     // pinnacle
      for (let fl = 0; fl < 3; fl++) { const y = 3 + fl * 6.2; pool.add(rbox(2.2, 4.0, 0.2, 0.04), dark, V(x - 2.1, y + 2, fz)); pool.add(rbox(0.12, 4.0, 0.3, 0.02), st, V(x - 2.1, y + 2, fz), null, null, c(0.03)); pool.add(rbox(2.7, 0.35, 0.5, 0.04), st, V(x - 2.1, y + 4.2, fz), null, null, c(0.03)); }
    }
    for (let y = 0.5; y <= H; y += 6.2) pool.add(rbox(L, 0.3, 0.45, 0.04), st, V(xc, y, fz), null, null, c(0.02));
  }
  // roof: long hip + small dormers
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, D * 0.62, L, 4, 1), roofM); rf.rotation.set(0, 0, PI / 2); rf.rotation.order = "ZYX"; rf.position.set(xc, H + 3.4, z); rf.scale.set(1, 1, 0.45); rf.rotateY(PI / 4); g.add(rf);
  // central octagonal spire
  { const cx = x0 - L * 0.45; pool.add(new THREE.CylinderGeometry(5, 5.4, 14, 8), st, V(cx, H + 7, z), null, null, c(0.03)); pool.add(new THREE.ConeGeometry(5.2, 22, 8), roofM, V(cx, H + 25, z)); pool.add(new THREE.SphereGeometry(0.6, 10, 8), gold, V(cx, H + 36.5, z)); }
  // big square tower at the far end with corner turrets
  { const tx = x0 - L + 11, TW = 22, TH = 74;
    pool.add(rbox(TW, TH, TW, 0.15), st, V(tx, TH / 2, z), null, null, c(0.03));
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { pool.add(new THREE.CylinderGeometry(1.6, 1.8, TH + 8, 8), st, V(tx + sx * TW / 2, (TH + 8) / 2, z + sz * TW / 2), null, null, c(0.04)); pool.add(new THREE.ConeGeometry(1.9, 6, 8), roofM, V(tx + sx * TW / 2, TH + 11, z + sz * TW / 2)); pool.add(new THREE.SphereGeometry(0.35, 8, 6), gold, V(tx + sx * TW / 2, TH + 14.2, z + sz * TW / 2)); }
    for (const side of [1, -1]) for (let y = 8; y < TH - 4; y += 9) for (const dx of [-6, 0, 6]) pool.add(rbox(2.6, 5.5, 0.3, 0.04), dark, V(tx + dx, y, z + side * (TW / 2 + 0.05)));
    pool.add(rbox(TW + 1.5, 1.2, TW + 1.5, 0.08), st, V(tx, TH + 0.6, z), null, null, c(0.02));
    const fp = mesh(g, new THREE.CylinderGeometry(0.15, 0.15, 12, 8), M("#e8e2d4", 0.5), tx, TH + 7, z); fp.castShadow = true;
    const flag = mesh(g, new THREE.PlaneGeometry(5, 3, 8, 2), M("#b3262e", 0.7, 0, { side: THREE.DoubleSide }), tx + 2.6, TH + 11.3, z); g.userData.flag = flag; }
  pool.build(g);
  return shadowAll(g);
}

/** red double-decker (length along +Z). userData.animate(t, speed) spins wheels */
export function bus({ color = "#c8202a", seed = 3 } = {}) {
  const g = new THREE.Group(), red = M(color, 0.35, 0.25), glass = M("#203040", 0.1, 0.3), blk = M("#1a1a1e", 0.6), cream = M("#efe6cf", 0.5);
  mesh(g, rbox(2.5, 1.9, 10, 0.25), red, 0, 1.45, 0); mesh(g, rbox(2.5, 1.9, 9.6, 0.3), red, 0, 3.4, -0.15);
  for (const y of [1.9, 3.75]) for (const s of [-1, 1]) for (let z = -4.2; z < 4.4; z += 1.4) mesh(g, rbox(0.04, 0.85, 1.2, 0.05), glass, s * 1.26, y, z);
  mesh(g, rbox(2.3, 0.9, 0.04, 0.05), glass, 0, 1.95, 5.0); mesh(g, rbox(2.3, 0.9, 0.04, 0.05), glass, 0, 3.75, 4.66);
  mesh(g, rbox(2.52, 0.12, 9.9, 0.02), cream, 0, 2.45, 0); mesh(g, rbox(2.0, 0.35, 0.05, 0.03), M("#f2e6a0", 0.4, 0, { emissive: "#f2d070", ei: 0.4 }), 0, 4.15, 4.8);
  const wheels = [];
  for (const z of [-3.2, 3.3]) for (const s of [-1, 1]) { const w = mesh(g, new THREE.CylinderGeometry(0.55, 0.55, 0.35, 18), blk, s * 1.05, 0.55, z, 0, 0, PI / 2); wheels.push(w); mesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.37, 12), MAT.steel(), s * 1.05, 0.55, z, 0, 0, PI / 2); }
  for (const s of [-1, 1]) mesh(g, new THREE.SphereGeometry(0.16, 10, 8), M("#fff6d8", 0.2, 0, { emissive: "#fff0c0", ei: 1.2 }), s * 0.85, 0.95, 5.02);
  g.userData.animate = (t, sp) => { for (const w of wheels) w.rotation.x = t * sp / 0.55; };
  return shadowAll(g);
}

/** park swing set: bar along Z at height h, seats on 2 chains. userData.setAngle(i, a) (a around the bar axis), seat(i) world */
export function swingSet({ h = 3.0, seats = 1, w = 1.6, color = "#d8432f", seat = "#2f6aa8" } = {}) {
  const g = new THREE.Group(), pm = M(color, 0.4, 0.4), chain = M("#9aa0a8", 0.3, 0.9);
  const legL = Math.hypot(h, 0.9);
  for (const z of [-w / 2 - 0.1, w / 2 + 0.1]) for (const s of [-1, 1]) mesh(g, new THREE.CylinderGeometry(0.06, 0.07, legL, 10), pm, s * 0.45, h / 2, z, 0, 0, -s * Math.atan2(0.9, h));
  mesh(g, new THREE.CylinderGeometry(0.07, 0.07, w + 0.6, 12), pm, 0, h, 0, PI / 2);
  const swings = [];
  for (let i = 0; i < seats; i++) {
    const piv = new THREE.Group(); piv.position.set(0, h, (i - (seats - 1) / 2) * 0.9); g.add(piv);
    for (const s of [-1, 1]) mesh(piv, new THREE.CylinderGeometry(0.012, 0.012, h - 0.45, 4), chain, 0, -(h - 0.45) / 2, s * 0.22);
    const st = mesh(piv, rbox(0.3, 0.05, 0.5, 0.02), M(seat, 0.5), 0, -(h - 0.45), 0);
    swings.push({ piv, st });
  }
  g.userData = { swings, h,
    setAngle(i, a) { swings[i].piv.rotation.z = a; },
    seatWorld(i, out = V()) { g.updateMatrixWorld(true); return swings[i].st.getWorldPosition(out); } };
  return shadowAll(g);
}

/** straight embankment wall along X at z (river side +Z), from y0 (river bed) to top; granite + parapet */
export function embankment({ x0 = -300, x1 = 300, z = 24, y0 = -7, top = 0.9, seed = 5, dir = 1 } = {}) {
  const g = new THREE.Group(), pool = new Pool(), R = rng(seed), st = M("#ffffff", 0.9);
  pool.add(rbox(x1 - x0, top - y0, 3, 0.1), st, V((x0 + x1) / 2, (top + y0) / 2, z + dir * 1.5), null, null, new THREE.Color("#b9b2a4"));
  for (let x = x0; x < x1; x += 2.4) pool.add(rbox(2.3, 0.45, 0.7, 0.08), st, V(x + 1.2, top + 0.22, z + dir * 0.4), null, null, tint("#c9c1b2", R, 0.07));
  for (let x = x0; x < x1; x += 1.2) for (let y = y0 + 0.6; y < top - 0.3; y += 0.6) pool.add(rbox(1.15, 0.55, 0.12, 0.04), st, V(x + 0.6 + ((y * 10) % 2 ? 0.3 : 0), y, z + dir * 3.02), null, null, tint("#a9a293", R, 0.06));
  pool.build(g);
  return shadowAll(g);
}
