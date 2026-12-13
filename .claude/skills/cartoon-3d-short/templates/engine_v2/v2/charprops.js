// charprops.js - small hand props + interaction helpers for the stick game pieces (molasses chars pass, v9).
// Everything is built once and only re-posed per frame (no allocation in update): props are plain meshes the story
// parks at a hand anchor; strands / puffs / particle arcs are pooled and reset with begin() each frame.
import * as THREE from "three";
import * as P from "./props.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

const shade = (g) => { g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const grp = (...ms) => { const g = new THREE.Group(); for (const m of ms) g.add(m); return g; };
const mesh = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };

/** all props (each a Group, hidden). Sizes in metres at the 1.7 m piece scale. */
export function makeProps(scene) {
  const M = (c, r = 0.7, m = 0) => P.M(c, r, m);
  const pr = {};
  pr.sandwich = () => grp(mesh(P.rbox(0.2, 0.05, 0.12, 0.02), M("#e2c088")), mesh(P.rbox(0.21, 0.03, 0.13, 0.01), M("#7aa848"), 0, 0.04, 0), mesh(P.rbox(0.2, 0.05, 0.12, 0.02), M("#e2c088"), 0, 0.08, 0));
  pr.paper = () => { const g = new THREE.Group(); const c = document.createElement("canvas"); c.width = 128; c.height = 96; const x = c.getContext("2d");
    x.fillStyle = "#eee6d2"; x.fillRect(0, 0, 128, 96); x.fillStyle = "#2a2a2a"; x.font = "bold 15px serif"; x.fillText("BOSTON POST", 10, 18);
    for (let i = 0; i < 7; i++) { x.fillRect(8, 28 + i * 9, 52, 3); x.fillRect(68, 28 + i * 9, 52, 3); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(0.34, 0.46), m, s * 0.16, 0, 0, 0, -s * 0.3, 0); g.add(p); } return g; };
  pr.cup = () => grp(mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.13, 12, 1, true), M("#d8d2c4", 0.5)), mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), M("#3a220e", 0.25), 0, 0.03, 0));
  pr.stick = () => grp(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.8, 6), M("#8a5a30", 0.8), 0, -0.3, 0), mesh(new THREE.SphereGeometry(0.045, 8, 6), M("#3a220e", 0.25), 0, -0.68, 0));
  pr.ball = () => grp(mesh(new THREE.IcosahedronGeometry(0.11, 1), M("#e9dcc0", 0.9)));
  pr.report = () => grp(mesh(P.rbox(0.32, 0.42, 0.03, 0.01), M("#e9dcc0", 0.7)), mesh(P.rbox(0.2, 0.04, 0.032, 0.01), M("#c0392b", 0.6), 0, 0.12, 0));
  pr.brush = () => grp(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), M("#b5482f", 0.5), 0, -0.1, 0), mesh(P.rbox(0.16, 0.1, 0.05, 0.02), M("#5e3c24", 0.4), 0, -0.36, 0));
  pr.bucket = (c = "#6a6f75") => grp(mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 12, 1, true), M(c, 0.5, 0.5)), mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 12), M("#3a220e", 0.3), 0, 0.08, 0),
    mesh(new THREE.TorusGeometry(0.16, 0.012, 4, 12, Math.PI), M("#333"), 0, 0.13, 0));
  pr.plank = () => grp(mesh(P.rbox(2.6, 0.07, 0.24, 0.02), M("#a8865a", 0.85)));
  pr.shovel = () => grp(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), M("#8a5a30", 0.8)), mesh(P.rbox(0.28, 0.34, 0.03, 0.01), P.MAT.steel(), 0, -0.65, 0), mesh(new THREE.SphereGeometry(0.12, 8, 6), M("#3a220e", 0.25), 0, -0.68, 0.05));
  pr.gavel = () => grp(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), M("#5a3418", 0.5), 0, -0.12, 0), mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 10), M("#5a3418", 0.45), 0, -0.34, 0, 0, 0, Math.PI / 2));
  pr.shoe = () => grp(mesh(new THREE.SphereGeometry(0.07, 10, 6), M("#1a1414", 0.4)));
  pr.scarf = (c) => { const g = new THREE.Group(); const m = M(c, 0.6); const pts = []; for (let i = 0; i <= 8; i++) pts.push(V(0, -i * 0.07, 0));
    g.userData.curve = pts; g.add(mesh(P.rbox(0.09, 0.6, 0.04, 0.015), m, 0, -0.3, 0)); return g; };
  pr.hose = () => grp(mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.4, 8), P.MAT.steel ? P.MAT.steel() : M("#aaa", 0.3, 1), 0, -0.1, 0));
  pr.cart = () => { const g = new THREE.Group(), w = M("#7a5a3a", 0.8);
    g.add(mesh(P.rbox(1.1, 0.35, 0.7, 0.04), w, 0, 0.55, 0)); for (const s of [-1, 1]) { g.add(mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 14), M("#3a2a1a", 0.7), 0.15, 0.3, s * 0.4));
      g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 5), w, -0.85, 0.75, s * 0.25, 0, 0, 1.2)); }
    g.add(mesh(P.rbox(0.5, 0.25, 0.4, 0.05), M("#b3814b", 0.8), 0.1, 0.85, 0)); return g; };
  pr.bench = () => { const g = new THREE.Group(), w = M("#6a4a2a", 0.8); g.add(mesh(P.rbox(1.6, 0.08, 0.42, 0.02), w, 0, 0.5, 0)); g.add(mesh(P.rbox(1.6, 0.4, 0.06, 0.02), w, 0, 0.78, -0.2));
    for (const x of [-0.7, 0.7]) g.add(mesh(P.rbox(0.07, 0.5, 0.4, 0.01), M("#2a2a2a", 0.5, 0.5), x, 0.25, 0)); return g; };
  pr.ladder = (h = 6) => { const g = new THREE.Group(), w = M("#9a7a4a", 0.8); for (const s of [-0.28, 0.28]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, h, 6), w, s, h / 2, 0));
    for (let y = 0.3; y < h; y += 0.35) g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.56, 5), w, 0, y, 0, 0, 0, Math.PI / 2)); return g; };
  pr.scaffold = (w = 3.2, h = 4.2) => { const g = new THREE.Group(), m = M("#9a7a4a", 0.85);
    for (const x of [-w / 2, w / 2]) for (const z of [0, 0.9]) g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, h + 1, 6), m, x, (h + 1) / 2, z));
    g.add(mesh(P.rbox(w + 0.3, 0.08, 1.1, 0.02), M("#b0905a", 0.85), 0, h, 0.45)); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, w, 5), m, 0, h + 0.9, 0.9, 0, 0, Math.PI / 2));
    for (const z of [0, 0.9]) g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, Math.hypot(w, h), 5), m, 0, h / 2, z, 0, 0, Math.atan2(w, h)));
    const pot = mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.22, 10), M("#5e3c24", 0.4), w / 2 - 0.4, h + 0.15, 0.6); g.add(pot); return g; };
  pr.easel = () => { const g = new THREE.Group(), w = M("#6a4a2a", 0.8);
    for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 5), w, s * 0.4, 1.0, 0, 0.1, 0, -s * 0.12)); g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 5), w, 0, 1.0, -0.35, -0.3, 0, 0));
    const c = document.createElement("canvas"); c.width = 256; c.height = 192; const x = c.getContext("2d"); x.fillStyle = "#f2ead6"; x.fillRect(0, 0, 256, 192);
    x.fillStyle = "#1b1b1b"; x.beginPath(); x.arc(118, 112, 52, 0, Math.PI * 2); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(100, 95, 12, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#5a3a1a"; x.lineWidth = 7; x.beginPath(); x.moveTo(150, 70); x.quadraticCurveTo(178, 40, 200, 46); x.stroke();
    x.fillStyle = "#f2a020"; for (const [a, r] of [[0, 18], [1.2, 14], [2.4, 16], [3.6, 12], [4.8, 15]]) { x.beginPath(); x.moveTo(204, 44); x.lineTo(204 + r * Math.cos(a), 44 + r * Math.sin(a)); x.lineTo(204 + r * 0.5 * Math.cos(a + 0.6), 44 + r * 0.5 * Math.sin(a + 0.6)); x.fill(); }
    x.fillStyle = "#c0392b"; x.font = "bold 26px serif"; x.fillText("BOMB?", 74, 186 - 8);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const board = mesh(P.rbox(1.3, 1.0, 0.04, 0.02), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }), 0, 1.45, 0.06, -0.08, 0, 0); g.add(board);
    const face = mesh(new THREE.PlaneGeometry(1.22, 0.92), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 }), 0, 1.45, 0.085, -0.08, 0, 0); g.add(face); return g; };
  pr.podium = () => grp(mesh(P.rbox(0.9, 1.0, 0.55, 0.05), M("#5a3418", 0.6), 0, 0.5, 0), mesh(P.rbox(0.22, 0.06, 0.22, 0.02), M("#3a2010", 0.5), 0.2, 1.03, 0));
  const made = {};
  const get = (name, ...a) => { const g = shade(pr[name](...a)); g.visible = false; scene.add(g); return g; };
  return { get };
}

