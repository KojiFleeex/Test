// copper_fx.js - look-dev bench for copperfx.js (copper hero effects + props). One still per frame index (see TESTS).
// bash run_seq.sh t_story.html out_copperfx 0 17 "story=copper_fx"
// Neutral wooden table (y 0) + sky; props stand at their contract SPOTs (soap lifted to the table here).
import * as THREE from "three";
import * as P from "../props.js";
import { makeCopperFX } from "../copperfx.js";
import { stick } from "../stick3d.js";
import { outdoorLook } from "../outdoor.js";
import { woodTexture } from "../tabletop.js";
import { SPOT, WATER_Y, HERO } from "./copper_layout.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const B = SPOT.bench, GV = [SPOT.macroStage[0] + 4, SPOT.macroStage[1]], FP = SPOT.macroStage, BW = SPOT.boltWorld;
// [name, cam pos, look, fov, voice frame]
const TESTS = [
  ["plankRaspMacro", [B[0] + 0.45, 2.0, B[1] + 1.55], [B[0] + 0.93, 1.1, B[1]], 26, 330],
  ["plankRaspMed", [B[0] + 1.6, 2.6, B[1] + 3.6], [B[0] + 0.1, 1.15, B[1]], 45, 330],
  ["plankBreak", [B[0] + 1.2, 2.4, B[1] + 4.6], [B[0] + 0.1, 1.35, B[1]], 45, 452],
  ["plankLanded", [B[0] + 1.2, 2.4, B[1] + 4.6], [B[0] + 0.1, 1.35, B[1]], 45, 470],
  ["countersRow", [-51.5, 3.4, 58.2], [-45.0, 0.35, 53.1], 44, 570],
  ["wormBite", [-41.25, 0.85, 55.0], [-41.55, 0.5, 53.1], 35, 606],
  ["filmFlake", [FP[0] + 0.55, 0.95, FP[1] + 3.0], [FP[0] + 0.05, 0.62, FP[1]], 26, 1200],
  ["larvaSlide", [FP[0] + 0.55, 0.95, FP[1] + 3.0], [FP[0] + 0.05, 0.62, FP[1]], 26, 1235],
  ["soapNote", [SPOT.soap[0] + 4, 6.5, SPOT.soap[1] + 19], [SPOT.soap[0] + 0.5, 1.2, SPOT.soap[1] + 1.5], 40, 1290],
  ["soapSlide", [SPOT.soap[0] + 4, 6.5, SPOT.soap[1] + 19], [SPOT.soap[0] + 0.5, 1.2, SPOT.soap[1] + 1.5], 40, 1315],
  ["galvOpen", [GV[0] + 0.1, 1.05, GV[1] + 4.6], [GV[0] + 0.05, 0.7, GV[1]], 26, 1334],
  ["galvBattery", [GV[0] + 0.1, 1.05, GV[1] + 4.6], [GV[0] + 0.05, 0.7, GV[1]], 26, 1420],
  ["galvEaten", [GV[0] + 0.1, 1.05, GV[1] + 4.6], [GV[0] + 0.05, 0.7, GV[1]], 26, 1458],
  ["boltCrusty", [BW[0] + 0.3, 1.5, BW[2] + 1.5], [BW[0], 1.12, BW[2]], 35, 1015],
  ["boltOff", [BW[0] + 0.3, 1.5, BW[2] + 1.5], [BW[0], 1.12, BW[2]], 35, 1030],
  ["bolts2", [SPOT.anvil[0] + 0.8, 1.15, SPOT.anvil[1] + 2.3], [SPOT.anvil[0], 0.35, SPOT.anvil[1]], 35, 1797],
  ["pantsLine", [6.5, 1.25, 56.6], [5.3, 1.15, 53.4], 45, 1880],
  ["hoistSplash", [-3.2, 0.5, 51.8], [0.5, 0.5, 43], 75, 47],
  ["smoke", [44, 3.2, -13.0], [44, 1.6, -25], 50, 1700],
];
export const frames = TESTS.length, fps = 30, preset = "day";

