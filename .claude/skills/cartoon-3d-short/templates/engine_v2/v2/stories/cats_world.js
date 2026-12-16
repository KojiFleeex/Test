// cats_world.js - TEST story for catsworld.js: fixed cameras over the board, each still samples the world at its own story frame.
//   cd templates/engine_v2 && bash run_seq.sh t_story.html out_cats_world 0 N "story=cats_world"
import { buildCatsWorld } from "../catsworld.js";
import { outdoorLook } from "../outdoor.js";
import { PlanarReflection, planarMaterial, reflectFrame, noReflect, NOREFL } from "../reflect.js";
import { SEA, K } from "./cats_layout.js";
export const frames = 42, fps = 30, preset = "day";
const HA = [2.4, 2.7, 21.4], HB = [-3.4, 2.5, 21.8];
// [name, pos, look, vFOV, shadow focus, radius, story frame, hands?, notch]
const SH = [
  ["board", [30, 80, 130], [0, -4, 10], 40, [0, 0, 10], 100, 300, 0, 0],
  ["hook", [-3, 3.2, 31], [-9, 1.3, 18.5], 70, [-8, 0, 19], 20, 20, 1, 0],
  ["ship", [-14, 9, 44], [-14, 4, 5], 48, [-14, 0, 12], 40, 160, 0, 0],
  ["towclose", [-7, 2.2, 26], [-8, 0.9, 20], 55, [-8, 0, 20], 14, 80, 1, 0],
  ["ramp0", [-30, 4.5, 30], [-33, 1.6, 16.5], 60, [-33, 0, 17], 16, 285, 0, 0],
  ["ramp1", [-30, 4.5, 30], [-33, 1.6, 16.5], 60, [-33, 0, 17], 16, 300, 0, 0],
  ["ramp2", [-30, 4.5, 30], [-31, 1.6, 16.5], 60, [-31, 0, 17], 16, 318, 0, 0],
  ["cookie1", [-24, 3.4, 27], [-24, 1.0, 16.5], 55, [-23, 0, 17], 14, 322, 0, 0],
  ["cookie2", [-21, 3.0, 26], [-21, 1.0, 16.5], 50, [-21, 0, 17], 12, 334, 0, 0],
  ["crack", [-17, 2.4, 25], [-18, 0.6, 16.5], 45, [-18, 0, 17], 10, 348, 0, 0],
  ["holdClosed", [24, 9, 58], [24, 3.4, 28], 42, [24, 0, 26], 36, 300, 0, 0],
  ["holdMid", [24, 9, 58], [24, 3.4, 28], 42, [24, 0, 26], 36, 374, 0, 0],
  ["holdOpen", [24, 8, 58], [24, 3.4, 27], 42, [24, 0, 26], 36, 400, 0, 0],
  ["holdWide", [24, 14, 62], [24, 2.5, 26], 60, [24, 0, 26], 40, 440, 0, 0],
  ["ratsEat", [21, 3.0, 44], [18, 0.8, 30], 40, [18, 0, 30], 14, 480, 0, 0],
  ["ropeA", [31.4, 3.4, 41], [31.4, 0.9, 32.2], 30, [31.4, 0, 32.2], 8, 536, 0, 0],
  ["ropeB", [31.4, 3.4, 41], [31.4, 0.9, 32.2], 30, [31.4, 0, 32.2], 8, 548, 0, 0],
  ["ropeC", [31.4, 3.4, 41], [31.4, 0.9, 32.2], 30, [31.4, 0, 32.2], 8, 562, 0, 0],
  ["lid0", [21, 6, 42], [19, 3.6, 26], 42, [19, 0, 27], 14, 570, 0, 0],
  ["lid1", [21, 6, 42], [19, 3.6, 26], 42, [19, 0, 27], 14, 600, 0, 0],
  ["lid2", [20, 6.5, 42], [18, 3.2, 27], 42, [18, 0, 27], 14, 632, 0, 0],
  ["lid3", [20, 5, 42], [17, 2.4, 28], 42, [17, 0, 28], 14, 650, 0, 0],
  ["climax", [25, 6.5, 58], [25, 3.0, 26], 48, [25, 0, 26], 34, 800, 0, 0],
  ["riverA", [-26, 8, 60], [-28, 1.8, 33], 44, [-28, 0, 33], 22, 905, 0, 0],
  ["riverS1", [-26, 8, 60], [-30, 2.5, 33], 44, [-30, 0, 33], 22, 944, 0, 0],
  ["riverS2", [-26, 8, 60], [-30, 2.5, 33], 44, [-30, 0, 33], 22, 956, 0, 0],
  ["riverS3", [-26, 8, 60], [-30, 2.5, 33], 44, [-30, 0, 33], 22, 968, 0, 0],
  ["sign", [-20, 6, 58], [-18, 3.4, 33], 40, [-17, 0, 33], 22, 900, 0, 0],
  ["amName", [-20, 4, 46], [-30, 1.0, 31], 40, [-30, 0, 31], 16, 905, 0, 0],
  ["endQuay", [-21, 3.2, 27], [-22, 0.9, 17.5], 42, [-22, 0, 18], 14, 1260, 1, 1],
  ["notchMacro", [-22, 2.4, 22.5], [-21.8, 0.8, 18.8], 28, [-22, 0, 18], 8, 1260, 1, 1],
  ["bell", [-4, 6, 20], [-4, 5, 9], 45, [-4, 0, 10], 14, 100, 0, 0],
  ["shipLow", [-20, 2.5, 22], [-14, 4, 6], 60, [-14, 0, 12], 22, 100, 0, 0],
  ["holeOut", [25, 5.0, 36], [34.0, 1.2, 20.5], 36, [33, 0, 22], 14, 800, 0, 0],
  ["ropeDefault", [-9, 14, 34], [-9, 0.5, 19], 45, [-9, 0, 19], 16, 90, 0, 0],
  ["ropeHands", [-3, 9, 34], [-3, 1.5, 20], 45, [-3, 0, 20], 16, 90, 1, 0],
  ["holeIn", [21, 3.0, 38], [14.5, 1.0, 28.5], 40, [16, 0, 28], 12, 440, 0, 0],
  ["cookieFlat", [17.6, 3.2, 34], [17.4, 0.6, 29.6], 38, [17.4, 0, 29.6], 8, 470, 0, 0],
  ["cookieDrag", [23, 4.0, 40], [22, 0.6, 31.5], 38, [22, 0, 31.5], 10, 420, 0, 0],
];
export async function build({ scene, look, camera, renderer, w, h }) {
  const W = buildCatsWorld(scene, look, { renderer });
  globalThis.__CW = W;
  camera.layers.enable(NOREFL); noReflect(W.water); noReflect(W.riverWater);
  const RF = new PlanarReflection(renderer, scene, { y: SEA.y, w, h, res: 0.5 });
  planarMaterial(W.water.material, RF, { strength: 0.6, f0: 0.05, fmax: 0.5, distort: 0.05, tint: "#dcefff", key: "rfCats" });
  planarMaterial(W.riverWater.material, RF, { strength: 0.35, f0: 0.04, fmax: 0.4, distort: 0.05, tint: "#e0e4e8", key: "rfCatsR" });
  const S = (f) => SH[Math.max(0, Math.min(SH.length - 1, Math.round(f)))];
  return {
    rig: (f) => { const s = S(f); return { pos: s[1], look: s[2], fov: s[3], roll: 0 }; },
    lookAt: () => outdoorLook({ preset: "day", over: { sunAz: 300, sunEl: 40, sunI: 4.4, exposure: 1.0, shadowSoft: 4, ao: { radius: 1.2, intensity: 2.4 } } }),
    shadowFocus: (f) => S(f)[4], shadowRadius: (f) => S(f)[5],
    dofAt: () => ({ focus: 10, range: 6, bokeh: 0 }), mbAt: () => 0,
    afterLook: (f, cam) => { W.od.fitShadow(look, S(f)[5]); reflectFrame(renderer, [RF], cam); },
    update(f, cam) { const s = S(f), d = Math.hypot(s[1][0] - s[2][0], s[1][1] - s[2][1], s[1][2] - s[2][2]); W.od.update(f, cam, d, s[3] > 80 ? 0.05 : 25);
      if (s[7]) W.tow.set(HA, HB); W.tow.notch(s[8]); W.update(s[6], s[6] / 30); },
  };
}
