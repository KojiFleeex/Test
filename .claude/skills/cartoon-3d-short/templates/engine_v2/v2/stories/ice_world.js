// ice_world.js - TEST story for iceworld.js (the whole Ice King board). Frame f = still index (fixed cameras), each still
// samples the world at its own story frame SF so ships / doors / ice grid show a state. Render:
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_iceworld 0 7 "story=ice_world"
import * as THREE from "three";
import { buildIceWorld } from "../iceworld.js";
import { outdoorLook } from "../outdoor.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { WATER_Y, SPOT } from "./ice_layout.js";

export const frames = 9, fps = 30, preset = "day";
// [name, pos, look, vFOV, shadow focus, shadow radius, story frame, extra]
const SH = [
  ["board", [0, 92, 150], [0, -8, 4], 40, [0, 0, 5], 100, 400],
  ["boston", [-14, 15, 2], [-44, 3, -32], 46, [-40, 0, -25], 34, 120],
  ["pond", [-33, 3.0, 54.5], [-45, 0.2, 36], 52, [-42, 0, 40], 28, 1200, { grid: 0.55 }],
  ["hero", [-5.2, 0.55, 51.8], [2.5, 2.4, 41], 100, [0, 0, 45], 18, 60],
  ["martinique", [30, 8.5, 64], [47, 1.4, 44], 46, [44, 0, 46], 26, 520, { shed: 1 }],
  ["calcutta", [33, 11, -12], [35, 0.6, -42], 48, [36, 0, -38], 30, 1600],
  ["ports", [30, 13, 22], [57, 1.5, 0], 50, [56, 0, 0], 30, 1350, { ice: [1, 0.6, 0] }],
  ["top", [0, 300, 5.01], [0, 0, 5], 34, [0, 0, 5], 100, 1500],
  ["prison", [-51.5, 4.2, 0.5], [-60, 1.6, -7.5], 50, [-58, 0, -6], 18, 650, { prison: 0.6 }],
];

export async function build({ scene, look, camera, renderer, w, h }) {
  const W = buildIceWorld(scene, look, { renderer, w, h });
  globalThis.__ICE = W;
  camera.layers.enable(NOREFL); noReflect(W.water);
  const RF = new PlanarReflection(renderer, scene, { y: WATER_Y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.65, f0: 0.05, fmax: 0.55, distort: 0.05, tint: "#e2f4ff", key: "rfIce" });
  const S = (f) => SH[Math.max(0, Math.min(SH.length - 1, Math.round(f)))];
  const rig = (f) => { const s = S(f); return { pos: s[1], look: s[2], fov: s[3], roll: 0 }; };
  return {
    rig,
    lookAt: () => outdoorLook({ preset: "day", over: { sunAz: 128, sunEl: 36, sunI: 4.4, exposure: 1.12, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.6 } } }),
    shadowFocus: (f) => S(f)[4], shadowRadius: (f) => S(f)[5],
    dofAt: () => ({ focus: 10, range: 6, bokeh: 0 }), mbAt: () => 0,
    afterLook: (f, cam) => { W.od.fitShadow(look, S(f)[5]); reflectFrame(renderer, [RF], cam); },
    update(f, cam) {
      const s = S(f), sf = s[6], x = s[7] || {}, d = Math.hypot(s[1][0] - s[2][0], s[1][1] - s[2][1], s[1][2] - s[2][2]);
      W.od.update(f, cam, d, s[3] > 80 ? 0.05 : 25);
      W.pond.userData.setGrid(x.grid ?? 0); W.martShed.userData.setOpen(x.shed ?? 0); W.prisonDoor.userData.set(x.prison ?? 0);
      W.icehouses.forEach((ih, i) => ih.userData.setOpen(x.ice ? x.ice[i] : 0));
      W.update(sf, sf / 30, cam);
    },
  };
}
