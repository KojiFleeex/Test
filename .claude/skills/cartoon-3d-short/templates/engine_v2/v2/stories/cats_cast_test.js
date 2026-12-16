// cats_cast_test.js - look-dev / acting test for v2/catscast.js with a tiny own floor (board, quay, ship deck, plank, hold, shelf, Amethyst deck).
// Engine frame i renders still STILLS[i] (voice frame f). Render: bash run_seq.sh t_story.html out_cats_cast 0 <STILLS.length-1> "story=cats_cast_test"
import * as THREE from "three";
import { makeCatsCast } from "../catscast.js";
import { outdoorLook } from "../outdoor.js";
import { K, BOARD, QUAY, SHIP, PLANK, HOLD, BARRELS, SHELF, AMETHYST, HOLE_IN, HOLE_OUT, BED } from "./cats_layout.js";
// [f, who | null, camOffset (if who) or abs pos, lookOffset or abs look, fov]
const Q = { hook: [[-1.5, 2.2, 8.5], [-1.5, 0.8, -1.4], 62] };
const abs = (f, pos, look, fov) => [f, null, pos, look, fov];
const rel = (f, who, off, loff, fov) => [f, who, off, loff, fov];
export const STILLS = [
  // hook (0-100): camera ahead of the pullers (front-left) so their faces read
  ...[0, 12, 24, 30, 36, 42, 48, 60, 90].map((f) => abs(f, [-16, 2.4, 27], [-9, 1.4, 20.5], 52)),
  ...[24, 36].map((f) => abs(f, [-13, 2.2, 25.5], [-9.5, 1.5, 21], 36)),
  // scrub, lookout, nap
  ...[106, 112, 116, 118, 124, 140].map((f) => abs(f, [-10.5, 2.4, 27.2], [-12.9, 1.7, 22.3], 42)),
  ...[130, 140, 146, 152].map((f) => abs(f, [-7.5, 5.0, 13.5], [-7.6, 4.8, 7.4], 34)),
  ...[60, 75, 90, 160, 169, 176].map((f) => abs(f, [-9.5, 2.4, 26], [-9.5, 1.1, 18.5], 34)),
  // sedan, captain, salute
  ...[192, 205, 218, 232, 246].map((f) => abs(f, [-7, 6, 19], [-13, 3, 12], 56)),
  ...[200, 226, 250, 258].map((f) => abs(f, [-8, 5.4, 15.5], [-12.5, 4.4, 6.0], 48)),
  // cook slip (deck)
  ...[289, 300, 312].map((f) => abs(f, [-6, 5.2, 12], [-8.2, 4.2, 5.6], 38)),
  // hold eyes / rats / chew / cook
  ...[400, 430, 462].map((f) => abs(f, [24, 3.4, 40], [24, 1.6, 26], 62)),
  ...[480, 500].map((f) => abs(f, [21.6, 2.4, 31], [21.6, 1.0, 24.8], 34)),
  ...[510, 525, 535].map((f) => abs(f, [24.6, 2.0, 36.5], [24.6, 0.8, 31.1], 30)),
  ...[545, 556, 566].map((f) => abs(f, [28, 2.2, 30], [28, 0.7, 24.6], 28)),
  ...[570, 580, 590, 598].map((f) => abs(f, [17.5, 2.4, 34], [14.8, 0.8, 28], 32)),
  ...[582, 600, 630, 650].map((f) => abs(f, [23.5, 3.4, 33], [17.6, 2.0, 26], 44)),
  ...[686, 700, 708, 716, 724, 745].map((f) => abs(f, [14.5, 2.4, 29], [17.8, 1.0, 21.2], 36)),
  ...[626, 640, 660, 672].map((f) => abs(f, [23.5, 3.4, 33], [17.6, 2.0, 26], 44)),
  // climax: wide cross-section + tight exit
  ...[757, 763, 769, 775, 781, 787, 793, 799, 805, 811, 817, 823, 829, 835, 841, 847].map((f) => abs(f, [24, 5, 52], [24, 2.2, 23], 66)),
  ...[805, 811, 817, 823, 829, 835, 841].map((f) => abs(f, [31, 3.2, 31], [32, 1.2, 20.5], 44)),
  // river + medal
  ...[880, 940, 955, 975, 990, 1000, 1008, 1016, 1030].map((f) => abs(f, [-31, 3.0, 40], [-31, 2.2, 31], 40)),
  ...[1040, 1052, 1066, 1076, 1090, 1100, 1106, 1114, 1128].map((f) => abs(f, [-28.5, 2.6, 36.5], [-28, 1.8, 31], 40)),
  // callback + loop
  ...[1137, 1160, 1189, 1204, 1212, 1218, 1226, 1240, 1248, 1262, 1280, 1301].map((f) => abs(f, [-6.2, 2.6, 33], [-6.5, 1.3, 20], 62)),
  // close-ups: cat face (one eye) + blau / rat at the rope + hook flop + gnaw
  ...[1204, 1214, 1222, 1232, 1250, 1266].map((f) => abs(f, [-12.5, 2.0, 24.5], [-9.5, 1.5, 18.5], 24)),
  ...[1196, 1210, 1230, 1244, 1250, 1262].map((f) => abs(f, [-1.5, 2.3, 27], [-5.2, 1.4, 20.8], 40)),
  ...[40, 64, 78, 90].map((f) => abs(f, [-13, 2.4, 25], [-9.5, 1.3, 18.5], 30)),
];
export const frames = STILLS.length, fps = 30, preset = "day";
export async function build({ scene }) {
  const mat = (c, r = 0.85, m = 0, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
  const box = (x0, x1, y0, y1, z0, z1, col, r = 0.85) => { const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(col, r)); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const table = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat("#9c7a56")); table.rotation.x = -Math.PI / 2; table.position.y = BOARD.tableY; table.receiveShadow = true; scene.add(table);
  box(BOARD.x0, BOARD.x1, BOARD.tableY, 0, BOARD.z0, BOARD.z1, "#9fb070");
  box(QUAY.x0, QUAY.x1, 0, QUAY.y, QUAY.z0, QUAY.z1, "#9a8a70");
  box(SHIP.x0, SHIP.x1, -1.5, SHIP.deckY, SHIP.z - SHIP.B / 2, SHIP.z + SHIP.B / 2, "#6b4a33", 0.7);
  const pk = new THREE.Mesh(new THREE.BoxGeometry(PLANK.w, 0.16, Math.hypot(5.2, 2.9)), mat("#c29a62")); pk.position.set(PLANK.from[0], (QUAY.y + SHIP.deckY) / 2, (PLANK.from[1] + PLANK.to[1]) / 2); pk.rotation.x = Math.atan2(2.9, 5.2); scene.add(pk);
  box(HOLD.x0, HOLD.x1, HOLD.y - 0.4, HOLD.y, HOLD.z0, HOLD.z1, "#8a6a48", 0.8);
  box(HOLD.x0, HOLD.x1, HOLD.y, HOLD.y + HOLD.wallH, HOLD.z0 - 0.4, HOLD.z0, "#5a4230", 0.9);
  box(HOLD.x0 - 0.4, HOLD.x0, HOLD.y, HOLD.y + HOLD.wallH, HOLD.z0, HOLD.z1, "#5a4230", 0.9);
  box(SHELF.x0, SHELF.x1, SHELF.y - 0.2, SHELF.y, SHELF.z - 0.7, SHELF.z + 0.7, "#c29a62", 0.7);
  for (const b of BARRELS) { const o = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.7, 24), mat("#8b5a32", 0.7)); o.position.set(b[0], HOLD.y + 0.85, b[2]); o.castShadow = o.receiveShadow = true; scene.add(o); }
  const hm = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), new THREE.MeshBasicMaterial({ color: "#050403" })); hm.position.set(HOLD.x0 + 0.02, HOLD.y + 0.7, HOLE_IN[2]); hm.rotation.y = Math.PI / 2; scene.add(hm);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 32, 10), mat("#d8c28a", 0.9)); rope.rotation.z = Math.PI / 2; rope.position.set(-10, 0.65, 20.2); scene.add(rope);
  box(AMETHYST.x - AMETHYST.L / 2, AMETHYST.x + AMETHYST.L / 2, -0.8, AMETHYST.deckY, AMETHYST.z - 2.6, AMETHYST.z + 2.6, "#8a9096", 0.5);
  box(-35.5, -34.0, AMETHYST.deckY, AMETHYST.deckY + 0.8, 29.9, 31.2, "#b09060", 0.9);
  const C = makeCatsCast(scene, { anchors: {} }); globalThis.__CC = C;
  const rope2 = [0, 1].map(() => new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff2fb0", depthTest: false })));
  rope2.forEach((m) => { m.renderOrder = 9; scene.add(m); });
  const vf = (i) => STILLS[Math.min(STILLS.length - 1, i)];
  const rig = (i) => { const [f, who, a, b, fov] = vf(i); if (!who) return { pos: a, look: b, fov };
    const p = C.where(who, f); return { pos: [p[0] + a[0], p[1] + a[1], p[2] + a[2]], look: [p[0] + b[0], p[1] + b[1], p[2] + b[2]], fov }; };
  return { rig, lookAt: () => outdoorLook({ preset: "day", over: { relAz: 35, exposure: 1.05 } }), shadowFocus: (i) => rig(i).look, shadowRadius: () => 30, mbAt: () => 0,
    update(i, camera) { const [f] = vf(i); C.act(f, f / 30, { cam: camera });
      const h = C.ropeHands(f); rope2[0].position.set(...h.a); rope2[1].position.set(...h.b); rope2.forEach((m) => (m.visible = f < 106 || f >= 1137));
      console.log(`still ${i} f${f} reachBad=[${C.reach.bad.join(",")}]`); C.reach.bad.length = 0; } };
}
