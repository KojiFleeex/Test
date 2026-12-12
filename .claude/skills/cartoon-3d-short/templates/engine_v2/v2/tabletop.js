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
function woodTexture(rep = 10) {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d"), r = P.rng(3);
  for (let i = 0; i < 8; i++) { x.fillStyle = ["#8a5a34", "#7d5030", "#94623a", "#835532"][i % 4]; x.fillRect(0, i * 128, 1024, 128);
    for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(40,22,10,${0.05 + r() * 0.12})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const yy = i * 128 + r() * 128; x.moveTo(0, yy); x.bezierCurveTo(300, yy + r() * 10 - 5, 700, yy + r() * 10 - 5, 1024, yy + r() * 6 - 3); x.stroke(); }
    x.fillStyle = "rgba(20,10,5,0.6)"; x.fillRect(0, i * 128, 1024, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t;
}

/** clip the world to a plinth, skirt it with earth strata (top edge = terrain profile), fill river cuts with resin,
 *  put it on a workshop table with walls, a bright window, clutter, paint pots and a pencil (scale cues). */
export function buildTabletop(scene, { clipRoot, heightAt, bounds: [x0, x1, z0, z1], tableY = -13, resin = [], pencil = [170, 190], pots = [[190, 40, "#c0392b"], [212, 0, "#2f6aa8"], [176, 90, "#f2b632"]] }) {
  const planes = [new THREE.Plane(V(1, 0, 0), -x0), new THREE.Plane(V(-1, 0, 0), x1), new THREE.Plane(V(0, 0, 1), -z0), new THREE.Plane(V(0, 0, -1), z1)];
  if (clipRoot) clipRoot.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { m.clippingPlanes = planes; m.clipShadows = true; } });
  const g = new THREE.Group(); g.name = "tabletop"; scene.add(g);
  const skirtM = new THREE.MeshStandardMaterial({ map: strataTexture(), roughness: 0.9, side: THREE.DoubleSide });
  const skirt = (ax, bx, az, bz) => { const n = 240, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(ax, bx, k), z = lerp(az, bz, k), top = heightAt(x, z);
      pos.push(x, top, z, x, tableY, z); const L = Math.hypot(bx - ax, bz - az) * k / 40; uv.push(L, 1, L, 0); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, skirtM)); };
  skirt(x0, x1, z1, z1); skirt(x0, x1, z0, z0); skirt(x0, x0, z0, z1); skirt(x1, x1, z0, z1);
  const resinM = new THREE.MeshPhysicalMaterial({ color: "#2f7d96", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82, side: THREE.DoubleSide });
  for (const r of resin) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r.to - r.from, r.y1 - r.y0), resinM);
    if (r.axis === "x") { m.rotation.y = Math.PI / 2; m.position.set(r.at + Math.sign(r.at) * -0.05, (r.y0 + r.y1) / 2, (r.from + r.to) / 2); }
    else m.position.set((r.from + r.to) / 2, (r.y0 + r.y1) / 2, r.at + Math.sign(r.at) * -0.05);
    g.add(m); }
  const table = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.55 })); table.rotation.x = -Math.PI / 2; table.position.y = tableY; g.add(table);
  const shop = new THREE.Mesh(new THREE.BoxGeometry(3400, 1800, 3400), new THREE.MeshStandardMaterial({ color: "#3a2e26", roughness: 0.9, side: THREE.BackSide })); shop.position.y = tableY + 880; shop.userData.noShadow = true; g.add(shop);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(900, 620), new THREE.MeshBasicMaterial({ color: new THREE.Color("#cfe2ff").multiplyScalar(2.0) })); win.position.set(-300, tableY + 650, -1695); win.userData.noShadow = true; g.add(win);
  const R = P.rng(12); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(P.rbox(60 + R() * 90, 80 + R() * 220, 60 + R() * 70, 5), P.M(["#6a2f24", "#2f4a5a", "#c9a24a", "#4a3a2a", "#e0d6c0"][i % 5], 0.7)); b.position.set(-500 + i * 110, tableY + 60, -900 - R() * 200); g.add(b); }
  for (const [x, z, c] of pots) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(17, 17, 24, 32), P.M("#d9d9d9", 0.3, 0.8)); pot.position.set(x, tableY + 12, z); g.add(pot);
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.6, 32), P.M(c, 0.2)); pt.position.set(x, tableY + 24, z); g.add(pt); }
  if (pencil) { const pen = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 170, 6), P.M("#f2b632", 0.5)); pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.6; pen.position.set(pencil[0], tableY + 3.2, pencil[1]); g.add(pen); }
  P.shadowAll(g); shop.castShadow = shop.receiveShadow = false; win.castShadow = false;
  return { group: g, planes, tableY };
}

/** light override per beat: no aerial haze/god rays (the air is a few metres of workshop), env = warm workshop bounce
 *  instead of blue sky (blue env turned the table purple at dawn), neutral grade (golden grades turned it all red). */
export function dioramaLook(L, inside = false) {
  const night = L.preset === "night";
  const warm = night || inside ? {} : { skyTop: "#a7a6a2", skyMid: "#c9bfae", skyHor: "#e6dccb", ground: "#5a4a3a", sunColor: "#ffe9cc",
    grade: { sat: 1.06, contrast: 1.1, lift: [0, 0, 0.01], gain: [1.0, 1.0, 1.0], warmHi: 0.02, coolLo: 0.05 } };
  return { ...L, over: { ...(L.over || {}), fogDensity: 0, godrays: 0, ...warm } };
}

/** tilt-shift: focus on the look point, narrow band. Outside the band is ~9 % of the distance (bokeh 5.5); interiors
 *  are kept a bit gentler so faces/props in a room stay readable. */
export function tiltShift(r, inside = false) {
  const d = Math.hypot(r.pos[0] - r.look[0], r.pos[1] - r.look[1], r.pos[2] - r.look[2]);
  return inside ? { focus: d, range: Math.max(0.6, d * 0.14), bokeh: 3.4 } : { focus: d, range: Math.max(1, d * 0.09), bokeh: 5.5 };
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