/** pooled molasses strands: a lathe "neck" between two points (thick at both ends, thin in the middle) */
export function strands(scene, mat, n = 12) {
  const prof = []; for (let i = 0; i <= 12; i++) { const v = i / 12; prof.push(new THREE.Vector2(1 - 0.72 * Math.sin(Math.PI * v), v)); }
  const geo = new THREE.LatheGeometry(prof, 12), pool = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat); m.visible = false; m.castShadow = true; m.frustumCulled = false; scene.add(m); pool.push(m); }
  let k = 0; const d = V();
  return { begin() { k = 0; for (const m of pool) m.visible = false; },
    /** strand from a to b, end radius r (thins to 28 % in the middle) */
    add(a, b, r = 0.05) { if (k >= pool.length) return; const m = pool[k++]; d.copy(b).sub(a); const L = d.length(); if (L < 1e-3) return;
      m.visible = true; m.position.copy(a); m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / L)); m.scale.set(r, L, r); } };
}

/** pooled instanced spheres for puffs (breath), droplets, sprays, flung globs */
export function blobs(scene, mat, n = 400, seg = [8, 6]) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, seg[0], seg[1]), mat, n); im.frustumCulled = false; im.count = 0; scene.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V(), s = V();
  return { im, begin() { im.count = 0; }, add(x, y, z, r, sx = 1, sy = 1, sz = 1) { if (im.count >= n || r <= 0) return; p.set(x, y, z); s.set(r * sx, r * sy, r * sz); m4.compose(p, q, s); im.setMatrixAt(im.count++, m4); },
    end() { im.instanceMatrix.needsUpdate = true; im.visible = im.count > 0; } };
}

/** park a prop at a puppet's hand: o = prop group, yaw = facing, extra rotation (local) */
const _a = V();
export function atHand(o, p, hand = "handA", yaw = 0, rx = 0, rz = 0, off = null) {
  o.visible = true; p.anchor(hand, o.position); if (off) o.position.add(off); o.rotation.set(rx, yaw, rz, "YXZ"); return o;
}
