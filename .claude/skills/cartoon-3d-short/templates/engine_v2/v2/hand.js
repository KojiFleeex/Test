// hand.js - the DIORAMA "giant hand": the maker's hand that reaches into the model and moves the pieces.
// Built in centimetres (wrist at origin, fingers along -Y, palm faces +Z, thumb on +X); scale the group to the
// model scale (1 cm = 0.55 m world for the 2.2 m stick pieces). Soft skin, nails, knuckle creases, shirt cuff + sleeve.
// API: const H = giantHand(); H.userData.pose(k)  (k 0 = relaxed open, 1 = pinch closed)
//      H.userData.pinch(out)  -> pinch point (between index + thumb tips) in the hand's LOCAL space (cm)
import * as THREE from "three";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t;

export function giantHand({ skin = "#e9b593", sleeve = "#3f5f8a", cuff = "#f1ece2" } = {}) {
  const g = new THREE.Group(); g.name = "giantHand";
  const skinM = new THREE.MeshPhysicalMaterial({ color: skin, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color("#ffb08a"), sheenRoughness: 0.5, clearcoat: 0.08 });
  const nailM = new THREE.MeshPhysicalMaterial({ color: "#f2c7b6", roughness: 0.25, clearcoat: 0.6 });
  const creaseM = new THREE.MeshStandardMaterial({ color: "#b97c62", roughness: 0.8 });
  const sleeveM = new THREE.MeshStandardMaterial({ color: sleeve, roughness: 0.85 }), cuffM = new THREE.MeshStandardMaterial({ color: cuff, roughness: 0.7 });
  const capsule = (r, L, m = skinM) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 6, 16), m); c.position.y = -L / 2; return c; };

  // palm: soft rounded slab, slightly cupped
  const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), skinM); palm.scale.set(4.4, 5.0, 1.35); palm.position.set(0, -4.6, 0); g.add(palm);
  const heel = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skinM); heel.scale.set(3.6, 2.4, 1.6); heel.position.set(0.4, -1.4, 0.15); g.add(heel);
  const thenar = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), skinM); thenar.scale.set(1.9, 3.0, 1.6); thenar.position.set(2.6, -3.0, 0.6); thenar.rotation.z = -0.35; g.add(thenar);
  // wrist, cuff and sleeve running up out of frame
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 4, 28), skinM); wrist.scale.z = 0.62; wrist.position.y = 1.2; g.add(wrist);
  const cuffMesh = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.4, 3.2, 32), cuffM); cuffMesh.scale.z = 0.78; cuffMesh.position.y = 4.4; g.add(cuffMesh);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 12), new THREE.MeshStandardMaterial({ color: "#d8cfc0", roughness: 0.4 })); btn.rotation.x = Math.PI / 2; btn.position.set(2.2, 4.4, 2.3); g.add(btn);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 3.6, 70, 32), sleeveM); arm.scale.z = 0.8; arm.position.y = 6 + 35; g.add(arm);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.TorusGeometry(4.1 + i * 0.12, 0.25, 6, 32), sleeveM); f.rotation.x = Math.PI / 2; f.scale.y = 0.8; f.position.y = 8 + i * 3.2; f.rotation.z = i * 0.4; g.add(f); }

  // fingers: [name, x, rootY, z, radius, phalanx lengths, splay]
  const FING = [["index", 2.75, -8.8, 0.2, 0.86, [4.3, 2.6, 1.9], -0.06], ["middle", 0.9, -9.4, 0.25, 0.9, [4.8, 2.9, 2.0], -0.01],
    ["ring", -0.95, -9.1, 0.2, 0.86, [4.4, 2.7, 1.9], 0.04], ["pinky", -2.7, -8.2, 0.1, 0.74, [3.4, 2.1, 1.6], 0.1]];
  const fingers = {};
  for (const [n, x, y, z, r, L, splay] of FING) {
    const root = new THREE.Group(); root.position.set(x, y, z); root.rotation.z = splay; g.add(root);
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 16, 10), skinM); root.add(knuckle);
    const joints = []; let parent = root;
    L.forEach((len, i) => {
      const j = new THREE.Group(); if (i > 0) j.position.y = -L[i - 1]; parent.add(j);
      j.add(capsule(r * (1 - i * 0.07), len));
      if (i > 0) { const cr = new THREE.Mesh(new THREE.TorusGeometry(r * 0.95, 0.06, 4, 16, Math.PI), creaseM); cr.rotation.y = Math.PI / 2; cr.rotation.x = Math.PI / 2; cr.position.z = -r * 0.1; j.add(cr); }
      if (i === 2) { const nail = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), nailM); nail.scale.set(r * 0.72, r * 1.05, r * 0.28); nail.position.set(0, -len * 0.72, -r * 0.84); j.add(nail); }
      joints.push(j); parent = j;
    });
    const tip = new THREE.Object3D(); tip.position.set(0, -L[2] - r * 0.7, r * 0.3); parent.add(tip);
    fingers[n] = { root, joints, tip };
  }
  // thumb: CMC (rotates across the palm) -> MCP -> IP, nail on the back (-Z)
  const tRoot = new THREE.Group(); tRoot.position.set(3.4, -2.6, 0.9); g.add(tRoot);
  const tCmc = new THREE.Group(); tRoot.add(tCmc); tCmc.add(capsule(1.15, 3.6));
  const tMcp = new THREE.Group(); tMcp.position.y = -3.6; tCmc.add(tMcp); tMcp.add(capsule(1.05, 2.8));
  const tIp = new THREE.Group(); tIp.position.y = -2.8; tMcp.add(tIp); tIp.add(capsule(0.98, 2.2));
  { const nail = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), nailM); nail.scale.set(0.72, 1.05, 0.28); nail.position.set(0, -1.6, -0.9); tIp.add(nail); }
  const tTip = new THREE.Object3D(); tTip.position.set(0, -2.9, -0.2); tIp.add(tTip);

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // k 0 = relaxed open (thumb out to the side), 1 = precision pinch: the thumb angles for k=1 are SOLVED once
  // (grid + refine) so the thumb tip lands on the index tip - no hand-tuned angles that break when proportions change.
  const OPEN = { index: [0.25, 0.25, 0.15], middle: [0.3, 0.3, 0.2], ring: [0.35, 0.35, 0.2], pinky: [0.4, 0.4, 0.25], t: [0.35, 0.55, 0.15, 0.1] };
  const PINCH = { index: [0.85, 0.7, 0.35], middle: [1.25, 1.2, 0.7], ring: [1.45, 1.35, 0.8], pinky: [1.55, 1.4, 0.8], t: null };
  const setT = (a, b, c, d) => { tCmc.rotation.set(-a, 0, b); tMcp.rotation.x = -c; tIp.rotation.x = -d; };
  const setF = (P, k) => { for (const n of ["index", "middle", "ring", "pinky"]) fingers[n].joints.forEach((j, i) => { j.rotation.x = -lerp(OPEN[n][i], P[n][i], k); }); };
  {
    setF(PINCH, 1); g.updateMatrixWorld(true);
    const goal = fingers.index.tip.getWorldPosition(V()), tp = V();
    const err = (q) => { setT(...q); tRoot.updateMatrixWorld(true); tTip.getWorldPosition(tp); return tp.distanceTo(goal) + 0.15 * Math.abs(q[2] - q[3]); };
    let best = [0.9, 0.2, 0.4, 0.3], be = err(best);
    for (let a = 0; a <= 1.8; a += 0.15) for (let b = -0.4; b <= 0.9; b += 0.13) for (let c = 0; c <= 1.0; c += 0.2) for (let d = 0; d <= 1.0; d += 0.2) { const e = err([a, b, c, d]); if (e < be) { be = e; best = [a, b, c, d]; } }
    for (let st = 0.06; st > 0.004; st *= 0.5) for (let it = 0; it < 30; it++) { let moved = false;
      for (let i = 0; i < 4; i++) for (const sg of [1, -1]) { const q = best.slice(); q[i] += sg * st; const e = err(q); if (e < be) { be = e; best = q; moved = true; } }
      if (!moved) break; }
    PINCH.t = best; g.userData.pinchErr = be;
  }
  g.userData.pose = (k) => {
    setF(PINCH, k);
    setT(...OPEN.t.map((v, i) => lerp(v, PINCH.t[i], k)));
    g.updateMatrixWorld(true);
  };
  const _a = V(), _b = V(), _inv = new THREE.Matrix4();
  g.userData.pinch = (out = V()) => {
    g.updateMatrixWorld(true); _inv.copy(g.matrixWorld).invert();
    fingers.index.tip.getWorldPosition(_a); tTip.getWorldPosition(_b);
    return out.copy(_a).add(_b).multiplyScalar(0.5).applyMatrix4(_inv);
  };
  g.userData.pose(0);
  return g;
}
