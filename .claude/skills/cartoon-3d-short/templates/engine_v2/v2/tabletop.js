// tabletop.js - DIORAMA look kit (2026-12-12, user: "gefällt mir sogar gut"): the story world is a hand-built model on a
// workshop table. Use with ?dio=1 (globalThis.__DIO) in any story:
//   const tt = buildTabletop(scene, { clipRoot: world, heightAt: ter.heightAt, bounds: [x0, x1, z0, z1], tableY: -13,
//                                     resin: [{ axis: "x", at: x0, from: z0, to: z1, y0: -7.7, y1: -3.5 }] });
//   lookAt  -> dioramaLook(L, inside)        (no haze, warm workshop env instead of sky, neutral grade)
//   dofAt   -> tiltShift(rig(f), inside)     (focus = camera->look distance, narrow band = miniature)
//   ending  -> makePenny() + pennyDrop(penny, f, f0, target)   (real-size coin falls next to the model, bounces, settles)
// Camera: start on the table wide and DIVE into the model; end by flying back OUT to the table (see stories/bigben.js rigD).
// Characters: StickPuppet (stick3d.js) via cast3d when __DIO is set. The giant hand (hand.js) exists but is OFF by default
// (user preferred the short without it).
import * as THREE from "three";
import * as P from "./props.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;

