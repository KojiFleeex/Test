// look-dev bench for stick3d.js v10 (StickPuppet "alive" pass). Frames:
//   0..N-1    close-up of figure i (one expression / eye variant each)      100..100+N-1  medium (figure ~15 % of frame height)
//   300..359  2 s shock pop (smug -> squint -> SHOCK, faces timeline)       400..459      2 s walk (side-ish view)
//   500..559  2 s talk with beats + stepped lip sync                         600..      whole line-up (wide)
import * as THREE from "three";
import { StickPuppet, EMOTIONS } from "../stick3d.js";
export const frames = 700, fps = 30, preset = "day";
const LIST = [...EMOTIONS.map((e) => ({ e })), { e: "neutral", o: { eyes: "dot" }, label: "dot" }, { e: "neutral", spec: { eyeStyle: "bean" }, label: "bean" },
  { e: "happy", spec: { hat: { kind: "cap" } } }, { e: "angry", spec: { hat: { kind: "beanie" } } }, { e: "smug", spec: { hat: { kind: "top" } } },
  { e: "neutral", spec: { base: false }, o: { look: "down" } }];
export async function build({ scene }) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: "#7a8a5a", roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const COLS = ["#d8432f", "#2f6aa8", "#f2b632", "#3a9a5a", "#8a4ac8", "#e07a2a"];
  const SP = 1.25;
  const cast = LIST.map((L, i) => { const p = new StickPuppet({ seed: (i % 5) + 1, accent: COLS[i % COLS.length], height: 1.7, ...(L.spec || {}) }); p.object.position.set(i * SP, 0, 0); scene.add(p.object); return p; });
  const pop = new StickPuppet({ seed: 2, accent: "#d8432f", height: 1.7 }); pop.object.position.set(0, 0, 20); scene.add(pop.object);
  const walker = new StickPuppet({ seed: 3, accent: "#2f6aa8", height: 1.7 }); scene.add(walker.object);
  const talker = new StickPuppet({ seed: 4, accent: "#3a9a5a", height: 1.7, hat: { kind: "cap" } }); talker.object.position.set(0, 0, 40); scene.add(talker.object);
  const camObj = new THREE.Object3D(); scene.add(camObj);
  const N = LIST.length;
  const rig = (f) => {
    if (f < 100) { const x = (f % N) * SP; return { pos: [x, 1.55, 2.2], look: [x, 1.55, 0], fov: 32 }; }
    if (f < 300) { const x = ((f - 100) % N) * SP; return { pos: [x, 1.6, 13], look: [x, 1.0, 0], fov: 40 }; }
    if (f < 400) return { pos: [0, 1.3, 26], look: [0, 1.1, 20], fov: 40 };
    if (f < 500) return { pos: [3, 1.4, 9], look: [0, 0.9, 0 + 0], fov: 40 };
    if (f < 600) return { pos: [0.8, 1.5, 44.5], look: [0, 1.4, 40], fov: 36 };
    return { pos: [(N - 1) * SP / 2, 3, 30], look: [(N - 1) * SP / 2, 1, 0], fov: 32 };
  };
  return { rig, lookAt: () => ({ preset: "day", over: { relAz: 35, fogDensity: 0, envI: 0.9 } }),
    shadowFocus: (f) => (f < 300 ? [((f % 100) % N) * SP, 0, 0] : f < 400 ? [0, 0, 20] : f < 500 ? [0, 0, 0] : f < 600 ? [0, 0, 40] : [(N - 1) * SP / 2, 0, 0]), shadowRadius: (f) => (f >= 600 ? 25 : 12), mbAt: () => 0,
    update(f) { const r = rig(f); camObj.position.set(...r.pos); camObj.updateMatrixWorld(true);
      cast.forEach((p, i) => { p.object.visible = f < 300 || f >= 600; const L = LIST[i]; p.update(camObj);
        p.pose(2.0 + (f >= 600 ? (f - 600) / 30 : 0), { action: "idle", emotion: L.e, actionStart: 0, faces: [[0.5, L.e, { look: "cam", ...(L.o || {}) }]], ...(L.o?.eyes ? { eyes: L.o.eyes } : {}) }); });
      pop.object.visible = f >= 300 && f < 400; if (pop.object.visible) { const t = (f - 300) / 30; pop.update(camObj);
        pop.pose(t, { action: t < 1.0 ? "idle" : "shock", actionStart: t < 1.0 ? 0 : 1.0, prev: { action: "idle", actionStart: 0 }, emotion: "smug", faces: [[0, "smug", { look: "cam" }], [1.0, "shocked", { look: "cam" }]] }); }
      walker.object.visible = f >= 400 && f < 500; if (walker.object.visible) { const t = (f - 400) / 30; walker.object.position.set(-2.5 + t * 1.6, 0, 0); walker.update(camObj);
        walker.pose(t, { action: "walk", emotion: "content", heading: Math.PI / 2, actionStart: 0 }); }
      talker.object.visible = f >= 500 && f < 600; if (talker.object.visible) { const t = (f - 500) / 30; talker.update(camObj);
        talker.pose(t, { action: "talk", emotion: "happy", actionStart: 0, talk: 0.5 + 0.4 * Math.sin(t * 7), beats: [0.4, 1.1, 1.6], faces: [[0, "happy"], [1.0, "cocky"]] }); }
    } };
}
