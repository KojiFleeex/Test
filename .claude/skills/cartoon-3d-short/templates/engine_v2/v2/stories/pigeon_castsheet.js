// pigeon_castsheet.js - Cher Ami cast comparison (START_HIER section 3): the loaded models side by side, V2 (frame 0) vs V3 (frame 1),
// same light, same camera, same idle pose. IDs = role + seed (pigeoncast LOOKS / LOOKS_V2).
//   bash run_seq.sh t_story.html out_castsheet 0 1 "story=pigeon_castsheet"
import * as THREE from "three";
import { makeCastMember } from "../pigeoncast.js";
import { outdoorLook } from "../outdoor.js";
export const frames = 2, fps = 30, preset = "day";
const ROLES = ["major", "spaeher", "retter", "gestuerzter", "wart", "funker", "bediener"];
export async function build({ scene, look }) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: "#6f6a4a", roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const sets = [false, true].map((v3) => ROLES.map((n, i) => { const p = makeCastMember(scene, n, !v3); p.object.position.set((i - 3) * 1.55, 0, 0); return p; }));
  const pose = (p, show) => { p.object.visible = show; if (!show) return; p.object.rotation.set(0, -0.35, 0);
    p.pose(1.0, { action: "idle", emotion: "neutral", actionStart: 0, faceCam: 0.6, lifeK: 0, body: {} }); p.object.updateMatrixWorld(true); };
  return {
    rig: () => ({ pos: [0, 1.5, 15.5], look: [0, 1.3, 0], fov: 15, roll: 0 }),
    lookAt: () => outdoorLook({ preset: "day", over: { relAz: 40, sunEl: 40, sunI: 4.2, exposure: 1.0 } }),
    update(F, cm) { const v3 = F >= 0.5; sets[0].forEach((p) => { p.update?.(cm); pose(p, !v3); }); sets[1].forEach((p) => { p.update?.(cm); pose(p, v3); }); },
    dofAt: () => ({ focus: 15.5, range: 30, bokeh: 0 }), motionPx: () => 0, cutAt: () => true,
  };
}