function strataTexture() {
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 512; const x = cv.getContext("2d");
  const bands = [["#4f8a2a", 0.03], ["#5b3b22", 0.1], ["#7a5233", 0.18], ["#9b7650", 0.14], ["#6d4a2e", 0.2], ["#b8a07a", 0.13], ["#5a4632", 0.22]];
  let y = 0; for (const [c, h] of bands) { x.fillStyle = c; x.fillRect(0, y, 64, h * 512 + 1); y += h * 512; }
  const r = P.rng(7); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "30,20,10" : "230,210,180"},${0.15 + r() * 0.2})`; x.fillRect(r() * 64, r() * 512, 1 + r() * 3, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
export function woodTexture(rep = 10) {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d"), r = P.rng(3);
  for (let i = 0; i < 8; i++) { x.fillStyle = ["#8a5a34", "#7d5030", "#94623a", "#835532"][i % 4]; x.fillRect(0, i * 128, 1024, 128);
    for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(40,22,10,${0.05 + r() * 0.12})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const yy = i * 128 + r() * 128; x.moveTo(0, yy); x.bezierCurveTo(300, yy + r() * 10 - 5, 700, yy + r() * 10 - 5, 1024, yy + r() * 6 - 3); x.stroke(); }
    x.fillStyle = "rgba(20,10,5,0.6)"; x.fillRect(0, i * 128, 1024, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t;
}

/** v6: polished mahogany (user reference: deep red-brown, long light/dark grain stripes, glossy) */
export function mahoganyTexture(rep = 6) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const x = c.getContext("2d"), r = P.rng(17);
  x.fillStyle = "#6a2e18"; x.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024;) { const h = 6 + r() * 40, k = r(); x.fillStyle = k < 0.3 ? "#4e200f" : k < 0.65 ? "#6a2e18" : k < 0.88 ? "#82401f" : "#9a5228"; x.fillRect(0, y, 1024, h * 0.5); y += h * 0.5; }
  for (let k = 0; k < 420; k++) { x.strokeStyle = `rgba(${r() < 0.5 ? "40,14,6" : "170,90,45"},${0.05 + r() * 0.1})`; x.lineWidth = 0.6 + r() * 2.2; x.beginPath(); const yy = r() * 1024, a = r() * 14;
    x.moveTo(0, yy); x.bezierCurveTo(340, yy + a, 680, yy - a, 1024, yy + r() * 4 - 2); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep * 0.4, rep * 2.2); t.anisotropy = 8; return t;
}

/** v6: ornate gilded frame around the plinth (user reference): base plinth, wall with recessed relief panels + rosettes,
 *  moldings, top rail with balusters, domed corner + mid towers with rings/windows/finials, a crest cartouche (fleur-de-lis)
 *  on the front side. bounds = clip box; the frame stands just OUTSIDE it, top at topY. */
export function ornateFrame([x0, x1, z0, z1], tableY, { topY = 3, T = 5, front = "z1" } = {}) {
  const g = new THREE.Group(); g.name = "ornateFrame";
  const gold = new THREE.MeshPhysicalMaterial({ color: "#c99a48", metalness: 0.55, roughness: 0.32, clearcoat: 0.4 }), dark = new THREE.MeshPhysicalMaterial({ color: "#8a6228", metalness: 0.55, roughness: 0.4 }),
    pale = new THREE.MeshPhysicalMaterial({ color: "#ecca80", metalness: 0.55, roughness: 0.26, clearcoat: 0.4 }), glassM = new THREE.MeshStandardMaterial({ color: "#2a1c10", roughness: 0.3, metalness: 0.4 });
  const H = topY - tableY, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
  const box = (w, h, d, m, x, y, z, ry = 0, r = 0.25) => { const o = new THREE.Mesh(P.rbox(w, h, d, r), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  const bar = (len, rad, m, x, y, z, ry) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 12), m); o.rotation.set(0, ry, Math.PI / 2); o.position.set(x, y, z); g.add(o); return o; };
  // the four sides as (centre, length, outward normal angle)
  const sides = [[cx, z1 + T / 2, W, 0], [cx, z0 - T / 2, W, Math.PI], [x1 + T / 2, cz, D, Math.PI / 2], [x0 - T / 2, cz, D, -Math.PI / 2]];
  for (const [sx, sz, L, ry] of sides) {
    const nx = Math.sin(ry), nz = Math.cos(ry), along = (u, out, y) => [sx + Math.cos(ry) * u + nx * out, y, sz - Math.sin(ry) * u + nz * out];
    const Lx = L + 2 * T;
    box(Lx + 2, 2.4, T + 2.2, dark, ...along(0, 0.6, tableY + 1.2), ry);                 // base plinth
    box(Lx, H - 2.4, T, gold, ...along(0, 0, tableY + 2.4 + (H - 2.4) / 2), ry);         // wall
    for (const [y, rad, out] of [[tableY + 2.6, 0.9, T / 2 + 0.3], [tableY + 4.4, 0.45, T / 2 + 0.2], [topY - 2.2, 0.5, T / 2 + 0.2], [topY - 0.6, 0.85, T / 2 + 0.35]])
      bar(Lx, rad, pale, ...along(0, out, y), ry);                                        // moldings
    box(Lx + 1.4, 0.9, T + 1.6, gold, ...along(0, 0.1, topY + 0.2), ry);                 // top cap
    // recessed panels with a frame + rosette, between the towers
    const n = Math.max(3, Math.round(L / 30)), pw = L / n;
    for (let i = 0; i < n; i++) { const u = -L / 2 + pw * (i + 0.5), py = (tableY + 5 + topY - 2.8) / 2, ph = topY - 2.8 - (tableY + 5);
      box(pw - 5, ph, 0.6, dark, ...along(u, T / 2 - 0.1, py), ry, 0.1);
      for (const [du, dy, w, h] of [[0, ph / 2 - 0.5, pw - 5, 0.7], [0, -ph / 2 + 0.5, pw - 5, 0.7], [-(pw - 5) / 2 + 0.35, 0, 0.7, ph], [(pw - 5) / 2 - 0.35, 0, 0.7, ph]]) box(w, h, 0.9, pale, ...along(u + du, T / 2 + 0.2, py + dy), ry, 0.15);
      const ro = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.45, 10, 24), pale); ro.position.set(...along(u, T / 2 + 0.4, py)); ro.rotation.y = ry; g.add(ro);
      const rc = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 10), gold); rc.position.set(...along(u, T / 2 + 0.4, py)); g.add(rc);
      for (const sd of [-1, 1]) { const sc = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.3, 8, 18, Math.PI * 1.3), pale); sc.position.set(...along(u + sd * 4.2, T / 2 + 0.35, py)); sc.rotation.set(0, ry, sd > 0 ? 0.6 : Math.PI - 0.6 - Math.PI * 0.3); g.add(sc); } }
    // balusters along the top
    const nb = Math.floor(Lx / 3.2), bg = new THREE.CylinderGeometry(0.32, 0.42, 1.8, 8), inst = new THREE.InstancedMesh(bg, gold, nb), m4 = new THREE.Matrix4();
    for (let i = 0; i < nb; i++) { const p = along(-Lx / 2 + (i + 0.5) * (Lx / nb), 0.2, topY + 1.55); inst.setMatrixAt(i, m4.makeTranslation(...p)); } g.add(inst);
    bar(Lx, 0.35, gold, ...along(0, 0.2, topY + 2.55), ry);                               // hand rail
  }
  // towers: corners + middle of the long sides
  const tower = (x, z, R) => { const t = new THREE.Group(); t.position.set(x, tableY, z); g.add(t);
    const add = (geo, m, y, sx = 1, sy = 1) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.scale.set(sx, sy, sx); t.add(o); return o; };
    add(new THREE.CylinderGeometry(R * 1.25, R * 1.35, 2.6, 32), dark, 1.3);
    add(new THREE.CylinderGeometry(R, R, H + 2, 32), gold, 2.6 + (H + 2) / 2);
    for (const y of [3.2, 6, H - 1, H + 2.6]) add(new THREE.TorusGeometry(R * 1.04, 0.42, 8, 32), pale, y).rotation.x = Math.PI / 2;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, w = new THREE.Mesh(P.rbox(1.0, 3.2, 0.5, 0.2), glassM); w.position.set(Math.sin(a) * R, H - 4.5, Math.cos(a) * R); w.rotation.y = a; t.add(w);
      const fl = new THREE.Mesh(P.rbox(0.45, H - 9, 0.5, 0.2), pale); fl.position.set(Math.sin(a + Math.PI / 8) * R, 4 + (H - 9) / 2, Math.cos(a + Math.PI / 8) * R); fl.rotation.y = a; t.add(fl); }
    add(new THREE.CylinderGeometry(R * 1.15, R * 1.05, 1.2, 32), gold, H + 3.6);
    add(new THREE.SphereGeometry(R * 1.02, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), gold, H + 4.2, 1, 1.05);
    add(new THREE.CylinderGeometry(R * 0.32, R * 0.4, 2.2, 16), pale, H + 4.2 + R + 0.8);
    add(new THREE.SphereGeometry(R * 0.38, 16, 10), gold, H + 4.2 + R + 2.3);
    add(new THREE.ConeGeometry(0.35, 4.2, 10), pale, H + 4.2 + R + 4.6); };
  const R = T * 0.9;
  for (const x of [x0 - T / 2, x1 + T / 2]) for (const z of [z0 - T / 2, z1 + T / 2]) tower(x, z, R);
  if (D > W) for (const x of [x0 - T / 2, x1 + T / 2]) tower(x, cz, R * 0.85); else for (const z of [z0 - T / 2, z1 + T / 2]) tower(cx, z, R * 0.85);
  // crest cartouche on the front: oval medallion + fleur-de-lis + scroll volutes
  { const fz = front === "z1" ? z1 + T + 0.6 : z0 - T - 0.6, cy = (tableY + topY) / 2 + 0.6, c = new THREE.Group(); c.position.set(cx, cy, fz); if (front !== "z1") c.rotation.y = Math.PI; g.add(c);
    const add = (geo, m, x, y, z = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.scale.set(sx, sy, sz); c.add(o); return o; };
    add(new THREE.CylinderGeometry(4.6, 4.6, 1.0, 40), gold, 0, 0, 0.2).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(4.6, 0.55, 10, 40), pale, 0, 0, 0.7);
    add(new THREE.TorusGeometry(3.6, 0.25, 8, 40), pale, 0, 0, 0.8);
    add(new THREE.SphereGeometry(1, 16, 12), pale, 0, 0.7, 1.0, 0, 0.75, 2.2, 0.5);                           // fleur-de-lis: centre petal
    for (const sd of [-1, 1]) add(new THREE.TorusGeometry(1.2, 0.42, 8, 16, Math.PI * 1.1), pale, sd * 1.0, 0.4, 1.0, sd > 0 ? -0.2 : Math.PI + 0.2 - Math.PI * 0.1);
    add(P.rbox(3.2, 0.6, 0.6, 0.2), pale, 0, -0.6, 1.0); add(new THREE.ConeGeometry(0.6, 1.6, 10), pale, 0, -1.6, 1.0, Math.PI);
    for (const sd of [-1, 1]) { add(new THREE.TorusGeometry(2.2, 0.5, 8, 20, Math.PI * 1.4), pale, sd * 7.2, 0.6, 0.5, sd > 0 ? -0.3 : Math.PI + 0.3 - Math.PI * 0.4);
      add(new THREE.TorusGeometry(1.2, 0.4, 8, 16, Math.PI * 1.5), pale, sd * 10.5, -0.6, 0.5, sd > 0 ? Math.PI : 0.2); add(P.rbox(9, 0.5, 0.5, 0.2), pale, sd * 9.5, -2.6, 0.4); } }
  P.shadowAll(g); return g;
}

/** clip the world to a plinth, skirt it with earth strata (top edge = terrain profile), fill river cuts with resin,
 *  put it on a workshop table with walls, a bright window, clutter, paint pots and a pencil (scale cues). */
export function buildTabletop(scene, { clipRoot, heightAt, bounds: [x0, x1, z0, z1], tableY = -13, resin = [], frame = null, pencil = [170, 190], pots = [[190, 40, "#c0392b"], [212, 0, "#2f6aa8"], [176, 90, "#f2b632"]], outdoor = false }) {
  // outdoor:true (2026-12-13) = no infinite table plane, no workshop box/window/clutter: outdoor.js builds a finite garden table + sky
  const planes = [new THREE.Plane(V(1, 0, 0), -x0), new THREE.Plane(V(-1, 0, 0), x1), new THREE.Plane(V(0, 0, 1), -z0), new THREE.Plane(V(0, 0, -1), z1)];
  if (clipRoot) clipRoot.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { m.clippingPlanes = planes; m.clipShadows = true; } });
  const g = new THREE.Group(); g.name = "tabletop"; scene.add(g);
  const skirtM = new THREE.MeshStandardMaterial({ map: strataTexture(), roughness: 0.9, side: THREE.DoubleSide });
  const skirt = (ax, bx, az, bz) => { const n = 240, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(ax, bx, k), z = lerp(az, bz, k), top = heightAt(x, z);
      pos.push(x, top, z, x, tableY, z); const L = Math.hypot(bx - ax, bz - az) * k / 40; uv.push(L, 1, L, 0); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, skirtM)); };
  if (!frame) { skirt(x0, x1, z1, z1); skirt(x0, x1, z0, z0); skirt(x0, x0, z0, z1); skirt(x1, x1, z0, z1); }
  const resinM = new THREE.MeshPhysicalMaterial({ color: "#2f7d96", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82, side: THREE.DoubleSide });
  for (const r of frame ? [] : resin) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r.to - r.from, r.y1 - r.y0), resinM);
    if (r.axis === "x") { m.rotation.y = Math.PI / 2; m.position.set(r.at + Math.sign(r.at) * -0.05, (r.y0 + r.y1) / 2, (r.from + r.to) / 2); }
    else m.position.set((r.from + r.to) / 2, (r.y0 + r.y1) / 2, r.at + Math.sign(r.at) * -0.05);
    g.add(m); }
  const table = outdoor ? new THREE.Group() : new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), frame ? new THREE.MeshPhysicalMaterial({ map: mahoganyTexture(), roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18 }) : new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.55, color: "#e6dedb" })); /* v5: tint, the shared grade made it orange */ table.rotation.x = -Math.PI / 2; table.position.y = tableY; g.add(table);
  const shop = outdoor ? new THREE.Group() : new THREE.Mesh(new THREE.BoxGeometry(3400, 1800, 3400), new THREE.MeshStandardMaterial({ color: "#3a2e26", roughness: 0.9, side: THREE.BackSide })); shop.position.y = tableY + 880; shop.userData.noShadow = true; g.add(shop);
  const win = outdoor ? new THREE.Group() : new THREE.Mesh(new THREE.PlaneGeometry(900, 620), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe2ff").multiplyScalar(2.0) })); win.position.set(-300, tableY + 650, -1695); win.userData.noShadow = true; g.add(win);
  const R = P.rng(12); for (let i = 0; i < (outdoor ? 0 : 12); i++) { const b = new THREE.Mesh(P.rbox(60 + R() * 90, 80 + R() * 220, 60 + R() * 70, 5), P.M(["#6a2f24", "#2f4a5a", "#c9a24a", "#4a3a2a", "#e0d6c0"][i % 5], 0.7)); b.position.set(-500 + i * 110, tableY + 60, -900 - R() * 200); g.add(b); }
  for (const [x, z, c] of pots) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 24, 32), P.M("#d9d9d9", 0.3, 0.8)); pot.position.set(x, tableY + 12, z); g.add(pot);
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.6, 32), P.M(c, 0.2)); pt.position.set(x, tableY + 24, z); g.add(pt); }
  if (pencil) { const pen = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 170, 6), P.M("#f2b632", 0.5)); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.6; pen.position.set(pencil[0], tableY + 3.2, pencil[1]); g.add(pen); }
  if (frame) g.add(ornateFrame([x0, x1, z0, z1], tableY, frame));
  P.shadowAll(g); shop.castShadow = shop.receiveShadow = false; win.castShadow = false;
  return { group: g, planes, tableY };
}

/** light override per beat: no aerial haze/god rays (the air is a few metres of workshop), env = warm workshop bounce
 *  instead of blue sky (blue env turned the table purple at dawn), neutral grade (golden grades turned it all red). */
export function dioramaLook(L, inside = false) {
  const night = L.preset === "night";
  // v5: ONE grade for every diorama shot (day/dusk/night, inside/outside) - only exposure + light colour change per beat.
  // Clean, saturated, crisp contrast, cool shadows, neutral whites (v4 interior grade, which the user liked).
  const GR = { sat: 1.15, contrast: 1.15, lift: [0.0, 0.004, 0.022], gain: [1.0, 1.0, 1.01], warmHi: 0.03, coolLo: 0.2 };
  const warm = night || inside ? {} : { skyTop: "#a7a6a2", skyMid: "#c9bfae", skyHor: "#e6dccb", ground: "#5a4a3a", sunColor: "#ffe9cc", bloom: { threshold: 1.1, intensity: 0.3 } };
  // dollhouse interior by day = cool sky-blue fill from the workshop window + warm key
  const room = inside && L.preset === "interior" ? { skyTop: "#6f9fe0", skyMid: "#a9c8f0", skyHor: "#e8eef4", ground: "#9a7a5a", envI: 0.6, exposure: 1.24, sunI: 7.5,
    bloom: { threshold: 1.1, intensity: 0.3 } } : {};
  const nightG = night ? { grade: { ...GR, gain: inside ? [0.97, 1.0, 1.03] : [0.92, 0.98, 1.1] } } : { grade: GR };   // outside night keeps a moonlit blue
  return { ...L, over: { ...(L.over || {}), fogDensity: 0, godrays: 0, ...warm, ...room, ...nightG } };
}

/** tilt-shift: focus on the look point, narrow band. Outside the band is ~9 % of the distance (bokeh 5.5); interiors
 *  are kept a bit gentler so faces/props in a room stay readable. */
export function tiltShift(r, inside = false) {
  const d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]);
  return inside ? { focus: d, range: Math.max(0.45, d * 0.075), bokeh: 4.8 } : { focus: d, range: Math.max(1, d * 0.09), bokeh: 5.5 };
}

/** real-size old penny at model scale (1 cm = 1.05 m -> r 15.5 m): copper disc, rim + inner ring, bust relief */
export function makePenny() {
  const p = new THREE.Group(), cu = P.M("#e0915a", 0.22, 0.7), cuD = P.M("#b06a3a", 0.3, 0.7);
  p.add(new THREE.Mesh(new THREE.CylinderGeometry(15.5, 15.5, 1.5, 96), cu));
  for (const [r, w] of [[14.6, 0.5], [11.8, 0.25]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 96), cuD); t.rotation.x = Math.PI / 2; t.position.y = 0.78; p.add(t); }
  const bust = new THREE.Mesh(new THREE.SphereGeometry(5.5, 32, 16), cuD); bust.scale.set(0.8, 0.12, 1); bust.position.set(0, 0.8, -1); p.add(bust);
  P.shadowAll(p); p.visible = false; return p;
}

/** coin drop as a pure function of f: falls in from above (tilted, spinning), lands at f0 + 14, bounces twice, then
 *  wobbles flat like a real coin (decaying tilt that precesses) and rests. target = resting centre (Vector3). */
export function pennyDrop(p, f, f0, target, { height = 120 } = {}) {
  const fall = 14; p.visible = f >= f0 - 2; if (!p.visible) return;
  const t = f - f0; let y = 0, tilt = 0, prec = 0;
  if (t < fall) { const k = Math.max(0, t) / fall; y = height * (1 - k * k); tilt = 0.9 * (1 - k) + 0.25; prec = t * 0.35; }
  else { const b = t - fall, bounces = [[0, 9, 9], [9, 6, 3.5]];
    for (const [s, len, h] of bounces) if (b >= s && b < s + len) { const u = (b - s) / len; y = h * 4 * u * (1 - u); }
    tilt = 0.25 * Math.exp(-b / 10); prec = fall * 0.35 + b * (0.5 + b * 0.04); }
  p.position.set(target.x, target.y + y + Math.sin(tilt) * 15.5 * 0.5, target.z);
  p.rotation.set(Math.cos(prec) * tilt, t < fall ? t * 0.2 : 0, Math.sin(prec) * tilt);
}

/** DOLLHOUSE cut-away for interiors (2026-12-12, "interiors read like a normal room"): one slanted clip plane slices
 *  walls / ceiling / dial backs like a cut-away model (full height on one side, knee-high on the other), the cut faces
 *  show as cream foam board (back-face twin), the room stands on a painted base board on a cutting mat on the workshop
 *  table, and a GIANT workshop (1:20 - mug, desk lamp, pencil, ruler, glue, paint pots, shelves, bright window) is
 *  visible over the cut, blurred by the tilt-shift. Room-local cut: keep y <= y0 - ax*x + az*z.
 *  keep = subtrees that are never clipped (movement, pendulum ...). Returns { shop (group in room space), plane }. */
export function dollhouse(room, { y0 = 5.2, ax = 0.3, az = -0.55, S = 5.4, keep = [], foam = "#efe6d2", open = [0], hide = () => false } = {}) {
  room.updateMatrixWorld(true);
  // open walls (front of the dollhouse): ExtrudeGeometry walls are built in order i = 0..3 (+Z, +X, -Z, -X)
  const wallsI = []; room.children.forEach((o) => { if (o.isMesh && o.geometry?.type === "ExtrudeGeometry") wallsI.push(o); });
  for (const i of open) { if (wallsI[i]) wallsI[i].visible = false; const db = room.userData.dialBacks?.[i]; if (db) db.visible = false; }
  room.traverse((o) => { if (o.isMesh && hide(o)) o.visible = false; });
  // (room is only translated in y; the plane is in world space). NB: Plane keeps a REFERENCE to the normal vector.
  const Y = room.position.y, n = V(-ax, -1, az), nl = n.length(), plane = new THREE.Plane(n.clone().divideScalar(nl), (y0 + Y) / nl);
  const skip = new Set(); for (const k of keep) k.traverse((o) => skip.add(o));
  const clones = new Map(), foamM = new THREE.MeshStandardMaterial({ color: foam, roughness: 0.85, side: THREE.BackSide, clippingPlanes: [plane] });
  const caps = [];
  room.traverse((o) => {
    if (!o.isMesh || !o.visible || skip.has(o) || o.material?.isShaderMaterial) return;
    const one = (m) => { if (!m || m.isShaderMaterial || m.isSpriteMaterial) return m; let c = clones.get(m); if (!c) { c = m.clone(); c.clippingPlanes = [plane]; c.clipShadows = true; clones.set(m, c); } return c; };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
    if (o.geometry?.type === "ExtrudeGeometry" || (o.geometry?.boundingBox || (o.geometry?.computeBoundingBox(), o.geometry.boundingBox)).max.y - (o.geometry.boundingBox.min.y) > 6) caps.push(o);
  });
  for (const db of room.userData.dialBacks || []) if (db.userData.glass && clones.get(db.userData.glass)) db.userData.glass = clones.get(db.userData.glass);   // story animates the clone
  for (const o of caps) { const t = new THREE.Mesh(o.geometry, foamM); t.position.copy(o.position); t.quaternion.copy(o.quaternion); t.scale.copy(o.scale); t.castShadow = false; t.receiveShadow = true; o.parent.add(t); }
  // the giant workshop around the model (room-local coordinates; scale ~1:20: a mug is 2 m tall)
  const shop = new THREE.Group(); shop.name = "dollhouseShop"; room.add(shop);
  const add = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.rotation.set(rx, ry, rz); shop.add(k); return k; };
  const TB = -1.05;                                           // table top (model base board sits on it)
  const table = add(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ map: woodTexture(14), roughness: 0.5 }), 0, TB, 0, -Math.PI / 2);
  // cutting mat (green, grid lines) under the model
  { const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d"); x.fillStyle = "#2f6a4a"; x.fillRect(0, 0, 1024, 1024);
    x.strokeStyle = "rgba(220,240,220,0.55)"; for (let i = 0; i <= 32; i++) { x.lineWidth = i % 8 ? 1.5 : 4; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 1024); x.moveTo(0, i * 32); x.lineTo(1024, i * 32); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    add(new THREE.PlaneGeometry(34, 34), new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 }), 2, TB + 0.02, 1, -Math.PI / 2, 0, 0.08); }
  // painted base board under the walls (the "dollhouse" plinth edge)
  add(P.rbox(2 * S + 1.6, 0.5, 2 * S + 1.6, 0.06), P.M("#2c3d4a", 0.6), 0, TB + 0.27, 0);
  add(P.rbox(2 * S + 1.7, 0.06, 2 * S + 1.7, 0.02), P.M("#d8b060", 0.3, 0.9), 0, TB + 0.5, 0);
  // giant props (all on the table top)
  const mugM = P.M("#e9e2d2", 0.25), mug = add(new THREE.CylinderGeometry(1.0, 0.95, 2.2, 40, 1, true), mugM, 7.8, TB + 1.1, 7.8); mugM.side = THREE.DoubleSide;
  add(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 40), P.M("#3a2414", 0.2), 7.8, TB + 1.75, 7.8);                       // coffee
  add(new THREE.TorusGeometry(0.55, 0.13, 10, 24, Math.PI * 1.2), mugM, 8.85, TB + 1.15, 7.8, 0, 0, -Math.PI * 0.6);
  add(new THREE.CylinderGeometry(0.17, 0.17, 3.8, 6), P.M("#f2b632", 0.5), -5, TB + 0.17, 8.2, 0, 0.5, Math.PI / 2);   // pencil
  add(new THREE.ConeGeometry(0.17, 0.4, 6), P.M("#e8c9a0", 0.7), -5 + Math.cos(0.5) * 2.1, TB + 0.17, 8.2 - Math.sin(0.5) * 2.1, 0, 0.5, -Math.PI / 2);
  { const c = document.createElement("canvas"); c.width = 1024; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#d9dde2"; x.fillRect(0, 0, 1024, 64); x.fillStyle = "#222";
    for (let i = 0; i < 100; i++) x.fillRect(i * 10.24, 0, 1.5, i % 10 ? (i % 5 ? 14 : 22) : 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    add(new THREE.BoxGeometry(9, 0.05, 0.7), [P.M("#b8bcc2", 0.3, 0.9), P.M("#b8bcc2", 0.3, 0.9), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35, metalness: 0.6 }), P.M("#b8bcc2", 0.3, 0.9), P.M("#b8bcc2", 0.3, 0.9), P.M("#b8bcc2", 0.3, 0.9)], 10, TB + 0.03, -11, 0, -0.35, 0); }
  add(new THREE.CylinderGeometry(0.7, 0.75, 2.6, 24), P.M("#f4f4ee", 0.4), -12, TB + 1.3, -7);                          // glue
  add(new THREE.ConeGeometry(0.45, 1.0, 20), P.M("#e8672a", 0.4), -12, TB + 3.1, -7);
  for (const [x, z, c] of [[-10.5, 8, "#c0392b"], [-12.6, 6.2, "#2f6aa8"], [-9.4, 10.6, "#f2b632"]]) { add(new THREE.CylinderGeometry(0.9, 0.9, 1.1, 28), P.M("#d0d0d0", 0.3, 0.8), x, TB + 0.55, z); add(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 28), P.M(c, 0.2), x, TB + 1.1, z); }
  add(new THREE.CylinderGeometry(0.1, 0.1, 6, 10), P.M("#9a6a3a", 0.5), -11, TB + 2.4, 8.2, 0.2, 0, 0.6);                // brush in the red pot
  // desk lamp: base, two arms, head pointing down at the model (+ warm light)
  const lm = P.M("#c8432f", 0.35, 0.3);
  add(new THREE.CylinderGeometry(2.2, 2.4, 0.5, 32), lm, -14, TB + 0.25, -14);
  add(new THREE.CylinderGeometry(0.22, 0.22, 16, 10), P.M("#bfc4c8", 0.3, 0.9), -14, TB + 8, -14, 0, 0, 0.15);
  add(new THREE.CylinderGeometry(0.22, 0.22, 14, 10), P.M("#bfc4c8", 0.3, 0.9), -10.6, TB + 17.5, -10.8, 0.9, 0, -0.75);
  const head = add(new THREE.ConeGeometry(3.0, 3.6, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#c8432f", roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }), -6.5, TB + 20, -6.5, 0.5, 0, -0.45);
  add(new THREE.SphereGeometry(1.2, 20, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff1d0").multiplyScalar(3) }), -6.2, TB + 18.8, -6.2);
  const lampL = new THREE.PointLight("#ffd7a0", 0, 60, 1.4); lampL.position.set(-6, TB + 18, -6); shop.add(lampL); shop.userData.lamp = lampL;
  // the human-size room around the table: walls, bright window, shelves with jars and boxes
  const walls = add(new THREE.BoxGeometry(120, 90, 120), new THREE.MeshStandardMaterial({ color: "#b59a7c", roughness: 0.95, side: THREE.BackSide, emissive: "#3a2a1c", emissiveIntensity: 0.3 }), 0, TB + 30, 0);   // v5: .6 -> .3, wides had milky darks
  walls.userData.noShadow = true;
  // big bright window right behind the model (back light through the cut) + bars
  add(new THREE.PlaneGeometry(64, 34), new THREE.MeshBasicMaterial({ color: new THREE.Color("#e4efff").multiplyScalar(2.4) }), 4, TB + 24, -59.4);
  for (const y of [7, 24, 41]) add(new THREE.BoxGeometry(66, 1.2, 1.2), P.M("#f2efe8", 0.6), 4, TB + y, -59);
  for (const x of [-28, -7, 15, 36]) add(new THREE.BoxGeometry(1.2, 35, 1.2), P.M("#f2efe8", 0.6), x, TB + 24, -59);
  // pegboard with giant tools on the left wall, shelves with jars and boxes on the right wall
  add(new THREE.PlaneGeometry(50, 26), P.M("#c9a678", 0.9), -59.4, TB + 18, -8, 0, Math.PI / 2, 0);
  for (let k = 0; k < 6; k++) add(P.rbox(1.2, 9 + (k % 3) * 3, 1.0, 0.3), P.M(["#c0392b", "#bfc4c8", "#2f6aa8", "#f2b632", "#3a3a3a", "#5fb04a"][k], 0.4, k % 2 ? 0.8 : 0.1), -58.5, TB + 18, -26 + k * 7, 0, 0, 0.1 * (k % 2 ? 1 : -1));
  const R = P.rng(21), cols = ["#c0392b", "#2f6aa8", "#f2b632", "#5fb04a", "#e9dcc0", "#8a4ab0", "#e8672a"];
  for (const y of [8, 20, 32]) { add(P.rbox(60, 1, 9, 0.1), P.M("#6a4a30", 0.7), 54.5, TB + y, 0, 0, Math.PI / 2, 0);
    for (let k = 0; k < 11; k++) { const h = 4 + R() * 6, w = 2.5 + R() * 3; add(R() < 0.5 ? new THREE.CylinderGeometry(w / 2, w / 2, h, 16) : P.rbox(w, h, w, 0.2), P.M(cols[Math.floor(R() * cols.length)], 0.5), 53, TB + y + 0.5 + h / 2, -26 + k * 5.2 + R() * 1.5); } }
  // closer clutter behind the model: book stack, thread spool, jar of brushes, scalpel
  for (let i = 0; i < 4; i++) add(P.rbox(9 - i * 0.6, 1.6, 6.5 - i * 0.3, 0.2), P.M(["#7a2f2a", "#2f4a6a", "#d9c7a0", "#3f6a3a"][i], 0.7), 15, TB + 0.8 + i * 1.6, -15, 0, 0.2 * i - 0.3, 0);
  add(new THREE.CylinderGeometry(1.4, 1.4, 3.2, 24), P.M("#3a7ad0", 0.6), 4, TB + 1.6, -17); add(new THREE.CylinderGeometry(1.9, 1.9, 0.4, 24), P.M("#d8c49a", 0.6), 4, TB + 0.2, -17); add(new THREE.CylinderGeometry(1.9, 1.9, 0.4, 24), P.M("#d8c49a", 0.6), 4, TB + 3.4, -17);
  add(new THREE.CylinderGeometry(1.6, 1.4, 4, 24, 1, true), new THREE.MeshPhysicalMaterial({ color: "#dfeff2", roughness: 0.05, transmission: 0, transparent: true, opacity: 0.35, side: THREE.DoubleSide }), -6, TB + 2, -16);
  for (let k = 0; k < 5; k++) add(new THREE.CylinderGeometry(0.12, 0.12, 8, 8), P.M(["#9a6a3a", "#c0392b", "#2f6aa8", "#9a6a3a", "#f2b632"][k], 0.5), -6 + (k - 2) * 0.5, TB + 5, -16 + (k % 2) * 0.4, 0.15 * (k - 2) * 0.5, 0, 0.12 * (k - 2));
  P.shadowAll(shop); walls.castShadow = walls.receiveShadow = false; table.castShadow = false; head.castShadow = false;
  shop.traverse((o) => { if (o.isMesh && o.material) for (const m of [].concat(o.material)) if (!m.clippingPlanes?.length) { /* shop is never clipped */ } });
  return { shop, plane };
}