export async function build({ scene, overlay, renderer }) {
  // table (y 0) with a water basin cut out around the hoist hull
  const wt = woodTexture(1); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 6);
  const tM = new THREE.MeshStandardMaterial({ map: wt, color: "#f4ecdf", roughness: 0.75 });
  const slab = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1, z1 - z0), tM); m.position.set((x0 + x1) / 2, -0.5, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); };
  slab(-80, 100, -60, 30); slab(-80, 100, 50, 80); slab(-80, -14, 30, 50); slab(14, 100, 30, 50);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(28, 20), new THREE.MeshStandardMaterial({ color: "#5E9FB8", roughness: 0.08, metalness: 0.25 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, WATER_Y, 40); water.receiveShadow = true; scene.add(water);
  const basinFloor = new THREE.Mesh(new THREE.PlaneGeometry(28, 20), P.M("#2c4a52", 0.9)); basinFloor.rotation.x = -Math.PI / 2; basinFloor.position.set(0, -3, 40); scene.add(basinFloor);
  // carpenter's bench (top y .95)
  const bench = new THREE.Group(); bench.position.set(B[0], 0, B[1]); scene.add(bench);
  const bt = new THREE.Mesh(P.rbox(3.4, 0.12, 1.1, 0.02), P.M("#8a5a34", 0.8)); bt.position.y = 0.89; bench.add(bt);
  for (const sx of [-1.5, 1.5]) for (const sz of [-0.4, 0.4]) { const l = new THREE.Mesh(P.rbox(0.12, 0.85, 0.12, 0.02), P.M("#6a4428", 0.85)); l.position.set(sx, 0.42, sz); bench.add(l); }
  P.shadowAll(bench);
  // careened hull panel for the bolt (copper plates, tilted like the heeled bottom)
  const hullP = new THREE.Group(); hullP.position.set(BW[0], BW[1], BW[2]); hullP.rotation.x = -0.45; scene.add(hullP);
  const cu = new THREE.MeshStandardMaterial({ color: "#D9783A", metalness: 0.85, roughness: 0.55, envMapIntensity: 0.9 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(P.rbox(0.9, 0.6, 0.03, 0.008), cu); m.position.set(-0.9 + i * 0.88, -0.6 + j * 0.58, -0.03 + j * 0.004); hullP.add(m); }
  const hb = new THREE.Mesh(P.rbox(3.0, 2.2, 0.6, 0.05), P.M("#2b2420", 0.8)); hb.position.set(0, -0.1, -0.33); hullP.add(hb);
  P.shadowAll(hullP);
  const prop = new THREE.Mesh(P.rbox(2.6, 1.2, 1.0, 0.05), P.M("#2b2420", 0.8)); prop.position.set(BW[0], 0.6, BW[2] - 0.6); prop.castShadow = prop.receiveShadow = true; scene.add(prop);
  // hoist hull placeholder (copper bottom + dark topsides), yaw PI/2 -> length along X
  const hull = new THREE.Group(); scene.add(hull);
  const hb2 = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), cu); hb2.scale.set(7, 1.6, 1.9); hull.add(hb2);
  const top = new THREE.Mesh(P.rbox(13.4, 1.2, 3.7, 0.2), P.M("#2b2420", 0.8)); top.position.y = 0.6; hull.add(top);
  P.shadowAll(hull);
  // wash line posts + line
  for (const [x, z] of SPOT.washLine) { const p = new THREE.Mesh(P.rbox(0.1, 1.75, 0.1, 0.02), P.M("#6a4428", 0.85)); p.position.set(x, 0.875, z); p.castShadow = true; scene.add(p); }
  { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 4.2, 6), P.M("#e8e0cc", 0.9)); l.rotation.z = Math.PI / 2; l.position.set(5.3, 1.55, 53.4); scene.add(l); }
  // simple ship for the smoke still
  const ship = new THREE.Group(); ship.position.set(44, 0, -25); scene.add(ship);
  { const h = new THREE.Mesh(P.rbox(8, 1.4, 2.2, 0.3), P.M("#2b2420", 0.8)); h.position.y = 0.7; ship.add(h); for (const x of [-2.6, 0, 2.6]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 5, 8), P.M("#5a4030", 0.8)); m.position.set(x, 3.6, 0); ship.add(m);
      const s = new THREE.Mesh(P.rbox(1.9, 1.5, 0.05, 0.02), P.M("#EFE6D2", 0.9)); s.position.set(x, 3.6, 0.12); ship.add(s); }
    for (let i = 0; i < 6; i++) { const g = new THREE.Mesh(P.rbox(0.25, 0.2, 0.05, 0.02), P.M("#111", 0.8)); g.position.set(-2.5 + i, 0.95, 1.11); ship.add(g); } P.shadowAll(ship); }
  // pieces for scale
  const carp = stick({ accent: "#7a5a3a", seed: 2 }); carp.position.set(SPOT.carpenter[0] - 1.3, 0, SPOT.carpenter[1] + 0.2); scene.add(carp);
  const jack = stick({ accent: "#c0392b", seed: 3 }); scene.add(jack);
  const smith = stick({ accent: "#333333", seed: 4 }); smith.position.set(SPOT.smith[0] - 0.8, 0, SPOT.smith[1] - 0.3); scene.add(smith);

  const FX = makeCopperFX(scene, overlay, { renderer });
  FX.soap.position.y = 0;                                  // test table: soap on y 0 instead of BOARD.tableY
  FX.bolts2.position.set(SPOT.anvil[0], 0, SPOT.anvil[1]);
  const signs = [FX.sign("1761"), FX.sign("ALMOST 400", { paint: FX.SIGNPAINT.gold })]; signs[0].position.set(-36, 0, 50); signs[1].position.set(-32.5, 0, 50); signs.forEach((s) => scene.add(s));

  const rig = (f) => { const T = TESTS[f] || TESTS[0]; return { pos: T[1], look: T[2], fov: T[3] }; };
  return {
    rig,
    lookAt: () => outdoorLook({ preset: "day", over: { relAz: 40, sunEl: 38, exposure: 1.05 } }),
    shadowFocus: (f) => (TESTS[f] || TESTS[0])[2], shadowRadius: (f) => ((TESTS[f] || TESTS[0])[3] < 30 ? 4 : 9), mbAt: () => 0,
    update(f, camera) {
      const T = TESTS[f] || TESTS[0], vf = T[4], name = T[0];
      // plank: carpenter lifts it 0.6 above the bench from 376 (pieces fall back onto the bench)
      const lift = vf >= 376 ? 0.6 : 0; FX.plank.position.y = 0.95 + lift;
      FX.plank.userData.set(vf, { floorY: -lift });
      FX.counters.userData.set(vf); FX.filmPlate.userData.set(vf); FX.soap.userData.set(vf); FX.galvanic.userData.set(vf); FX.bolts2.userData.set(vf);
      // Jack: at the soap (presses the note) or at the bolt (hand takes the head)
      const hand = V(BW[0] - 0.35, 1.0, BW[2] + 0.75);
      if (name.startsWith("soap")) jack.position.set(SPOT.soap[0] - 2.4, 0, SPOT.soap[1] + 3.9); else jack.position.set(BW[0] - 1.25, 0, BW[2] + 0.9);
      FX.bolt.userData.set(vf, { hand, groundY: 0.02 });
      FX.pants.userData.set(vf);
      hull.position.set(0, WATER_Y - 1.5 + 0.55 + (2.0 - 0.55) * Math.min(1, Math.max(0, (vf - 6) / 41)) + 1.6, 43);
      hull.updateMatrixWorld(true);
      FX.splash.userData.set(vf, { hull });
      const em = []; for (let i = 0; i < 3; i++) em.push({ pos: [44 - 2.5 + i * 2.5, 0.95, -25 + 1.15], dir: [0, 0.05, 1], f0: 1700 - [3, 14, 32][i], size: 0.5 });
      FX.smoke.userData.set(vf, em);
      signs.forEach((s) => s.userData.set(vf, 470));
    },
  };
}
