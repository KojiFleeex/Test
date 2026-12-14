// copper_cast.js - look-dev / acting test for v2/coppercast.js: every piece on a neutral board with simple stand-ins for the
// surfaces it touches (dock floor + hull wall, careened hull slab + bolt, garden table + giant soap, wash line, bench, counters, anvil).
// Engine frame i renders still STILLS[i] (voice frame f, camera framing the piece). Pink dots = held-prop hand anchors.
// Render: bash run_seq.sh t_story.html out_coppercast 0 <STILLS.length-1> "story=copper_cast"
import * as THREE from "three";
import { makeCopperCast } from "../coppercast.js";
import { SPOT, R, BOARD, DOCK_Y, END } from "./copper_layout.js";
// [f, piece, azimuth deg (0 = camera on +Z of the piece), distance, cam height, look height, fov, look-at override?]
export const STILLS = [
  [20, "jack", 30, 4.6, 1.5, 1.15, 40], [48, "jack", 30, 4.6, 1.5, 1.15, 40], [30, "captain", -20, 4.6, 1.5, 1.2, 40],
  [74, "worker", 35, 4.2, 1.4, 1.1, 40], [96, "worker", 55, 3.6, 1.3, 1.1, 40], [135, "worker", 20, 5.0, 1.6, 1.1, 40],
  [420, "carpenter", 15, 4.4, 1.5, 1.15, 40], [446, "carpenter", 15, 4.4, 1.5, 1.0, 40], [530, "carpenter", 10, 4.6, 1.6, 1.0, 40], [612, "carpenter", -15, 4.6, 1.5, 1.0, 40],
  [935, "jack", -70, 3.8, 1.4, 1.0, 40], [1012, "jack", -60, 3.4, 1.3, 1.0, 40], [1024, "jack", -40, 3.8, 1.4, 1.05, 40], [1024, "wide", 0, 0, 0, 0, 58], [1080, "jack", 15, 3.6, 1.6, 1.3, 38],
  [1284, "soap", 0, 0, 0, 0, 40], [1310, "soap", 0, 0, 0, 0, 40],
  [1760, "smith", 40, 4.0, 1.6, 1.2, 40], [1797, "smith", 60, 3.8, 1.6, 1.0, 40],
  [1849, "jack", 60, 4.2, 1.9, 1.3, 40], [1880, "jack", 0, 6.0, 1.8, 1.0, 44], [1929, "jack", 30, 4.6, 1.5, 1.15, 40], [0, "jack", 30, 4.6, 1.5, 1.15, 40],
];
export const frames = STILLS.length, fps = 30, preset = "day";
const groundAt = (x, z) => (x >= R.drydock[0] && x <= R.drydock[1] && z >= R.drydock[2] && z <= R.drydock[3] ? DOCK_Y : x > BOARD.x1 + 2 ? BOARD.tableY : 0);
export async function build({ scene }) {
  const words = await (await fetch("/shorts_copper_words.json")).json(), talk = await (await fetch("/shorts_copper_talk.json")).json();
  const mat = (c, r = 0.85, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const box = (w, h, d, c, x, y, z, ry = 0, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || mat(c)); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  // board floor at y 0 with the dry-dock pit cut out; pit floor at DOCK_Y; garden table at tableY
  const sh = new THREE.Shape(); sh.moveTo(BOARD.x0, -BOARD.z0); sh.lineTo(BOARD.x1 + 2, -BOARD.z0); sh.lineTo(BOARD.x1 + 2, -BOARD.z1); sh.lineTo(BOARD.x0, -BOARD.z1);
  const hole = new THREE.Path(); hole.moveTo(R.drydock[0], -R.drydock[2]); hole.lineTo(R.drydock[0], -R.drydock[3]); hole.lineTo(R.drydock[1], -R.drydock[3]); hole.lineTo(R.drydock[1], -R.drydock[2]); sh.holes.push(hole);
  const floor = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat("#b9b49a")); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  box(R.drydock[1] - R.drydock[0], 0.2, R.drydock[3] - R.drydock[2], "#8d8a84", (R.drydock[0] + R.drydock[1]) / 2, DOCK_Y - 0.1, (R.drydock[2] + R.drydock[3]) / 2);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#9c7a56")); table.rotation.x = -Math.PI / 2; table.position.y = BOARD.tableY; table.receiveShadow = true; scene.add(table);
  const CC = makeCopperCast(scene, { words, talk }); globalThis.__CC = CC;
  const T = CC.targets(), tn = CC.tune, cu = mat("#d9783a", 0.32, 0.85);
  // stand-ins: hull wall in the dock (front face = plate plane), careened copper slab with the iron bolt, soap, line, bench, counters, anvil, hook hull
  box(6, 2.6, 0.3, null, tn.dockPlate[0] - 1, DOCK_Y + 1.3, tn.dockPlate[2] - 0.15 - 0.01, 0, cu);
  box(4, 1.8, 0.3, null, tn.boltWorld[0] + 0.8, 0.9, tn.boltWorld[2] - 0.15, 0, cu);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.05, 10), mat("#6b3a22")); bolt.rotation.x = Math.PI / 2; bolt.position.set(tn.boltWorld[0], tn.boltWorld[1], tn.boltWorld[2] + 0.02); scene.add(bolt);
  { const n = [T.stands.jackSoap[0] - tn.note[0], 0, T.stands.jackSoap[1] - tn.note[2]], L = Math.hypot(n[0], n[2]); const s = box(3.2, 3.2, 2.0, "#f1ecdf", tn.note[0] - (n[0] / L) * 1.0, BOARD.tableY + 1.6, tn.note[2] - (n[2] / L) * 1.0, Math.atan2(n[0], n[2]));
    s.material.roughness = 0.25; }
  for (const [x, z] of SPOT.washLine) box(0.08, 1.75, 0.08, "#7a5a3a", x, 0.875, z);
  { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 4.2, 6), mat("#d8d0b8")); l.rotation.z = Math.PI / 2; l.position.set(5.3, 1.55, 53.4); scene.add(l); }
  box(2.4, 0.95, 0.8, "#8a6038", SPOT.bench[0], 0.475, SPOT.bench[1]);
  const cols = ["#1a1612", "#8a8f96", "#6a4a2a", "#b98a56"]; SPOT.counters.forEach(([x, z], i) => box(i === 3 ? 0.9 : 0.45, i === 3 ? 0.82 : 0.5, i === 3 ? 0.08 : 0.45, cols[i], x, i === 3 ? 0.41 : 0.25, z));
  box(0.75, 0.84, 0.4, "#3a3a40", SPOT.anvil[0], 0.42, SPOT.anvil[1]);
  box(11, 1.8, 3.4, null, 0, 0.6, 43, 0, cu);
  const marks = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff2fb0", depthTest: false })); m.renderOrder = 9; scene.add(m); return m; });
  const vf = (i) => STILLS[Math.min(STILLS.length - 1, i)];
  const rig = (i) => { const [f, who, az, d, h, ly, fov] = vf(i);
    if (who === "wide") return { pos: [42.6, 3.4, 52.8], look: [42.6, 0.9, 42.6], fov };
    if (who === "soap") { const E = CC.env, J = [E.JS[0], BOARD.tableY, E.JS[1]], S = E.soapSide, N = E.soapN;
      return { pos: [J[0] + S[0] * 3.1 + N[0] * 0.9, J[1] + 1.6, J[2] + S[2] * 3.1 + N[2] * 0.9], look: [J[0] - N[0] * 0.2, J[1] + 1.2, J[2] - N[2] * 0.2], fov }; }
    const p = CC.where(who, f, { groundAt }) || [0, 0, 0], a = (az * Math.PI) / 180;
    return { pos: [p[0] + Math.sin(a) * d, p[1] + h, p[2] + Math.cos(a) * d], look: [p[0], p[1] + ly, p[2]], fov }; };
  return { rig, lookAt: () => ({ preset: "day", over: { relAz: 35, fogDensity: 0, envI: 0.9 } }),
    shadowFocus: (i) => rig(i).look, shadowRadius: () => 8, mbAt: () => 0,
    update(i, camera) { const f = vf(i)[0];
      CC.act(f, f / 30, { cam: camera, groundAt });
      bolt.visible = f < 1020;
      const H = CC.holds(); marks.forEach((m, k) => { m.visible = !!H[k]; if (H[k]) CC.handPos(H[k].piece, H[k].hand, m.position); });
      console.log(`still ${i} f${f} holds=${H.map((h) => h.piece + ":" + h.hand + ":" + h.prop).join(",")} reachErr=${JSON.stringify(CC.reachErr)}`);
      for (const k in CC.reachErr) CC.reachErr[k] = 0;
    } };
}
